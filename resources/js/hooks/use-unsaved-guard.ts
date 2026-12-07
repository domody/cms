import { router } from '@inertiajs/react';
import { useEffect } from 'react';

/**
 * Warns before leaving an editor with unsaved changes: closing or reloading the
 * tab, and in-app navigation. Saving is a POST, so it is never interrupted.
 */
export function useUnsavedGuard(dirty: boolean) {
    useEffect(() => {
        if (!dirty) {
            return;
        }

        const beforeUnload = (event: BeforeUnloadEvent) => {
            event.preventDefault();
            event.returnValue = '';
        };
        window.addEventListener('beforeunload', beforeUnload);

        const stopRouter = router.on('before', (event) => {
            if (event.detail.visit.method === 'get' && !window.confirm('You have unsaved changes. Leave this page?')) {
                event.preventDefault();
            }
        });

        return () => {
            window.removeEventListener('beforeunload', beforeUnload);
            stopRouter();
        };
    }, [dirty]);
}
