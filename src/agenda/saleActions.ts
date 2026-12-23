import { addSale, sales, totalOf, updateSale, type SaleInput } from '@/data/stores';
import { ApiError, calendar, errorText } from '@/lib/api';
import { money } from '@/lib/format';
import { toast } from '@/lib/toast';
import type { Sale } from '@/types';

/** La cita ya está guardada: un fallo del calendario se avisa, pero no la deshace. */
async function reportCalendar(request: Promise<unknown>, problem: string, isAdmin: boolean) {
    try {
        await request;
    } catch (err) {
        if (!(err instanceof ApiError) || err.code !== 'not_connected') toast(`${problem} ${errorText(err)}`, 'warn');
        // Solo la administradora vincula su calendario; al equipo no le toca este aviso.
        else if (isAdmin) toast('Cita guardada, sin aviso en Google Calendar: conéctalo en Ajustes.', 'warn');
    }
}

export async function saveSale(input: SaleInput, existing: Sale | undefined, isAdmin: boolean) {
    let saleId = existing?.id;
    if (saleId) await updateSale(saleId, input);
    else saleId = await addSale(input);

    toast('Cita guardada');
    void reportCalendar(
        calendar.save({
            saleId,
            dateService: input.dateService,
            title: `Cita — ${input.serviceType}`,
            description: `Total: ${money(totalOf(input))}`,
        }).then(({ created }) => {
            // Las citas de la versión anterior tienen en el calendario un evento que ya no podemos ubicar.
            if (existing && created) toast('Se agregó a Google Calendar. Si ya tenías esta cita allí, borra la anterior.', 'warn');
        }),
        'La cita se guardó, pero no llegó a Google Calendar.',
        isAdmin,
    );
}

export async function deleteSale(sale: Sale) {
    await sales.remove(sale.id);
    toast('Cita eliminada');
    void reportCalendar(calendar.remove(sale.id), 'La cita se eliminó, pero su aviso sigue en Google Calendar.', false);
}
