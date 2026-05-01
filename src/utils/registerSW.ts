/**
 * Registro del Service Worker.
 * Lo intentamos registrar siempre que el navegador soporte SW.
 * En desarrollo (Vite dev server) saltamos el registro para evitar cache de HMR.
 */

export function registerServiceWorker() {
  if (typeof window === 'undefined') return;
  if (!('serviceWorker' in navigator)) return;
  if (import.meta.env.DEV) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .catch((err) => {
        console.warn('[SpendFlow] No se pudo registrar el Service Worker:', err);
      });
  });
}
