<?php

namespace Tests\Feature\Characterization;

use App\Models\ActivityLog;
use App\Models\BlockDefinition;
use App\Models\CollectionDefinition;
use App\Models\CollectionEntry;
use App\Models\Media;
use App\Models\MediaFolder;
use App\Models\Page;
use App\Models\PageBlock;
use App\Models\PageStatus;
use App\Models\Scopes\CurrentSite;
use App\Models\Site;
use App\Models\SiteRole;
use App\Models\User;
use Closure;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

/**
 * The page and collection-entry editors are React pages that save through
 * plain endpoints (they used to be Livewire components). What is validated,
 * persisted, logged and pinged is the behaviour these tests pin; they replace
 * the old Livewire-driven characterization tests one for one.
 */
class EditorEndpointsTest extends CharacterizationTestCase
{
    private Site $site;

    private User $editor;

    protected function setUp(): void
    {
        parent::setUp();

        $this->site = $this->site('own');
        $this->editor = $this->member($this->site, SiteRole::EDITOR, ['name' => 'Edie']);
        app(CurrentSite::class)->set($this->site);
        $this->actingAs($this->editor);
    }

    /**
     * Create fixtures that belong to another site: records made while a site is
     * current are stamped with it, so step outside the site first.
     */
    private function inOtherSite(Closure $make): mixed
    {
        $other = $this->site('other');
        app(CurrentSite::class)->forget();

        try {
            return $make($other);
        } finally {
            app(CurrentSite::class)->set($this->site);
        }
    }

    private function heroPage(array $content = ['headline' => 'Hello'], array $schema = [['name' => 'headline', 'type' => 'text', 'required' => true]]): Page
    {
        BlockDefinition::factory()->create(['site_id' => $this->site->id, 'key' => 'hero', 'label' => 'Hero', 'version' => 3, 'schema' => $schema]);
        $page = Page::factory()->create(['site_id' => $this->site->id, 'slug' => 'home', 'title' => 'Home']);
        PageBlock::factory()->create(['page_id' => $page->id, 'block_key' => 'hero', 'position' => 0, 'content' => $content]);

        return $page;
    }

    /**
     * POST the editor state: the title, status and every block as the editor holds it.
     *
     * @param  array<int, array<string, mixed>>  $blocks
     */
    private function savePage(Page $page, array $overrides = [], ?array $blocks = null)
    {
        $blocks ??= $page->blocks()->orderBy('position')->get()->map(fn ($block) => [
            'id' => $block->id, 'is_visible' => $block->is_visible, 'content' => $block->content,
        ])->all();

        return $this->from("/own/pages/{$page->slug}/edit")->post("/own/pages/{$page->slug}", $overrides + [
            'title' => $page->title,
            'status' => $page->status,
            'blocks' => $blocks,
        ]);
    }

    // ---- Page editor -----------------------------------------------------------------------

    public function test_the_page_editor_page_lists_declared_blocks_with_blanks_and_hides_undeclared_ones(): void
    {
        $page = $this->heroPage();
        PageBlock::factory()->create(['page_id' => $page->id, 'block_key' => 'dropped', 'position' => 1, 'content' => ['x' => 'y']]);

        $this->get('/own/pages/home/edit')->assertInertia(fn ($inertia) => $inertia
            ->component('pages/edit')
            ->where('page.title', 'Home')
            ->where('page.status', PageStatus::DRAFT)
            ->has('blocks', 1)
            ->where('blocks.0.block_key', 'hero')
            ->where('blocks.0.content', ['headline' => 'Hello'])
            ->where('blocks.0.fields.0.name', 'headline')
            ->where('urls.update', route('pages.update', ['site' => 'own', 'page' => 'home'])));
    }

    public function test_saving_a_page_persists_title_content_visibility_and_the_definition_version(): void
    {
        $page = $this->heroPage();
        $block = $page->blocks()->firstOrFail();

        $this->savePage($page, ['title' => 'New title'], [
            ['id' => $block->id, 'is_visible' => false, 'content' => ['headline' => 'Changed']],
        ])->assertRedirect('/own/pages/home/edit')->assertSessionHasNoErrors();

        $this->assertToast('success', 'Page saved.');
        $this->assertSame('New title', $page->fresh()->title);
        $block->refresh();
        $this->assertSame('Changed', $block->content['headline']);
        $this->assertFalse($block->is_visible);
        $this->assertSame(3, $block->schema_version);
    }

