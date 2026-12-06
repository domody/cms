import { usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import { toast } from 'sonner';

/** Shows the `toast()` helper's session flash, Errors stay until dismissed. */
export function FlashToasts() {
    const { toasts } = usePage().props;

    useEffect(() => {
        toasts.forEach(({ type, message, title }) => {
            toast[type](title ?? message, {
                description: title ? message : undefined,
                duration: type === 'error' ? Infinity : 4000,
            });
        });
    }, [toasts]);

    return null;
}
