import { Form, Head } from '@inertiajs/react';
import { update } from '@/actions/App/Http/Controllers/AccountController';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

const fields = [
    { name: 'current_password', label: 'Current password', autoComplete: 'current-password' },
    { name: 'password', label: 'New password', autoComplete: 'new-password' },
    { name: 'password_confirmation', label: 'Confirm new password', autoComplete: 'new-password' },
] as const;

export default function Password() {
    return (
        <>
            <Head title="Account" />
            <Card className="max-w-md">
                <CardHeader>
                    <CardTitle>Change password</CardTitle>
                </CardHeader>
                <CardContent>
                    <Form {...update.form()} resetOnSuccess>
                        {({ errors, processing }) => (
                            <FieldGroup>
                                {fields.map(({ name, label, autoComplete }) => (
                                    <Field key={name} data-invalid={!!errors[name]}>
                                        <FieldLabel htmlFor={name}>{label}</FieldLabel>
                                        <Input
                                            id={name}
                                            name={name}
                                            type="password"
                                            required
                                            autoComplete={autoComplete}
                                            aria-invalid={!!errors[name]}
                                        />
                                        {errors[name] && <FieldError>{errors[name]}</FieldError>}
                                    </Field>
                                ))}
                                <Button type="submit" disabled={processing}>
                                    Update password
                                </Button>
                            </FieldGroup>
                        )}
                    </Form>
                </CardContent>
            </Card>
        </>
    );
}
