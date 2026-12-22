/* Guarda la app en el equipo para que abra sin internet. Los gastos no pasan por aquí. */
const CAJA = 'tracker-2', PARTES = ['./', 'manifest.webmanifest', 'icono-180.png', 'icono-192.png', 'icono-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CAJA).then(c => c.addAll(PARTES.map(p => new Request(p, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('tracker-') && n !== CAJA).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') return e.respondWith(pagina(e));
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
/* La versión nueva si hay internet; si no, o si tarda más de 2,5 s, la guardada */
async function pagina(e) {
  const caja = await caches.open(CAJA), copia = await caja.match('./');
  /* no-cache: pregunta siempre a GitHub si cambió, en vez de usar la copia de 10 minutos del navegador */
  const red = fetch(e.request.url, { cache: 'no-cache' }).then(r => { if (r.ok) e.waitUntil(caja.put('./', r.clone())); return r; });
  if (!copia) return red;
  e.waitUntil(red.catch(() => {}));
  return Promise.race([red.then(r => r.ok ? r : copia).catch(() => copia), new Promise(ok => setTimeout(() => ok(copia), 2500))]);
}