    public function test_the_page_editor_validates_title_status_and_required_block_fields_and_persists_nothing(): void
    {
        $page = $this->heroPage();
        $block = $page->blocks()->firstOrFail();
        $withHeadline = fn ($headline) => [['id' => $block->id, 'is_visible' => true, 'content' => ['headline' => $headline]]];

        $this->savePage($page, ['title' => ''], $withHeadline(''))
            ->assertSessionHasErrors(['title', 'blocks.0.content.headline']);
        $this->assertToast('error', 'Fix the highlighted fields');

        $this->savePage($page, ['title' => str_repeat('x', 256)])->assertSessionHasErrors('title');
        $this->savePage($page, ['status' => 'archived'])->assertSessionHasErrors('status');
        $this->savePage($page, [], $withHeadline(str_repeat('x', 256)))->assertSessionHasErrors('blocks.0.content.headline');

        $this->assertSame('Home', $page->fresh()->title);
        $this->assertSame('Hello', $block->fresh()->content['headline']);
    }

    public function test_required_field_types_are_validated_per_their_kind(): void
    {
        $page = $this->heroPage(
            ['link' => ['label' => 'A', 'url' => '/a'], 'choice' => 'a', 'items' => [['t' => 'x']]],
            [
                ['name' => 'link', 'type' => 'link', 'required' => true],
                ['name' => 'choice', 'type' => 'select', 'options' => ['a', 'b']],
                ['name' => 'items', 'type' => 'repeater', 'fields' => [['name' => 't', 'type' => 'text', 'required' => true]]],
                ['name' => 'flag', 'type' => 'boolean'],
            ],
        );
        $block = $page->blocks()->firstOrFail();

        $this->savePage($page, [], [[
            'id' => $block->id,
            'is_visible' => true,
            'content' => ['link' => ['label' => 'A', 'url' => ''], 'choice' => 'zzz', 'items' => [['t' => '']], 'flag' => false],
        ]])->assertSessionHasErrors(['blocks.0.content.link.url', 'blocks.0.content.choice', 'blocks.0.content.items.0.t']);
    }

    public function test_publishing_stamps_published_at_once_and_unpublishing_keeps_it(): void
    {
        $page = $this->heroPage();

        $this->savePage($page, ['status' => PageStatus::PUBLISHED])->assertSessionHasNoErrors();
        $firstStamp = $page->fresh()->published_at;
        $this->assertNotNull($firstStamp);

        $this->travel(1)->hours();
        $this->savePage($page->fresh(), ['status' => PageStatus::DRAFT]);
        $this->assertSame(PageStatus::DRAFT, $page->fresh()->status);
        $this->assertTrue($firstStamp->equalTo($page->fresh()->published_at));

        $this->savePage($page->fresh(), ['status' => PageStatus::PUBLISHED]);
        $this->assertTrue($firstStamp->equalTo($page->fresh()->published_at));
    }

    public function test_the_submitted_order_and_visibility_are_stored_and_a_reorder_is_logged(): void
    {
        BlockDefinition::factory()->create(['site_id' => $this->site->id, 'key' => 'a', 'schema' => [['name' => 't', 'type' => 'text']]]);
        BlockDefinition::factory()->create(['site_id' => $this->site->id, 'key' => 'b', 'schema' => [['name' => 't', 'type' => 'text']]]);
        $page = Page::factory()->create(['site_id' => $this->site->id, 'slug' => 'home']);
        $a = PageBlock::factory()->create(['page_id' => $page->id, 'block_key' => 'a', 'position' => 0, 'content' => ['t' => 'A']]);
        $b = PageBlock::factory()->create(['page_id' => $page->id, 'block_key' => 'b', 'position' => 1, 'content' => ['t' => 'B']]);

        // Saving without moving anything logs no reorder.
        $this->savePage($page);
        $this->assertSame(0, ActivityLog::where('event', 'reordered')->count());

        $this->savePage($page, [], [
            ['id' => $b->id, 'is_visible' => false, 'content' => ['t' => 'B']],
            ['id' => $a->id, 'is_visible' => true, 'content' => ['t' => 'A']],
        ]);

        $this->assertSame(1, $a->fresh()->position);
        $this->assertSame(0, $b->fresh()->position);
        $this->assertFalse($b->fresh()->is_visible);
        $this->assertSame(1, ActivityLog::where('subject_type', 'page')->where('event', 'reordered')->count());
    }

