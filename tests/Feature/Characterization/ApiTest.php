<?php

namespace Tests\Feature\Characterization;

use App\Models\ActivityLog;
use App\Models\BlockDefinition;
use App\Models\CollectionDefinition;
use App\Models\CollectionEntry;
use App\Models\Page;
use App\Models\PageBlock;
use Illuminate\Support\Facades\Http;

/**
 * The token API under /api, consumed by the customers' frontends. It is not
 * part of the UI port and must not change; these tests are the guard.
 */
class ApiTest extends CharacterizationTestCase
{
    private function token(string $slug = 'own', array $abilities = ['read']): array
    {
        $site = $this->site($slug);

        return [$site, $site->issueToken('t', $abilities)->plainTextToken];
    }

    private function manifest(array $overrides = []): array
    {
        return $overrides + [
            'blocks' => [['key' => 'hero', 'label' => 'Hero', 'fields' => [['name' => 'headline', 'type' => 'text']]]],
        ];
    }

    public function test_the_api_needs_a_valid_token(): void
    {
        $this->getJson('/api/pages/home')->assertUnauthorized();
        $this->withToken('nonsense')->getJson('/api/pages/home')->assertUnauthorized();
        $this->putJson('/api/block-definitions', $this->manifest())->assertUnauthorized();
    }

    public function test_a_page_is_served_only_when_published_with_visible_blocks_in_order(): void
    {
        [$site, $token] = $this->token();
        BlockDefinition::factory()->create(['site_id' => $site->id, 'key' => 'hero', 'schema' => [['name' => 'headline', 'type' => 'text']]]);
        $page = Page::factory()->published()->create(['site_id' => $site->id, 'slug' => 'home', 'title' => 'Home']);
        PageBlock::factory()->create(['page_id' => $page->id, 'block_key' => 'hero', 'position' => 1, 'content' => ['headline' => 'Second']]);
        PageBlock::factory()->create(['page_id' => $page->id, 'block_key' => 'hero', 'position' => 0, 'content' => ['headline' => 'First']]);
        PageBlock::factory()->create(['page_id' => $page->id, 'block_key' => 'hero', 'position' => 2, 'is_visible' => false, 'content' => ['headline' => 'Hidden']]);
        Page::factory()->create(['site_id' => $site->id, 'slug' => 'draft']);

        $response = $this->withToken($token)->getJson('/api/pages/home')->assertOk();

        $response->assertJsonPath('data.slug', 'home')->assertJsonPath('data.title', 'Home');
        $this->assertSame(['First', 'Second'], collect($response->json('data.blocks'))->pluck('content.headline')->all());
        $this->assertSame('hero', $response->json('data.blocks.0.type'));

        $this->withToken($token)->getJson('/api/pages/draft')->assertNotFound();
        $this->withToken($token)->getJson('/api/pages/missing')->assertNotFound();
    }

    public function test_a_collection_with_no_definition_is_a_404_and_unpublished_entries_are_hidden(): void
    {
        [$site, $token] = $this->token();
        CollectionDefinition::factory()->create(['site_id' => $site->id, 'key' => 'team']);
        CollectionEntry::factory()->published()->create(['site_id' => $site->id, 'collection_key' => 'team', 'slug' => 'ann', 'title' => 'Ann']);
        CollectionEntry::factory()->create(['site_id' => $site->id, 'collection_key' => 'team', 'slug' => 'draft']);
        CollectionEntry::factory()->published()->create(['site_id' => $site->id, 'collection_key' => 'gone', 'slug' => 'orphan']);

        $this->withToken($token)->getJson('/api/collections/team')->assertOk()->assertJsonCount(1, 'data');
        $this->withToken($token)->getJson('/api/collections/team/ann')->assertOk();
        $this->withToken($token)->getJson('/api/collections/team/draft')->assertNotFound();
        $this->withToken($token)->getJson('/api/collections/gone')->assertNotFound();
        $this->withToken($token)->getJson('/api/collections/gone/orphan')->assertNotFound();
    }

