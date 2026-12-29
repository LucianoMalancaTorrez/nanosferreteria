export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getWhatsAppUrl(phone: string, message: string): string {
  const cleanPhone = phone.replace(/[^0-9]/g, '');
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function getProductWhatsAppMessage(
  nombre: string,
  cantidad: number,
  precio: number,
  variacionNombre?: string | null
): string {
  const nombreCompleto = variacionNombre ? `${nombre} — ${variacionNombre}` : nombre;
  return `¡Hola! Me interesa el siguiente producto:\n\n📦 *${nombreCompleto}*\n📊 Cantidad: ${cantidad}\n💰 Precio unitario: ${formatCurrency(precio)}\n💵 Total: ${formatCurrency(precio * cantidad)}\n\n¿Está disponible?`;
}

export function getCartWhatsAppMessage(
  items: Array<{ nombre: string; cantidad: number; precio: number; variacionNombre?: string | null }>
): string {
  let message = '¡Hola! Quisiera hacer el siguiente pedido:\n\n';
  let total = 0;

  items.forEach((item, i) => {
    const subtotal = item.precio * item.cantidad;
    total += subtotal;
    const nombreCompleto = item.variacionNombre
      ? `${item.nombre} — ${item.variacionNombre}`
      : item.nombre;
    message += `${i + 1}. *${nombreCompleto}*\n   Cant: ${item.cantidad} × ${formatCurrency(item.precio)} = ${formatCurrency(subtotal)}\n\n`;
  });

  message += `──────────────\n💵 *TOTAL: ${formatCurrency(total)}*\n\n¿Podrían confirmar disponibilidad y forma de pago? ¡Gracias!`;
  return message;
}

export function truncate(text: string, maxLength: number): string {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

const SIN_IMAGEN =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600'%3E%3Crect width='600' height='600' fill='%23f1f5f9'/%3E%3Ctext x='300' y='310' font-family='sans-serif' font-size='28' text-anchor='middle' fill='%2394a3b8'%3ESin imagen%3C/text%3E%3C/svg%3E";

export function getImageUrl(url?: string): string {
  return url || SIN_IMAGEN;
}

export function slugify(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}
