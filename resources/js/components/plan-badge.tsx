import { Badge } from '@/components/ui/badge';

const classes: Record<string, string> = {
    starter: 'bg-gray-100 text-gray-700',
    standard: 'bg-info/10 text-info ring ring-info/25',
    growth: 'bg-success/10 text-success ring ring-success/25',
    bespoke: 'bg-purple-100 text-purple-800',
};

/** Mirrors SitePlan::getClass(); keep the two in step. */
export function PlanBadge({ plan, label }: { plan: string; label: string }) {
    return <Badge className={classes[plan] ?? classes.starter}>{label}</Badge>;
}
