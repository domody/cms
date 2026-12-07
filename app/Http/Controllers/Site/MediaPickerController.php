<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\DuplicateMediaException;
use App\Models\Media;
use App\Models\MediaFolder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * JSON behind the image field's picker dialog (the editors are React pages).
 */
class MediaPickerController extends Controller
{
    private const PAGE_SIZE = 24;

    /**
     * The newest images matching the search and folder ('' = every image,
     * 'root' = only the top level, or a folder id), one page at a time.
     */
    public function index(Request $request): JsonResponse
    {
        $data = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'folder' => ['nullable', 'string', 'max:20'],
            'limit' => ['nullable', 'integer', 'min:1', 'max:480'],
        ]);

        $folder = $data['folder'] ?? '';
        $limit = $data['limit'] ?? self::PAGE_SIZE;
        $search = trim($data['search'] ?? '');
        $like = '%'.str_replace(['!', '%', '_'], ['!!', '!%', '!_'], mb_strtolower($search)).'%';

        // One more than asked for, so the client can tell whether there is more to load.
        $items = Media::query()
            ->when($folder === 'root', fn ($query) => $query->whereNull('folder_id'))
            ->when(ctype_digit($folder), fn ($query) => $query->where('folder_id', (int) $folder))
            ->when($search !== '', fn ($query) => $query->where(fn ($match) => $match
                ->whereRaw("lower(original_name) like ? escape '!'", [$like])
                ->orWhereRaw("lower(alt) like ? escape '!'", [$like])))
            ->latest('id')
            ->limit($limit + 1)
            ->get();

        return response()->json([
            'items' => $items->take($limit)->map->pickerItem()->values(),
            'has_more' => $items->count() > $limit,
        ]);
    }

    /**
     * Upload from the picker. An image already in the library is used as is
     * rather than stored twice.
     */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'file' => Media::fileRules(),
            'alt' => ['required', 'string', 'max:255'],
            'folder' => ['nullable', 'string', 'max:20'],
        ]);

        $folder = $data['folder'] ?? '';
        $duplicate = false;

        try {
            // find() is site-scoped, so a folder of another site is simply ignored.
            $media = Media::storeUpload($data['file'], $data['alt'], ctype_digit($folder) ? MediaFolder::find((int) $folder)?->id : null);
        } catch (DuplicateMediaException $e) {
            $media = $e->existing;
            $duplicate = true;
        }

        return response()->json(['item' => $media->pickerItem(), 'duplicate' => $duplicate]);
    }
}
