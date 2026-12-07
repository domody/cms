<?php

namespace App\Providers;

use App\Models\PersonalAccessToken;
use App\Models\Scopes\CurrentSite;
use App\Models\Site;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Laravel\Sanctum\Sanctum;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->scoped(CurrentSite::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Sanctum::usePersonalAccessTokenModel(PersonalAccessToken::class);

        RateLimiter::for('login', fn ($request) => Limit::perMinute(5)->by(
            Str::transliterate(Str::lower($request->string('email'))).'|'.$request->ip()
        ));

        RateLimiter::for('forgot-password', fn ($request) => Limit::perMinute(5)->by(
            Str::transliterate(Str::lower($request->string('email'))).'|'.$request->ip()
        ));

        RateLimiter::for('set-password', fn ($request) => Limit::perMinute(10)->by($request->ip()));

        // Every new password (invite, reset, account page). The breach check
        // calls haveibeenpwned, so it only runs in production.
        Password::defaults(fn () => Password::min(12)->numbers()->symbols()->when(
            app()->isProduction(),
            fn (Password $rule) => $rule->uncompromised(),
        ));

        // Per token, so one busy frontend can't starve another. Throttling can
        // run before the site check, so the user may not be a token owner.
        RateLimiter::for('cms-api', fn ($request) => Limit::perMinute(120)->by(
            ($request->user() instanceof Site ? $request->user()->currentAccessToken()?->id : null) ?? $request->ip()
        ));
    }
}
