import { PiPencilSimple, PiTrash } from 'react-icons/pi';

/** Pie de una ficha. Cada botón aparece solo si la cuenta tiene ese permiso. */
export default function RecordActions({ onEdit, onDelete }: { onEdit?: () => void; onDelete?: () => void }) {
    if (!onEdit && !onDelete) return null;
    return (
        <div className="sheet-foot">
            {onDelete && <button type="button" onClick={onDelete} className="btn btn-danger flex-1"><PiTrash className="text-xl" /> Eliminar</button>}
            {onEdit && <button type="button" onClick={onEdit} className="btn btn-primary flex-1"><PiPencilSimple className="text-xl" /> Editar</button>}
        </div>
    );
}
