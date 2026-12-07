import { Head, router, useForm } from '@inertiajs/react';
import { destroy, resendInvite, resetPassword, toggleDisabled, update } from '@/actions/App/Http/Controllers/Admin/UserController';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { EmptyState } from '@/components/empty-state';
import { FormSelect, type Option } from '@/components/form-select';
import { AccessLevelBadge, RoleBadge } from '@/components/role-badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

type Props = {
    user: {
        id: number;
        name: string;
        email: string;
        access_level: string;
        access_level_label: string;
        disabled: boolean;
        status: 'active' | 'invited' | 'disabled';
        is_self: boolean;
    };
    sites: { id: number; name: string; url: string; role: string; role_label: string }[];
    accessLevels: Option[];
};

export default function Show({ user, sites, accessLevels }: Props) {
    const details = useForm({ name: user.name, email: user.email, access_level: user.access_level });

    return (
        <>
            <Head title={user.name} />
            <div className="max-w-3xl space-y-4">
                {user.disabled && (
                    <Alert variant="destructive">
                        <AlertDescription>
                            This user is disabled: they can't log in and their API tokens don't work.
                        </AlertDescription>
                    </Alert>
                )}

                <Card>
                    <CardHeader>
                        <CardTitle>Details</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                details.submit(update(user.id));
                            }}
                        >
                            <FieldGroup>
                                <div className="grid gap-x-4 gap-y-7 sm:grid-cols-2">
                                    <Field data-invalid={!!details.errors.name}>
                                        <FieldLabel htmlFor="name">Name</FieldLabel>
                                        <Input
                                            id="name"
                                            required
                                            maxLength={255}
                                            value={details.data.name}
                                            onChange={(event) => details.setData('name', event.target.value)}
                                            aria-invalid={!!details.errors.name}
                                        />
                                        {details.errors.name && <FieldError>{details.errors.name}</FieldError>}
                                    </Field>
                                    <Field data-invalid={!!details.errors.email}>
                                        <FieldLabel htmlFor="email">Email</FieldLabel>
                                        <Input
                                            id="email"
                                            type="email"
                                            required
                                            maxLength={255}
                                            value={details.data.email}
                                            onChange={(event) => details.setData('email', event.target.value)}
                                            aria-invalid={!!details.errors.email}
                                        />
                                        {details.errors.email && <FieldError>{details.errors.email}</FieldError>}
                                    </Field>
                                </div>

                                {user.is_self ? (
                                    <Field>
                                        <FieldLabel>Access level</FieldLabel>
                                        <p className="flex items-center gap-2 text-sm">
                                            <AccessLevelBadge level={user.access_level} label={user.access_level_label} />
                                            <span className="text-muted-foreground">You can't change your own.</span>
                                        </p>
                                    </Field>
                                ) : (
                                    <Field data-invalid={!!details.errors.access_level}>
                                        <FieldLabel htmlFor="access_level">Access level</FieldLabel>
                                        <FormSelect
                                            id="access_level"
                                            required
                                            value={details.data.access_level}
                                            onChange={(value) => details.setData('access_level', value)}
                                            options={accessLevels}
                                            invalid={!!details.errors.access_level}
                                        />
                                        {details.errors.access_level && <FieldError>{details.errors.access_level}</FieldError>}
                                    </Field>
                                )}

                                <div>
                                    <Button type="submit" disabled={details.processing}>
                                        Save details
                                    </Button>
                                </div>
                            </FieldGroup>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="border-b">
                        <CardTitle>Sites</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        {sites.length === 0 && (
                            <EmptyState figure="plug" title="No sites yet">
                                Give this user access to a site to get them started.
                            </EmptyState>
                        )}
                        {sites.map((site) => (
                            <div
                                key={site.id}
                                className="flex items-center justify-between border-b px-5 py-3 text-sm last:border-b-0"
                            >
                                <a href={site.url} className="font-medium hover:underline">
                                    {site.name}
                                </a>
                                <RoleBadge role={site.role} label={site.role_label} />
                            </div>
                        ))}
                    </CardContent>
                </Card>

                {user.status === 'invited' && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Invitation</CardTitle>
                            <CardDescription>
                                They haven't set a password yet. Sending a new invitation replaces the previous link.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button
                                type="button"
                                variant="outline"
                                disabled={user.disabled}
                                onClick={() => router.visit(resendInvite(user.id))}
                            >
                                Resend invite
                            </Button>
                        </CardContent>
                    </Card>
                )}

                {user.status === 'active' && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Password</CardTitle>
                            <CardDescription>
                                They'll get an email with a link, valid for an hour, to choose a new password.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ConfirmDialog
                                trigger={<Button type="button" variant="outline">Send password reset link</Button>}
                                title={`Email a password reset link to ${user.email}?`}
                                confirmLabel="Send link"
                                onConfirm={() => router.visit(resetPassword(user.id))}
                            />
                        </CardContent>
                    </Card>
                )}

                {!user.is_self && (
                    <Card className="ring-destructive/30">
                        <CardHeader>
                            <CardTitle className="text-destructive">Danger zone</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-wrap items-center gap-3">
                            <ConfirmDialog
                                trigger={<Button type="button" variant="outline">{user.disabled ? 'Enable user' : 'Disable user'}</Button>}
                                title={`${user.disabled ? 'Enable' : 'Disable'} ${user.name}?`}
                                onConfirm={() => router.visit(toggleDisabled(user.id))}
                            />
                            <ConfirmDialog
                                trigger={<Button type="button" variant="destructive">Delete user</Button>}
                                title={`Permanently delete ${user.name} and their API tokens?`}
                                description="This can't be undone."
                                confirmLabel="Delete user"
                                onConfirm={() => router.visit(destroy(user.id))}
                            />
                        </CardContent>
                    </Card>
                )}
            </div>
        </>
    );
}

