<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AccessLevel;
use App\Models\Site;
use App\Models\SiteRole;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;

class UserController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/users/index', [
            'breadcrumbs' => [['label' => 'Admin'], ['label' => 'Users']],
            'pageTitle' => 'Users',
            'pageDescription' => 'Every user in the CMS.',
            'users' => User::with('sites')->orderBy('name')->get()->map(function (User $user) {
                $roles = $user->sites->map(fn ($site) => $site->pivot->role);
                $distinctRoles = $roles->unique()->sortBy(fn ($role) => array_search($role, SiteRole::all()))->values();

                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'url' => route('admin.users.show', $user),
                    'status' => $user->status(),
                    'site_count' => $user->sites->count(),
                    'first_site' => $user->sites->first()?->name,
                    'first_role' => $distinctRoles->first(),
                    'first_role_label' => $distinctRoles->isEmpty() ? null : SiteRole::label($distinctRoles->first()),
                    'distinct_role_count' => $distinctRoles->count(),
                    'role_count' => $roles->count(),
                ];
            }),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/users/create', [
            'breadcrumbs' => [
                ['label' => 'Admin'],
                ['label' => 'Users', 'url' => route('admin.users.index')],
                ['label' => 'New'],
            ],
            'pageTitle' => 'New user',
            'pageDescription' => 'Someone who can log in to the CMS.',
            'sites' => Site::orderBy('name')->get()->map(fn (Site $site) => ['value' => (string) $site->id, 'label' => $site->name]),
            'accessLevels' => collect(AccessLevel::all())->map(fn ($level) => ['value' => $level, 'label' => AccessLevel::label($level)]),
            'roles' => collect(SiteRole::all())->map(fn ($role) => ['value' => $role, 'label' => SiteRole::label($role)]),
            'defaults' => ['access_level' => AccessLevel::CUSTOMER, 'role' => SiteRole::EDITOR],
        ]);
    }

    public function show(Request $request, User $user): Response
    {
        $user->load('sites');

        return Inertia::render('admin/users/show', [
            'breadcrumbs' => [
                ['label' => 'Admin'],
                ['label' => 'Users', 'url' => route('admin.users.index')],
                ['label' => $user->name],
            ],
            'pageTitle' => $user->name,
            'pageDescription' => $user->email,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'access_level' => $user->access_level,
                'access_level_label' => AccessLevel::label($user->access_level),
                'disabled' => $user->isDisabled(),
                'status' => $user->status(),
                'is_self' => $user->is($request->user()),
            ],
            'sites' => $user->sites->map(fn (Site $site) => [
                'id' => $site->id,
                'name' => $site->name,
                'url' => route('admin.sites.show', $site->slug),
                'role' => $site->pivot->role,
                'role_label' => SiteRole::label($site->pivot->role),
            ]),
            'accessLevels' => collect(AccessLevel::all())->map(fn ($level) => ['value' => $level, 'label' => AccessLevel::label($level)]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        return $this->processPost($request);
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        return $this->processPost($request, $user);
    }

    /**
     * Email an active user a link to choose a new password.
     */
    public function resetPassword(User $user): RedirectResponse
    {
        abort_if($user->isInvited(), 422, 'They have not accepted their invitation yet. Resend the invite instead.');
        abort_if($user->isDisabled(), 422, 'Enable this user before sending a reset link.');

        try {
            $status = Password::sendResetLink(['email' => $user->email]);
        } catch (TransportExceptionInterface $e) {
            report($e);
            $status = null;
        }

        if ($status === Password::RESET_LINK_SENT) {
            $user->recordAccountEvent('password_reset_requested');
            toast('success', "Reset link sent to {$user->email}.");
        } elseif ($status === Password::RESET_THROTTLED) {
            toast('error', 'A link was just sent. Wait a minute before sending another.');
        } else {
            toast('error', 'The reset email could not be sent. Try again shortly.');
        }

        return redirect()->route('admin.users.show', $user);
    }

    /**
     * Send a fresh invitation (the old link stops working) to someone who has not set a password.
     */
    public function resendInvite(User $user): RedirectResponse
    {
        abort_if(! $user->isInvited(), 422, 'They have already set a password.');
        abort_if($user->isDisabled(), 422, 'Enable this user before sending an invitation.');

        $this->sendInvite($user, 'invite_resent');

        return redirect()->route('admin.users.show', $user);
    }

    /**
     * Disable (cannot log in, tokens stop working) or re-enable a user.
     */
    public function toggleDisabled(Request $request, User $user): RedirectResponse
    {
        abort_if($user->is($request->user()), 422, 'You cannot disable your own account.');

        if ($user->isDisabled()) {
            $user->enable();
            toast('success', "{$user->name} enabled.");
        } else {
            $user->disable();
            toast('success', "{$user->name} disabled.");
        }

        return redirect()->route('admin.users.show', $user);
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        abort_if($user->is($request->user()), 422, 'You cannot delete your own account.');

        $user->delete();

        toast('success', "{$user->name} deleted.");

        return redirect()->route('admin.users.index');
    }

    /**
     * Email the invitation. The user is already saved, so a mail failure is a
     * toast, not an error: "Resend invite" tries again.
     */
    private function sendInvite(User $user, string $event): void
    {
        try {
            $user->invite();
            $user->recordAccountEvent($event);
            toast('success', "Invitation sent to {$user->email}.");
        } catch (TransportExceptionInterface $e) {
            report($e);
            toast('error', "{$user->name} was saved, but the invitation email could not be sent. Use Resend invite to try again.");
        }
    }

    /**
     * Validate and save a user. A new user has no password: they are emailed
     * an invitation (and can be added to a site at the same time).
     */
    private function processPost(Request $request, ?User $user = null): RedirectResponse
    {
        // Adding someone who never accepted just sends them a fresh invitation, so a
        // lapsed link can't leave the admin stuck on "email already taken". Their
        // existing name, access level and sites are left alone.
        if ($user === null && ($pending = User::pendingInvite((string) $request->input('email'))) !== null) {
            $this->sendInvite($pending, 'invite_resent');

            return redirect()->route('admin.users.show', $pending);
        }

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email:rfc', 'max:255', Rule::unique('users', 'email')->ignore($user?->id)],
            'access_level' => ['required', Rule::in(AccessLevel::all())],
            'site_id' => $user === null ? ['nullable', 'integer', Rule::exists('sites', 'id')] : ['prohibited'],
            'role' => $user === null ? ['required_with:site_id', 'nullable', Rule::in(SiteRole::all())] : ['prohibited'],
        ]);

        if ($user !== null && $user->is($request->user()) && $data['access_level'] !== $user->access_level) {
            abort(422, 'You cannot change your own access level.');
        }

        $user ??= new User;
        $oldEmail = $user->email;
        $user->fill(['name' => $data['name'], 'email' => $data['email']]);
        $user->access_level = $data['access_level'];

        $created = ! $user->exists;
        $user->save();

        if ($created && filled($data['site_id'] ?? null)) {
            $user->sites()->attach($data['site_id'], ['role' => $data['role']]);
        }

        if ($created) {
            $this->sendInvite($user, 'invited');
        } elseif ($user->isInvited() && $user->wasChanged('email')) {
            // The old link was tied to the old address: replace it.
            $user->forgetTokens($oldEmail);
            $this->sendInvite($user, 'invite_resent');
        } else {
            toast('success', 'User saved.');
        }

        return redirect()->route('admin.users.show', $user);
    }
}
