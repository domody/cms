import { HugeiconsIcon } from '@hugeicons/react';
import {
    Add01Icon,
    ArrowDown01Icon,
    ArrowLeft01Icon,
    ArrowRight01Icon,
    ArrowUp01Icon,
    Delete02Icon,
} from '@hugeicons/core-free-icons';
import { useEffect, useState, type ReactNode } from 'react';
import { EmptyState } from '@/components/empty-state';
import { useEditor } from '@/components/editor/editor-context';
import { MediaPicker } from '@/components/editor/media-picker';
import { blankRow, type Field as SchemaField, type Json, type Values } from '@/components/editor/types';
import { FormSelect } from '@/components/form-select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

const anchor = (path: string) => `field-${path.replaceAll('.', '-')}`;

/** Wraps one control with its label and the first error found under any of `errorKeys`. */
function Labelled({
    field,
    path,
    errorKeys,
    hideLabel,
    children,
}: {
    field: SchemaField;
    path: string;
    errorKeys?: string[];
    hideLabel?: boolean;
    children: ReactNode;
}) {
    const { errors } = useEditor();
    const error = (errorKeys ?? [path]).map((key) => errors[key]).find(Boolean);

    return (
        <Field data-invalid={!!error}>
            <FieldLabel htmlFor={anchor(path) + '-input'} className={cn(hideLabel && 'sr-only')}>
                {field.label}
                {field.required && (
                    <span className="text-destructive" aria-hidden="true">
                        *
                    </span>
                )}
            </FieldLabel>
            {children}
            {error && <FieldError>{error}</FieldError>}
        </Field>
    );
}

