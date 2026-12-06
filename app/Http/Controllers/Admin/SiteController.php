<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Site;
use App\Models\SitePlan;
use App\Models\SiteRole;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SiteController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/sites/index', [
            'breadcrumbs' => [['label' => 'Admin'], ['label' => 'Sites']],
            'pageTitle' => 'Sites',
            'pageDescription' => 'Every site in the CMS.',
            'sites' => Site::with('owners')->orderBy('name')->get()->map(fn (Site $site) => [
                'id' => $site->id,
                'name' => $site->name,
                'slug' => $site->slug,
                'url' => route('admin.sites.show', $site->slug),
                'owners' => $site->owners->pluck('name')->join(', '),
                'plan' => $site->plan,
                'plan_label' => SitePlan::label($site->plan),
            ]),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/sites/create', [
            'breadcrumbs' => [
                ['label' => 'Admin'],
                ['label' => 'Sites', 'url' => route('admin.sites.index')],
                ['label' => 'New'],
            ],
            'pageTitle' => 'New site',
            'pageDescription' => "A client's website. Add its users and API token once it exists.",
        ]);
    }

    public function show(Site $site): Response
    {
        $site->load('users');

        return Inertia::render('admin/sites/show', [
            'breadcrumbs' => [
                ['label' => 'Admin'],
                ['label' => 'Sites', 'url' => route('admin.sites.index')],
                ['label' => $site->name],
            ],
            'pageTitle' => $site->name,
            'pageDescription' => '/'.$site->slug,
            'site' => [
                'name' => $site->name,
                'slug' => $site->slug,
                'revalidate_url' => $site->revalidate_url,
                'has_revalidate_secret' => filled($site->revalidate_secret),
                'dashboard_url' => route('dashboard', $site->slug),
            ],
            'members' => $site->users->map(fn (User $member) => [
                'id' => $member->id,
                'name' => $member->name,
                'email' => $member->email,
                'url' => route('admin.users.show', $member),
                'disabled' => $member->isDisabled(),
                'role' => $member->pivot->role,
                'role_label' => SiteRole::label($member->pivot->role),
            ]),
            'addableUsers' => User::whereNotIn('id', $site->users->modelKeys())->orderBy('name')->get()
                ->map(fn (User $user) => ['value' => (string) $user->id, 'label' => "{$user->name} ({$user->email})"]),
            'roles' => collect(SiteRole::all())->map(fn ($role) => ['value' => $role, 'label' => SiteRole::label($role)]),
            'tokens' => $site->tokens()->latest()->get()->map(fn ($token) => [
                'id' => $token->id,
                'name' => $token->name,
                'can_sync' => in_array('sync', $token->abilities ?? []) || in_array('*', $token->abilities ?? []),
                'last_used' => $token->last_used_at ? 'Used '.$token->last_used_at->diffForHumans() : 'Never used',
            ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        return $this->processPost($request);
    }

    public function update(Request $request, Site $site): RedirectResponse
    {
        return $this->processPost($request, $site);
    }

    public function destroy(Request $request, Site $site): RedirectResponse
    {
        $request->validate([
            'confirm_slug' => ['required', Rule::in([$site->slug])],
        ], [
            'confirm_slug.in' => 'Type the site slug exactly to delete it.',
        ]);

        $site->delete();

        toast('success', "Site \"{$site->name}\" deleted.");

        return redirect()->route('admin.sites.index');
    }

    /**
     * Validate and save a site. The slug is only taken on create: it is the
     * first URL segment, so changing it would break every link into the site.
     */
    private function processPost(Request $request, ?Site $site = null): RedirectResponse
    {
        $this->prepareRequest($request, $site);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'slug' => $site === null
                ? ['required', 'string', 'max:64', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', Rule::notIn(Site::RESERVED_SLUGS), 'unique:sites,slug']
                : ['prohibited'],
            'revalidate_url' => ['nullable', 'url:http,https', 'max:2048'],
            'revalidate_secret' => ['nullable', 'string', 'max:255'],
        ], [
            'slug.not_in' => 'That slug is reserved.',
            'slug.prohibited' => 'The slug cannot be changed.',
        ]);

        $fillable = $site === null ? ['name', 'slug', 'revalidate_url'] : ['name', 'revalidate_url'];

        $site ??= new Site;
        $site->fill(collect($data)->only($fillable)->all());

        if (filled($data['revalidate_secret'] ?? null)) {
            $site->revalidate_secret = $data['revalidate_secret'];
        }

        $site->save();

        toast('success', 'Site saved.');

        return redirect()->route('admin.sites.show', $site->slug);
    }

    /**
     * Fill a missing slug from the name (new sites only).
     */
    private function prepareRequest(Request $request, ?Site $site): void
    {
        if ($site === null && blank($request->input('slug'))) {
            $request->merge(['slug' => Str::slug((string) $request->input('name'))]);
        }

        $request->merge(['slug' => $site === null ? Str::lower((string) $request->input('slug')) : null]);
    }
}
