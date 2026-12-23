import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth, adminDb } from './firebaseAdmin.js';
import { HttpError, type Req } from './http.js';

export type Staff = { uid: string };

// Debe coincidir con src/config/adminConfig.ts y firestore.rules
const ADMIN_EMAIL = 'lunaspamoq@gmail.com';

export async function requireStaff(req: Req): Promise<Staff> {
    const token = /^Bearer (\S+)$/.exec(req.headers.authorization ?? '')?.[1];
    if (!token) throw new HttpError(401, 'unauthenticated', 'Inicia sesión para continuar.');

    // Fuera del try: si falta la credencial del servidor es un 500, no una sesión caducada.
    const auth = adminAuth();
    let user: DecodedIdToken;
    try {
        user = await auth.verifyIdToken(token);
    } catch {
        throw new HttpError(401, 'unauthenticated', 'Tu sesión caducó. Vuelve a entrar.');
    }

    const email = user.email_verified ? user.email?.toLowerCase() : undefined;
    const allowed = email && (email === ADMIN_EMAIL || (await adminDb().doc(`empleados/${email}`).get()).exists);
    if (!allowed) throw new HttpError(403, 'forbidden', 'Tu cuenta no tiene acceso.');
    return { uid: user.uid };
}
