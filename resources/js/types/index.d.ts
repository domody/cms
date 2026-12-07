export type NavItem = {
    type: 'link';
    text: string;
    icon: string;
    url: string;
    active: boolean;
};

export type SharedProps = {
    auth: { user: { id: number; name: string; email: string; access_level: string } | null };
    currentSite: { id: number; name: string; slug: string } | null;
    userSites: { id: number; name: string; url: string }[];
    nav: NavItem[];
    sidebarOpen: boolean;
    urls: { account: string; logout: string };
    toasts: { type: 'success' | 'error' | 'warning' | 'info'; message: string; title?: string | null; position?: string }[];
    shown_password: string | null;
    new_token: { name: string; plain: string } | null;
};

declare module '@inertiajs/core' {
    interface InertiaConfig {
        sharedPageProps: SharedProps;
    }
}
