/**
 * Identidad del dispositivo y gestión de "rooms" del usuario.
 *
 * Sin login: cada instalación tiene un `personalRoomCode` aleatorio que actúa
 * como llave de su reto personal. Si el usuario quiere que su reto le aparezca
 * en otro dispositivo, copia el código y lo pega en el otro dispositivo (o
 * comparte un link `https://app/?personal=CODE`).
 *
 * Para los grupos compartidos, guardamos la lista de `sharedRoomCodes` con
 * los grupos a los que el usuario pertenece (por ahora soportamos uno activo,
 * pero el modelo lo deja extender a múltiples grupos sin romper datos).
 *
 * Todo persiste en localStorage. Si el usuario borra la PWA, pierde el código
 * (igual que con cualquier app). Por eso conviene mostrarle el código en
 * Settings con un botón "Compartir/Copiar".
 */

import { generateRoomCode } from '@/services/sync';

const KEY_DEVICE_ID = '@spendflow:device_id';
const KEY_PERSONAL_ROOM = '@spendflow:personal_room';
const KEY_ACTIVE_SHARED_ROOM = '@spendflow:shared_room';
const KEY_MEMBER_ID = '@spendflow:member_id'; // identidad del usuario dentro de grupos shared

function readLS(key: string): string | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function writeLS(key: string, value: string | null) {
  try {
    if (typeof window === 'undefined') return;
    if (value == null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    /* ignored */
  }
}

export function getDeviceId(): string {
  let id = readLS(KEY_DEVICE_ID);
  if (!id) {
    id = generateRoomCode(12);
    writeLS(KEY_DEVICE_ID, id);
  }
  return id;
}

/**
 * Devuelve el room code del reto personal. Si nunca existió, genera uno nuevo
 * (efectivamente "creando" la primera sesión).
 */
export function getOrCreatePersonalRoomCode(): string {
  let code = readLS(KEY_PERSONAL_ROOM);
  if (!code) {
    code = generateRoomCode(8);
    writeLS(KEY_PERSONAL_ROOM, code);
  }
  return code;
}

/** Cambia el room code activo (al pegar el código de otro dispositivo). */
export function setPersonalRoomCode(code: string) {
  writeLS(KEY_PERSONAL_ROOM, code || null);
}

export function getPersonalRoomCode(): string | null {
  return readLS(KEY_PERSONAL_ROOM);
}

export function getActiveSharedRoomCode(): string | null {
  return readLS(KEY_ACTIVE_SHARED_ROOM);
}

export function setActiveSharedRoomCode(code: string | null) {
  writeLS(KEY_ACTIVE_SHARED_ROOM, code);
}

/** ID estable del usuario dentro de los grupos compartidos. Persistente entre grupos. */
export function getOrCreateMemberId(): string {
  let id = readLS(KEY_MEMBER_ID);
  if (!id) {
    id = generateRoomCode(10);
    writeLS(KEY_MEMBER_ID, id);
  }
  return id;
}
