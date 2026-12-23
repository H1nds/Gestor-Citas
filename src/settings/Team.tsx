import { useEffect, useState, type FormEvent } from 'react';
import { collection, deleteDoc, doc, onSnapshot, setDoc } from 'firebase/firestore';
import { PiX } from 'react-icons/pi';
import { useAccess } from '@/access/access';
import { db } from '@/config/firestore';
import { errorText } from '@/lib/api';
import { confirmAction } from '@/lib/confirm';
import { toast } from '@/lib/toast';

/** Correos con acceso, además de la administradora. El correo es el id del documento. */
export default function Team() {
    const { email: adminEmail } = useAccess();
    const [members, setMembers] = useState<string[]>([]);
    const [email, setEmail] = useState('');

    useEffect(() => onSnapshot(
        collection(db, 'empleados'),
        (snap) => setMembers(snap.docs.map((d) => d.id)),
        (err) => console.error('No se pudo leer el equipo:', err.code),
    ), []);

    const add = async (e: FormEvent) => {
        e.preventDefault();
        const id = email.trim().toLowerCase();
        if (id === adminEmail) return toast('Ese correo ya es el de la administradora.', 'warn');
        try {
            await setDoc(doc(db, 'empleados', id), { createdAt: new Date().toISOString() });
            setEmail('');
            toast(`${id} ya puede entrar`);
        } catch (err) {
            toast(errorText(err), 'error');
        }
    };

    const remove = async (id: string) => {
        const ok = await confirmAction({ title: '¿Quitar acceso?', body: `${id} no podrá volver a entrar.`, action: 'Quitar acceso' });
        if (!ok) return;
        try {
            await deleteDoc(doc(db, 'empleados', id));
            toast('Acceso retirado');
        } catch (err) {
            toast(errorText(err), 'error');
        }
    };

    return (
        <>
            <p className="text-ink-soft">Solo tú y estos correos pueden entrar.</p>
            {members.length > 0 && (
                <ul className="mt-3 divide-y divide-mist-200">
                    {members.map((id) => (
                        <li key={id} className="flex items-center justify-between gap-3">
                            <span className="min-w-0 break-all">{id}</span>
                            <button type="button" onClick={() => remove(id)} aria-label={`Quitar acceso a ${id}`} className="icon-btn text-ink-soft hover:bg-mist-200"><PiX /></button>
                        </li>
                    ))}
                </ul>
            )}
            <form onSubmit={add} className="mt-4 flex gap-2">
                <input type="email" required autoCapitalize="none" autoComplete="off" aria-label="Correo de la persona" placeholder="correo@ejemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} className="control" />
                <button type="submit" className="btn btn-primary shrink-0">Agregar</button>
            </form>
        </>
    );
}
