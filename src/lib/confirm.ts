export type ConfirmRequest = {
    title: string;
    body: string;
    action: string;
    /** Palabra que hay que escribir para habilitar el botón. */
    typed?: string;
    resolve: (ok: boolean) => void;
};

let request: ConfirmRequest | null = null;
const listeners = new Set<() => void>();

const set = (next: ConfirmRequest | null) => {
    request = next;
    listeners.forEach((notify) => notify());
};

export const confirmAction = (options: Omit<ConfirmRequest, 'resolve'>) =>
    new Promise<boolean>((resolve) => {
        request?.resolve(false);
        set({ ...options, resolve });
    });

export function answerConfirm(ok: boolean) {
    request?.resolve(ok);
    set(null);
}

export const confirmStore = {
    subscribe: (notify: () => void) => {
        listeners.add(notify);
        return () => void listeners.delete(notify);
    },
    get: () => request,
};
