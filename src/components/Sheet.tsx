import { Fragment, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { PiX } from 'react-icons/pi';

type Props = {
    open: boolean;
    onClose: () => void;
    title: string;
    /** Los formularios no se cierran al tocar fuera, para no perder lo escrito. */
    protect?: boolean;
    children: ReactNode;
};

const EXIT_MS = 360;
const DISMISS_PX = 120;
const FLICK_PX_PER_MS = 0.5;

/** Hoja modal sobre <dialog>: el navegador se ocupa del foco, de Escape y del botón Atrás de Android. */
export default function Sheet({ open, onClose, title, protect = false, children }: Props) {
    const ref = useRef<HTMLDialogElement>(null);
    const drag = useRef<{ id: number; y: number; at: number } | null>(null);

    // Conserva el contenido mientras dura la animación de salida.
    const [shown, setShown] = useState({ title, children, session: 0, visible: false });
    if (open && (shown.children !== children || shown.title !== title || !shown.visible)) {
        setShown({ title, children, visible: true, session: shown.visible ? shown.session : shown.session + 1 });
    } else if (!open && shown.visible) {
        setShown({ ...shown, visible: false });
    }

    useEffect(() => {
        const dialog = ref.current!;
        if (open) {
            if (!dialog.open) dialog.showModal();
            return;
        }
        if (dialog.open) dialog.close();
        const timer = setTimeout(() => setShown((s) => (s.visible ? s : { ...s, children: null })), EXIT_MS);
        return () => clearTimeout(timer);
    }, [open]);

    const settle = () => {
        drag.current = null;
        ref.current!.style.transition = '';
        ref.current!.style.transform = '';
    };

    const onPointerDown = (e: PointerEvent) => {
        const isSheet = window.matchMedia('(max-width: 767px)').matches;
        if (!isSheet || drag.current || (e.target as Element).closest('button')) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { id: e.pointerId, y: e.clientY, at: e.timeStamp };
        ref.current!.style.transition = 'none';
    };

    const onPointerMove = (e: PointerEvent) => {
        if (drag.current?.id !== e.pointerId) return;
        const dy = e.clientY - drag.current.y;
        ref.current!.style.transform = `translateY(${dy > 0 ? dy : 0}px)`;
    };

    const onPointerUp = (e: PointerEvent) => {
        if (drag.current?.id !== e.pointerId) return;
        const dy = e.clientY - drag.current.y;
        const speed = dy / Math.max(1, e.timeStamp - drag.current.at);
        settle();
        if (dy > DISMISS_PX || (dy > 24 && speed > FLICK_PX_PER_MS)) onClose();
    };

    return (
        <dialog
            ref={ref}
            aria-label={shown.title}
            className="sheet"
            onCancel={(e) => {
                if (e.target !== ref.current) return;
                e.preventDefault();
                onClose();
            }}
            onClose={(e) => {
                if (open && e.target === ref.current) onClose();
            }}
            onClick={(e) => {
                if (!protect && e.target === ref.current) onClose();
            }}
        >
            <header
                className="relative flex shrink-0 touch-none items-center justify-between gap-3 px-5 pb-3 pt-5 md:touch-auto"
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={settle}
            >
                <span className="absolute left-1/2 top-2 h-1 w-9 -translate-x-1/2 rounded-full bg-mist-300 md:hidden" />
                <h2 className="text-2xl">{shown.title}</h2>
                <button type="button" onClick={onClose} aria-label="Cerrar" className="icon-btn -mr-2 text-ink-soft hover:bg-mist-200">
                    <PiX />
                </button>
            </header>
            <Fragment key={shown.session}>{shown.children}</Fragment>
        </dialog>
    );
}
