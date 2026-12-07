import { useHttp } from '@inertiajs/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Delete02Icon, Exchange01Icon, Image01Icon, Upload04Icon } from '@hugeicons/core-free-icons';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/empty-state';
import { useEditor } from '@/components/editor/editor-context';
import type { MediaItem } from '@/components/editor/types';
import { FormSelect } from '@/components/form-select';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

const PAGE_SIZE = 24;

type Listing = { items: MediaItem[]; has_more: boolean };

/** Picks (or uploads) one image from the site's library. `value` is the media id, or null. */
export function MediaPicker({
    value,
    onChange,
    tile = false,
}: {
    value: number | null;
    onChange: (id: number | null) => void;
    /** Thumbnail tile (image repeater rows) instead of a row. Tiles leave removing to the row. */
    tile?: boolean;
}) {
    const { editor, media, remember } = useEditor();
    const [open, setOpen] = useState(false);
    const selected = value === null ? null : (media[String(value)] ?? null);

    const choose = (item: MediaItem) => {
        remember(item);
        onChange(item.id);
        setOpen(false);
    };

    return (
        <>
            {tile && selected && (
                <div className="overflow-hidden rounded-lg bg-input">
                    <button
                        type="button"
                        onClick={() => setOpen(true)}
                        className="group/image relative block w-full"
                        aria-label={`Change image ${selected.original_name}`}
                    >
                        <img src={selected.thumb} alt={selected.alt} className="aspect-[4/3] w-full object-cover" />
                        <span className="absolute inset-0 grid place-items-center bg-black/40 text-sm font-medium text-white opacity-0 transition-opacity group-hover/image:opacity-100 group-focus-visible/image:opacity-100">
                            Change
                        </span>
                    </button>
                    <div className="px-2.5 py-2">
                        <p className="truncate text-xs font-medium">{selected.original_name}</p>
                        <p className="truncate text-xs text-muted-foreground">{selected.alt || 'No alt text'}</p>
                    </div>
                </div>
            )}
            {tile && !selected && (
                <button
                    type="button"
                    onClick={() => setOpen(true)}
                    className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-sm text-muted-foreground transition-colors hover:border-foreground/30 hover:bg-muted hover:text-foreground"
                >
                    <HugeiconsIcon icon={Image01Icon} className="size-6" aria-hidden="true" />
                    Choose image
                </button>
            )}
            {!tile && value !== null && (
                <div className="flex items-center gap-3 rounded-lg bg-input p-1.5 pe-2">
                    {selected && <img src={selected.thumb} alt={selected.alt} className="size-11 shrink-0 rounded-md object-cover" />}
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{selected?.original_name ?? `Image ${value}`}</p>
                        <p className="truncate text-xs text-muted-foreground">{selected?.alt || 'No alt text'}</p>
                    </div>
                    <Button type="button" variant="ghost" onClick={() => setOpen(true)}>
                        <HugeiconsIcon icon={Exchange01Icon} data-icon="inline-start" aria-hidden="true" />
                        Change
                    </Button>
                    <Button type="button" variant="ghost" size="icon-sm" aria-label="Remove image" className="text-destructive" onClick={() => onChange(null)}>
                        <HugeiconsIcon icon={Delete02Icon} aria-hidden="true" />
                    </Button>
                </div>
            )}
            {!tile && value === null && (
                <button
                    type="button"
                    onClick={() => setOpen(true)}
                    className="flex w-full items-center gap-3 rounded-lg border border-dashed p-1.5 text-start text-sm text-muted-foreground transition-colors hover:border-foreground/30 hover:bg-muted hover:text-foreground"
                >
                    <span className="grid size-11 shrink-0 place-items-center rounded-md bg-muted">
                        <HugeiconsIcon icon={Image01Icon} className="size-5" aria-hidden="true" />
                    </span>
                    Choose or upload an image
                </button>
            )}

            {open && <Library selectedId={value} onChoose={choose} onClose={() => setOpen(false)} pickerUrl={editor.pickerUrl} />}
        </>
    );
}

