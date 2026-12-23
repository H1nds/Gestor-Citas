import { createContext, use } from 'react';
import type { Permission } from '@/config/adminConfig';

export type Access = {
    email: string;
    isAdmin: boolean;
    permissions: Record<Permission, boolean>;
    can: (permission: Permission) => boolean;
};

export const AccessContext = createContext<Access | null>(null);

export function useAccess(): Access {
    const access = use(AccessContext);
    if (!access) throw new Error('useAccess necesita AccessGate');
    return access;
}
