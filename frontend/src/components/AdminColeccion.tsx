'use client';

import { useCallback, useEffect, useState } from 'react';
import { FiEdit2, FiPlus, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { borrar, comprimirImagen, guardar, nuevoSlug } from '@/lib/datos';
import { getImageUrl } from '@/lib/utils';

export interface Campo {
  clave: string;
  etiqueta: string;
  tipo?: 'texto' | 'largo' | 'numero' | 'si' | 'imagen';
  requerido?: boolean;
}
type Item = Record<string, any> & { id: string };

interface Props {
  coleccion: string;
  titulo: string;
  campos: Campo[];
  /** Campo del que sale el id y que se muestra en la lista */
  principal: string;
  inicial: Record<string, unknown>;
  cargar: () => Promise<object[]>;
  antesDeGuardar?: (datos: Record<string, any>) => Record<string, unknown>;
}

export default function AdminColeccion({ coleccion, titulo, campos, principal, inicial, cargar, antesDeGuardar }: Props) {
  const [items, setItems] = useState<Item[]>([]);
  const [form, setForm] = useState<Record<string, any> | null>(null);

  const actualizar = useCallback(() => {
    cargar().then((l) => setItems(l as Item[])).catch((e) => toast.error(e.message));
  }, [cargar]);
  useEffect(actualizar, [actualizar]);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    const { id, ...datos } = form!;
    try {
      const destino = id ?? nuevoSlug(datos[principal], items);
      await guardar(coleccion, destino, antesDeGuardar?.({ ...datos, id: destino }) ?? datos);
      toast.success('Guardado');
      setForm(null);
      actualizar();
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const eliminar = async (item: Item) => {
    if (!confirm(`¿Eliminar "${item[principal]}"?`)) return;
    await borrar(coleccion, item.id).catch((e) => toast.error(e.message));
    actualizar();
  };

  const foto = async (clave: string, archivo?: File) => {
    if (!archivo) return;
    try {
      const url = await comprimirImagen(archivo, 1200);
      setForm((f) => ({ ...f, [clave]: url }));
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <div className="space-y-4 max-w-3xl">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-navy-600">{titulo}</h2>
        <button onClick={() => setForm({ ...inicial })} className="btn-primary text-sm"><FiPlus className="mr-2" /> Nuevo</button>
      </div>

      {form && (
        <form onSubmit={enviar} className="card p-6 space-y-3">
          {campos.map(({ clave, etiqueta, tipo = 'texto', requerido }) => {
            const set = (v: unknown) => setForm({ ...form, [clave]: v });
            if (tipo === 'si') {
              return <label key={clave} className="flex gap-2 text-sm"><input type="checkbox" checked={!!form[clave]} onChange={(e) => set(e.target.checked)} /> {etiqueta}</label>;
            }
            return (
              <label key={clave} className="block text-sm font-medium text-slate-700">
                {etiqueta}
                {tipo === 'largo' ? (
                  <textarea required={requerido} rows={6} value={form[clave] ?? ''} onChange={(e) => set(e.target.value)} className="input-field mt-1" />
                ) : tipo === 'imagen' ? (
                  <>
                    {form[clave] && <img src={getImageUrl(form[clave])} alt="" className="h-24 rounded-lg my-2" />}
                    <input type="file" accept="image/*" onChange={(e) => foto(clave, e.target.files?.[0])} className="block text-sm mt-1" />
                  </>
                ) : (
                  <input type={tipo === 'numero' ? 'number' : 'text'} required={requerido} value={form[clave] ?? ''}
                         onChange={(e) => set(tipo === 'numero' ? Number(e.target.value) : e.target.value)} className="input-field mt-1" />
                )}
              </label>
            );
          })}
          <div className="flex gap-3">
            <button type="submit" className="btn-primary text-sm">Guardar</button>
            <button type="button" onClick={() => setForm(null)} className="btn-outline text-sm">Cancelar</button>
          </div>
        </form>
      )}

      {items.map((item) => (
        <div key={item.id} className="card p-4 flex justify-between items-center gap-3">
          <p className="font-semibold text-navy-600">{item[principal]}</p>
          <div className="flex gap-3">
            <button onClick={() => setForm({ ...inicial, ...item })} aria-label="Editar"><FiEdit2 size={16} /></button>
            <button onClick={() => eliminar(item)} aria-label="Eliminar" className="text-red-500"><FiTrash2 size={16} /></button>
          </div>
        </div>
      ))}
    </div>
  );
}
