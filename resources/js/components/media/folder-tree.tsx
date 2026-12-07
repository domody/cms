import { Link } from '@inertiajs/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowRight01Icon, Folder01Icon } from '@hugeicons/core-free-icons';
import { cn } from '@/lib/utils';

export type FolderNode = { id: number; name: string; url: string; total_media: number; children: FolderNode[] };

const linkClass = (active: boolean) =>
    cn(
        'flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-muted',
        active && 'bg-muted font-medium',
    );

function Row({ node, currentId }: { node: FolderNode; currentId: number | null }) {
    return (
        <Link href={node.url} className={linkClass(currentId === node.id)} aria-current={currentId === node.id ? 'page' : undefined}>
            <HugeiconsIcon icon={Folder01Icon} className="size-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{node.name}</span>
            <span className="ml-auto text-xs text-muted-foreground">{node.total_media}</span>
        </Link>
    );
}

export function FolderTree({
    nodes,
    currentId,
    openIds,
}: {
    nodes: FolderNode[];
    currentId: number | null;
    openIds: number[];
}) {
    return (
        <ul className="space-y-0.5">
            {nodes.map((node) => (
                <li key={node.id}>
                    {node.children.length > 0 ? (
                        <details className="group" open={openIds.includes(node.id)}>
                            <summary className="flex cursor-pointer list-none items-center [&::-webkit-details-marker]:hidden">
                                <span className="flex size-6 shrink-0 items-center justify-center text-muted-foreground" aria-hidden="true">
                                    <HugeiconsIcon icon={ArrowRight01Icon} className="size-4 transition-transform group-open:rotate-90" />
                                </span>
                                <Row node={node} currentId={currentId} />
                            </summary>
                            <div className="ml-3 border-l pl-1">
                                <FolderTree nodes={node.children} currentId={currentId} openIds={openIds} />
                            </div>
                        </details>
                    ) : (
                        <div className="flex items-center">
                            <span className="size-6 shrink-0" aria-hidden="true" />
                            <Row node={node} currentId={currentId} />
                        </div>
                    )}
                </li>
            ))}
        </ul>
    );
}
