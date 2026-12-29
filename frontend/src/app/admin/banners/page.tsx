'use client';

import AdminColeccion from '@/components/AdminColeccion';
import { getBanners } from '@/lib/datos';

const cargar = () => getBanners(true);

export default function Page() {
  return (
    <AdminColeccion coleccion="banners" titulo="Banners" principal="titulo" cargar={cargar}
      inicial={{ titulo: '', subtitulo: '', imagenUrl: '', link: '/catalogo', orden: 0, activo: true }}
      campos={[
        { clave: 'titulo', etiqueta: 'Título', requerido: true },
        { clave: 'subtitulo', etiqueta: 'Subtítulo' },
        { clave: 'imagenUrl', etiqueta: 'Imagen', tipo: 'imagen' },
        { clave: 'link', etiqueta: 'Link (ej: /catalogo)' },
        { clave: 'orden', etiqueta: 'Orden', tipo: 'numero' },
        { clave: 'activo', etiqueta: 'Activo', tipo: 'si' },
      ]} />
  );
}
