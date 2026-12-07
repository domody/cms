import type { Option } from '@/components/form-select';

export type Field = {
    name: string;
    type: string;
    label: string;
    required: boolean;
    options: string[];
    limit: number | null;
    collection: string | null;
    fields: Field[];
};

// Content as it travels to and from the server. Deliberately loose: a precise recursive
// type makes Inertia's FormDataType "excessively deep", and the shape comes from the schema.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Json = any;

export type Values = Record<string, Json>;

export type MediaItem = { id: number; original_name: string; alt: string; thumb: string };

/** What PageController / CollectionController hand to the field editors besides the record. */
export type EditorProps = {
    media: Record<string, MediaItem> | [];
    folderOptions: Option[];
    collections: { key: string; label: string; url: string }[];
    collectionsUrl: string;
    pickerUrl: string;
    uploadUrl: string;
    extensions: string[];
};

/** A blank value for a field type (mirrors HasContentFields::blankValue). */
export function blankValue(type: string): Json {
    return type === 'link' ? { label: null, url: null } : type === 'boolean' ? false : type === 'repeater' ? [] : null;
}

/** A new, empty row of a repeater field (mirrors BlockDefinition::blankRow). */
export function blankRow(field: Field): Values {
    return Object.fromEntries(field.fields.map((sub) => [sub.name, blankValue(sub.type)]));
}
