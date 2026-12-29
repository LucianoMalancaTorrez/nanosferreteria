'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { borrarProducto, getCategorias, getTodosLosProductos } from '@/lib/datos';
import { formatCurrency, getImageUrl } from '@/lib/utils';
import type { Categoria, Producto } from '@/types';

export default function AdminProductosPage() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [buscar, setBuscar] = useState('');

  const cargar = useCallback(() => {
    getTodosLosProductos()
      .then((l) => setProductos(l.sort((a, b) => a.nombre.localeCompare(b.nombre))))
      .catch((e) => toast.error(e.message));
    getCategorias().then(setCategorias).catch(() => {});
  }, []);
  useEffect(cargar, [cargar]);

  const eliminar = async (p: Producto) => {
    if (!confirm(`¿Eliminar "${p.nombre}"?`)) return;
    await borrarProducto(p.id).then(() => toast.success('Producto eliminado'), (e) => toast.error(e.message));
    cargar();
  };

  const visibles = productos.filter((p) => `${p.nombre} ${p.marca} ${p.sku}`.toLowerCase().includes(buscar.toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 justify-between">
        <input value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder="Buscar productos..." className="input-field max-w-sm" />
        <Link href="/admin/productos/editar" className="btn-primary text-sm"><FiPlus className="mr-2" /> Nuevo Producto</Link>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>{['Producto', 'Categoría', 'Precio', 'Stock', 'Estado', ''].map((t) => <th key={t} className="p-3">{t}</th>)}</tr>
          </thead>
          <tbody>
            {visibles.map((p) => (
              <tr key={p.id} className="border-t border-slate-100">
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <img src={getImageUrl(p.imagenes[0])} alt="" className="w-12 h-12 rounded-lg object-contain bg-white border border-slate-100" />
                    <div><p className="font-semibold text-navy-600">{p.nombre}</p><p className="text-xs text-slate-400">{p.marca} {p.sku}</p></div>
                  </div>
                </td>
                <td className="p-3">{categorias.find((c) => c.id === p.categoriaId)?.nombre}</td>
                <td className="p-3 whitespace-nowrap">{formatCurrency(p.precioMinorista)}</td>
                <td className="p-3"><span className={p.stock > 0 ? 'badge-success' : 'badge-danger'}>{p.stock}</span></td>
                <td className="p-3"><span className={p.activo ? 'badge-success' : 'badge-warning'}>{p.activo ? 'Activo' : 'Oculto'}</span></td>
                <td className="p-3">
                  <div className="flex gap-3">
                    <Link href={`/admin/productos/editar?id=${p.id}`} aria-label="Editar"><FiEdit2 size={16} /></Link>
                    <button onClick={() => eliminar(p)} aria-label="Eliminar" className="text-red-500"><FiTrash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
