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
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;

/**
 * Forgot password. Only enabled users who already have a password take part,
 * so invited users must use their invitation instead.
 */
class PasswordResetController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('auth/forgot-password');
    }

    /**
     * The same answer whether or not the address has an account (or is
     * throttled), so this can't be used to find out who has one.
     */
    public function send(Request $request): RedirectResponse
    {
        $data = $request->validate(['email' => ['required', 'email']]);

        if (($user = User::resettable($data['email'])) !== null) {
            try {
                if (Password::sendResetLink(['email' => $user->email]) === Password::RESET_LINK_SENT) {
                    $user->recordAccountEvent('password_reset_requested');
                }
            } catch (TransportExceptionInterface $e) {
                report($e);
            }
        }

        toast('success', 'If that email has an account, a reset link is on its way.');

        return redirect()->route('login');
    }

    public function show(Request $request, string $token): Response
    {
        $email = (string) $request->query('email');
        $user = User::resettable($email);

        return Inertia::render('auth/set-password', [
            'mode' => 'reset',
            'token' => $token,
            'email' => $email,
            'valid' => $user !== null && Password::tokenExists($user, $token),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'email'],
            'password' => ['required', 'confirmed', PasswordRule::defaults()],
        ]);

        $status = User::resettable($data['email']) === null
            ? Password::INVALID_TOKEN
            : Password::reset($data + ['password_confirmation' => $request->input('password_confirmation')], function (User $user, string $password) {
                $user->forceFill([
                    'password' => $password,
                    'email_verified_at' => $user->email_verified_at ?? now(),
                    'remember_token' => Str::random(60),
                ])->save();

                $user->recordAccountEvent('password_reset');
            });

        if ($status !== Password::PASSWORD_RESET) {
            return redirect()->route('password.reset', ['token' => $data['token'], 'email' => $data['email']]);
        }

        toast('success', 'Password changed. Sign in to continue.');

        return redirect()->route('login');
    }
}
