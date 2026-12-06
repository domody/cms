import { TableCell } from '@/components/ui/table';

export type ActivityEntry = {
    id: number;
    event: string;
    type: string;
    label: string;
    actor: string;
    when: string;
    when_exact: string;
};

/** "Updated page Home": one ActivityLog entry in words (dashboards, history). */
export function ActivitySummary({ log }: { log: ActivityEntry }) {
    return (
        <span>
            <span className="font-medium">{log.event}</span> <span className="text-muted-foreground">{log.type}</span>{' '}
            <span className="font-medium">{log.label}</span>
        </span>
    );
}

/** The actor and time cells every activity row ends with. */
export function ActivityMeta({ log }: { log: ActivityEntry }) {
    return (
        <>
            <TableCell className="whitespace-nowrap text-muted-foreground">{log.actor}</TableCell>
            <TableCell className="w-32 pe-5 text-right whitespace-nowrap text-muted-foreground" title={log.when_exact}>
                {log.when}
            </TableCell>
        </>
    );
}
