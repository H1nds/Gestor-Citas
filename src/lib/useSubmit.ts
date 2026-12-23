import { useRef, useState, type FormEvent } from 'react';
import { errorText } from './api';
import { toast } from './toast';

type Errors<K extends string> = Partial<Record<K, string>>;

/**
 * Envío de formularios: valida, evita el doble envío y conserva lo escrito si falla.
 * Si algo no es válido, no envía y desplaza la vista hasta el primero.
 */
export function useSubmit<K extends string>(validate: () => Errors<K>, save: () => Promise<unknown>) {
    const [errors, setErrors] = useState<Errors<K>>({});
    const [busy, setBusy] = useState(false);
    const running = useRef(false);

    const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = e.currentTarget;
        if (running.current) return;

        const found = validate();
        setErrors(found);
        if (Object.keys(found).length > 0) {
            requestAnimationFrame(() => form.querySelector('[role="alert"]')?.scrollIntoView({ block: 'center', behavior: 'smooth' }));
            return;
        }

        running.current = true;
        setBusy(true);
        try {
            await save();
        } catch (err) {
            console.error('No se pudo guardar:', err);
            toast(errorText(err), 'error');
        } finally {
            running.current = false;
            setBusy(false);
        }
    };

    return { errors, busy, onSubmit };
}
