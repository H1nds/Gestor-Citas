import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const TTL_MS = 10 * 60 * 1000;
const NAME = 'luna_oauth';

const sign = (payload: string, key: string) =>
    createHmac('sha256', key).update(`oauth-state:${payload}`).digest('base64url');

const equal = (a: string, b: string) => {
    const [x, y] = [Buffer.from(a), Buffer.from(b)];
    return x.length === y.length && timingSafeEqual(x, y);
};

/**
 * El `state` va firmado y atado a una cookie del navegador que inició el proceso.
 * Sin las dos cosas, un tercero podría vincular su propio calendario a esta cuenta.
 */
export function issueState(uid: string, key: string, now = Date.now()) {
    const nonce = randomBytes(24).toString('base64url');
    const payload = Buffer.from(JSON.stringify({ uid, nonce, exp: now + TTL_MS })).toString('base64url');
    return {
        state: `${payload}.${sign(payload, key)}`,
        cookie: `${NAME}=${nonce}; Path=/api/auth; Max-Age=${TTL_MS / 1000}; HttpOnly; Secure; SameSite=Lax`,
    };
}

export const clearStateCookie = `${NAME}=; Path=/api/auth; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;

export function readState(state: unknown, cookieHeader: string | undefined, key: string, now = Date.now()): string | null {
    if (typeof state !== 'string') return null;
    const [payload, signature] = state.split('.');
    if (!payload || !signature || !equal(signature, sign(payload, key))) return null;

    const { uid, nonce, exp } = JSON.parse(Buffer.from(payload, 'base64url').toString());
    const cookie = new RegExp(`(?:^|;\\s*)${NAME}=([^;]+)`).exec(cookieHeader ?? '')?.[1];
    return cookie && equal(cookie, nonce) && now < exp ? uid : null;
}
