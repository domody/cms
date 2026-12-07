<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password as PasswordRule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Where an invited user sets their first password. Only users with no
 * password are accepted here, so a reset token can't be used in its place.
 */
class InviteController extends Controller
{
    public function show(Request $request, string $token): Response
    {
        $email = (string) $request->query('email');
        $user = User::pendingInvite($email);

        return Inertia::render('auth/set-password', [
            'mode' => 'invite',
            'token' => $token,
            'email' => $email,
            'valid' => $user !== null && Password::broker('invites')->tokenExists($user, $token),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'email'],
            'password' => ['required', 'confirmed', PasswordRule::defaults()],
        ]);

        $user = User::pendingInvite($data['email']);

        $status = $user === null
            ? Password::INVALID_TOKEN
            : Password::broker('invites')->reset($data + ['password_confirmation' => $request->input('password_confirmation')], function (User $user, string $password) {
                $user->forceFill([
                    'password' => $password,
                    'email_verified_at' => now(),
                    'remember_token' => Str::random(60),
                ])->save();

                $user->recordAccountEvent('invite_accepted');
            });

        if ($status !== Password::PASSWORD_RESET) {
            // The link is dead (expired, used, replaced or the user was disabled): show the explanation.
            return redirect()->route('invite.show', ['token' => $data['token'], 'email' => $data['email']]);
        }

        toast('success', 'Password set. Sign in to continue.');

        return redirect()->route('login');
    }
}
