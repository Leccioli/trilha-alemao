// Versão 2: também guarda as folhas (material.js).
// Guarda a página para abrir sem internet. Com internet, busca sempre a versão mais nova.
const NOME = 'trilha-do-alemao', ARQ = ['./', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(NOME).then(c => c.addAll(ARQ).then(() => c.add('material.js').catch(() => {})))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const pagina = e.request.mode === 'navigate', chave = pagina ? './' : e.request;
  e.respondWith((async () => {
    const c = await caches.open(NOME), guardado = await c.match(chave);
    const rede = fetch(e.request).then(r => { if (r.ok) c.put(chave, r.clone()); return r; });
    if (!guardado) return rede;
    // internet lenta: depois de 3 segundos abre a versão guardada
    return Promise.race([rede.then(r => r.ok ? r : guardado, () => guardado), new Promise(r => setTimeout(r, 3000, guardado))]);
  })());
});
