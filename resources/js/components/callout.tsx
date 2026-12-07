import type { ReactNode } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';

/** A warning notice inside a page. */
export function Callout({ children }: { children: ReactNode }) {
    return (
        <Alert className="border-warning/40 bg-warning/5">
            <AlertDescription>{children}</AlertDescription>
        </Alert>
    );
}
