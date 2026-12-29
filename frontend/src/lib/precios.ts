import type { CartItem, PrecioMayorista } from '@/types';

/** Precio unitario de una línea del pedido: mayorista solo si llega a la cantidad mínima. */
export function precioUnitario(item: CartItem, mayorista: Record<string, PrecioMayorista>): number {
  const minorista = item.variacion?.precioMinorista ?? item.producto.precioMinorista;
  if (item.cantidad < item.producto.cantidadMinimaMayorista) return minorista;
  const m = mayorista[item.producto.id];
  return (item.variacion ? m?.variaciones[item.variacion.id] : m?.precio) || minorista;
}
