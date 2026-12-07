<?php

namespace Tests\Feature\Characterization;

use App\Models\Site;
use App\Models\SiteRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Base for the characterization tests: they lock in what the app does today
 * (HTTP in, redirect / DB / session out) so the frontend can be swapped
 * without changing behavior. Assert on status, redirects, validation errors,
 * database rows and flashed toasts, not on Blade markup.
 */
abstract class CharacterizationTestCase extends TestCase
{
    use RefreshDatabase;

    protected function site(string $slug = 'own', array $attributes = []): Site
    {
        return Site::factory()->create(['slug' => $slug] + $attributes);
    }

    protected function member(Site $site, string $role = SiteRole::EDITOR, array $attributes = []): User
    {
        return User::factory()->memberOf($site, $role)->create($attributes);
    }

    protected function admin(array $attributes = []): User
    {
        return User::factory()->admin()->create($attributes);
    }

    /**
     * Assert the last response flashed a toast of this type whose message contains $text.
     */
    protected function assertToast(string $type, string $text): void
    {
        $toasts = session('toasts', []);

        $this->assertTrue(
            collect($toasts)->contains(fn (array $toast) => $toast['type'] === $type && str_contains($toast['message'], $text)),
            "No [{$type}] toast containing [{$text}]. Flashed: ".json_encode($toasts),
        );
    }
}
