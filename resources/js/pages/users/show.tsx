import { Head, router, useForm, usePage } from '@inertiajs/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Clock01Icon } from '@hugeicons/core-free-icons';
import { Callout } from '@/components/callout';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { FormSelect, type Option } from '@/components/form-select';
import { OneTimeSecret } from '@/components/one-time-secret';
import { PageActions } from '@/components/page-actions';
import { RoleBadge } from '@/components/role-badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

type Props = {
    member: {
        id: number;
        name: string;
        email: string;
        disabled: boolean;
        is_self: boolean;
        role: string;
        role_label: string;
    };
    canEditAccount: boolean;
    canChangeRole: boolean;
    canRemove: boolean;
    roles: Option[];
    urls: { history: string; update: string; role: string; password: string; destroy: string };
};

export default function Show({ member, canEditAccount, canChangeRole, canRemove, roles, urls }: Props) {
    const { shown_password } = usePage().props;

    const role = useForm({ role: member.role });
    const details = useForm({ name: member.name, email: member.email });
    const reset = useForm({ password: '' });

    return (
        <>
            <Head title={member.name} />
            <PageActions>
                <a href={urls.history} className={buttonVariants({ variant: 'ghost' })}>
                    <HugeiconsIcon icon={Clock01Icon} data-icon="inline-start" aria-hidden="true" />
                    History
                </a>
            </PageActions>

            <div className="max-w-3xl space-y-4">
                {shown_password && <OneTimeSecret title={`Password for ${member.email}`} value={shown_password} />}

                {member.disabled && (
                    <Alert variant="destructive">
                        <AlertDescription>This account is disabled, so they can't sign in.</AlertDescription>
                    </Alert>
                )}

                <Card>
                    <CardHeader>
                        <CardTitle>Role on this site</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {member.is_self || !canChangeRole ? (
                            <p className="flex items-center gap-2 text-sm">
                                <RoleBadge role={member.role} label={member.role_label} />
                                <span className="text-muted-foreground">
                                    {member.is_self ? "You can't change your own role." : 'Only owners can change roles.'}
                                </span>
                            </p>
                        ) : (
                            <form
                                className="flex flex-wrap items-end gap-3"
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    role.post(urls.role);
                                }}
                            >
                                <Field className="min-w-48 flex-1" data-invalid={!!role.errors.role}>
                                    <FieldLabel htmlFor="role">Role</FieldLabel>
                                    <FormSelect
                                        id="role"
                                        value={role.data.role}
                                        onChange={(value) => role.setData('role', value)}
                                        options={roles}
                                        invalid={!!role.errors.role}
                                    />
                                    {role.errors.role && <FieldError>{role.errors.role}</FieldError>}
                                </Field>
                                <Button type="submit" disabled={role.processing}>
                                    Change role
                                </Button>
                            </form>
                        )}
                    </CardContent>
                </Card>

                {canEditAccount ? (
                    <>
                        <Card>
                            <CardHeader>
                                <CardTitle>Details</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <form
                                    onSubmit={(event) => {
                                        event.preventDefault();
                                        details.post(urls.update);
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
                                        trigger={
                                            <Button type="button" variant="outline">
                                                Reset password
                                            </Button>
                                        }
                                        title={`Set a new password for ${member.name}?`}
                                        confirmLabel="Reset password"
                                        onConfirm={() => reset.post(urls.password, { onSuccess: () => reset.reset() })}
                                    />
                                </form>
                            </CardContent>
                        </Card>
                    </>
                ) : (
                    <Callout>
                        This person's name, email and password can't be changed here because their account is shared with
                        another site.
                    </Callout>
                )}

                {!member.is_self && canRemove && (
                    <Card className="ring-destructive/30">
                        <CardHeader>
                            <CardTitle className="text-destructive">Remove from site</CardTitle>
                            <CardDescription>They lose access to this site. Their account stays.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ConfirmDialog
                                trigger={
                                    <Button type="button" variant="destructive">
                                        Remove from site
                                    </Button>
                                }
                                title={`Remove ${member.name} from this site?`}
                                confirmLabel="Remove"
                                onConfirm={() => router.delete(urls.destroy)}
                            />
                        </CardContent>
                    </Card>
                )}
            </div>
        </>
    );
}

