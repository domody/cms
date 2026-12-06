import { cn } from '@/lib/utils';

export type Usage = { used: string; limit: string | null; percent: number | null };

/** Media storage used against the plan's limit (no limit = no bar). Turns red from 90%. */
export function UsageMeter({ usage, className }: { usage: Usage; className?: string }) {
    return (
        <div className={cn('text-xs text-muted-foreground', className)}>
            <div className="flex justify-between gap-2">
                {usage.limit ? (
                    <span>
                        {usage.used} used of {usage.limit}
                    </span>
                ) : (
                    <>
                        <span>{usage.used} used</span>
                        <span>No limit</span>
                    </>
                )}
            </div>
            {usage.percent !== null && (
                <div
                    className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted"
                    role="meter"
                    aria-valuenow={usage.percent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Storage used"
                >
                    <div
                        className={cn('h-full', usage.percent >= 90 ? 'bg-danger' : 'bg-foreground')}
                        style={{ width: `${usage.percent}%` }}
                    />
                </div>
            )}
        </div>
    );
}
