import { createContext, useContext } from 'react';

export const SolicitudeContext = createContext(null);

export function useSolicitude() {
  const ctx = useContext(SolicitudeContext);
  if (!ctx) {
    throw new Error('useSolicitude debe usarse dentro de <SolicitudeProvider>');
  }
  return ctx;
}
