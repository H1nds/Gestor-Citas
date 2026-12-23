import type { ReactNode } from 'react';

/** Pares etiqueta y valor de una ficha. Omite los vacíos. */
export default function Details({ rows }: { rows: [label: string, value: ReactNode][] }) {
    return (
        <dl className="divide-y divide-mist-200">
            {rows.filter(([, value]) => value).map(([label, value]) => (
                <div key={label} className="flex justify-between gap-6 py-3">
                    <dt className="shrink-0 text-ink-soft">{label}</dt>
                    <dd className="min-w-0 break-words text-right font-medium">{value}</dd>
                </div>
            ))}
        </dl>
    );
}
