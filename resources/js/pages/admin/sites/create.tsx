import { Form, Head } from '@inertiajs/react';
import { index, store } from '@/actions/App/Http/Controllers/Admin/SiteController';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

export default function Create() {
    return (
        <>
            <Head title="New site" />
            <Card className="max-w-xl">
                <CardContent>
                    <Form {...store.form()}>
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

                                <Field data-invalid={!!errors.slug}>
                                    <FieldLabel htmlFor="slug">Slug</FieldLabel>
                                    <Input
                                        id="slug"
                                        name="slug"
                                        maxLength={64}
                                        placeholder="Generated from the name"
                                        className="font-mono text-[13px]"
                                        aria-invalid={!!errors.slug}
                                    />
                                    <FieldDescription>
                                        The first part of the site's CMS address (/slug/dashboard).
                                        It can't be changed later.
                                    </FieldDescription>
                                    {errors.slug && <FieldError>{errors.slug}</FieldError>}
                                </Field>

                                <div className="flex items-center gap-2">
                                    <Button type="submit" disabled={processing}>
                                        Create site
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
