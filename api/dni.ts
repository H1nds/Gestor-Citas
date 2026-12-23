import { env } from './_lib/env.js';
import { bodyOf, HttpError, staffEndpoint } from './_lib/http.js';

type ApiPeru = { success?: boolean; data?: { nombres?: string; apellido_paterno?: string; apellido_materno?: string } };

/** Consulta datos personales de RENIEC: solo para el equipo del salón. */
export default staffEndpoint({
    async POST(req, res) {
        const { dni } = bodyOf(req);
        if (typeof dni !== 'string' || !/^\d{8}$/.test(dni)) {
            throw new HttpError(400, 'bad_request', 'El DNI debe tener 8 dígitos.');
        }
        const reply = await fetch('https://apiperu.dev/api/dni', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env('DNI_API_KEY')}` },
            body: JSON.stringify({ dni }),
            signal: AbortSignal.timeout(8000),
        });
        // 404 y 422 son "ese DNI no existe". Lo demás es la clave, el saldo o el servicio.
        if (!reply.ok && reply.status !== 404 && reply.status !== 422) {
            throw new HttpError(502, 'dni_unavailable', `El servicio de DNI rechazó la consulta (código ${reply.status}).`);
        }
        const { data } = (await reply.json()) as ApiPeru;
        if (!reply.ok || !data?.nombres) throw new HttpError(404, 'not_found', 'No hay datos para ese DNI.');

        res.status(200).json({
            nombres: data.nombres.trim(),
            apellidos: [data.apellido_paterno, data.apellido_materno].filter(Boolean).join(' ').trim(),
        });
    },
});
