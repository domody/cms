import { useForm } from '@inertiajs/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Upload04Icon } from '@hugeicons/core-free-icons';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

type Props = {
    url: string;
    folderId: number | null;
    extensions: string[];
    maxMegabytes: number;
    maxDimension: number;
};

export function UploadDialog({ url, folderId, extensions, maxMegabytes, maxDimension }: Props) {
    const [open, setOpen] = useState(false);
    const form = useForm<{ file: File | null; alt: string; folder_id: number | string }>({
        file: null,
        alt: '',
        folder_id: folderId ?? '',
    });

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        form.transform((data) => ({ ...data, folder_id: folderId ?? '' }));
        form.post(url, {
            forceFormData: true,
            onSuccess: () => {
                form.reset();
                setOpen(false);
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger
                render={
                    <Button type="button">
                        <HugeiconsIcon icon={Upload04Icon} data-icon="inline-start" aria-hidden="true" />
                        Upload
                    </Button>
                }
            />
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Upload image</DialogTitle>
                </DialogHeader>
                <form onSubmit={submit}>
                    <FieldGroup>
                        <Field data-invalid={!!form.errors.file}>
                            <div className="relative flex h-28 flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed text-sm text-muted-foreground transition-colors hover:border-foreground/30 hover:bg-muted">
                                <HugeiconsIcon icon={Upload04Icon} className="size-6" aria-hidden="true" />
                                <span>
                                    {form.data.file?.name ?? (
                                        <>
                                            Drag &amp; Drop or <span className="underline">Browse</span>
                                        </>
                                    )}
                                </span>
                                <input
                                    type="file"
                                    required
                                    accept={extensions.map((ext) => `.${ext}`).join(',')}
                                    aria-label="Image file"
                                    onChange={(event) => form.setData('file', event.target.files?.[0] ?? null)}
                                    className="absolute inset-0 size-full cursor-pointer opacity-0"
                                />
                            </div>
                            <FieldDescription>
                                {extensions.join(', ').toUpperCase()}, up to {maxMegabytes} MB and {maxDimension} px on a side.
                            </FieldDescription>
                            {form.errors.file && <FieldError>{form.errors.file}</FieldError>}
                        </Field>

                        <Field data-invalid={!!form.errors.alt}>
                            <FieldLabel htmlFor="upload_alt">Alt text</FieldLabel>
                            <Input
                                id="upload_alt"
                                required
                                maxLength={255}
                                placeholder="Describe the image"
                                value={form.data.alt}
                                onChange={(event) => form.setData('alt', event.target.value)}
                                aria-invalid={!!form.errors.alt}
                            />
                            {form.errors.alt && <FieldError>{form.errors.alt}</FieldError>}
                        </Field>

                        <div className="flex justify-end">
                            <Button type="submit" disabled={form.processing}>
                                Upload
                            </Button>
                        </div>
                    </FieldGroup>
                </form>
            </DialogContent>
        </Dialog>
    );
}
