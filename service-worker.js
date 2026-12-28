/* Sub Tuum Praesidium — service worker
   App: cache primeiro, com atualização em segundo plano. Fontes hospedadas em fonts/ (no precache).
   Ao mudar qualquer arquivo do app, aumente VERSAO para forçar a atualização. */
const VERSAO = 'stp-v34';   /* manter igual a APP_VERSAO no index.html (tools/testes/precache.js confere) */
const APP = ['./', './index.html', './missal.js', './formacao.js', './biblia.js', './biblia.css', './pregacoes.js', './cartao.js', './cartao.css', './canto.js', './caminhos.js', './completas.js', './caminhos.css', './manifest.json', './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-180.png', './icons/icon-maskable-512.png', './icons/atalho-missa.png', './icons/atalho-rosario.png', './icons/atalho-oracoes.png', './icons/atalho-calendario.png',
  './data/missal/la-tempora.json', './data/missal/la-sancti.json', './data/missal/la-ordo.json',
  './data/missal/kalendarium.json', './data/missal/ordinario.json', './data/missal/pt-tempora.json', './data/missal/pt-sancti.json', './data/oracoes.json', './data/completas.json', './data/catecismo.json', './data/pregacoes.json', './data/biblia.json', './data/canto.json', './data/viasacra.json', './data/caminhos.json',
  './vendor/exsurge.min.js',   /* desenhador das partituras (310 KB, 95 KB comprimido): no precache de propósito, ver CLAUDE.md > Canto */
  './fonts/eb-garamond-latin.woff2', './fonts/eb-garamond-latin-ext.woff2', './fonts/eb-garamond-italic-latin.woff2', './fonts/eb-garamond-italic-latin-ext.woff2',
  './fonts/cormorant-garamond-latin.woff2', './fonts/cormorant-garamond-latin-ext.woff2'];

self.addEventListener('install', e => {
  /* sem skipWaiting aqui: a versão nova espera e a página mostra "Nova versão disponível"; o toque manda ATIVAR */
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(APP.map(u => new Request(u, { cache: 'reload' })))));
});

self.addEventListener('message', e => { if (e.data && e.data.tipo === 'ATIVAR') self.skipWaiting(); });

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // YouTube, Divinum Officium etc.: sempre pela rede
  e.respondWith(caches.open(VERSAO).then(async cache => {
    const chave = req.mode === 'navigate' ? './index.html' : req;
    const guardado = await cache.match(chave, { ignoreSearch: req.mode === 'navigate' });
    const rede = fetch(req).then(r => {
      if (r && r.ok) { const c = r.clone(); return cache.put(chave, c).then(() => r); }
      return r;
    }).catch(() => guardado);
    e.waitUntil(rede.catch(() => {}));   /* a revalidação em segundo plano inteira (rede + gravação) entra em waitUntil */
    return guardado || rede;
  }));
});
