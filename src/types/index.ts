export type SaleClient = {
    id: string;
    dni: string;
    nombres: string;
    apellidos?: string;
};

export type Sale = {
    id: string;
    /** Hora local del salón, sin zona: "2026-07-22T15:00" */
    dateService: string;
    serviceType: string;
    description?: string;
    quantity: number;
    unitPrice: number;
    paymentMethod: string;
    city: string;
    createdAt: string;
    advance?: number;
    balance?: number;
    client?: SaleClient;
    /** Campos de versiones anteriores que se conservan en la base de datos. */
    nailer?: string;
    percentNailer?: number;
};

export type Client = {
    id: string;
    dni: string;
    phone?: string;
    nombres: string;
    apellidos: string;
    createdAt: string;
};

export type Purchase = {
    id: string;
    /** YYYY-MM-DD */
    date: string;
    productName: string;
    category: string;
    supplier?: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    notes?: string;
    createdAt: string;
};

export type Service = {
    id: string;
    name: string;
    priceBase: number;
    category?: string;
};
