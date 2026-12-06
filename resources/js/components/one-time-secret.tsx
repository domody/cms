import { HugeiconsIcon } from '@hugeicons/react';
import { Copy01Icon } from '@hugeicons/core-free-icons';
import { useRef, useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

/** A password or token that is only shown once, with a copy button. */
export function OneTimeSecret({ title, value }: { title: string; value: string }) {
    const input = useRef<HTMLInputElement>(null);
    const [copied, setCopied] = useState(false);

    // navigator.clipboard only exists on https/localhost; Herd's http://*.test needs the old select + execCommand path.
    const copy = async () => {
        if (navigator.clipboard) {
            await navigator.clipboard.writeText(value);
        } else {
            input.current?.select();
            document.execCommand('copy');
        }

        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <Alert className="border-warning/40 bg-warning/5">
            <AlertTitle>{title}</AlertTitle>
            <AlertDescription>
                <p>Copy it now: it is only shown once.</p>
                <div className="mt-2 flex gap-2">
                    <Input
                        ref={input}
                        readOnly
                        value={value}
                        aria-label={title}
                        onFocus={() => input.current?.select()}
                        className="bg-background font-mono text-xs"
                    />
                    <Button type="button" variant="outline" onClick={copy}>
                        <HugeiconsIcon icon={Copy01Icon} data-icon="inline-start" aria-hidden="true" />
                        {copied ? 'Copied' : 'Copy'}
                    </Button>
                </div>
            </AlertDescription>
        </Alert>
    );
}
