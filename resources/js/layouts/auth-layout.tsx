import type { ReactNode } from 'react';
import { FlashToasts } from '@/components/flash-toasts';

export default function AuthLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex min-h-svh items-center justify-center bg-muted p-6">
            <FlashToasts />
            <div className="w-full max-w-sm">{children}</div>
        </div>
    );
}
