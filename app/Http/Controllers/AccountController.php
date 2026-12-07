<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class AccountController extends Controller
{
    public function edit(Request $request): Response
    {
        return Inertia::render('account/password', [
            'breadcrumbs' => [['label' => 'Account']],
            'pageTitle' => 'Account',
            'pageDescription' => $request->user()->email,
        ]);
    }

    /**
     * Change the signed-in user's own password.
     */
    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', 'confirmed', Password::defaults()],
        ]);

        $request->user()->forceFill(['password' => $data['password']])->save();

        toast('success', 'Password updated.');

        return redirect()->route('account.edit');
    }
}
