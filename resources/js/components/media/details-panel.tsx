import { Link, router, useForm } from '@inertiajs/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowReloadHorizontalIcon, Cancel01Icon, Delete02Icon } from '@hugeicons/core-free-icons';
import { useEffect, useRef } from 'react';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { FormSelect, type Option } from '@/components/form-select';
import { Button, buttonVariants } from '@/components/ui/button';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export type Selected = {
    id: number;
    original_name: string;
    alt: string;
    medium: string;
    dimensions: string | null;
    size: string;
    folder_id: string;
    usages: { url: string; label: string }[];
    closeUrl: string;
    urls: { update: string; replace: string; destroy: string };
};

const LIBRARY_ROOT = '';

export function DetailsPanel({
    item,
    folderOptions,
    extensions,
    canDelete,
}: {
    item: Selected;
    folderOptions: Option[];
    extensions: string[];
    canDelete: boolean;
}) {
    const edit = useForm({ alt: item.alt, folder_id: item.folder_id });
    const replace = useForm<{ file: File | null }>({ file: null });
    const picker = useRef<HTMLInputElement>(null);

    // Replace uploads as soon as a file is chosen, as the old auto-submit did.
    const file = replace.data.file;
    const { post, reset } = replace;
    useEffect(() => {
        if (file) {
            post(item.urls.replace, {
                forceFormData: true,
                onFinish: () => {
                    reset();
                    if (picker.current) {
                        picker.current.value = '';
                    }
                },
            });
        }
        // Only a newly chosen file should trigger an upload.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [file]);

    const count = item.usages.length;

    return (
        <aside
            aria-label="Image details"
            className="w-full shrink-0 overflow-hidden rounded-xl bg-background ring-1 ring-border lg:sticky lg:top-20 lg:w-80"
        >
            <div className="flex items-center justify-between border-b py-1.5 ps-4 pe-1.5">
                <h2 className="text-sm font-semibold">Details</h2>
                <Link
                    href={item.closeUrl}
                    aria-label="Close details"
                    className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
                >
                    <HugeiconsIcon icon={Cancel01Icon} aria-hidden="true" />
                </Link>
            </div>
            <img src={item.medium} alt={item.alt} className="aspect-video w-full bg-muted object-cover" />

            <div className="space-y-5 p-4">
                <div>
                    <p className="text-sm font-semibold break-all">{item.original_name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                        {item.dimensions && `${item.dimensions} · `}
                        {item.size}
                    </p>
                </div>

                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        edit.post(item.urls.update, { preserveScroll: true });
                    }}
                >
                    <FieldGroup>
                        <Field data-invalid={!!edit.errors.alt}>
                            <FieldLabel htmlFor="media_alt">Alt text</FieldLabel>
                            <Input
                                id="media_alt"
                                required
                                maxLength={255}
                                value={edit.data.alt}
                                onChange={(event) => edit.setData('alt', event.target.value)}
                                aria-invalid={!!edit.errors.alt}
                            />
                            {edit.errors.alt && <FieldError>{edit.errors.alt}</FieldError>}
                        </Field>
                        <Field data-invalid={!!edit.errors.folder_id}>
                            <FieldLabel htmlFor="media_folder">Folder</FieldLabel>
                            <FormSelect
                                id="media_folder"
                                value={edit.data.folder_id}
                                onChange={(value) => edit.setData('folder_id', value)}
                                options={[{ value: LIBRARY_ROOT, label: 'Library root' }, ...folderOptions]}
                                invalid={!!edit.errors.folder_id}
                            />
                            {edit.errors.folder_id && <FieldError>{edit.errors.folder_id}</FieldError>}
                        </Field>
                        <Button type="submit" className="w-full" disabled={edit.processing}>
                            Save changes
                        </Button>
                    </FieldGroup>
                </form>

                <div className="border-t pt-4">
                    <p className="text-sm font-medium">
                        {count === 0 ? 'Not used anywhere yet' : `Used in ${count} ${count === 1 ? 'place' : 'places'}`}
                    </p>
                    {count > 0 && (
                        <ul className="mt-2 space-y-1">
                            {item.usages.map((usage) => (
                                <li key={usage.url + usage.label}>
                                    <a
                                        href={usage.url}
                                        className="text-sm text-muted-foreground underline underline-offset-2 hover:text-foreground"
                                    >
                                        {usage.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="space-y-2 border-t pt-4">
                    <label className={cn(buttonVariants({ variant: 'outline' }), 'w-full cursor-pointer')}>
                        <HugeiconsIcon icon={ArrowReloadHorizontalIcon} data-icon="inline-start" aria-hidden="true" />
                        Replace file
                        <input
                            ref={picker}
                            type="file"
                            accept={extensions.map((ext) => `.${ext}`).join(',')}
                            className="sr-only"
                            onChange={(event) => replace.setData('file', event.target.files?.[0] ?? null)}
                        />
                    </label>
                    {replace.errors.file && <p className="text-xs font-medium text-destructive">{replace.errors.file}</p>}
                    <p className="text-xs text-muted-foreground">Every page using this image will show the new file.</p>

                    {canDelete && (
                        <ConfirmDialog
                            trigger={
                                <Button type="button" variant="ghost" className="-ms-2 text-destructive">
                                    <HugeiconsIcon icon={Delete02Icon} data-icon="inline-start" aria-hidden="true" />
                                    Delete image
                                </Button>
                            }
                            title={count === 0 ? 'Delete this image?' : `Delete this image used in ${count} ${count === 1 ? 'place' : 'places'}?`}
                            description={count === 0 ? undefined : 'Those fields will show no image.'}
                            confirmLabel="Delete"
                            onConfirm={() => router.delete(item.urls.destroy, { data: { force: 1 }, preserveScroll: true })}
                        />
                    )}
                </div>
            </div>
        </aside>
    );
}
