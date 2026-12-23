import { useState, type FormEvent } from 'react';
import { GoogleAuthProvider, signInWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import { PiEye, PiEyeSlash, PiGoogleLogoBold } from 'react-icons/pi';
import Field from '@/components/Field';
import Sky from '@/components/Sky';
import { auth } from '@/config/firebase';

const ERRORS: Record<string, string> = {
    'auth/invalid-credential': 'El correo o la contraseña no coinciden.',
    'auth/user-not-found': 'El correo o la contraseña no coinciden.',
    'auth/wrong-password': 'El correo o la contraseña no coinciden.',
    'auth/invalid-email': 'Ese correo no está bien escrito.',
    'auth/too-many-requests': 'Demasiados intentos. Espera unos minutos y vuelve a probar.',
    'auth/network-request-failed': 'No hay conexión a internet.',
    'auth/popup-blocked': 'El navegador bloqueó la ventana de Google. Permite las ventanas emergentes y vuelve a probar.',
};
const DISMISSED = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request'];

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [visible, setVisible] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const enter = async (signIn: () => Promise<unknown>) => {
        setBusy(true);
        setError('');
        try {
            await signIn();
        } catch (err) {
            const code = (err as { code?: string }).code ?? '';
            if (!DISMISSED.includes(code)) setError(ERRORS[code] ?? 'No se pudo entrar. Inténtalo de nuevo.');
        } finally {
            setBusy(false);
        }
    };

    const onSubmit = (e: FormEvent) => {
        e.preventDefault();
        void enter(() => signInWithEmailAndPassword(auth, email.trim(), password));
    };

    return (
        <Sky className="flex min-h-dvh flex-col lg:flex-row">
            <div className="flex flex-1 flex-col items-center justify-center px-6 pb-8 pt-[calc(2.5rem+env(safe-area-inset-top,0px))] text-center">
                <img src="/luna-dark.webp" alt="" width={560} height={468} className="moonrise w-44 lg:w-80" />
                <h1 className="mt-5 text-3xl lg:mt-8 lg:text-5xl">Luna Beauty Studio</h1>
            </div>

            <main className="rounded-t-3xl bg-white px-6 pb-[calc(2rem+env(safe-area-inset-bottom,0px))] pt-7 text-ink lg:flex lg:w-[30rem] lg:flex-col lg:justify-center lg:rounded-none lg:px-14">
                <div className="mx-auto w-full max-w-sm">
                    <button type="button" disabled={busy} onClick={() => enter(() => signInWithPopup(auth, new GoogleAuthProvider()))} className="btn btn-primary w-full">
                        <PiGoogleLogoBold className="text-xl" /> Entrar con Google
                    </button>

                    <p className="my-5 text-center text-sm text-ink-soft">o con tu correo</p>

                    <form onSubmit={onSubmit} className="space-y-4">
                        <Field label="Correo">
                            <input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className="control" />
                        </Field>
                        <div className="relative">
                            <Field label="Contraseña">
                                <input type={visible ? 'text' : 'password'} required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="control pr-12" />
                            </Field>
                            <button type="button" aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'} onClick={() => setVisible(!visible)} className="icon-btn absolute bottom-0.5 right-0.5 text-ink-soft">
                                {visible ? <PiEyeSlash /> : <PiEye />}
                            </button>
                        </div>
                        {error && <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 font-medium text-danger">{error}</p>}
                        <button type="submit" disabled={busy} className="btn btn-quiet w-full">{busy ? 'Entrando…' : 'Entrar con correo'}</button>
                    </form>
                </div>
            </main>
        </Sky>
    );
}
