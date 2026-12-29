import {
  addDoc, collection, deleteDoc, doc, getDocs, query, serverTimestamp,
  setDoc, updateDoc, where, writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';
import { slugify } from './utils';
import type { Banner, BlogPost, Categoria, Cotizacion, PrecioMayorista, Producto, Usuario } from '@/types';

async function leer<T>(nombre: string, campo?: string): Promise<T[]> {
  const ref = collection(db, nombre);
  const snap = await getDocs(campo ? query(ref, where(campo, '==', true)) : ref);
  return snap.docs.map((d) => ({ ...d.data(), id: d.id }) as T);
}

// El catálogo se lee una vez por visita y se filtra en el navegador.
// ponytail: una lectura por producto; con miles de productos conviene un documento índice.
let cache: Promise<Producto[]> | null = null;
export function getProductos(): Promise<Producto[]> {
  cache ??= leer<Producto>('productos', 'activo').catch((e) => {
    cache = null;
    throw e;
  });
  return cache;
}

export const getTodosLosProductos = () => leer<Producto>('productos');

export const getCategorias = async () =>
  (await leer<Categoria>('categorias')).sort((a, b) => a.nombre.localeCompare(b.nombre));

export const getBanners = async (todos = false) =>
  (await leer<Banner>('banners'))
    .filter((b) => todos || b.activo)
    .sort((a, b) => a.orden - b.orden);

export const getBlog = async (todos = false) =>
  (await leer<BlogPost>('blog', todos ? undefined : 'publicado'))
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

export async function getPreciosMayoristas(): Promise<Record<string, PrecioMayorista>> {
  const lista = await leer<PrecioMayorista & { id: string }>('mayorista');
  return Object.fromEntries(lista.map((p) => [p.id, p]));
}

/** El id y el slug se fijan al crear: editar un producto no rompe los links compartidos. */
export function nuevoSlug(nombre: string, existentes: { id: string }[]) {
  const base = slugify(nombre) || 'item';
  let slug = base;
  for (let n = 2; existentes.some((e) => e.id === slug); n++) slug = `${base}-${n}`;
  return slug;
}

export async function guardarProducto(producto: Producto, mayorista: PrecioMayorista) {
  const { id, ...datos } = producto;
  const lote = writeBatch(db);
  lote.set(doc(db, 'productos', id), datos);
  lote.set(doc(db, 'mayorista', id), mayorista);
  await lote.commit();
  cache = null;
}

export async function borrarProducto(id: string) {
  const lote = writeBatch(db);
  lote.delete(doc(db, 'productos', id));
  lote.delete(doc(db, 'mayorista', id));
  await lote.commit();
  cache = null;
}

export async function guardar(coleccion: string, id: string, datos: object) {
  await setDoc(doc(db, coleccion, id), datos, { merge: true });
}

export const borrar = (coleccion: string, id: string) => deleteDoc(doc(db, coleccion, id));

export const crearCotizacion = (c: Pick<Cotizacion, 'nombre' | 'email' | 'telefono' | 'materiales' | 'mensaje'>) =>
  addDoc(collection(db, 'cotizaciones'), { ...c, leida: false, creado: serverTimestamp() });

export const getCotizaciones = async () =>
  (await leer<Cotizacion>('cotizaciones'))
    .sort((a, b) => (b.creado?.toDate().getTime() ?? 0) - (a.creado?.toDate().getTime() ?? 0));

export const marcarLeida = (id: string) => updateDoc(doc(db, 'cotizaciones', id), { leida: true });

export const getUsuarios = () => leer<Usuario>('usuarios');

export async function importarCatalogo(
  catalogo: { categorias: Categoria[]; productos: Producto[]; banners: Banner[]; blog: BlogPost[] },
  mayoristas: Record<string, PrecioMayorista>,
) {
  // Un lote admite 500 escrituras; el catálogo inicial usa unas 100.
  const lote = writeBatch(db);
  catalogo.categorias.forEach(({ id, ...c }) => lote.set(doc(db, 'categorias', id), c));
  catalogo.productos.forEach(({ id, ...p }) => {
    lote.set(doc(db, 'productos', id), p);
    if (mayoristas[id]) lote.set(doc(db, 'mayorista', id), mayoristas[id]);
  });
  catalogo.banners.forEach(({ id, ...b }) => lote.set(doc(db, 'banners', id), b));
  catalogo.blog.forEach(({ id, ...b }) => lote.set(doc(db, 'blog', id), b));
  await lote.commit();
  cache = null;
}

/** Achica la foto en el navegador y la devuelve como texto, para no necesitar Cloud Storage. */
export async function comprimirImagen(archivo: File, lado = 800): Promise<string> {
  const bitmap = await createImageBitmap(archivo);
  const escala = Math.min(1, lado / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * escala);
  canvas.height = Math.round(bitmap.height * escala);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const url = canvas.toDataURL('image/webp', 0.75);
  // Un documento de Firestore admite 1 MiB y un producto puede tener 4 fotos.
  if (url.length > 220_000) return lado > 300 ? comprimirImagen(archivo, lado - 200) : Promise.reject(new Error('La imagen es demasiado pesada'));
  return url;
}
