<?php

namespace Tests\Feature\Characterization;

use App\Models\ActivityLog;
use App\Models\SiteRole;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

/**
 * /{site}/users: the members of one site. Owners > admins > editors; editors
 * cannot reach the page at all (404). See config/acl.php siteManage / siteOwner.
 */
class SiteMembersTest extends CharacterizationTestCase
{
    public function test_editors_get_a_404_on_every_members_route_and_nothing_changes(): void
    {
        $site = $this->site('own');
        $editor = $this->member($site, SiteRole::EDITOR);
        $other = $this->member($site, SiteRole::EDITOR);

        $this->actingAs($editor);

        $this->get('/own/users')->assertNotFound();
        $this->get('/own/users/create')->assertNotFound();
        $this->get("/own/users/{$other->id}")->assertNotFound();
        $this->post('/own/users', ['name' => 'X', 'email' => 'x@example.test', 'role' => 'editor'])->assertNotFound();
        $this->post("/own/users/{$other->id}", ['name' => 'X', 'email' => 'x@example.test'])->assertNotFound();
        $this->post("/own/users/{$other->id}/role", ['role' => 'owner'])->assertNotFound();
        $this->post("/own/users/{$other->id}/password")->assertNotFound();
        $this->delete("/own/users/{$other->id}")->assertNotFound();

        $this->assertSame(2, $site->users()->count());
    }

    public function test_admins_manage_members_but_cannot_change_roles(): void
    {
        $site = $this->site('own');
        $admin = $this->member($site, SiteRole::ADMIN);
        $editor = $this->member($site, SiteRole::EDITOR);

        $this->actingAs($admin);

        $this->get('/own/users')->assertOk();
        $this->get('/own/users/create')->assertNotFound(); // off until site-side invites ship
        $this->get("/own/users/{$editor->id}")->assertOk();
        $this->post("/own/users/{$editor->id}/role", ['role' => 'admin'])->assertNotFound();
        $this->assertSame(SiteRole::EDITOR, $editor->roleOn($site));
    }

    public function test_site_roles_cannot_add_members_or_reset_passwords_for_now(): void
    {
        $site = $this->site('own');
        $owner = $this->member($site, SiteRole::OWNER);
        $member = $this->member($site, SiteRole::EDITOR);
        $hash = $member->password;

        $this->actingAs($owner);

        $this->get('/own/users/create')->assertNotFound();
        $this->post('/own/users', ['name' => 'New', 'email' => 'new@example.test', 'role' => 'editor'])->assertNotFound();
        $this->post("/own/users/{$member->id}/password", ['password' => 'A-chosen-password-1!'])->assertNotFound();

        $this->assertDatabaseMissing('users', ['email' => 'new@example.test']);
        $this->assertSame($hash, $member->fresh()->password);
    }

    public function test_an_owner_adds_a_brand_new_person_with_a_generated_password_shown_once(): void
    {
        $this->markTestSkipped('Off: site-side adding is closed in config/acl.php until it becomes an invite.');

        $site = $this->site('own');
        $owner = $this->member($site, SiteRole::OWNER);

        $response = $this->actingAs($owner)->post('/own/users', ['name' => 'New Person', 'email' => 'new@example.test', 'role' => SiteRole::EDITOR]);

        $new = User::where('email', 'new@example.test')->firstOrFail();
        $response->assertRedirect("/own/users/{$new->id}");
        $this->assertSame(16, strlen(session('shown_password')));
        $this->assertTrue(Hash::check(session('shown_password'), $new->password));
        $this->assertSame(SiteRole::EDITOR, $new->roleOn($site));
        $this->assertToast('success', 'Member added.');

        $log = ActivityLog::where('subject_type', 'user')->where('event', 'member_added')->firstOrFail();
        $this->assertSame($owner->id, $log->user_id);
    }

