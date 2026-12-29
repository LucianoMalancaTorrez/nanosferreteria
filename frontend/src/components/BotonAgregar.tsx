'use client';

import Link from 'next/link';
import { FiShoppingCart } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useCart } from '@/hooks/useCart';
import type { Producto } from '@/types';

/** Con variaciones hay que elegir una en la ficha antes de agregar. */
export default function BotonAgregar({ producto }: { producto: Producto }) {
  const addItem = useCart((s) => s.addItem);
  const clase = 'btn-primary w-full mt-3 text-sm py-2 disabled:opacity-40';

  if (producto.variaciones.length > 0) {
    return <Link href={`/producto/${producto.slug}`} className={clase}>Elegir opción</Link>;
  }
  return (
    <button onClick={() => { addItem(producto); toast.success('Agregado al pedido'); }}
            disabled={producto.stock === 0} className={clase}>
      <FiShoppingCart size={14} className="mr-1" /> Agregar
    </button>
  );
}
