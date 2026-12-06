<?php

namespace Tests\Feature\Characterization;

use App\Models\ActivityLog;
use App\Models\BlockDefinition;
use App\Models\Media;
use App\Models\MediaFolder;
use App\Models\Page;
use App\Models\PageBlock;
use App\Models\SiteRole;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

/**
 * /{site}/media and /{site}/media-folders. Plain HTTP + multipart uploads,
 * so these port over unchanged (the controller keeps its routes).
 */
class SiteMediaTest extends CharacterizationTestCase
{
    // ---- Library listing -------------------------------------------------------------------

    public function test_the_library_validates_its_query_string(): void
    {
        $site = $this->site('own');
        $user = $this->member($site);

        $this->actingAs($user)->from('/own/media')->get('/own/media?q='.str_repeat('a', 101))->assertSessionHasErrors('q');
        $this->actingAs($user)->from('/own/media')->get('/own/media?folder=abc')->assertSessionHasErrors('folder');
        $this->actingAs($user)->from('/own/media')->get('/own/media?media=abc')->assertSessionHasErrors('media');
        $this->actingAs($user)->get('/own/media?folder=9999')->assertOk();
        $this->actingAs($user)->get('/own/media?media=9999')->assertOk();
    }

    /**
     * QUIRK (documented, not fixed): a search only looks inside the folder
     * being viewed (the root by default) unless "Include subfolders" is
     * ticked, although the controller's doc comment says a search covers
     * every folder.
     */
    public function test_a_search_is_limited_to_the_current_folder_unless_subfolders_is_ticked(): void
    {
        $site = $this->site('own');
        $user = $this->member($site);
        $folder = MediaFolder::create(['site_id' => $site->id, 'name' => 'Team']);
        Media::factory()->create(['site_id' => $site->id, 'original_name' => 'sunset.jpg', 'folder_id' => $folder->id]);

        $this->actingAs($user)->get('/own/media?q=sunset')->assertOk()->assertDontSee('sunset.jpg');
        $this->actingAs($user)->get('/own/media?q=sunset&subfolders=1')->assertOk()->assertSee('sunset.jpg');
    }

    public function test_library_page_data_has_the_folder_tree_trail_search_state_and_delete_permission(): void
    {
        $site = $this->site('own');
        $parent = MediaFolder::create(['site_id' => $site->id, 'name' => 'Team']);
        $child = MediaFolder::create(['site_id' => $site->id, 'name' => 'Staff', 'parent_id' => $parent->id]);
        Media::factory()->create(['site_id' => $site->id, 'original_name' => 'ann.jpg', 'folder_id' => $child->id]);

        $this->actingAs($this->member($site, SiteRole::EDITOR))->get("/own/media?folder={$child->id}")
            ->assertInertia(fn ($page) => $page
                ->component('media/index')
                ->where('folder.name', 'Staff')
                ->where('trail.0.name', 'Team')
                ->where('trail.1.name', 'Staff')
                ->where('folderTree.0.children.0.name', 'Staff')
                ->where('openIds', [$parent->id, $child->id])
                ->where('canDelete', false)
                ->has('media', 1)
                ->where('folderOptions.1.label', 'Team / Staff'));

        $this->actingAs($this->member($site, SiteRole::OWNER))->get('/own/media?q=ann&subfolders=1')
            ->assertInertia(fn ($page) => $page
                ->where('search', 'ann')
                ->where('subfolders', true)
                ->where('folders', [])
                ->where('canDelete', true));
    }

    public function test_the_library_paginates_24_per_page_and_keeps_the_query_string(): void
    {
        $site = $this->site('own');
        Media::factory()->count(25)->create(['site_id' => $site->id]);

        $response = $this->actingAs($this->member($site))->get('/own/media?q=jpg&subfolders=1')->assertOk();
        $response->assertSee('page=2', false);
        $this->get('/own/media?page=2')->assertOk();
    }

    // ---- Upload ----------------------------------------------------------------------------

