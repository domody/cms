import { Form, Head } from '@inertiajs/react';
import { send } from '@/actions/App/Http/Controllers/Auth/PasswordResetController';
import { create as login } from '@/actions/App/Http/Controllers/Auth/LoginController';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

export default function ForgotPassword() {
    return (
        <>
            <Head title="Forgot password" />
            <div className="mb-8 text-center">
                <h1 className="text-2xl font-semibold tracking-tight">Forgot your password?</h1>
                <p className="mt-1 text-sm text-muted-foreground">We'll email you a link to choose a new one.</p>
            </div>

            <Card className="shadow-sm">
                <CardContent>
                    <Form {...send.form()}>
                        {({ errors, processing }) => (
                            <FieldGroup>
                                <Field data-invalid={!!errors.email}>
                                    <FieldLabel htmlFor="email">Email</FieldLabel>
                                    <Input
                                        id="email"
                                        name="email"
                                        type="email"
                                        required
                                        autoFocus
                                        autoComplete="username"
                                        placeholder="you@example.com"
                                        aria-invalid={!!errors.email}
                                    />
                                    {errors.email && <FieldError>{errors.email}</FieldError>}
                                </Field>

                                <Button type="submit" className="w-full" disabled={processing}>
                                    Send reset link
                                </Button>
                                <a href={login().url} className={buttonVariants({ variant: 'ghost', className: 'w-full' })}>
                                    Back to sign in
                                </a>
                            </FieldGroup>
                        )}
                    </Form>
                </CardContent>
            </Card>
        </>
    );
}
