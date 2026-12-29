import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, Producto, VariacionProducto } from '@/types';

interface CartStore {
  items: CartItem[];
  addItem: (producto: Producto, cantidad?: number, variacion?: VariacionProducto | null) => void;
  removeItem: (productoId: number, variacionId?: number | null) => void;
  updateQuantity: (productoId: number, cantidad: number, variacionId?: number | null) => void;
  clearCart: () => void;
  getTotal: () => number;
  getItemCount: () => number;
}

/** Genera una clave única por producto + variación para identificar items del carrito */
function itemKey(productoId: number, variacionId?: number | null): string {
  return variacionId ? `${productoId}-v${variacionId}` : `${productoId}`;
}

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (producto, cantidad = 1, variacion = null) => {
        const precio = variacion ? variacion.precioMinorista : producto.precioMinorista;
        const key = itemKey(producto.id, variacion?.id);

        set((state) => {
          const existing = state.items.find(
            (item) => itemKey(item.producto.id, item.variacion?.id) === key
          );
          if (existing) {
            return {
              items: state.items.map((item) =>
                itemKey(item.producto.id, item.variacion?.id) === key
                  ? { ...item, cantidad: item.cantidad + cantidad }
                  : item
              ),
            };
          }
          return {
            items: [
              ...state.items,
              { producto, cantidad, variacion: variacion ?? null, precioEfectivo: precio },
            ],
          };
        });
      },

      removeItem: (productoId, variacionId = null) => {
        const key = itemKey(productoId, variacionId);
        set((state) => ({
          items: state.items.filter(
            (item) => itemKey(item.producto.id, item.variacion?.id) !== key
          ),
        }));
      },

      updateQuantity: (productoId, cantidad, variacionId = null) => {
        const key = itemKey(productoId, variacionId);
        if (cantidad <= 0) {
          get().removeItem(productoId, variacionId);
          return;
        }
        set((state) => ({
          items: state.items.map((item) =>
            itemKey(item.producto.id, item.variacion?.id) === key
              ? { ...item, cantidad }
              : item
          ),
        }));
      },

      clearCart: () => set({ items: [] }),

      getTotal: () => {
        return get().items.reduce(
          (total, item) => total + item.precioEfectivo * item.cantidad,
          0
        );
      },

      getItemCount: () => {
        return get().items.reduce((count, item) => count + item.cantidad, 0);
      },
    }),
    { name: 'nanosweb-cart' }
  )
);