    public function test_adding_an_existing_account_attaches_it_without_changing_the_account_or_showing_a_password(): void
    {
        $this->markTestSkipped('Off: site-side adding is closed in config/acl.php until it becomes an invite.');

        $site = $this->site('own');
        $owner = $this->member($site, SiteRole::OWNER);
        $existing = User::factory()->create(['name' => 'Original', 'email' => 'old@example.test']);

        $this->actingAs($owner)->post('/own/users', ['name' => 'Ignored Name', 'email' => 'old@example.test', 'role' => SiteRole::ADMIN])
            ->assertRedirect("/own/users/{$existing->id}");

        $this->assertNull(session('shown_password'));
        $this->assertSame('Original', $existing->fresh()->name);
        $this->assertSame(SiteRole::ADMIN, $existing->roleOn($site));
    }

    public function test_adding_a_member_validates_input_and_refuses_duplicates(): void
    {
        $this->markTestSkipped('Off: site-side adding is closed in config/acl.php until it becomes an invite.');

        $site = $this->site('own');
        $owner = $this->member($site, SiteRole::OWNER, ['email' => 'owner@example.test']);

        $this->actingAs($owner)->post('/own/users', [])->assertSessionHasErrors(['name', 'email', 'role']);
        $this->actingAs($owner)->post('/own/users', ['name' => 'X', 'email' => 'nope', 'role' => 'editor'])->assertSessionHasErrors('email');
        $this->actingAs($owner)->post('/own/users', ['name' => 'X', 'email' => 'x@example.test', 'role' => 'boss'])->assertSessionHasErrors('role');
        $this->actingAs($owner)->post('/own/users', ['name' => 'X', 'email' => 'owner@example.test', 'role' => 'editor'])
            ->assertSessionHasErrors(['email' => 'This person is already a member of the site.']);

        $this->assertSame(1, $site->users()->count());
    }

    public function test_only_owners_can_add_another_owner_and_admins_are_limited_to_admin_and_editor(): void
    {
        $this->markTestSkipped('Off: site-side adding is closed in config/acl.php until it becomes an invite.');

        $site = $this->site('own');
        $admin = $this->member($site, SiteRole::ADMIN);

        $this->actingAs($admin)->post('/own/users', ['name' => 'X', 'email' => 'x@example.test', 'role' => 'owner'])->assertSessionHasErrors('role');
        $this->actingAs($admin)->post('/own/users', ['name' => 'X', 'email' => 'x@example.test', 'role' => 'admin'])->assertSessionHasNoErrors();

        $owner = $this->member($site, SiteRole::OWNER);
        $this->actingAs($owner)->post('/own/users', ['name' => 'Y', 'email' => 'y@example.test', 'role' => 'owner'])->assertSessionHasNoErrors();
        $this->assertSame(SiteRole::OWNER, User::where('email', 'y@example.test')->firstOrFail()->roleOn($site));
    }

    public function test_a_member_of_a_single_site_can_have_name_and_email_edited_and_it_is_logged(): void
    {
        $site = $this->site('own');
        $owner = $this->member($site, SiteRole::OWNER);
        $member = $this->member($site, SiteRole::EDITOR, ['name' => 'Old', 'email' => 'old@example.test']);

        $this->actingAs($owner)->post("/own/users/{$member->id}", ['name' => 'New', 'email' => 'new@example.test'])
            ->assertRedirect("/own/users/{$member->id}");

        $this->assertSame('New', $member->fresh()->name);
        $this->assertSame('new@example.test', $member->fresh()->email);
        $this->assertToast('success', 'Member saved.');
        $this->assertSame(1, ActivityLog::where('subject_type', 'user')->where('event', 'updated')->count());
    }

