import { Head, useForm } from '@inertiajs/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Clock01Icon } from '@hugeicons/core-free-icons';
import { useEffect, useState } from 'react';
import { EditorProvider } from '@/components/editor/editor-context';
import { FieldList, BlockField } from '@/components/editor/fields';
import type { EditorProps, Field as SchemaField, Values } from '@/components/editor/types';
import { FormSelect, type Option } from '@/components/form-select';
import { PageActions } from '@/components/page-actions';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useUnsavedGuard } from '@/hooks/use-unsaved-guard';
import { cn } from '@/lib/utils';

type Props = {
    collection: { key: string; label: string };
    entry: { id: number; title: string; slug: string; status: string } | null;
    data: Values;
    fields: SchemaField[];
    statusOptions: Option[];
    editor: EditorProps;
    urls: { save: string; history: string | null };
};

/** Cards in schema order: each repeater gets its own, runs of other fields share one. */
function sectionsOf(fields: SchemaField[]): SchemaField[][] {
    const sections: SchemaField[][] = [];

    for (const field of fields) {
        const last = sections[sections.length - 1];

        if (field.type === 'repeater' || last === undefined || last[0].type === 'repeater') {
            sections.push([field]);
        } else {
            last.push(field);
        }
    }

    return sections;
}

/** Marks the field currently at the top of the page with aria-current (the outline's scroll-spy). */
function useCurrentField(names: string[], enabled: boolean) {
    const [current, setCurrent] = useState(names[0]);

    useEffect(() => {
        if (!enabled) {
            return;
        }

        let queued = false;
        const update = () => {
            queued = false;
            let active = names[0];

            for (const name of names) {
                const target = document.getElementById(`field-data-${name}`);

                if (target && target.getBoundingClientRect().top <= 112) {
                    active = name;
                }
            }

            setCurrent(active);
        };
        const queue = () => {
            if (!queued) {
                queued = true;
                requestAnimationFrame(update);
            }
        };

        window.addEventListener('scroll', queue, { passive: true });
        queue();

        return () => window.removeEventListener('scroll', queue);
    }, [names, enabled]);

    return current;
}

