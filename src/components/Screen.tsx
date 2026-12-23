import type { ReactNode } from 'react';
import { PiPlus } from 'react-icons/pi';
import Sky from './Sky';

type Props = {
    title: string;
    subtitle?: ReactNode;
    /** Va a la derecha del título, sobre el cielo. */
    aside?: ReactNode;
    action?: { label: string; onClick: () => void };
    children: ReactNode;
};

/** Estructura común de las secciones: cielo con el título, contenido y acción principal. */
export default function Screen({ title, subtitle, aside, action, children }: Props) {
    return (
        <>
            <Sky className="rounded-b-[1.75rem] lg:rounded-3xl">
                <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 pb-7 pt-[calc(1.5rem+env(safe-area-inset-top,0px))] lg:px-9 lg:py-9">
                    <div className="min-w-0">
                        <h1 className="text-[1.75rem] leading-tight lg:text-4xl">{title}</h1>
                        {subtitle && <div className="mt-1.5 text-white/80">{subtitle}</div>}
                    </div>
                    {aside}
                </header>
            </Sky>
            <div className={`mx-auto max-w-6xl px-4 pt-5 lg:px-0 lg:pb-10 ${action ? 'pb-24' : 'pb-8'}`}>{children}</div>
            {action && (
                <button
                    type="button"
                    onClick={action.onClick}
                    className="btn btn-gold fixed bottom-[calc(var(--tabbar)+1rem)] right-4 z-20 min-h-14 shadow-[0_10px_24px_-8px_rgb(20_17_46/0.45)] lg:bottom-8 lg:right-10"
                >
                    <PiPlus className="text-xl" /> {action.label}
                </button>
            )}
        </>
    );
}
