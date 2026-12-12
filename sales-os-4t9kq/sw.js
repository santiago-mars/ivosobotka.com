/* Sales OS: offline režim. Vždy nejdřív síť (čerstvý obsah), bez signálu poslední uložená verze. Obsah zůstává zašifrovaný. */
/* verze 202612121826 (mění se s každým sestavením, aby se uložená kopie obnovila) */
const C = 'sos-1', BASE = new URL(self.registration.scope).pathname;
const HNED = ['', 'app.css', 'app.js', 'd.bin', 'k.json', 's.bin', 'manifest.webmanifest', 'icon-192.png'];   // uložit už při prvním otevření
self.addEventListener('install', e => e.waitUntil(
  caches.open(C).then(c => Promise.all(HNED.map(f => fetch(BASE + f, {cache: 'no-cache'}).then(r => r.ok && c.put(BASE + f, r)).catch(() => {})))).then(() => self.skipWaiting())
));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(BASE)) return;
  e.respondWith(
    fetch(r).then(res => {
      if (res.ok) { const kopie = res.clone(); caches.open(C).then(c => c.put(u.pathname, kopie)); }
      return res;
    }).catch(() => caches.match(u.pathname).then(m => m || Response.error()))
  );
});