/** One schema field bound to `value`. `bare` hides the label visually (a repeater row with a single field already says what it is). */
export function BlockField({
    field,
    path,
    value,
    onChange,
    bare = false,
    className,
}: {
    field: SchemaField;
    path: string;
    value: Json | undefined;
    onChange: (value: Json) => void;
    bare?: boolean;
    className?: string;
}) {
    const { editor, errors } = useEditor();
    const id = anchor(path) + '-input';
    const invalid = !!errors[path];
    const text = (value as string | null) ?? '';
    let control: ReactNode;

    switch (field.type) {
        case 'image':
            return (
                <div id={anchor(path)} className={cn('scroll-mt-20', className)}>
                    <Labelled field={field} path={path} hideLabel={bare}>
                        <MediaPicker value={(value as number | null) ?? null} onChange={onChange} tile={bare} />
                    </Labelled>
                </div>
            );

        case 'repeater':
            return (
                <div id={anchor(path)} className={cn('scroll-mt-20', className)}>
                    <Repeater field={field} path={path} rows={Array.isArray(value) ? (value as Values[]) : []} onChange={onChange} />
                </div>
            );

        case 'collection': {
            if (field.collection) {
                const target = editor.collections.find((collection) => collection.key === field.collection);

                return (
                    <div id={anchor(path)} className={cn('scroll-mt-20', className)}>
                        <Field>
                            <FieldLabel>{field.label}</FieldLabel>
                            <p className="text-sm text-muted-foreground">
                                Always shows the published entries of{' '}
                                <a href={target?.url ?? '#'} className="font-medium text-foreground underline underline-offset-2">
                                    {target?.label ?? field.collection}
                                </a>
                                {field.limit ? ` (first ${field.limit})` : ''}.
                            </p>
                        </Field>
                    </div>
                );
            }

            control = (
                <>
                    <FormSelect
                        id={id}
                        value={text}
                        onChange={onChange}
                        invalid={invalid}
                        options={[{ value: '', label: '—' }, ...editor.collections.map((c) => ({ value: c.key, label: c.label }))]}
                    />
                    <FieldDescription>
                        Shows this collection's published entries{field.limit ? ` (first ${field.limit})` : ''}.{' '}
                        <a href={editor.collectionsUrl} className="underline underline-offset-2">
                            Manage collections
                        </a>
                    </FieldDescription>
                </>
            );
            break;
        }

        case 'boolean':
            return (
                <div id={anchor(path)} className={cn('scroll-mt-20 sm:self-end', className)}>
                    <Field data-invalid={!!errors[path]}>
                        <label className="flex h-9 cursor-pointer items-center gap-2.5 rounded-lg bg-input px-3 text-sm font-medium">
                            <Checkbox checked={value === true} onCheckedChange={(on) => onChange(on)} />
                            {field.label}
                        </label>
                        {errors[path] && <FieldError>{errors[path]}</FieldError>}
                    </Field>
                </div>
            );

        case 'link': {
            const link = (value as { label: string | null; url: string | null } | null) ?? { label: null, url: null };

            return (
                <div id={anchor(path)} className={cn('scroll-mt-20', className)}>
                    <Labelled field={field} path={path} errorKeys={[path, `${path}.label`, `${path}.url`]} hideLabel={bare}>
                        <div className="grid gap-2 sm:grid-cols-2">
                            <Input
                                id={id}
                                placeholder="Button text"
                                aria-label={`${field.label} text`}
                                value={link.label ?? ''}
                                onChange={(event) => onChange({ ...link, label: event.target.value })}
                                aria-invalid={!!errors[`${path}.label`]}
                            />
                            <Input
                                placeholder="https://... or /page"
                                aria-label={`${field.label} URL`}
                                value={link.url ?? ''}
                                onChange={(event) => onChange({ ...link, url: event.target.value })}
                                aria-invalid={!!errors[`${path}.url`]}
                            />
                        </div>
                    </Labelled>
                </div>
            );
        }

        case 'textarea':
        case 'richtext':
            control = (
                <Textarea
                    id={id}
                    rows={field.type === 'richtext' ? 6 : 3}
                    value={text}
                    onChange={(event) => onChange(event.target.value)}
                    aria-invalid={invalid}
                    className={field.type === 'richtext' ? 'field-sizing-content max-h-[32rem] min-h-32' : 'field-sizing-content max-h-96 min-h-20'}
                />
            );
            break;

        case 'select':
            control = (
                <FormSelect
                    id={id}
                    value={text}
                    onChange={onChange}
                    invalid={invalid}
                    options={[{ value: '', label: '—' }, ...field.options.map((option) => ({ value: option, label: option }))]}
                />
            );
            break;

        default:
            control = <Input id={id} value={text} onChange={(event) => onChange(event.target.value)} aria-invalid={invalid} />;
    }

    return (
        <div id={anchor(path)} className={cn('scroll-mt-20', className)}>
            <Labelled field={field} path={path} hideLabel={bare}>
                {control}
            </Labelled>
        </div>
    );
}

/**
 * Lays out schema fields in order. Consecutive short fields (text, select,
 * boolean) pair up in two columns; an odd one out takes the full row so no gaps open up.
 */
export function FieldList({
    fields,
    path,
    values,
    onChange,
}: {
    fields: SchemaField[];
    path: string;
    values: Values;
    onChange: (values: Values) => void;
}) {
    const spans: ('full' | 'half')[] = [];
    let run: number[] = [];
    const closeRun = () => {
        run.forEach((index, n) => {
            spans[index] = run.length % 2 === 1 && n === run.length - 1 ? 'full' : 'half';
        });
        run = [];
    };

    fields.forEach((field, index) => {
        if (['text', 'select', 'boolean'].includes(field.type)) {
            run.push(index);
        } else {
            closeRun();
            spans[index] = 'full';
        }
    });
    closeRun();

    return (
        <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
            {fields.map((field, index) => (
                <BlockField
                    key={field.name}
                    field={field}
                    path={`${path}.${field.name}`}
                    value={values[field.name]}
                    onChange={(value) => onChange({ ...values, [field.name]: value })}
                    className={spans[index] === 'full' ? 'sm:col-span-2' : ''}
                />
            ))}
        </div>
    );
}

