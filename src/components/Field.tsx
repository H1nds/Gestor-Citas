import type { ReactNode } from 'react';

type Props = {
    label: string;
    hint?: string;
    error?: string;
    className?: string;
    children: ReactNode;
};

export default function Field({ label, hint, error, className = '', children }: Props) {
    return (
        <label className={`block min-w-0 ${className}`}>
            <span className="mb-1.5 flex items-baseline justify-between gap-2 font-medium">
                {label}
                {hint && <span className="text-sm font-normal text-ink-soft">{hint}</span>}
            </span>
            {children}
            {error && <span role="alert" className="mt-1.5 block text-sm font-medium text-danger">{error}</span>}
        </label>
    );
}
