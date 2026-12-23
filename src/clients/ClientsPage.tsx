import { useMemo, useState } from 'react';
import { PiPhone, PiWhatsappLogo } from 'react-icons/pi';
import { useAccess } from '@/access/access';
import Details from '@/components/Details';
import { EmptyState, ListSkeleton, LoadError, MoreButton } from '@/components/ListState';
import RecordActions from '@/components/RecordActions';
import Screen from '@/components/Screen';
import SearchInput from '@/components/SearchInput';
import Sheet from '@/components/Sheet';
import { clients } from '@/data/stores';
import { errorText } from '@/lib/api';
import { confirmAction } from '@/lib/confirm';
import { formatDay } from '@/lib/dates';
import { fullName, searchable, whatsappUrl } from '@/lib/format';
import { toast } from '@/lib/toast';
import type { Client } from '@/types';
import ClientForm from './ClientForm';

const PAGE = 60;

const reminder = (c: Client) =>
    `Hola ${c.nombres} 👋, te saludamos de Luna Beauty Studio.\n\nTe escribimos para recordarte tu cita pendiente con nosotros. ¡Te esperamos! 💅✨`;

export default function ClientsPage() {
    const { items, status } = clients.use();
    const [search, setSearch] = useState('');
    const [shown, setShown] = useState(PAGE);
    const [selected, setSelected] = useState<Client | null>(null);
    const [form, setForm] = useState<{ client?: Client } | null>(null);

    const visible = useMemo(() => {
        const q = searchable(search.trim());
        return items
            .filter((c) => !q || searchable(fullName(c), c.dni, c.phone).includes(q))
            .sort((a, b) => fullName(a).localeCompare(fullName(b), 'es'));
    }, [items, search]);

    return (
        <Screen
            title="Clientes"
            subtitle={status === 'ready' && (items.length === 1 ? '1 persona registrada' : `${items.length} personas registradas`)}
            action={{ label: 'Nuevo cliente', onClick: () => setForm({}) }}
        >
            <SearchInput value={search} onChange={setSearch} placeholder="Nombre, DNI o celular" />
            <div className="mt-5">
                {status === 'loading' && <ListSkeleton />}
                {status === 'error' && <LoadError onRetry={clients.retry} />}
                {status === 'ready' && visible.length === 0 && (
                    search
                        ? <EmptyState title="Sin resultados" body={`Nadie coincide con “${search}”.`} />
                        : <EmptyState title="Aún no hay clientes" body="Regístralos aquí o directamente al crear una cita." />
                )}
                {visible.length > 0 && (
                    <ul className="rows arrive">
                        {visible.slice(0, shown).map((c) => (
                            <li key={c.id} className="flex items-center">
                                <button type="button" onClick={() => setSelected(c)} className="row min-w-0 flex-1">
                                    <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gold-100 font-display text-gold-700">
                                        {c.nombres.charAt(0)}{c.apellidos?.charAt(0)}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate font-semibold">{fullName(c)}</span>
                                        <span className="block text-sm text-ink-soft">{c.phone || 'Sin celular'}</span>
                                    </span>
                                </button>
                                {c.phone && (
                                    <a href={whatsappUrl(c.phone, reminder(c))} target="_blank" rel="noopener noreferrer" aria-label={`Escribir por WhatsApp a ${fullName(c)}`} className="icon-btn mr-3 text-2xl text-ok hover:bg-ok-soft">
                                        <PiWhatsappLogo />
                                    </a>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
                <MoreButton remaining={visible.length - shown} onClick={() => setShown(shown + PAGE)} />
            </div>

            <Sheet open={selected !== null} onClose={() => setSelected(null)} title="Cliente">
                {selected && (
                    <ClientDetail
                        client={selected}
                        onClose={() => setSelected(null)}
                        onEdit={() => {
                            setForm({ client: selected });
                            setSelected(null);
                        }}
                    />
                )}
            </Sheet>

            <Sheet protect open={form !== null} onClose={() => setForm(null)} title={form?.client ? 'Editar cliente' : 'Nuevo cliente'}>
                {form && <ClientForm client={form.client} onCancel={() => setForm(null)} onSaved={() => setForm(null)} />}
            </Sheet>
        </Screen>
    );
}

function ClientDetail({ client, onEdit, onClose }: { client: Client; onEdit: () => void; onClose: () => void }) {
    const { can } = useAccess();

    const onDelete = async () => {
        const ok = await confirmAction({ title: '¿Eliminar cliente?', body: `${fullName(client)} saldrá de la lista. Sus citas anteriores se conservan.`, action: 'Eliminar cliente' });
        if (!ok) return;
        try {
            await clients.remove(client.id);
            toast('Cliente eliminado');
            onClose();
        } catch (err) {
            toast(errorText(err), 'error');
        }
    };

    return (
        <>
            <div className="sheet-body">
                <p className="text-lg font-semibold">{fullName(client)}</p>
                {client.phone && (
                    <div className="mt-4 grid grid-cols-2 gap-3">
                        <a href={whatsappUrl(client.phone, reminder(client))} target="_blank" rel="noopener noreferrer" className="btn bg-ok-soft px-3 text-ok">
                            <PiWhatsappLogo className="text-xl" /> WhatsApp
                        </a>
                        <a href={`tel:${client.phone}`} className="btn btn-quiet px-3"><PiPhone className="text-xl" /> Llamar</a>
                    </div>
                )}
                <div className="mt-3">
                    <Details rows={[['DNI', client.dni], ['Celular', client.phone || 'Sin celular'], ['Registro', client.createdAt && formatDay(client.createdAt.slice(0, 10))]]} />
                </div>
            </div>
            <RecordActions onEdit={onEdit} onDelete={can('canDeleteClients') ? onDelete : undefined} />
        </>
    );
}
