import { useSyncExternalStore } from 'react';
import {
    addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, updateDoc,
    type DocumentData, type Unsubscribe, type UpdateData,
} from 'firebase/firestore';
import { db } from '@/config/firestore';
import { requireConnection } from '@/lib/api';

type State<T> = { items: T[]; status: 'loading' | 'ready' | 'error' };

const stops = new Set<() => void>();

/** Cierra todas las escuchas. Hay que llamarlo antes de cerrar la sesión. */
export const stopCollections = () => stops.forEach((stop) => stop());

/**
 * Colección en vivo compartida por toda la app: una sola escucha aunque varias
 * pantallas la usen, y sin recargar al cambiar de sección.
 */
export function liveCollection<T extends { id: string }>(name: string, orderField: string, direction: 'asc' | 'desc') {
    const loading: State<T> = { items: [], status: 'loading' };
    let state = loading;
    let unsubscribe: Unsubscribe | null = null;
    const listeners = new Set<() => void>();

    const set = (next: State<T>) => {
        state = next;
        listeners.forEach((notify) => notify());
    };

    const start = () => {
        unsubscribe ??= onSnapshot(
            query(collection(db, name), orderBy(orderField, direction)),
            (snap) => set({ items: snap.docs.map((d) => ({ ...d.data(), id: d.id }) as T), status: 'ready' }),
            (err) => {
                console.error(`No se pudo leer ${name}:`, err.code);
                unsubscribe = null;
                set({ items: [], status: 'error' });
            },
        );
    };

    stops.add(() => {
        unsubscribe?.();
        unsubscribe = null;
        state = loading;
    });

    const subscribe = (notify: () => void) => {
        listeners.add(notify);
        start();
        return () => void listeners.delete(notify);
    };

    return {
        use: () => useSyncExternalStore(subscribe, () => state),
        retry: () => {
            set(loading);
            start();
        },
        add: async (data: Omit<T, 'id'>) => {
            requireConnection();
            return (await addDoc(collection(db, name), data)).id;
        },
        update: async (id: string, data: UpdateData<DocumentData>) => {
            requireConnection();
            await updateDoc(doc(db, name, id), data);
        },
        remove: async (id: string) => {
            requireConnection();
            await deleteDoc(doc(db, name, id));
        },
    };
}
