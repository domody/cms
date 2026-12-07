<?php

namespace Database\Factories;

use App\Models\AccessLevel;
use App\Models\Site;
use App\Models\SiteRole;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'access_level' => AccessLevel::CUSTOMER,
            'remember_token' => Str::random(10),
        ];
    }

    /**
     * A site-wide admin: reaches the platform area and every site.
     */
    public function admin(): static
    {
        return $this->state(fn (array $attributes) => [
            'access_level' => AccessLevel::ADMIN,
        ]);
    }

    /**
     * Make the user a member of the given site, with the given role.
     */
    public function memberOf(Site $site, string $role = SiteRole::EDITOR): static
    {
        return $this->afterCreating(
            fn (User $user) => $user->sites()->attach($site->id, ['role' => $role])
        );
    }

    /**
     * Invited by an admin and not yet accepted: no password.
     */
    public function invited(): static
    {
        return $this->state(fn (array $attributes) => [
            'password' => null,
            'email_verified_at' => null,
        ]);
    }

    /**
     * Indicate that the model's email address should be unverified.
     */
    public function unverified(): static
    {
        return $this->state(fn (array $attributes) => [
            'email_verified_at' => null,
        ]);
    }
}
