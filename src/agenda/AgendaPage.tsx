import { useMemo, useState } from 'react';
import { useAccess } from '@/access/access';
import { EmptyState, ListSkeleton, LoadError, MoreButton, ShowAllButton } from '@/components/ListState';
import Moon from '@/components/Moon';
import Screen from '@/components/Screen';
import SearchInput from '@/components/SearchInput';
import Segmented from '@/components/Segmented';
import Sheet from '@/components/Sheet';
import { sales, totalOf } from '@/data/stores';
import { dayKey, formatDay, inPeriod, localDateTime, relativeDay, timeParts, type Period } from '@/lib/dates';
import { fullName, money, searchable } from '@/lib/format';
import { useNow } from '@/lib/useNow';
import PaymentBreakdown from '@/summary/PaymentBreakdown';
import type { Sale } from '@/types';
import SaleDetail from './SaleDetail';
import SaleForm from './SaleForm';

const PERIODS = [
    { key: 'upcoming', label: 'Próximas' },
    { key: 'today', label: 'Hoy' },
    { key: 'week', label: 'Semana' },
    { key: 'month', label: 'Mes' },
    { key: 'all', label: 'Todas' },
] as const satisfies readonly { key: Period; label: string }[];

type AgendaPeriod = (typeof PERIODS)[number]['key'];

const EMPTY: Record<AgendaPeriod, string> = {
    upcoming: 'No hay citas próximas',
    today: 'No hay citas para hoy',
    week: 'No hay citas esta semana',
    month: 'No hay citas este mes',
    all: 'Aún no hay citas',
};

const PAGE = 60;

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function groupByDay(list: Sale[]): [day: string, sales: Sale[]][] {
    const days = new Map<string, Sale[]>();
    for (const sale of list) {
        const day = sale.dateService.slice(0, 10);
        const group = days.get(day);
        if (group) group.push(sale);
        else days.set(day, [sale]);
    }
    return [...days];
}

export default function AgendaPage() {
    const { items, status } = sales.use();
    const { can } = useAccess();
    const now = useNow();
    const today = dayKey(now);

    const [period, setPeriod] = useState<AgendaPeriod>('upcoming');
    const [search, setSearch] = useState('');
    const [shown, setShown] = useState(PAGE);
    const [selected, setSelected] = useState<Sale | null>(null);
    const [form, setForm] = useState<{ sale?: Sale } | null>(null);

    const visible = useMemo(() => {
        const q = searchable(search.trim());
        // Lo que viene se lee de antes a después; el historial, de lo último a lo primero.
        const order = period === 'all' || period === 'month' ? -1 : 1;
        return items
            .filter((s) => inPeriod(s.dateService, period, dateOf(today)))
            .filter((s) => !q || searchable(s.serviceType, s.client && fullName(s.client), s.client?.dni, s.paymentMethod, s.city).includes(q))
            .sort((a, b) => order * a.dateService.localeCompare(b.dateService));
    }, [items, period, search, today]);

    const todays = items.filter((s) => s.dateService.startsWith(today)).sort((a, b) => a.dateService.localeCompare(b.dateService));
    const next = todays.find((s) => s.dateService >= localDateTime(now));

    const choosePeriod = (key: AgendaPeriod) => {
        setPeriod(key);
        setShown(PAGE);
    };
    const showAll = period !== 'all' && <ShowAllButton label="Ver todas las citas" hidden={items.length} onClick={() => choosePeriod('all')} />;

    return (
        <Screen
            title={capitalize(formatDay(today))}
            subtitle={status === 'ready' && <TodayLine count={todays.length} next={next} />}
            aside={<Moon className="moonrise size-[5.5rem] shrink-0 lg:size-28" />}
            action={{ label: 'Nueva cita', onClick: () => setForm({}) }}
        >
            <div className="lg:grid lg:grid-cols-[1fr_19rem] lg:items-start lg:gap-6">
                <div className="min-w-0">
                    <div className="space-y-3">
                        <Segmented label="Periodo" options={PERIODS} value={period} onChange={choosePeriod} />
                        <SearchInput value={search} onChange={setSearch} placeholder="Buscar cliente o servicio" />
                    </div>

                    <div className="mt-6">
                        {status === 'loading' && <ListSkeleton />}
                        {status === 'error' && <LoadError onRetry={sales.retry} />}
                        {status === 'ready' && visible.length === 0 && (
                            search
                                ? <EmptyState title="Sin resultados" body={`Ninguna cita de este periodo coincide con “${search}”.`} action={showAll} />
                                : <EmptyState title={EMPTY[period]} body="Usa “Nueva cita” para registrar una." action={showAll} />
                        )}
                        {visible.length > 0 && (
                            <div className="arrive space-y-6">
                                {groupByDay(visible.slice(0, shown)).map(([day, list]) => (
                                    <DaySection key={day} day={day} list={list} onSelect={setSelected} />
                                ))}
                            </div>
                        )}
                        <MoreButton remaining={visible.length - shown} onClick={() => setShown(shown + PAGE)} />
                    </div>
                </div>

                {can('canSeeTotals') && visible.length > 0 && (
                    <aside className="hidden rounded-2xl bg-white p-5 lg:block">
                        <PaymentBreakdown sales={visible} />
                    </aside>
                )}
            </div>

            <Sheet open={selected !== null} onClose={() => setSelected(null)} title="Cita">
                {selected && (
                    <SaleDetail
                        sale={selected}
                        onClose={() => setSelected(null)}
                        onEdit={() => {
                            setForm({ sale: selected });
                            setSelected(null);
                        }}
                    />
                )}
            </Sheet>

            <Sheet protect open={form !== null} onClose={() => setForm(null)} title={form?.sale ? 'Editar cita' : 'Nueva cita'}>
                {form && <SaleForm sale={form.sale} onDone={() => setForm(null)} />}
            </Sheet>
        </Screen>
    );
}

