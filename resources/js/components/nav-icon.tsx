import { HugeiconsIcon } from '@hugeicons/react';
import {
    Clock01Icon,
    DashboardSquare01Icon,
    File01Icon,
    Folder01Icon,
    Globe02Icon,
    Home04Icon,
    Image01Icon,
    UserGroupIcon,
} from '@hugeicons/core-free-icons';

/** MenuComposer sends icon names; add a line here when a new menu item needs one. */
const icons = {
    'hugeicons-home-04': Home04Icon,
    'hugeicons-file-01': File01Icon,
    'hugeicons-folder-01': Folder01Icon,
    'hugeicons-image-01': Image01Icon,
    'hugeicons-user-group': UserGroupIcon,
    'hugeicons-clock-01': Clock01Icon,
    'hugeicons-dashboard-square-01': DashboardSquare01Icon,
    'hugeicons-globe-02': Globe02Icon,
} as const;

export function NavIcon({ name }: { name: string }) {
    const icon = icons[name as keyof typeof icons];

    return icon ? <HugeiconsIcon icon={icon} strokeWidth={2} aria-hidden="true" /> : null;
}
