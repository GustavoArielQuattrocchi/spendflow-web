/**
 * Sube las variables de `.env.local` al proyecto Vercel linkeado.
 *
 * Pre-requisitos:
 *   1. `npx vercel login` (una vez por máquina).
 *   2. El proyecto ya tiene que estar linkeado a Vercel — si todavía no
 *      hiciste un deploy, corré `npx vercel` antes (te crea el proyecto).
 *      También sirve `npx vercel link` si querés solo asociar sin deploy.
 *
 * Uso:
 *   node scripts/upload-vercel-env.mjs              # sube a production por default
 *   node scripts/upload-vercel-env.mjs preview      # sube al ambiente "preview"
 *   node scripts/upload-vercel-env.mjs development  # sube al ambiente "development"
 *
 * Si ya existe la var en Vercel para ese ambiente, la pisamos (remove + add).
 */

import { existsSync, readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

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
const OK = `${COLOR.green}✓${COLOR.reset}`;
const FAIL = `${COLOR.red}✗${COLOR.reset}`;
const WARN = `${COLOR.yellow}!${COLOR.reset}`;

const env = process.argv[2] || 'production';
if (!['production', 'preview', 'development'].includes(env)) {
  console.error(`${FAIL} Ambiente inválido: ${env}`);
  console.error('   Usá: production | preview | development');
  process.exit(1);
}

if (!existsSync(ENV_PATH)) {
  console.error(`${FAIL} No existe ${COLOR.cyan}.env.local${COLOR.reset}`);
  process.exit(1);
}

if (!existsSync(resolve(ROOT, '.vercel', 'project.json'))) {
  console.error(`${FAIL} El proyecto no está linkeado a Vercel todavía.`);
  console.error('   → Corré primero ${COLOR.cyan}npx vercel${COLOR.reset} (te crea el proyecto)');
  console.error('   → o ${COLOR.cyan}npx vercel link${COLOR.reset} si ya existe en tu cuenta');
  process.exit(1);
}

function parseEnv(text) {
  const out = {};
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq < 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (value) out[key] = value;
  }
  return out;
}

function runVercel(args, stdinValue = null) {
  return new Promise((resolveProm) => {
    const child = spawn('npx', ['vercel', ...args], {
      cwd: ROOT,
      shell: true,
      stdio: stdinValue != null ? ['pipe', 'pipe', 'pipe'] : ['inherit', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => (stdout += chunk.toString()));
    child.stderr.on('data', (chunk) => (stderr += chunk.toString()));

    if (stdinValue != null) {
      child.stdin.write(stdinValue);
      child.stdin.end();
    }

    child.on('close', (code) => {
      resolveProm({ code, stdout, stderr });
    });
  });
}

async function removeIfExists(key) {
  const result = await runVercel(['env', 'rm', key, env, '--yes']);
  return result.code === 0;
}

async function addEnv(key, value) {
  const result = await runVercel(['env', 'add', key, env], value);
  return result;
}

const variables = parseEnv(readFileSync(ENV_PATH, 'utf8'));
const keys = Object.keys(variables).filter((k) => k.startsWith('VITE_FIREBASE_'));

if (keys.length === 0) {
  console.error(`${FAIL} No se encontraron variables VITE_FIREBASE_* en .env.local`);
  process.exit(1);
}

console.log(`${COLOR.bold}Subiendo ${keys.length} variables al ambiente "${env}"...${COLOR.reset}\n`);

let okCount = 0;
let failCount = 0;

for (const key of keys) {
  process.stdout.write(`  ${key}... `);

  // Intentamos remover por si ya existe (silencioso si no existe).
  const removed = await removeIfExists(key);

  // Agregamos.
  const { code, stderr } = await addEnv(key, variables[key]);

  if (code === 0) {
    console.log(`${OK}${removed ? ` ${COLOR.cyan}(reemplazada)${COLOR.reset}` : ''}`);
    okCount += 1;
  } else {
    console.log(`${FAIL}`);
    if (stderr.trim()) {
      console.log(`    ${stderr.trim().split('\n').join('\n    ')}`);
    }
    failCount += 1;
  }
}

console.log();
if (failCount === 0) {
  console.log(`${OK} ${COLOR.green}${okCount} variables subidas a "${env}".${COLOR.reset}`);
  console.log(`${WARN} Acordate: tras cambiar env vars hay que redeployar para que tomen efecto.`);
  console.log(`   → Corré ${COLOR.cyan}npm run deploy${COLOR.reset} ahora.`);
} else {
  console.log(`${FAIL} ${COLOR.red}${failCount}/${keys.length} variables fallaron al subirse.${COLOR.reset}`);
  process.exit(1);
}
