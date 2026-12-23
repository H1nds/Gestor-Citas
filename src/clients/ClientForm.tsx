import { useCallback, useEffect, useState } from 'react';
import Field from '@/components/Field';
import FormFoot from '@/components/FormFoot';
import { clients } from '@/data/stores';
import { errorText, lookupDni } from '@/lib/api';
import { fullName, properCase } from '@/lib/format';
import { toast } from '@/lib/toast';
import { useSubmit } from '@/lib/useSubmit';
import type { Client } from '@/types';

type Props = {
    client?: Client;
    /** Al registrar desde una cita, el DNI ya viene escrito y se consulta solo. */
    dni?: string;
    onSaved: (client: Client) => void;
    onCancel: () => void;
};

const DNI = /^\d{8}$/;

export default function ClientForm({ client, dni: initialDni = '', onSaved, onCancel }: Props) {
    const { items } = clients.use();
    const [form, setForm] = useState({
        dni: client?.dni ?? initialDni,
        nombres: client?.nombres ?? '',
        apellidos: client?.apellidos ?? '',
        phone: client?.phone ?? '',
    });
    const [searching, setSearching] = useState(false);
    const patch = (change: Partial<typeof form>) => setForm((f) => ({ ...f, ...change }));

    const search = useCallback(async (dni: string) => {
        setSearching(true);
        try {
            const found = await lookupDni(dni);
            setForm((f) => ({ ...f, nombres: properCase(found.nombres), apellidos: properCase(found.apellidos) }));
        } catch (err) {
            toast(`${errorText(err)} Puedes escribir el nombre a mano.`, 'warn');
        } finally {
            setSearching(false);
        }
    }, []);

    useEffect(() => {
        if (DNI.test(initialDni)) void search(initialDni);
    }, [initialDni, search]);

    const { errors, busy, onSubmit } = useSubmit(
        () => {
            const twin = items.find((c) => c.dni === form.dni && c.id !== client?.id);
            return {
                ...(!DNI.test(form.dni) && { dni: 'El DNI tiene 8 dígitos.' }),
                ...(twin && { dni: `Ese DNI ya es de ${fullName(twin)}.` }),
                ...(!form.nombres.trim() && { nombres: 'Escribe el nombre.' }),
            };
        },
        async () => {
            const data = { dni: form.dni, nombres: form.nombres.trim(), apellidos: form.apellidos.trim(), phone: form.phone };
            if (client) {
                await clients.update(client.id, data);
                onSaved({ ...client, ...data });
            } else {
                const createdAt = new Date().toISOString();
                onSaved({ ...data, createdAt, id: await clients.add({ ...data, createdAt }) });
            }
            toast(client ? 'Cliente actualizado' : 'Cliente registrado');
        },
    );

    return (
        <form noValidate onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
            <div className="sheet-body space-y-5">
                <Field label="DNI" error={errors.dni}>
                    <span className="flex gap-2">
                        <input inputMode="numeric" autoComplete="off" placeholder="8 dígitos" value={form.dni} aria-invalid={Boolean(errors.dni)} onChange={(e) => patch({ dni: e.target.value.replace(/\D/g, '').slice(0, 8) })} className="control" />
                        <button type="button" disabled={!DNI.test(form.dni) || searching} onClick={() => search(form.dni)} className="btn btn-quiet shrink-0">
                            {searching ? 'Buscando…' : 'Buscar datos'}
                        </button>
                    </span>
                </Field>
                <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Nombres" error={errors.nombres}>
                        <input autoComplete="off" maxLength={120} value={form.nombres} aria-invalid={Boolean(errors.nombres)} onChange={(e) => patch({ nombres: e.target.value })} className="control" />
                    </Field>
                    <Field label="Apellidos">
                        <input autoComplete="off" maxLength={120} value={form.apellidos} onChange={(e) => patch({ apellidos: e.target.value })} className="control" />
                    </Field>
                </div>
                <Field label="Celular" hint="Para los recordatorios">
                    <input type="tel" autoComplete="off" maxLength={20} placeholder="912 345 678" value={form.phone} onChange={(e) => patch({ phone: e.target.value.replace(/[^\d+]/g, '') })} className="control" />
                </Field>
            </div>
            <FormFoot busy={busy} label={client ? 'Guardar cambios' : 'Guardar cliente'} onCancel={onCancel} />
        </form>
    );
}
