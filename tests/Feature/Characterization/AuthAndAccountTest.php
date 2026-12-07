<?php

namespace Tests\Feature\Characterization;

use App\Models\Site;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;

class AuthAndAccountTest extends CharacterizationTestCase
{
    public function test_the_login_page_is_for_guests(): void
    {
        $this->get('/login')->assertOk();
    }

    /**
     * BUG (documented, not fixed): the `guest` middleware redirects signed-in
     * users to the default `dashboard` route, which needs a {site} parameter,
     * so /login while signed in is a 500 instead of a redirect to `/`.
     * bootstrap/app.php sets no redirectUsersTo().
     */
    public function test_a_signed_in_user_visiting_login_gets_a_500_today(): void
    {
        $this->actingAs($this->member($this->site()))->get('/login')->assertStatus(500);
    }

    public function test_a_customer_logs_in_and_lands_on_their_first_site(): void
    {
        $site = $this->site('own');
        $user = $this->member($site, attributes: ['email' => 'ann@example.test']);

        $this->post('/login', ['email' => 'ann@example.test', 'password' => 'password'])->assertRedirect('/');

        $this->assertAuthenticatedAs($user);
        $this->get('/')->assertRedirect('/own/dashboard');
    }

    public function test_login_returns_to_the_page_that_was_asked_for(): void
    {
        $site = $this->site('own');
        $this->member($site, attributes: ['email' => 'ann@example.test']);

        $this->get('/own/pages')->assertRedirect('/login');
        $this->post('/login', ['email' => 'ann@example.test', 'password' => 'password'])->assertRedirect('/own/pages');
    }

    public function test_login_validates_its_input_and_rejects_bad_credentials_without_saying_which_part_was_wrong(): void
    {
        $this->member($this->site(), attributes: ['email' => 'ann@example.test']);

        $this->post('/login', [])->assertSessionHasErrors(['email', 'password']);
        $this->post('/login', ['email' => 'not-an-email', 'password' => 'x'])->assertSessionHasErrors('email');

        $this->post('/login', ['email' => 'ann@example.test', 'password' => 'wrong'])
            ->assertSessionHasErrors(['email' => 'These credentials do not match our records.']);
        $this->post('/login', ['email' => 'nobody@example.test', 'password' => 'password'])
            ->assertSessionHasErrors(['email' => 'These credentials do not match our records.']);

        $this->assertGuest();
    }

    public function test_a_disabled_user_cannot_log_in_and_gets_the_same_error_as_a_wrong_password(): void
    {
        $user = $this->member($this->site(), attributes: ['email' => 'ann@example.test']);
        $user->disable();

        $this->post('/login', ['email' => 'ann@example.test', 'password' => 'password'])
            ->assertSessionHasErrors(['email' => 'These credentials do not match our records.']);
        $this->assertGuest();
    }

    public function test_remember_me_sets_a_remember_cookie_only_when_ticked(): void
    {
        $this->member($this->site(), attributes: ['email' => 'ann@example.test']);
        $recaller = Auth::guard('web')->getRecallerName();

        $this->post('/login', ['email' => 'ann@example.test', 'password' => 'password'])
            ->assertCookieMissing($recaller);

        $this->post('/logout');

        $this->post('/login', ['email' => 'ann@example.test', 'password' => 'password', 'remember' => '1'])
            ->assertCookie($recaller);
    }

    public function test_login_is_throttled_after_five_attempts_per_email_and_ip(): void
    {
        RateLimiter::clear('ann@example.test|127.0.0.1');

        for ($i = 0; $i < 5; $i++) {
            $this->post('/login', ['email' => 'ann@example.test', 'password' => 'wrong'])->assertSessionHasErrors('email');
        }

        $this->post('/login', ['email' => 'ann@example.test', 'password' => 'wrong'])->assertStatus(429);
    }

    public function test_logout_ends_the_session_and_goes_to_login_and_guests_cannot_log_out(): void
    {
        $user = $this->member($this->site());

        $this->actingAs($user)->post('/logout')->assertRedirect('/login');
        $this->assertGuest();

        $this->post('/logout')->assertRedirect('/login');
    }

    public function test_a_customer_without_a_site_sees_the_empty_state_at_the_root_and_an_admin_goes_to_the_admin_area(): void
    {
        $this->actingAs(User::factory()->create())->get('/')->assertOk()->assertInertia(fn ($page) => $page->component('auth/no-site'));

        $this->actingAs($this->admin())->get('/')->assertRedirect('/admin/dashboard');
    }

    public function test_every_authenticated_page_sends_guests_to_login(): void
    {
        $this->site('own');

        foreach (['/', '/account', '/admin/dashboard', '/admin/sites', '/admin/users', '/own/dashboard', '/own/pages', '/own/media', '/own/history', '/own/users'] as $url) {
            $this->get($url)->assertRedirect('/login');
        }
    }

    public function test_the_account_page_changes_the_password_when_the_current_one_is_given(): void
    {
        $user = $this->member($this->site());

        $this->actingAs($user)->get('/account')->assertOk();

        $this->actingAs($user)->post('/account', [
            'current_password' => 'password',
            'password' => 'A-new-password-1!',
            'password_confirmation' => 'A-new-password-1!',
        ])->assertRedirect('/account');

        $this->assertToast('success', 'Password updated.');
        $this->assertTrue(Hash::check('A-new-password-1!', $user->fresh()->password));
    }

    public function test_the_account_page_validates_the_password_change(): void
    {
        $user = $this->member($this->site());

        $this->actingAs($user)->post('/account', [])->assertSessionHasErrors(['current_password', 'password']);

        $this->actingAs($user)->post('/account', [
            'current_password' => 'wrong', 'password' => 'a-new-password', 'password_confirmation' => 'a-new-password',
        ])->assertSessionHasErrors('current_password');

        $this->actingAs($user)->post('/account', [
            'current_password' => 'password', 'password' => 'a-new-password', 'password_confirmation' => 'different',
        ])->assertSessionHasErrors('password');

        $this->actingAs($user)->post('/account', [
            'current_password' => 'password', 'password' => 'short', 'password_confirmation' => 'short',
        ])->assertSessionHasErrors('password');

        $this->assertTrue(Hash::check('password', $user->fresh()->password));
    }

    public function test_a_disabled_user_is_logged_out_on_their_next_request(): void
    {
        $user = $this->member($this->site('own'));
        $user->disable();

        $this->actingAs($user)->get('/own/dashboard')->assertRedirect('/login');
        $this->assertGuest();
    }

    public function test_site_slugs_that_would_shadow_top_level_routes_are_reserved(): void
    {
        $this->assertContains('admin', Site::RESERVED_SLUGS);
        $this->assertContains('login', Site::RESERVED_SLUGS);
        $this->assertContains('account', Site::RESERVED_SLUGS);
    }
}
