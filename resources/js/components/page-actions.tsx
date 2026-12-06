import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/** Renders its children in the layout header's action slot (the old `pageActions` section). */
export function PageActions({ children }: { children: ReactNode }) {
    const [slot, setSlot] = useState<HTMLElement | null>(null);

    useEffect(() => setSlot(document.getElementById('page-actions')), []);

    return slot ? createPortal(children, slot) : null;
}