    public function test_the_member_page_tells_the_ui_what_the_viewer_may_do(): void
    {
        $site = $this->site('own');
        $other = $this->site('elsewhere');
        $owner = $this->member($site, SiteRole::OWNER);
        $admin = $this->member($site, SiteRole::ADMIN);
        $editor = $this->member($site, SiteRole::EDITOR);
        $shared = $this->member($site, SiteRole::EDITOR);
        $shared->sites()->attach($other->id, ['role' => 'editor']);

        $flags = fn ($viewer, $target) => $this->actingAs($viewer)->get("/own/users/{$target->id}")
            ->viewData('page')['props'];

        $asOwner = $flags($owner, $editor);
        $this->assertTrue($asOwner['canChangeRole'] && $asOwner['canEditAccount'] && $asOwner['canRemove']);

        $asAdminOnEditor = $flags($admin, $editor);
        $this->assertFalse($asAdminOnEditor['canChangeRole']);
        $this->assertTrue($asAdminOnEditor['canEditAccount'] && $asAdminOnEditor['canRemove']);

        $asAdminOnOwner = $flags($admin, $owner);
        $this->assertFalse($asAdminOnOwner['canEditAccount'] || $asAdminOnOwner['canRemove']);

        $this->assertFalse($flags($owner, $shared)['canEditAccount']);
        $this->assertTrue($flags($owner, $owner)['member']['is_self']);
    }

    public function test_editing_a_member_validates_name_and_a_unique_email(): void
    {
        $site = $this->site('own');
        $owner = $this->member($site, SiteRole::OWNER, ['email' => 'owner@example.test']);
        $member = $this->member($site, SiteRole::EDITOR);

        $this->actingAs($owner)->post("/own/users/{$member->id}", ['name' => '', 'email' => 'ok@example.test'])->assertSessionHasErrors('name');
        $this->actingAs($owner)->post("/own/users/{$member->id}", ['name' => 'X', 'email' => 'owner@example.test'])->assertSessionHasErrors('email');
        $this->actingAs($owner)->post("/own/users/{$member->id}", ['name' => 'X', 'email' => $member->email])->assertSessionHasNoErrors();
    }

    public function test_accounts_shared_with_other_sites_or_held_by_admins_cannot_be_edited_or_have_their_password_reset(): void
    {
        $site = $this->site('own');
        $other = $this->site('other');
        $owner = $this->member($site, SiteRole::OWNER);
        $shared = $this->member($site, SiteRole::EDITOR);
        $shared->sites()->attach($other->id, ['role' => 'editor']);
        $platformAdmin = User::factory()->admin()->memberOf($site, SiteRole::EDITOR)->create();

        foreach ([$shared, $platformAdmin] as $member) {
            $this->actingAs($owner)->post("/own/users/{$member->id}", ['name' => 'Hacked', 'email' => 'h@example.test'])->assertForbidden();
            $this->assertNotSame('Hacked', $member->fresh()->name);
        }
    }

    public function test_resetting_a_members_password_sets_the_given_one_or_generates_one_and_logs_it(): void
    {
        $this->markTestSkipped('Off: site-side password reset is closed in config/acl.php until it becomes an emailed link.');

        $site = $this->site('own');
        $owner = $this->member($site, SiteRole::OWNER);
        $member = $this->member($site, SiteRole::EDITOR);

        $this->actingAs($owner)->post("/own/users/{$member->id}/password", ['password' => 'short'])->assertSessionHasErrors('password');

        $this->actingAs($owner)->post("/own/users/{$member->id}/password", ['password' => 'chosen-password'])
            ->assertRedirect("/own/users/{$member->id}")
            ->assertSessionHas('shown_password', 'chosen-password');
        $this->assertTrue(Hash::check('chosen-password', $member->fresh()->password));

        $this->actingAs($owner)->post("/own/users/{$member->id}/password");
        $this->assertSame(16, strlen(session('shown_password')));
        $this->assertSame(2, ActivityLog::where('event', 'password_reset')->count());
    }

