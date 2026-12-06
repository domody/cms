import { router, useForm } from '@inertiajs/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { FolderAddIcon } from '@hugeicons/core-free-icons';
import { useState } from 'react';
import { FormSelect, type Option } from '@/components/form-select';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const TOP_LEVEL = '';

export function CreateFolderDialog({
    url,
    folderId,
    parentOptions,
}: {
    url: string;
    folderId: number | null;
    parentOptions: Option[];
}) {
    const [open, setOpen] = useState(false);
    const form = useForm({ name: '', parent_id: folderId === null ? TOP_LEVEL : String(folderId) });

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger
                render={
                    <Button type="button" variant="ghost" size="icon-sm" aria-label="New folder">
                        <HugeiconsIcon icon={FolderAddIcon} aria-hidden="true" />
                    </Button>
                }
            />
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>New folder</DialogTitle>
                </DialogHeader>
                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.post(url, {
                            onSuccess: () => {
                                form.reset('name');
                                setOpen(false);
                            },
                        });
                    }}
                >
                    <FieldGroup>
                        <Field data-invalid={!!form.errors.name}>
                            <FieldLabel htmlFor="new_folder_name">Name</FieldLabel>
                            <Input
                                id="new_folder_name"
                                required
                                maxLength={100}
                                placeholder="Folder name"
                                value={form.data.name}
                                onChange={(event) => form.setData('name', event.target.value)}
                                aria-invalid={!!form.errors.name}
                            />
                            {form.errors.name && <FieldError>{form.errors.name}</FieldError>}
                        </Field>
                        <Field data-invalid={!!form.errors.parent_id}>
                            <FieldLabel htmlFor="new_folder_parent">Create in</FieldLabel>
                            <FormSelect
                                id="new_folder_parent"
                                value={form.data.parent_id}
                                onChange={(value) => form.setData('parent_id', value)}
                                options={[{ value: TOP_LEVEL, label: 'Library (top level)' }, ...parentOptions]}
                                invalid={!!form.errors.parent_id}
                            />
                            {form.errors.parent_id && <FieldError>{form.errors.parent_id}</FieldError>}
                        </Field>
                        <div className="flex justify-end">
                            <Button type="submit" disabled={form.processing}>
                                Create
                            </Button>
                        </div>
                    </FieldGroup>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export function RenameFolderDialog({
    url,
    name,
    open,
    onOpenChange,
}: {
    url: string;
    name: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const form = useForm({ name });

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Rename folder</DialogTitle>
                </DialogHeader>
                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.post(url, { onSuccess: () => onOpenChange(false) });
                    }}
                >
                    <FieldGroup>
                        <Field data-invalid={!!form.errors.name}>
                            <FieldLabel htmlFor="rename_folder_name">Name</FieldLabel>
                            <Input
                                id="rename_folder_name"
                                required
                                maxLength={100}
                                value={form.data.name}
                                onChange={(event) => form.setData('name', event.target.value)}
                                aria-invalid={!!form.errors.name}
                            />
                            {form.errors.name && <FieldError>{form.errors.name}</FieldError>}
                        </Field>
                        <div className="flex justify-end">
                            <Button type="submit" disabled={form.processing}>
                                Rename
                            </Button>
                        </div>
                    </FieldGroup>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export function DeleteFolderDialog({
    url,
    name,
    open,
    onOpenChange,
}: {
    url: string;
    name: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Delete the folder “{name}”?</AlertDialogTitle>
                    <AlertDialogDescription>Its images and subfolders move up one level.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction variant="destructive" onClick={() => router.delete(url)}>
                        Delete
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
