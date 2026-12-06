<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Site\Concerns\ProvidesEditorContext;
use App\Models\CollectionDefinition;
use App\Models\CollectionEntry;
use App\Models\PageStatus;
use App\Models\Scopes\CurrentSite;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CollectionController extends Controller
{
    use ProvidesEditorContext;

    public function index(): Response
    {
        $entryCounts = CollectionEntry::selectRaw('collection_key, count(*) as total')
            ->groupBy('collection_key')
            ->pluck('total', 'collection_key');

        return Inertia::render('collections/index', [
            'breadcrumbs' => [['label' => 'Collections']],
            'pageTitle' => 'Collections',
            'pageDescription' => 'Repeatable content, like team members. Open one to manage its entries.',
            'collections' => CollectionDefinition::orderBy('label')->get()->map(fn (CollectionDefinition $collection) => [
                'key' => $collection->key,
                'label' => $collection->label,
                'url' => route('collections.show', ['collection' => $collection->key]),
                'entries' => (int) ($entryCounts[$collection->key] ?? 0),
            ]),
        ]);
    }

    public function show(Request $request, CollectionDefinition $collection): Response
    {
        return Inertia::render('collections/show', [
            'breadcrumbs' => [
                ['label' => 'Collections', 'url' => route('collections.index')],
                ['label' => $collection->label],
            ],
            'pageTitle' => $collection->label,
            'pageDescription' => 'Drag entries to change the order they appear in.',
            'createUrl' => route('collections.create', ['collection' => $collection->key]),
            'reorderUrl' => route('collections.reorder', ['collection' => $collection->key]),
            'canDelete' => $request->user()->hasSiteAccess(app(CurrentSite::class)->get(), 'siteManage'),
            'entries' => $collection->entries()->get()->map(fn (CollectionEntry $entry) => [
                'id' => $entry->id,
                'title' => $entry->title,
                'slug' => $entry->slug,
                'status' => $entry->status,
                'status_label' => PageStatus::label($entry->status),
                'url' => route('collections.edit', ['collection' => $collection->key, 'entry' => $entry]),
                'destroy_url' => route('collections.entries.destroy', ['collection' => $collection->key, 'entry' => $entry]),
            ]),
        ]);
    }

    public function create(CollectionDefinition $collection): Response
    {
        return $this->form($collection, null);
    }

    public function edit(CollectionDefinition $collection, CollectionEntry $entry): Response
    {
        abort_unless($entry->collection_key === $collection->key, 404);

        return $this->form($collection, $entry);
    }

    /**
     * The entry editor (new or existing). Nothing is saved until the entry
     * controller's store/update.
     */
    private function form(CollectionDefinition $collection, ?CollectionEntry $entry): Response
    {
        $data = $collection->contentWithBlanks($entry?->data ?? []);
        $mediaIds = collect($collection->imageFieldNames())->flatMap(fn ($path) => (array) data_get($data, $path))->filter()->unique()->values();

        return Inertia::render('collections/form', [
            'breadcrumbs' => [
                ['label' => 'Collections', 'url' => route('collections.index')],
                ['label' => $collection->label, 'url' => route('collections.show', ['collection' => $collection->key])],
                ['label' => $entry ? $entry->title : 'New entry'],
            ],
            'pageTitle' => $entry ? $entry->title : 'New entry',
            'pageDescription' => $collection->label,
            'collection' => ['key' => $collection->key, 'label' => $collection->label],
            'entry' => $entry ? [
                'id' => $entry->id,
                'title' => $entry->title,
                'slug' => $entry->slug,
                'status' => $entry->status,
            ] : null,
            'data' => $data,
            'fields' => $collection->editableFields(),
            'statusOptions' => collect(PageStatus::options())->map(fn ($label, $value) => ['value' => $value, 'label' => $label])->values(),
            'editor' => $this->editorContext($mediaIds),
            'urls' => [
                'save' => $entry
                    ? route('collections.entries.update', ['collection' => $collection->key, 'entry' => $entry])
                    : route('collections.entries.store', ['collection' => $collection->key]),
                'history' => $entry ? route('history.index', ['type' => 'collection_entry', 'subject' => $entry->id]) : null,
            ],
        ]);
    }
}
