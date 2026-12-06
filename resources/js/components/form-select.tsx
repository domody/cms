import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

export type Option = { value: string; label: string };

/** Single-value select. Controlled (value + onChange) for useForm, or uncontrolled (name + defaultValue) inside Inertia's <Form>. */
export function FormSelect({
    id,
    name,
    value,
    defaultValue,
    onChange,
    options,
    invalid,
    required,
    'aria-label': ariaLabel,
}: {
    'aria-label'?: string;
    id?: string;
    name?: string;
    value?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
    options: Option[];
    invalid?: boolean;
    required?: boolean;
}) {
    return (
        <Select
            name={name}
            value={value}
            defaultValue={defaultValue}
            onValueChange={(next) => onChange?.(next ?? '')}
            items={options}
            required={required}
        >
            <SelectTrigger id={id} className="w-full" aria-invalid={invalid} aria-label={ariaLabel}>
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                {options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
