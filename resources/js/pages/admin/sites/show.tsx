import { Head, router, useForm, usePage } from '@inertiajs/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Delete02Icon, Key01Icon, SquareArrowUpRightIcon } from '@hugeicons/core-free-icons';
import { useEffect } from 'react';
import { destroy, update } from '@/actions/App/Http/Controllers/Admin/SiteController';
import { destroy as removeMember, store as addMember } from '@/actions/App/Http/Controllers/Admin/SiteMemberController';
import { destroy as revokeToken, store as createToken } from '@/actions/App/Http/Controllers/Admin/SiteTokenController';
import { create as createUser } from '@/actions/App/Http/Controllers/Admin/UserController';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { EmptyState } from '@/components/empty-state';
import { FormSelect, type Option } from '@/components/form-select';
import { OneTimeSecret } from '@/components/one-time-secret';
import { PageActions } from '@/components/page-actions';
import { RoleBadge } from '@/components/role-badge';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';

type Props = {
    site: {
        name: string;
        slug: string;
        revalidate_url: string | null;
        has_revalidate_secret: boolean;
        dashboard_url: string;
    };
    members: {
        id: number;
        name: string;
        email: string;
        url: string;
        disabled: boolean;
        role: string;
        role_label: string;
    }[];
    addableUsers: Option[];
    roles: Option[];
    tokens: { id: number; name: string; can_sync: boolean; last_used: string }[];
};

const tokenTypes: Option[] = [
    { value: 'read', label: 'Read only (production)' },
    { value: 'sync', label: 'Read + sync (CI / dev)' },
];

const addBar = 'flex flex-wrap items-end gap-3 border-t bg-muted/50 px-5 py-4';

