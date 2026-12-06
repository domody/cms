import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type PaginationData = {
    from: number | null;
    to: number | null;
    total: number;
    links: { label: string; url: string | null; active: boolean }[];
};

/**
 * Plain <a> links on purpose: they keep the filter query string, and a normal
 * page load is fine for a read-only list. Switch to <Link> if that changes.
 */
export function PaginationLinks({ pagination }: { pagination: PaginationData }) {
    if (pagination.links.length === 0) {
        return null;
    }

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 py-4 text-sm text-muted-foreground">
            <p>
                Showing {pagination.from} to {pagination.to} of {pagination.total} results
            </p>
            <nav aria-label="Pagination" className="flex flex-wrap items-center gap-1">
                {pagination.links.map((link) =>
                    link.url ? (
                        <a
                            key={link.label}
                            href={link.url}
                            aria-current={link.active ? 'page' : undefined}
                            className={buttonVariants({ variant: link.active ? 'default' : 'ghost', size: 'sm' })}
                        >
                            {link.label}
                        </a>
                    ) : (
                        <span
                            key={link.label}
                            className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'pointer-events-none opacity-50')}
                        >
                            {link.label}
                        </span>
                    ),
                )}
            </nav>
        </div>
    );
}
