'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getCategorias, getCotizaciones, getTodosLosProductos, getUsuarios, importarCatalogo } from '@/lib/datos';
import catalogo from '@/data/catalogo.json';

export default function AdminPage() {
  const [stats, setStats] = useState({ productos: 0, categorias: 0, pendientes: 0, cotizaciones: 0 });
  const [archivo, setArchivo] = useState<File | null>(null);
  const [cargando, setCargando] = useState(false);

  const actualizar = useCallback(() => {
    Promise.all([getTodosLosProductos(), getCategorias(), getUsuarios(), getCotizaciones()])
      .then(([p, c, u, q]) => setStats({
        productos: p.length,
        categorias: c.length,
        pendientes: u.filter((x) => x.rol === 'MAYORISTA' && !x.aprobado).length,
        cotizaciones: q.filter((x) => !x.leida).length,
      }))
      .catch((e) => toast.error(e.message));
  }, []);
  useEffect(actualizar, [actualizar]);

  const importar = async () => {
    if (stats.productos > 0 && !confirm('Se van a sobrescribir los productos del catálogo inicial. ¿Seguir?')) return;
    setCargando(true);
    try {
      const mayoristas = archivo ? JSON.parse(await archivo.text()) : {};
      await importarCatalogo(catalogo, mayoristas);
      toast.success(`${catalogo.productos.length} productos importados`);
      actualizar();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setCargando(false);
    }
  };

  const tarjetas = [
    { titulo: 'Productos', valor: stats.productos, link: '/admin/productos' },
    { titulo: 'Categorías', valor: stats.categorias, link: '/admin/categorias' },
    { titulo: 'Mayoristas pendientes', valor: stats.pendientes, link: '/admin/mayoristas' },
    { titulo: 'Cotizaciones sin leer', valor: stats.cotizaciones, link: '/admin/cotizaciones' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {tarjetas.map((t) => (
          <Link key={t.titulo} href={t.link} className="card p-6 hover:shadow-xl transition-all">
            <p className="text-sm text-slate-500">{t.titulo}</p>
            <p className="text-3xl font-extrabold text-navy-600 mt-2">{t.valor}</p>
          </Link>
        ))}
      </div>

      <div className="card p-6 max-w-2xl space-y-3">
        <h2 className="font-bold text-navy-600">Importar catálogo inicial</h2>
        <p className="text-sm text-slate-500">
          Carga {catalogo.productos.length} productos y {catalogo.categorias.length} categorías. Los precios mayoristas
          no viajan con el sitio: elegí el archivo <code>precios-mayoristas.json</code> para cargarlos.
        </p>
        <input type="file" accept="application/json" onChange={(e) => setArchivo(e.target.files?.[0] ?? null)} className="text-sm block" />
        <button onClick={importar} disabled={cargando} className="btn-primary text-sm disabled:opacity-40">
          {cargando ? 'Importando...' : 'Importar'}
        </button>
      </div>
    </div>
  );
}
