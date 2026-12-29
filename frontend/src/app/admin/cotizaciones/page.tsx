'use client';

import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getCotizaciones, marcarLeida } from '@/lib/datos';
import type { Cotizacion } from '@/types';

export default function AdminCotizacionesPage() {
  const [lista, setLista] = useState<Cotizacion[]>([]);
  const cargar = useCallback(() => {
    getCotizaciones().then(setLista).catch((e) => toast.error(e.message));
  }, []);
  useEffect(cargar, [cargar]);

  return (
    <div className="space-y-4 max-w-3xl">
      {lista.length === 0 && <p className="text-slate-500">Todavía no llegaron pedidos de cotización.</p>}
      {lista.map((c) => (
        <div key={c.id} className={`card p-5 ${c.leida ? 'opacity-60' : ''}`}>
          <div className="flex justify-between gap-3">
            <p className="font-semibold text-navy-600">{c.nombre}</p>
            <p className="text-xs text-slate-400">{c.creado?.toDate().toLocaleString('es-AR')}</p>
          </div>
          <p className="text-sm text-slate-500">{[c.email, c.telefono].filter(Boolean).join(' · ')}</p>
          <p className="mt-3 text-sm whitespace-pre-line">{c.materiales}</p>
          {c.mensaje && <p className="mt-2 text-sm text-slate-500 whitespace-pre-line">{c.mensaje}</p>}
          {!c.leida && <button onClick={() => marcarLeida(c.id).then(cargar)} className="btn-outline text-sm py-2 mt-3">Marcar como leída</button>}
        </div>
      ))}
    </div>
  );
}