    public function test_an_owner_changes_a_role_logs_it_and_the_role_is_validated(): void
    {
        $site = $this->site('own');
        $owner = $this->member($site, SiteRole::OWNER);
        $member = $this->member($site, SiteRole::EDITOR);

        $this->actingAs($owner)->post("/own/users/{$member->id}/role", [])->assertSessionHasErrors('role');
        $this->actingAs($owner)->post("/own/users/{$member->id}/role", ['role' => 'boss'])->assertSessionHasErrors('role');

        $this->actingAs($owner)->post("/own/users/{$member->id}/role", ['role' => SiteRole::ADMIN])->assertRedirect("/own/users/{$member->id}");

        $this->assertSame(SiteRole::ADMIN, $member->roleOn($site));
        $log = ActivityLog::where('event', 'role_changed')->firstOrFail();
        $this->assertSame(['old' => 'editor', 'new' => 'admin'], $log->changes['role']);
    }

    public function test_you_cannot_change_your_own_role_or_remove_yourself(): void
    {
        $site = $this->site('own');
        $owner = $this->member($site, SiteRole::OWNER);
        $this->member($site, SiteRole::OWNER);

        $this->actingAs($owner)->post("/own/users/{$owner->id}/role", ['role' => 'editor'])->assertStatus(422);
        $this->actingAs($owner)->delete("/own/users/{$owner->id}")->assertStatus(422);

        $this->assertSame(SiteRole::OWNER, $owner->roleOn($site));
    }

    public function test_removing_a_member_only_takes_them_off_this_site_and_is_logged(): void
    {
        $site = $this->site('own');
        $other = $this->site('other');
        $owner = $this->member($site, SiteRole::OWNER);
        $member = $this->member($site, SiteRole::EDITOR);
        $member->sites()->attach($other->id, ['role' => 'editor']);

        $this->actingAs($owner)->delete("/own/users/{$member->id}")->assertRedirect('/own/users');

        $this->assertSame(SiteRole::EDITOR, $member->roleOn($other));
        $this->assertNull($member->roleOn($site));
        $this->assertDatabaseHas('users', ['id' => $member->id]);
        $this->assertSame(1, ActivityLog::where('event', 'member_removed')->count());
    }

    public function test_a_site_keeps_at_least_one_owner(): void
    {
        $site = $this->site('own');
        $admin = $this->admin();
        $owner = $this->member($site, SiteRole::OWNER);

        $this->actingAs($admin)->post("/own/users/{$owner->id}/role", ['role' => 'editor'])->assertStatus(422);
        $this->actingAs($admin)->delete("/own/users/{$owner->id}")->assertStatus(422);

        $this->assertSame(SiteRole::OWNER, $owner->roleOn($site));
    }

    public function test_admins_cannot_edit_remove_or_reset_owners(): void
    {
        $site = $this->site('own');
        $admin = $this->member($site, SiteRole::ADMIN);
        $owner = $this->member($site, SiteRole::OWNER);

        $this->actingAs($admin)->post("/own/users/{$owner->id}", ['name' => 'X', 'email' => 'x@example.test'])->assertForbidden();
        $this->actingAs($admin)->delete("/own/users/{$owner->id}")->assertForbidden();
    }

    public function test_a_user_of_another_site_is_a_404_in_every_members_route(): void
    {
        $site = $this->site('own');
        $other = $this->site('other');
        $owner = $this->member($site, SiteRole::OWNER);
        $foreign = $this->member($other, SiteRole::OWNER);

        $this->actingAs($owner);

        $this->get("/own/users/{$foreign->id}")->assertNotFound();
        $this->post("/own/users/{$foreign->id}", ['name' => 'X', 'email' => 'x@example.test'])->assertNotFound();
        $this->post("/own/users/{$foreign->id}/role", ['role' => 'editor'])->assertNotFound();
        $this->post("/own/users/{$foreign->id}/password")->assertNotFound();
        $this->delete("/own/users/{$foreign->id}")->assertNotFound();
    }
}
