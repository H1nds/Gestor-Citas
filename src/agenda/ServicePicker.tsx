import { useState } from 'react';
import { PiPlus } from 'react-icons/pi';
import { useAccess } from '@/access/access';
import Picker, { Picked } from '@/components/Picker';
import { loadServiceCatalog, services } from '@/data/stores';
import { errorText } from '@/lib/api';
import { money, searchable } from '@/lib/format';
import { toast } from '@/lib/toast';

type Props = { value: string; onChange: (name: string, price?: number) => void };

export default function ServicePicker({ value, onChange }: Props) {
    const { items, status } = services.use();
    const { isAdmin } = useAccess();
    const [query, setQuery] = useState('');
    const [busy, setBusy] = useState(false);

    if (value) return <Picked title={value} onChange={() => onChange('')} />;

    const name = query.trim();
    const q = searchable(name);
    const matches = items.filter((s) => searchable(s.name).includes(q));
    const isNew = q !== '' && !items.some((s) => searchable(s.name) === q);

    const run = async (task: () => Promise<unknown>) => {
        setBusy(true);
        try {
            await task();
        } catch (err) {
            toast(errorText(err), 'error');
        } finally {
            setBusy(false);
        }
    };

    const addService = () => run(async () => {
        await services.add({ name, priceBase: 0 });
        onChange(name);
        setQuery('');
    });

    const pick = (id: string) => {
        const service = items.find((s) => s.id === id)!;
        onChange(service.name, service.priceBase || undefined);
        setQuery('');
    };

    return (
        <Picker
            query={query}
            onQuery={setQuery}
            placeholder="Buscar o agregar servicio"
            options={matches.map((s) => ({ id: s.id, title: s.name, meta: s.priceBase > 0 ? money(s.priceBase) : undefined }))}
            onPick={pick}
            empty={status === 'loading' ? 'Cargando servicios…' : status === 'ready' && items.length === 0 ? 'Aún no hay servicios guardados.' : undefined}
        >
            {isNew && (
                <button type="button" disabled={busy} onClick={addService} className="btn btn-quiet mt-2 w-full">
                    <PiPlus className="shrink-0 text-xl" /> <span className="min-w-0 truncate">Agregar “{name}”</span>
                </button>
            )}
            {isAdmin && !q && status === 'ready' && items.length === 0 && (
                <button type="button" disabled={busy} onClick={() => run(loadServiceCatalog)} className="btn btn-quiet mt-2 w-full">
                    {busy ? 'Cargando catálogo…' : 'Cargar el catálogo de Luna'}
                </button>
            )}
        </Picker>
    );
}
