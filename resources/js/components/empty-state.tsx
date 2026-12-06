import type { ReactNode } from 'react';
import { HairlineFigure } from '@/components/hairline-figure';

/** "Nothing here yet" panel: a Hairline figure, a title, the explanation, and an optional call to action. */
export function EmptyState({
    figure,
    title,
    actions,
    children,
}: {
    figure?: string;
    title?: string;
    actions?: ReactNode;
    children?: ReactNode;
}) {
    return (
        <div className="flex flex-col items-center px-6 py-10 text-center">
            {figure && <HairlineFigure name={figure} className="w-56" />}
            {title && <p className="text-sm font-semibold">{title}</p>}
            <div className="max-w-sm text-sm text-muted-foreground">{children}</div>
            {actions && <div className="mt-4 flex items-center gap-2">{actions}</div>}
        </div>
    );
}
