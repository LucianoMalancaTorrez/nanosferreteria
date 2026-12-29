import type { MetadataRoute } from 'next';
import catalogo from '@/data/catalogo.json';

export const dynamic = 'force-static';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:5000';

export default function sitemap(): MetadataRoute.Sitemap {
  const rutas = ['', '/catalogo', '/mayoristas', '/cotizador', '/blog', '/contacto',
    ...catalogo.productos.map((p) => `/producto/${p.slug}`)];
  return rutas.map((r) => ({ url: `${SITE_URL}${r}/` }));
}
