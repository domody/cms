import { Form, Head } from '@inertiajs/react';
import { FormSelect, type Option } from '@/components/form-select';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

type Props = {
    roles: Option[];
    defaults: { role: string };
    urls: { store: string; index: string };
};

export default function Create({ roles, defaults, urls }: Props) {
    return (
        <>
            <Head title="Add user" />
            <Card className="max-w-xl">
                <CardContent>
                    <Form action={urls.store} method="post">
                        {({ errors, processing }) => (
                            <FieldGroup>
                                <Field data-invalid={!!errors.name}>
                                    <FieldLabel htmlFor="name">Name</FieldLabel>
                                    <Input
                                        id="name"
                                        name="name"
                                        required
                                        maxLength={255}
                                        aria-invalid={!!errors.name}
                                    />
                                    {errors.name && <FieldError>{errors.name}</FieldError>}
                                </Field>

                                <Field data-invalid={!!errors.email}>
                                    <FieldLabel htmlFor="email">Email</FieldLabel>
                                    <Input
                                        id="email"
                                        name="email"
                                        type="email"
                                        required
                                        maxLength={255}
                                        aria-invalid={!!errors.email}
                                    />
                                    <FieldDescription>
                                        If this email already has an account, they are added to this
                                        site with their existing details.
                                    </FieldDescription>
                                    {errors.email && <FieldError>{errors.email}</FieldError>}
                                </Field>

                                <Field data-invalid={!!errors.role}>
                                    <FieldLabel htmlFor="role">Role</FieldLabel>
                                    <FormSelect
                                        id="role"
                                        name="role"
                                        required
                                        defaultValue={defaults.role}
                                        options={roles}
                                        invalid={!!errors.role}
                                    />
                                    <FieldDescription>
                                        A new account gets a generated password, shown once after
                                        saving so you can pass it on.
                                    </FieldDescription>
                                    {errors.role && <FieldError>{errors.role}</FieldError>}
                                </Field>

                                <div className="flex items-center gap-2">
                                    <Button type="submit" disabled={processing}>
                                        Add user
                                    </Button>
                                    <a
                                        href={urls.index}
                                        className={buttonVariants({ variant: 'ghost' })}
                                    >
                                        Cancel
                                    </a>
                                </div>
                            </FieldGroup>
                        )}
                    </Form>
                </CardContent>
            </Card>
        </>
    );
}
