<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class HistoryController extends Controller
{
    /**
     * Everything that changed on the site, newest first, optionally narrowed
     * to one kind of record, one record (type + subject) or one person.
     */
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'type' => ['nullable', Rule::in(array_keys(ActivityLog::TYPES))],
            'subject' => ['nullable', 'integer'],
            'user' => ['nullable', 'integer'],
        ]);

        $logs = ActivityLog::query()
            ->when($filters['type'] ?? null, fn ($query, $type) => $query->where('subject_type', $type))
            ->when($filters['subject'] ?? null, fn ($query, $id) => $query->where('subject_id', $id))
            ->when($filters['user'] ?? null, fn ($query, $id) => $query->where('user_id', $id))
            ->latest('id')
            ->paginate(30)
            ->withQueryString();

        return Inertia::render('history/index', [
            'breadcrumbs' => [['label' => 'History']],
            'pageTitle' => 'History',
            'pageDescription' => 'Who changed what on this site, and when.',
            'logs' => $logs->getCollection()->map(fn (ActivityLog $log) => $log->summary() + [
                'date' => $log->created_at->format('d/m/Y H:i'),
                'source' => $log->source,
                'changes' => collect($log->changes ?? [])->map(fn ($change, $field) => [
                    'field' => str_replace('content.', '', $field),
                    'old' => (string) ($change['old'] ?? 'Empty'),
                    'new' => (string) ($change['new'] ?? 'Empty'),
                ])->values(),
            ])->all(),
            'pagination' => [
                'from' => $logs->firstItem(),
                'to' => $logs->lastItem(),
                'total' => $logs->total(),
                'links' => $logs->hasPages()
                    ? collect($logs->linkCollection())->map(fn (array $link) => [
                        'label' => trim(str_replace(['«', '»'], '', html_entity_decode(strip_tags($link['label'])))),
                        'url' => $link['url'],
                        'active' => $link['active'],
                    ])->all()
                    : [],
            ],
            'typeOptions' => collect(ActivityLog::TYPES)->map(fn ($label, $value) => ['value' => $value, 'label' => $label])->values(),
            'people' => ActivityLog::query()->whereNotNull('user_id')->distinct()->orderBy('actor_name')->pluck('actor_name', 'user_id')
                ->map(fn ($name, $id) => ['value' => (string) $id, 'label' => $name])->values(),
            'filters' => [
                'type' => $filters['type'] ?? '',
                'user' => (string) ($filters['user'] ?? ''),
                'subject' => (string) ($filters['subject'] ?? ''),
            ],
            'hasFilters' => $filters !== [],
            'clearUrl' => route('history.index'),
        ]);
    }
}