    public function test_uploading_an_image_stores_it_and_redirects_to_its_folder_with_a_toast(): void
    {
        Storage::fake('public');
        $site = $this->site('own');
        $folder = MediaFolder::create(['site_id' => $site->id, 'name' => 'Team']);

        $this->actingAs($this->member($site))
            ->post('/own/media', ['file' => UploadedFile::fake()->image('a.png', 100, 100), 'alt' => 'An image', 'folder_id' => $folder->id])
            ->assertRedirect("/own/media?folder={$folder->id}");

        $media = Media::firstOrFail();
        $this->assertSame($folder->id, $media->folder_id);
        $this->assertSame('An image', $media->alt);
        $this->assertSame('a.png', $media->original_name);
        Storage::disk('public')->assertExists($media->path);
        $this->assertToast('success', 'Image uploaded.');
        $this->assertSame(1, ActivityLog::where('subject_type', 'media')->count());
    }

    public function test_upload_validation(): void
    {
        Storage::fake('public');
        $site = $this->site('own');
        $other = $this->site('other');
        $foreignFolder = MediaFolder::create(['site_id' => $other->id, 'name' => 'Theirs']);
        $user = $this->member($site);
        $image = fn () => UploadedFile::fake()->image('a.png', 100, 100);

        $this->actingAs($user)->post('/own/media', [])->assertSessionHasErrors(['file', 'alt']);
        $this->actingAs($user)->post('/own/media', ['file' => $image()])->assertSessionHasErrors('alt');
        $this->actingAs($user)->post('/own/media', ['file' => $image(), 'alt' => str_repeat('x', 256)])->assertSessionHasErrors('alt');
        $this->actingAs($user)->post('/own/media', ['file' => UploadedFile::fake()->create('doc.pdf', 10, 'application/pdf'), 'alt' => 'x'])->assertSessionHasErrors('file');
        $this->actingAs($user)->post('/own/media', ['file' => UploadedFile::fake()->create('big.png', 6000, 'image/png'), 'alt' => 'x'])->assertSessionHasErrors('file');
        $this->actingAs($user)->post('/own/media', ['file' => UploadedFile::fake()->image('huge.png', 8001, 10), 'alt' => 'x'])->assertSessionHasErrors('file');
        $this->actingAs($user)->post('/own/media', ['file' => $image(), 'alt' => 'x', 'folder_id' => $foreignFolder->id])->assertSessionHasErrors('folder_id');
        $this->actingAs($user)->post('/own/media', ['file' => $image(), 'alt' => 'x', 'folder_id' => 'abc'])->assertSessionHasErrors('folder_id');

        $this->assertSame(0, Media::count());
    }

    // ---- Update / replace ------------------------------------------------------------------

    public function test_editing_alt_text_and_folder_saves_and_pings_the_frontend(): void
    {
        Http::fake();
        $site = $this->site('own', ['revalidate_url' => 'https://own.test/hook', 'revalidate_secret' => 's']);
        $folder = MediaFolder::create(['site_id' => $site->id, 'name' => 'Team']);
        $media = Media::factory()->create(['site_id' => $site->id, 'alt' => 'Old']);
        $page = Page::factory()->create(['site_id' => $site->id, 'slug' => 'home']);

        $this->actingAs($this->member($site))->from('/own/media')
            ->post("/own/media/{$media->id}", ['alt' => 'New', 'folder_id' => $folder->id])
            ->assertRedirect('/own/media');

        $media->refresh();
        $this->assertSame('New', $media->alt);
        $this->assertSame($folder->id, $media->folder_id);
        $this->assertToast('success', 'Image saved.');
        Http::assertSent(fn ($request) => $request->url() === 'https://own.test/hook' && $request['tags'] === ['page:home']);
    }

    public function test_leaving_folder_id_out_of_an_edit_keeps_the_folder_but_sending_it_empty_moves_to_the_root(): void
    {
        $site = $this->site('own');
        $user = $this->member($site);
        $folder = MediaFolder::create(['site_id' => $site->id, 'name' => 'Team']);
        $media = Media::factory()->create(['site_id' => $site->id, 'folder_id' => $folder->id]);

        $this->actingAs($user)->post("/own/media/{$media->id}", ['alt' => 'Still here']);
        $this->assertSame($folder->id, $media->fresh()->folder_id);

        $this->actingAs($user)->post("/own/media/{$media->id}", ['alt' => 'Moved', 'folder_id' => '']);
        $this->assertNull($media->fresh()->folder_id);
    }

