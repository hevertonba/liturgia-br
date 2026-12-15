// Service worker do Liturgia.br: só recebe os lembretes (Web Push) e abre a página ao tocar.
// Não guarda páginas em cache.

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  let d = {};
  try {
    d = e.data ? e.data.json() : {};
  } catch {
    d = { body: e.data ? e.data.text() : "" };
  }
  const url = typeof d.url === "string" && d.url.startsWith("/") ? d.url : "/";
  e.waitUntil(
    self.registration.showNotification(d.title || "Liturgia.br", {
      body: d.body || "",
      icon: "/icones/icone-192.png",
      badge: "/icones/badge-96.png",
      tag: d.tag || undefined,
      lang: "pt-BR",
      data: { url },
    }),
  );
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const destino = new URL((e.notification.data && e.notification.data.url) || "/", self.location.origin).href;
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((abas) => {
      for (const aba of abas) {
        if (new URL(aba.url).origin === self.location.origin && "navigate" in aba) return aba.navigate(destino).then((a) => a && a.focus());
      }
      return self.clients.openWindow(destino);
    }),
  );
});
