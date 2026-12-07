import { Form, Head } from '@inertiajs/react';
import { store as storeInvite } from '@/actions/App/Http/Controllers/Auth/InviteController';
import { create as forgotPassword, store as storeReset } from '@/actions/App/Http/Controllers/Auth/PasswordResetController';
import { create as login } from '@/actions/App/Http/Controllers/Auth/LoginController';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

type Props = {
    mode: 'invite' | 'reset';
    token: string;
    email: string;
    valid: boolean;
};

const COPY = {
    invite: {
        title: 'Set your password',
        subtitle: 'Choose a password to finish creating your account.',
        button: 'Set password',
        expired: 'This invitation has expired or was already used. Ask an administrator to send you a new one.',
    },
    reset: {
        title: 'Choose a new password',
        subtitle: 'Pick a password you have not used elsewhere.',
        button: 'Change password',
        expired: 'This link has expired or was already used.',
    },
};

export default function SetPassword({ mode, token, email, valid }: Props) {
    const copy = COPY[mode];
    const action = mode === 'invite' ? storeInvite : storeReset;

    return (
        <>
            <Head title={copy.title} />
            <div className="mb-8 text-center">
                <h1 className="text-2xl font-semibold tracking-tight">{valid ? copy.title : 'Link expired'}</h1>
                <p className="mt-1 text-sm text-muted-foreground">{valid ? copy.subtitle : copy.expired}</p>
            </div>

            <Card className="shadow-sm">
                <CardContent>
                    {valid ? (
                        <Form {...action.form()} resetOnError={['password', 'password_confirmation']}>
                            {({ errors, processing }) => (
                                <FieldGroup>
                                    <input type="hidden" name="token" value={token} />
                                    <input type="hidden" name="email" value={email} />

                                    <Field>
                                        <FieldLabel htmlFor="account">Email</FieldLabel>
                                        <Input id="account" value={email} readOnly disabled autoComplete="username" />
                                    </Field>

                                    <Field data-invalid={!!errors.password}>
                                        <FieldLabel htmlFor="password">New password</FieldLabel>
                                        <Input
                                            id="password"
                                            name="password"
                                            type="password"
                                            required
                                            autoFocus
                                            autoComplete="new-password"
                                            aria-invalid={!!errors.password}
                                        />
                                        <FieldDescription>
                                            At least 12 characters, with a number and a symbol.
                                        </FieldDescription>
                                        {errors.password && <FieldError>{errors.password}</FieldError>}
                                    </Field>

                                    <Field>
                                        <FieldLabel htmlFor="password_confirmation">Confirm password</FieldLabel>
                                        <Input
                                            id="password_confirmation"
                                            name="password_confirmation"
                                            type="password"
                                            required
                                            autoComplete="new-password"
                                        />
                                    </Field>

                                    <Button type="submit" className="w-full" disabled={processing}>
                                        {copy.button}
                                    </Button>
                                </FieldGroup>
                            )}
                        </Form>
                    ) : mode === 'reset' ? (
                        <a href={forgotPassword().url} className={buttonVariants({ className: 'w-full' })}>
                            Request a new link
                        </a>
                    ) : (
                        <a href={login().url} className={buttonVariants({ variant: 'outline', className: 'w-full' })}>
                            Back to sign in
                        </a>
                    )}
                </CardContent>
            </Card>
        </>
    );
}
