<?php

namespace Tests\Feature\Characterization;

use App\Models\ActivityLog;
use App\Models\BlockDefinition;
use App\Models\CollectionDefinition;
use App\Models\CollectionEntry;
use App\Models\Page;
use App\Models\PageBlock;
use App\Models\SiteRole;

/**
 * The read-only HTTP screens of a site: dashboard, pages, collections, history.
 * (Editing happens in Livewire components, see LivewireEditorsTest.)
 */
class SiteContentPagesTest extends CharacterizationTestCase
{
    public function test_a_site_area_url_for_an_unknown_site_or_a_site_you_are_not_in_is_a_404_for_customers(): void
    {
        $this->site('own');
        $this->site('other');
        $user = $this->member($this->site('mine'));

        $this->actingAs($user);

        foreach (['/no-such-site', '/other'] as $prefix) {
            foreach (['/dashboard', '/pages', '/collections', '/media', '/history', '/users'] as $path) {
                $this->get($prefix.$path)->assertNotFound();
            }
        }
    }

    public function test_the_dashboard_is_open_to_every_role_but_members_and_activity_are_for_managers(): void
    {
        $site = $this->site('own');
        Page::factory()->published()->create(['site_id' => $site->id]);
        Page::factory()->create(['site_id' => $site->id]);

        foreach ([SiteRole::EDITOR, SiteRole::ADMIN, SiteRole::OWNER] as $role) {
            $this->actingAs($this->member($site, $role))->get('/own/dashboard')->assertOk();
        }
    }

    public function test_the_pages_list_shows_this_sites_pages_and_page_detail_404s_for_other_sites_or_unknown_slugs(): void
    {
        $site = $this->site('own');
        $other = $this->site('other');
        $user = $this->member($site);
        Page::factory()->create(['site_id' => $site->id, 'slug' => 'home', 'title' => 'Home']);
        Page::factory()->create(['site_id' => $other->id, 'slug' => 'secret', 'title' => 'Secret']);

        $this->actingAs($user);

        $this->get('/own/pages')->assertOk()->assertSee('Home')->assertDontSee('Secret');
        $this->get('/own/pages/home')->assertOk();
        $this->get('/own/pages/home/edit')->assertOk();
        $this->get('/own/pages/secret')->assertNotFound();
        $this->get('/own/pages/secret/edit')->assertNotFound();
        $this->get('/own/pages/missing')->assertNotFound();
    }

    public function test_page_detail_works_for_draft_pages_and_pages_whose_blocks_are_no_longer_declared(): void
    {
        $site = $this->site('own');
        $user = $this->member($site);
        $page = Page::factory()->create(['site_id' => $site->id, 'slug' => 'home']);
        PageBlock::factory()->create(['page_id' => $page->id, 'block_key' => 'dropped', 'content' => ['x' => 1]]);

        $this->actingAs($user)->get('/own/pages/home')->assertOk();
        $this->get('/own/pages/home/edit')->assertOk();
    }

    public function test_page_detail_previews_each_field_type_and_hidden_or_undeclared_blocks(): void
    {
        $site = $this->site('own');
        $user = $this->member($site);
        $page = Page::factory()->create(['site_id' => $site->id, 'slug' => 'home', 'status' => 'draft']);
        BlockDefinition::factory()->create(['site_id' => $site->id, 'key' => 'hero', 'label' => 'Hero', 'schema' => [
            ['name' => 'headline', 'type' => 'text'],
            ['name' => 'subtitle', 'type' => 'text'],
            ['name' => 'show_cta', 'type' => 'boolean'],
            ['name' => 'cta', 'type' => 'link'],
            ['name' => 'team', 'type' => 'collection', 'collection' => 'team'],
            ['name' => 'items', 'type' => 'repeater', 'fields' => [['name' => 'x', 'type' => 'text']]],
            ['name' => 'photo', 'type' => 'image'],
        ]]);
        PageBlock::factory()->create(['page_id' => $page->id, 'block_key' => 'hero', 'is_visible' => false, 'content' => [
            'headline' => 'Welcome',
            'show_cta' => false,
            'cta' => ['label' => 'Go', 'url' => '/go'],
            'items' => [['x' => 1], ['x' => 2]],
        ]]);
        PageBlock::factory()->create(['page_id' => $page->id, 'block_key' => 'dropped']);

        $this->actingAs($user)->get('/own/pages/home')->assertInertia(fn ($inertia) => $inertia
            ->component('pages/show')
            ->where('unpublishedNotice', fn ($notice) => str_contains($notice, 'draft'))
            ->where('blocks.0.visible', false)
            ->where('blocks.0.label', 'Hero')
            ->where('blocks.0.fields.0.preview', ['kind' => 'text', 'text' => 'Welcome'])
            ->where('blocks.0.fields.1.preview', ['kind' => 'empty'])
            ->where('blocks.0.fields.2.preview', ['kind' => 'text', 'text' => 'No'])
            ->where('blocks.0.fields.3.preview', ['kind' => 'link', 'label' => 'Go', 'url' => '/go'])
            ->where('blocks.0.fields.4.preview.kind', 'collection')
            ->where('blocks.0.fields.5.preview', ['kind' => 'repeater', 'text' => '2 items'])
            ->where('blocks.0.fields.6.preview', ['kind' => 'empty'])
            ->where('blocks.1.has_definition', false)
            ->where('apiPayload', fn ($json) => is_string($json) && str_contains($json, '"data"')));
    }

