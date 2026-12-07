import { Head, Link, router } from '@inertiajs/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowRight01Icon, Folder01Icon, MoreVerticalIcon } from '@hugeicons/core-free-icons';
import { useEffect, useRef, useState } from 'react';
import { EmptyState } from '@/components/empty-state';
import { FormSelect, type Option } from '@/components/form-select';
import { DetailsPanel, type Selected } from '@/components/media/details-panel';
import { CreateFolderDialog, DeleteFolderDialog, RenameFolderDialog } from '@/components/media/folder-dialogs';
import { FolderTree, type FolderNode } from '@/components/media/folder-tree';
import { UploadDialog } from '@/components/media/upload-dialog';
import { PageActions } from '@/components/page-actions';
import { PaginationLinks, type PaginationData } from '@/components/pagination-links';
import { UsageMeter, type Usage } from '@/components/usage-meter';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type Item = {
    id: number;
    original_name: string;
    alt: string;
    thumb: string;
    dimensions: string | null;
    size: string;
    usage_count: number;
    url: string;
    selected: boolean;
};

type Props = {
    usage: Usage;
    media: Item[];
    pagination: PaginationData;
    selected: Selected | null;
    folder: { id: number; name: string; media_count: number } | null;
    trail: { id: number; name: string; url: string }[];
    folders: { id: number; name: string; url: string; media_count: number }[];
    folderTree: FolderNode[];
    openIds: number[];
    libraryCount: number;
    folderOptions: Option[];
    parentOptions: Option[];
    search: string;
    subfolders: boolean;
    maxMegabytes: number;
    maxDimension: number;
    extensions: string[];
    canDelete: boolean;
    errors: Record<string, string>;
    urls: {
        library: string;
        store: string;
        bulkMove: string;
        bulkDelete: string;
        folderStore: string;
        folderUpdate: string | null;
        folderDestroy: string | null;
    };
};

const LIBRARY_ROOT = '';

