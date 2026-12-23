export type Toast = { id: number; tone: 'ok' | 'warn' | 'error'; text: string; leaving: boolean };

const VISIBLE_MS = { ok: 3200, warn: 7000, error: 7000 };
const LEAVE_MS = 240;

let toasts: Toast[] = [];
let nextId = 1;
const listeners = new Set<() => void>();

const set = (next: Toast[]) => {
    toasts = next;
    listeners.forEach((notify) => notify());
};

export function dismissToast(id: number) {
    set(toasts.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    setTimeout(() => set(toasts.filter((t) => t.id !== id)), LEAVE_MS);
}

export function toast(text: string, tone: Toast['tone'] = 'ok') {
    const id = nextId++;
    set([...toasts.slice(-2), { id, tone, text, leaving: false }]);
    setTimeout(() => dismissToast(id), VISIBLE_MS[tone]);
}

export const toastStore = {
    subscribe: (notify: () => void) => {
        listeners.add(notify);
        return () => void listeners.delete(notify);
    },
    get: () => toasts,
};
