import { useState } from 'react';
import { useAccess } from '@/access/access';
import ClientForm from '@/clients/ClientForm';
import Field from '@/components/Field';
import FormFoot from '@/components/FormFoot';
import SelectOptions from '@/components/SelectOptions';
import Sheet from '@/components/Sheet';
import { localDateTime } from '@/lib/dates';
import { fullName, money } from '@/lib/format';
import { useSubmit } from '@/lib/useSubmit';
import type { Sale, SaleClient } from '@/types';
import ClientPicker from './ClientPicker';
import { saveSale } from './saleActions';
import ServicePicker from './ServicePicker';

const CITIES = ['Moquegua', 'Tacna'];
const PAYMENT_METHODS = ['Efectivo', 'Yape (caja arequipa)', 'Izipay', 'Estilos', 'Transferencia caja Arequipa', 'Transferencia BCP'];

/** Los campos numéricos son texto mientras se escriben, para poder dejarlos vacíos. */
const initialValues = (sale?: Sale) => ({
    dateService: sale ? sale.dateService.slice(0, 16).padEnd(16, 'T00:00') : localDateTime(),
    client: sale?.client as SaleClient | undefined,
    serviceType: sale?.serviceType ?? '',
    description: sale?.description ?? '',
    quantity: String(sale?.quantity ?? 1),
    unitPrice: sale ? String(sale.unitPrice) : '',
    advance: sale?.advance ? String(sale.advance) : '',
    paymentMethod: sale?.paymentMethod ?? PAYMENT_METHODS[0],
    city: sale?.city ?? CITIES[0],
});

export default function SaleForm({ sale, onDone }: { sale?: Sale; onDone: () => void }) {
    const { isAdmin } = useAccess();
    const [form, setForm] = useState(() => initialValues(sale));
    const [newDni, setNewDni] = useState<string | null>(null);
    const patch = (change: Partial<typeof form>) => setForm((f) => ({ ...f, ...change }));

    const quantity = Number(form.quantity);
    const unitPrice = Number(form.unitPrice);
    const advance = Number(form.advance);
    const balance = quantity * unitPrice - advance;

    const { errors, busy, onSubmit } = useSubmit(
        () => ({
            ...(!form.dateService && { dateService: 'Elige la fecha y la hora.' }),
            ...(!form.serviceType && { serviceType: 'Elige un servicio.' }),
            ...(!(quantity > 0) && { quantity: 'Desde 1.' }),
            ...((form.unitPrice === '' || !(unitPrice >= 0)) && { unitPrice: 'Falta el precio.' }),
            ...((!(advance >= 0) || balance < 0) && { advance: 'Supera el total.' }),
        }),
        async () => {
            const { client, ...rest } = form;
            await saveSale({
                ...rest,
                description: form.description.trim(),
                quantity,
                unitPrice,
                advance,
                balance,
                nailer: sale?.nailer ?? '-',
                percentNailer: sale?.percentNailer ?? 0,
                ...(client && { client }),
            }, sale, isAdmin);
            onDone();
        },
    );

    return (
        <>
            <form noValidate onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
                <div className="sheet-body space-y-5">
                    <Field label="Fecha y hora" error={errors.dateService}>
                        <input type="datetime-local" value={form.dateService} aria-invalid={Boolean(errors.dateService)} onChange={(e) => patch({ dateService: e.target.value })} className="control" />
                    </Field>

                    <div>
                        <p className="mb-1.5 flex justify-between font-medium">Cliente <span className="text-sm font-normal text-ink-soft">Opcional</span></p>
                        <ClientPicker value={form.client} onChange={(client) => patch({ client })} onRegister={setNewDni} />
                    </div>

                    <div>
                        <p className="mb-1.5 font-medium">Servicio</p>
                        <ServicePicker value={form.serviceType} onChange={(serviceType, price) => patch({ serviceType, ...(price && { unitPrice: String(price) }) })} />
                        {errors.serviceType && !form.serviceType && <p role="alert" className="mt-1.5 text-sm font-medium text-danger">{errors.serviceType}</p>}
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                        <Field label="Precio" error={errors.unitPrice}>
                            <input type="number" inputMode="decimal" min={0} step="any" placeholder="0.00" value={form.unitPrice} aria-invalid={Boolean(errors.unitPrice)} onChange={(e) => patch({ unitPrice: e.target.value })} className="control" />
                        </Field>
                        <Field label="Cantidad" error={errors.quantity}>
                            <input type="number" inputMode="numeric" min={1} value={form.quantity} aria-invalid={Boolean(errors.quantity)} onChange={(e) => patch({ quantity: e.target.value })} className="control" />
                        </Field>
                        <Field label="Adelanto" error={errors.advance}>
                            <input type="number" inputMode="decimal" min={0} step="any" placeholder="0.00" value={form.advance} aria-invalid={Boolean(errors.advance)} onChange={(e) => patch({ advance: e.target.value })} className="control" />
                        </Field>
                    </div>

                    <p aria-live="polite" className="flex justify-between rounded-xl bg-gold-100 px-4 py-3">
                        <span>Total <strong>{money(quantity * unitPrice || 0)}</strong></span>
                        <span>Pendiente <strong>{money(Math.max(0, balance) || 0)}</strong></span>
                    </p>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <Field label="Método de pago">
                            <select value={form.paymentMethod} onChange={(e) => patch({ paymentMethod: e.target.value })} className="control">
                                <SelectOptions options={PAYMENT_METHODS} current={form.paymentMethod} />
                            </select>
                        </Field>
                        <Field label="Ciudad">
                            <select value={form.city} onChange={(e) => patch({ city: e.target.value })} className="control">
                                <SelectOptions options={CITIES} current={form.city} />
                            </select>
                        </Field>
                    </div>

                    <Field label="Notas" hint="Opcional">
                        <textarea rows={2} maxLength={2000} value={form.description} onChange={(e) => patch({ description: e.target.value })} className="control resize-none" />
                    </Field>
                </div>
                <FormFoot busy={busy} label={sale ? 'Guardar cambios' : 'Guardar cita'} onCancel={onDone} />
            </form>

            <Sheet protect open={newDni !== null} onClose={() => setNewDni(null)} title="Nuevo cliente">
                {newDni !== null && (
                    <ClientForm
                        dni={newDni}
                        onCancel={() => setNewDni(null)}
                        onSaved={(client) => {
                            patch({ client: { id: client.id, dni: client.dni, nombres: fullName(client), apellidos: '' } });
                            setNewDni(null);
                        }}
                    />
                )}
            </Sheet>
        </>
    );
}
