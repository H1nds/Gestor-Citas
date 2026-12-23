import { money } from '@/lib/format';
import type { Sale } from '@/types';
import { sliceBy, sumOf } from './aggregate';
import BarList from './BarList';

/** Citas de la lista visible, repartidas por método de pago. */
export default function PaymentBreakdown({ sales }: { sales: Sale[] }) {
    return (
        <>
            <h2 className="text-lg">Por método de pago</h2>
            <p className="mb-4 text-sm text-ink-soft">{money(sumOf(sales))} en las citas de esta lista</p>
            <BarList slices={sliceBy(sales, (s) => s.paymentMethod)} />
        </>
    );
}