    public function test_editing_media_validates_alt_and_the_folder_and_404s_for_other_sites(): void
    {
        $site = $this->site('own');
        $other = $this->site('other');
        $user = $this->member($site);
        $media = Media::factory()->create(['site_id' => $site->id]);
        $foreign = Media::factory()->create(['site_id' => $other->id]);
        $foreignFolder = MediaFolder::create(['site_id' => $other->id, 'name' => 'Theirs']);

        $this->actingAs($user)->post("/own/media/{$media->id}", ['alt' => ''])->assertSessionHasErrors('alt');
        $this->actingAs($user)->post("/own/media/{$media->id}", ['alt' => 'x', 'folder_id' => $foreignFolder->id])->assertSessionHasErrors('folder_id');
        $this->actingAs($user)->post("/own/media/{$foreign->id}", ['alt' => 'x'])->assertNotFound();
        $this->actingAs($user)->post("/own/media/{$foreign->id}/replace", ['file' => UploadedFile::fake()->image('a.png', 10, 10)])->assertNotFound();
        $this->actingAs($user)->delete("/own/media/{$foreign->id}")->assertNotFound();
    }

    public function test_replacing_a_file_validates_the_upload_and_logs_the_replacement(): void
    {
        Storage::fake('public');
        $site = $this->site('own');
        $user = $this->member($site);
        $this->actingAs($user)->post('/own/media', ['file' => UploadedFile::fake()->image('a.png', 100, 100), 'alt' => 'x']);
        $media = Media::firstOrFail();

        $this->actingAs($user)->post("/own/media/{$media->id}/replace", [])->assertSessionHasErrors('file');
        $this->actingAs($user)->post("/own/media/{$media->id}/replace", ['file' => UploadedFile::fake()->create('x.pdf', 5, 'application/pdf')])->assertSessionHasErrors('file');

        $this->actingAs($user)->post("/own/media/{$media->id}/replace", ['file' => UploadedFile::fake()->image('b.png', 120, 120)])->assertRedirect();

        $this->assertSame($media->id, Media::firstOrFail()->id);
        $this->assertToast('success', 'File replaced.');
        $this->assertSame(1, ActivityLog::where('event', 'replaced')->count());
    }

    // ---- Delete / bulk ---------------------------------------------------------------------

    public function test_editors_cannot_delete_media_singly_or_in_bulk(): void
    {
        $site = $this->site('own');
        $media = Media::factory()->create(['site_id' => $site->id]);

        $this->actingAs($this->member($site, SiteRole::EDITOR));
        $this->delete("/own/media/{$media->id}")->assertNotFound();
        $this->post('/own/media/bulk-delete', ['ids' => [$media->id]])->assertNotFound();

        $this->assertDatabaseHas('media', ['id' => $media->id]);
    }

    public function test_deleting_unused_media_works_and_in_use_media_needs_force(): void
    {
        $site = $this->site('own');
        $admin = $this->member($site, SiteRole::ADMIN);
        $free = Media::factory()->create(['site_id' => $site->id]);
        $used = Media::factory()->create(['site_id' => $site->id]);
        BlockDefinition::factory()->create(['site_id' => $site->id, 'key' => 'banner', 'schema' => [['name' => 'image', 'type' => 'image']]]);
        $page = Page::factory()->create(['site_id' => $site->id, 'slug' => 'home']);
        PageBlock::factory()->create(['page_id' => $page->id, 'block_key' => 'banner', 'content' => ['image' => $used->id]]);

        $this->actingAs($admin)->from('/own/media')->delete("/own/media/{$free->id}")->assertRedirect('/own/media');
        $this->assertDatabaseMissing('media', ['id' => $free->id]);
        $this->assertToast('success', 'Image deleted.');

        $this->actingAs($admin)->delete("/own/media/{$used->id}");
        $this->assertDatabaseHas('media', ['id' => $used->id]);
        $this->assertToast('error', 'in use');

        $this->actingAs($admin)->delete("/own/media/{$used->id}", ['force' => 1]);
        $this->assertDatabaseMissing('media', ['id' => $used->id]);
    }

