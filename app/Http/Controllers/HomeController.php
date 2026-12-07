<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    /**
     * Landing: admins go to the admin dashboard, customers to the first
     * site they belong to (or an empty state when they have none).
     */
    public function __invoke(Request $request): RedirectResponse|Response
    {
        $user = $request->user();

        if ($user->isAdmin()) {
            return redirect()->route('admin.dashboard');
        }

        $site = $user->defaultSite();

        if ($site === null) {
            return Inertia::render('auth/no-site');
        }

        return redirect()->route('dashboard', ['site' => $site->slug]);
    }
}
