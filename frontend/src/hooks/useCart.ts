import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, Producto, Variacion } from '@/types';

interface CartStore {
  items: CartItem[];
  addItem: (producto: Producto, cantidad?: number, variacion?: Variacion | null) => void;
  removeItem: (productoId: string, variacionId?: string) => void;
  updateQuantity: (productoId: string, cantidad: number, variacionId?: string) => void;
  clearCart: () => void;
  getItemCount: () => number;
}

const es = (i: CartItem, productoId: string, variacionId?: string) =>
  i.producto.id === productoId && i.variacion?.id === variacionId;
const tope = (i: CartItem) => i.variacion?.stock ?? i.producto.stock;

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (producto, cantidad = 1, variacion = null) =>
        set(({ items }) => {
          const actual = items.find((i) => es(i, producto.id, variacion?.id));
          const linea = { producto, variacion, cantidad: (actual?.cantidad ?? 0) + cantidad };
          linea.cantidad = Math.min(linea.cantidad, tope(linea));
          return { items: actual ? items.map((i) => (i === actual ? linea : i)) : [...items, linea] };
        }),

      removeItem: (productoId, variacionId) =>
        set(({ items }) => ({ items: items.filter((i) => !es(i, productoId, variacionId)) })),

      updateQuantity: (productoId, cantidad, variacionId) => {
        if (cantidad <= 0) return get().removeItem(productoId, variacionId);
        set(({ items }) => ({
          items: items.map((i) => (es(i, productoId, variacionId) ? { ...i, cantidad: Math.min(cantidad, tope(i)) } : i)),
        }));
      },

      clearCart: () => set({ items: [] }),

      getItemCount: () => get().items.reduce((n, i) => n + i.cantidad, 0),
    }),
    { name: 'nanos-carrito-v2' }
  )
);
