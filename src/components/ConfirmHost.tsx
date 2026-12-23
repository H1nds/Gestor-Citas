import { useState, useSyncExternalStore } from 'react';
import { answerConfirm, confirmStore, type ConfirmRequest } from '@/lib/confirm';
import Sheet from './Sheet';

export default function ConfirmHost() {
    const request = useSyncExternalStore(confirmStore.subscribe, confirmStore.get);
    return (
        <Sheet open={request !== null} onClose={() => answerConfirm(false)} title={request?.title ?? ''}>
            {request && <ConfirmBody {...request} />}
        </Sheet>
    );
}

function ConfirmBody({ body, action, typed }: ConfirmRequest) {
    const [text, setText] = useState('');
    const ready = !typed || text.trim().toUpperCase() === typed;
    return (
        <>
            <div className="sheet-body">
                <p className="text-ink-soft">{body}</p>
                {typed && (
                    <label className="mt-4 block">
                        <span className="mb-1.5 block font-medium">Escribe {typed} para continuar</span>
                        <input value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" autoCapitalize="characters" className="control" />
                    </label>
                )}
            </div>
            <div className="sheet-foot">
                <button type="button" onClick={() => answerConfirm(false)} className="btn btn-quiet flex-1">Cancelar</button>
                <button type="button" disabled={!ready} onClick={() => answerConfirm(true)} className="btn btn-danger flex-1">{action}</button>
            </div>
        </>
    );
}