    public function test_block_ids_that_are_not_this_pages_are_ignored_and_never_written(): void
    {
        $page = $this->heroPage();
        $own = $page->blocks()->firstOrFail();

        BlockDefinition::factory()->create(['site_id' => $this->site->id, 'key' => 'other', 'schema' => [['name' => 't', 'type' => 'text']]]);
        $elsewhere = Page::factory()->create(['site_id' => $this->site->id, 'slug' => 'about']);
        $foreignBlock = PageBlock::factory()->create(['page_id' => $elsewhere->id, 'block_key' => 'other', 'position' => 0, 'content' => ['t' => 'Untouched']]);

        $this->savePage($page, [], [
            ['id' => 999999, 'is_visible' => true, 'content' => ['headline' => 'ghost']],
            ['id' => $foreignBlock->id, 'is_visible' => false, 'content' => ['t' => 'Hijacked']],
            ['id' => $own->id, 'is_visible' => true, 'content' => ['headline' => 'Mine']],
        ])->assertSessionHasNoErrors();

        $this->assertSame(['t' => 'Untouched'], $foreignBlock->fresh()->content);
        $this->assertTrue($foreignBlock->fresh()->is_visible);
        $this->assertSame('Mine', $own->fresh()->content['headline']);
    }

    public function test_saving_leaves_blocks_of_dropped_types_untouched(): void
    {
        $page = $this->heroPage();
        $dropped = PageBlock::factory()->create(['page_id' => $page->id, 'block_key' => 'dropped', 'position' => 5, 'content' => ['x' => 'y']]);

        $this->savePage($page, ['title' => 'Edited'], [
            ['id' => $page->blocks()->where('block_key', 'hero')->value('id'), 'is_visible' => true, 'content' => ['headline' => 'Hello']],
        ])->assertSessionHasNoErrors();

        $this->assertSame(['x' => 'y'], $dropped->fresh()->content);
        $this->assertSame(5, $dropped->fresh()->position);
    }

    public function test_an_image_field_accepts_only_this_sites_media(): void
    {
        $page = $this->heroPage(['image' => null], [['name' => 'image', 'type' => 'image']]);
        $block = $page->blocks()->firstOrFail();
        $mine = Media::factory()->create(['site_id' => $this->site->id]);
        $foreign = $this->inOtherSite(fn ($other) => Media::factory()->create(['site_id' => $other->id]));
        $with = fn ($id) => [['id' => $block->id, 'is_visible' => true, 'content' => ['image' => $id]]];

        $this->savePage($page, [], $with($foreign->id))->assertSessionHasErrors('blocks.0.content.image');
        $this->savePage($page, [], $with($mine->id))->assertSessionHasNoErrors();

        $this->assertSame($mine->id, $block->fresh()->content['image']);
        $this->assertDatabaseHas('media_usages', ['media_id' => $mine->id, 'subject_type' => 'page', 'subject_id' => $page->id]);
    }

    public function test_another_sites_page_cannot_be_saved(): void
    {
        $page = $this->heroPage();
        $this->inOtherSite(fn ($other) => Page::factory()->create(['site_id' => $other->id, 'slug' => 'secret', 'title' => 'Secret']));

        $this->post('/own/pages/secret', ['title' => 'x', 'status' => 'draft', 'blocks' => []])->assertNotFound();
        $this->assertSame('Secret', Page::withoutGlobalScopes()->where('slug', 'secret')->value('title'));
        $this->assertSame('Home', $page->fresh()->title);
    }

