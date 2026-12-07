<?php

use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\SetCurrentSite;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Illuminate\Routing\Middleware\SubstituteBindings;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);

        // Written by the sidebar's JS, so it is not encrypted.
        $middleware->encryptCookies(except: ['sidebar_state']);

        // The default falls back to route('dashboard'), which needs a {site}; `/` picks the right landing.
        $middleware->redirectUsersTo('/');

        // Site membership must be resolved before route model binding, so
        // bound models ({page:slug}) are looked up through SiteScope.
        $middleware->prependToPriorityList(
            before: SubstituteBindings::class,
            prepend: SetCurrentSite::class,
        );
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Business-rule aborts (abort(422, ...): own account, last owner) would open as an
        // HTML modal in an Inertia visit; show them as a toast on the page instead.
        $exceptions->render(function (HttpExceptionInterface $e, Request $request) {
            if ($e->getStatusCode() === 422 && $request->inertia() && $e->getMessage() !== '') {
                toast('error', $e->getMessage());

                return back();
            }
        });

        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
