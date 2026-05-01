/**
 * Inicialización lazy de Firebase.
 *
 * Si las variables `VITE_FIREBASE_*` no están definidas, `getDb()` devuelve `null`
 * y la app sigue funcionando 100% offline contra `localStorage`. Esto permite que
 * el dev local funcione sin tener una cuenta de Firebase configurada todavía.
 */

import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from 'firebase/firestore';

let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let configured: boolean | null = null;

function readConfig() {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN;
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  const storageBucket = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET;
  const messagingSenderId = import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID;
  const appId = import.meta.env.VITE_FIREBASE_APP_ID;

  if (!apiKey || !projectId || !appId) return null;

  return {
    apiKey,
    authDomain,
    projectId,
    storageBucket,
    messagingSenderId,
    appId,
  };
}

export function isFirebaseConfigured(): boolean {
  if (configured !== null) return configured;
  configured = readConfig() !== null;
  return configured;
}

export function getDb(): Firestore | null {
  if (db) return db;
  if (!isFirebaseConfigured()) return null;

  const cfg = readConfig();
  if (!cfg) return null;

  try {
    app = initializeApp(cfg);
    db = initializeFirestore(app, {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    });
    return db;
  } catch (err) {
    console.warn('[SpendFlow] Firebase no se pudo inicializar:', err);
    configured = false;
    return null;
  }
}
