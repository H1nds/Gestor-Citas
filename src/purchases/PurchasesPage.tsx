import { useMemo, useState } from 'react';
import { useAccess } from '@/access/access';
import Details from '@/components/Details';
import { EmptyState, ListSkeleton, LoadError, MoreButton, ShowAllButton } from '@/components/ListState';
import RecordActions from '@/components/RecordActions';
import Screen from '@/components/Screen';
import SearchInput from '@/components/SearchInput';
import Segmented from '@/components/Segmented';
import Sheet from '@/components/Sheet';
import { purchases } from '@/data/stores';
import { errorText } from '@/lib/api';
import { confirmAction } from '@/lib/confirm';
import { formatDay, formatShortDay, inPeriod, type Period } from '@/lib/dates';
import { money, searchable } from '@/lib/format';
import { toast } from '@/lib/toast';
import type { Purchase } from '@/types';
import PurchaseForm from './PurchaseForm';

const PERIODS = [
    { key: 'week', label: 'Semana' },
    { key: 'month', label: 'Mes' },
    { key: 'year', label: 'Año' },
    { key: 'all', label: 'Todo' },
] as const satisfies readonly { key: Period; label: string }[];

type PurchasePeriod = (typeof PERIODS)[number]['key'];

const SPENT_IN: Record<PurchasePeriod, string> = { week: 'esta semana', month: 'este mes', year: 'este año', all: 'en total' };
const ALL = '';
const PAGE = 60;

export default function PurchasesPage() {
    const { items, status } = purchases.use();
    const [period, setPeriod] = useState<PurchasePeriod>('month');
    const [category, setCategory] = useState(ALL);
    const [search, setSearch] = useState('');
    const [shown, setShown] = useState(PAGE);
    const [selected, setSelected] = useState<Purchase | null>(null);
    const [form, setForm] = useState<{ purchase?: Purchase } | null>(null);

    const categories = useMemo(() => [...new Set(items.map((p) => p.category))].sort((a, b) => a.localeCompare(b, 'es')), [items]);
    const visible = useMemo(() => {
        const q = searchable(search.trim());
        return items.filter((p) =>
            inPeriod(p.date, period)
            && (category === ALL || p.category === category)
            && (!q || searchable(p.productName, p.supplier, p.category).includes(q)));
    }, [items, period, category, search]);
    const spent = visible.reduce((sum, p) => sum + p.totalPrice, 0);
    const filtered = category !== ALL || search.trim() !== '';
    const showAll = period !== 'all' && <ShowAllButton label="Ver todas las compras" hidden={items.length} onClick={() => setPeriod('all')} />;

    return (
        <Screen
            title="Compras"
            subtitle={status === 'ready' && <><strong className="font-semibold text-gold-300">{money(spent)}</strong> {SPENT_IN[period]}{filtered && ', con este filtro'}</>}
            action={{ label: 'Nueva compra', onClick: () => setForm({}) }}
        >
            <div className="space-y-3">
                <Segmented label="Periodo" options={PERIODS} value={period} onChange={setPeriod} />
                <div className="grid gap-3 sm:grid-cols-[1fr_16rem]">
                    <SearchInput value={search} onChange={setSearch} placeholder="Producto o proveedor" />
                    <select aria-label="Categoría" value={category} onChange={(e) => setCategory(e.target.value)} className="control">
                        <option value={ALL}>Todas las categorías</option>
                        {categories.map((c) => <option key={c}>{c}</option>)}
                    </select>
                </div>
            </div>

            <div className="mt-5">
                {status === 'loading' && <ListSkeleton />}
                {status === 'error' && <LoadError onRetry={purchases.retry} />}
                {status === 'ready' && visible.length === 0 && (
                    filtered
                        ? <EmptyState title="Sin resultados" body="Ninguna compra coincide. Prueba con otro periodo o categoría." action={showAll} />
                        : <EmptyState title={`No hay compras ${SPENT_IN[period]}`} body="Usa “Nueva compra” para registrar un gasto." action={showAll} />
                )}
                {visible.length > 0 && (
                    <ul className="rows arrive">
                        {visible.slice(0, shown).map((p) => (
                            <li key={p.id}>
                                <button type="button" onClick={() => setSelected(p)} className="row">
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate font-semibold">{p.productName}</span>
                                        <span className="block truncate text-sm text-ink-soft">{formatShortDay(p.date)}, {p.category}</span>
                                    </span>
                                    <span className="shrink-0 font-semibold">{money(p.totalPrice)}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
                <MoreButton remaining={visible.length - shown} onClick={() => setShown(shown + PAGE)} />
            </div>

            <Sheet open={selected !== null} onClose={() => setSelected(null)} title="Compra">
                {selected && (
                    <PurchaseDetail
                        purchase={selected}
                        onClose={() => setSelected(null)}
                        onEdit={() => {
                            setForm({ purchase: selected });
                            setSelected(null);
                        }}
                    />
                )}
            </Sheet>

            <Sheet protect open={form !== null} onClose={() => setForm(null)} title={form?.purchase ? 'Editar compra' : 'Nueva compra'}>
                {form && <PurchaseForm purchase={form.purchase} onDone={() => setForm(null)} />}
            </Sheet>
        </Screen>
    );
}

function PurchaseDetail({ purchase: p, onEdit, onClose }: { purchase: Purchase; onEdit: () => void; onClose: () => void }) {
    const { can } = useAccess();

    const onDelete = async () => {
        const ok = await confirmAction({ title: '¿Eliminar la compra?', body: `Se descontarán ${money(p.totalPrice)} del gasto registrado. No se puede deshacer.`, action: 'Eliminar compra' });
        if (!ok) return;
        try {
            await purchases.remove(p.id);
            toast('Compra eliminada');
            onClose();
        } catch (err) {
            toast(errorText(err), 'error');
        }
    };

    return (
        <>
            <div className="sheet-body">
                <p className="text-lg font-semibold">{p.productName}</p>
                <Details
                    rows={[
                        ['Total', money(p.totalPrice)],
                        ['Cantidad', p.quantity],
                        ['Precio unitario', money(p.unitPrice)],
                        ['Fecha', formatDay(p.date)],
                        ['Categoría', p.category],
                        ['Proveedor', p.supplier],
                        ['Notas', p.notes],
                    ]}
                />
            </div>
            <RecordActions onEdit={onEdit} onDelete={can('canDeletePurchases') ? onDelete : undefined} />
        </>
    );
}