    public function test_sync_validates_the_manifest(): void
    {
        [, $token] = $this->token('own', ['read', 'sync']);
        $put = fn (array $body) => $this->withToken($token)->putJson('/api/block-definitions', $body);

        $put([])->assertUnprocessable()->assertJsonValidationErrors('blocks');
        $put(['blocks' => [['label' => 'X', 'fields' => []]]])->assertJsonValidationErrors('blocks.0.key');
        $put(['blocks' => [['key' => 'Bad Key', 'label' => 'X', 'fields' => []]]])->assertJsonValidationErrors('blocks.0.key');
        $put(['blocks' => [['key' => 'a', 'label' => 'X', 'fields' => [['name' => 'f', 'type' => 'video']]]]])->assertJsonValidationErrors('blocks.0.fields.0.type');
        $put(['blocks' => [['key' => 'a', 'label' => 'X', 'fields' => [['name' => 'bad name', 'type' => 'text']]]]])->assertJsonValidationErrors('blocks.0.fields.0.name');
        $put(['blocks' => [['key' => 'a', 'label' => 'X', 'fields' => [['name' => 'r', 'type' => 'repeater']]]]])->assertJsonValidationErrors('blocks.0.fields.0.fields');
        $put(['blocks' => [['key' => 'a', 'label' => 'X', 'fields' => [['name' => 'c', 'type' => 'collection', 'collection' => 'nope']]]]])
            ->assertJsonValidationErrors('blocks.0.fields.0.collection');
        $put($this->manifest(['pages' => [['slug' => 'home', 'title' => 'Home', 'blocks' => [['type' => 'unknown']]]]]))
            ->assertJsonValidationErrors('pages.0.blocks.0.type');

        $this->assertSame(0, BlockDefinition::count());
    }

    public function test_sync_a_failed_manifest_changes_nothing(): void
    {
        [$site, $token] = $this->token('own', ['sync']);
        BlockDefinition::factory()->create(['site_id' => $site->id, 'key' => 'keep']);

        $this->withToken($token)->putJson('/api/block-definitions', $this->manifest([
            'pages' => [['slug' => 'home', 'title' => 'Home', 'blocks' => [['type' => 'unknown']]]],
        ]))->assertUnprocessable();

        $this->assertSame(['keep'], BlockDefinition::pluck('key')->all());
        $this->assertSame(0, Page::count());
    }

    public function test_sync_creates_declared_pages_and_appends_only_missing_blocks_without_touching_edits(): void
    {
        [$site, $token] = $this->token('own', ['sync']);
        $manifest = $this->manifest([
            'blocks' => [
                ['key' => 'hero', 'label' => 'Hero', 'fields' => [['name' => 'headline', 'type' => 'text']]],
                ['key' => 'cta', 'label' => 'CTA', 'fields' => [['name' => 'label', 'type' => 'text']]],
            ],
            'pages' => [['slug' => 'home', 'title' => 'Home', 'blocks' => [
                ['type' => 'hero', 'content' => ['headline' => 'Default']],
            ]]],
        ]);

        $this->withToken($token)->putJson('/api/block-definitions', $manifest)
            ->assertOk()->assertJson(['definitions' => 2, 'collections' => 0, 'blocks_created' => 1, 'removed' => [], 'pruned' => false]);

        $page = Page::where('slug', 'home')->firstOrFail();
        $this->assertSame('published', $page->status);
        $this->assertNotNull($page->published_at);

        // A user edits the page; a later sync declares one more block.
        $page->update(['title' => 'Edited title']);
        $page->blocks()->firstOrFail()->update(['content' => ['headline' => 'Edited']]);
        $manifest['pages'][0]['blocks'][] = ['type' => 'cta', 'content' => ['label' => 'Go']];

        $this->withToken($token)->putJson('/api/block-definitions', $manifest)->assertOk()->assertJson(['blocks_created' => 1]);

        $page->refresh();
        $this->assertSame('Edited title', $page->title);
        $this->assertSame(['hero', 'cta'], $page->blocks()->orderBy('position')->pluck('block_key')->all());
        $this->assertSame('Edited', $page->blocks()->orderBy('position')->first()->content['headline']);

        // Syncing the same manifest again creates nothing.
        $this->withToken($token)->putJson('/api/block-definitions', $manifest)->assertOk()->assertJson(['blocks_created' => 0]);
    }

