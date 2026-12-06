import * as figures from '@lucasmarkes/hairline';
import { useEffect, useRef } from 'react';

type Figure = (element: HTMLElement, options: { theme: 'light' | 'dark' }) => { destroy: () => void };

// shortcut: pinned to light, the CMS has no dark mode toggle yet; drop `theme` when it does.
export function HairlineFigure({ name, className }: { name: string; className?: string }) {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const create = (figures as unknown as Record<string, Figure>)[name];

        if (!ref.current || typeof create !== 'function') {
            console.warn(`Unknown hairline figure: ${name}`);
            return;
        }

        const figure = create(ref.current, { theme: 'light' });

        return () => figure.destroy();
    }, [name]);

    return <div ref={ref} className={className} />;
}
