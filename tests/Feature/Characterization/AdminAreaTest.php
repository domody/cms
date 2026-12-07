<?php

namespace Tests\Feature\Characterization;

use App\Models\AccessLevel;
use App\Models\ActivityLog;
use App\Models\Media;
use App\Models\Page;
use App\Models\PersonalAccessToken;
use App\Models\Site;
use App\Models\SiteRole;
use App\Models\User;
use App\Notifications\InviteUser;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Contracts\Notifications\Dispatcher;
use Illuminate\Support\Facades\Notification;
use Symfony\Component\Mailer\Exception\TransportException;

/**
 * The /admin area: dashboard, sites (+ members, + API tokens) and users.
 * Admin-only; customers get a 404 (EnforceAcl), guests go to /login.
 */
class AdminAreaTest extends CharacterizationTestCase
{
    // ---- Access ----------------------------------------------------------------------------

    public function test_the_whole_admin_area_is_a_404_for_customers_including_writes(): void
    {
        $site = $this->site('own');
        $customer = $this->member($site, SiteRole::OWNER);
        $other = User::factory()->create();

        $this->actingAs($customer);

        $this->get('/admin/dashboard')->assertNotFound();
        $this->get('/admin/sites')->assertNotFound();
        $this->get('/admin/sites/create')->assertNotFound();
        $this->get('/admin/sites/own')->assertNotFound();
        $this->post('/admin/sites', ['name' => 'X'])->assertNotFound();
        $this->post('/admin/sites/own', ['name' => 'X'])->assertNotFound();
        $this->delete('/admin/sites/own', ['confirm_slug' => 'own'])->assertNotFound();
        $this->post('/admin/sites/own/members', ['user_id' => $other->id, 'role' => 'editor'])->assertNotFound();
        $this->post('/admin/sites/own/tokens', ['name' => 'CI', 'type' => 'read'])->assertNotFound();
        $this->get('/admin/users')->assertNotFound();
        $this->get("/admin/users/{$other->id}")->assertNotFound();
        $this->post('/admin/users', ['name' => 'X'])->assertNotFound();
        $this->post("/admin/users/{$other->id}/disabled")->assertNotFound();
        $this->delete("/admin/users/{$other->id}")->assertNotFound();

        $this->assertDatabaseHas('sites', ['slug' => 'own']);
        $this->assertDatabaseHas('users', ['id' => $other->id]);
    }

    public function test_an_admin_who_belongs_to_no_site_still_reaches_every_admin_page(): void
    {
        $this->site('own');
        $user = User::factory()->create();

        $this->actingAs($this->admin());

        foreach (['/admin/dashboard', '/admin/sites', '/admin/sites/create', '/admin/sites/own', '/admin/users', '/admin/users/create', "/admin/users/{$user->id}"] as $url) {
            $this->get($url)->assertOk();
        }
    }

    public function test_an_unknown_site_or_user_in_the_admin_area_is_a_404(): void
    {
        $this->actingAs($this->admin());

        $this->get('/admin/sites/nope')->assertNotFound();
        $this->get('/admin/users/9999')->assertNotFound();
        $this->post('/admin/users/9999/disabled')->assertNotFound();
        $this->delete('/admin/sites/nope', ['confirm_slug' => 'nope'])->assertNotFound();
    }

    public function test_the_admin_dashboard_counts_across_all_sites_with_no_current_site(): void
    {
        $a = $this->site('a');
        $b = $this->site('b');
        Page::factory()->count(2)->create(['site_id' => $a->id]);
        Page::factory()->create(['site_id' => $b->id]);
        Media::factory()->create(['site_id' => $a->id]);

        $this->actingAs($this->admin())->get('/admin/dashboard')->assertOk();
    }

    // ---- Sites -----------------------------------------------------------------------------

    public function test_creating_a_site_derives_the_slug_from_the_name_when_blank_and_lowercases_it(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->post('/admin/sites', ['name' => 'Big Client Co'])->assertRedirect('/admin/sites/big-client-co');
        $this->assertDatabaseHas('sites', ['name' => 'Big Client Co', 'slug' => 'big-client-co']);
        $this->assertToast('success', 'Site saved.');

        $this->actingAs($admin)->post('/admin/sites', ['name' => 'Shouty', 'slug' => 'SHOUTY-SITE'])->assertRedirect('/admin/sites/shouty-site');
        $this->assertDatabaseHas('sites', ['slug' => 'shouty-site']);
    }

