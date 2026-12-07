import { Badge } from '@/components/ui/badge';

const pageStatuses: Record<string, string> = {
    published: 'bg-green-100 text-green-800',
    draft: 'bg-gray-100 text-gray-700',
};

/** Mirrors PageStatus::getClass(); keep the two in step. */
export function PageStatusBadge({ status, label }: { status: string; label: string }) {
    return <Badge className={pageStatuses[status] ?? pageStatuses.draft}>{label}</Badge>;
}