function RowActions({
    index,
    last,
    sideways,
    move,
    remove,
}: {
    index: number;
    last: boolean;
    sideways: boolean;
    move: (from: number, to: number) => void;
    remove: () => void;
}) {
    const back = sideways ? ArrowLeft01Icon : ArrowUp01Icon;
    const forward = sideways ? ArrowRight01Icon : ArrowDown01Icon;

    return (
        <>
            {index > 0 ? (
                <Button type="button" variant="ghost" size="icon-sm" aria-label={sideways ? 'Move left' : 'Move up'} onClick={() => move(index - 1, index)}>
                    <HugeiconsIcon icon={back} aria-hidden="true" />
                </Button>
            ) : (
                !sideways && <span className="size-8" aria-hidden="true" />
            )}
            {!last ? (
                <Button type="button" variant="ghost" size="icon-sm" aria-label={sideways ? 'Move right' : 'Move down'} onClick={() => move(index, index + 1)}>
                    <HugeiconsIcon icon={forward} aria-hidden="true" />
                </Button>
            ) : (
                !sideways && <span className="size-8" aria-hidden="true" />
            )}
            <Button type="button" variant="ghost" size="icon-sm" aria-label="Remove item" className="text-destructive" onClick={remove}>
                <HugeiconsIcon icon={Delete02Icon} aria-hidden="true" />
            </Button>
        </>
    );
}

/** A multi-field repeater row: one-line summary that opens on its own while empty or holding an error. */
function CollapsibleRow({
    index,
    summary,
    hasError,
    actions,
    children,
}: {
    index: number;
    summary: string | null;
    hasError: boolean;
    actions: ReactNode;
    children: ReactNode;
}) {
    // Decided once, when the row appears: typing the first text must not collapse it.
    const [isOpen, setIsOpen] = useState(hasError || summary === null);

    useEffect(() => {
        if (hasError) {
            setIsOpen(true);
        }
    }, [hasError]);

    return (
        <li className="group">
            <div className="flex items-center gap-2 py-1 ps-3 pe-1.5">
                <span className="w-4 shrink-0 text-xs text-muted-foreground tabular-nums">{index + 1}</span>
                <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex min-w-0 flex-1 items-center gap-2 rounded py-1.5 text-start text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                    <HugeiconsIcon
                        icon={ArrowRight01Icon}
                        className={cn('size-4 shrink-0 text-muted-foreground transition-transform', isOpen && 'rotate-90')}
                        aria-hidden="true"
                    />
                    <span className={cn('truncate', summary !== null ? 'font-medium' : 'text-muted-foreground')}>{summary ?? 'New item'}</span>
                    {hasError && <Badge variant="destructive">Needs attention</Badge>}
                </button>
                <div className="flex shrink-0 items-center text-muted-foreground transition-opacity focus-within:opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                    {actions}
                </div>
            </div>
            {isOpen && <div className="ps-9 pe-4 pb-5">{children}</div>}
        </li>
    );
}

/**
 * Repeater field: an ordered list of rows. Three layouts:
 * - grid: rows holding just an image (photo strips) are thumbnail tiles;
 * - list: rows holding one other field are edited inline;
 * - rows: rows with several fields collapse to a one-line summary (their first filled text).
 * A row opens on its own when it is still empty or holds a validation error, so nothing that needs fixing hides.
 */