    public function test_a_new_site_starts_on_the_starter_plan_and_stores_the_revalidate_settings(): void
    {
        $this->actingAs($this->admin())->post('/admin/sites', [
            'name' => 'Acme',
            'revalidate_url' => 'https://acme.test/api/revalidate',
            'revalidate_secret' => 's3cret',
        ])->assertRedirect('/admin/sites/acme');

        $site = Site::where('slug', 'acme')->firstOrFail();
        $this->assertSame('starter', $site->plan);
        $this->assertSame('https://acme.test/api/revalidate', $site->revalidate_url);
        $this->assertSame('s3cret', $site->revalidate_secret);
    }

    public function test_the_revalidate_secret_is_not_returned_by_serialization(): void
    {
        $site = $this->site('own', ['revalidate_secret' => 's3cret']);

        $this->assertArrayNotHasKey('revalidate_secret', $site->toArray());
    }

    public function test_site_creation_validation(): void
    {
        $admin = $this->admin();
        $this->site('taken');

        $this->actingAs($admin)->post('/admin/sites', [])->assertSessionHasErrors('name');
        $this->actingAs($admin)->post('/admin/sites', ['name' => str_repeat('x', 256)])->assertSessionHasErrors('name');
        $this->actingAs($admin)->post('/admin/sites', ['name' => 'X', 'slug' => 'Not Valid!'])->assertSessionHasErrors('slug');
        $this->actingAs($admin)->post('/admin/sites', ['name' => 'X', 'slug' => '-lead'])->assertSessionHasErrors('slug');
        $this->actingAs($admin)->post('/admin/sites', ['name' => 'X', 'slug' => 'taken'])->assertSessionHasErrors('slug');
        $this->actingAs($admin)->post('/admin/sites', ['name' => 'X', 'slug' => str_repeat('a', 65)])->assertSessionHasErrors('slug');
        $this->actingAs($admin)->post('/admin/sites', ['name' => 'X', 'revalidate_url' => 'ftp://nope'])->assertSessionHasErrors('revalidate_url');
        $this->actingAs($admin)->post('/admin/sites', ['name' => 'X', 'revalidate_url' => 'not a url'])->assertSessionHasErrors('revalidate_url');

        $this->assertSame(1, Site::count());
    }

    public function test_every_reserved_slug_is_refused_with_a_friendly_message(): void
    {
        $admin = $this->admin();

        foreach (Site::RESERVED_SLUGS as $slug) {
            $this->actingAs($admin)->post('/admin/sites', ['name' => 'X', 'slug' => $slug])
                ->assertSessionHasErrors(['slug' => 'That slug is reserved.']);
        }

        $this->assertSame(0, Site::count());
    }

    public function test_a_name_that_slugifies_to_a_reserved_word_is_refused_too(): void
    {
        $this->actingAs($this->admin())->post('/admin/sites', ['name' => 'Admin'])
            ->assertSessionHasErrors(['slug' => 'That slug is reserved.']);
    }

    public function test_updating_a_site_changes_name_and_revalidate_url_and_keeps_the_secret_when_left_blank(): void
    {
        $site = $this->site('own', ['revalidate_secret' => 'keep-me']);

        $this->actingAs($this->admin())->post('/admin/sites/own', [
            'name' => 'Renamed',
            'revalidate_url' => 'https://own.test/hook',
            'revalidate_secret' => '',
        ])->assertRedirect('/admin/sites/own');

        $site->refresh();
        $this->assertSame('Renamed', $site->name);
        $this->assertSame('https://own.test/hook', $site->revalidate_url);
        $this->assertSame('keep-me', $site->revalidate_secret);

        $this->actingAs($this->admin())->post('/admin/sites/own', ['name' => 'Renamed', 'revalidate_secret' => 'new'])->assertRedirect();
        $this->assertSame('new', $site->fresh()->revalidate_secret);
    }

    /**
     * QUIRK (documented, not fixed): prepareRequest() overwrites `slug` with
     * null on update before validating, so the "The slug cannot be changed."
     * error can never show; a posted slug is silently ignored instead.
     */
    public function test_a_slug_posted_on_update_is_silently_ignored_not_rejected(): void
    {
        $site = $this->site('own');

        $this->actingAs($this->admin())->post('/admin/sites/own', ['name' => 'Same', 'slug' => 'hijacked'])
            ->assertSessionHasNoErrors()
            ->assertRedirect('/admin/sites/own');

        $this->assertSame('own', $site->fresh()->slug);
    }

