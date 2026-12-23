import { buildEvent, eventIdFor } from '../_lib/calendarEvent.js';
import { oauthClient } from '../_lib/google.js';
import { bodyOf, HttpError, staffEndpoint } from '../_lib/http.js';
import { deleteRefreshToken, getRefreshToken } from '../_lib/tokenStore.js';

const EVENTS = 'https://www.googleapis.com/calendar/v3/calendars/primary/events';

type GoogleFailure = { response?: { status?: number; data?: { error?: unknown } } };

async function calendarFor(uid: string) {
    const notConnected = new HttpError(409, 'not_connected', 'Google Calendar no está conectado.');
    const refreshToken = await getRefreshToken(uid);
    if (!refreshToken) throw notConnected;

    const client = oauthClient();
    client.setCredentials({ refresh_token: refreshToken });

    /** Devuelve el código HTTP de Google. Solo lanza si el fallo no está en `expected`. */
    return async (method: 'POST' | 'PUT' | 'DELETE', url: string, expected: number[], data?: object) => {
        try {
            return (await client.request({ url, method, data })).status;
        } catch (err) {
            const { status, data: failure } = (err as GoogleFailure).response ?? {};
            if (failure?.error === 'invalid_grant') {
                await deleteRefreshToken(uid);
                throw notConnected;
            }
            if (status && expected.includes(status)) return status;
            throw err;
        }
    };
}

export default staffEndpoint({
    async POST(req, res, { uid }) {
        const body = bodyOf(req);
        const id = eventIdFor(uid, body.saleId);
        const event = buildEvent(body);
        const google = await calendarFor(uid);

        const created = (await google('PUT', `${EVENTS}/${id}`, [404], event)) === 404;
        if (created) await google('POST', EVENTS, [], { ...event, id });
        res.status(200).json({ created });
    },

    async DELETE(req, res, { uid }) {
        const id = eventIdFor(uid, bodyOf(req).saleId);
        const google = await calendarFor(uid);
        await google('DELETE', `${EVENTS}/${id}`, [404, 410]);
        res.status(200).json({ ok: true });
    },
});
