import { getApps, initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';

const emuladores = process.env.NEXT_PUBLIC_EMULADORES === '1';

const config = emuladores
  ? { apiKey: 'demo', authDomain: 'demo-nanos.firebaseapp.com', projectId: 'demo-nanos', appId: 'demo' }
  : {
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'sin-configurar',
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'sin-configurar',
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    };

const primera = getApps().length === 0;
const app = primera ? initializeApp(config) : getApps()[0];

export const auth = getAuth(app);
export const db = getFirestore(app);

if (emuladores && primera) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
}
