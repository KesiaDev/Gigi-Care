import { supabase } from "@/integrations/supabase/client";
import sitterConfig from "@/config/sitter";

/**
 * Sends an email notification to a tutor via edge function
 */
export const sendEmailNotification = async (
  to: string,
  petName: string,
  type: string,
  title: string,
  message: string
) => {
  try {
    const { data, error } = await supabase.functions.invoke("send-notification-email", {
      body: { to, petName, type, title, message, brandName: sitterConfig.brandName },
    });
    if (error) {
      console.error("Email notification error:", error);
    }
    return data;
  } catch (err) {
    console.error("Failed to send email notification:", err);
  }
};

/**
 * Request push notification permission and return subscription
 */
export const requestPushPermission = async (): Promise<boolean> => {
  if (!("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;
  const result = await Notification.requestPermission();
  return result === "granted";
};

/**
 * Show a local push notification (for PWA)
 */
export const showLocalNotification = (title: string, body: string, icon = "/icons/paw-notification.png") => {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  
  if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
    navigator.serviceWorker.ready.then((registration) => {
      registration.showNotification(title, {
        body,
        icon,
        badge: "/icons/paw-notification.png",
        tag: `gio-pet-${Date.now()}`,
        vibrate: [200, 100, 200],
      } as NotificationOptions);
    });
  } else {
    new Notification(title, { body, icon });
  }
};
