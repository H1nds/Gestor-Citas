import { cert, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { env } from './env.js';

function app(): App {
    const [existing] = getApps();
    if (existing) return existing;
    return initializeApp({ credential: cert(JSON.parse(env('FIREBASE_SERVICE_ACCOUNT'))) });
}

export const adminAuth = () => getAuth(app());
export const adminDb = () => getFirestore(app());
