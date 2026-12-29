'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { FiArrowLeft, FiPlus, FiSave, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { comprimirImagen, getCategorias, getPreciosMayoristas, getTodosLosProductos, guardarProducto, nuevoSlug } from '@/lib/datos';
import { getImageUrl } from '@/lib/utils';
import type { Categoria, Producto } from '@/types';

interface FilaVariacion { id: string; nombre: string; precio: string; mayorista: string; stock: string; sku: string }

const vacio = {
  nombre: '', marca: '', categoriaId: '', descripcion: '', precioMinorista: '', mayorista: '',
  cantidadMinimaMayorista: '6', stock: '0', sku: '', activo: true, destacado: false,
};

function Editor() {
  const id = useSearchParams().get('id');
  const router = useRouter();
  const [form, setForm] = useState(vacio);
  const [imagenes, setImagenes] = useState<string[]>([]);
  const [variaciones, setVariaciones] = useState<FilaVariacion[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [existentes, setExistentes] = useState<Producto[] | null>(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    Promise.all([getTodosLosProductos(), getCategorias(), getPreciosMayoristas()])
      .then(([productos, cats, precios]) => {
        setExistentes(productos);
        setCategorias(cats);
        const p = productos.find((x) => x.id === id);
        if (!p) return;
        const m = precios[p.id];
        setForm({
          nombre: p.nombre, marca: p.marca, categoriaId: p.categoriaId, descripcion: p.descripcion,
          precioMinorista: String(p.precioMinorista), mayorista: String(m?.precio ?? ''),
          cantidadMinimaMayorista: String(p.cantidadMinimaMayorista), stock: String(p.stock), sku: p.sku,
          activo: p.activo, destacado: p.destacado,
        });
        setImagenes(p.imagenes);
        setVariaciones(p.variaciones.map((v) => ({
          id: v.id, nombre: v.nombre, precio: String(v.precioMinorista), mayorista: String(m?.variaciones[v.id] ?? ''),
          stock: String(v.stock), sku: v.sku,
        })));
      })
      .catch((e) => toast.error(e.message));
  }, [id]);

  const agregarFotos = async (archivos: FileList | null) => {
    if (!archivos) return;
    try {
      const nuevas = await Promise.all(Array.from(archivos).slice(0, 4 - imagenes.length).map((f) => comprimirImagen(f)));
      setImagenes((prev) => [...prev, ...nuevas].slice(0, 4));
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const cambiar = (i: number, campo: keyof FilaVariacion, valor: string) =>
    setVariaciones((l) => l.map((v, n) => (n === i ? { ...v, [campo]: valor } : v)));

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!existentes) return;
    setGuardando(true);
    try {
      const slug = id ?? nuevoSlug(form.nombre, existentes);
      const lista = variaciones.map((v) => ({
        id: v.id, nombre: v.nombre, precioMinorista: Number(v.precio), stock: Number(v.stock) || 0, sku: v.sku,
      }));
      const { mayorista, ...datos } = form;
      await guardarProducto(
        {
          ...datos, id: slug, slug, imagenes, variaciones: lista,
          precioMinorista: lista.length ? Math.min(...lista.map((v) => v.precioMinorista)) : Number(form.precioMinorista),
          cantidadMinimaMayorista: Number(form.cantidadMinimaMayorista) || 1,
          stock: lista.length ? lista.reduce((n, v) => n + v.stock, 0) : Number(form.stock) || 0,
        },
        {
          precio: Number(mayorista) || null,
          variaciones: Object.fromEntries(variaciones.filter((v) => Number(v.mayorista)).map((v) => [v.id, Number(v.mayorista)])),
        },
      );
      toast.success('Producto guardado');
      router.push('/admin/productos');
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setGuardando(false);
    }
  };

  const campo = (etiqueta: string, clave: keyof typeof vacio, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block text-sm font-medium text-slate-700">
      {etiqueta}
      <input {...extra} value={String(form[clave])} onChange={(e) => setForm({ ...form, [clave]: e.target.value })} className="input-field mt-1" />
    </label>
  );
  const precioProps = { type: 'number', min: 0, step: 'any' };

  return (
    <form onSubmit={guardar} className="max-w-3xl space-y-6">
      <Link href="/admin/productos" className="inline-flex items-center text-sm text-primary-600"><FiArrowLeft className="mr-1" /> Volver</Link>

      <div className="card p-6 space-y-4">
        {campo('Nombre *', 'nombre', { required: true, maxLength: 200 })}
        <label className="block text-sm font-medium text-slate-700">
          Descripción
          <textarea value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} rows={4} className="input-field mt-1" />
        </label>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block text-sm font-medium text-slate-700">
            Categoría *
            <select required value={form.categoriaId} onChange={(e) => setForm({ ...form, categoriaId: e.target.value })} className="input-field mt-1">
              <option value="">Elegir...</option>
              {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </label>
          {campo('Marca', 'marca')}
          {variaciones.length === 0 && campo('Precio minorista *', 'precioMinorista', { ...precioProps, required: true })}
          {variaciones.length === 0 && campo('Precio mayorista', 'mayorista', precioProps)}
          {campo('Cantidad mínima mayorista', 'cantidadMinimaMayorista', { type: 'number', min: 1 })}
          {variaciones.length === 0 && campo('Stock', 'stock', { type: 'number', min: 0 })}
          {campo('SKU', 'sku')}
        </div>
        <div className="flex gap-6 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.activo} onChange={(e) => setForm({ ...form, activo: e.target.checked })} /> Activo</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.destacado} onChange={(e) => setForm({ ...form, destacado: e.target.checked })} /> Destacado en el inicio</label>
        </div>
      </div>

      <div className="card p-6 space-y-3">
        <div className="flex justify-between items-center">
          <h2 className="font-bold text-navy-600">Variaciones (medidas, colores...)</h2>
          <button type="button" className="btn-outline text-sm py-2"
                  onClick={() => setVariaciones((l) => [...l, { id: crypto.randomUUID(), nombre: '', precio: '', mayorista: '', stock: '0', sku: '' }])}>
            <FiPlus className="mr-1" /> Agregar
          </button>
        </div>
        {variaciones.map((v, i) => (
          <div key={v.id} className="grid grid-cols-2 sm:grid-cols-[2fr_1fr_1fr_1fr_1fr_auto] gap-2">
            <input required placeholder="Nombre" value={v.nombre} onChange={(e) => cambiar(i, 'nombre', e.target.value)} className="input-field text-sm" />
            <input required {...precioProps} placeholder="Precio" value={v.precio} onChange={(e) => cambiar(i, 'precio', e.target.value)} className="input-field text-sm" />
            <input {...precioProps} placeholder="Mayorista" value={v.mayorista} onChange={(e) => cambiar(i, 'mayorista', e.target.value)} className="input-field text-sm" />
            <input type="number" min={0} placeholder="Stock" value={v.stock} onChange={(e) => cambiar(i, 'stock', e.target.value)} className="input-field text-sm" />
            <input placeholder="SKU" value={v.sku} onChange={(e) => cambiar(i, 'sku', e.target.value)} className="input-field text-sm" />
            <button type="button" aria-label="Quitar" onClick={() => setVariaciones((l) => l.filter((_, n) => n !== i))} className="text-red-500 p-2"><FiTrash2 /></button>
          </div>
        ))}
      </div>

      <div className="card p-6 space-y-3">
        <h2 className="font-bold text-navy-600">Fotos (hasta 4)</h2>
        <div className="flex flex-wrap gap-3">
          {imagenes.map((img, i) => (
            <div key={i} className="relative">
              <img src={getImageUrl(img)} alt="" className="w-24 h-24 object-contain rounded-xl border border-slate-200" />
              <button type="button" aria-label="Quitar foto" onClick={() => setImagenes((l) => l.filter((_, n) => n !== i))}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"><FiTrash2 size={12} /></button>
            </div>
          ))}
        </div>
        {imagenes.length < 4 && <input type="file" accept="image/*" multiple onChange={(e) => { agregarFotos(e.target.files); e.target.value = ''; }} className="text-sm" />}
      </div>

      <button type="submit" disabled={guardando || !existentes} className="btn-primary disabled:opacity-40">
        <FiSave className="mr-2" /> {guardando ? 'Guardando...' : 'Guardar producto'}
      </button>
    </form>
  );
}

export default function EditarProductoPage() {
  return <Suspense><Editor /></Suspense>;
}