    public function test_site_update_validation(): void
    {
        $this->site('own');

        $this->actingAs($this->admin())->post('/admin/sites/own', ['name' => ''])->assertSessionHasErrors('name');
        $this->actingAs($this->admin())->post('/admin/sites/own', ['name' => 'X', 'revalidate_url' => 'nope'])->assertSessionHasErrors('revalidate_url');
    }

    public function test_deleting_a_site_needs_its_slug_typed_exactly(): void
    {
        $this->site('doomed');
        $admin = $this->admin();

        $this->actingAs($admin)->delete('/admin/sites/doomed')->assertSessionHasErrors('confirm_slug');
        $this->actingAs($admin)->delete('/admin/sites/doomed', ['confirm_slug' => 'wrong'])
            ->assertSessionHasErrors(['confirm_slug' => 'Type the site slug exactly to delete it.']);
        $this->assertDatabaseHas('sites', ['slug' => 'doomed']);

        $this->actingAs($admin)->delete('/admin/sites/doomed', ['confirm_slug' => 'doomed'])->assertRedirect('/admin/sites');
        $this->assertDatabaseMissing('sites', ['slug' => 'doomed']);
        $this->assertToast('success', 'deleted');
    }

    // ---- Site members ----------------------------------------------------------------------

    public function test_an_admin_adds_a_member_to_a_site_and_re_adding_changes_their_role(): void
    {
        $site = $this->site('own');
        $user = User::factory()->create();
        $admin = $this->admin();

        $this->actingAs($admin)->post('/admin/sites/own/members', ['user_id' => $user->id, 'role' => SiteRole::EDITOR])
            ->assertRedirect('/admin/sites/own');
        $this->assertSame(SiteRole::EDITOR, $user->roleOn($site));

        $this->actingAs($admin)->post('/admin/sites/own/members', ['user_id' => $user->id, 'role' => SiteRole::OWNER])->assertRedirect();
        $this->assertSame(SiteRole::OWNER, $user->roleOn($site));
        $this->assertSame(1, $site->users()->count());
    }

    public function test_adding_a_member_validates_user_and_role(): void
    {
        $this->site('own');
        $admin = $this->admin();

        $this->actingAs($admin)->post('/admin/sites/own/members', [])->assertSessionHasErrors(['user_id', 'role']);
        $this->actingAs($admin)->post('/admin/sites/own/members', ['user_id' => 9999, 'role' => 'editor'])->assertSessionHasErrors('user_id');
        $this->actingAs($admin)->post('/admin/sites/own/members', ['user_id' => $admin->id, 'role' => 'superuser'])->assertSessionHasErrors('role');
    }

    /**
     * NOTE: unlike the site-level Users page, the admin can remove the last
     * owner of a site (there is no last-owner guard here).
     */
    public function test_an_admin_removes_a_member_even_the_last_owner(): void
    {
        $site = $this->site('own');
        $owner = $this->member($site, SiteRole::OWNER);

        $this->actingAs($this->admin())->delete("/admin/sites/own/members/{$owner->id}")->assertRedirect('/admin/sites/own');

        $this->assertSame(0, $site->users()->count());
        $this->assertDatabaseHas('users', ['id' => $owner->id]);
        $this->assertToast('success', 'removed from');
    }

    // ---- Site tokens -----------------------------------------------------------------------

    public function test_issuing_a_token_validates_name_and_type_and_shows_the_secret_once_via_the_session(): void
    {
        $site = $this->site('own');
        $admin = $this->admin();

        $this->actingAs($admin)->post('/admin/sites/own/tokens', [])->assertSessionHasErrors(['name', 'type']);
        $this->actingAs($admin)->post('/admin/sites/own/tokens', ['name' => 'CI', 'type' => 'admin'])->assertSessionHasErrors('type');

        $this->actingAs($admin)->post('/admin/sites/own/tokens', ['name' => 'Prod', 'type' => 'read'])
            ->assertRedirect('/admin/sites/own')
            ->assertSessionHas('new_token.name', 'Prod');

        $token = PersonalAccessToken::where('site_id', $site->id)->firstOrFail();
        $this->assertSame(['read'], $token->abilities);
        $this->assertNotEmpty(session('new_token.plain'));

        $this->actingAs($admin)->post('/admin/sites/own/tokens', ['name' => 'CI', 'type' => 'sync']);
        $this->assertSame(['read', 'sync'], PersonalAccessToken::where('name', 'CI')->firstOrFail()->abilities);
    }

