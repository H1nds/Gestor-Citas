import { useEffect, useState } from 'react';
import { calendar, errorText } from '@/lib/api';
import { confirmAction } from '@/lib/confirm';
import { toast } from '@/lib/toast';

type Status = 'checking' | 'connected' | 'disconnected' | 'unknown';

const TEXT: Record<Status, string> = {
    checking: 'Comprobando la conexión…',
    connected: 'Conectado. Cada cita que guardas aparece en tu calendario, que te avisa a su hora.',
    disconnected: 'Conéctalo para que cada cita aparezca en tu calendario y te avise a su hora.',
    unknown: 'No se pudo comprobar la conexión.',
};

export default function CalendarLink() {
    const [status, setStatus] = useState<Status>('checking');
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        calendar.status().then(
            ({ connected }) => setStatus(connected ? 'connected' : 'disconnected'),
            () => setStatus('unknown'),
        );
    }, []);

    const run = async (task: () => Promise<void>) => {
        setBusy(true);
        try {
            await task();
        } catch (err) {
            toast(errorText(err), 'error');
        } finally {
            setBusy(false);
        }
    };

    const connect = () => run(async () => window.location.assign((await calendar.connect()).url));

    const disconnect = async () => {
        const ok = await confirmAction({ title: '¿Desconectar Google Calendar?', body: 'Las citas nuevas dejarán de avisarte. Las que ya están en tu calendario se quedan.', action: 'Desconectar' });
        if (!ok) return;
        await run(async () => {
            await calendar.disconnect();
            setStatus('disconnected');
            toast('Google Calendar desconectado');
        });
    };

    return (
        <>
            <p role="status" className="text-ink-soft">{TEXT[status]}</p>
            {status === 'connected' && <button type="button" disabled={busy} onClick={disconnect} className="btn btn-quiet mt-4">Desconectar</button>}
            {(status === 'disconnected' || status === 'unknown') && <button type="button" disabled={busy} onClick={connect} className="btn btn-primary mt-4">Conectar Google Calendar</button>}
        </>
    );
}
