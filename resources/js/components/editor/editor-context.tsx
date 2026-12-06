import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { EditorProps, MediaItem } from '@/components/editor/types';

type EditorContextValue = {
    editor: EditorProps;
    errors: Record<string, string>;
    media: Record<string, MediaItem>;
    remember: (item: MediaItem) => void;
};

const Context = createContext<EditorContextValue | null>(null);

/** Gives the field editors the server context, the form's errors, and the images chosen so far. */
export function EditorProvider({
    editor,
    errors,
    children,
}: {
    editor: EditorProps;
    errors: Record<string, string>;
    children: ReactNode;
}) {
    const [media, setMedia] = useState<Record<string, MediaItem>>(Array.isArray(editor.media) ? {} : editor.media);
    const remember = useCallback((item: MediaItem) => setMedia((known) => ({ ...known, [item.id]: item })), []);
    const value = useMemo(() => ({ editor, errors, media, remember }), [editor, errors, media, remember]);

    return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useEditor() {
    const value = useContext(Context);

    if (!value) {
        throw new Error('useEditor must be used inside <EditorProvider>');
    }

    return value;
}
