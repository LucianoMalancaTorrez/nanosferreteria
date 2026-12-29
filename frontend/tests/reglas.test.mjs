import { test, before, after } from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { collection, doc, getDoc, getDocs, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore';

let env;
const anonimo = () => env.unauthenticatedContext().firestore();
const como = (uid) => env.authenticatedContext(uid, { email: `${uid}@test.com` }).firestore();
const perfil = (uid, extra) => ({ nombre: uid, apellido: '', email: `${uid}@test.com`, telefono: '', empresa: '', cuit: '', rol: 'MAYORISTA', aprobado: false, ...extra });

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-reglas',
    firestore: { rules: readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8') },
  });
  await env.withSecurityRulesDisabled(async (c) => {
    const db = c.firestore();
    await setDoc(doc(db, 'usuarios/admin'), perfil('admin', { rol: 'ADMIN', aprobado: true }));
    await setDoc(doc(db, 'usuarios/aprobado'), perfil('aprobado', { aprobado: true }));
    await setDoc(doc(db, 'usuarios/pendiente'), perfil('pendiente'));
    await setDoc(doc(db, 'productos/visible'), { activo: true });
    await setDoc(doc(db, 'productos/oculto'), { activo: false });
    await setDoc(doc(db, 'mayorista/visible'), { precio: 1 });
  });
});
after(() => env.cleanup());

test('el catálogo público muestra solo productos activos', async () => {
  await assertSucceeds(getDocs(query(collection(anonimo(), 'productos'), where('activo', '==', true))));
  await assertFails(getDoc(doc(anonimo(), 'productos/oculto')));
  await assertFails(setDoc(doc(anonimo(), 'productos/nuevo'), { activo: true }));
});

test('precios mayoristas: solo aprobados y admin', async () => {
  await assertFails(getDoc(doc(anonimo(), 'mayorista/visible')));
  await assertFails(getDoc(doc(como('pendiente'), 'mayorista/visible')));
  await assertSucceeds(getDoc(doc(como('aprobado'), 'mayorista/visible')));
  await assertSucceeds(getDoc(doc(como('admin'), 'mayorista/visible')));
});

test('nadie se hace admin ni se aprueba solo', async () => {
  await assertSucceeds(setDoc(doc(como('nuevo'), 'usuarios/nuevo'), perfil('nuevo')));
  await assertFails(setDoc(doc(como('a'), 'usuarios/a'), perfil('a', { rol: 'ADMIN' })));
  await assertFails(setDoc(doc(como('b'), 'usuarios/b'), perfil('b', { aprobado: true })));
  await assertFails(updateDoc(doc(como('pendiente'), 'usuarios/pendiente'), { aprobado: true }));
  await assertFails(getDoc(doc(como('pendiente'), 'usuarios/admin')));
  await assertSucceeds(updateDoc(doc(como('admin'), 'usuarios/pendiente'), { aprobado: false }));
});

test('cotizaciones: cualquiera envía, solo el admin lee', async () => {
  const c = { nombre: 'Ana', email: 'a@b.com', telefono: '', materiales: 'cable', mensaje: '', leida: false, creado: serverTimestamp() };
  await assertSucceeds(setDoc(doc(anonimo(), 'cotizaciones/1'), c));
  await assertFails(setDoc(doc(anonimo(), 'cotizaciones/2'), { ...c, materiales: 'x'.repeat(5000) }));
  await assertFails(setDoc(doc(anonimo(), 'cotizaciones/3'), { ...c, extra: 1 }));
  await assertFails(getDoc(doc(anonimo(), 'cotizaciones/1')));
  await assertSucceeds(getDoc(doc(como('admin'), 'cotizaciones/1')));
});
