// Garde l'application dans le téléphone : elle s'ouvre sans réseau, et se met à jour en arrière-plan.
const RESERVE = 'carnet-1', FICHIERS = ['./', 'app.bin', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png'];
const frais = f => new Request(f, { cache: 'no-cache' });
self.addEventListener('install', e => e.waitUntil(caches.open(RESERVE).then(c => c.addAll(FICHIERS.map(frais))).then(() => self.skipWaiting())));
// La page ouverte vérifie alors si la version gardée est plus récente que la sienne.
const prevenir = async () => { for (const c of await self.clients.matchAll()) c.postMessage('version'); };
self.addEventListener('activate', e => e.waitUntil(self.clients.claim().then(prevenir)));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url), base = new URL('./', self.location).href;
  if (e.request.method !== 'GET' || !url.href.startsWith(base)) return;
  const nom = e.request.mode === 'navigate' ? './' : url.href.slice(base.length).split(/[?#]/)[0] || './';
  if (!FICHIERS.includes(nom)) return;
  e.respondWith(caches.open(RESERVE).then(async c => {
    const garde = await c.match(new URL(nom, base).href);
    const neuf = fetch(frais(new URL(nom, base).href)).then(async r => { if (r.ok) { await c.put(new URL(nom, base).href, r.clone()); if (nom === 'app.bin') await prevenir(); } return r; });
    if (garde) { e.waitUntil(neuf.catch(() => {})); return garde; }
    return neuf;
  }));
});
