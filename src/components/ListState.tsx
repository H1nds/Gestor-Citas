import type { ReactNode } from 'react';

/** Hueco con la forma de la lista mientras llegan los datos. */
export function ListSkeleton() {
    return (
        <div role="status" aria-label="Cargando" className="rows">
            {[70, 55, 80, 60].map((width) => (
                <div key={width} className="row">
                    <span className="skeleton size-11" />
                    <span className="flex-1 space-y-2">
                        <span className="skeleton block h-4" style={{ width: `${width}%` }} />
                        <span className="skeleton block h-3 w-1/3" />
                    </span>
                </div>
            ))}
        </div>
    );
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
    return (
        <div className="rounded-2xl bg-white px-6 py-12 text-center">
            <h2 className="text-xl">{title}</h2>
            <p className="mx-auto mt-1.5 max-w-sm text-ink-soft">{body}</p>
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}

export function LoadError({ onRetry }: { onRetry: () => void }) {
    return (
        <EmptyState
            title="No se pudieron cargar los datos"
            body="Revisa tu conexión. Si el problema sigue, puede que tu cuenta no tenga permiso para ver esta sección."
            action={<button type="button" onClick={onRetry} className="btn btn-primary">Reintentar</button>}
        />
    );
}

/** Un periodo vacío no significa que no haya datos: ofrece salir del filtro. */
export function ShowAllButton({ label, hidden, onClick }: { label: string; hidden: number; onClick: () => void }) {
    if (hidden === 0) return null;
    return <button type="button" onClick={onClick} className="btn btn-primary">{label} ({hidden})</button>;
}

export function MoreButton({ remaining, onClick }: { remaining: number; onClick: () => void }) {
    if (remaining <= 0) return null;
    return (
        <button type="button" onClick={onClick} className="btn btn-quiet mt-4 w-full">
            Ver más ({remaining})
        </button>
    );
}
