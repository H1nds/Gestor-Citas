import { adminDb } from './firebaseAdmin.js';

const tokenDoc = (uid: string) => adminDb().collection('google_calendar_tokens').doc(uid);

export async function saveRefreshToken(uid: string, refreshToken: string, scope: string) {
    await tokenDoc(uid).set({ refresh_token: refreshToken, scope, createdAt: Date.now() });
}

export async function getRefreshToken(uid: string): Promise<string | null> {
    const token = (await tokenDoc(uid).get()).get('refresh_token');
    return typeof token === 'string' && token ? token : null;
}

export async function deleteRefreshToken(uid: string) {
    await tokenDoc(uid).delete();
}
