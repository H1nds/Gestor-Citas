import { auth } from '@/config/firebase';

export class ApiError extends Error {
    readonly code: string;

    constructor(code: string, message: string) {
        super(message);
        this.code = code;
    }
}

async function call<T>(method: 'GET' | 'POST' | 'DELETE', path: string, body?: object): Promise<T> {
    const token = await auth.currentUser?.getIdToken();
    if (!token) throw new ApiError('unauthenticated', 'Tu sesión caducó. Vuelve a entrar.');

    let res: Response;
    try {
        res = await fetch(`/api/${path}`, {
            method,
            headers: { Authorization: `Bearer ${token}`, ...(body && { 'Content-Type': 'application/json' }) },
            body: body && JSON.stringify(body),
        });
    } catch {
        throw new ApiError('offline', 'No hay conexión a internet.');
    }
    const json = await res.json().catch(() => null);
    if (!res.ok || !json) throw new ApiError(json?.code ?? 'internal', json?.error ?? 'El servidor no respondió bien.');
    return json;
}

export const lookupDni = (dni: string) => call<{ nombres: string; apellidos: string }>('POST', 'dni', { dni });

export type CalendarEvent = { saleId: string; dateService: string; title: string; description: string };

export const calendar = {
    status: () => call<{ connected: boolean }>('GET', 'calendar/status'),
    connect: () => call<{ url: string }>('POST', 'auth/google'),
    disconnect: () => call<{ connected: boolean }>('POST', 'calendar/disconnect'),
    save: (event: CalendarEvent) => call<{ created: boolean }>('POST', 'calendar/event', event),
    remove: (saleId: string) => call<{ ok: boolean }>('DELETE', 'calendar/event', { saleId }),
};

/** Sin conexión, Firestore deja la escritura esperando y la pantalla se quedaría en "Guardando…". */
export function requireConnection() {
    if (!navigator.onLine) throw new ApiError('offline', 'No hay conexión a internet.');
}

export function errorText(err: unknown): string {
    if (err instanceof ApiError) return err.message;
    if (err instanceof Error && 'code' in err && err.code === 'permission-denied') return 'Tu cuenta no tiene permiso para hacer esto.';
    return 'No se pudo completar. Inténtalo de nuevo.';
}
