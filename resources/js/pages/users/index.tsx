import { Head } from '@inertiajs/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Add01Icon } from '@hugeicons/core-free-icons';
import { EmptyState } from '@/components/empty-state';
import { LinkRow } from '@/components/link-row';
import { PageActions } from '@/components/page-actions';
import { RoleBadge } from '@/components/role-badge';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type Member = {
    id: number;
    name: string;
    email: string;
    url: string;
    is_self: boolean;
    disabled: boolean;
    role: string;
    role_label: string;
    added: string | null;
};

function AddUser({ href }: { href: string }) {
    return (
        <a href={href} className={buttonVariants()}>
            <HugeiconsIcon icon={Add01Icon} data-icon="inline-start" aria-hidden="true" />
            Add user
        </a>
    );
}

export default function Index({ members, createUrl }: { members: Member[]; createUrl: string }) {
    return (
        <>
            <Head title="Users" />
            <PageActions>
                <AddUser href={createUrl} />
            </PageActions>

            <div className="overflow-hidden rounded-xl ring-1 ring-border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="ps-5">User</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Role</TableHead>
                            <TableHead className="pe-5">Added</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {members.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={4}>
                                    <EmptyState
                                        figure="keyboard"
                                        title="No users yet"
                                        actions={<AddUser href={createUrl} />}
                                    >
                                        Get started and invite your first team member.
                                    </EmptyState>
                                </TableCell>
                            </TableRow>
                        )}
                        {members.map((member) => (
                            <LinkRow key={member.id} href={member.url}>
                                <TableCell className="ps-5">
                                    <a href={member.url} className="font-medium">
                                        {member.name}
                                    </a>
                                    {member.is_self && <span className="ms-1 text-xs text-muted-foreground">(you)</span>}
                                    {member.disabled && (
                                        <Badge variant="destructive" className="ms-1">
                                            Disabled
                                        </Badge>
                                    )}
                                </TableCell>
                                <TableCell className="text-muted-foreground">{member.email}</TableCell>
                                <TableCell>
                                    <RoleBadge role={member.role} label={member.role_label} />
                                </TableCell>
                                <TableCell className="pe-5 text-muted-foreground">{member.added ?? '—'}</TableCell>
                            </LinkRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </>
    );
}

