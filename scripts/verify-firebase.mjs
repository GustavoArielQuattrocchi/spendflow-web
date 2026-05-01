/**
 * Verificador de vinculación Firebase para SpendFlow.
 *
 * Lee `.env.local`, inicializa Firebase con esa config, y ejecuta un ciclo
 * write → read → delete contra Firestore en las dos colecciones que usa la app
 * (`personalRooms` y `sharedRooms`) para validar que:
 *
 *   1. Las variables de entorno están todas y son válidas.
 *   2. El proyecto Firebase responde (apiKey + projectId correctos).
 *   3. Firestore está creado en ese proyecto.
 *   4. Las reglas permiten read/write con `roomCode` válido y bloquean inválido.
 *
 * Uso: `node scripts/verify-firebase.mjs`
 */

import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const ENV_PATH = resolve(ROOT, '.env.local');

const COLOR = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  bold: '\x1b[1m',
};

function tag(label, color) {
  return `${color}${label}${COLOR.reset}`;
}

const OK = tag('✓', COLOR.green);
const FAIL = tag('✗', COLOR.red);
const WARN = tag('!', COLOR.yellow);

function loadEnv() {
  if (!existsSync(ENV_PATH)) {
    console.error(`${FAIL} No existe ${tag('.env.local', COLOR.cyan)} en la raíz del proyecto.`);
    console.error(`  → Copiá ${tag('.env.example', COLOR.cyan)} a ${tag('.env.local', COLOR.cyan)} y pegá tus credenciales.`);
    process.exit(1);
  }
  const raw = readFileSync(ENV_PATH, 'utf8');
  const env = {};
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq < 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    env[key] = value;
  }
  return env;
}

function checkEnvShape(env) {
  console.log(`\n${COLOR.bold}1. Variables de entorno${COLOR.reset}`);
  const required = [
    'VITE_FIREBASE_API_KEY',
    'VITE_FIREBASE_AUTH_DOMAIN',
    'VITE_FIREBASE_PROJECT_ID',
    'VITE_FIREBASE_STORAGE_BUCKET',
    'VITE_FIREBASE_MESSAGING_SENDER_ID',
    'VITE_FIREBASE_APP_ID',
  ];

  let allOk = true;
  for (const key of required) {
    const value = env[key];
    if (!value) {
      console.log(`  ${FAIL} ${key} — vacía`);
      allOk = false;
      continue;
    }
    console.log(`  ${OK} ${key} = ${maskSecret(value)}`);
  }

  if (!allOk) {
    console.error(`\n${FAIL} Faltan variables. Completá .env.local y volvé a correr.`);
    process.exit(1);
  }

  // Validaciones suaves de forma típica
  if (!/^AIza[A-Za-z0-9_-]{20,}$/.test(env.VITE_FIREBASE_API_KEY)) {
    console.log(`  ${WARN} VITE_FIREBASE_API_KEY no tiene la forma típica (debería empezar con "AIza...")`);
  }
  if (!env.VITE_FIREBASE_AUTH_DOMAIN.endsWith('.firebaseapp.com')) {
    console.log(`  ${WARN} VITE_FIREBASE_AUTH_DOMAIN no termina en .firebaseapp.com`);
  }
  if (!/^1:\d+:web:[a-f0-9]+$/.test(env.VITE_FIREBASE_APP_ID)) {
    console.log(`  ${WARN} VITE_FIREBASE_APP_ID no tiene la forma típica (1:NNNN:web:HHHH)`);
  }
}

function maskSecret(value) {
  if (value.length <= 10) return '••••';
  return `${value.slice(0, 6)}…${value.slice(-4)} (${value.length} chars)`;
}

