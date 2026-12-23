import { HttpError } from './http.js';

/** Lee una variable de Vercel. Si falta, el aviso dice cuál: suele ser que no está activa en Preview. */
export function env(name: string): string {
    const value = process.env[name];
    if (!value) throw new HttpError(503, 'not_configured', `Falta configurar ${name} en Vercel.`);
    return value;
}
