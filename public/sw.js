// Service Worker for Gio Pet Sitter PWA
const CACHE_NAME = "gio-pet-v1";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// Handle push notifications
self.addEventListener("push", (event) => {
  const data = event.data ? event.data.json() : { title: "🐾 Gio Pet Sitter", body: "Nova atualização!" };
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/icons/paw-notification.png",
      badge: "/icons/paw-notification.png",
      vibrate: [200, 100, 200],
    })
  );
});

// Handle notification click
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window" }).then((clients) => {
      if (clients.length > 0) {
        clients[0].focus();
      } else {
        self.clients.openWindow("/tutor");
      }
    })
  );
});