async function checkFirestore(env) {
  console.log(`\n${COLOR.bold}2. Inicialización Firebase${COLOR.reset}`);

  const { initializeApp } = await import('firebase/app');
  const { getFirestore, doc, setDoc, getDoc, deleteDoc } = await import('firebase/firestore');

  let app;
  try {
    app = initializeApp({
      apiKey: env.VITE_FIREBASE_API_KEY,
      authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: env.VITE_FIREBASE_APP_ID,
    });
    console.log(`  ${OK} initializeApp() OK — projectId: ${env.VITE_FIREBASE_PROJECT_ID}`);
  } catch (err) {
    console.error(`  ${FAIL} initializeApp() falló: ${err.message}`);
    process.exit(1);
  }

  const db = getFirestore(app);
  const testCode = 'TEST' + Math.random().toString(36).slice(2, 8).toUpperCase();

  console.log(`\n${COLOR.bold}3. Test de escritura en personalRooms (regla: roomCode entre 6-16 chars)${COLOR.reset}`);
  const okWrite = await tryWrite(db, 'personalRooms', testCode, {
    budget: 12345,
    expenses: [],
    updatedAt: Date.now(),
  });

  console.log(`\n${COLOR.bold}4. Test de lectura${COLOR.reset}`);
  const okRead = await tryRead(db, 'personalRooms', testCode);

  console.log(`\n${COLOR.bold}5. Test de escritura en sharedRooms${COLOR.reset}`);
  const okWriteShared = await tryWrite(db, 'sharedRooms', testCode, {
    members: [],
    expenses: [],
    updatedAt: Date.now(),
  });

  console.log(`\n${COLOR.bold}6. Test de regla negativa (código inválido, debería FALLAR)${COLOR.reset}`);
  const okRulesNegative = await tryWriteShouldFail(db, 'personalRooms', 'AB', {
    budget: 0,
    expenses: [],
    updatedAt: Date.now(),
  });

  console.log(`\n${COLOR.bold}7. Cleanup${COLOR.reset}`);
  await tryDelete(db, 'personalRooms', testCode);
  await tryDelete(db, 'sharedRooms', testCode);

  console.log(`\n${COLOR.bold}Resultado:${COLOR.reset}`);
  if (okWrite && okRead && okWriteShared && okRulesNegative) {
    console.log(`${OK} ${tag('Vinculación Firebase OK', COLOR.green)} — la app debería funcionar 100% en modo cloud.`);
    process.exit(0);
  } else {
    console.log(`${FAIL} Hay problemas. Revisá los detalles arriba.`);
    process.exit(1);
  }
}

async function tryWrite(db, collection, code, data) {
  try {
    const { doc, setDoc } = await import('firebase/firestore');
    await setDoc(doc(db, collection, code), data);
    console.log(`  ${OK} setDoc(${collection}/${code}) OK`);
    return true;
  } catch (err) {
    console.error(`  ${FAIL} setDoc falló: ${err.code ?? ''} ${err.message}`);
    if (err.code === 'permission-denied') {
      console.error(`  ${WARN} Las reglas Firestore están rechazando la escritura.`);
      console.error(`     → Asegurate de haber pegado el contenido de firestore.rules en la consola Firebase y haberlo publicado.`);
    } else if (err.code === 'unavailable' || /offline|network/i.test(err.message)) {
      console.error(`  ${WARN} Firestore no responde — ¿la base de datos está creada en ese proyecto?`);
      console.error(`     → Console Firebase → Build → Firestore Database → Crear base de datos.`);
    } else if (/api key not valid/i.test(err.message)) {
      console.error(`  ${WARN} La API key no es válida — copiá de nuevo desde Firebase Console.`);
    }
    return false;
  }
}

async function tryRead(db, collection, code) {
  try {
    const { doc, getDoc } = await import('firebase/firestore');
    const snap = await getDoc(doc(db, collection, code));
    if (snap.exists()) {
      console.log(`  ${OK} getDoc(${collection}/${code}) OK — keys: ${Object.keys(snap.data()).join(', ')}`);
      return true;
    }
    console.log(`  ${WARN} getDoc dijo que el doc no existe (¿setDoc anterior falló?)`);
    return false;
  } catch (err) {
    console.error(`  ${FAIL} getDoc falló: ${err.code ?? ''} ${err.message}`);
    return false;
  }
}

async function tryWriteShouldFail(db, collection, code, data) {
  try {
    const { doc, setDoc } = await import('firebase/firestore');
    await setDoc(doc(db, collection, code), data);
    console.log(`  ${FAIL} setDoc con código corto (${code}, ${code.length} chars) NO falló — las reglas permiten códigos inválidos. Revisá firestore.rules.`);
    return false;
  } catch (err) {
    if (err.code === 'permission-denied') {
      console.log(`  ${OK} Las reglas rechazaron código inválido (${code}, ${code.length} chars) — todo OK.`);
      return true;
    }
    console.log(`  ${WARN} Falló pero por otro motivo: ${err.code ?? ''} ${err.message}`);
    return true;
  }
}

async function tryDelete(db, collection, code) {
  try {
    const { doc, deleteDoc } = await import('firebase/firestore');
    await deleteDoc(doc(db, collection, code));
    console.log(`  ${OK} cleanup ${collection}/${code}`);
  } catch (err) {
    if (err.code === 'permission-denied') {
      console.log(`  ${WARN} cleanup ${collection}/${code} bloqueado por regla (esperado: regla niega delete). Borralo a mano si querés.`);
    } else {
      console.log(`  ${WARN} cleanup falló: ${err.message}`);
    }
  }
}

const env = loadEnv();
checkEnvShape(env);
await checkFirestore(env);
