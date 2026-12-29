'use client';

import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getUsuarios, guardar } from '@/lib/datos';
import type { Usuario } from '@/types';

export default function AdminMayoristasPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const cargar = useCallback(() => {
    getUsuarios().then((l) => setUsuarios(l.filter((u) => u.rol === 'MAYORISTA'))).catch((e) => toast.error(e.message));
  }, []);
  useEffect(cargar, [cargar]);

  const aprobar = async (u: Usuario, aprobado: boolean) => {
    await guardar('usuarios', u.id, { aprobado }).then(() => toast.success('Actualizado'), (e) => toast.error(e.message));
    cargar();
  };

  return (
    <div className="space-y-4 max-w-3xl">
      {usuarios.length === 0 && <p className="text-slate-500">Todavía no hay solicitudes.</p>}
      {usuarios.map((u) => (
        <div key={u.id} className="card p-4 flex flex-wrap justify-between gap-3">
          <div>
            <p className="font-semibold text-navy-600">{u.nombre} {u.apellido} <span className={u.aprobado ? 'badge-success' : 'badge-warning'}>{u.aprobado ? 'Aprobado' : 'Pendiente'}</span></p>
            <p className="text-sm text-slate-500">{[u.email, u.telefono, u.empresa, u.cuit].filter(Boolean).join(' · ')}</p>
          </div>
          <button onClick={() => aprobar(u, !u.aprobado)} className={u.aprobado ? 'btn-outline text-sm py-2' : 'btn-primary text-sm py-2'}>
            {u.aprobado ? 'Quitar acceso' : 'Aprobar'}
          </button>
        </div>
      ))}
    </div>
  );
}