export default function EntryForm({ collection, entry, data, fields, statusOptions, editor, urls }: Props) {
    const form = useForm({
        title: entry?.title ?? '',
        slug: entry?.slug ?? '',
        status: entry?.status ?? 'draft',
        data,
    });
    const [saved, setSaved] = useState(0);
    const showOutline = fields.length > 4;
    const sections = sectionsOf(fields);
    const current = useCurrentField(
        fields.map((field) => field.name),
        showOutline,
    );

    // Saved: the server normalised the content (trimmed, empty rows dropped, slug generated). Show what was stored.
    useEffect(() => {
        if (saved > 0) {
            form.setData({ title: entry?.title ?? '', slug: entry?.slug ?? '', status: entry?.status ?? 'draft', data });
            form.setDefaults();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [saved]);

    useUnsavedGuard(form.isDirty);

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        form.post(urls.save, { preserveScroll: true, preserveState: true, onSuccess: () => setSaved((count) => count + 1) });
    };

    const hasError = (name: string) => Object.keys(form.errors).some((key) => key === `data.${name}` || key.startsWith(`data.${name}.`));

    return (
        <EditorProvider editor={editor} errors={form.errors as Record<string, string>}>
            <Head title={entry ? `Edit ${entry.title}` : `New ${collection.label} entry`} />
            <PageActions>
                {urls.history && (
                    <a href={urls.history} className={buttonVariants({ variant: 'ghost' })}>
                        <HugeiconsIcon icon={Clock01Icon} data-icon="inline-start" aria-hidden="true" />
                        History
                    </a>
                )}
                <Button type="submit" form="entry-editor-form" disabled={form.processing}>
                    Save entry
                </Button>
            </PageActions>

            <form id="entry-editor-form" onSubmit={submit} className={cn('grid items-start gap-8', showOutline && 'lg:grid-cols-[minmax(0,1fr)_14rem]')}>
                <div className="min-w-0 space-y-4">
                    <Card>
                        <CardContent>
                            <div className="grid gap-x-4 gap-y-5 sm:grid-cols-3">
                                <Field className="sm:col-span-2" data-invalid={!!form.errors.title}>
                                    <FieldLabel htmlFor="entry_title">
                                        Title{' '}
                                        <span className="text-destructive" aria-hidden="true">
                                            *
                                        </span>
                                    </FieldLabel>
                                    <Input
                                        id="entry_title"
                                        value={form.data.title}
                                        className="text-base font-medium"
                                        onChange={(event) => form.setData('title', event.target.value)}
                                        aria-invalid={!!form.errors.title}
                                    />
                                    {form.errors.title && <FieldError>{form.errors.title}</FieldError>}
                                </Field>
                                <Field data-invalid={!!form.errors.status}>
                                    <FieldLabel htmlFor="entry_status">Status</FieldLabel>
                                    <FormSelect
                                        id="entry_status"
                                        value={form.data.status}
                                        onChange={(value) => form.setData('status', value)}
                                        options={statusOptions}
                                        invalid={!!form.errors.status}
                                    />
                                    {form.errors.status && <FieldError>{form.errors.status}</FieldError>}
                                </Field>
                                <Field className="sm:col-span-3" data-invalid={!!form.errors.slug}>
                                    <FieldLabel htmlFor="entry_slug">Slug</FieldLabel>
                                    <Input
                                        id="entry_slug"
                                        value={form.data.slug}
                                        placeholder="generated-from-the-title"
                                        className="font-mono text-[13px]"
                                        onChange={(event) => form.setData('slug', event.target.value)}
                                        aria-invalid={!!form.errors.slug}
                                    />
                                    <FieldDescription>Used in the entry's URL. Leave empty to generate it from the title.</FieldDescription>
                                    {form.errors.slug && <FieldError>{form.errors.slug}</FieldError>}
                                </Field>
                            </div>
                        </CardContent>
                    </Card>

                    {sections.map((section) => (
                        <Card key={section[0].name}>
                            <CardContent>
                                {section[0].type === 'repeater' ? (
                                    <BlockField
                                        field={section[0]}
                                        path={`data.${section[0].name}`}
                                        value={form.data.data[section[0].name]}
                                        onChange={(value) => form.setData('data', { ...form.data.data, [section[0].name]: value })}
                                    />
                                ) : (
                                    <FieldList
                                        fields={section}
                                        path="data"
                                        values={form.data.data}
                                        onChange={(values) => form.setData('data', values)}
                                    />
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {showOutline && (
                    <nav aria-label="Fields" className="hidden lg:sticky lg:top-20 lg:block lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
                        <p className="mb-2 px-2 text-xs font-medium text-muted-foreground">On this entry</p>
                        <ul className="space-y-px border-s">
                            {fields.map((field) => (
                                <li key={field.name}>
                                    <a
                                        href={`#field-data-${field.name}`}
                                        aria-current={current === field.name ? 'true' : 'false'}
                                        className="-ms-px flex items-center gap-2 border-s border-transparent py-1 ps-3 pe-2 text-[13px] text-muted-foreground hover:border-foreground/30 hover:text-foreground aria-[current=true]:border-foreground aria-[current=true]:font-medium aria-[current=true]:text-foreground"
                                    >
                                        <span className="truncate">{field.label}</span>
                                        {field.type === 'repeater' && (
                                            <span className="ms-auto text-xs text-muted-foreground tabular-nums">
                                                {Array.isArray(form.data.data[field.name]) ? (form.data.data[field.name] as unknown[]).length : 0}
                                            </span>
                                        )}
                                        {hasError(field.name) && (
                                            <span className="ms-auto size-1.5 shrink-0 rounded-full bg-destructive" title="Needs attention" />
                                        )}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>
                )}
            </form>
        </EditorProvider>
    );
}

