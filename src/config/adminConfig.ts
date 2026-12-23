// Debe coincidir con firestore.rules y api/_lib/staff.ts, que son quienes lo hacen cumplir.
export const ADMIN_EMAIL = 'lunaspamoq@gmail.com';

/** Lo que puede hacer el equipo mientras la administradora no lo cambie. */
export const DEFAULT_PERMISSIONS = {
    canEditSales: true,
    canDeleteSales: false,
    canSeeTotals: false,
    canDeleteClients: false,
    canDeletePurchases: false,
};

export type Permission = keyof typeof DEFAULT_PERMISSIONS;