const dateOf = (key: string) => new Date(`${key}T12:00`);

function TodayLine({ count, next }: { count: number; next?: Sale }) {
    const time = next && timeParts(next.dateService);
    return (
        <>
            <p>{count === 0 ? 'Sin citas para hoy' : count === 1 ? '1 cita hoy' : `${count} citas hoy`}</p>
            {next && time && (
                <p className="mt-0.5 text-gold-300">
                    Sigue {next.client ? next.client.nombres.split(' ')[0] : next.serviceType}, {time.clock}&nbsp;{time.period}
                </p>
            )}
        </>
    );
}

function DaySection({ day, list, onSelect }: { day: string; list: Sale[]; onSelect: (sale: Sale) => void }) {
    const relative = relativeDay(day);
    return (
        <section>
            <h2 className="mb-2 flex items-baseline gap-2 px-1 text-lg">
                {relative ?? capitalize(formatDay(day))}
                {relative && <span className="font-sans text-sm text-ink-soft">{formatDay(day)}</span>}
            </h2>
            <ul className="rows">
                {list.map((sale) => <li key={sale.id}><SaleRow sale={sale} onSelect={onSelect} /></li>)}
            </ul>
        </section>
    );
}

function SaleRow({ sale, onSelect }: { sale: Sale; onSelect: (sale: Sale) => void }) {
    const time = timeParts(sale.dateService);
    return (
        <button type="button" onClick={() => onSelect(sale)} className="row">
            <span className="w-12 shrink-0 text-center leading-tight">
                <span className="block text-lg font-semibold">{time?.clock ?? '–'}</span>
                <span className="block text-xs text-ink-soft">{time?.period}</span>
            </span>
            <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{sale.client ? fullName(sale.client) : 'Sin cliente'}</span>
                <span className="block truncate text-sm text-ink-soft">
                    {sale.serviceType}{sale.quantity > 1 && ` (${sale.quantity})`}
                </span>
            </span>
            <span className="shrink-0 font-semibold">{money(totalOf(sale))}</span>
        </button>
    );
}
