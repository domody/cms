import { Badge } from '@/components/ui/badge';

const siteRoles: Record<string, string> = {
    owner: 'bg-purple-100 text-purple-800',
    admin: 'bg-blue-100 text-blue-800',
    editor: 'bg-gray-100 text-gray-700',
};

const accessLevels: Record<string, string> = {
    admin: 'bg-purple-100 text-purple-800',
    customer: 'bg-blue-100 text-blue-800',
};

const fallback = 'bg-gray-100 text-gray-700';

/** Mirrors SiteRole::getClass(); keep the two in step. */
export function RoleBadge({ role, label }: { role: string; label: string }) {
    return <Badge className={siteRoles[role] ?? fallback}>{label}</Badge>;
}

/** Mirrors AccessLevel::getClass(); keep the two in step. */
export function AccessLevelBadge({ level, label }: { level: string; label: string }) {
    return <Badge className={accessLevels[level] ?? fallback}>{label}</Badge>;
}
