<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Media;
use App\Models\Page;
use App\Models\PersonalAccessToken;
use App\Models\Scopes\SiteScope;
use App\Models\Site;
use App\Models\SitePlan;
use App\Models\User;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Whole-CMS area (/admin), outside any single site. There is no current site
 * here, so per-site figures are read across sites on purpose, one grouped
 * query per table.
 */
class DashboardController extends Controller
{
    public function index(): Response
    {
        $sites = Site::withCount('users')->orderBy('name')->get();
        $sitesById = $sites->keyBy('id');
        $pageCounts = Page::withoutGlobalScope(SiteScope::class)
            ->selectRaw('site_id, count(*) as total')->groupBy('site_id')->pluck('total', 'site_id');
        $storageUsed = Media::withoutGlobalScope(SiteScope::class)
            ->selectRaw('site_id, sum(stored_bytes) as total')->groupBy('site_id')->pluck('total', 'site_id');
        $lastApiUse = PersonalAccessToken::whereNotNull('site_id')
            ->selectRaw('site_id, max(last_used_at) as last_used_at')->groupBy('site_id')->pluck('last_used_at', 'site_id');

        return Inertia::render('admin/dashboard', [
            'breadcrumbs' => [['label' => 'Admin'], ['label' => 'Dashboard']],
            'pageTitle' => 'Admin dashboard',
            'pageDescription' => 'Overview of every site.',
            'siteCount' => $sites->count(),
            'userCount' => User::count(),
            'storageTotal' => Media::formatBytes((int) $storageUsed->sum()),
            'sites' => $sites->map(fn (Site $site) => [
                'id' => $site->id,
                'name' => $site->name,
                'slug' => $site->slug,
                'url' => route('dashboard', $site->slug),
                'settings_url' => route('admin.sites.show', $site->slug),
                'plan' => $site->plan,
                'plan_label' => SitePlan::label($site->plan),
                'pages' => (int) ($pageCounts[$site->id] ?? 0),
                'members' => $site->users_count,
                'usage' => Media::usage((int) ($storageUsed[$site->id] ?? 0), $site->storageLimit()),
                'api_last_used' => ($lastUsed = $lastApiUse[$site->id] ?? null) ? Carbon::parse($lastUsed)->diffForHumans() : null,
                'api_last_used_exact' => $lastUsed,
            ]),
            'activity' => ActivityLog::withoutGlobalScope(SiteScope::class)->latest('id')->limit(8)->get()
                ->map(fn (ActivityLog $log) => $log->summary() + [
                    'site_name' => $sitesById->get($log->site_id)?->name,
                    'site_history_url' => ($logSite = $sitesById->get($log->site_id)) ? route('history.index', $logSite->slug) : null,
                ]),
        ]);
    }
}