    public function test_sync_removes_dropped_definitions_reports_stored_content_and_only_deletes_it_when_pruning(): void
    {
        [$site, $token] = $this->token('own', ['sync']);
        BlockDefinition::factory()->create(['site_id' => $site->id, 'key' => 'old', 'schema' => [['name' => 'x', 'type' => 'text']]]);
        BlockDefinition::factory()->create(['site_id' => $site->id, 'key' => 'hero', 'schema' => [['name' => 'headline', 'type' => 'text']]]);
        $page = Page::factory()->create(['site_id' => $site->id, 'slug' => 'home']);
        PageBlock::factory()->create(['page_id' => $page->id, 'block_key' => 'old', 'content' => ['x' => 'y']]);
        PageBlock::factory()->create(['page_id' => $page->id, 'block_key' => 'hero', 'position' => 1, 'content' => ['headline' => 'Hi', 'stale' => 'gone']]);

        $this->withToken($token)->putJson('/api/block-definitions', $this->manifest())->assertOk()
            ->assertJson(['pruned' => false])
            ->assertJsonPath('removed.0', 'block type [old]: 1 page block(s)')
            ->assertJsonPath('removed.1', 'field [block hero.stale]: stored on 1 row(s)');
        $this->assertDatabaseMissing('block_definitions', ['key' => 'old']);
        $this->assertSame(2, PageBlock::count());

        $this->withToken($token)->putJson('/api/block-definitions', $this->manifest() + ['prune' => true])->assertOk()->assertJson(['pruned' => true]);
        $this->assertSame(1, PageBlock::count());
        $this->assertSame(['headline' => 'Hi'], PageBlock::firstOrFail()->content);
        $this->assertSame(1, ActivityLog::where('subject_type', 'manifest')->where('event', 'pruned')->count());
    }

    public function test_sync_leaves_collections_alone_when_the_manifest_has_no_collections_key_but_drops_them_when_it_is_empty(): void
    {
        [$site, $token] = $this->token('own', ['sync']);
        CollectionDefinition::factory()->create(['site_id' => $site->id, 'key' => 'team']);

        $this->withToken($token)->putJson('/api/block-definitions', $this->manifest())->assertOk();
        $this->assertDatabaseHas('collection_definitions', ['key' => 'team']);

        $this->withToken($token)->putJson('/api/block-definitions', $this->manifest(['collections' => []]))->assertOk();
        $this->assertDatabaseMissing('collection_definitions', ['key' => 'team']);
    }

    public function test_sync_pings_the_frontend_only_when_something_changed(): void
    {
        Http::fake();
        $site = $this->site('own', ['revalidate_url' => 'https://own.test/hook', 'revalidate_secret' => 's']);
        $token = $site->issueToken('t', ['sync'])->plainTextToken;

        $this->withToken($token)->putJson('/api/block-definitions', $this->manifest())->assertOk();
        Http::assertNothingSent();

        $this->withToken($token)->putJson('/api/block-definitions', $this->manifest(['collections' => [
            ['key' => 'team', 'label' => 'Team', 'fields' => [['name' => 'role', 'type' => 'text']]],
        ]]))->assertOk();
        Http::assertSentCount(1);
    }

    public function test_the_api_responds_with_json_errors_even_without_an_accept_header(): void
    {
        [, $token] = $this->token();

        $this->withToken($token)->get('/api/pages/missing')->assertNotFound()->assertHeader('Content-Type', 'application/json');
    }
}
