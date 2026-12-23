import { cert, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

function app(): App {
    const [existing] = getApps();
    if (existing) return existing;
    const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT;
    if (!serviceAccount) throw new Error('Falta la variable FIREBASE_SERVICE_ACCOUNT');
    return initializeApp({ credential: cert(JSON.parse(serviceAccount)) });
}

export const adminAuth = () => getAuth(app());
export const adminDb = () => getFirestore(app());
