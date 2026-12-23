import { money } from '@/lib/format';
import type { Slice } from './aggregate';

/** Comparación por magnitud: un solo tono y el valor escrito junto a cada barra. */
export default function BarList({ slices }: { slices: Slice[] }) {
    const max = Math.max(...slices.map((s) => s.amount), 1);
    return (
        <ul className="space-y-3.5">
            {slices.map((s) => (
                <li key={s.label}>
                    <div className="flex items-baseline justify-between gap-4">
                        <span className="min-w-0 break-words">{s.label}</span>
                        <span className="shrink-0 font-semibold">{money(s.amount)}</span>
                    </div>
                    <div className="mt-1.5 h-2 rounded-r bg-mist-200">
                        <div className="grow-x h-full rounded-r bg-night-700" style={{ width: `${(s.amount / max) * 100}%` }} />
                    </div>
                </li>
            ))}
        </ul>
    );
}
