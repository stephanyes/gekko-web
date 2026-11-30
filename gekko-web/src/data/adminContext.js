import { createContext, useContext } from 'react';

export const AdminContext = createContext(null);
export const PENDING_ALTAS_KEY = 'gekko-pending-altas';

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin debe usarse dentro de AdminProvider');
  return ctx;
}

export function useAdminOptional() {
  return useContext(AdminContext);
}

export function queuePendingAlta(payload) {
  try {
    const raw = sessionStorage.getItem(PENDING_ALTAS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    list.unshift(payload);
    sessionStorage.setItem(PENDING_ALTAS_KEY, JSON.stringify(list));
  } catch {
    // Storage unavailable in restricted browser context
  }
}
