import { totalOf } from '@/data/stores';
import { dayFromKey, dayKey } from '@/lib/dates';
import type { Sale } from '@/types';

export type Slice = { label: string; amount: number };

export const sumOf = (sales: Sale[]) => sales.reduce((sum, s) => sum + totalOf(s), 0);

/** Agrupa y ordena de mayor a menor. Lo que pasa de `max` se junta en "Otros" para que la suma cuadre. */
export function sliceBy(sales: Sale[], keyOf: (sale: Sale) => string | undefined, max = 8): Slice[] {
    const totals = new Map<string, number>();
    for (const sale of sales) {
        const key = keyOf(sale);
        if (key) totals.set(key, (totals.get(key) ?? 0) + totalOf(sale));
    }
    const slices = [...totals].map(([label, amount]) => ({ label, amount })).sort((a, b) => b.amount - a.amount);
    if (slices.length <= max) return slices;
    const rest = slices.slice(max - 1);
    return [...slices.slice(0, max - 1), { label: `Otros (${rest.length})`, amount: rest.reduce((sum, s) => sum + s.amount, 0) }];
}

export type Bucket = Slice & { key: string; short: string };
export type Grain = 'day' | 'month' | 'year';

const FORMATS = {
    day: { size: 10, long: { day: 'numeric', month: 'long' }, short: { day: 'numeric' } },
    month: { size: 7, long: { month: 'long', year: 'numeric' }, short: { month: 'narrow' } },
    year: { size: 4, long: { year: 'numeric' }, short: { year: 'numeric' } },
} as const satisfies Record<Grain, { size: number; long: Intl.DateTimeFormatOptions; short: Intl.DateTimeFormatOptions }>;

/** Serie continua entre dos fechas: los días o meses sin ventas también aparecen, en cero. */
export function timeline(sales: Sale[], grain: Grain, from: string, to: string): Bucket[] {
    const { size, long, short } = FORMATS[grain];
    const [longFormat, shortFormat] = [long, short].map((f) => new Intl.DateTimeFormat('es-PE', f));
    const buckets = new Map<string, Bucket>();

    const at = dayFromKey(grain === 'day' ? from : grain === 'month' ? `${from.slice(0, 7)}-01` : `${from.slice(0, 4)}-01-01`);
    while (dayKey(at) <= to) {
        const key = dayKey(at).slice(0, size);
        buckets.set(key, { key, label: longFormat.format(at), short: shortFormat.format(at), amount: 0 });
        if (grain === 'day') at.setDate(at.getDate() + 1);
        else if (grain === 'month') at.setMonth(at.getMonth() + 1);
        else at.setFullYear(at.getFullYear() + 1);
    }
    for (const sale of sales) {
        const bucket = buckets.get(sale.dateService.slice(0, size));
        if (bucket) bucket.amount += totalOf(sale);
    }
    return [...buckets.values()];
}