function Repeater({
    field,
    path,
    rows,
    onChange,
}: {
    field: SchemaField;
    path: string;
    rows: Values[];
    onChange: (rows: Values[]) => void;
}) {
    const { errors } = useEditor();
    const single = field.fields.length === 1;
    const layout = !single ? 'rows' : field.fields[0].type === 'image' ? 'grid' : 'list';

    const setRow = (index: number, row: Values) => onChange(rows.map((existing, n) => (n === index ? row : existing)));
    const move = (from: number, to: number) => {
        const next = [...rows];
        [next[from], next[to]] = [next[to], next[from]];
        onChange(next);
    };
    const remove = (index: number) => onChange(rows.filter((_, n) => n !== index));

    const summary = (row: Values): string | null => {
        for (const sub of field.fields) {
            const raw = row[sub.name];
            const text = raw !== null && typeof raw === 'object' ? (raw as { label?: string | null }).label : raw;

            if (typeof text === 'string' && text.trim() !== '') {
                return text;
            }
        }

        return null;
    };

    const rowHasError = (index: number) => Object.keys(errors).some((key) => key.startsWith(`${path}.${index}.`));

    return (
        <div className="space-y-3">
            <div className="flex items-center gap-2">
                <span className="text-sm font-medium">
                    {field.label}
                    {field.required && (
                        <span className="ms-1 text-destructive" aria-hidden="true">
                            *
                        </span>
                    )}
                </span>
                <Badge variant="secondary">{rows.length}</Badge>
                <Button type="button" variant="ghost" className="ms-auto" onClick={() => onChange([...rows, blankRow(field)])}>
                    <HugeiconsIcon icon={Add01Icon} data-icon="inline-start" aria-hidden="true" />
                    Add item
                </Button>
            </div>

            {rows.length === 0 ? (
                <div className="rounded-lg border border-dashed">
                    <EmptyState figure="basket" title="No items yet">
                        Add your first item to get started.
                    </EmptyState>
                </div>
            ) : (
                <ol
                    className={cn(
                        layout === 'grid' && 'grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4',
                        layout === 'list' && 'space-y-2',
                        layout === 'rows' && 'divide-y overflow-hidden rounded-lg ring-1 ring-border',
                    )}
                >
                    {rows.map((row, i) => {
                        const sub = field.fields[0];
                        const subPath = `${path}.${i}.${sub.name}`;
                        const last = i === rows.length - 1;

                        if (layout === 'grid') {
                            return (
                                <li key={i} className="group relative">
                                    <BlockField field={sub} path={subPath} value={row[sub.name]} onChange={(value) => setRow(i, { ...row, [sub.name]: value })} bare />
                                    <div className="absolute end-1.5 top-1.5 flex rounded-lg bg-background/95 shadow-sm ring-1 ring-border transition-opacity focus-within:opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                                        <RowActions index={i} last={last} sideways move={move} remove={() => remove(i)} />
                                    </div>
                                </li>
                            );
                        }

                        if (layout === 'list') {
                            return (
                                <li key={i} className="group flex items-start gap-2">
                                    <span className="w-4 shrink-0 pt-2.5 text-xs text-muted-foreground tabular-nums">{i + 1}</span>
                                    <BlockField
                                        field={sub}
                                        path={subPath}
                                        value={row[sub.name]}
                                        onChange={(value) => setRow(i, { ...row, [sub.name]: value })}
                                        bare
                                        className="min-w-0 flex-1"
                                    />
                                    <div className="flex shrink-0 items-center pt-0.5 text-muted-foreground transition-opacity focus-within:opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                                        <RowActions index={i} last={last} sideways={false} move={move} remove={() => remove(i)} />
                                    </div>
                                </li>
                            );
                        }

                        return (
                            <CollapsibleRow
                                key={i}
                                index={i}
                                summary={summary(row)}
                                hasError={rowHasError(i)}
                                actions={<RowActions index={i} last={last} sideways={false} move={move} remove={() => remove(i)} />}
                            >
                                <FieldList fields={field.fields} path={`${path}.${i}`} values={row} onChange={(values) => setRow(i, values)} />
                            </CollapsibleRow>
                        );
                    })}
                </ol>
            )}

            {errors[path] && <span className="block text-xs font-medium text-destructive">{errors[path]}</span>}
        </div>
    );
}
