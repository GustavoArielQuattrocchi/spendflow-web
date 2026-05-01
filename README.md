# SpendFlow PWA

> Tus finanzas, sin drama 💸 — control de gastos personales y compartidos. Instalable en iOS y Android sin pasar por las tiendas, con sync opcional entre dispositivos y entre miembros de un grupo.

PWA construida con **React + TypeScript + Vite**, pensada **mobile-first**, con persistencia local (`localStorage`) y sync opcional vía **Firestore** — sin login.

## Stack

- **React 18 + TypeScript** — UI declarativa, tipada.
- **Vite** — dev server ultra rápido, build optimizado.
- **React Router** — ruteo cliente entre pantallas.
- **lucide-react** — iconos SVG livianos (tree-shaken).
- **Firebase / Firestore** — sync opcional en la nube. Si no lo configurás, todo sigue andando offline.
- **Service Worker manual** + `manifest.json` — instalable como PWA.

## Modos de funcionamiento

### A) Solo-local (default, sin setup)

Si no tocás nada, la app guarda todo en `localStorage` del navegador. Funciona offline y sin servidor. **Cada dispositivo es independiente** — no hay forma de compartir entre celulares ni con otra persona.

### B) Cloud sync (recomendado para uso real)

Configurás un proyecto Firebase (gratis, 5 minutos) y la app gana:

- **Reto personal sincronizado** entre tus dispositivos (mismo "código personal").
- **Gastos compartidos en grupo** entre N personas (estilo Splitwise: cada grupo tiene un código que se comparte por WhatsApp/mensaje).
- **Tiempo real**: cualquier cambio aparece en todos los dispositivos al instante (Firestore listeners).
- **Offline**: Firestore tiene cache persistente. Cargás un gasto sin internet, se sincroniza solo cuando vuelve.

## Cómo correrlo

```bash
npm install
npm start
```

Esto levanta Vite en `http://localhost:5173` y abre el navegador. Con `--host` también queda disponible en tu IP local (ej: `http://192.168.x.x:5173`) para que pruebes desde el celular en la misma red.

### Build de producción

```bash
npm run build
npm run preview
```

`preview` sirve el build estático con el Service Worker activo, así podés probar la instalación PWA y el modo offline.

## Configurar Firebase (5 minutos)

