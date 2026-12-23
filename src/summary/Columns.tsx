import { useState } from 'react';
import { money } from '@/lib/format';
import type { Bucket } from './aggregate';

const MAX_LABELS = 12;

/** Ventas en el tiempo. Al tocar o recorrer una columna se lee su valor arriba. */
export default function Columns({ buckets }: { buckets: Bucket[] }) {
    const max = Math.max(...buckets.map((b) => b.amount), 1);
    const peak = buckets.reduce((best, b) => (b.amount > best.amount ? b : best), buckets[0]);
    const [picked, setPicked] = useState<string | null>(null);
    const active = buckets.find((b) => b.key === picked) ?? peak;
    const every = Math.ceil(buckets.length / MAX_LABELS);

    return (
        <div>
            <p aria-live="polite" className="mb-4">
                <strong>{money(active.amount)}</strong>{' '}
                <span className="text-ink-soft">{active.label}{active === peak && ', el más alto'}</span>
            </p>
            <div className="flex h-44 items-end gap-0.5" onPointerLeave={(e) => e.pointerType === 'mouse' && setPicked(null)}>
                {buckets.map((b) => (
                    <button
                        key={b.key}
                        type="button"
                        aria-label={`${b.label}: ${money(b.amount)}`}
                        onClick={() => setPicked(b.key)}
                        onFocus={() => setPicked(b.key)}
                        onPointerEnter={(e) => e.pointerType === 'mouse' && setPicked(b.key)}
                        className="flex h-full min-w-0 flex-1 items-end justify-center"
                    >
                        <span
                            className={`grow-y block w-full max-w-9 rounded-t transition-colors duration-150 ${b === active ? 'bg-night-800' : 'bg-[#A9A3C9]'}`}
                            style={{ height: b.amount ? `max(4px, ${(b.amount / max) * 100}%)` : '1px' }}
                        />
                    </button>
                ))}
            </div>
            <div aria-hidden className="mt-1.5 flex gap-0.5 border-t border-mist-300 pt-1.5 text-xs text-ink-soft">
                {buckets.map((b, i) => (
                    <span key={b.key} className="flex min-w-0 flex-1 justify-center whitespace-nowrap">{i % every === 0 ? b.short : ''}</span>
                ))}
            </div>
        </div>
    );
}
