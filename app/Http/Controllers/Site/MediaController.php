<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\DuplicateMediaException;
use App\Models\Media;
use App\Models\MediaFolder;
use App\Models\MediaUsage;
use App\Models\Scopes\CurrentSite;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class MediaController extends Controller
{
    private const PER_PAGE = 24;

    /**
     * One folder of the library (the root by default), or, with a search,
     * every folder. Each image shows where it is used.
     */
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'folder' => ['nullable', 'integer'],
            'media' => ['nullable', 'integer'],
            'subfolders' => ['nullable', 'boolean'],
        ]);

        $search = trim($filters['q'] ?? '');
        $subfolders = (bool) ($filters['subfolders'] ?? false);
        $folder = isset($filters['folder']) ? MediaFolder::find($filters['folder']) : null;
        $folder?->loadCount('media');
        $like = '%'.str_replace(['!', '%', '_'], ['!!', '!%', '!_'], mb_strtolower($search)).'%';

        $media = Media::query()
            ->with('usages')
            ->when(
                $search !== '',
                fn ($query) => $query->where(fn ($match) => $match
                    ->whereRaw("lower(original_name) like ? escape '!'", [$like])
                    ->orWhereRaw("lower(alt) like ? escape '!'", [$like])),
            )
            // Subfolders of the library root means every image.
            ->when(
                $subfolders,
                fn ($query) => $folder ? $query->whereIn('folder_id', $folder->subtreeIds()) : $query,
                fn ($query) => $query->where('folder_id', $folder?->id),
            )
            ->latest('id')
            ->paginate(self::PER_PAGE)
            ->withQueryString();

        $limit = app(CurrentSite::class)->get()->storageLimit();
        $used = Media::storageUsed();

        $selected = isset($filters['media']) ? Media::with('usages')->find($filters['media']) : null;
        $usageLinks = MediaUsage::describe($media->getCollection()->flatMap->usages->merge($selected?->usages ?? []));

        $trail = $folder?->trail() ?? collect();
        $folderPaths = MediaFolder::paths();

        return Inertia::render('media/index', [
            'breadcrumbs' => [['label' => 'Media']],
            'usage' => Media::usage($used, $limit),
            'media' => $media->getCollection()->map(fn (Media $item) => [
                'id' => $item->id,
                'original_name' => $item->original_name,
                'alt' => $item->alt,
                'thumb' => $item->variantUrl('thumb'),
                'dimensions' => $item->width ? "{$item->width}×{$item->height}" : null,
                'size' => Media::formatBytes($item->size),
                'usage_count' => $item->usages->count(),
                'url' => $request->fullUrlWithQuery(['media' => $item->id]),
                'selected' => $selected?->id === $item->id,
            ])->all(),
            'pagination' => [
                'from' => $media->firstItem(),
                'to' => $media->lastItem(),
                'total' => $media->total(),
                'links' => $media->hasPages()
                    ? collect($media->linkCollection())->map(fn (array $link) => [
                        'label' => trim(str_replace(['Â«', 'Â»'], '', html_entity_decode(strip_tags($link['label'])))),
                        'url' => $link['url'],
                        'active' => $link['active'],
                    ])->all()
                    : [],
            ],
            'selected' => $selected ? [
                'id' => $selected->id,
                'original_name' => $selected->original_name,
                'alt' => $selected->alt,
                'medium' => $selected->variantUrl('medium'),
                'dimensions' => $selected->width ? "{$selected->width}×{$selected->height}" : null,
                'size' => Media::formatBytes($selected->size),
                'folder_id' => $selected->folder_id === null ? '' : (string) $selected->folder_id,
                'usages' => ($selected->usages)->map(fn ($usage) => $usageLinks->get($usage->id))->filter()->values(),
                'closeUrl' => $request->fullUrlWithQuery(['media' => null]),
                'urls' => [
                    'update' => route('media.update', $selected),
                    'replace' => route('media.replace', $selected),
                    'destroy' => route('media.destroy', $selected),
                ],
            ] : null,
            'folder' => $folder ? ['id' => $folder->id, 'name' => $folder->name, 'media_count' => $folder->media_count] : null,
            'trail' => $trail->map(fn ($crumb) => ['id' => $crumb->id, 'name' => $crumb->name, 'url' => route('media.index', ['folder' => $crumb->id])])->values(),
            'folders' => ($search === '' ? MediaFolder::where('parent_id', $folder?->id)->withCount('media')->orderBy('name')->get() : collect())
                ->map(fn ($child) => ['id' => $child->id, 'name' => $child->name, 'url' => route('media.index', ['folder' => $child->id]), 'media_count' => $child->media_count])->values(),
            'folderTree' => $this->treeNodes(MediaFolder::tree()),
            'openIds' => $trail->pluck('id')->values(),
            'libraryCount' => Media::count(),
            'folderOptions' => $folderPaths->map(fn ($path, $id) => ['value' => (string) $id, 'label' => $path])->values(),
            // A parent already at MAX_DEPTH cannot take a child.
            'parentOptions' => $folderPaths->reject(fn ($path) => substr_count($path, ' / ') + 1 >= MediaFolder::MAX_DEPTH)
                ->map(fn ($path, $id) => ['value' => (string) $id, 'label' => $path])->values(),
            'search' => $search,
            'subfolders' => $subfolders,
            'maxMegabytes' => Media::MAX_KILOBYTES / 1024,
            'maxDimension' => Media::MAX_DIMENSION,
            'extensions' => Media::EXTENSIONS,
            'canDelete' => auth()->user()->hasSiteAccess(app(CurrentSite::class)->get(), 'siteManage'),
            'urls' => [
                'library' => route('media.index'),
                'store' => route('media.store'),
                'bulkMove' => route('media.bulk-move'),
                'bulkDelete' => route('media.bulk-delete'),
                'folderStore' => route('media-folders.store'),
                'folderUpdate' => $folder ? route('media-folders.update', $folder) : null,
                'folderDestroy' => $folder ? route('media-folders.destroy', $folder) : null,
            ],
        ]);
    }

    /**
     * @param  Collection<int, MediaFolder>  $nodes
     * @return array<int, array<string, mixed>>
     */
    private function treeNodes(Collection $nodes): array
    {
        return $nodes->map(fn ($node) => [
            'id' => $node->id,
            'name' => $node->name,
            'url' => route('media.index', ['folder' => $node->id]),
            'total_media' => $node->total_media,
            'children' => $this->treeNodes($node->children),
        ])->all();
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'file' => Media::fileRules(),
            'alt' => ['required', 'string', 'max:255'],
            'folder_id' => ['nullable', 'integer', $this->folderExists()],
        ]);

        try {
            Media::storeUpload($data['file'], $data['alt'], $data['folder_id'] ?? null);
        } catch (DuplicateMediaException $e) {
            throw ValidationException::withMessages(['file' => $e->getMessage()]);
        }

        toast('success', 'Image uploaded.');

        return redirect()->route('media.index', ['folder' => $data['folder_id'] ?? null]);
    }

    /**
     * Alt text and, when sent, the folder the image sits in.
     */
    public function update(Request $request, Media $media): RedirectResponse
    {
        $data = $request->validate([
            'alt' => ['required', 'string', 'max:255'],
            'folder_id' => ['nullable', 'integer', $this->folderExists()],
        ]);

        $media->alt = $data['alt'];

        if ($request->exists('folder_id')) {
            $media->folder_id = $data['folder_id'] ?? null;
        }

        $media->save();

        $this->revalidateFrontend();

        toast('success', 'Image saved.');

        return back();
    }

    /**
     * Swap the file, keeping the image's id so every page using it updates.
     */
    public function replace(Request $request, Media $media): RedirectResponse
    {
        $data = $request->validate(['file' => Media::fileRules()]);

        try {
            $media->replaceFile($data['file']);
        } catch (DuplicateMediaException $e) {
            throw ValidationException::withMessages(['file' => $e->getMessage()]);
        }

        ActivityLog::record($media, 'replaced');

        $this->revalidateFrontend();

        toast('success', 'File replaced.');

        return back();
    }

    /**
     * An image in use is only deleted when `force` is sent (the confirmation
     * names where it is used); the fields that held it then show no image.
     */
    public function destroy(Request $request, Media $media): RedirectResponse
    {
        if (! $request->boolean('force') && $media->usages()->exists()) {
            toast('error', 'This image is in use. Open its "Used in" list, or confirm the deletion.', 'Not deleted');

            return back();
        }

        $media->delete();

        $this->revalidateFrontend();

        toast('success', 'Image deleted.');

        return back();
    }

    public function bulkMove(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'ids' => ['required', 'array', 'max:200'],
            'ids.*' => ['integer'],
            'folder_id' => ['nullable', 'integer', $this->folderExists()],
        ]);

        $moved = Media::whereKey($data['ids'])->update(['folder_id' => $data['folder_id'] ?? null]);

        toast('success', "{$moved} ".($moved === 1 ? 'image' : 'images').' moved.');

        return back();
    }

    /**
     * Deletes the unused images among the selection; images in use are kept
     * (delete those one at a time, where the confirmation shows where).
     */
    public function bulkDestroy(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'ids' => ['required', 'array', 'max:200'],
            'ids.*' => ['integer'],
        ]);

        $deleted = 0;
        $kept = 0;

        foreach (Media::whereKey($data['ids'])->withCount('usages')->get() as $media) {
            if ($media->usages_count > 0) {
                $kept++;

                continue;
            }

            $media->delete();
            $deleted++;
        }

        $this->revalidateFrontend();

        toast($deleted > 0 ? 'success' : 'warning', "{$deleted} deleted".($kept > 0 ? ", {$kept} kept because they are in use." : '.'));

        return back();
    }

    /**
     * The folder must belong to the current site: the exists rule ignores
     * SiteScope, so the site is constrained explicitly.
     */
    private function folderExists(): mixed
    {
        return Rule::exists('media_folders', 'id')->where('site_id', app(CurrentSite::class)->id());
    }

    /**
     * An image can appear in any page or entry, so everything is revalidated.
     */
    private function revalidateFrontend(): void
    {
        $site = app(CurrentSite::class)->get();

        $site->revalidateFrontend($site->allContentTags());
    }
}