    // ---- Collection entries ----------------------------------------------------------------

    private function team(array $schema = [['name' => 'role', 'type' => 'text']]): CollectionDefinition
    {
        return CollectionDefinition::factory()->create(['site_id' => $this->site->id, 'key' => 'team', 'label' => 'Team', 'schema' => $schema]);
    }

    public function test_the_entry_editor_page_has_the_blank_data_and_the_save_url(): void
    {
        $this->team();
        $entry = CollectionEntry::factory()->create(['site_id' => $this->site->id, 'collection_key' => 'team', 'title' => 'Ann', 'data' => []]);

        $this->get('/own/collections/team/entries/create')->assertInertia(fn ($inertia) => $inertia
            ->component('collections/form')
            ->where('entry', null)
            ->where('data', ['role' => null])
            ->where('urls.save', route('collections.entries.store', ['site' => 'own', 'collection' => 'team'])));

        $this->get("/own/collections/team/entries/{$entry->id}/edit")->assertInertia(fn ($inertia) => $inertia
            ->where('entry.title', 'Ann')
            ->where('urls.save', route('collections.entries.update', ['site' => 'own', 'collection' => 'team', 'entry' => $entry->id])));
    }

    public function test_creating_an_entry_generates_a_unique_slug_numbers_it_last_and_redirects_to_its_edit_page(): void
    {
        $this->team();

        $this->post('/own/collections/team/entries', ['title' => 'Ann Lee', 'status' => 'draft', 'data' => ['role' => 'CEO']])
            ->assertSessionHasNoErrors();
        $first = CollectionEntry::where('slug', 'ann-lee')->firstOrFail();

        $this->post('/own/collections/team/entries', ['title' => 'Ann Lee', 'status' => 'draft'])
            ->assertRedirect(route('collections.edit', ['site' => 'own', 'collection' => 'team', 'entry' => CollectionEntry::max('id')]));

        $second = CollectionEntry::where('slug', 'ann-lee-2')->firstOrFail();
        $this->assertSame($first->position + 1, $second->position);
        $this->assertSame(PageStatus::DRAFT, $second->status);
        $this->assertSame(['role' => 'CEO'], $first->data);
        $this->assertToast('success', 'Entry created.');
    }

    public function test_entry_validation(): void
    {
        $this->team([['name' => 'role', 'type' => 'text', 'required' => true]]);
        CollectionEntry::factory()->create(['site_id' => $this->site->id, 'collection_key' => 'team', 'slug' => 'ann']);
        $this->inOtherSite(fn ($other) => CollectionEntry::factory()->create(['site_id' => $other->id, 'collection_key' => 'team', 'slug' => 'bob']));
        $valid = ['title' => 'X', 'status' => 'draft', 'data' => ['role' => 'r']];

        $this->post('/own/collections/team/entries', ['status' => 'draft'])->assertSessionHasErrors(['title', 'data.role']);
        $this->post('/own/collections/team/entries', $valid + ['slug' => 'Not A Slug'])->assertSessionHasErrors('slug');
        $this->post('/own/collections/team/entries', $valid + ['slug' => 'ann'])->assertSessionHasErrors('slug');
        $this->post('/own/collections/team/entries', ['status' => 'archived'] + $valid)->assertSessionHasErrors('status');

        // The same slug on another site's collection is not a clash.
        $this->post('/own/collections/team/entries', $valid + ['slug' => 'bob'])->assertSessionHasNoErrors();
    }

    public function test_updating_an_entry_keeps_its_slug_valid_and_stays_on_the_page(): void
    {
        $this->team();
        $entry = CollectionEntry::factory()->create(['site_id' => $this->site->id, 'collection_key' => 'team', 'slug' => 'ann', 'title' => 'Ann', 'data' => ['role' => 'Old']]);

        $this->from('/own/collections/team/entries/'.$entry->id.'/edit')
            ->post("/own/collections/team/entries/{$entry->id}", ['title' => 'Ann', 'slug' => 'ann', 'status' => PageStatus::PUBLISHED, 'data' => ['role' => 'New']])
            ->assertSessionHasNoErrors()
            ->assertRedirect('/own/collections/team/entries/'.$entry->id.'/edit');

        $entry->refresh();
        $this->assertSame('New', $entry->data['role']);
        $this->assertSame(PageStatus::PUBLISHED, $entry->status);
        $this->assertSame('ann', $entry->slug);
        $this->assertToast('success', 'Entry saved.');
    }

