import { Head } from '@inertiajs/react';
import { EmptyState } from '@/components/empty-state';
import { LinkRow } from '@/components/link-row';
import { PageStatusBadge } from '@/components/status-badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type Row = {
    id: number;
    title: string;
    slug: string;
    url: string;
    status: string;
    status_label: string;
    blocks_count: number;
    updated: string;
};

export default function Index({ pages }: { pages: Row[] }) {
    return (
        <>
            <Head title="Pages" />
            <div className="overflow-hidden rounded-xl ring-1 ring-border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="ps-5">Title</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Blocks</TableHead>
                            <TableHead className="pe-5">Updated</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {pages.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={4}>
                                    <EmptyState figure="stack" title="No pages yet">
                                        Pages appear once your frontend declares them.
                                    </EmptyState>
                                </TableCell>
                            </TableRow>
                        )}
                        {pages.map((page) => (
                            <LinkRow key={page.id} href={page.url}>
                                <TableCell className="ps-5">
                                    <a href={page.url} className="font-medium">
                                        {page.title}
                                    </a>
                                    <span className="ms-2 font-mono text-xs text-muted-foreground">/{page.slug}</span>
                                </TableCell>
                                <TableCell>
                                    <PageStatusBadge status={page.status} label={page.status_label} />
                                </TableCell>
                                <TableCell className="tabular-nums text-muted-foreground">{page.blocks_count}</TableCell>
                                <TableCell className="pe-5 text-muted-foreground">{page.updated}</TableCell>
                            </LinkRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </>
    );
}

