/**
 * Storage para Supabase Auth – usa Capacitor Preferences no app nativo,
 * localStorage no navegador
 */
import { Capacitor } from "@capacitor/core";

const isNative = typeof window !== "undefined" && Capacitor.isNativePlatform();

function createAsyncStorage() {
  if (!isNative) {
    return localStorage;
  }
  let prefs: any = null;
  const init = async () => {
    if (prefs) return prefs;
    try {
      const m = await import("@capacitor/preferences");
      prefs = m.Preferences;
      return prefs;
    } catch {
      return null;
    }
  };
  return {
    getItem: async (key: string) => {
      const p = await init();
      if (p) {
        try {
          const { value } = await p.get({ key });
          return value;
        } catch {
          return null;
        }
      }
      return localStorage.getItem(key);
    },
    setItem: async (key: string, value: string) => {
      const p = await init();
      if (p) {
        try {
          await p.set({ key, value });
          return;
        } catch {}
      }
      localStorage.setItem(key, value);
    },
    removeItem: async (key: string) => {
      const p = await init();
      if (p) {
        try {
          await p.remove({ key });
          return;
        } catch {}
      }
      localStorage.removeItem(key);
    },
  };
}

export const authStorage = isNative ? createAsyncStorage() : localStorage;
