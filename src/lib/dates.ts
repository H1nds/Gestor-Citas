const pad = (n: number) => String(n).padStart(2, '0');

/** Fecha local "YYYY-MM-DD". toISOString() daría la de Londres: en Perú, mañana a partir de las 19:00. */
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Valor local para <input type="datetime-local">. */
export const localDateTime = (d = new Date()) => `${dayKey(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

export function dayFromKey(key: string): Date {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d);
}

function shift(days: number, from = new Date()): string {
    return dayKey(new Date(from.getFullYear(), from.getMonth(), from.getDate() + days));
}

const dayFormat = new Intl.DateTimeFormat('es-PE', { weekday: 'long', day: 'numeric', month: 'long' });
const dayYearFormat = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'long', year: 'numeric' });
const shortFormat = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short' });

export function formatDay(key: string): string {
    const day = dayFromKey(key);
    if (Number.isNaN(day.getTime())) return 'Sin fecha';
    return (day.getFullYear() === new Date().getFullYear() ? dayFormat : dayYearFormat).format(day);
}

export function formatShortDay(key: string): string {
    const day = dayFromKey(key);
    return Number.isNaN(day.getTime()) ? 'Sin fecha' : shortFormat.format(day);
}

export function relativeDay(key: string): string | null {
    if (key === shift(0)) return 'Hoy';
    if (key === shift(1)) return 'Mañana';
    if (key === shift(-1)) return 'Ayer';
    return null;
}

/** "2026-07-22T15:00" → { clock: "3:00", period: "p. m." } */
export function timeParts(dateTime: string): { clock: string; period: string } | null {
    const [, h, m] = /T(\d{2}):(\d{2})/.exec(dateTime) ?? [];
    if (!h) return null;
    return { clock: `${Number(h) % 12 || 12}:${m}`, period: Number(h) < 12 ? 'a. m.' : 'p. m.' };
}

export type Period = 'upcoming' | 'today' | 'week' | 'month' | 'lastMonth' | 'year' | 'all';

/** Límites inclusivos, comparables como texto con las claves "YYYY-MM-DD". */
export function periodRange(period: Period, now = new Date()): [from: string, to: string] {
    const [y, m] = [now.getFullYear(), now.getMonth()];
    const today = dayKey(now);
    switch (period) {
        case 'upcoming': return [today, '9999'];
        case 'today': return [today, today];
        case 'week': {
            const sinceMonday = (now.getDay() + 6) % 7;
            return [shift(-sinceMonday, now), shift(6 - sinceMonday, now)];
        }
        case 'month': return [dayKey(new Date(y, m, 1)), dayKey(new Date(y, m + 1, 0))];
        case 'lastMonth': return [dayKey(new Date(y, m - 1, 1)), dayKey(new Date(y, m, 0))];
        case 'year': return [`${y}-01-01`, `${y}-12-31`];
        case 'all': return ['', '9999'];
    }
}

export function inPeriod(date: string, period: Period, now?: Date): boolean {
    const [from, to] = periodRange(period, now);
    const key = date.slice(0, 10);
    return key >= from && key <= to;
}