function Library({
    selectedId,
    onChoose,
    onClose,
    pickerUrl,
}: {
    selectedId: number | null;
    onChoose: (item: MediaItem) => void;
    onClose: () => void;
    pickerUrl: string;
}) {
    const { editor } = useEditor();
    const [folder, setFolder] = useState('');
    const [search, setSearch] = useState('');
    const [limit, setLimit] = useState(PAGE_SIZE);
    const [listing, setListing] = useState<Listing | null>(null);

    const upload = useHttp<{ file: File | null; alt: string; folder: string }, { item: MediaItem; duplicate: boolean }>({
        file: null,
        alt: '',
        folder: '',
    });

    useEffect(() => {
        const controller = new AbortController();
        const timer = setTimeout(async () => {
            const query = new URLSearchParams({ folder, search, limit: String(limit) });
            const response = await fetch(`${pickerUrl}?${query}`, {
                headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
                signal: controller.signal,
            }).catch(() => null);

            if (response?.ok) {
                setListing(await response.json());
            }
        }, 300);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [pickerUrl, folder, search, limit]);

    const submitUpload = () => {
        upload.transform((data) => ({ ...data, folder }));
        upload.post(editor.uploadUrl, {
            onSuccess: (response) => {
                if (response.duplicate) {
                    toast.info(`"${response.item.original_name}" is already in the library, so it was used.`);
                }

                toast.success('Image ready.');
                onChoose(response.item);
            },
        });
    };

    return (
        <Dialog open onOpenChange={(next) => !next && onClose()}>
            <DialogContent className="sm:max-w-3xl">
                <DialogHeader>
                    <DialogTitle>Choose an image</DialogTitle>
                </DialogHeader>

                <div className="grid gap-3 rounded-lg bg-muted p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                    <Field data-invalid={!!upload.errors.file}>
                        <FieldLabel htmlFor="picker_file">Upload new</FieldLabel>
                        <input
                            id="picker_file"
                            type="file"
                            accept={editor.extensions.map((ext) => `.${ext}`).join(',')}
                            onChange={(event) => upload.setData('file', event.target.files?.[0] ?? null)}
                            className="block w-full text-sm file:me-3 file:rounded-md file:border-0 file:bg-background file:px-3 file:py-1.5 file:text-sm file:font-medium file:ring-1 file:ring-border"
                        />
                        {upload.errors.file && <FieldError>{upload.errors.file}</FieldError>}
                    </Field>
                    <Field data-invalid={!!upload.errors.alt}>
                        <FieldLabel htmlFor="picker_alt">Alt text</FieldLabel>
                        <Input
                            id="picker_alt"
                            placeholder="Describe the image"
                            value={upload.data.alt}
                            className="bg-background"
                            onChange={(event) => upload.setData('alt', event.target.value)}
                            onKeyDown={(event) => {
                                if (event.key === 'Enter') {
                                    event.preventDefault();
                                    submitUpload();
                                }
                            }}
                            aria-invalid={!!upload.errors.alt}
                        />
                        {upload.errors.alt && <FieldError>{upload.errors.alt}</FieldError>}
                    </Field>
                    <Button type="button" onClick={submitUpload} disabled={upload.processing}>
                        <HugeiconsIcon icon={Upload04Icon} data-icon="inline-start" aria-hidden="true" />
                        Upload
                    </Button>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                    <h3 className="me-auto text-sm font-semibold">Library</h3>
                    <div className="w-52">
                        <FormSelect
                            aria-label="Folder"
                            value={folder}
                            onChange={(next) => {
                                setFolder(next);
                                setLimit(PAGE_SIZE);
                            }}
                            options={[{ value: '', label: 'All folders' }, { value: 'root', label: 'Library root' }, ...editor.folderOptions]}
                        />
                    </div>
                    <Input
                        type="search"
                        value={search}
                        placeholder="Search"
                        aria-label="Search images"
                        className="h-8 w-48"
                        onChange={(event) => {
                            setSearch(event.target.value);
                            setLimit(PAGE_SIZE);
                        }}
                    />
                </div>

                <div className="max-h-[55vh] overflow-y-auto">
                    {listing === null ? null : listing.items.length === 0 ? (
                        search !== '' || folder !== '' ? (
                            <EmptyState figure="loupe" title="No images match">
                                Try a different search or folder.
                            </EmptyState>
                        ) : (
                            <EmptyState figure="drawer" title="No images yet">
                                Upload your first image to start your library.
                            </EmptyState>
                        )
                    ) : (
                        <>
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                                {listing.items.map((item) => (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => onChoose(item)}
                                        className={cn(
                                            'overflow-hidden rounded-lg text-start ring-1 transition hover:ring-foreground/40',
                                            item.id === selectedId ? 'ring-2 ring-foreground' : 'ring-border',
                                        )}
                                    >
                                        <img src={item.thumb} alt={item.alt} loading="lazy" className="aspect-video w-full bg-muted object-cover" />
                                        <span className="block truncate px-2 py-1.5 text-xs text-muted-foreground">{item.original_name}</span>
                                    </button>
                                ))}
                            </div>
                            {listing.has_more && (
                                <div className="mt-4 text-center">
                                    <Button type="button" variant="outline" onClick={() => setLimit(limit + PAGE_SIZE)}>
                                        Load more
                                    </Button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
