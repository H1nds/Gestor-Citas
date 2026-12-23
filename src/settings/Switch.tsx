type Props = { label: string; checked: boolean; onChange: (checked: boolean) => void };

export default function Switch({ label, checked, onChange }: Props) {
    return (
        <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex min-h-14 w-full items-center justify-between gap-4 text-left">
            {label}
            <span className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200 ${checked ? 'bg-ok' : 'bg-[#8B86A3]'}`}>
                <span className={`absolute left-1 top-1 size-5 rounded-full bg-white transition-transform duration-200 ease-out ${checked ? 'translate-x-5' : ''}`} />
            </span>
        </button>
    );
}
