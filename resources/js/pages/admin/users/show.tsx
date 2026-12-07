import { Head, router, useForm, usePage } from '@inertiajs/react';
import { destroy, resetPassword, toggleDisabled, update } from '@/actions/App/Http/Controllers/Admin/UserController';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { EmptyState } from '@/components/empty-state';
import { FormSelect, type Option } from '@/components/form-select';
import { OneTimeSecret } from '@/components/one-time-secret';
import { AccessLevelBadge, RoleBadge } from '@/components/role-badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

type Props = {
    user: {
        id: number;
        name: string;
        email: string;
        access_level: string;
        access_level_label: string;
        disabled: boolean;
        is_self: boolean;
    };
    sites: { id: number; name: string; url: string; role: string; role_label: string }[];
    accessLevels: Option[];
};

export default function Show({ user, sites, accessLevels }: Props) {
    const { shown_password } = usePage().props;

    const details = useForm({ name: user.name, email: user.email, access_level: user.access_level });
    const reset = useForm({ password: '' });

    return (
        <>
            <Head title={user.name} />
            <div className="max-w-3xl space-y-4">
                {shown_password && <OneTimeSecret title={`Password for ${user.email}`} value={shown_password} />}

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

                <Card>
                    <CardHeader>
                        <CardTitle>Reset password</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form
                            className="flex flex-wrap items-end gap-3"
                            // Submitting goes through the confirm dialog only; Enter in the field does nothing.
                            onSubmit={(event) => event.preventDefault()}
                        >
                            <Field className="min-w-48 flex-1" data-invalid={!!reset.errors.password}>
                                <FieldLabel htmlFor="reset_password">New password</FieldLabel>
                                <Input
                                    id="reset_password"
                                    type="password"
                                    minLength={8}
                                    autoComplete="new-password"
                                    placeholder="Leave blank to generate one"
                                    value={reset.data.password}
                                    onChange={(event) => reset.setData('password', event.target.value)}
                                    aria-invalid={!!reset.errors.password}
                                />
                                {reset.errors.password && <FieldError>{reset.errors.password}</FieldError>}
                            </Field>
                            <ConfirmDialog
                                trigger={<Button type="button" variant="outline">Reset password</Button>}
                                title={`Set a new password for ${user.name}?`}
                                confirmLabel="Reset password"
                                onConfirm={() => reset.submit(resetPassword(user.id), { onSuccess: () => reset.reset() })}
                            />
                        </form>
                    </CardContent>
                </Card>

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