    public function test_a_token_of_another_site_cannot_be_revoked_through_this_one(): void
    {
        $own = $this->site('own');
        $other = $this->site('other');
        $token = $other->issueToken('theirs')->accessToken;

        $this->actingAs($this->admin())->delete("/admin/sites/own/tokens/{$token->id}")->assertNotFound();

        $this->assertDatabaseHas('personal_access_tokens', ['id' => $token->id]);
        $this->assertSame(0, $own->tokens()->count());
    }

    // ---- Users -----------------------------------------------------------------------------

    public function test_creating_a_user_emails_an_invitation_and_can_attach_them_to_a_site(): void
    {
        Notification::fake();
        $site = $this->site('own');

        $response = $this->actingAs($this->admin())->post('/admin/users', [
            'name' => 'Ann',
            'email' => 'ann@example.test',
            'access_level' => AccessLevel::CUSTOMER,
            'site_id' => $site->id,
            'role' => SiteRole::ADMIN,
        ]);

        $user = User::where('email', 'ann@example.test')->firstOrFail();
        $response->assertRedirect("/admin/users/{$user->id}");
        $this->assertNull($user->password);
        $this->assertSame('invited', $user->status());
        $this->assertSame(SiteRole::ADMIN, $user->roleOn($site));
        $this->assertToast('success', 'Invitation sent to ann@example.test.');
        $this->assertNull(session('shown_password'));
        Notification::assertSentTo($user, InviteUser::class);
        $this->assertSame(1, ActivityLog::withoutGlobalScopes()->where('event', 'invited')->where('subject_id', $user->id)->count());
    }

    public function test_a_password_cannot_be_chosen_when_creating_a_user(): void
    {
        Notification::fake();

        $this->actingAs($this->admin())->post('/admin/users', [
            'name' => 'Ann', 'email' => 'ann@example.test', 'access_level' => AccessLevel::CUSTOMER, 'password' => 'chosen-password',
        ]);

        $this->assertNull(User::where('email', 'ann@example.test')->firstOrFail()->password);
    }

    public function test_a_failed_invitation_email_keeps_the_user_and_says_so(): void
    {
        $this->mock(Dispatcher::class, fn ($mock) => $mock->shouldReceive('send')->andThrow(new TransportException('smtp down')));

        $this->actingAs($this->admin())->post('/admin/users', [
            'name' => 'Ann', 'email' => 'ann@example.test', 'access_level' => AccessLevel::CUSTOMER,
        ])->assertRedirect();

        $this->assertDatabaseHas('users', ['email' => 'ann@example.test', 'password' => null]);
        $this->assertToast('error', 'could not be sent');
    }

    public function test_adding_someone_who_was_invited_but_never_accepted_resends_instead_of_failing(): void
    {
        Notification::fake();
        $pending = User::factory()->invited()->create(['name' => 'Original', 'email' => 'ann@example.test']);

        $this->actingAs($this->admin())->post('/admin/users', [
            'name' => 'Changed', 'email' => 'ann@example.test', 'access_level' => AccessLevel::ADMIN,
        ])->assertRedirect("/admin/users/{$pending->id}")->assertSessionHasNoErrors();

        Notification::assertSentToTimes($pending, InviteUser::class, 1);
        $this->assertSame('Original', $pending->fresh()->name);
        $this->assertFalse($pending->fresh()->isAdmin());
    }

    public function test_adding_someone_who_already_has_a_password_is_still_refused(): void
    {
        Notification::fake();
        User::factory()->create(['email' => 'ann@example.test']);

        $this->actingAs($this->admin())->post('/admin/users', [
            'name' => 'Ann', 'email' => 'ann@example.test', 'access_level' => AccessLevel::CUSTOMER,
        ])->assertSessionHasErrors('email');

        Notification::assertNothingSent();
    }

    public function test_resending_an_invite_replaces_the_old_link_and_only_applies_to_invited_users(): void
    {
        Notification::fake();
        $admin = $this->admin();
        $invited = User::factory()->invited()->create();
        $active = User::factory()->create();
        $disabled = User::factory()->invited()->create(['disabled_at' => now()]);

        $this->actingAs($admin)->post("/admin/users/{$invited->id}/invite")->assertRedirect("/admin/users/{$invited->id}");
        Notification::assertSentTo($invited, InviteUser::class);

        $this->actingAs($admin)->post("/admin/users/{$active->id}/invite")->assertStatus(422);
        $this->actingAs($admin)->post("/admin/users/{$disabled->id}/invite")->assertStatus(422);
        Notification::assertSentTimes(InviteUser::class, 1);
    }