    public function test_clearing_the_slug_regenerates_it_from_the_title(): void
    {
        $this->team();
        $entry = CollectionEntry::factory()->create(['site_id' => $this->site->id, 'collection_key' => 'team', 'slug' => 'old-slug', 'title' => 'Ann Lee']);

        $this->post("/own/collections/team/entries/{$entry->id}", ['title' => 'Ann Lee', 'slug' => '', 'status' => 'draft'])->assertSessionHasNoErrors();

        $this->assertSame('ann-lee', $entry->fresh()->slug);
    }

    public function test_an_entry_of_another_collection_or_site_is_a_404_for_save_and_delete(): void
    {
        $this->team();
        CollectionDefinition::factory()->create(['site_id' => $this->site->id, 'key' => 'faq', 'label' => 'FAQ', 'schema' => []]);
        $faq = CollectionEntry::factory()->create(['site_id' => $this->site->id, 'collection_key' => 'faq', 'title' => 'Q']);
        $foreign = $this->inOtherSite(fn ($other) => CollectionEntry::factory()->create(['site_id' => $other->id, 'collection_key' => 'team', 'title' => 'Theirs']));
        $admin = $this->member($this->site, SiteRole::ADMIN);

        $this->post("/own/collections/team/entries/{$faq->id}", ['title' => 'Hijack', 'status' => 'draft'])->assertNotFound();
        $this->post("/own/collections/team/entries/{$foreign->id}", ['title' => 'Hijack', 'status' => 'draft'])->assertNotFound();
        $this->actingAs($admin)->delete("/own/collections/team/entries/{$faq->id}")->assertNotFound();
        $this->delete("/own/collections/team/entries/{$foreign->id}")->assertNotFound();

        $this->assertSame('Q', $faq->fresh()->title);
        $this->assertSame('Theirs', CollectionEntry::withoutGlobalScopes()->find($foreign->id)->title);
    }

    public function test_reordering_entries_renumbers_positions_logs_one_reorder_and_ignores_unknown_ids(): void
    {
        $this->team();
        [$a, $b, $c] = collect([0, 1, 2])->map(fn ($i) => CollectionEntry::factory()->create(['site_id' => $this->site->id, 'collection_key' => 'team', 'position' => $i]))->all();
        $foreign = $this->inOtherSite(fn ($other) => CollectionEntry::factory()->create(['site_id' => $other->id, 'collection_key' => 'team', 'position' => 9]));

        $this->post('/own/collections/team/reorder', ['ids' => [$c->id, $a->id, 9999, $foreign->id, $b->id]])->assertSessionHasNoErrors();

        $this->assertSame([0, 1, 2], [$c->fresh()->position, $a->fresh()->position, $b->fresh()->position]);
        $this->assertSame(9, CollectionEntry::withoutGlobalScopes()->find($foreign->id)->position);
        $this->assertSame(1, ActivityLog::where('subject_type', 'collection')->where('event', 'reordered')->count());

        $this->post('/own/collections/team/reorder', [])->assertSessionHasErrors('ids');
    }

    public function test_only_owners_and_admins_delete_entries(): void
    {
        $this->team();
        $entry = CollectionEntry::factory()->create(['site_id' => $this->site->id, 'collection_key' => 'team']);

        $this->delete("/own/collections/team/entries/{$entry->id}")->assertNotFound();
        $this->assertDatabaseHas('collection_entries', ['id' => $entry->id]);

        $this->actingAs($this->member($this->site, SiteRole::ADMIN))->delete("/own/collections/team/entries/{$entry->id}")->assertRedirect();
        $this->assertDatabaseMissing('collection_entries', ['id' => $entry->id]);
        $this->assertToast('success', 'Entry deleted.');
    }

