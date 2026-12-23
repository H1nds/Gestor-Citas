type Props<K extends string> = {
    label: string;
    options: readonly { key: K; label: string }[];
    value: K;
    onChange: (key: K) => void;
};

/** Filtros de una sola opción. La pastilla se desliza hasta la elegida. */
export default function Segmented<K extends string>({ label, options, value, onChange }: Props<K>) {
    const index = options.findIndex((o) => o.key === value);
    return (
        <div role="group" aria-label={label} className="relative flex rounded-xl bg-mist-200 p-1">
            <span
                className="absolute inset-y-1 left-1 rounded-lg bg-white shadow-sm transition-transform duration-200 ease-out"
                style={{ width: `calc((100% - 0.5rem) / ${options.length})`, transform: `translateX(${index * 100}%)` }}
            />
            {options.map((o) => (
                <button
                    key={o.key}
                    type="button"
                    aria-pressed={o.key === value}
                    onClick={() => onChange(o.key)}
                    className={`relative min-h-10 min-w-0 flex-1 rounded-lg text-[clamp(0.75rem,3.6vw,0.875rem)] font-medium transition-colors duration-200 ${o.key === value ? 'text-ink' : 'text-ink-soft'}`}
                >
                    {o.label}
                </button>
            ))}
        </div>
    );
}
