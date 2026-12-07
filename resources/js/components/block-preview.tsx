export type Preview =
    | { kind: 'empty' }
    | { kind: 'collection'; key: string; url: string }
    | { kind: 'link'; label: string | null; url: string }
    | { kind: 'image'; src: string; alt: string | null; name: string }
    | { kind: 'repeater' | 'text'; text: string };

/** Read-only rendering of one schema field (page preview); the server has already resolved the value. */
export function BlockPreview({ label, preview }: { label: string; preview: Preview }) {
    return (
        <div className="grid gap-1 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
            <div className="text-sm text-muted-foreground">{label}</div>
            <div className="min-w-0 text-sm">
                {preview.kind === 'empty' && <span className="text-muted-foreground">Empty</span>}
                {preview.kind === 'collection' && (
                    <>
                        Published entries of{' '}
                        <a href={preview.url} className="font-medium underline underline-offset-2">
                            {preview.key}
                        </a>
                    </>
                )}
                {preview.kind === 'link' && (
                    <>
                        <span className="font-medium">{preview.label}</span>
                        <span className="ms-2 font-mono text-xs text-muted-foreground">{preview.url}</span>
                    </>
                )}
                {preview.kind === 'image' && (
                    <>
                        <img src={preview.src} alt={preview.alt ?? ''} className="max-h-40 rounded-lg" />
                        <div className="mt-1 text-xs text-muted-foreground">{preview.name}</div>
                    </>
                )}
                {(preview.kind === 'repeater' || preview.kind === 'text') && (
                    <div className="whitespace-pre-line">{preview.text}</div>
                )}
            </div>
        </div>
    );
}
