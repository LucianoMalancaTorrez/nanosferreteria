# Nano's Ferretería

Catálogo web de una ferretería de Mendoza con precios minoristas y mayoristas, pedido por WhatsApp,
pedidos de cotización, blog y panel de administración. Proyecto personal.

## Tecnologías

| Parte | Herramienta |
|---|---|
| Frontend | Next.js (exportación estática), React, TypeScript, Tailwind CSS, Zustand |
| Base de datos | Cloud Firestore |
| Cuentas | Firebase Authentication |
| Publicación | Firebase Hosting (plan gratuito Spark) |

La primera versión usaba Java 21 + Spring Boot y una base SQL. Se migró a Firebase para no depender
de un servidor pago; ese código queda en el historial del repositorio.

## Decisiones de diseño

- **Sin servidor propio:** los permisos viven en [`firestore.rules`](firestore.rules) y tienen pruebas
  en `frontend/tests/`.
- **Precios mayoristas separados:** están en una colección que solo leen los mayoristas aprobados y el
  administrador. No viajan en el sitio ni en el repositorio.
- **Sin Cloud Storage** (requiere plan pago): las fotos iniciales son archivos del sitio y las que se
  suben desde el panel se comprimen en el navegador y se guardan en el documento.

## Probar en tu computadora

Requiere Node 20+, Java 11+ y Firebase CLI (`npm install -g firebase-tools`). No hace falta un proyecto
de Firebase.

```bash
cd frontend
npm install
NEXT_PUBLIC_EMULADORES=1 npm run build   # PowerShell: $env:NEXT_PUBLIC_EMULADORES=1; npm run build
npm run emuladores                       # sitio en http://localhost:5000
```

En otra terminal, `node scripts/admin-local.mjs` crea el administrador de prueba (solo en los
emuladores). Entrá a `/admin/login`, y en el inicio del panel usá **Importar**.

Pruebas y chequeo de tipos: `npm run test:reglas` y `npm run typecheck`.

## Publicar

1. Crear un proyecto en la consola de Firebase (plan Spark), con Firestore y Authentication (correo y contraseña).
2. Copiar `frontend/.env.example` a `frontend/.env.local` y completar los datos de la app web.
3. `firebase deploy --project <id-del-proyecto>` (compila el sitio antes de subirlo).
4. Registrarse en `/mayoristas` y, en la consola, cambiar el campo `rol` de ese usuario a `ADMIN` en la
   colección `usuarios`.
5. Desde el panel, importar el catálogo.
