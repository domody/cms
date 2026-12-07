<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AccessLevel;
use App\Models\Site;
use App\Models\SiteRole;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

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
                    'disabled' => $user->isDisabled(),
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
     * Set a new password for the user. Left blank, one is generated and shown
     * once on the next page, so the admin can pass it on.
     */
    public function resetPassword(Request $request, User $user): RedirectResponse
    {
        $data = $request->validate([
            'password' => ['nullable', 'string', 'min:8', 'max:255'],
        ]);

        $password = filled($data['password'] ?? null) ? $data['password'] : Str::password(16, symbols: false);

        $user->forceFill(['password' => $password])->save();

        return redirect()
            ->route('admin.users.show', $user)
            ->with('shown_password', $password);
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
     * Validate and save a user. On create the user can be added to a site and
     * given a password (generated and shown once when left blank).
     */
    private function processPost(Request $request, ?User $user = null): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email:rfc', 'max:255', Rule::unique('users', 'email')->ignore($user?->id)],
            'access_level' => ['required', Rule::in(AccessLevel::all())],
            'password' => $user === null ? ['nullable', 'string', 'min:8', 'max:255'] : ['prohibited'],
            'site_id' => $user === null ? ['nullable', 'integer', Rule::exists('sites', 'id')] : ['prohibited'],
            'role' => $user === null ? ['required_with:site_id', 'nullable', Rule::in(SiteRole::all())] : ['prohibited'],
        ]);

        if ($user !== null && $user->is($request->user()) && $data['access_level'] !== $user->access_level) {
            abort(422, 'You cannot change your own access level.');
        }

        $user ??= new User;
        $user->fill(['name' => $data['name'], 'email' => $data['email']]);
        $user->access_level = $data['access_level'];

        $shownPassword = null;

        if (! $user->exists) {
            $shownPassword = filled($data['password'] ?? null) ? null : Str::password(16, symbols: false);
            $user->password = ($data['password'] ?? null) ?: $shownPassword;
        }

        $created = ! $user->exists;
        $user->save();

        if ($created && filled($data['site_id'] ?? null)) {
            $user->sites()->attach($data['site_id'], ['role' => $data['role']]);
        }

        toast('success', 'User saved.');

        return redirect()
            ->route('admin.users.show', $user)
            ->with('shown_password', $shownPassword);
    }
}
