/* Frenchy service worker: offline app shell, cache-first for static assets,
 * plus memorization notifications (no server push — everything is local).
 * Notification tiers:
 *  - page timers while the app is alive (page calls showNotification);
 *  - Periodic Background Sync wake-ups here (Chrome/Android installed PWA;
 *    the browser chooses the real interval, often 12h+);
 *  - notificationclick focuses/opens the deep link (?go=verbs etc.).
 */
const CACHE = "frenchy-v7";
const NOTIF_CACHE = "frenchy-notif-v1";
const AUDIO_CACHE = "frenchy-real-audio-v6";
const NOTIF_QUEUE_URL = "/__frenchy_notif_queue";
const CORE = ["/", "/manifest.webmanifest", "/icon-192.png", "/icon-512.png", "/icon.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(CORE))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE && k !== NOTIF_CACHE && k !== AUDIO_CACHE).map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  // Real human recordings stream same-origin via /api/audio/{id}.
  // Cache only full 200 responses: caching a partial 206 range
  // response throws and used to break playback entirely. Range
  // requests go straight to the network. Never precached/autoplay.
  if (url.origin === self.location.origin && (url.pathname.startsWith("/api/audio/") || url.pathname === "/story-real-voices.mp3" || url.pathname.startsWith("/day-real-voices"))) {
    if (request.headers.has("range")) return;
    event.respondWith(
      caches.open(AUDIO_CACHE).then((cache) =>
        cache.match(request).then((cached) => {
          if (cached) return cached;
          return fetch(request).then((res) => {
            if (res.status === 200) {
              cache.put(request, res.clone()).catch(() => {});
            }
            return res;
          });
        })
      )
    );
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (url.pathname === NOTIF_QUEUE_URL) return; // internal queue storage only

  // Navigations: network first, fall back to cached shell offline.
  // (Deep links like /?go=verbs load the shell; the page routes from there.)
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put("/", copy));
          return res;
        })
        .catch(() => caches.match("/"))
    );
    return;
  }

  // Static assets: cache first, then network (and cache the result).
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return res;
      });
    })
  );
});

// Page asks to activate the new version (update toast -> reload).
// Page also hands over the notification queue for app-closed wake-ups.
self.addEventListener("message", (event) => {
  if (!event.data) return;
  if (event.data.type === "SKIP_WAITING") self.skipWaiting();
  if (event.data.type === "FRENCHY_NOTIFICATION_QUEUE") {
    const payload = JSON.stringify({
      settings: event.data.settings || null,
      items: Array.isArray(event.data.items) ? event.data.items : [],
      savedAt: Date.now(),
    });
    event.waitUntil(
      caches
        .open(NOTIF_CACHE)
        .then((cache) =>
          cache.put(
            NOTIF_QUEUE_URL,
            new Response(payload, { headers: { "Content-Type": "application/json" } })
          )
        )
        .catch(() => {})
    );
  }
});

function dayKeyOf(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function timeToMinutes(time) {
  const parts = String(time || "").split(":").map(Number);
  return (parts[0] || 0) * 60 + (parts[1] || 0);
}

function isQuiet(date, settings) {
  if (!settings) return false;
  const start = timeToMinutes(settings.quietStart);
  const end = timeToMinutes(settings.quietEnd);
  if (start === end) return false;
  const minutes = date.getHours() * 60 + date.getMinutes();
  return start < end ? minutes >= start && minutes < end : minutes >= start || minutes < end;
}

// Periodic Background Sync (Chrome/Android installed PWA). The browser
// decides when this actually runs; we show at most one queued item,
// respect enabled/quiet-hours/per-day cap and same-day dedupe.
self.addEventListener("periodicsync", (event) => {
  if (event.tag !== "frenchy-reminders") return;
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(NOTIF_CACHE);
        const stored = await cache.match(NOTIF_QUEUE_URL);
        if (!stored) return;
        const data = await stored.json();
        const settings = data.settings;
        const items = Array.isArray(data.items) ? data.items : [];
        if (!settings || !settings.enabled || items.length === 0) return;
        const now = new Date();
        if (isQuiet(now, settings)) return;
        const today = dayKeyOf(now);
        const sentKeys = Array.isArray(settings.sentKeys) ? settings.sentKeys : [];
        const sentToday = sentKeys.filter((k) => k.startsWith(`${today}|`)).length;
        const perDay = [1, 2, 3].includes(settings.perDay) ? settings.perDay : 2;
        if (sentToday >= perDay) return;
        const item = items.find((i) => i && i.key && !sentKeys.includes(`${today}|${i.key}`));
        if (!item) return;
        await self.registration.showNotification(item.title, {
          body: item.body,
          icon: "/icon-192.png",
          badge: "/icon-192.png",
          tag: `frenchy-${item.key}`,
          data: { url: item.url || "/" },
        });
        const next = {
          settings: {
            ...settings,
            sentKeys: [`${today}|${item.key}`, ...sentKeys].slice(0, 90),
          },
          items: items.filter((i) => i.key !== item.key),
          savedAt: Date.now(),
        };
        await cache.put(
          NOTIF_QUEUE_URL,
          new Response(JSON.stringify(next), { headers: { "Content-Type": "application/json" } })
        );
      } catch (err) {
        /* best effort: a missed reminder is never an error for Adam */
      }
    })()
  );
});

// Tap on a notification: focus the app (and navigate) or open the deep link.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || "/";
  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if ("focus" in client) {
            if ("navigate" in client) {
              return client.navigate(targetUrl).then((c) => (c || client).focus());
            }
            return client.focus();
          }
        }
        if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
        return undefined;
      })
      .catch(() => {
        if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
        return undefined;
      })
  );
});
