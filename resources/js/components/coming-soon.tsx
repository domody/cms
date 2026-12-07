import type { ReactNode } from 'react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

/**
 * Wraps a disabled control with a "Coming soon" tooltip. A disabled button gets no
 * pointer events, so the focusable span around it is what the tooltip hangs off.
 */
export function ComingSoon({ children }: { children: ReactNode }) {
    return (
        <Tooltip>
            <TooltipTrigger render={<span tabIndex={0} className="inline-flex cursor-not-allowed" />}>{children}</TooltipTrigger>
            <TooltipContent>Coming soon</TooltipContent>
        </Tooltip>
    );
}
