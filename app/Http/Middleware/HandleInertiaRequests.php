<?php

namespace App\Http\Middleware;

use App\Models\Scopes\CurrentSite;
use App\View\Composers\MenuComposer;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        // Closures: SetCurrentSite runs after this middleware starts, and the
        // sidebar needs the current site, so every value is resolved lazily.
        return [
            ...parent::share($request),
            'auth' => fn () => ['user' => $request->user()?->only('id', 'name', 'email', 'access_level')],
            'currentSite' => fn () => app(CurrentSite::class)->get()?->only('id', 'name', 'slug'),
            'userSites' => fn () => $request->user()?->accessibleSites()->get()->map(fn ($site) => [
                'id' => $site->id,
                'name' => $site->name,
                'url' => route('dashboard', ['site' => $site->slug]),
            ])->all() ?? [],
            'nav' => fn () => array_map(
                fn (array $item) => [...Arr::except($item, ['action', 'route']), 'active' => $request->routeIs($item['route'])],
                app(MenuComposer::class)->sidebarMenu(),
            ),
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'urls' => fn () => ['account' => route('account.edit'), 'logout' => route('logout')],
            'toasts' => fn () => session('toasts', []),
            'shown_password' => fn () => session('shown_password'),
            'new_token' => fn () => session('new_token'),
        ];
    }
}
