'use client';

import AdminColeccion from '@/components/AdminColeccion';
import { getBlog } from '@/lib/datos';

const cargar = () => getBlog(true);
const completar = ({ id, ...datos }: Record<string, any>) => ({
  ...datos, slug: id, fecha: datos.fecha || new Date().toISOString(),
});

export default function Page() {
  return (
    <AdminColeccion coleccion="blog" titulo="Blog" principal="titulo" cargar={cargar} antesDeGuardar={completar}
      inicial={{ titulo: '', contenido: '', imagenUrl: '', metaDescription: '', publicado: false }}
      campos={[
        { clave: 'titulo', etiqueta: 'Título', requerido: true },
        { clave: 'contenido', etiqueta: 'Contenido', tipo: 'largo', requerido: true },
        { clave: 'metaDescription', etiqueta: 'Resumen' },
        { clave: 'imagenUrl', etiqueta: 'Imagen', tipo: 'imagen' },
        { clave: 'publicado', etiqueta: 'Publicado', tipo: 'si' },
      ]} />
  );
}
