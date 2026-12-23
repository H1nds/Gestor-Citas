import { bodyOf, HttpError, staffEndpoint } from './_lib/http.js';

type ApiPeru = { success?: boolean; data?: { nombres?: string; apellido_paterno?: string; apellido_materno?: string } };

/** Consulta datos personales de RENIEC: solo para el equipo del salón. */
export default staffEndpoint({
    async POST(req, res) {
        const { dni } = bodyOf(req);
        if (typeof dni !== 'string' || !/^\d{8}$/.test(dni)) {
            throw new HttpError(400, 'bad_request', 'El DNI debe tener 8 dígitos.');
        }
        const key = process.env.DNI_API_KEY;
        if (!key) throw new Error('Falta la variable DNI_API_KEY');

        const reply = await fetch('https://apiperu.dev/api/dni', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
            body: JSON.stringify({ dni }),
            signal: AbortSignal.timeout(8000),
        });
        if (reply.status >= 500 || reply.status === 401 || reply.status === 429) {
            throw new Error(`apiperu respondió ${reply.status}`);
        }
        const { data } = (await reply.json()) as ApiPeru;
        if (!reply.ok || !data?.nombres) throw new HttpError(404, 'not_found', 'No hay datos para ese DNI.');

        res.status(200).json({
            nombres: data.nombres.trim(),
            apellidos: [data.apellido_paterno, data.apellido_materno].filter(Boolean).join(' ').trim(),
        });
    },
});
