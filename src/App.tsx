import { lazy, Suspense, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import Splash from './components/Splash';
import Toaster from './components/Toaster';
import { auth } from './config/firebase';
import Login from './pages/Login';

// Firestore y las secciones se descargan aparte: el inicio de sesión no las necesita.
const Workspace = lazy(() => import('./pages/Workspace'));

export default function App() {
    const [user, setUser] = useState<User | null>();

    useEffect(() => onAuthStateChanged(auth, setUser), []);

    return (
        <>
            {user === undefined ? <Splash /> : user ? (
                <Suspense fallback={<Splash />}>
                    <Workspace key={user.uid} user={user} />
                </Suspense>
            ) : <Login />}
            <Toaster />
        </>
    );
}
