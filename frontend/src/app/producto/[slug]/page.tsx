import type { Metadata } from 'next';
import FichaProducto from '@/components/FichaProducto';
import catalogo from '@/data/catalogo.json';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return [...catalogo.productos.map((p) => ({ slug: p.slug })), { slug: '_' }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = catalogo.productos.find((x) => x.slug === slug);
  if (!p) return { title: 'Producto' };
  return {
    title: p.nombre,
    description: p.descripcion,
    openGraph: { title: p.nombre, description: p.descripcion, images: p.imagenes[0] },
  };
}

export default function Page() {
  return <FichaProducto />;
}