    public function test_bulk_actions_validate_their_ids(): void
    {
        $site = $this->site('own');
        $admin = $this->member($site, SiteRole::ADMIN);

        foreach (['/own/media/bulk-move', '/own/media/bulk-delete'] as $url) {
            $this->actingAs($admin)->post($url, [])->assertSessionHasErrors('ids');
            $this->actingAs($admin)->post($url, ['ids' => 'nope'])->assertSessionHasErrors('ids');
            $this->actingAs($admin)->post($url, ['ids' => ['a']])->assertSessionHasErrors('ids.0');
            $this->actingAs($admin)->post($url, ['ids' => range(1, 201)])->assertSessionHasErrors('ids');
        }
    }

    public function test_bulk_move_files_the_sites_images_and_ignores_other_sites_ids(): void
    {
        $site = $this->site('own');
        $other = $this->site('other');
        $folder = MediaFolder::create(['site_id' => $site->id, 'name' => 'Team']);
        $mine = Media::factory()->count(2)->create(['site_id' => $site->id]);
        $foreign = Media::factory()->create(['site_id' => $other->id]);

        $this->actingAs($this->member($site))
            ->post('/own/media/bulk-move', ['ids' => [...$mine->pluck('id'), $foreign->id], 'folder_id' => $folder->id])
            ->assertRedirect();

        $this->assertSame(2, Media::where('folder_id', $folder->id)->count());
        $this->assertNull(Media::withoutGlobalScopes()->find($foreign->id)->folder_id);
        $this->assertToast('success', '2 images moved.');

        $this->actingAs($this->member($site))->post('/own/media/bulk-move', ['ids' => [$mine[0]->id], 'folder_id' => ''])->assertRedirect();
        $this->assertNull($mine[0]->fresh()->folder_id);
        $this->assertToast('success', '1 image moved.');
    }

    public function test_bulk_move_refuses_a_folder_of_another_site(): void
    {
        $site = $this->site('own');
        $other = $this->site('other');
        $foreignFolder = MediaFolder::create(['site_id' => $other->id, 'name' => 'Theirs']);
        $media = Media::factory()->create(['site_id' => $site->id]);

        $this->actingAs($this->member($site))->post('/own/media/bulk-move', ['ids' => [$media->id], 'folder_id' => $foreignFolder->id])
            ->assertSessionHasErrors('folder_id');
    }

    public function test_bulk_delete_with_everything_in_use_warns_instead_of_succeeding(): void
    {
        $site = $this->site('own');
        $admin = $this->member($site, SiteRole::ADMIN);
        $used = Media::factory()->create(['site_id' => $site->id]);
        BlockDefinition::factory()->create(['site_id' => $site->id, 'key' => 'banner', 'schema' => [['name' => 'image', 'type' => 'image']]]);
        $page = Page::factory()->create(['site_id' => $site->id, 'slug' => 'home']);
        PageBlock::factory()->create(['page_id' => $page->id, 'block_key' => 'banner', 'content' => ['image' => $used->id]]);

        $this->actingAs($admin)->post('/own/media/bulk-delete', ['ids' => [$used->id]])->assertRedirect();

        $this->assertToast('warning', '0 deleted, 1 kept because they are in use.');
        $this->assertDatabaseHas('media', ['id' => $used->id]);
    }

    // ---- Folders ---------------------------------------------------------------------------

    public function test_creating_and_renaming_folders(): void
    {
        $site = $this->site('own');
        $user = $this->member($site);
        $this->actingAs($user);

        $this->post('/own/media-folders', ['name' => '  Team  '])->assertRedirect('/own/media');
        $team = MediaFolder::firstOrFail();
        $this->assertSame('Team', $team->name);
        $this->assertToast('success', 'Folder saved.');

        $this->post('/own/media-folders', ['name' => 'Sub', 'parent_id' => $team->id])->assertRedirect("/own/media?folder={$team->id}");
        $sub = MediaFolder::where('name', 'Sub')->firstOrFail();
        $this->assertSame($team->id, $sub->parent_id);

        $this->post("/own/media-folders/{$sub->id}", ['name' => 'Renamed'])->assertRedirect("/own/media?folder={$sub->id}");
        $this->assertSame('Renamed', $sub->fresh()->name);
        $this->assertSame($team->id, $sub->fresh()->parent_id);
    }

