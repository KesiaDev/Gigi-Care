/**
 * Utilitário de plataforma – detecta se está rodando como app nativo (Capacitor)
 */
import { Capacitor } from "@capacitor/core";

export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform();
}
