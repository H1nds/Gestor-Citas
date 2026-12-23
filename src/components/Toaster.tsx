import { useEffect, useRef, useSyncExternalStore } from 'react';
import { PiCheckCircleFill, PiWarningCircleFill, PiX } from 'react-icons/pi';
import { dismissToast, toastStore } from '@/lib/toast';

const ICONS = {
    ok: <PiCheckCircleFill className="text-[#8FD0B0]" />,
    warn: <PiWarningCircleFill className="text-gold-300" />,
    error: <PiWarningCircleFill className="text-[#F2A3B3]" />,
};

export default function Toaster() {
    const toasts = useSyncExternalStore(toastStore.subscribe, toastStore.get);
    const ref = useRef<HTMLDivElement>(null);
    const latest = toasts.at(-1)?.id;

    // Reabrir el popover lo coloca encima de cualquier hoja modal abierta.
    useEffect(() => {
        const el = ref.current;
        if (!el?.showPopover) return;
        if (el.matches(':popover-open')) el.hidePopover();
        if (latest) el.showPopover();
    }, [latest]);

    return (
        <div ref={ref} popover="manual" role="status" aria-live="polite" className="toasts on-night">
            {toasts.map((t) => (
                <div key={t.id} className="toast" data-leaving={t.leaving || undefined}>
                    <span className="mt-0.5 text-xl">{ICONS[t.tone]}</span>
                    <p className="flex-1 leading-snug">{t.text}</p>
                    <button type="button" onClick={() => dismissToast(t.id)} aria-label="Cerrar aviso" className="-m-2 p-3 text-white/70">
                        <PiX />
                    </button>
                </div>
            ))}
        </div>
    );
}
