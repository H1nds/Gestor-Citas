import { CALENDAR_SCOPE, oauthClient, stateKey } from '../_lib/google.js';
import type { Req, Res } from '../_lib/http.js';
import { clearStateCookie, readState } from '../_lib/oauthState.js';
import { saveRefreshToken } from '../_lib/tokenStore.js';

async function link(req: Req): Promise<'conectado' | 'cancelado' | 'error'> {
    const { code, state, error } = req.query;
    if (error) return 'cancelado';

    const uid = readState(state, req.headers.cookie, stateKey());
    if (!uid || typeof code !== 'string') return 'error';

    const { tokens } = await oauthClient().getToken(code);
    // En la pantalla de Google se puede desmarcar el permiso del calendario.
    if (!tokens.refresh_token || !tokens.scope?.split(' ').includes(CALENDAR_SCOPE)) return 'error';

    await saveRefreshToken(uid, tokens.refresh_token, tokens.scope);
    return 'conectado';
}

/** URL registrada en Google Cloud (GOOGLE_REDIRECT_URI). Es la única ruta sin sesión: la protege `state`. */
export default async function handler(req: Req, res: Res) {
    const result = await link(req).catch((err: unknown) => {
        console.error('callback de Google', err instanceof Error ? err.message : 'error');
        return 'error';
    });
    const front = process.env.FRONTEND_SUCCESS_REDIRECT || '/';
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Set-Cookie', clearStateCookie);
    res.writeHead(302, { Location: `${front}${front.includes('?') ? '&' : '?'}calendar=${result}` });
    res.end();
}
