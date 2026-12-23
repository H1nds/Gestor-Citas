import { useEffect, useState, type ReactNode } from 'react';
import { sendEmailVerification, type User } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import Notice from '@/components/Notice';
import Splash from '@/components/Splash';
import { ADMIN_EMAIL, DEFAULT_PERMISSIONS } from '@/config/adminConfig';
import { db } from '@/config/firestore';
import { AccessContext } from './access';
import { toast } from '@/lib/toast';
import { logOut } from './session';

type Membership = 'checking' | 'member' | 'outsider';

/**
 * Decide qué ve cada cuenta. Es solo la parte visible: quien protege los datos
 * de verdad es firestore.rules.
 */
export default function AccessGate({ user, children }: { user: User; children: ReactNode }) {
    const email = user.email?.toLowerCase() ?? '';
    const isAdmin = email === ADMIN_EMAIL;
    const [membership, setMembership] = useState<Membership>(isAdmin ? 'member' : 'checking');
    const [permissions, setPermissions] = useState(DEFAULT_PERMISSIONS);

    useEffect(() => {
        if (isAdmin || !user.emailVerified) return;
        return onSnapshot(
            doc(db, 'empleados', email),
            (snap) => setMembership(snap.exists() ? 'member' : 'outsider'),
            () => setMembership('outsider'),
        );
    }, [email, isAdmin, user.emailVerified]);

    const isMember = user.emailVerified && membership === 'member';
    useEffect(() => {
        if (!isMember) return;
        return onSnapshot(
            doc(db, 'configuracion', 'global'),
            (snap) => setPermissions({ ...DEFAULT_PERMISSIONS, ...snap.data() }),
            (err) => console.error('No se pudieron leer los permisos:', err.code),
        );
    }, [isMember]);

    if (!user.emailVerified) return <VerifyEmail user={user} />;
    if (membership === 'checking') return <Splash />;
    if (membership === 'outsider') {
        return (
            <Notice title="Tu cuenta aún no tiene acceso">
                <p>
                    Entraste como <strong className="break-all">{email}</strong>. Pide a la administradora que agregue este correo en Ajustes, Equipo.
                </p>
                <button type="button" onClick={logOut} className="btn btn-gold mt-6 w-full">Entrar con otra cuenta</button>
            </Notice>
        );
    }

    return (
        <AccessContext value={{ email, isAdmin, permissions, can: (p) => isAdmin || permissions[p] }}>
            {children}
        </AccessContext>
    );
}

function VerifyEmail({ user }: { user: User }) {
    const [sent, setSent] = useState(false);

    const send = async () => {
        try {
            await sendEmailVerification(user);
            setSent(true);
        } catch {
            toast('No se pudo enviar el correo. Espera un minuto e inténtalo otra vez.', 'error');
        }
    };

    const check = async () => {
        await user.reload().catch(() => undefined);
        if (!user.emailVerified) return toast('Todavía no aparece verificado. Abre el enlace del correo.', 'warn');
        await user.getIdToken(true);
        window.location.reload();
    };

    return (
        <Notice title="Verifica tu correo">
            <p>
                Para proteger los datos del salón, confirma que <strong className="break-all">{user.email}</strong> es tuyo.
                {sent && ' Te enviamos un enlace: ábrelo y vuelve aquí.'}
            </p>
            <button type="button" onClick={sent ? check : send} className="btn btn-gold mt-6 w-full">{sent ? 'Ya lo verifiqué' : 'Enviarme el enlace'}</button>
            <button type="button" onClick={logOut} className="btn mt-2 w-full text-white">Entrar con otra cuenta</button>
        </Notice>
    );
}
