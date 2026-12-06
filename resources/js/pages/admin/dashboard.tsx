import { Head } from '@inertiajs/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Add01Icon, Globe02Icon, Image01Icon, Settings02Icon, UserGroupIcon } from '@hugeicons/core-free-icons';
import { create as createSite, index as sitesIndex } from '@/actions/App/Http/Controllers/Admin/SiteController';
import { index as usersIndex } from '@/actions/App/Http/Controllers/Admin/UserController';
import { ActivityMeta, ActivitySummary, type ActivityEntry } from '@/components/activity';
import { EmptyState } from '@/components/empty-state';
import { LinkRow } from '@/components/link-row';
import { PageActions } from '@/components/page-actions';
import { PlanBadge } from '@/components/plan-badge';
import { StatTile } from '@/components/stat-tile';
import { UsageMeter, type Usage } from '@/components/usage-meter';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type SiteRow = {
    id: number;
    name: string;
    slug: string;
    url: string;
    settings_url: string;
    plan: string;
    plan_label: string;
    pages: number;
    members: number;
    usage: Usage;
    api_last_used: string | null;
    api_last_used_exact: string | null;
};

type Props = {
    siteCount: number;
    userCount: number;
    storageTotal: string;
    sites: SiteRow[];
    activity: (ActivityEntry & { site_name: string | null; site_history_url: string | null })[];
};

function AddSite() {
    return (
        <a href={createSite().url} className={buttonVariants()}>
            <HugeiconsIcon icon={Add01Icon} data-icon="inline-start" aria-hidden="true" />
            Add site
        </a>
    );
}

export default function Dashboard({ siteCount, userCount, storageTotal, sites, activity }: Props) {
    return (
        <>
            <Head title="Admin dashboard" />
            <PageActions>
                <AddSite />
            </PageActions>

            <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-3">
                    <StatTile label="Sites" icon={Globe02Icon} value={siteCount} href={sitesIndex().url} />
                    <StatTile label="Users" icon={UserGroupIcon} value={userCount} href={usersIndex().url} />
                    <StatTile label="Images stored" icon={Image01Icon} value={storageTotal}>
                        Across every site
                    </StatTile>
                </div>

                <Card>
                    <CardHeader className="border-b">
                        <CardTitle>Sites</CardTitle>
                        <CardDescription>
                            Open a site to edit its content, or its settings to manage members and tokens.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Table>
                            {sites.length > 0 && (
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="ps-5">Site</TableHead>
                                        <TableHead>Plan</TableHead>
                                        <TableHead className="text-right">Pages</TableHead>
                                        <TableHead className="text-right">Members</TableHead>
                                        <TableHead className="w-48">Storage</TableHead>
                                        <TableHead>API last used</TableHead>
                                        <TableHead className="pe-5">
                                            <span className="sr-only">Actions</span>
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                            )}
                            <TableBody>
                                {sites.length === 0 && (
                                    <TableRow>
                                        <TableCell>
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
                                        <TableCell>
                                            <PlanBadge plan={site.plan} label={site.plan_label} />
                                        </TableCell>
                                        <TableCell className="text-right tabular-nums text-muted-foreground">{site.pages}</TableCell>
                                        <TableCell className="text-right tabular-nums text-muted-foreground">{site.members}</TableCell>
                                        <TableCell>
                                            <UsageMeter usage={site.usage} />
                                        </TableCell>
                                        <TableCell className="whitespace-nowrap text-muted-foreground">
                                            {site.api_last_used ? <span title={site.api_last_used_exact ?? undefined}>{site.api_last_used}</span> : 'Never'}
                                        </TableCell>
                                        <TableCell className="w-10 pe-5 text-right">
                                            <a
                                                href={site.settings_url}
                                                aria-label={`Settings for ${site.name}`}
                                                className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
                                            >
                                                <HugeiconsIcon icon={Settings02Icon} aria-hidden="true" />
                                            </a>
                                        </TableCell>
                                    </LinkRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="border-b">
                        <CardTitle>Recent activity</CardTitle>
                        <CardDescription>The latest changes across every site.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Table>
                            <TableBody>
                                {activity.length === 0 && (
                                    <TableRow>
                                        <TableCell>
                                            <EmptyState figure="rail" title="No activity yet">
                                                Changes made on any site will show up here.
                                            </EmptyState>
                                        </TableCell>
                                    </TableRow>
                                )}
                                {activity.map((log) => (
                                    <TableRow key={log.id}>
                                        <TableCell className="ps-5 whitespace-nowrap">
                                            {log.site_name && log.site_history_url && (
                                                <a href={log.site_history_url} className="font-medium hover:underline">
                                                    {log.site_name}
                                                </a>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <ActivitySummary log={log} />
                                        </TableCell>
                                        <ActivityMeta log={log} />
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