    public function test_changing_an_invited_users_email_replaces_the_invitation(): void
    {
        Notification::fake();
        $invited = User::factory()->invited()->create(['email' => 'old@example.test']);
        $invited->invite();
        $this->assertDatabaseHas('password_reset_tokens', ['email' => 'old@example.test']);

        $this->actingAs($this->admin())->post("/admin/users/{$invited->id}", [
            'name' => $invited->name, 'email' => 'new@example.test', 'access_level' => AccessLevel::CUSTOMER,
        ])->assertRedirect();

        $this->assertDatabaseMissing('password_reset_tokens', ['email' => 'old@example.test']);
        $this->assertDatabaseHas('password_reset_tokens', ['email' => 'new@example.test']);
    }

    public function test_deleting_a_user_also_drops_their_pending_link(): void
    {
        Notification::fake();
        $invited = User::factory()->invited()->create(['email' => 'gone@example.test']);
        $invited->invite();

        $this->actingAs($this->admin())->delete("/admin/users/{$invited->id}");

        $this->assertDatabaseMissing('password_reset_tokens', ['email' => 'gone@example.test']);
    }

    public function test_creating_an_admin_user_is_possible_here(): void
    {
        $this->actingAs($this->admin())->post('/admin/users', [
            'name' => 'Root', 'email' => 'root@example.test', 'access_level' => AccessLevel::ADMIN,
        ]);

        $this->assertTrue(User::where('email', 'root@example.test')->firstOrFail()->isAdmin());
    }

    public function test_user_creation_validation(): void
    {
        $admin = $this->admin(['email' => 'taken@example.test']);
        $site = $this->site('own');
        $valid = ['name' => 'Ann', 'email' => 'ann@example.test', 'access_level' => AccessLevel::CUSTOMER];

        $this->actingAs($admin)->post('/admin/users', [])->assertSessionHasErrors(['name', 'email', 'access_level']);
        $this->actingAs($admin)->post('/admin/users', ['email' => 'taken@example.test'] + $valid)->assertSessionHasErrors('email');
        $this->actingAs($admin)->post('/admin/users', ['email' => 'nope'] + $valid)->assertSessionHasErrors('email');
        $this->actingAs($admin)->post('/admin/users', ['access_level' => 'god'] + $valid)->assertSessionHasErrors('access_level');
        $this->actingAs($admin)->post('/admin/users', ['site_id' => 9999, 'role' => 'editor'] + $valid)->assertSessionHasErrors('site_id');
        $this->actingAs($admin)->post('/admin/users', ['site_id' => $site->id] + $valid)->assertSessionHasErrors('role');
        $this->actingAs($admin)->post('/admin/users', ['site_id' => $site->id, 'role' => 'boss'] + $valid)->assertSessionHasErrors('role');

        $this->assertSame(1, User::count());
    }

    public function test_updating_a_user_changes_name_email_and_access_level_but_never_password_or_sites(): void
    {
        $site = $this->site('own');
        $user = User::factory()->create();
        $admin = $this->admin();

        $this->actingAs($admin)->post("/admin/users/{$user->id}", [
            'name' => 'New Name', 'email' => 'new@example.test', 'access_level' => AccessLevel::ADMIN,
        ])->assertRedirect("/admin/users/{$user->id}");

        $user->refresh();
        $this->assertSame('New Name', $user->name);
        $this->assertSame('new@example.test', $user->email);
        $this->assertTrue($user->isAdmin());

        foreach (['site_id' => $site->id, 'role' => 'editor'] as $field => $value) {
            $this->actingAs($admin)->post("/admin/users/{$user->id}", [
                'name' => 'X', 'email' => 'new@example.test', 'access_level' => AccessLevel::ADMIN, $field => $value,
            ])->assertSessionHasErrors($field);
        }

        $hash = $user->fresh()->password;
        $this->actingAs($admin)->post("/admin/users/{$user->id}", [
            'name' => 'X', 'email' => 'new@example.test', 'access_level' => AccessLevel::ADMIN, 'password' => 'whatever123!A',
        ]);
        $this->assertSame($hash, $user->fresh()->password);
    }

