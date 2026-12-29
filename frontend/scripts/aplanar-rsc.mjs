// Next exporta en Windows `__next.ruta/__PAGE__.txt`, pero el navegador pide
// `__next.ruta.__PAGE__.txt`. Se aplanan esas carpetas después del build.
import { readdirSync, renameSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';

function aplanar(carpeta, destino, prefijo) {
  for (const nombre of readdirSync(carpeta)) {
    const ruta = join(carpeta, nombre);
    if (statSync(ruta).isDirectory()) aplanar(ruta, destino, `${prefijo}.${nombre}`);
    else renameSync(ruta, join(destino, `${prefijo}.${nombre}`));
  }
}

function recorrer(carpeta) {
  for (const nombre of readdirSync(carpeta)) {
    const ruta = join(carpeta, nombre);
    if (!statSync(ruta).isDirectory()) continue;
    if (nombre.startsWith('__next.')) {
      aplanar(ruta, carpeta, nombre);
      rmSync(ruta, { recursive: true });
    } else recorrer(ruta);
  }
}

recorrer('out');
