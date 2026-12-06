import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import { ArrowRight01Icon } from '@hugeicons/core-free-icons';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** One headline number (dashboards). Children are the small line under it. With `href` the whole tile is a link. */
export function StatTile({
    label,
    value,
    icon,
    href,
    children,
}: {
    label: string;
    value: ReactNode;
    icon?: IconSvgElement;
    href?: string;
    children?: ReactNode;
}) {
    const Tag = href ? 'a' : 'div';

    return (
        <Tag
            href={href}
            className={cn(
                'group flex flex-col gap-3 rounded-xl bg-background p-4 ring-1 ring-border',
                href && 'transition hover:bg-muted hover:ring-foreground/20',
            )}
        >
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                {icon && <HugeiconsIcon icon={icon} className="size-4 shrink-0" aria-hidden="true" />}
                <span className="truncate">{label}</span>
                {href && (
                    <HugeiconsIcon
                        icon={ArrowRight01Icon}
                        className="ms-auto size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                    />
                )}
            </div>
            <p className="text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
            {children && <div className="text-xs text-muted-foreground">{children}</div>}
        </Tag>
    );
}
