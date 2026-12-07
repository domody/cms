import { Form, Head } from '@inertiajs/react';
import { store } from '@/actions/App/Http/Controllers/Auth/LoginController';
import { create as forgotPassword } from '@/actions/App/Http/Controllers/Auth/PasswordResetController';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

export default function Login({ appName }: { appName: string }) {
    return (
        <>
            <Head title="Sign in" />
            <div className="mb-8 text-center">
                <h1 className="text-2xl font-semibold tracking-tight">{appName}</h1>
                <p className="mt-1 text-sm text-muted-foreground">Sign in to your account</p>
            </div>

            <Card className="shadow-sm">
                <CardContent>
                    <Form {...store.form()} resetOnError={['password']}>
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

                                <Field data-invalid={!!errors.password}>
                                    <FieldLabel htmlFor="password">Password</FieldLabel>
                                    <Input
                                        id="password"
                                        name="password"
                                        type="password"
                                        required
                                        autoComplete="current-password"
                                        placeholder="••••••••"
                                        aria-invalid={!!errors.password}
                                    />
                                    {errors.password && <FieldError>{errors.password}</FieldError>}
                                </Field>

                                <div className="flex items-center justify-between">
                                    <Field orientation="horizontal" className="w-auto">
                                        <Checkbox id="remember" name="remember" />
                                        <FieldLabel htmlFor="remember" className="font-normal">
                                            Remember me
                                        </FieldLabel>
                                    </Field>
                                    <a
                                        href={forgotPassword().url}
                                        className="text-sm text-muted-foreground hover:text-foreground"
                                    >
                                        Forgot password?
                                    </a>
                                </div>

                                <Button type="submit" className="w-full" disabled={processing}>
                                    Sign in
                                </Button>
                            </FieldGroup>
                        )}
                    </Form>
                </CardContent>
            </Card>
        </>
    );
}
