import { Head, router, usePage } from '@inertiajs/react';
import { HairlineFigure } from '@/components/hairline-figure';
import { Button } from '@/components/ui/button';

export default function NoSite() {
    const { urls } = usePage<{ urls: { logout: string } }>().props;

    return (
        <>
            <Head title="No site yet" />
            <div className="flex flex-col items-center text-center">
                <HairlineFigure name="padlock" className="w-40" />
                <h1 className="mt-2 text-2xl font-semibold tracking-tight">You don't have a site yet</h1>
                <p className="mt-2 text-sm text-muted-foreground">
                    Your account is ready, but it isn't linked to any site. Ask your CMS administrator to add you, then check again.
                </p>
                <div className="mt-6 flex gap-2">
                    <Button onClick={() => router.get('/')}>Check again</Button>
                    <Button variant="outline" onClick={() => router.post(urls.logout)}>
                        Sign out
                    </Button>
                </div>
            </div>
        </>
    );
}
