/**
 * Wrapper sobre localStorage con la misma forma asíncrona que tenía AsyncStorage,
 * para que el resto del código (contextos, etc.) no necesite saber del cambio.
 *
 * Si en el futuro queremos pasar a IndexedDB (por límite de tamaño), basta con
 * reimplementar acá usando idb-keyval o similar — la API queda igual.
 */

export const storage = {
  async getItem(key: string): Promise<string | null> {
    try {
      if (typeof window === 'undefined') return null;
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },

  async setItem(key: string, value: string): Promise<void> {
    try {
      if (typeof window === 'undefined') return;
      window.localStorage.setItem(key, value);
    } catch {
      // Quota exceeded o modo privado: fallamos en silencio.
      // En producción podríamos mostrar un Snackbar con Copy.errors.storage.
    }
  },

  async removeItem(key: string): Promise<void> {
    try {
      if (typeof window === 'undefined') return;
      window.localStorage.removeItem(key);
    } catch {
      // ignorado
    }
  },
};
