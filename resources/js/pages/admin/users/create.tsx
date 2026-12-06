import { Form, Head } from '@inertiajs/react';
import { index, store } from '@/actions/App/Http/Controllers/Admin/UserController';
import { FormSelect, type Option } from '@/components/form-select';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

type Props = {
    sites: Option[];
    accessLevels: Option[];
    roles: Option[];
    defaults: { access_level: string; role: string };
};

const NO_SITE = '';

export default function Create({ sites, accessLevels, roles, defaults }: Props) {
    return (
        <>
            <Head title="New user" />
            <Card className="max-w-xl">
                <CardContent>
                    <Form {...store.form()}>
                        {({ errors, processing }) => (
                            <FieldGroup>
                                <div className="grid gap-x-4 gap-y-7 sm:grid-cols-2">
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
                                        {errors.email && <FieldError>{errors.email}</FieldError>}
                                    </Field>
                                </div>

                                <Field data-invalid={!!errors.access_level}>
                                    <FieldLabel htmlFor="access_level">Access level</FieldLabel>
                                    <FormSelect
                                        id="access_level"
                                        name="access_level"
                                        required
                                        defaultValue={defaults.access_level}
                                        options={accessLevels}
                                        invalid={!!errors.access_level}
                                    />
                                    <FieldDescription>
                                        Customers only reach the sites they belong to. Admins reach
                                        every site and this admin area.
                                    </FieldDescription>
                                    {errors.access_level && (
                                        <FieldError>{errors.access_level}</FieldError>
                                    )}
                                </Field>

                                <Field data-invalid={!!errors.password}>
                                    <FieldLabel htmlFor="password">Password</FieldLabel>
                                    <Input
                                        id="password"
                                        name="password"
                                        type="password"
                                        minLength={8}
                                        autoComplete="new-password"
                                        placeholder="Leave blank to generate one"
                                        aria-invalid={!!errors.password}
                                    />
                                    <FieldDescription>
                                        A generated password is shown once after saving, so you can
                                        pass it on.
                                    </FieldDescription>
                                    {errors.password && <FieldError>{errors.password}</FieldError>}
                                </Field>

                                <div className="grid gap-x-4 gap-y-7 sm:grid-cols-2">
                                    <Field data-invalid={!!errors.site_id}>
                                        <FieldLabel htmlFor="site_id">Add to site</FieldLabel>
                                        <FormSelect
                                            id="site_id"
                                            name="site_id"
                                            defaultValue={NO_SITE}
                                            options={[{ value: NO_SITE, label: 'None' }, ...sites]}
                                            invalid={!!errors.site_id}
                                        />
                                        {errors.site_id && (
                                            <FieldError>{errors.site_id}</FieldError>
                                        )}
                                    </Field>
                                    <Field data-invalid={!!errors.role}>
                                        <FieldLabel htmlFor="role">Role on that site</FieldLabel>
                                        <FormSelect
                                            id="role"
                                            name="role"
                                            defaultValue={defaults.role}
                                            options={roles}
                                            invalid={!!errors.role}
                                        />
                                        {errors.role && <FieldError>{errors.role}</FieldError>}
                                    </Field>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Button type="submit" disabled={processing}>
                                        Create user
                                    </Button>
                                    <a
                                        href={index().url}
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
