import {
    DndContext,
    KeyboardSensor,
    PointerSensor,
    closestCenter,
    useSensor,
    useSensors,
    type DragEndEvent,
} from '@dnd-kit/core';
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { HugeiconsIcon } from '@hugeicons/react';
import { GripVerticalIcon } from '@hugeicons/core-free-icons';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/** Drag handle: a real button, so keyboard users can lift a row with Space and move it with the arrows. */
function Handle({ attributes, listeners, setRef }: { attributes: object; listeners: object | undefined; setRef: (node: HTMLElement | null) => void }) {
    return (
        <Button
            ref={setRef}
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Drag to reorder"
            className="cursor-grab text-muted-foreground active:cursor-grabbing"
            {...attributes}
            {...listeners}
        >
            <HugeiconsIcon icon={GripVerticalIcon} aria-hidden="true" />
        </Button>
    );
}

function Row<T extends { id: number }>({
    item,
    className,
    children,
}: {
    item: T;
    className?: string;
    children: (item: T, handle: ReactNode) => ReactNode;
}) {
    const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });

    return (
        <li
            ref={setNodeRef}
            style={{ transform: CSS.Transform.toString(transform), transition }}
            className={cn(className, isDragging && 'relative z-10 bg-background shadow-md')}
        >
            {children(item, <Handle attributes={attributes} listeners={listeners} setRef={setActivatorNodeRef} />)}
        </li>
    );
}

/** A vertical list the user can reorder by dragging (or from the keyboard). Items need a numeric `id`. */
export function SortableList<T extends { id: number }>({
    items,
    onReorder,
    rowClassName,
    className,
    children,
}: {
    items: T[];
    onReorder: (items: T[]) => void;
    rowClassName?: string;
    className?: string;
    children: (item: T, handle: ReactNode) => ReactNode;
}) {
    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
    );

    const dragEnd = ({ active, over }: DragEndEvent) => {
        if (over && active.id !== over.id) {
            const from = items.findIndex((item) => item.id === active.id);
            const to = items.findIndex((item) => item.id === over.id);

            onReorder(arrayMove(items, from, to));
        }
    };

    return (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={dragEnd}>
            <SortableContext items={items} strategy={verticalListSortingStrategy}>
                <ol className={className}>
                    {items.map((item) => (
                        <Row key={item.id} item={item} className={rowClassName}>
                            {children}
                        </Row>
                    ))}
                </ol>
            </SortableContext>
        </DndContext>
    );
}
