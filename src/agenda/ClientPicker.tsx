import { useState } from 'react';
import { PiUserPlus } from 'react-icons/pi';
import Picker, { Picked } from '@/components/Picker';
import { clients } from '@/data/stores';
import { fullName, searchable } from '@/lib/format';
import type { SaleClient } from '@/types';

type Props = {
    value?: SaleClient;
    onChange: (client: SaleClient | undefined) => void;
    onRegister: (dni: string) => void;
};

const MAX_RESULTS = 6;

export default function ClientPicker({ value, onChange, onRegister }: Props) {
    const { items } = clients.use();
    const [query, setQuery] = useState('');

    if (value) return <Picked title={fullName(value)} meta={`DNI ${value.dni}`} onChange={() => onChange(undefined)} />;

    const q = searchable(query.trim());
    const matches = q ? items.filter((c) => searchable(fullName(c), c.dni, c.phone).includes(q)).slice(0, MAX_RESULTS) : [];
    const isDni = /^\d{8}$/.test(q);
    const isNew = isDni && !items.some((c) => c.dni === q);

    const pick = (id: string) => {
        const client = items.find((c) => c.id === id)!;
        onChange({ id, dni: client.dni, nombres: fullName(client), apellidos: '' });
        setQuery('');
    };

    return (
        <Picker
            query={query}
            onQuery={setQuery}
            placeholder="Nombre, DNI o celular"
            options={matches.map((c) => ({ id: c.id, title: fullName(c), meta: c.dni }))}
            onPick={pick}
            empty={q && !isNew ? 'Nadie coincide. Para registrar a alguien, escribe los 8 dígitos de su DNI.' : undefined}
        >
            {isNew && (
                <button type="button" onClick={() => onRegister(q)} className="btn btn-quiet mt-2 w-full">
                    <PiUserPlus className="text-xl" /> Registrar DNI {q}
                </button>
            )}
        </Picker>
    );
}
