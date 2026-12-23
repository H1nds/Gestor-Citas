import type { ReactNode } from 'react';
import SearchInput from './SearchInput';

export type PickerOption = { id: string; title: string; meta?: string };

type Props = {
    query: string;
    onQuery: (query: string) => void;
    placeholder: string;
    options: PickerOption[];
    onPick: (id: string) => void;
    empty?: string;
    /** Acción extra al pie, por ejemplo crear lo que no existe. */
    children?: ReactNode;
};

/** Buscador con los resultados debajo, dentro del formulario: nada flota ni tapa otros campos. */
export default function Picker({ query, onQuery, placeholder, options, onPick, empty, children }: Props) {
    return (
        <div
            onKeyDown={(e) => {
                if (e.key !== 'Enter' || !(e.target instanceof HTMLInputElement)) return;
                e.preventDefault(); // Enter elige el primer resultado, no envía el formulario
                if (query && options[0]) onPick(options[0].id);
            }}
        >
            <SearchInput value={query} onChange={onQuery} placeholder={placeholder} />
            {options.length > 0 && (
                <ul className="mt-2 max-h-60 divide-y divide-mist-200 overflow-y-auto overscroll-contain rounded-xl border border-mist-300">
                    {options.map((o) => (
                        <li key={o.id}>
                            <button type="button" onClick={() => onPick(o.id)} className="row min-h-12 justify-between py-2.5">
                                <span className="min-w-0">{o.title}</span>
                                {o.meta && <span className="shrink-0 text-sm text-ink-soft">{o.meta}</span>}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            {options.length === 0 && empty && <p className="mt-2 px-1 text-sm text-ink-soft">{empty}</p>}
            {children}
        </div>
    );
}

export function Picked({ title, meta, onChange }: { title: string; meta?: string; onChange: () => void }) {
    return (
        <div className="flex min-h-12 items-center justify-between gap-3 rounded-xl bg-mist-200 py-1.5 pl-4 pr-1.5">
            <span className="min-w-0">
                <span className="block font-semibold">{title}</span>
                {meta && <span className="block text-sm text-ink-soft">{meta}</span>}
            </span>
            <button type="button" onClick={onChange} className="btn min-h-11 px-3 text-sm hover:bg-mist-300">Cambiar</button>
        </div>
    );
}
