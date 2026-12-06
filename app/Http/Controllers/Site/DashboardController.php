<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\CollectionDefinition;
use App\Models\CollectionEntry;
use App\Models\Media;
use App\Models\Page;
use App\Models\PageStatus;
use App\Models\Scopes\CurrentSite;
use App\Models\SitePlan;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Overview of the current site's content. Members and recent activity
     * are only loaded for people who may open the Users and History pages.
     */
    public function index(Request $request): Response
    {
        $site = app(CurrentSite::class)->get();
        $canManage = $request->user()->hasSiteAccess($site, 'siteManage');
        $collections = CollectionDefinition::orderBy('label')->get();
        $pageCounts = Page::selectRaw('status, count(*) as total')->groupBy('status')->pluck('total', 'status');
        // Only declared collections: entries of a dropped collection are hidden everywhere else.
        $entryCounts = CollectionEntry::whereIn('collection_key', $collections->pluck('key'))
            ->selectRaw('collection_key, count(*) as total')
            ->groupBy('collection_key')
            ->pluck('total', 'collection_key');

        return Inertia::render('dashboard', [
            'breadcrumbs' => [['label' => 'Home'], ['label' => 'Dashboard']],
            'pageTitle' => $site->name,
            'pageDescription' => 'Overview of your content.',
            'pageCount' => (int) $pageCounts->sum(),
            'publishedCount' => (int) ($pageCounts[PageStatus::PUBLISHED] ?? 0),
            'draftCount' => (int) ($pageCounts[PageStatus::DRAFT] ?? 0),
            'entryTotal' => (int) $entryCounts->sum(),
            'collectionCount' => $collections->count(),
            'collections' => $collections->map(fn (CollectionDefinition $collection) => [
                'key' => $collection->key,
                'label' => $collection->label,
                'url' => route('collections.show', ['collection' => $collection->key]),
                'entries' => (int) ($entryCounts[$collection->key] ?? 0),
            ]),
            'recentPages' => Page::latest('updated_at')->limit(6)->get()->map(fn (Page $page) => [
                'id' => $page->id,
                'title' => $page->title,
                'slug' => $page->slug,
                'url' => route('pages.edit', $page),
                'status' => $page->status,
                'status_label' => PageStatus::label($page->status),
                'updated' => $page->updated_at->diffForHumans(),
                'updated_exact' => $page->updated_at->toDateTimeString(),
            ]),
            'mediaCount' => Media::count(),
            'usage' => Media::usage(Media::storageUsed(), $site->storageLimit()),
            'planLabel' => SitePlan::label($site->plan),
            'memberCount' => $canManage ? $site->users()->count() : null,
            'activity' => $canManage ? ActivityLog::latest('id')->limit(8)->get()->map->summary() : null,
            'urls' => [
                'pages' => route('pages.index'),
                'collections' => route('collections.index'),
                'media' => route('media.index'),
                'users' => route('users.index'),
                'history' => route('history.index'),
            ],
        ]);
    }
}
