import type { ReactNode } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { PiSignOut } from 'react-icons/pi';
import { useAccess } from '@/access/access';
import { logOut } from '@/access/session';
import Screen from '@/components/Screen';
import type { Permission } from '@/config/adminConfig';
import { db } from '@/config/firestore';
import { deleteAllSales } from '@/data/stores';
import { errorText } from '@/lib/api';
import { confirmAction } from '@/lib/confirm';
import { toast } from '@/lib/toast';
import CalendarLink from './CalendarLink';
import Switch from './Switch';
import Team from './Team';

const PERMISSIONS: [Permission, string][] = [
    ['canSeeTotals', 'Ver el resumen y los totales'],
    ['canEditSales', 'Editar citas'],
    ['canDeleteSales', 'Eliminar citas'],
    ['canDeleteClients', 'Eliminar clientes'],
    ['canDeletePurchases', 'Eliminar compras'],
];

export default function SettingsPage() {
    const { email, isAdmin } = useAccess();
    return (
        <Screen title="Ajustes" subtitle={<span className="break-all">{email}</span>}>
            <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
                {!isAdmin && <Panel title="Cuenta del equipo"><p className="text-ink-soft">El calendario, el equipo y los permisos los maneja la administradora desde su cuenta.</p></Panel>}
                {isAdmin && (
                    <>
                        <Panel title="Google Calendar"><CalendarLink /></Panel>
                        <Panel title="Equipo"><Team /></Panel>
                        <Panel title="Qué puede hacer tu equipo"><Permissions /></Panel>
                        <Panel title="Borrar todas las citas"><DeleteEverything /></Panel>
                    </>
                )}
                <button type="button" onClick={logOut} className="btn w-full bg-white hover:bg-mist-200 lg:w-fit"><PiSignOut className="text-xl" /> Cerrar sesión</button>
            </div>
        </Screen>
    );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="min-w-0 rounded-2xl bg-white p-5">
            <h2 className="mb-2 text-xl">{title}</h2>
            {children}
        </section>
    );
}

function Permissions() {
    const { permissions } = useAccess();

    const change = async (key: Permission, value: boolean) => {
        try {
            await setDoc(doc(db, 'configuracion', 'global'), { [key]: value }, { merge: true });
        } catch (err) {
            toast(errorText(err), 'error');
        }
    };

    return (
        <ul className="divide-y divide-mist-200">
            {PERMISSIONS.map(([key, label]) => (
                <li key={key}><Switch label={label} checked={permissions[key]} onChange={(value) => change(key, value)} /></li>
            ))}
        </ul>
    );
}

function DeleteEverything() {
    const onClick = async () => {
        const ok = await confirmAction({
            title: '¿Borrar todas las citas?',
            body: 'Se borrará todo el historial de citas y ventas, y no se puede recuperar. Los clientes y las compras se conservan.',
            action: 'Borrar todo',
            typed: 'BORRAR',
        });
        if (!ok) return;
        try {
            await deleteAllSales();
            toast('Se borraron todas las citas');
        } catch (err) {
            toast(errorText(err), 'error');
        }
    };
    return (
        <>
            <p className="text-ink-soft">Elimina el historial completo de citas y ventas. No hay vuelta atrás.</p>
            <button type="button" onClick={onClick} className="btn btn-danger mt-4">Borrar todas las citas</button>
        </>
    );
}
