import type { SaleClient } from '@/types';

const soles = new Intl.NumberFormat('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const money = (amount: number) => `S/\u00a0${soles.format(amount)}`;

/** Quita tildes y mayúsculas para que "maria" encuentre a "María". */
export const searchable = (...parts: (string | undefined)[]) =>
    parts.join(' ').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export const fullName = (p: Pick<SaleClient, 'nombres' | 'apellidos'>) => `${p.nombres} ${p.apellidos ?? ''}`.trim();

/** RENIEC responde en mayúsculas: "CAMILA ANDREA" → "Camila Andrea". */
export const properCase = (name: string) =>
    name.toLocaleLowerCase('es').replace(/(^|[\s'-])\p{L}/gu, (c) => c.toLocaleUpperCase('es'));

/** Abre WhatsApp con el mensaje escrito. Los celulares peruanos se guardan sin el 51. */
export function whatsappUrl(phone: string, message: string): string {
    const digits = phone.replace(/\D/g, '');
    const number = /^9\d{8}$/.test(digits) ? `51${digits}` : digits;
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
