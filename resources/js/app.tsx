import { createInertiaApp } from '@inertiajs/react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    strictMode: true,
    progress: { color: '#4B5563' },
    // Long forms: a failed submit must not jump the page back to the top.
    defaults: { visitOptions: () => ({ preserveScroll: 'errors' }) },
    // Persistent layouts: the sidebar is not remounted between visits.
    layout: (name) => (name.startsWith('auth/') ? AuthLayout : AppLayout),
    withApp: (app) => (
        <TooltipProvider>
            {app}
            <Toaster position="top-right" offset={{ top: 72, right: 16 }} />
        </TooltipProvider>
    ),
});