export default function Show({ site, members, addableUsers, roles, tokens }: Props) {
    const { new_token } = usePage().props;

    const settings = useForm({
        name: site.name,
        revalidate_url: site.revalidate_url ?? '',
        revalidate_secret: '',
    });
    const member = useForm({ user_id: addableUsers[0]?.value ?? '', role: 'editor' });
    const token = useForm({ name: '', type: 'read' });

    // After adding someone they leave the list; fall back to the first remaining user.
    const selected = member.data.user_id;
    const setSelected = member.setData;
    useEffect(() => {
        if (!addableUsers.some((option) => option.value === selected)) {
            setSelected('user_id', addableUsers[0]?.value ?? '');
        }
    }, [addableUsers, selected, setSelected]);
    const removal = useForm({ confirm_slug: '' });

    return (
        <>
            <Head title={site.name} />
            <PageActions>
                <a href={site.dashboard_url} className={buttonVariants({ variant: 'ghost' })}>
                    <HugeiconsIcon icon={SquareArrowUpRightIcon} data-icon="inline-start" aria-hidden="true" />
                    Open site in the CMS
                </a>
            </PageActions>

            <div className="max-w-3xl space-y-4">
                {new_token && <OneTimeSecret title={`Token “${new_token.name}” created`} value={new_token.plain} />}

                <Card>
                    <CardHeader>
                        <CardTitle>Settings</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                settings.submit(update(site.slug), { onSuccess: () => settings.reset('revalidate_secret') });
                            }}
                        >
                            <FieldGroup>
                                <Field data-invalid={!!settings.errors.name}>
                                    <FieldLabel htmlFor="name">Name</FieldLabel>
                                    <Input
                                        id="name"
                                        required
                                        maxLength={255}
                                        value={settings.data.name}
                                        onChange={(event) => settings.setData('name', event.target.value)}
                                        aria-invalid={!!settings.errors.name}
                                    />
                                    {settings.errors.name && <FieldError>{settings.errors.name}</FieldError>}
                                </Field>

                                <Field data-invalid={!!settings.errors.revalidate_url}>
                                    <FieldLabel htmlFor="revalidate_url">Revalidate URL</FieldLabel>
                                    <Input
                                        id="revalidate_url"
                                        type="url"
                                        maxLength={2048}
                                        placeholder="https://client-site.com/api/revalidate"
                                        value={settings.data.revalidate_url}
                                        onChange={(event) => settings.setData('revalidate_url', event.target.value)}
                                        aria-invalid={!!settings.errors.revalidate_url}
                                    />
                                    <FieldDescription>
                                        The frontend is pinged here when content is saved, so edits show up straight away. It needs
                                        both the URL and the secret; leave them empty to turn this off.
                                    </FieldDescription>
                                    {settings.errors.revalidate_url && <FieldError>{settings.errors.revalidate_url}</FieldError>}
                                </Field>

                                <Field data-invalid={!!settings.errors.revalidate_secret}>
                                    <FieldLabel htmlFor="revalidate_secret">Revalidate secret</FieldLabel>
                                    <Input
                                        id="revalidate_secret"
                                        type="password"
                                        autoComplete="new-password"
                                        placeholder={site.has_revalidate_secret ? 'Set. Leave blank to keep it.' : 'Not set'}
                                        value={settings.data.revalidate_secret}
                                        onChange={(event) => settings.setData('revalidate_secret', event.target.value)}
                                        aria-invalid={!!settings.errors.revalidate_secret}
                                    />
                                    {settings.errors.revalidate_secret && (
                                        <FieldError>{settings.errors.revalidate_secret}</FieldError>
                                    )}
                                </Field>

                                <div>
                                    <Button type="submit" disabled={settings.processing}>
                                        Save settings
                                    </Button>
                                </div>
                            </FieldGroup>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="border-b">
                        <CardTitle>Members</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        {members.length === 0 ? (
                            <EmptyState figure="lockers" title="No members yet">
                                Give your client's team access to this site.
                            </EmptyState>
                        ) : (
                            <Table>
                                <TableBody>
                                    {members.map((person) => (
                                        <TableRow key={person.id}>
                                            <TableCell className="ps-5">
                                                <a href={person.url} className="font-medium hover:underline">
                                                    {person.name}
                                                </a>
                                                <span className="ms-2 text-xs text-muted-foreground">{person.email}</span>
                                                {person.disabled && (
                                                    <Badge variant="destructive" className="ms-1">
                                                        Disabled
                                                    </Badge>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <RoleBadge role={person.role} label={person.role_label} />
                                            </TableCell>
                                            <TableCell className="w-10 pe-5 text-right">
                                                <ConfirmDialog
                                                    trigger={
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon-sm"
                                                            aria-label={`Remove ${person.name}`}
                                                            className="text-destructive"
                                                        >
                                                            <HugeiconsIcon icon={Delete02Icon} aria-hidden="true" />
                                                        </Button>
                                                    }
                                                    title={`Remove ${person.name} from this site?`}
                                                    confirmLabel="Remove"
                                                    onConfirm={() => router.visit(removeMember({ site: site.slug, user: person.id }))}
                                                />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}

                        {addableUsers.length > 0 && (
                            <form
                                className={addBar}
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    member.submit(addMember(site.slug));
                                }}
                            >
                                <Field className="min-w-48 flex-1" data-invalid={!!member.errors.user_id}>
                                    <FieldLabel htmlFor="user_id">Add a user</FieldLabel>
                                    <FormSelect
                                        id="user_id"
                                        required
                                        value={member.data.user_id}
                                        onChange={(value) => member.setData('user_id', value)}
                                        options={addableUsers}
                                        invalid={!!member.errors.user_id}
                                    />
                                    {member.errors.user_id && <FieldError>{member.errors.user_id}</FieldError>}
                                </Field>
                                <Field className="w-40" data-invalid={!!member.errors.role}>
                                    <FieldLabel htmlFor="role">Role</FieldLabel>
                                    <FormSelect
                                        id="role"
                                        required
                                        value={member.data.role}
                                        onChange={(value) => member.setData('role', value)}
                                        options={roles}
                                        invalid={!!member.errors.role}
                                    />
                                    {member.errors.role && <FieldError>{member.errors.role}</FieldError>}
                                </Field>
                                <Button type="submit" variant="outline" disabled={member.processing}>
                                    Add
                                </Button>
                            </form>
                        )}
                    </CardContent>
                    <CardFooter className="text-xs text-muted-foreground">
                        <p>
                            Roles are recorded but not enforced yet: every member can edit everything on the site. Need someone new?{' '}
                            <a href={createUser().url} className="underline underline-offset-2">
                                Create a user
                            </a>
                            .
                        </p>
                    </CardFooter>
                </Card>

                <Card>
                    <CardHeader className="border-b">
                        <CardTitle>API tokens</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        {tokens.length === 0 ? (
                            <EmptyState figure="padlock" title="No tokens yet">
                                Create a token to let your frontend read this site's content.
                            </EmptyState>
                        ) : (
                            <Table>
                                <TableBody>
                                    {tokens.map((item) => (
                                        <TableRow key={item.id}>
                                            <TableCell className="ps-5 font-medium">{item.name}</TableCell>
                                            <TableCell>
                                                <Badge variant="secondary">{item.can_sync ? 'Read + sync' : 'Read only'}</Badge>
                                            </TableCell>
                                            <TableCell className="text-xs text-muted-foreground">{item.last_used}</TableCell>
                                            <TableCell className="pe-5 text-right">
                                                <ConfirmDialog
                                                    trigger={
                                                        <Button type="button" variant="ghost" size="sm" className="text-destructive">
                                                            Revoke
                                                        </Button>
                                                    }
                                                    title={`Revoke "${item.name}"?`}
                                                    description="Any frontend using it stops working."
                                                    confirmLabel="Revoke"
                                                    onConfirm={() => router.visit(revokeToken({ site: site.slug, token: item.id }))}
                                                />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}

                        <form
                            className={addBar}
                            onSubmit={(event) => {
                                event.preventDefault();
                                token.submit(createToken(site.slug), { onSuccess: () => token.reset('name') });
                            }}
                        >
                            <Field className="min-w-48 flex-1" data-invalid={!!token.errors.name}>
                                <FieldLabel htmlFor="token_name">Name</FieldLabel>
                                <Input
                                    id="token_name"
                                    required
                                    maxLength={255}
                                    placeholder="Production frontend"
                                    value={token.data.name}
                                    onChange={(event) => token.setData('name', event.target.value)}
                                    aria-invalid={!!token.errors.name}
                                />
                                {token.errors.name && <FieldError>{token.errors.name}</FieldError>}
                            </Field>
                            <Field className="w-56" data-invalid={!!token.errors.type}>
                                <FieldLabel htmlFor="token_type">Type</FieldLabel>
                                <FormSelect
                                    id="token_type"
                                    required
                                    value={token.data.type}
                                    onChange={(value) => token.setData('type', value)}
                                    options={tokenTypes}
                                    invalid={!!token.errors.type}
                                />
                                {token.errors.type && <FieldError>{token.errors.type}</FieldError>}
                            </Field>
                            <Button type="submit" variant="outline" disabled={token.processing}>
                                <HugeiconsIcon icon={Key01Icon} data-icon="inline-start" aria-hidden="true" />
                                Create token
                            </Button>
                        </form>
                    </CardContent>
                    <CardFooter className="text-xs text-muted-foreground">
                        Tokens belong to the site, not to a person. They keep working until you revoke them or delete the site.
                    </CardFooter>
                </Card>

                <Card className="ring-destructive/30">
                    <CardHeader>
                        <CardTitle className="text-destructive">Delete site</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form
                            className="space-y-3"
                            onSubmit={(event) => {
                                event.preventDefault();
                                removal.submit(destroy(site.slug));
                            }}
                        >
                            <p className="text-sm text-muted-foreground">
                                Permanently deletes this site with all its pages, collections, images and tokens. Type{' '}
                                <span className="font-mono font-medium text-foreground">{site.slug}</span> to confirm.
                            </p>
                            <Field className="max-w-xs" data-invalid={!!removal.errors.confirm_slug}>
                                <Input
                                    autoComplete="off"
                                    aria-label="Site slug to confirm"
                                    value={removal.data.confirm_slug}
                                    onChange={(event) => removal.setData('confirm_slug', event.target.value)}
                                    aria-invalid={!!removal.errors.confirm_slug}
                                />
                                {removal.errors.confirm_slug && <FieldError>{removal.errors.confirm_slug}</FieldError>}
                            </Field>
                            <Button type="submit" variant="destructive" disabled={removal.processing}>
                                Delete this site
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