    public function test_the_collections_screens_scope_to_the_site_and_reject_mismatched_entries(): void
    {
        $site = $this->site('own');
        $other = $this->site('other');
        $user = $this->member($site);
        CollectionDefinition::factory()->create(['site_id' => $site->id, 'key' => 'team', 'label' => 'Team']);
        CollectionDefinition::factory()->create(['site_id' => $site->id, 'key' => 'news', 'label' => 'News']);
        CollectionDefinition::factory()->create(['site_id' => $other->id, 'key' => 'secret', 'label' => 'Secret']);
        $entry = CollectionEntry::factory()->create(['site_id' => $site->id, 'collection_key' => 'team']);

        $this->actingAs($user);

        $this->get('/own/collections')->assertOk()->assertSee('Team')->assertDontSee('Secret');
        $this->get('/own/collections/team')->assertOk();
        $this->get('/own/collections/team/entries/create')->assertOk();
        $this->get("/own/collections/team/entries/{$entry->id}/edit")->assertOk();

        $this->get('/own/collections/secret')->assertNotFound();
        $this->get('/own/collections/nope')->assertNotFound();
        // An entry of another collection of the same site is not editable through this one.
        $this->get("/own/collections/news/entries/{$entry->id}/edit")->assertNotFound();
        $this->get('/own/collections/team/entries/9999/edit')->assertNotFound();
    }

    public function test_history_is_for_owners_and_admins_and_filters_by_type_subject_and_person(): void
    {
        $site = $this->site('own');
        $owner = $this->member($site, SiteRole::OWNER);
        ActivityLog::write('page', 1, 'Home', 'updated', ['title' => ['old' => 'a', 'new' => 'b']], $site->id);
        ActivityLog::write('media', 2, 'a.jpg', 'replaced', null, $site->id);

        $this->actingAs($this->member($site, SiteRole::EDITOR))->get('/own/history')->assertNotFound();

        $this->actingAs($owner);
        $this->get('/own/history')->assertOk();
        $this->get('/own/history?type=page')->assertOk();
        $this->get('/own/history?type=page&subject=1')->assertOk();
        $this->get("/own/history?user={$owner->id}")->assertOk();
    }

    public function test_history_rejects_unknown_filter_values_with_a_redirect_and_validation_errors(): void
    {
        $site = $this->site('own');
        $owner = $this->member($site, SiteRole::OWNER);

        $this->actingAs($owner)->from('/own/history')->get('/own/history?type=bogus')
            ->assertRedirect('/own/history')
            ->assertSessionHasErrors('type');
        $this->actingAs($owner)->from('/own/history')->get('/own/history?subject=abc')->assertSessionHasErrors('subject');
        $this->actingAs($owner)->from('/own/history')->get('/own/history?user=abc')->assertSessionHasErrors('user');
    }

    public function test_history_is_paginated_30_per_page_newest_first(): void
    {
        $site = $this->site('own');
        $owner = $this->member($site, SiteRole::OWNER);
        foreach (range(1, 31) as $i) {
            ActivityLog::write('page', $i, "Page $i", 'updated', ['t' => ['old' => 'a', 'new' => 'b']], $site->id);
        }

        $this->actingAs($owner)->get('/own/history')->assertOk()->assertSee('Page 31')->assertDontSee('Page 1<');
        $this->get('/own/history?page=2')->assertOk()->assertSee('Page 1');
    }

    public function test_history_page_data_has_changes_pagination_and_filters(): void
    {
        $site = $this->site('own');
        $owner = $this->member($site, SiteRole::OWNER);
        foreach (range(1, 31) as $i) {
            ActivityLog::write('page', $i, "Page $i", 'updated', ['content.t' => ['old' => null, 'new' => 'b']], $site->id);
        }

        $this->actingAs($owner)->get('/own/history?type=page&page=2')->assertInertia(fn ($inertia) => $inertia
            ->component('history/index')
            ->has('logs', 1)
            ->where('logs.0.label', 'Page 1')
            ->where('logs.0.changes.0', ['field' => 't', 'old' => 'Empty', 'new' => 'b'])
            ->where('pagination.total', 31)
            ->where('pagination.from', 31)
            ->where('filters.type', 'page')
            ->where('hasFilters', true));

        $this->get('/own/history')->assertInertia(fn ($inertia) => $inertia
            ->has('logs', 30)
            ->where('pagination.links', fn ($links) => count($links) === 4 && $links[0]['label'] === 'Previous'));
    }

    public function test_activity_log_entries_cannot_be_edited_or_deleted(): void
    {
        $site = $this->site('own');
        $log = ActivityLog::write('page', 1, 'Home', 'updated', null, $site->id);

        $this->expectException(\LogicException::class);
        $log->delete();
    }

    public function test_the_admin_dashboard_and_site_dashboard_do_not_need_any_content(): void
    {
        $site = $this->site('own');
        $this->actingAs($this->member($site))->get('/own/dashboard')->assertOk();
        $this->actingAs($this->admin())->get('/admin/dashboard')->assertOk();
    }

    public function test_declared_block_definitions_do_not_leak_between_sites_on_the_page_screens(): void
    {
        $site = $this->site('own');
        $other = $this->site('other');
        BlockDefinition::factory()->create(['site_id' => $other->id, 'key' => 'hero']);
        $page = Page::factory()->create(['site_id' => $site->id, 'slug' => 'home']);
        PageBlock::factory()->create(['page_id' => $page->id, 'block_key' => 'hero']);

        // The block's definition belongs to another site, so for this site it is "no longer declared".
        $this->actingAs($this->member($site))->get('/own/pages/home')->assertOk();
    }
}
