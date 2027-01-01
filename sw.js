// Guarda la app en el teléfono para que abra al instante y sin internet.
// Responde con la copia guardada y, de fondo, busca si hay una versión nueva para la próxima vez.
const CAJA = "mis-finanzas-1";
const ARCHIVOS = ["./", "index.html", "icons.js", "datos.js", "manifest.webmanifest", "icono-180.png", "icono-192.png", "icono-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CAJA).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith("mis-finanzas-") && k !== CAJA).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const clave = e.request.mode === "navigate" ? "index.html" : e.request;
  e.respondWith((async () => {
    const caja = await caches.open(CAJA), guardado = await caja.match(clave, { ignoreSearch: true });
    const red = fetch(e.request, { cache: "no-cache" }).then(r => { if (r.ok && !r.redirected) return caja.put(clave, r.clone()).then(() => r); return r; });
    if (guardado) { e.waitUntil(red.catch(() => {})); return guardado; }
    return red;
  })());
});