    public function test_folder_validation(): void
    {
        $site = $this->site('own');
        $other = $this->site('other');
        $foreign = MediaFolder::create(['site_id' => $other->id, 'name' => 'Theirs']);
        $team = MediaFolder::create(['site_id' => $site->id, 'name' => 'Team']);
        $mine = MediaFolder::create(['site_id' => $site->id, 'name' => 'Mine']);
        $this->actingAs($this->member($site));

        $this->post('/own/media-folders', [])->assertSessionHasErrors('name');
        $this->post('/own/media-folders', ['name' => str_repeat('x', 101)])->assertSessionHasErrors('name');
        $this->post('/own/media-folders', ['name' => 'X', 'parent_id' => $foreign->id])->assertSessionHasErrors('parent_id');
        $this->post('/own/media-folders', ['name' => 'Team'])->assertSessionHasErrors(['name' => 'A folder with this name already exists here.']);
        $this->post("/own/media-folders/{$mine->id}", ['name' => 'Team'])->assertSessionHasErrors('name');
        $this->post("/own/media-folders/{$mine->id}", ['name' => 'Mine'])->assertSessionHasNoErrors();
        $this->post("/own/media-folders/{$mine->id}", ['name' => 'X', 'parent_id' => $team->id])->assertSessionHasErrors('parent_id');
        $this->post("/own/media-folders/{$foreign->id}", ['name' => 'Hacked'])->assertNotFound();
        $this->delete("/own/media-folders/{$foreign->id}")->assertNotFound();
    }

    public function test_folders_can_be_nested_five_deep_and_no_further(): void
    {
        $site = $this->site('own');
        $this->actingAs($this->member($site));
        $parent = null;

        foreach (range(1, MediaFolder::MAX_DEPTH) as $level) {
            $this->post('/own/media-folders', ['name' => "Level $level", 'parent_id' => $parent?->id])->assertSessionHasNoErrors();
            $parent = MediaFolder::where('name', "Level $level")->firstOrFail();
        }

        $this->post('/own/media-folders', ['name' => 'Too deep', 'parent_id' => $parent->id])
            ->assertSessionHasErrors(['name' => 'Folders can be nested at most '.MediaFolder::MAX_DEPTH.' deep.']);
    }

    public function test_the_same_folder_name_is_allowed_under_different_parents(): void
    {
        $site = $this->site('own');
        $a = MediaFolder::create(['site_id' => $site->id, 'name' => 'A']);
        $this->actingAs($this->member($site));

        $this->post('/own/media-folders', ['name' => 'Shared'])->assertSessionHasNoErrors();
        $this->post('/own/media-folders', ['name' => 'Shared', 'parent_id' => $a->id])->assertSessionHasNoErrors();

        $this->assertSame(2, MediaFolder::where('name', 'Shared')->count());
    }

    public function test_deleting_a_folder_moves_its_contents_up_and_redirects_to_the_parent(): void
    {
        $site = $this->site('own');
        $parent = MediaFolder::create(['site_id' => $site->id, 'name' => 'Parent']);
        $child = MediaFolder::create(['site_id' => $site->id, 'name' => 'Child', 'parent_id' => $parent->id]);
        $grand = MediaFolder::create(['site_id' => $site->id, 'name' => 'Grand', 'parent_id' => $child->id]);
        $media = Media::factory()->create(['site_id' => $site->id, 'folder_id' => $child->id]);

        $this->actingAs($this->member($site))->delete("/own/media-folders/{$child->id}")->assertRedirect("/own/media?folder={$parent->id}");

        $this->assertDatabaseMissing('media_folders', ['id' => $child->id]);
        $this->assertSame($parent->id, $grand->fresh()->parent_id);
        $this->assertSame($parent->id, $media->fresh()->folder_id);
        $this->assertToast('success', 'Its contents moved up.');
    }
}
