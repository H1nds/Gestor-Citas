import type { IncomingMessage, ServerResponse } from 'node:http';
import { requireStaff, type Staff } from './staff.js';

export type Req = IncomingMessage & {
    query: Record<string, string | string[] | undefined>;
    body: unknown;
};
export type Res = ServerResponse & {
    status(code: number): Res;
    json(body: unknown): void;
};

/** Error cuyo mensaje sí se puede mostrar al usuario. */
export class HttpError extends Error {
    readonly status: number;
    readonly code: string;

    constructor(status: number, code: string, message: string) {
        super(message);
        this.status = status;
        this.code = code;
    }
}

export function bodyOf(req: Req): Record<string, unknown> {
    let body: unknown;
    try {
        body = req.body; // Vercel lanza aquí si el JSON está mal formado
    } catch {
        body = null;
    }
    if (!body || typeof body !== 'object') throw new HttpError(400, 'bad_request', 'Petición no válida.');
    return body as Record<string, unknown>;
}

type Handler = (req: Req, res: Res, staff: Staff) => Promise<void>;

/** Todos los endpoints pasan por aquí: método permitido, sesión válida y persona del equipo. */
export function staffEndpoint(handlers: Partial<Record<'GET' | 'POST' | 'DELETE', Handler>>) {
    return async (req: Req, res: Res) => {
        res.setHeader('Cache-Control', 'no-store');
        try {
            const handler = handlers[req.method as keyof typeof handlers];
            if (!handler) {
                res.setHeader('Allow', Object.keys(handlers).join(', '));
                throw new HttpError(405, 'method_not_allowed', 'Método no permitido.');
            }
            await handler(req, res, await requireStaff(req));
        } catch (err) {
            if (err instanceof HttpError) {
                if (err.status >= 500) console.error(req.method, req.url?.split('?')[0], err.message);
                res.status(err.status).json({ code: err.code, error: err.message });
                return;
            }
            // Solo el mensaje: los errores de Google incluyen tokens en su configuración.
            console.error(req.method, req.url?.split('?')[0], err instanceof Error ? err.message : 'error');
            res.status(500).json({ code: 'internal', error: 'Algo falló en el servidor. Inténtalo de nuevo.' });
        }
    };
}
