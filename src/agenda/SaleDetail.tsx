import { PiWhatsappLogo } from 'react-icons/pi';
import { useAccess } from '@/access/access';
import Details from '@/components/Details';
import RecordActions from '@/components/RecordActions';
import { clients, pendingOf, totalOf } from '@/data/stores';
import { errorText } from '@/lib/api';
import { confirmAction } from '@/lib/confirm';
import { formatDay, timeParts } from '@/lib/dates';
import { fullName, money, whatsappUrl } from '@/lib/format';
import { toast } from '@/lib/toast';
import type { Sale } from '@/types';
import { deleteSale } from './saleActions';

type Props = { sale: Sale; onEdit: () => void; onClose: () => void };

export default function SaleDetail({ sale, onEdit, onClose }: Props) {
    const { can } = useAccess();
    const phone = clients.use().items.find((c) => c.id === sale.client?.id)?.phone;
    const time = timeParts(sale.dateService);
    const when = `${formatDay(sale.dateService.slice(0, 10))}${time ? `, ${time.clock} ${time.period}` : ''}`;
    const reminder = `Hola ${sale.client?.nombres.split(' ')[0]} 👋, te saludamos de Luna Beauty Studio.\n\nTe recordamos tu cita de ${sale.serviceType}: ${when}. ¡Te esperamos! 💅✨`;

    const onDelete = async () => {
        const ok = await confirmAction({ title: '¿Eliminar la cita?', body: 'También se quitará de Google Calendar. No se puede deshacer.', action: 'Eliminar cita' });
        if (!ok) return;
        try {
            await deleteSale(sale);
            onClose();
        } catch (err) {
            toast(errorText(err), 'error');
        }
    };

    return (
        <>
            <div className="sheet-body">
                <p className="text-lg font-semibold">{sale.client ? fullName(sale.client) : 'Sin cliente'}</p>
                <p className="text-ink-soft">{when}</p>
                {phone && (
                    <a href={whatsappUrl(phone, reminder)} target="_blank" rel="noopener noreferrer" className="btn mt-4 w-full bg-ok-soft text-ok">
                        <PiWhatsappLogo className="text-xl" /> Recordar por WhatsApp
                    </a>
                )}
                <div className="mt-3">
                    <Details
                        rows={[
                            ['Servicio', sale.serviceType],
                            ['Cantidad', sale.quantity > 1 && sale.quantity],
                            ['Total', money(totalOf(sale))],
                            ['Adelanto', Boolean(sale.advance) && money(sale.advance!)],
                            ['Pendiente', sale.advance !== undefined && money(pendingOf(sale))],
                            ['Pago', sale.paymentMethod],
                            ['Ciudad', sale.city],
                            ['Notas', sale.description],
                        ]}
                    />
                </div>
            </div>
            <RecordActions onEdit={can('canEditSales') ? onEdit : undefined} onDelete={can('canDeleteSales') ? onDelete : undefined} />
        </>
    );
}
