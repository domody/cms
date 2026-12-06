import { Head, router } from '@inertiajs/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Add01Icon, Delete02Icon } from '@hugeicons/core-free-icons';
import { useEffect, useState } from 'react';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { EmptyState } from '@/components/empty-state';
import { PageActions } from '@/components/page-actions';
import { SortableList } from '@/components/sortable-list';
import { PageStatusBadge } from '@/components/status-badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

type Entry = { id: number; title: string; slug: string; status: string; status_label: string; url: string; destroy_url: string };

type Props = { pageTitle: string; createUrl: string; reorderUrl: string; canDelete: boolean; entries: Entry[] };

function AddEntry({ href }: { href: string }) {
    return (
        <a href={href} className={buttonVariants()}>
            <HugeiconsIcon icon={Add01Icon} data-icon="inline-start" aria-hidden="true" />
            Add entry
        </a>
    );
}

export default function Show({ pageTitle, createUrl, reorderUrl, canDelete, entries }: Props) {
    // Shown in the dragged order at once; the server order replaces it when the save comes back.
    const [order, setOrder] = useState(entries);
    useEffect(() => setOrder(entries), [entries]);

    const reorder = (next: Entry[]) => {
        setOrder(next);
        router.post(reorderUrl, { ids: next.map((entry) => entry.id) }, { preserveScroll: true, preserveState: true });
    };

    return (
        <>
            <Head title={pageTitle} />
            <PageActions>
                <AddEntry href={createUrl} />
            </PageActions>

            {order.length === 0 ? (
                <EmptyState figure="sieve" title="No entries yet" actions={<AddEntry href={createUrl} />}>
                    Get started and create your first entry.
                </EmptyState>
            ) : (
                <Card className="p-0">
                    <SortableList items={order} onReorder={reorder} className="divide-y" rowClassName="group flex items-center gap-3 py-1 pe-2 ps-1.5 hover:bg-muted/60">
                        {(entry, handle) => (
                            <>
                                {handle}
                                <a href={entry.url} className="flex min-w-0 flex-1 items-baseline gap-2 py-2">
                                    <span className="truncate text-sm font-medium">{entry.title}</span>
                                    <span className="truncate font-mono text-xs text-muted-foreground">/{entry.slug}</span>
                                </a>
                                <PageStatusBadge status={entry.status} label={entry.status_label} />
                                {canDelete && (
                                    <ConfirmDialog
                                        trigger={
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon-sm"
                                                aria-label={`Delete ${entry.title}`}
                                                className="text-muted-foreground focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                                            >
                                                <HugeiconsIcon icon={Delete02Icon} aria-hidden="true" />
                                            </Button>
                                        }
                                        title={`Delete "${entry.title}"?`}
                                        description="This can't be undone."
                                        confirmLabel="Delete"
                                        onConfirm={() => router.delete(entry.destroy_url, { preserveScroll: true })}
                                    />
                                )}
                            </>
                        )}
                    </SortableList>
                </Card>
            )}
        </>
    );
}

