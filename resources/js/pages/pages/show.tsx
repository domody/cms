import { Head } from '@inertiajs/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Edit02Icon } from '@hugeicons/core-free-icons';
import { BlockPreview, type Preview } from '@/components/block-preview';
import { Callout } from '@/components/callout';
import { EmptyState } from '@/components/empty-state';
import { PageActions } from '@/components/page-actions';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type Props = {
    pageTitle: string;
    editUrl: string;
    unpublishedNotice: string | null;
    blocks: {
        id: number;
        label: string;
        key: string;
        version: number;
        visible: boolean;
        has_definition: boolean;
        fields: { label: string; preview: Preview }[];
    }[];
    apiPayload: string;
};

export default function Show({ pageTitle, editUrl, unpublishedNotice, blocks, apiPayload }: Props) {
    return (
        <>
            <Head title={pageTitle} />
            <PageActions>
                <a href={editUrl} className={buttonVariants()}>
                    <HugeiconsIcon icon={Edit02Icon} data-icon="inline-start" aria-hidden="true" />
                    Edit
                </a>
            </PageActions>

            <div className="max-w-4xl space-y-4">
                {unpublishedNotice && <Callout>{unpublishedNotice}</Callout>}

                {blocks.length === 0 && (
                    <EmptyState figure="exploded" title="No blocks yet">
                        Blocks appear once your frontend declares them for this page.
                    </EmptyState>
                )}

                {blocks.map((block, index) => (
                    <Card key={block.id} className={cn(!block.visible && 'opacity-60')}>
                        <CardHeader>
                            <CardTitle>
                                {index + 1}. {block.label}
                            </CardTitle>
                            <CardAction className="flex items-center gap-2">
                                {!block.visible && <Badge variant="secondary">Hidden</Badge>}
                                <code className="text-xs text-muted-foreground">
                                    {block.key} · v{block.version}
                                </code>
                            </CardAction>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {!block.has_definition && <Callout>No definition synced for this block type.</Callout>}
                            {block.fields.map((field) => (
                                <BlockPreview key={field.label} label={field.label} preview={field.preview} />
                            ))}
                        </CardContent>
                    </Card>
                ))}

                <details className="rounded-xl ring-1 ring-border">
                    <summary className="cursor-pointer px-5 py-3 text-sm font-medium">
                        API response <span className="font-normal text-muted-foreground">(what the frontend receives)</span>
                    </summary>
                    <pre className="overflow-x-auto border-t bg-muted px-5 py-4 text-xs">{apiPayload}</pre>
                </details>
            </div>
        </>
    );
}

