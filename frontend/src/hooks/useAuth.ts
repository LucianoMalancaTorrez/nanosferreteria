'use client';

import { create } from 'zustand';
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import type { Usuario } from '@/types';

export interface Registro {
  nombre: string; apellido: string; email: string; password: string;
  telefono: string; empresa: string; cuit: string;
}

interface AuthStore {
  user: Usuario | null;
  /** false hasta que Firebase recupera la sesión guardada */
  listo: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (datos: Registro) => Promise<void>;
  logout: () => Promise<void>;
}

async function cargarPerfil(uid: string) {
  const snap = await getDoc(doc(db, 'usuarios', uid));
  const user = snap.exists() ? ({ ...snap.data(), id: uid } as Usuario) : null;
  useAuth.setState({ user, isAuthenticated: !!user, listo: true });
}

const mensajes: Record<string, string> = {
  'auth/invalid-credential': 'Email o contraseña incorrectos',
  'auth/email-already-in-use': 'Ya existe una cuenta con ese email',
  'auth/weak-password': 'La contraseña es muy corta',
  'auth/too-many-requests': 'Demasiados intentos. Probá más tarde',
};
const traducir = (e: { code?: string; message: string }) => new Error(mensajes[e.code ?? ''] ?? e.message);

export const useAuth = create<AuthStore>()(() => ({
  user: null,
  listo: false,
  isAuthenticated: false,

  login: async (email, password) => {
    const { user } = await signInWithEmailAndPassword(auth, email, password).catch((e) => { throw traducir(e); });
    await cargarPerfil(user.uid);
  },

  register: async ({ password, ...datos }) => {
    const { user } = await createUserWithEmailAndPassword(auth, datos.email, password).catch((e) => { throw traducir(e); });
    await setDoc(doc(db, 'usuarios', user.uid), {
      ...datos, email: user.email, rol: 'MAYORISTA', aprobado: false, creado: serverTimestamp(),
    });
    await cargarPerfil(user.uid);
  },

  logout: () => signOut(auth),
}));

if (typeof window !== 'undefined') {
  onAuthStateChanged(auth, (u) => {
    if (u) cargarPerfil(u.uid).catch(() => useAuth.setState({ listo: true }));
    else useAuth.setState({ user: null, isAuthenticated: false, listo: true });
  });
}

export const veMayorista = (u: Usuario | null) =>
  !!u && (u.rol === 'ADMIN' || (u.rol === 'MAYORISTA' && u.aprobado));
