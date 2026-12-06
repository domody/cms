<?php

namespace Tests\Feature;

use App\Http\Middleware\EnsureUserIsActive;
use App\Http\Middleware\SetCurrentSite;
use App\Models\SiteRole;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Feature\Characterization\CharacterizationTestCase;

/**
 * The React layout renders whatever HandleInertiaRequests shares, so these
 * pin that contract. Probe routes stand in for a ported page; the stack
 * mirrors the real groups in routes/web.php (minus EnforceAcl, which only
 * gates controller actions).
 */
class InertiaSharedPropsTest extends CharacterizationTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        $this->withoutVite();
        config(['inertia.testing.ensure_pages_exist' => false]);

        Route::middleware(['web', 'auth', EnsureUserIsActive::class])->group(function () {
            Route::get('/probe-admin', fn () => Inertia::render('Probe'));
            Route::get('/{site}/probe', fn () => Inertia::render('Probe'))->middleware(SetCurrentSite::class);
        });
    }

    public function test_an_admin_outside_a_site_gets_the_admin_menu_and_every_site(): void
    {
        $this->site('one', ['name' => 'One']);
        $this->site('two', ['name' => 'Two']);

        $this->actingAs($this->admin(['name' => 'Ada']))
            ->get('/probe-admin')
            ->assertInertia(fn (Assert $page) => $page
                ->where('auth.user.name', 'Ada')
                ->where('currentSite', null)
                ->where('nav.0.text', 'Dashboard')
                ->has('nav', 3)
                ->has('userSites', 2)
                ->where('urls.logout', route('logout'))
                ->where('toasts', [])
                ->where('shown_password', null));
    }

    public function test_a_site_member_gets_that_sites_menu_narrowed_by_role(): void
    {
        $site = $this->site('own', ['name' => 'Own']);
        $editor = $this->member($site, SiteRole::EDITOR);

        $this->actingAs($editor)
            ->get('/own/probe')
            ->assertInertia(fn (Assert $page) => $page
                ->where('currentSite.slug', 'own')
                ->where('userSites.0.url', route('dashboard', ['site' => 'own']))
                ->where('nav', fn ($nav) => collect($nav)->contains('text', 'Pages')
                    && ! collect($nav)->contains('text', 'Admin')));
    }

    public function test_the_account_page_is_an_inertia_page_with_the_users_email(): void
    {
        config(['inertia.testing.ensure_pages_exist' => true]);

        $this->actingAs($this->admin(['email' => 'ada@example.com']))
            ->get('/account')
            ->assertInertia(fn (Assert $page) => $page
                ->component('account/password')
                ->where('pageDescription', 'ada@example.com'));
    }

    public function test_the_login_page_is_an_inertia_page(): void
    {
        config(['inertia.testing.ensure_pages_exist' => true]);

        $this->get('/login')->assertInertia(fn (Assert $page) => $page
            ->component('auth/login')
            ->where('auth.user', null));
    }

    public function test_admin_sites_index_and_create_are_inertia_pages(): void
    {
        config(['inertia.testing.ensure_pages_exist' => true]);

        $site = $this->site('acme', ['name' => 'Acme', 'plan' => 'growth']);
        $owner = $this->member($site, SiteRole::OWNER, ['name' => 'Olive Owner']);
        $admin = $this->admin();

        $this->actingAs($admin)->get('/admin/sites')->assertInertia(fn (Assert $page) => $page
            ->component('admin/sites/index')
            ->has('sites', 1)
            ->where('sites.0.slug', 'acme')
            ->where('sites.0.owners', 'Olive Owner')
            ->where('sites.0.plan_label', 'Growth')
            ->where('sites.0.url', route('admin.sites.show', 'acme')));

        $this->actingAs($admin)->get('/admin/sites/create')
            ->assertInertia(fn (Assert $page) => $page->component('admin/sites/create'));
    }

    public function test_admin_user_pages_are_inertia_pages(): void
    {
        config(['inertia.testing.ensure_pages_exist' => true]);

        $admin = $this->admin();
        $other = $this->admin(['name' => 'Other Admin']);

        $this->actingAs($admin)->get('/admin/users/create')->assertInertia(fn (Assert $page) => $page
            ->component('admin/users/create')
            ->where('defaults.role', SiteRole::EDITOR));

        $this->actingAs($admin)->get("/admin/users/{$other->id}")->assertInertia(fn (Assert $page) => $page
            ->component('admin/users/show')
            ->where('user.is_self', false)
            ->where('user.email', $other->email));

        $this->actingAs($admin)->get("/admin/users/{$admin->id}")
            ->assertInertia(fn (Assert $page) => $page->where('user.is_self', true));
    }

    public function test_the_admin_site_page_lists_members_addable_users_and_tokens(): void
    {
        config(['inertia.testing.ensure_pages_exist' => true]);

        $site = $this->site('acme', ['name' => 'Acme', 'revalidate_url' => 'https://acme.test/revalidate']);
        $member = $this->member($site, SiteRole::OWNER, ['name' => 'Olive Owner']);
        $outsider = $this->admin(['name' => 'Zed Outsider']);
        $site->issueToken('Production', ['read']);
        $site->issueToken('CI', ['read', 'sync']);

        $this->actingAs($outsider)->get('/admin/sites/acme')->assertInertia(fn (Assert $page) => $page
            ->component('admin/sites/show')
            ->where('site.revalidate_url', 'https://acme.test/revalidate')
            ->where('site.has_revalidate_secret', false)
            ->where('members.0.name', 'Olive Owner')
            ->where('members.0.role_label', 'Owner')
            ->where('addableUsers', fn ($users) => collect($users)->pluck('value')->all() === [(string) $outsider->id])
            ->has('tokens', 2)
            ->where('tokens', fn ($tokens) => collect($tokens)->where('can_sync', true)->count() === 1));

        $this->assertNotNull($member);
    }

    public function test_the_admin_dashboard_counts_sites_users_and_members(): void
    {
        $site = $this->site('acme', ['name' => 'Acme', 'plan' => 'starter']);
        $this->member($site, SiteRole::OWNER);
        $this->member($site, SiteRole::EDITOR);
        $this->site('globex', ['name' => 'Globex']);
        $admin = $this->admin();

        $this->actingAs($admin)->get('/admin/dashboard')->assertInertia(fn (Assert $page) => $page
            ->component('admin/dashboard')
            ->where('siteCount', 2)
            ->where('userCount', 3)
            ->where('storageTotal', '0 B')
            ->where('sites.0.slug', 'acme')
            ->where('sites.0.members', 2)
            ->where('sites.0.usage.limit', '1 GB')
            ->where('sites.0.api_last_used', null));
    }

    public function test_a_business_rule_422_is_a_toast_for_inertia_visits_and_a_422_otherwise(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->from('/admin/users')
            ->post("/admin/users/{$admin->id}/disabled", headers: ['X-Inertia' => 'true'])
            ->assertRedirect('/admin/users');
        $this->assertToast('error', 'You cannot disable your own account.');

        $this->actingAs($admin)->post("/admin/users/{$admin->id}/disabled")->assertStatus(422);
    }

    public function test_logging_out_from_an_inertia_page_redirects_to_the_inertia_login_page(): void
    {
        $this->actingAs($this->admin())
            ->post('/logout', headers: ['X-Inertia' => 'true'])
            ->assertRedirect(route('login'));

        $this->assertGuest();
    }

    public function test_toasts_flashed_by_the_helper_reach_the_page_once(): void
    {
        $this->actingAs($this->admin())
            ->withSession(['toasts' => [['type' => 'success', 'message' => 'Saved.', 'title' => null, 'position' => 'top-right']]])
            ->get('/probe-admin')
            ->assertInertia(fn (Assert $page) => $page->where('toasts.0.message', 'Saved.'));
    }
}
