import { createHash } from 'node:crypto';
import { HttpError } from './http.js';

const TIME_ZONE = 'America/Lima';
const DURATION_MIN = 60;

const invalid = (what: string) => new HttpError(400, 'bad_request', `${what} no es válido.`);

function text(value: unknown, max: number, what: string): string {
    if (typeof value !== 'string' || value.length > max) throw invalid(what);
    return value.trim();
}

/**
 * Identificador fijo por cita: guardar dos veces actualiza el mismo evento en
 * vez de duplicarlo. Google exige base32hex y el hexadecimal lo cumple.
 */
export function eventIdFor(uid: string, saleId: unknown): string {
    const id = text(saleId, 128, 'El identificador de la cita');
    if (!id) throw invalid('El identificador de la cita');
    return createHash('sha256').update(`${uid}:${id}`).digest('hex');
}

/** La hora viaja sin zona ("2026-07-22T15:00") y siempre es hora de Perú. */
export function buildEvent(body: Record<string, unknown>) {
    const start = text(body.dateService, 16, 'La fecha');
    const startMs = Date.parse(`${start}:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(start) || Number.isNaN(startMs)) throw invalid('La fecha');

    const summary = text(body.title, 200, 'El título');
    if (!summary) throw invalid('El título');

    const end = new Date(startMs + DURATION_MIN * 60_000).toISOString().slice(0, 19);
    return {
        summary,
        description: text(body.description ?? '', 1000, 'La descripción'),
        status: 'confirmed',
        start: { dateTime: `${start}:00`, timeZone: TIME_ZONE },
        end: { dateTime: end, timeZone: TIME_ZONE },
    };
}
