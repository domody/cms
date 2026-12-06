import type { ComponentProps, MouseEvent } from 'react';
import { TableRow } from '@/components/ui/table';

/**
 * Whole-row link. Keep a real <a> in the name cell for keyboard and middle-click.
 * A full page load on purpose: switch to router.visit once the target page is ported.
 */
export function LinkRow({ href, ...props }: ComponentProps<typeof TableRow> & { href: string }) {
    const open = (event: MouseEvent) => {
        if (!(event.target as HTMLElement).closest('a, button')) {
            window.location.href = href;
        }
    };

    return <TableRow className="cursor-pointer" onClick={open} {...props} />;
}