export default function Index(props: Props) {
    const { media, folder, urls, search, subfolders, selected, errors } = props;

    const [query, setQuery] = useState(search);
    const [includeSubfolders, setIncludeSubfolders] = useState(subfolders);
    const [checked, setChecked] = useState<number[]>([]);
    const [target, setTarget] = useState(LIBRARY_ROOT);
    const [dialog, setDialog] = useState<'rename' | 'delete' | null>(null);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

    // A new result set (search, page, folder) drops the selection, so "Delete selected"
    // can never act on images that are no longer on screen.
    useEffect(() => setChecked([]), [media]);

    // Live search: same query as the old GET form (folder, subfolders, q), details closed.
    const search_ = (nextQuery: string, nextSubfolders: boolean) => {
        clearTimeout(timer.current);
        timer.current = setTimeout(() => {
            router.get(
                urls.library,
                { ...(folder ? { folder: folder.id } : {}), ...(nextSubfolders ? { subfolders: 1 } : {}), q: nextQuery },
                { preserveState: true, preserveScroll: true, replace: true },
            );
        }, 300);
    };

    const toggle = (id: number, on: boolean) => setChecked((ids) => (on ? [...ids, id] : ids.filter((other) => other !== id)));

    const bulk = (url: string, extra: Record<string, unknown> = {}) =>
        router.post(url, { ids: checked, ...extra }, { preserveScroll: true, onSuccess: () => setChecked([]) });

    return (
        <>
            <Head title="Media" />
            <PageActions>
                <UsageMeter usage={props.usage} className="w-56" />
                <UploadDialog
                    url={urls.store}
                    folderId={folder?.id ?? null}
                    extensions={props.extensions}
                    maxMegabytes={props.maxMegabytes}
                    maxDimension={props.maxDimension}
                />
            </PageActions>

            <div className="flex flex-wrap items-start gap-6 pb-8">
                <nav aria-label="Folders" className="w-full shrink-0 space-y-1 md:w-60">
                    <div className="flex items-center justify-between pl-2">
                        <h2 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Folders</h2>
                        <CreateFolderDialog
                            key={folder?.id ?? 'root'}
                            url={urls.folderStore}
                            folderId={folder?.id ?? null}
                            parentOptions={props.parentOptions}
                        />
                    </div>
                    <Link
                        href={urls.library}
                        className={cn(
                            'flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-muted',
                            folder === null && search === '' && 'bg-muted font-medium',
                        )}
                    >
                        <HugeiconsIcon icon={Folder01Icon} className="size-4 shrink-0" aria-hidden="true" />
                        Library
                        <span className="ml-auto text-xs text-muted-foreground">{props.libraryCount}</span>
                    </Link>
                    <div className="ml-3 border-l pl-1">
                        <FolderTree nodes={props.folderTree} currentId={folder?.id ?? null} openIds={props.openIds} />
                    </div>
                </nav>

                <div className="min-w-0 flex-1 space-y-4">
                    <div className="flex flex-wrap items-center gap-1 text-sm">
                        {search === '' && (
                            <>
                                <nav aria-label="Folder path" className="flex flex-wrap items-center gap-1">
                                    {folder ? (
                                        <>
                                            <Link href={urls.library} className="rounded px-1 text-muted-foreground underline-offset-2 hover:underline">
                                                Library
                                            </Link>
                                            {props.trail.map((crumb, index) => (
                                                <span key={crumb.id} className="flex items-center gap-1">
                                                    <HugeiconsIcon icon={ArrowRight01Icon} className="size-3.5 text-muted-foreground" aria-hidden="true" />
                                                    {index === props.trail.length - 1 ? (
                                                        <span className="px-1 font-semibold" aria-current="page">
                                                            {crumb.name}{' '}
                                                            <span className="ml-1 text-xs font-normal text-muted-foreground">{folder.media_count}</span>
                                                        </span>
                                                    ) : (
                                                        <Link href={crumb.url} className="rounded px-1 text-muted-foreground underline-offset-2 hover:underline">
                                                            {crumb.name}
                                                        </Link>
                                                    )}
                                                </span>
                                            ))}
                                        </>
                                    ) : (
                                        <span className="px-1 font-semibold" aria-current="page">
                                            Library
                                        </span>
                                    )}
                                </nav>

                                {folder && urls.folderUpdate && urls.folderDestroy && (
                                    <>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger
                                                render={
                                                    <Button type="button" variant="ghost" size="icon-sm" aria-label="Folder actions">
                                                        <HugeiconsIcon icon={MoreVerticalIcon} aria-hidden="true" />
                                                    </Button>
                                                }
                                            />
                                            <DropdownMenuContent align="start" className="w-40">
                                                <DropdownMenuItem onClick={() => setDialog('rename')}>Rename folder</DropdownMenuItem>
                                                <DropdownMenuItem variant="destructive" onClick={() => setDialog('delete')}>
                                                    Delete folder
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                        <RenameFolderDialog
                                            key={folder.id}
                                            url={urls.folderUpdate}
                                            name={folder.name}
                                            open={dialog === 'rename'}
                                            onOpenChange={(open) => setDialog(open ? 'rename' : null)}
                                        />
                                        <DeleteFolderDialog
                                            url={urls.folderDestroy}
                                            name={folder.name}
                                            open={dialog === 'delete'}
                                            onOpenChange={(open) => setDialog(open ? 'delete' : null)}
                                        />
                                    </>
                                )}
                            </>
                        )}

                        <form
                            className="ms-auto flex items-center gap-3"
                            onSubmit={(event) => {
                                event.preventDefault();
                                search_(query, includeSubfolders);
                            }}
                        >
                            <label className="flex items-center gap-1.5 text-sm whitespace-nowrap">
                                <Checkbox
                                    checked={includeSubfolders}
                                    onCheckedChange={(on) => {
                                        setIncludeSubfolders(on);
                                        search_(query, on);
                                    }}
                                />
                                Include subfolders
                            </label>
                            <Input
                                type="search"
                                value={query}
                                maxLength={100}
                                placeholder="Search name or alt text"
                                className="h-8 w-64"
                                onChange={(event) => {
                                    setQuery(event.target.value);
                                    search_(event.target.value, includeSubfolders);
                                }}
                            />
                        </form>
                    </div>

                    {search === '' && props.folders.length > 0 && (
                        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                            {props.folders.map((child) => (
                                <Link
                                    key={child.id}
                                    href={child.url}
                                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm ring-1 ring-border hover:bg-muted"
                                >
                                    <HugeiconsIcon icon={Folder01Icon} className="size-4 shrink-0" aria-hidden="true" />
                                    <span className="truncate">{child.name}</span>
                                    <span className="ml-auto text-xs text-muted-foreground">{child.media_count}</span>
                                </Link>
                            ))}
                        </div>
                    )}

                    {checked.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2 rounded-xl bg-muted px-3 py-2 text-sm">
                            <span className="text-muted-foreground">{checked.length} selected</span>
                            <div className="w-56">
                                <FormSelect
                                    aria-label="Move to folder"
                                    value={target}
                                    onChange={setTarget}
                                    options={[{ value: LIBRARY_ROOT, label: 'Library root' }, ...props.folderOptions]}
                                />
                            </div>
                            <Button type="button" variant="outline" onClick={() => bulk(urls.bulkMove, { folder_id: target })}>
                                Move selected
                            </Button>
                            {props.canDelete && (
                                <ConfirmDialog
                                    trigger={
                                        <Button type="button" variant="destructive">
                                            Delete selected
                                        </Button>
                                    }
                                    title="Delete the selected images?"
                                    description="Images that are in use are kept."
                                    confirmLabel="Delete"
                                    onConfirm={() => bulk(urls.bulkDelete)}
                                />
                            )}
                            {errors.ids && <span className="text-xs font-medium text-destructive">Select at least one image.</span>}
                            <Button type="button" variant="ghost" className="ml-auto" onClick={() => setChecked([])}>
                                Clear
                            </Button>
                        </div>
                    )}

                    {media.length === 0 ? (
                        search !== '' ? (
                            <EmptyState figure="loupe" title="No images match">
                                Try a different search.
                            </EmptyState>
                        ) : props.folders.length > 0 ? (
                            <EmptyState figure="drawer" title="No images here yet">
                                Open a folder or upload one.
                            </EmptyState>
                        ) : (
                            <EmptyState figure="drawer" title="No images yet">
                                Upload your first image to start your library.
                            </EmptyState>
                        )
                    ) : (
                        <>
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {media.map((item) => (
                                    <div
                                        key={item.id}
                                        className={cn(
                                            'group overflow-hidden rounded-xl ring-1 transition',
                                            item.selected ? 'ring-2 ring-foreground' : 'ring-border hover:ring-foreground/30',
                                        )}
                                    >
                                        <div className="relative">
                                            <Link
                                                href={item.url}
                                                preserveScroll
                                                aria-label={`Open details for ${item.original_name}`}
                                                aria-current={item.selected ? 'true' : undefined}
                                            >
                                                <img
                                                    src={item.thumb}
                                                    alt={item.alt}
                                                    loading="lazy"
                                                    className="aspect-video w-full bg-muted object-cover"
                                                />
                                            </Link>
                                            <Checkbox
                                                className="absolute top-2 left-2 bg-background"
                                                aria-label={`Select ${item.original_name}`}
                                                checked={checked.includes(item.id)}
                                                onCheckedChange={(on) => toggle(item.id, on)}
                                            />
                                            <Badge className="absolute right-2 bottom-2 bg-background/90 text-foreground">
                                                {item.usage_count ? `Used in ${item.usage_count}` : 'Not used'}
                                            </Badge>
                                        </div>
                                        <div className="px-3 py-2">
                                            <p className="truncate text-sm font-medium" title={item.original_name}>
                                                {item.original_name}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {item.dimensions && `${item.dimensions} · `}
                                                {item.size}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <PaginationLinks pagination={props.pagination} />
                        </>
                    )}
                </div>

                {selected ? (
                    <DetailsPanel
                        key={selected.id}
                        item={selected}
                        folderOptions={props.folderOptions}
                        extensions={props.extensions}
                        canDelete={props.canDelete}
                    />
                ) : (
                    <div aria-label="Image details" className="w-full shrink-0 rounded-xl bg-muted lg:w-80">
                        <EmptyState figure="loupe" title="No image selected">
                            Pick an image to see its details.
                        </EmptyState>
                    </div>
                )}
            </div>
        </>
    );
}

