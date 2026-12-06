import { Head, router } from '@inertiajs/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { FilterIcon } from '@hugeicons/core-free-icons';
import { useState } from 'react';
import { ActivitySummary, type ActivityEntry } from '@/components/activity';
import { EmptyState } from '@/components/empty-state';
import { FormSelect, type Option } from '@/components/form-select';
import { PaginationLinks, type PaginationData } from '@/components/pagination-links';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

type Log = ActivityEntry & {
    date: string;
    source: string;
    changes: { field: string; old: string; new: string }[];
};

type Props = {
    logs: Log[];
    pagination: PaginationData;
    typeOptions: Option[];
    people: Option[];
    filters: { type: string; user: string; subject: string };
    hasFilters: boolean;
    clearUrl: string;
};

/** Long values (repeater JSON) are clamped; click to read the whole change. */
function Change({ change }: { change: Log['changes'][number] }) {
    const [expanded, setExpanded] = useState(false);

    return (
        <div
            role="button"
            tabIndex={0}
            onClick={() => setExpanded(!expanded)}
            onKeyDown={(event) => (event.key === 'Enter' || event.key === ' ') && setExpanded(!expanded)}
            title="Click to expand or collapse"
            className={cn('cursor-pointer break-words', !expanded && 'line-clamp-3')}
        >
            <span className="text-muted-foreground">{change.field}:</span>{' '}
            <span className="rounded bg-red-50 px-1 text-red-700 line-through decoration-red-300">{change.old}</span>{' '}
            <span className="text-muted-foreground" aria-label="changed to">
                →
            </span>{' '}
            <span className="rounded bg-green-50 px-1 text-green-800">{change.new}</span>
        </div>
    );
}

export default function Index({ logs, pagination, typeOptions, people, filters, hasFilters, clearUrl }: Props) {
    const [type, setType] = useState(filters.type);
    const [user, setUser] = useState(filters.user);

    // Same query as the old GET form: empty values are sent as-is.
    const apply = (event: React.FormEvent) => {
        event.preventDefault();
        router.get(window.location.pathname, { type, user, subject: filters.subject }, { preserveState: true });
    };

    return (
        <>
            <Head title="History" />
            <form onSubmit={apply} className="mb-4 flex flex-wrap items-center gap-2">
                <div className="w-44">
                    <FormSelect
                        value={type}
                        onChange={setType}
                        options={[{ value: '', label: 'All types' }, ...typeOptions]}
                        aria-label="Type"
                    />
                </div>
                <div className="w-44">
                    <FormSelect
                        value={user}
                        onChange={setUser}
                        options={[{ value: '', label: 'Everyone' }, ...people]}
                        aria-label="Person"
                    />
                </div>
                {filters.subject && <Badge variant="secondary">One record only</Badge>}
                <Button type="submit" variant="outline">
                    <HugeiconsIcon icon={FilterIcon} data-icon="inline-start" aria-hidden="true" />
                    Filter
                </Button>
                {hasFilters && (
                    <a href={clearUrl} className={buttonVariants({ variant: 'ghost' })}>
                        Clear
                    </a>
                )}
            </form>

            <div className="overflow-hidden rounded-xl ring-1 ring-border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="ps-5">When</TableHead>
                            <TableHead>Who</TableHead>
                            <TableHead>What</TableHead>
                            <TableHead className="pe-5">Changes</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {logs.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={4}>
                                    <EmptyState figure="rail" title="No activity yet">
                                        Changes made on this site will show up here.
                                    </EmptyState>
                                </TableCell>
                            </TableRow>
                        )}
                        {logs.map((log) => (
                            <TableRow key={log.id} className="align-top">
                                <TableCell className="ps-5 align-top whitespace-nowrap text-muted-foreground" title={log.when_exact}>
                                    {log.date}
                                </TableCell>
                                <TableCell className="align-top whitespace-nowrap">
                                    {log.actor}
                                    {log.source !== 'web' && (
                                        <Badge variant="secondary" className="ms-1">
                                            {log.source}
                                        </Badge>
                                    )}
                                </TableCell>
                                <TableCell className="align-top">
                                    <ActivitySummary log={log} />
                                </TableCell>
                                <TableCell className="space-y-1 pe-5 align-top whitespace-normal">
                                    {log.changes.map((change) => (
                                        <Change key={change.field} change={change} />
                                    ))}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            <PaginationLinks pagination={pagination} />
        </>
    );
}

