import { collection, deleteField, getDocs, limit, query, writeBatch } from 'firebase/firestore';
import { db } from '@/config/firestore';
import type { Client, Purchase, Sale, Service } from '@/types';
import { liveCollection } from './collection';
import { SERVICE_CATALOG } from './serviceCatalog';

export const sales = liveCollection<Sale>('sales', 'createdAt', 'desc');
export const clients = liveCollection<Client>('clientes', 'createdAt', 'desc');
export const purchases = liveCollection<Purchase>('compras', 'date', 'desc');
export const services = liveCollection<Service>('servicios', 'name', 'asc');

export type SaleInput = Omit<Sale, 'id' | 'createdAt'>;

export const addSale = (input: SaleInput) => sales.add({ ...input, createdAt: new Date().toISOString() });

export const updateSale = (id: string, input: SaleInput) =>
    sales.update(id, { ...input, client: input.client ?? deleteField() });

export const totalOf = (s: Pick<Sale, 'quantity' | 'unitPrice'>) => (s.quantity || 0) * (s.unitPrice || 0);

export const pendingOf = (s: Sale) => Math.max(0, totalOf(s) - (s.advance ?? 0));

export async function deleteAllSales() {
    const BATCH_LIMIT = 500; // máximo de Firestore por operación
    for (;;) {
        const page = await getDocs(query(collection(db, 'sales'), limit(BATCH_LIMIT)));
        if (page.empty) return;
        const batch = writeBatch(db);
        page.docs.forEach((d) => batch.delete(d.ref));
        await batch.commit();
    }
}

export const loadServiceCatalog = () => Promise.all(SERVICE_CATALOG.map((service) => services.add(service)));
