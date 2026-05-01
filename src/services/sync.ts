/**
 * Sync engine genérico.
 *
 * Cada "documento" se identifica por un `roomCode` (alfanumérico, 8-10 chars).
 * El roomCode actúa como ID del doc en Firestore; cualquiera con el código puede
 * leer y escribir. Es el mismo modelo de "share by link" de Google Docs/Trello.
 *
 * Si Firebase no está configurado o no hay roomCode, el engine cae a localStorage
 * puro y las operaciones se vuelven no-op para la red.
 *
 * El cliente del engine recibe updates por callback y puede empujar cambios
 * llamando a `save(state)`. El engine resuelve conflictos con last-write-wins
 * usando el campo `updatedAt` del estado.
 */

import {
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  type Unsubscribe,
} from 'firebase/firestore';

import { getDb, isFirebaseConfigured } from '@/services/firebase';
import { storage } from '@/utils/storage';

export type SyncState<T> = T & {
  /** Último update — usado para LWW conflict resolution. */
  updatedAt: number;
};

export type SyncEngine<T> = {
  /** Cancela suscripciones y libera recursos. */
  destroy: () => void;
  /** Persiste un estado nuevo localmente y lo empuja al servidor (si hay roomCode). */
  save: (state: T) => Promise<void>;
};

type SyncOptions<T> = {
  /** Colección de Firestore (ej: "personalRooms", "sharedRooms"). */
  collection: string;
  /** Código del room. Si es null, solo se usa cache local. */
  roomCode: string | null;
  /** Clave de localStorage para el cache local. */
  localKey: string;
  /** Estado por default cuando no hay nada guardado. */
  defaultValue: T;
  /** Validador/normalizador del estado leído (cualquier source). */
  parse: (raw: unknown) => T;
  /** Callback que recibe cualquier nuevo estado (local o remoto). */
  onChange: (state: T) => void;
};

export function createSyncEngine<T>(opts: SyncOptions<T>): SyncEngine<T> {
  let unsubscribeRemote: Unsubscribe | null = null;
  let lastSeenUpdatedAt = 0;
  let destroyed = false;

  const cloudEnabled = Boolean(opts.roomCode) && isFirebaseConfigured();

  // 1) Hidratamos desde localStorage primero (rápido, offline).
  void hydrateLocal();

  // 2) Si hay roomCode + Firebase, conectamos el snapshot listener.
  if (cloudEnabled) {
    void connectRemote();
  }

  async function hydrateLocal() {
    try {
      const raw = await storage.getItem(opts.localKey);
      if (!raw) {
        opts.onChange(opts.defaultValue);
        return;
      }
      const parsed = JSON.parse(raw);
      const state = opts.parse(parsed);
      lastSeenUpdatedAt = (parsed?.updatedAt as number) ?? 0;
      opts.onChange(state);
    } catch {
      opts.onChange(opts.defaultValue);
    }
  }

  async function connectRemote() {
    const db = getDb();
    if (!db || !opts.roomCode) return;

    const ref = doc(db, opts.collection, opts.roomCode);

    unsubscribeRemote = onSnapshot(
      ref,
      (snap) => {
        if (destroyed) return;
        if (!snap.exists()) return;
        const data = snap.data() ?? {};
        const remoteUpdatedAt = Number(data.updatedAt) || 0;

        // LWW: solo aplicamos si el remoto es estrictamente más nuevo.
        if (remoteUpdatedAt > lastSeenUpdatedAt) {
          lastSeenUpdatedAt = remoteUpdatedAt;
          const state = opts.parse(data);
          opts.onChange(state);
          // Persistimos el snapshot remoto en cache local.
          void storage.setItem(opts.localKey, JSON.stringify(data));
        }
      },
      (err) => {
        console.warn('[SpendFlow] Error en snapshot listener:', err);
      },
    );
  }

  async function save(state: T) {
    const updatedAt = Date.now();
    lastSeenUpdatedAt = updatedAt;
    const payload: SyncState<T> = { ...state, updatedAt };

    // 1) Cache local primero (instantáneo).
    await storage.setItem(opts.localKey, JSON.stringify(payload));

    // 2) Push remoto si corresponde (best-effort, no bloqueamos al usuario).
    if (cloudEnabled) {
      const db = getDb();
      if (!db || !opts.roomCode) return;
      try {
        const ref = doc(db, opts.collection, opts.roomCode);
        await setDoc(
          ref,
          { ...payload, serverUpdatedAt: serverTimestamp() },
          { merge: false },
        );
      } catch (err) {
        // Silenciamos: si no hay red, la persistencia local Firestore
        // hace el flush cuando vuelva la conexión.
        console.warn('[SpendFlow] No se pudo sincronizar al servidor:', err);
      }
    }
  }

  return {
    destroy() {
      destroyed = true;
      unsubscribeRemote?.();
      unsubscribeRemote = null;
    },
    save,
  };
}

/**
 * Genera un código de room legible: 8 caracteres alfanuméricos sin caracteres ambiguos.
 * Excluimos 0/O y 1/I/l para evitar confusión al transcribir.
 */
const ROOM_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateRoomCode(length = 8): string {
  let out = '';
  const alphabet = ROOM_ALPHABET;
  const cryptoObj = typeof crypto !== 'undefined' ? crypto : null;
  if (cryptoObj?.getRandomValues) {
    const buf = new Uint32Array(length);
    cryptoObj.getRandomValues(buf);
    for (let i = 0; i < length; i += 1) {
      out += alphabet[buf[i] % alphabet.length];
    }
    return out;
  }
  for (let i = 0; i < length; i += 1) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
}

/** Normaliza un código que el usuario pegó: mayúsculas, sin espacios. */
export function normalizeRoomCode(input: string): string {
  return input.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
}