    public function test_the_collections_pages_expose_entries_counts_and_whether_the_viewer_can_delete(): void
    {
        $this->team();
        CollectionEntry::factory()->count(2)->create(['site_id' => $this->site->id, 'collection_key' => 'team']);

        $this->get('/own/collections')->assertInertia(fn ($inertia) => $inertia
            ->component('collections/index')->where('collections.0.entries', 2));

        $this->get('/own/collections/team')->assertInertia(fn ($inertia) => $inertia
            ->component('collections/show')->has('entries', 2)->where('canDelete', false));

        $this->actingAs($this->member($this->site, SiteRole::OWNER))->get('/own/collections/team')
            ->assertInertia(fn ($inertia) => $inertia->where('canDelete', true));
    }

    // ---- Media picker JSON -----------------------------------------------------------------

    public function test_the_picker_searches_filters_by_folder_and_loads_more_in_pages_of_24(): void
    {
        $folder = MediaFolder::create(['site_id' => $this->site->id, 'name' => 'Team']);
        Media::factory()->count(30)->create(['site_id' => $this->site->id, 'original_name' => 'generic.jpg']);
        Media::factory()->create(['site_id' => $this->site->id, 'original_name' => 'Sunset.jpg', 'alt' => 'Evening', 'folder_id' => $folder->id]);
        $this->inOtherSite(fn ($other) => Media::factory()->create(['site_id' => $other->id, 'original_name' => 'foreign.jpg']));

        $list = fn (array $query = []) => $this->getJson('/own/media-picker?'.http_build_query($query))->assertOk()->json();

        $first = $list();
        $this->assertCount(24, $first['items']);
        $this->assertTrue($first['has_more']);
        $this->assertSame(['id', 'original_name', 'alt', 'thumb'], array_keys($first['items'][0]));

        $all = $list(['limit' => 48]);
        $this->assertCount(31, $all['items']);
        $this->assertFalse($all['has_more']);

        $this->assertSame(['Sunset.jpg'], collect($list(['search' => 'sunset'])['items'])->pluck('original_name')->all());
        $this->assertSame(['Sunset.jpg'], collect($list(['search' => 'evening'])['items'])->pluck('original_name')->all());
        $this->assertCount(24, $list(['folder' => 'root'])['items']);
        $this->assertSame(['Sunset.jpg'], collect($list(['folder' => (string) $folder->id])['items'])->pluck('original_name')->all());
    }

    public function test_uploading_through_the_picker_validates_stores_and_reuses_duplicates(): void
    {
        Storage::fake('public');

        $this->postJson('/own/media-picker', ['file' => UploadedFile::fake()->image('a.png', 100, 100)])->assertJsonValidationErrors('alt');
        $this->postJson('/own/media-picker', ['alt' => 'x'])->assertJsonValidationErrors('file');

        $response = $this->postJson('/own/media-picker', ['file' => UploadedFile::fake()->image('a.png', 100, 100), 'alt' => 'First'])
            ->assertOk()->assertJsonPath('duplicate', false);

        $media = Media::firstOrFail();
        $this->assertSame($media->id, $response->json('item.id'));
        $this->assertSame('First', $media->alt);

        // The same bytes again return the existing image instead of storing a copy.
        $this->postJson('/own/media-picker', [
            'file' => UploadedFile::fake()->createWithContent('copy.png', Storage::disk('public')->get($media->path)),
            'alt' => 'Second',
        ])->assertOk()->assertJsonPath('duplicate', true)->assertJsonPath('item.id', $media->id);
        $this->assertSame(1, Media::count());
    }

    public function test_the_picker_endpoints_are_for_signed_in_members_of_the_site_only(): void
    {
        $this->app['auth']->forgetGuards();
        $this->getJson('/own/media-picker')->assertUnauthorized();

        $stranger = User::factory()->create();
        $this->actingAs($stranger)->getJson('/own/media-picker')->assertNotFound();
        $this->actingAs($stranger)->postJson('/own/media-picker', [])->assertNotFound();
    }
}
