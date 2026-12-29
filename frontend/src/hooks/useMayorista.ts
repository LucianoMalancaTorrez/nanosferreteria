'use client';

import { useEffect, useState } from 'react';
import { useAuth, veMayorista } from './useAuth';
import { getPreciosMayoristas } from '@/lib/datos';
import type { PrecioMayorista } from '@/types';

/** Precios mayoristas; vacío para quien no tiene permiso. */
export function useMayorista() {
  const habilitado = useAuth((s) => veMayorista(s.user));
  const [precios, setPrecios] = useState<Record<string, PrecioMayorista>>({});

  useEffect(() => {
    if (!habilitado) { setPrecios({}); return; }
    getPreciosMayoristas().then(setPrecios).catch(() => setPrecios({}));
  }, [habilitado]);

  return { habilitado, precios };
}
