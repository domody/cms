import { Head, useForm } from '@inertiajs/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Clock01Icon, ViewIcon, ViewOffIcon } from '@hugeicons/core-free-icons';
import { useEffect, useState } from 'react';
import { EditorProvider } from '@/components/editor/editor-context';
import { FieldList } from '@/components/editor/fields';
import type { EditorProps, Field as SchemaField, Values } from '@/components/editor/types';
import { EmptyState } from '@/components/empty-state';
import { Callout } from '@/components/callout';
import { FormSelect, type Option } from '@/components/form-select';
import { PageActions } from '@/components/page-actions';
import { SortableList } from '@/components/sortable-list';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useUnsavedGuard } from '@/hooks/use-unsaved-guard';
import { cn } from '@/lib/utils';

type Block = { id: number; block_key: string; label: string; is_visible: boolean; content: Values; fields: SchemaField[] };

type Props = {
    page: { id: number; title: string; status: string };
    blocks: Block[];
    statusOptions: Option[];
    editor: EditorProps;
    urls: { update: string; history: string; preview: string };
};

/** Only what the server needs back: the editable part of each block (label and schema stay in props). */
const stateOf = (page: Props['page'], blocks: Block[]) => ({
    title: page.title,
    status: page.status,
    blocks: blocks.map(({ id, is_visible, content }) => ({ id, is_visible, content })),
});

