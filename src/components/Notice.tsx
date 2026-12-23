import type { ReactNode } from 'react';
import Sky from './Sky';

/** Mensaje a pantalla completa para quien todavía no puede entrar. */
export default function Notice({ title, children }: { title: string; children: ReactNode }) {
    return (
        <Sky className="flex min-h-dvh items-center justify-center p-6">
            <main className="w-full max-w-sm text-center">
                <img src="/luna-dark.webp" alt="" width={560} height={468} className="mx-auto w-36" />
                <h1 className="mt-6 text-3xl">{title}</h1>
                <div className="mt-3 text-white/80">{children}</div>
            </main>
        </Sky>
    );
}
