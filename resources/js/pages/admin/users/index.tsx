import { Head } from '@inertiajs/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Add01Icon } from '@hugeicons/core-free-icons';
import { create } from '@/actions/App/Http/Controllers/Admin/UserController';
import { EmptyState } from '@/components/empty-state';
import { LinkRow } from '@/components/link-row';
import { PageActions } from '@/components/page-actions';
import { RoleBadge } from '@/components/role-badge';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type UserRow = {
    id: number;
    name: string;
    url: string;
    status: 'active' | 'invited' | 'disabled';
    site_count: number;
    first_site: string | null;
    first_role: string | null;
    first_role_label: string | null;
    distinct_role_count: number;
    role_count: number;
};

function AddUser() {
    return (
        <a href={create().url} className={buttonVariants()}>
            <HugeiconsIcon icon={Add01Icon} data-icon="inline-start" aria-hidden="true" />
            Add user
        </a>
    );
}

function Roles({ user }: { user: UserRow }) {
    if (!user.first_role || !user.first_role_label) {
        return <span className="text-muted-foreground">—</span>;
    }

    return (
        <>
            <RoleBadge role={user.first_role} label={user.first_role_label} />
            {user.distinct_role_count === 1 && user.role_count > 1 && (
                <span className="ms-1 text-xs text-muted-foreground">x{user.role_count}</span>
            )}
            {user.distinct_role_count > 1 && (
                <span className="ms-1 text-xs text-muted-foreground">+ {user.distinct_role_count - 1} more</span>
            )}
        </>
    );
}

export default function Index({ users }: { users: UserRow[] }) {
    return (
        <>
            <Head title="Users" />
            <PageActions>
                <AddUser />
            </PageActions>

            <div className="overflow-hidden rounded-xl ring-1 ring-border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="ps-5">User</TableHead>
                            <TableHead>Sites</TableHead>
                            <TableHead className="pe-5">Roles</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {users.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={3}>
                                    <EmptyState figure="keyboard" title="No users yet" actions={<AddUser />}>
                                        Get started and create the first account.
                                    </EmptyState>
                                </TableCell>
                            </TableRow>
                        )}
                        {users.map((user) => (
                            <LinkRow key={user.id} href={user.url}>
                                <TableCell className="ps-5">
                                    <a href={user.url} className="font-medium">
                                        {user.name}
                                    </a>
                                    {user.status === 'disabled' && (
                                        <Badge variant="destructive" className="ms-1">
                                            Disabled
                                        </Badge>
                                    )}
                                    {user.status === 'invited' && (
                                        <Badge variant="secondary" className="ms-1">
                                            Invited
                                        </Badge>
                                    )}
                                </TableCell>
                                <TableCell className="text-muted-foreground">
                                    {user.site_count > 1 ? `${user.site_count} Sites` : (user.first_site ?? '—')}
                                </TableCell>
                                <TableCell className="pe-5">
                                    <Roles user={user} />
                                </TableCell>
                            </LinkRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </>
    );
}