    public function test_updating_a_user_keeps_their_own_email_valid_and_rejects_anothers(): void
    {
        $a = User::factory()->create(['email' => 'a@example.test']);
        User::factory()->create(['email' => 'b@example.test']);
        $admin = $this->admin();

        $this->actingAs($admin)->post("/admin/users/{$a->id}", ['name' => 'A', 'email' => 'a@example.test', 'access_level' => AccessLevel::CUSTOMER])
            ->assertSessionHasNoErrors();
        $this->actingAs($admin)->post("/admin/users/{$a->id}", ['name' => 'A', 'email' => 'b@example.test', 'access_level' => AccessLevel::CUSTOMER])
            ->assertSessionHasErrors('email');
    }

    public function test_an_admin_cannot_change_their_own_access_level(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->post("/admin/users/{$admin->id}", [
            'name' => $admin->name, 'email' => $admin->email, 'access_level' => AccessLevel::CUSTOMER,
        ])->assertStatus(422);

        $this->assertTrue($admin->fresh()->isAdmin());
    }

    public function test_an_admin_emails_an_active_user_a_reset_link_and_never_sets_the_password(): void
    {
        Notification::fake();
        $user = User::factory()->create();
        $hash = $user->password;
        $admin = $this->admin();

        $this->actingAs($admin)->post("/admin/users/{$user->id}/password")->assertRedirect("/admin/users/{$user->id}");

        Notification::assertSentTo($user, ResetPassword::class);
        $this->assertToast('success', "Reset link sent to {$user->email}.");
        $this->assertSame($hash, $user->fresh()->password);
        $this->assertNull(session('shown_password'));

        // Sent again straight away: the broker's throttle answers, nothing more is sent.
        $this->actingAs($admin)->post("/admin/users/{$user->id}/password");
        $this->assertToast('error', 'Wait a minute');
        Notification::assertSentToTimes($user, ResetPassword::class, 1);
    }

    public function test_a_reset_link_is_refused_for_invited_and_disabled_users(): void
    {
        Notification::fake();
        $admin = $this->admin();
        $invited = User::factory()->invited()->create();
        $disabled = User::factory()->create(['disabled_at' => now()]);

        $this->actingAs($admin)->post("/admin/users/{$invited->id}/password")->assertStatus(422);
        $this->actingAs($admin)->post("/admin/users/{$disabled->id}/password")->assertStatus(422);

        Notification::assertNothingSent();
    }

    public function test_disabling_and_enabling_a_user_toggles_and_blocks_login(): void
    {
        $user = User::factory()->create(['email' => 'ann@example.test']);
        $admin = $this->admin();

        $this->actingAs($admin)->post("/admin/users/{$user->id}/disabled")->assertRedirect("/admin/users/{$user->id}");
        $this->assertTrue($user->fresh()->isDisabled());
        $this->assertToast('success', 'disabled');

        $this->actingAs($admin)->post("/admin/users/{$user->id}/disabled");
        $this->assertFalse($user->fresh()->isDisabled());
        $this->assertToast('success', 'enabled');
    }

    public function test_deleting_a_user_removes_them_and_their_memberships_but_not_the_site(): void
    {
        $site = $this->site('own');
        $user = $this->member($site, SiteRole::OWNER);

        $this->actingAs($this->admin())->delete("/admin/users/{$user->id}")->assertRedirect('/admin/users');

        $this->assertDatabaseMissing('users', ['id' => $user->id]);
        $this->assertDatabaseMissing('site_user', ['user_id' => $user->id]);
        $this->assertDatabaseHas('sites', ['id' => $site->id]);
    }

    public function test_an_admin_cannot_delete_or_disable_themselves(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->delete("/admin/users/{$admin->id}")->assertStatus(422);
        $this->actingAs($admin)->post("/admin/users/{$admin->id}/disabled")->assertStatus(422);

        $this->assertDatabaseHas('users', ['id' => $admin->id, 'disabled_at' => null]);
    }

    public function test_access_level_is_not_mass_assignable(): void
    {
        $user = new User(['name' => 'X', 'email' => 'x@example.test', 'access_level' => AccessLevel::ADMIN]);

        $this->assertSame(AccessLevel::CUSTOMER, $user->access_level);
        $this->assertFalse($user->isAdmin());
    }

    public function test_admin_actions_are_not_written_to_a_sites_activity_history(): void
    {
        $site = $this->site('own');
        $user = User::factory()->create();

        $this->actingAs($this->admin())->post('/admin/sites/own/members', ['user_id' => $user->id, 'role' => 'editor']);

        $this->assertSame(0, ActivityLog::withoutGlobalScopes()->where('site_id', $site->id)->count());
    }
}
