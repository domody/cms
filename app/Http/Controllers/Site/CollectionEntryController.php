<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\CollectionDefinition;
use App\Models\CollectionEntry;
use App\Models\PageStatus;
use App\Models\Scopes\CurrentSite;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/**
 * Writes for the entries of one collection: save (create or update), delete
 * and reorder. The pages that show them are CollectionController's.
 */
class CollectionEntryController extends Controller
{
    public function store(Request $request, CollectionDefinition $collection): RedirectResponse
    {
        return $this->processPost($request, $collection);
    }

    public function update(Request $request, CollectionDefinition $collection, CollectionEntry $entry): RedirectResponse
    {
        abort_unless($entry->collection_key === $collection->key, 404);

        return $this->processPost($request, $collection, $entry);
    }

    public function destroy(CollectionDefinition $collection, CollectionEntry $entry): RedirectResponse
    {
        abort_unless($entry->collection_key === $collection->key, 404);

        $entry->delete();

        $this->revalidateFrontend($collection);

        toast('success', 'Entry deleted.');

        return back();
    }

    /**
     * Persist a drag-and-drop reorder straight away: `ids` is the entries in
     * their new order. Ids that aren't this collection's entries are ignored.
     */
    public function reorder(Request $request, CollectionDefinition $collection): RedirectResponse
    {
        $data = $request->validate([
            'ids' => ['required', 'array', 'max:1000'],
            'ids.*' => ['integer'],
        ]);

        $own = $collection->entries()->pluck('id')->all();
        $ids = array_values(array_filter($data['ids'], fn ($id) => in_array($id, $own, true)));

        DB::transaction(function () use ($ids): void {
            foreach ($ids as $index => $id) {
                CollectionEntry::whereKey($id)->update(['position' => $index]);
            }
        });

        ActivityLog::write('collection', $collection->id, $collection->label, 'reordered');

        $this->revalidateFrontend($collection);

        return back();
    }

    /**
     * Validate and save an entry. Slug generated from the title when empty.
     */
    private function processPost(Request $request, CollectionDefinition $collection, ?CollectionEntry $entry = null): RedirectResponse
    {
        $attributes = [];

        foreach ($collection->editableFields() as $field) {
            $attributes["data.{$field['name']}"] = $field['label'];
            $attributes["data.{$field['name']}.label"] = "{$field['label']} label";
            $attributes["data.{$field['name']}.url"] = "{$field['label']} URL";
        }

        $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => [
                'nullable',
                'string',
                'max:255',
                'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('collection_entries', 'slug')
                    ->where('site_id', $collection->site_id)
                    ->where('collection_key', $collection->key)
                    ->ignore($entry?->id),
            ],
            'status' => ['required', Rule::in(PageStatus::all())],
            'data' => ['nullable', 'array'],
            ...$collection->contentRules('data'),
        ], [], $attributes);

        $title = (string) $request->input('title');

        $values = [
            'title' => trim($title),
            'slug' => filled($request->input('slug')) ? $request->input('slug') : CollectionEntry::uniqueSlug($collection->key, $title, $entry?->id),
            'status' => $request->input('status'),
            'data' => $collection->normalizedContent($request->input('data', [])),
        ];

        if ($entry === null) {
            $entry = CollectionEntry::create($values + [
                'collection_key' => $collection->key,
                'position' => CollectionEntry::nextPosition($collection->key),
            ]);

            $this->revalidateFrontend($collection);

            toast('success', 'Entry created.');

            return redirect()->route('collections.edit', ['collection' => $collection->key, 'entry' => $entry->id]);
        }

        $entry->update($values);

        $this->revalidateFrontend($collection);

        toast('success', 'Entry saved.');

        return back();
    }

    private function revalidateFrontend(CollectionDefinition $collection): void
    {
        app(CurrentSite::class)->get()?->revalidateFrontend(CollectionDefinition::revalidationTags($collection->key));
    }
}
