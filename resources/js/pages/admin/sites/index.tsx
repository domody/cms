import { Head } from '@inertiajs/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Add01Icon } from '@hugeicons/core-free-icons';
import { create } from '@/actions/App/Http/Controllers/Admin/SiteController';
import { EmptyState } from '@/components/empty-state';
import { LinkRow } from '@/components/link-row';
import { PageActions } from '@/components/page-actions';
import { PlanBadge } from '@/components/plan-badge';
import { buttonVariants } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type Site = { id: number; name: string; slug: string; url: string; owners: string; plan: string; plan_label: string };

function AddSite() {
    return (
        <a href={create().url} className={buttonVariants()}>
            <HugeiconsIcon icon={Add01Icon} data-icon="inline-start" aria-hidden="true" />
            Add site
        </a>
    );
}

export default function Index({ sites }: { sites: Site[] }) {
    return (
        <>
            <Head title="Sites" />
            <PageActions>
                <AddSite />
            </PageActions>

            <div className="overflow-hidden rounded-xl ring-1 ring-border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="ps-5">Site</TableHead>
                            <TableHead>Owner</TableHead>
                            <TableHead className="pe-5">Plan</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {sites.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={3}>
                                    <EmptyState figure="hub" title="No sites yet" actions={<AddSite />}>
                                        Get started and add your first client site.
                                    </EmptyState>
                                </TableCell>
                            </TableRow>
                        )}
                        {sites.map((site) => (
                            <LinkRow key={site.id} href={site.url}>
                                <TableCell className="ps-5">
                                    <a href={site.url} className="font-medium">
                                        {site.name}
                                    </a>
                                    <span className="ms-2 font-mono text-xs text-muted-foreground">/{site.slug}</span>
                                </TableCell>
                                <TableCell className="text-muted-foreground">{site.owners || '—'}</TableCell>
                                <TableCell className="pe-5">
                                    <PlanBadge plan={site.plan} label={site.plan_label} />
                                </TableCell>
                            </LinkRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </>
    );
}

