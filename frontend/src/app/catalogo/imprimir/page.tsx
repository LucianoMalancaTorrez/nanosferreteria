'use client';

import { useEffect, useState } from 'react';
import { getCategorias, getProductos } from '@/lib/datos';
import { useMayorista } from '@/hooks/useMayorista';
import { formatCurrency } from '@/lib/utils';
import type { Categoria, Producto } from '@/types';

/** Lista de precios lista para "Guardar como PDF" desde el navegador. */
export default function ImprimirCatalogo() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const { habilitado, precios } = useMayorista();

  useEffect(() => {
    getProductos().then(setProductos).catch(() => {});
    getCategorias().then(setCategorias).catch(() => {});
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-600">Nano&apos;s Ferretería · Lista de precios</h1>
          <p className="text-sm text-slate-500">{new Date().toLocaleDateString('es-AR')} · Precios sujetos a cambios sin previo aviso</p>
        </div>
        <button onClick={() => window.print()} className="btn-primary print:hidden">Guardar como PDF</button>
      </div>
      {categorias.map((c) => (
        <section key={c.id} className="mb-6">
          <h2 className="font-bold text-primary-600 mb-2">{c.nombre}</h2>
          <table className="w-full text-sm">
            <tbody>
              {productos.filter((p) => p.categoriaId === c.id).map((p) => (
                <tr key={p.id} className="border-b border-slate-200">
                  <td className="py-1 pr-2 text-slate-500 w-20">{p.sku || '-'}</td>
                  <td className="py-1">{p.nombre} <span className="text-slate-400">{p.marca}</span></td>
                  <td className="py-1 text-right whitespace-nowrap">{p.variaciones.length > 0 && 'desde '}{formatCurrency(p.precioMinorista)}</td>
                  {habilitado && (
                    <td className="py-1 pl-3 text-right whitespace-nowrap text-green-700">
                      {precios[p.id]?.precio ? formatCurrency(precios[p.id].precio!) : '-'}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </div>
  );
}
