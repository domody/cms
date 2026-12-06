import { Head } from '@inertiajs/react';
import { File01Icon, Folder01Icon, Image01Icon, UserGroupIcon } from '@hugeicons/core-free-icons';
import { ActivityMeta, ActivitySummary, type ActivityEntry } from '@/components/activity';
import { EmptyState } from '@/components/empty-state';
import { LinkRow } from '@/components/link-row';
import { LinkTile } from '@/components/link-tile';
import { PageStatusBadge } from '@/components/status-badge';
import { StatTile } from '@/components/stat-tile';
import { UsageMeter, type Usage } from '@/components/usage-meter';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

type Props = {
    pageCount: number;
    publishedCount: number;
    draftCount: number;
    entryTotal: number;
    collectionCount: number;
    collections: { key: string; label: string; url: string; entries: number }[];
    recentPages: {
        id: number;
        title: string;
        slug: string;
        url: string;
        status: string;
        status_label: string;
        updated: string;
        updated_exact: string;
    }[];
    mediaCount: number;
    usage: Usage;
    planLabel: string;
    memberCount: number | null;
    activity: ActivityEntry[] | null;
    urls: { pages: string; collections: string; media: string; users: string; history: string };
};

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

const collectionsLine = (count: number) =>
    count === 0 ? 'No collections' : count === 1 ? 'In 1 collection' : `Across ${count} collections`;

export default function Dashboard(props: Props) {
    const { collections, recentPages, activity, urls, memberCount } = props;

    return (
        <>
            <Head title="Dashboard" />
            <div className="space-y-4">
                <div className={cn('grid gap-3 sm:grid-cols-2', memberCount !== null ? 'lg:grid-cols-4' : 'lg:grid-cols-3')}>
                    <StatTile label="Pages" icon={File01Icon} value={props.pageCount} href={urls.pages}>
                        {props.publishedCount} published · {plural(props.draftCount, 'draft', 'drafts')}
                    </StatTile>

                    <StatTile label="Collection entries" icon={Folder01Icon} value={props.entryTotal} href={urls.collections}>
                        {collectionsLine(props.collectionCount)}
                    </StatTile>

                    <StatTile label="Images" icon={Image01Icon} value={props.mediaCount} href={urls.media}>
                        <UsageMeter usage={props.usage} />
                    </StatTile>

                    {memberCount !== null && (
                        <StatTile label="Members" icon={UserGroupIcon} value={memberCount} href={urls.users}>
                            {props.planLabel} plan
                        </StatTile>
                    )}
                </div>

                <div className="grid items-start gap-4 lg:grid-cols-3">
                    <Card className="lg:col-span-2">
                        <CardHeader className="border-b">
                            <CardTitle>Recently edited</CardTitle>
                            <CardDescription>Pages changed most recently.</CardDescription>
                            {recentPages.length > 0 && (
                                <CardAction>
                                    <a href={urls.pages} className={buttonVariants({ variant: 'ghost' })}>
                                        All pages
                                    </a>
                                </CardAction>
                            )}
                        </CardHeader>
                        <CardContent className="p-0">
                            <Table>
                                <TableBody>
                                    {recentPages.length === 0 && (
                                        <TableRow>
                                            <TableCell>
                                                <EmptyState figure="stack" title="No pages yet">
                                                    Pages appear once your frontend declares them.
                                                </EmptyState>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                    {recentPages.map((page) => (
                                        <LinkRow key={page.id} href={page.url}>
                                            <TableCell className="ps-5">
                                                <a href={page.url} className="font-medium">
                                                    {page.title}
                                                </a>
                                                <span className="ms-2 font-mono text-xs text-muted-foreground">/{page.slug}</span>
                                            </TableCell>
                                            <TableCell className="w-24">
                                                <PageStatusBadge status={page.status} label={page.status_label} />
                                            </TableCell>
                                            <TableCell
                                                className="w-32 pe-5 text-right whitespace-nowrap text-muted-foreground"
                                                title={page.updated_exact}
                                            >
                                                {page.updated}
                                            </TableCell>
                                        </LinkRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Collections</CardTitle>
                            {collections.length > 0 && (
                                <CardAction>
                                    <a href={urls.collections} className={buttonVariants({ variant: 'ghost' })}>
                                        All
                                    </a>
                                </CardAction>
                            )}
                        </CardHeader>
                        <CardContent className="space-y-2">
                            {collections.length === 0 && (
                                <EmptyState figure="cabinet" title="No collections yet">
                                    Collections appear once your frontend declares them.
                                </EmptyState>
                            )}
                            {collections.map((collection) => (
                                <LinkTile key={collection.key} href={collection.url} icon={Folder01Icon} title={collection.label}>
                                    {collection.entries === 0 ? 'No entries' : plural(collection.entries, 'entry', 'entries')}
                                </LinkTile>
                            ))}
                        </CardContent>
                    </Card>
                </div>

                {activity !== null && (
                    <Card>
                        <CardHeader className="border-b">
                            <CardTitle>Recent activity</CardTitle>
                            <CardDescription>The latest changes on this site.</CardDescription>
                            {activity.length > 0 && (
                                <CardAction>
                                    <a href={urls.history} className={buttonVariants({ variant: 'ghost' })}>
                                        Full history
                                    </a>
                                </CardAction>
                            )}
                        </CardHeader>
                        <CardContent className="p-0">
                            <Table>
                                <TableBody>
                                    {activity.length === 0 && (
                                        <TableRow>
                                            <TableCell>
                                                <EmptyState figure="rail" title="No activity yet">
                                                    Changes made on this site will show up here.
                                                </EmptyState>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                    {activity.map((log) => (
                                        <TableRow key={log.id}>
                                            <TableCell className="ps-5">
                                                <ActivitySummary log={log} />
                                            </TableCell>
                                            <ActivityMeta log={log} />
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                )}
            </div>
        </>
    );
}

