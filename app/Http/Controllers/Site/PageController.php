<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Site\Concerns\ProvidesEditorContext;
use App\Http\Resources\PageResource;
use App\Models\ActivityLog;
use App\Models\BlockDefinition;
use App\Models\Media;
use App\Models\Page;
use App\Models\PageBlock;
use App\Models\PageStatus;
use App\Models\Scopes\CurrentSite;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PageController extends Controller
{
    use ProvidesEditorContext;

    public function index(): Response
    {
        return Inertia::render('pages/index', [
            'breadcrumbs' => [['label' => 'Pages']],
            'pageTitle' => 'Pages',
            'pageDescription' => 'Pages synced from your frontend manifest.',
            'pages' => Page::withCount('blocks')->orderBy('title')->get()->map(fn (Page $page) => [
                'id' => $page->id,
                'title' => $page->title,
                'slug' => $page->slug,
                'url' => route('pages.edit', $page),
                'status' => $page->status,
                'status_label' => PageStatus::label($page->status),
                'blocks_count' => $page->blocks_count,
                'updated' => $page->updated_at->diffForHumans(),
            ]),
        ]);
    }

    /**
     * Read-only view: every block in order (including hidden ones) with its
     * content, plus the exact JSON the public API hands to the frontend.
     */
    public function show(Request $request, Page $page): Response
    {
        $page->load('blocks');
        $definitions = BlockDefinition::all()->keyBy('key');

        return Inertia::render('pages/show', [
            'breadcrumbs' => [
                ['label' => 'Pages', 'url' => route('pages.index')],
                ['label' => $page->title],
            ],
            'pageTitle' => $page->title,
            'pageDescription' => '/'.$page->slug,
            'editUrl' => route('pages.edit', $page),
            'unpublishedNotice' => $page->status === PageStatus::PUBLISHED
                ? null
                : 'This page is '.strtolower(PageStatus::label($page->status)).", so the API doesn't serve it until it is published.",
            'blocks' => $page->blocks->map(function ($block) use ($definitions) {
                $definition = $definitions->get($block->block_key);

                return [
                    'id' => $block->id,
                    'label' => $definition?->label ?? $block->block_key,
                    'key' => $block->block_key,
                    'version' => $block->schema_version,
                    'visible' => (bool) $block->is_visible,
                    'has_definition' => $definition !== null,
                    'fields' => collect($definition?->fields() ?? [])->map(fn (array $field) => [
                        'label' => $field['label'],
                        'preview' => $this->preview($field, $field['collection'] ?? ($block->content[$field['name']] ?? null)),
                    ])->all(),
                ];
            })->all(),
            'apiPayload' => json_encode(
                ['data' => (new PageResource($page))->resolve($request)],
                JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE,
            ),
        ]);
    }

    /**
     * The editor: title, status and every block whose type the manifest still
     * declares (the rest stay hidden). Nothing is saved until update().
     */
    public function edit(Page $page): Response
    {
        $definitions = BlockDefinition::all()->keyBy('key');
        $blocks = $page->blocks()->get()->filter(fn ($block) => $definitions->has($block->block_key))->values();

        $mediaIds = $blocks->flatMap(function ($block) use ($definitions) {
            $content = $definitions->get($block->block_key)->contentWithBlanks($block->content ?? []);

            return collect($definitions->get($block->block_key)->imageFieldNames())->flatMap(fn ($path) => (array) data_get($content, $path));
        })->filter()->unique()->values();

        return Inertia::render('pages/edit', [
            'breadcrumbs' => [
                ['label' => 'Pages', 'url' => route('pages.index')],
                ['label' => $page->title, 'url' => route('pages.show', $page)],
                ['label' => 'Edit'],
            ],
            'pageTitle' => $page->title,
            'pageDescription' => '/'.$page->slug,
            'page' => ['id' => $page->id, 'title' => $page->title, 'status' => $page->status],
            'blocks' => $blocks->map(fn ($block) => [
                'id' => $block->id,
                'block_key' => $block->block_key,
                'label' => $definitions->get($block->block_key)->label,
                'is_visible' => (bool) $block->is_visible,
                'content' => $definitions->get($block->block_key)->contentWithBlanks($block->content ?? []),
                'fields' => $definitions->get($block->block_key)->fields(),
            ])->all(),
            'statusOptions' => collect(PageStatus::options())->map(fn ($label, $value) => ['value' => $value, 'label' => $label])->values(),
            'editor' => $this->editorContext($mediaIds),
            'urls' => [
                'update' => route('pages.update', $page),
                'history' => route('history.index', ['type' => 'page', 'subject' => $page->id]),
                'preview' => route('pages.show', $page),
            ],
        ]);
    }

    /**
     * Save the whole editor state at once. Only each block's `id` is trusted
     * (re-checked against this page's rows), never its `block_key`.
     */
    public function update(Request $request, Page $page): RedirectResponse
    {
        $definitions = BlockDefinition::all()->keyBy('key');
        $rows = $page->blocks()->get()->keyBy('id');
        $definitionFor = fn (?PageBlock $row) => $row === null ? null : $definitions->get($row->block_key);

        $request->validate([
            'blocks' => ['nullable', 'array'],
            'blocks.*.id' => ['required', 'integer'],
            'blocks.*.is_visible' => ['nullable', 'boolean'],
            'blocks.*.content' => ['nullable', 'array'],
        ]);

        $blocks = array_values($request->input('blocks', []));

        $rules = [
            'title' => ['required', 'string', 'max:255'],
            'status' => ['required', Rule::in(PageStatus::all())],
        ];
        $attributes = [];

        foreach ($blocks as $index => $state) {
            $definition = $definitionFor($rows->get($state['id']));

            if ($definition === null) {
                continue;
            }

            $rules = array_merge($rules, $definition->contentRules("blocks.$index.content"));

            foreach ($definition->editableFields() as $field) {
                $attributes["blocks.$index.content.{$field['name']}"] = "{$definition->label} → {$field['label']}";
                $attributes["blocks.$index.content.{$field['name']}.label"] = "{$definition->label} → {$field['label']} label";
                $attributes["blocks.$index.content.{$field['name']}.url"] = "{$definition->label} → {$field['label']} URL";
            }
        }

        try {
            $data = $request->validate($rules, [], $attributes);
        } catch (ValidationException $e) {
            toast('error', 'Fix the highlighted fields, then save again.', 'Page not saved');

            throw $e;
        }

        $previousOrder = $rows->filter(fn (PageBlock $row) => $definitionFor($row) !== null)->sortBy('position')->keys()->values()->all();

        DB::transaction(function () use ($page, $rows, $blocks, $data, $definitionFor): void {
            $page->update([
                'title' => $data['title'],
                'status' => $data['status'],
                'published_at' => $data['status'] === PageStatus::PUBLISHED ? ($page->published_at ?? now()) : $page->published_at,
            ]);

            $position = 0;

            foreach ($blocks as $state) {
                $row = $rows->get($state['id']);

                if ($row === null) {
                    continue;
                }

                $definition = $definitionFor($row);
                $content = $definition?->normalizedContent($state['content'] ?? []) ?? $row->content ?? [];

                $row->update([
                    'position' => $position++,
                    'is_visible' => (bool) ($state['is_visible'] ?? false),
                    'content' => $content,
                    'schema_version' => $definition?->version ?? $row->schema_version,
                ]);
            }
        });

        if ($previousOrder !== collect($blocks)->pluck('id')->intersect($previousOrder)->values()->all()) {
            ActivityLog::record($page, 'reordered');
        }

        app(CurrentSite::class)->get()?->revalidateFrontend(["page:{$page->slug}"]);

        toast('success', 'Page saved.');

        return back();
    }

    /**
     * One schema field's value as read-only display data.
     *
     * @param  array<string, mixed>  $field
     * @return array<string, mixed>
     */
    private function preview(array $field, mixed $value): array
    {
        $type = $field['type'];

        return match (true) {
            $type === 'collection' && filled($value) => [
                'kind' => 'collection',
                'key' => $value,
                'url' => route('collections.show', ['collection' => $value]),
            ],
            blank($value) && $value !== false => ['kind' => 'empty'],
            $type === 'link' => ['kind' => 'link', 'label' => $value['label'] ?? $value['url'] ?? null, 'url' => $value['url'] ?? ''],
            $type === 'image' => ($media = Media::find(Media::idFrom($value)))
                ? ['kind' => 'image', 'src' => $media->url(), 'alt' => $media->alt, 'name' => $media->original_name]
                : ['kind' => 'empty'],
            $type === 'repeater' => ['kind' => 'repeater', 'text' => count($value).' '.Str::plural('item', count($value))],
            $type === 'boolean' => ['kind' => 'text', 'text' => $value ? 'Yes' : 'No'],
            default => ['kind' => 'text', 'text' => (string) $value],
        };
    }
}
