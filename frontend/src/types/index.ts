export interface Variacion {
  id: string;
  nombre: string;
  precioMinorista: number;
  stock: number;
  sku: string;
}

export interface Producto {
  id: string;
  slug: string;
  nombre: string;
  marca: string;
  categoriaId: string;
  descripcion: string;
  precioMinorista: number;
  cantidadMinimaMayorista: number;
  stock: number;
  sku: string;
  activo: boolean;
  destacado: boolean;
  imagenes: string[];
  variaciones: Variacion[];
}

/** Vive en la colección `mayorista`, que solo leen mayoristas aprobados y el admin. */
export interface PrecioMayorista {
  precio: number | null;
  variaciones: Record<string, number>;
}

export interface Categoria {
  id: string;
  nombre: string;
  descripcion: string;
}

export interface Usuario {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  empresa: string;
  cuit: string;
  rol: 'ADMIN' | 'MAYORISTA';
  aprobado: boolean;
}

export interface Banner {
  id: string;
  titulo: string;
  subtitulo: string;
  imagenUrl: string;
  link: string;
  orden: number;
  activo: boolean;
}

export interface BlogPost {
  id: string;
  slug: string;
  titulo: string;
  contenido: string;
  imagenUrl: string;
  metaDescription: string;
  publicado: boolean;
  fecha: string;
}

export interface Cotizacion {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  materiales: string;
  mensaje: string;
  leida: boolean;
  creado?: { toDate: () => Date };
}

export interface CartItem {
  producto: Producto;
  cantidad: number;
  variacion: Variacion | null;
}
