import { PiMagnifyingGlass } from 'react-icons/pi';

type Props = { value: string; onChange: (value: string) => void; placeholder: string };

export default function SearchInput({ value, onChange, placeholder }: Props) {
    return (
        <div className="relative">
            <PiMagnifyingGlass aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xl text-ink-soft" />
            <input
                type="search"
                enterKeyHint="search"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                aria-label={placeholder}
                placeholder={placeholder}
                className="control pl-11"
            />
        </div>
    );
}