1. Andá a [console.firebase.google.com](https://console.firebase.google.com) → **Agregar proyecto**.
2. En la página principal del proyecto, hacé click en el ícono **`</>` Web** y registrá una app (ej: "SpendFlow").
3. Firebase te muestra un objeto `firebaseConfig`. Copiá esos valores.
4. En tu repo: copiá `.env.example` → `.env.local` y pegá los valores correspondientes.
5. En la consola Firebase: **Build → Firestore Database → Crear base de datos** → modo "Producción" → elegí región.
6. Una vez creada, andá a la pestaña **Reglas**, pegá el contenido de `firestore.rules` que está en este repo, y publicá.
7. Reiniciá `npm start`.

A partir de ahí:

- En "Mi Reto Personal", el botón 📱 (esquina superior derecha) muestra tu **código de sync personal**. Copialo y pegalo en otro dispositivo para compartir el mismo reto.
- En "Gastos Compartidos", al crear un grupo se genera un **código de grupo** que compartís por WhatsApp. Las personas se suman pegándolo desde su propio celular.

## Modelo de identidad (sin login)

- Cada **reto personal** vive en un doc Firestore con ID = `personalRoomCode` (8 chars random). Cualquiera con el código puede leer/escribir. Tu código se guarda en `localStorage` al primer arranque.
- Cada **grupo compartido** vive en un doc Firestore con ID = `sharedRoomCode`. La lista de members la mantiene el mismo doc. Tu identidad dentro de los grupos es un `memberId` estable guardado localmente, así si te re-conectás al grupo desde otro dispositivo (con el mismo `memberId`) mantenés tus pagos.

⚠️ Si alguien obtiene tu código, puede ver y modificar tus datos. Tratalo como tu link de Google Doc compartido. Códigos largos (8+ chars sin caracteres ambiguos) hacen que sean inviables de adivinar por fuerza bruta (~10¹² combinaciones), pero no son secretos criptográficos.

## Algoritmo de settlement (N personas)

Para cualquier número de miembros, calculamos:

```
fairShare = total / N
balance(i) = pagado(i) - fairShare
```

Después minimizamos transferencias con un greedy "deudor más grande paga al acreedor más grande":

1. Separar miembros con balance positivo (acreedores) y negativo (deudores).
2. Ordenar ambos por valor absoluto descendente.
3. El mayor deudor le transfiere al mayor acreedor el `min` entre ambos balances.
4. Restar y repetir hasta que todos queden a 0.

Para 2 personas, degenera al algoritmo original (1 transferencia). Para 3+ personas, suele dar el óptimo o muy cerca, en un orden de transferencias entendible para humanos.

Implementación: `src/utils/settlement.ts`.

## Estructura

```
public/
  manifest.json     # metadata PWA
  sw.js             # Service Worker (cache-first)
  icon-192.png / icon-512.png
src/
  main.tsx          # entrypoint + registro del SW
  App.tsx           # router + providers
  pages/
    Home.tsx        # selector de modo
    Personal.tsx    # reto personal + sync entre dispositivos
    Shared.tsx      # gastos compartidos + grupos
  components/
    CameraScanner.tsx       # getUserMedia + BarcodeDetector
    MainMenuCard.tsx
    Snackbar.tsx
    personal/
      BudgetOverview.tsx
      BudgetSetup.tsx
      ExpenseList.tsx
      QuickExpenseForm.tsx
      PersonalSyncModal.tsx # mostrar/cambiar código personal
    shared/
      GroupOnboarding.tsx   # crear/unirse a grupo
      GroupCodeModal.tsx    # ver/compartir código del grupo
      SettlementCard.tsx    # transferencias mínimas N-personas
      SharedExpenseForm.tsx # selector de N pagadores
      SharedExpenseList.tsx
  context/
    PersonalContext.tsx     # reto personal + sync engine
    SharedContext.tsx       # grupo + N members + sync engine
  services/
    firebase.ts             # init lazy con guard de env vars
    sync.ts                 # sync engine genérico (Firestore + cache local)
    device.ts               # device id, room codes, member id
  types/
    shared.ts               # Member, SharedExpense, Settlement, Transfer
  utils/
    format.ts               # currency / parseAmount / relative time
    settlement.ts           # algoritmo N-personas (greedy)
    storage.ts              # wrapper sobre localStorage
    registerSW.ts           # registro del Service Worker
  styles/
    tokens.css / globals.css
.env.example                # template de variables Firebase
firestore.rules             # reglas de seguridad para pegar en consola
```

## Comandos útiles

```bash
npm start          # dev server con hot reload
npm run build      # type-check + build de producción
npm run preview    # servir el build con SW activo
npx tsc -b         # solo type-check
```

## GitHub + Vercel (deploy automático)

1. **GitHub:** creá un repo vacío (sin README ni `.gitignore` para evitar conflictos), por ejemplo `spendflow-web`.
2. En la carpeta del proyecto:
   ```bash
   git remote add origin https://github.com/TU_USUARIO/spendflow-web.git
   git push -u origin master
   ```
   Si tu rama por defecto es `main`, usá `git branch -M main` antes del push.
3. **Vercel:** en [vercel.com](https://vercel.com) → tu proyecto **SpendFlow** (o importá el repo nuevo) → **Settings → Git** → **Connect Git Repository** → elegí el repo de GitHub y la rama.
4. Cada `git push` a esa rama dispara un build y deploy. El `vercel.json` del repo ya define framework Vite, output `dist` y rewrites para el SPA.

**Variables de entorno en Vercel:** Settings → Environment Variables → copiá las mismas claves que en `.env.example` (`VITE_FIREBASE_*`). Podés usar también `npm run vercel:env` desde tu máquina si ya tenés `.env.local` y el CLI linkeado.

## Privacidad

- **Sin Firebase configurado**: 100% local. Los datos nunca salen del dispositivo.
- **Con Firebase configurado**: los docs viajan a Firestore. Solo quien tenga el código puede acceder. Las reglas Firestore (en `firestore.rules`) bloquean enumeración de la colección y limitan el tamaño del payload.
- No hay cookies de tracking, ni analytics, ni terceros más allá de Firestore.
