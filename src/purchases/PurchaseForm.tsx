import { useState } from 'react';
import Field from '@/components/Field';
import FormFoot from '@/components/FormFoot';
import SelectOptions from '@/components/SelectOptions';
import { purchases } from '@/data/stores';
import { dayKey } from '@/lib/dates';
import { money } from '@/lib/format';
import { toast } from '@/lib/toast';
import { useSubmit } from '@/lib/useSubmit';
import type { Purchase } from '@/types';
import { CATEGORIES } from './categories';

export default function PurchaseForm({ purchase, onDone }: { purchase?: Purchase; onDone: () => void }) {
    const [form, setForm] = useState({
        date: purchase?.date ?? dayKey(),
        productName: purchase?.productName ?? '',
        category: purchase?.category ?? CATEGORIES[0],
        supplier: purchase?.supplier ?? '',
        quantity: String(purchase?.quantity ?? 1),
        unitPrice: purchase ? String(purchase.unitPrice) : '',
        notes: purchase?.notes ?? '',
    });
    const patch = (change: Partial<typeof form>) => setForm((f) => ({ ...f, ...change }));
    const quantity = Number(form.quantity);
    const unitPrice = Number(form.unitPrice);
    // Redondeo a céntimos: 3 × 0.1 daría 0.30000000000000004.
    const totalPrice = Math.round(quantity * unitPrice * 100) / 100;

    const { errors, busy, onSubmit } = useSubmit(
        () => ({
            ...(!form.date && { date: 'Elige la fecha.' }),
            ...(!form.productName.trim() && { productName: 'Escribe qué compraste.' }),
            ...(!(quantity > 0) && { quantity: 'Debe ser mayor que 0.' }),
            ...((form.unitPrice === '' || !(unitPrice >= 0)) && { unitPrice: 'Falta el precio.' }),
        }),
        async () => {
            const data = {
                ...form,
                productName: form.productName.trim(),
                supplier: form.supplier.trim(),
                notes: form.notes.trim(),
                quantity,
                unitPrice,
                totalPrice,
            };
            if (purchase) await purchases.update(purchase.id, data);
            else await purchases.add({ ...data, createdAt: new Date().toISOString() });
            toast('Compra guardada');
            onDone();
        },
    );

    return (
        <form noValidate onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
            <div className="sheet-body space-y-5">
                <Field label="Producto o servicio" error={errors.productName}>
                    <input maxLength={200} placeholder="Esmalte rojo" value={form.productName} aria-invalid={Boolean(errors.productName)} onChange={(e) => patch({ productName: e.target.value })} className="control" />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                    <Field label="Precio unitario" error={errors.unitPrice}>
                        <input type="number" inputMode="decimal" min={0} step="any" placeholder="0.00" value={form.unitPrice} aria-invalid={Boolean(errors.unitPrice)} onChange={(e) => patch({ unitPrice: e.target.value })} className="control" />
                    </Field>
                    <Field label="Cantidad" error={errors.quantity}>
                        <input type="number" inputMode="decimal" min={0} step="any" value={form.quantity} aria-invalid={Boolean(errors.quantity)} onChange={(e) => patch({ quantity: e.target.value })} className="control" />
                    </Field>
                </div>
                <p aria-live="polite" className="rounded-xl bg-gold-100 px-4 py-3">Total <strong>{money(totalPrice || 0)}</strong></p>
                <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Fecha" error={errors.date}>
                        <input type="date" value={form.date} aria-invalid={Boolean(errors.date)} onChange={(e) => patch({ date: e.target.value })} className="control" />
                    </Field>
                    <Field label="Categoría">
                        <select value={form.category} onChange={(e) => patch({ category: e.target.value })} className="control">
                            <SelectOptions options={CATEGORIES} current={form.category} />
                        </select>
                    </Field>
                </div>
                <Field label="Proveedor" hint="Opcional">
                    <input maxLength={200} value={form.supplier} onChange={(e) => patch({ supplier: e.target.value })} className="control" />
                </Field>
                <Field label="Notas" hint="Opcional">
                    <textarea rows={2} maxLength={2000} value={form.notes} onChange={(e) => patch({ notes: e.target.value })} className="control resize-none" />
                </Field>
            </div>
            <FormFoot busy={busy} label={purchase ? 'Guardar cambios' : 'Guardar compra'} onCancel={onDone} />
        </form>
    );
}
