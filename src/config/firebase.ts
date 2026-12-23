import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

// Estos valores son públicos por diseño: identifican el proyecto, no dan acceso.
// El acceso lo controlan firestore.rules y Firebase Authentication.
export const app = initializeApp({
    apiKey: 'AIzaSyAxK_CRcRKt_xQCFgLSzXhDmvsVdLt8CkI',
    authDomain: 'lorena-ventas.firebaseapp.com',
    projectId: 'lorena-ventas',
    storageBucket: 'lorena-ventas.firebasestorage.app',
    messagingSenderId: '754425739068',
    appId: '1:754425739068:web:4541797362d5d699be5039',
});

export const auth = getAuth(app);
