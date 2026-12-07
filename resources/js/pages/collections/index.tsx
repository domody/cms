import { Head } from '@inertiajs/react';
import { Folder01Icon } from '@hugeicons/core-free-icons';
import { EmptyState } from '@/components/empty-state';
import { LinkTile } from '@/components/link-tile';

type Collection = { key: string; label: string; url: string; entries: number };

export default function Index({ collections }: { collections: Collection[] }) {
    return (
        <>
            <Head title="Collections" />
            {collections.length === 0 ? (
                <EmptyState figure="cabinet" title="No collections yet">
                    Collections appear once your frontend declares them.
                </EmptyState>
            ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {collections.map((collection) => (
                        <LinkTile key={collection.key} href={collection.url} icon={Folder01Icon} title={collection.label}>
                            {collection.entries === 0 ? 'No entries' : `${collection.entries} ${collection.entries === 1 ? 'entry' : 'entries'}`}
                        </LinkTile>
                    ))}
                </div>
            )}
        </>
    );
}

