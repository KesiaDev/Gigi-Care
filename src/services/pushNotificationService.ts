/**
 * pushNotificationService – Firebase Cloud Messaging
 * Registers FCM token, sends to Supabase for server-side push
 */
import { supabase } from "@/integrations/supabase/client";

const FCM_TOKEN_KEY = "gigicare_fcm_token";

export async function registerFCMToken(
  token: string,
  role: "admin" | "tutor",
  petsitterId?: string | null
): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) return;

  await supabase.from("fcm_tokens").upsert(
    {
      user_email: user.email,
      token,
      role,
      petsitter_id: petsitterId ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "token" }
  );
}

export function getStoredFCMToken(): string | null {
  try {
    return localStorage.getItem(FCM_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredFCMToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(FCM_TOKEN_KEY, token);
    else localStorage.removeItem(FCM_TOKEN_KEY);
  } catch {
    // ignore
  }
}

/**
 * Request notification permission and get FCM token.
 * Requer Firebase configurado (VITE_FIREBASE_VAPID_KEY + firebase package).
 * Sem Firebase, retorna null — não armazena token falso para manter consistência dos dados.
 */
export async function requestNotificationPermission(): Promise<string | null> {
  if (!("Notification" in window)) return null;
  if (Notification.permission === "granted") return getStoredFCMToken();
  if (Notification.permission === "denied") return null;

  const permission = await Notification.requestPermission();
  if (permission !== "granted") return null;

  const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;
  if (vapidKey) {
    try {
      const { getMessaging, getToken } = await import("firebase/messaging");
      const { getApp } = await import("firebase/app");
      const app = getApp();
      const messaging = getMessaging(app);
      const token = await getToken(messaging, { vapidKey });
      if (token) {
        setStoredFCMToken(token);
        return token;
      }
    } catch {
      // Firebase não configurado — retorna null, sem token falso
    }
  }
  return null;
}