export default function Edit({ page, blocks, statusOptions, editor, urls }: Props) {
    const form = useForm(stateOf(page, blocks));
    const [selectedId, setSelectedId] = useState<number | null>(blocks[0]?.id ?? null);
    const [saved, setSaved] = useState(0);
    const meta = new Map(blocks.map((block) => [block.id, block]));

    // Saved: show what the server stored (trimmed values, empty repeater rows dropped).
    useEffect(() => {
        if (saved > 0) {
            form.setData(stateOf(page, blocks));
            form.setDefaults();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [saved]);

    useUnsavedGuard(form.isDirty);

    const blockHasErrors = (index: number) => Object.keys(form.errors).some((key) => key.startsWith(`blocks.${index}.`));

    const toggle = (id: number) =>
        form.setData(
            'blocks',
            form.data.blocks.map((block) => (block.id === id ? { ...block, is_visible: !block.is_visible } : block)),
        );

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        form.post(urls.update, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => setSaved((count) => count + 1),
            // Jump to the first block with a problem.
            onError: (errors) => {
                const index = form.data.blocks.findIndex((_, i) => Object.keys(errors).some((key) => key.startsWith(`blocks.${i}.`)));

                if (index >= 0) {
                    setSelectedId(form.data.blocks[index].id);
                }
            },
        });
    };

    const selectedIndex = form.data.blocks.findIndex((block) => block.id === selectedId);
    const selected = selectedIndex >= 0 ? form.data.blocks[selectedIndex] : null;
    const selectedMeta = selected ? meta.get(selected.id) : undefined;

    return (
        <EditorProvider editor={editor} errors={form.errors as Record<string, string>}>
            <Head title={`Edit ${page.title}`} />
            <PageActions>
                <a href={urls.history} className={buttonVariants({ variant: 'ghost' })}>
                    <HugeiconsIcon icon={Clock01Icon} data-icon="inline-start" aria-hidden="true" />
                    History
                </a>
                <a href={urls.preview} className={buttonVariants({ variant: 'ghost' })}>
                    <HugeiconsIcon icon={ViewIcon} data-icon="inline-start" aria-hidden="true" />
                    Preview
                </a>
                <Button type="submit" form="page-editor-form" disabled={form.processing}>
                    Save changes
                </Button>
            </PageActions>

            <form id="page-editor-form" onSubmit={submit} className="space-y-6">
                <Card>
                    <CardContent>
                        <div className="grid gap-x-4 gap-y-5 sm:grid-cols-3">
                            <Field className="sm:col-span-2" data-invalid={!!form.errors.title}>
                                <FieldLabel htmlFor="page_title">Title</FieldLabel>
                                <Input
                                    id="page_title"
                                    value={form.data.title}
                                    className="text-base font-medium"
                                    onChange={(event) => form.setData('title', event.target.value)}
                                    aria-invalid={!!form.errors.title}
                                />
                                {form.errors.title && <FieldError>{form.errors.title}</FieldError>}
                            </Field>
                            <Field data-invalid={!!form.errors.status}>
                                <FieldLabel htmlFor="page_status">Status</FieldLabel>
                                <FormSelect
                                    id="page_status"
                                    value={form.data.status}
                                    onChange={(value) => form.setData('status', value)}
                                    options={statusOptions}
                                    invalid={!!form.errors.status}
                                />
                                {form.errors.status && <FieldError>{form.errors.status}</FieldError>}
                            </Field>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid items-start gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
                    <Card className="gap-0 p-0 lg:sticky lg:top-20">
                        <CardHeader className="border-b py-3">
                            <CardTitle>Blocks</CardTitle>
                            <CardAction>
                                <Badge variant="secondary">{form.data.blocks.length}</Badge>
                            </CardAction>
                        </CardHeader>
                        {form.data.blocks.length === 0 ? (
                            <EmptyState figure="exploded" title="No blocks yet">
                                Blocks appear once your frontend declares them for this page.
                            </EmptyState>
                        ) : (
                            <SortableList
                                items={form.data.blocks}
                                onReorder={(next) => form.setData('blocks', next)}
                                className="p-1.5"
                                rowClassName={undefined}
                            >
                                {(block, handle) => {
                                    const index = form.data.blocks.findIndex((other) => other.id === block.id);
                                    const isSelected = block.id === selectedId;
                                    const blockMeta = meta.get(block.id);

                                    return (
                                        <div className={cn('group flex items-center gap-1 rounded-lg ps-2', isSelected ? 'bg-muted' : 'hover:bg-muted/60')}>
                                            <span className="w-4 shrink-0 text-xs text-muted-foreground tabular-nums">{index + 1}</span>
                                            <button
                                                type="button"
                                                onClick={() => setSelectedId(block.id)}
                                                aria-current={isSelected ? 'true' : undefined}
                                                className="flex min-w-0 flex-1 items-center gap-2 py-2 text-start"
                                            >
                                                <span
                                                    className={cn(
                                                        'truncate text-sm',
                                                        isSelected ? 'font-semibold' : 'font-medium',
                                                        !block.is_visible && 'text-muted-foreground line-through decoration-muted-foreground/50',
                                                    )}
                                                >
                                                    {blockMeta?.label ?? blockMeta?.block_key}
                                                </span>
                                                {blockHasErrors(index) && <Badge variant="destructive">Fix</Badge>}
                                            </button>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon-sm"
                                                aria-label={block.is_visible ? 'Hide block' : 'Show block'}
                                                className={cn('text-muted-foreground', block.is_visible && 'focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100')}
                                                onClick={() => toggle(block.id)}
                                            >
                                                <HugeiconsIcon icon={block.is_visible ? ViewIcon : ViewOffIcon} aria-hidden="true" />
                                            </Button>
                                            {handle}
                                        </div>
                                    );
                                }}
                            </SortableList>
                        )}
                    </Card>

                    {selected && selectedMeta && (
                        <Card key={selected.id}>
                            <CardHeader>
                                <CardTitle>{selectedMeta.label}</CardTitle>
                                {!selected.is_visible && <CardDescription>Hidden: the frontend doesn't receive this block.</CardDescription>}
                                <CardAction>
                                    <Button type="button" variant="ghost" onClick={() => toggle(selected.id)}>
                                        <HugeiconsIcon icon={selected.is_visible ? ViewOffIcon : ViewIcon} data-icon="inline-start" aria-hidden="true" />
                                        {selected.is_visible ? 'Hide' : 'Show'}
                                    </Button>
                                </CardAction>
                            </CardHeader>
                            <CardContent>
                                {selectedMeta.fields.length === 0 && <Callout>This block has no editable fields.</Callout>}
                                <FieldList
                                    fields={selectedMeta.fields}
                                    path={`blocks.${selectedIndex}.content`}
                                    values={selected.content}
                                    onChange={(content) =>
                                        form.setData(
                                            'blocks',
                                            form.data.blocks.map((block) => (block.id === selected.id ? { ...block, content } : block)),
                                        )
                                    }
                                />
                            </CardContent>
                        </Card>
                    )}
                </div>
            </form>
        </EditorProvider>
    );
}

