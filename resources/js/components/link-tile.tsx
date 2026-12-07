import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import { ArrowRight01Icon } from '@hugeicons/core-free-icons';
import type { ReactNode } from 'react';

/** A tile that opens something (a collection, a site). Children are the one-line detail under the title. */
export function LinkTile({
    href,
    icon,
    title,
    children,
}: {
    href: string;
    icon: IconSvgElement;
    title: string;
    children?: ReactNode;
}) {
    return (
        <a
            href={href}
            className="group flex items-center gap-3 rounded-xl p-4 ring-1 ring-border transition hover:bg-muted hover:ring-foreground/20"
        >
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground group-hover:bg-background">
                <HugeiconsIcon icon={icon} className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{title}</span>
                <span className="block text-xs text-muted-foreground">{children}</span>
            </span>
            <HugeiconsIcon
                icon={ArrowRight01Icon}
                className="ms-auto size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
            />
        </a>
    );
}
