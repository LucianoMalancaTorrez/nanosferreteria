'use client';

import AdminColeccion from '@/components/AdminColeccion';
import { getCategorias } from '@/lib/datos';

export default function Page() {
  return (
    <AdminColeccion coleccion="categorias" titulo="Categorías" principal="nombre" cargar={getCategorias}
      inicial={{ nombre: '', descripcion: '' }}
      campos={[{ clave: 'nombre', etiqueta: 'Nombre', requerido: true }, { clave: 'descripcion', etiqueta: 'Descripción' }]} />
  );
}
