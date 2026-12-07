import { Link, router, usePage } from '@inertiajs/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Logout01Icon, UnfoldMoreIcon, User02Icon } from '@hugeicons/core-free-icons';
import { Fragment, type ReactNode } from 'react';
import { FlashToasts } from '@/components/flash-toasts';
import { NavIcon } from '@/components/nav-icon';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarInset,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarTrigger,
} from '@/components/ui/sidebar';

export type Breadcrumbs = { label: string; url?: string }[];

type LayoutProps = {
    breadcrumbs?: Breadcrumbs;
    pageTitle?: string;
    pageDescription?: string;
};

const initials = (name: string) =>
    name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join('');

export default function AppLayout({ children }: { children: ReactNode }) {
    const {
        nav,
        sidebarOpen,
        currentSite,
        userSites,
        auth,
        urls,
        breadcrumbs = [],
        pageTitle,
        pageDescription,
    } = usePage<LayoutProps>().props;
    const user = auth.user;

    return (
        <SidebarProvider defaultOpen={sidebarOpen}>
            <FlashToasts />
            <Sidebar variant="inset" collapsible="icon">
                <SidebarHeader>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <DropdownMenu>
                                <DropdownMenuTrigger render={<SidebarMenuButton size="lg" />}>
                                    <span className="truncate font-medium">
                                        {currentSite?.name ?? 'Admin'}
                                    </span>
                                    <HugeiconsIcon
                                        icon={UnfoldMoreIcon}
                                        className="ml-auto"
                                        aria-hidden="true"
                                    />
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="start" className="w-56">
                                    {userSites.length === 0 && (
                                        <p className="px-2 py-1.5 text-sm text-muted-foreground">
                                            No sites yet
                                        </p>
                                    )}
                                    {userSites.map((site) => (
                                        <DropdownMenuItem
                                            key={site.id}
                                            render={<Link href={site.url} />}
                                            className={
                                                site.id === currentSite?.id
                                                    ? 'font-medium'
                                                    : undefined
                                            }
                                        >
                                            {site.name}
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarHeader>

                <SidebarContent>
                    <SidebarMenu className="px-2 pt-2">
                        {nav.map((item) => (
                            <SidebarMenuItem key={item.url}>
                                <SidebarMenuButton
                                    isActive={item.active}
                                    render={
                                        <Link
                                            href={item.url}
                                            aria-current={item.active ? 'page' : undefined}
                                        />
                                    }
                                >
                                    <NavIcon name={item.icon} />
                                    <span>{item.text}</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarContent>

                <SidebarFooter>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <DropdownMenu>
                                <DropdownMenuTrigger render={<SidebarMenuButton size="lg" />}>
                                    <Avatar className="size-8">
                                        <AvatarFallback>
                                            {initials(user?.name ?? '')}
                                        </AvatarFallback>
                                    </Avatar>
                                    <span className="grid flex-1 text-left leading-tight">
                                        <span className="truncate text-sm font-medium">
                                            {user?.name}
                                        </span>
                                        <span className="truncate text-xs text-muted-foreground">
                                            {user?.email}
                                        </span>
                                    </span>
                                    <HugeiconsIcon
                                        icon={UnfoldMoreIcon}
                                        className="ml-auto"
                                        aria-hidden="true"
                                    />
                                </DropdownMenuTrigger>
                                <DropdownMenuContent side="top" align="start" className="w-60">
                                    <DropdownMenuItem render={<Link href={urls.account} />}>
                                        <HugeiconsIcon icon={User02Icon} aria-hidden="true" />
                                        Account
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => router.post(urls.logout)}>
                                        <HugeiconsIcon icon={Logout01Icon} aria-hidden="true" />
                                        Log out
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarFooter>
            </Sidebar>

            <SidebarInset className="overflow-hidden">
                <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b bg-background px-4 sm:px-6">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="my-auto mr-2 h-6" />
                    <Breadcrumb className="min-w-0 flex-1">
                        <BreadcrumbList>
                            {breadcrumbs.map((crumb, index) => {
                                const last = index === breadcrumbs.length - 1;

                                return (
                                    <Fragment key={crumb.label}>
                                        {index > 0 && <BreadcrumbSeparator />}
                                        <BreadcrumbItem>
                                            {crumb.url && !last ? (
                                                <BreadcrumbLink href={crumb.url}>
                                                    {crumb.label}
                                                </BreadcrumbLink>
                                            ) : (
                                                <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                                            )}
                                        </BreadcrumbItem>
                                    </Fragment>
                                );
                            })}
                        </BreadcrumbList>
                    </Breadcrumb>
                    <div id="page-actions" className="flex shrink-0 items-center gap-2" />
                </header>

                {(pageTitle || pageDescription) && (
                    <div className="mx-auto w-full max-w-7xl px-4 pt-6 pb-2 sm:px-6">
                        {pageTitle && (
                            <h1 className="text-xl font-semibold tracking-tight">{pageTitle}</h1>
                        )}
                        {pageDescription && (
                            <p className="mt-1 text-sm text-muted-foreground">{pageDescription}</p>
                        )}
                    </div>
                )}

                <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-4 pb-10 sm:px-6">
                    {children}
                </main>
            </SidebarInset>
        </SidebarProvider>
    );
}
