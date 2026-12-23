type Props = { busy: boolean; label: string; onCancel: () => void };

export default function FormFoot({ busy, label, onCancel }: Props) {
    return (
        <div className="sheet-foot">
            <button type="button" onClick={onCancel} className="btn btn-quiet">Cancelar</button>
            <button type="submit" disabled={busy} className="btn btn-primary flex-1">{busy ? 'Guardando…' : label}</button>
        </div>
    );
}
