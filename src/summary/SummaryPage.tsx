import { useState, type ReactNode } from 'react';
import { EmptyState, ListSkeleton, LoadError, ShowAllButton } from '@/components/ListState';
import Screen from '@/components/Screen';
import Segmented from '@/components/Segmented';
import { sales } from '@/data/stores';
import { inPeriod, periodRange, type Period } from '@/lib/dates';
import { fullName, money } from '@/lib/format';
import type { Sale } from '@/types';
import { sliceBy, sumOf, timeline, type Grain } from './aggregate';
import BarList from './BarList';
import Columns from './Columns';

const PERIODS = [
    { key: 'month', label: 'Este mes' },
    { key: 'lastMonth', label: 'Anterior' },
    { key: 'year', label: 'Este año' },
    { key: 'all', label: 'Todo' },
] as const satisfies readonly { key: Period; label: string }[];

type SummaryPeriod = (typeof PERIODS)[number]['key'];

const GRAIN_TITLE: Record<Grain, string> = { day: 'Ventas por día', month: 'Ventas por mes', year: 'Ventas por año' };
const VALID_DATE = /^\d{4}-\d{2}-\d{2}/;

export default function SummaryPage() {
    const { items, status } = sales.use();
    const [period, setPeriod] = useState<SummaryPeriod>('month');

    const list = items.filter((s) => VALID_DATE.test(s.dateService) && inPeriod(s.dateService, period));
    const people = new Set(list.flatMap((s) => (s.client ? [s.client.id || s.client.dni] : []))).size;

    return (
        <Screen
            title="Resumen"
            subtitle={status === 'ready' && (
                <>
                    <strong className="font-semibold text-gold-300">{money(sumOf(list))}</strong> en {list.length === 1 ? '1 cita' : `${list.length} citas`} de {people === 1 ? '1 cliente' : `${people} clientes`}
                </>
            )}
        >
            <Segmented label="Periodo" options={PERIODS} value={period} onChange={setPeriod} />
            <div className="mt-5">
                {status === 'loading' && <ListSkeleton />}
                {status === 'error' && <LoadError onRetry={sales.retry} />}
                {status === 'ready' && list.length === 0 && <EmptyState title="Sin citas en este periodo" body="Elige otro periodo para ver sus totales." action={period !== 'all' && <ShowAllButton label="Ver todo" hidden={items.length} onClick={() => setPeriod('all')} />} />}
                {list.length > 0 && <Charts key={period} period={period} list={list} />}
            </div>
        </Screen>
    );
}

function Charts({ period, list }: { period: SummaryPeriod; list: Sale[] }) {
    const days = list.map((s) => s.dateService.slice(0, 10)).sort();
    const [from, to] = period === 'all' ? [days[0], days[days.length - 1]] : periodRange(period);
    const years = Number(to.slice(0, 4)) - Number(from.slice(0, 4));
    const grain: Grain = period === 'month' || period === 'lastMonth' ? 'day' : years > 1 ? 'year' : 'month';

    return (
        <div className="grid gap-4 lg:grid-cols-2">
            <Panel title={GRAIN_TITLE[grain]} wide><Columns buckets={timeline(list, grain, from, to)} /></Panel>
            <Panel title="Lo que más se vende"><BarList slices={sliceBy(list, (s) => s.serviceType)} /></Panel>
            <Panel title="Clientes que más compran"><BarList slices={sliceBy(list, (s) => s.client && fullName(s.client))} /></Panel>
            <Panel title="Cómo te pagan"><BarList slices={sliceBy(list, (s) => s.paymentMethod)} /></Panel>
        </div>
    );
}

function Panel({ title, wide = false, children }: { title: string; wide?: boolean; children: ReactNode }) {
    return (
        <section className={`min-w-0 rounded-2xl bg-white p-5 ${wide ? 'lg:col-span-2' : ''}`}>
            <h2 className="mb-3 text-xl">{title}</h2>
            {children}
        </section>
    );
}
