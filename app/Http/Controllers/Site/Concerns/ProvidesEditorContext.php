<?php

namespace App\Http\Controllers\Site\Concerns;

use App\Models\CollectionDefinition;
use App\Models\Media;
use App\Models\MediaFolder;
use Illuminate\Support\Collection;

/**
 * What the React field editors (pages and collection entries) need beyond the
 * record itself: the picker's endpoints and folders, the images already chosen,
 * and the collections a "collection" field can point at.
 */
trait ProvidesEditorContext
{
    /**
     * @param  Collection<int, int>  $mediaIds  ids of the images the content already holds
     * @return array<string, mixed>
     */
    private function editorContext(Collection $mediaIds): array
    {
        return [
            'media' => Media::whereKey($mediaIds)->get()->mapWithKeys(fn (Media $media) => [$media->id => $media->pickerItem()]),
            'folderOptions' => MediaFolder::paths()->map(fn ($path, $id) => ['value' => (string) $id, 'label' => $path])->values(),
            'collections' => CollectionDefinition::orderBy('label')->get()->map(fn (CollectionDefinition $definition) => [
                'key' => $definition->key,
                'label' => $definition->label,
                'url' => route('collections.show', ['collection' => $definition->key]),
            ]),
            'collectionsUrl' => route('collections.index'),
            'pickerUrl' => route('media-picker.index'),
            'uploadUrl' => route('media-picker.store'),
            'extensions' => Media::EXTENSIONS,
        ];
    }
}
