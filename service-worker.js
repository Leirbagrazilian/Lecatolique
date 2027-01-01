/* Sub Tuum Praesidium — service worker
   App: só do cache da versão em uso, sem revalidar (nunca se misturam arquivos de duas versões).
   A versão nova só passa a valer quando a pessoa toca em "atualizar", mesmo que o service worker novo já tenha ativado.
   Gravuras: cache próprio, sem número de versão; data/gravuras.json diz quais existem e quais mudaram.
   Ao mudar qualquer arquivo do app, aumente VERSAO para forçar a atualização. */
const VERSAO = 'stp-v56';   /* manter igual a APP_VERSAO no index.html (tools/testes/precache.js confere) */
const CACHE_GRAVURAS = 'stp-gravuras';   /* igual em gravuras.js */
const CACHE_ESTADO = 'stp-estado';       /* guarda qual versão está em uso */
const APP = ['./', './index.html', './momentos.js', './leitor.js', './novenas-dados.js', './novenas-tela.js', './caridade.js', './sermoes.js', './data/sermoes.json', './imitacao.js', './imitacao.css', './data/imitacao/indice.json', './data/imitacao/1.json', './data/imitacao/2.json', './data/imitacao/3.json', './data/imitacao/4.json', './momentos.css', './data/necessidades.json', './toque.js', './arrasto.js', './arrasto.css', './toque.css', './missal.js', './novus.js', './novus.css', './novus-dados.js', './formacao.js', './biblia.js', './biblia.css', './pregacoes.js', './cartao.js', './cartao.css', './canto.js', './caminhos.js', './completas.js', './caminhos.css', './gravuras.js', './busca.js', './busca.css', './ladainha.js', './coroa.js', './vida.js', './data/vida.json', './data/coroa.json', './ladainha.css', './manifest.json', './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-180.png', './icons/icon-maskable-512.png', './icons/atalho-missa.png', './icons/atalho-rosario.png', './icons/atalho-oracoes.png', './icons/atalho-calendario.png', './icones.js', './icones.css', './iniciais.js', './iniciais.css', './ornamentos.js', './ornamentos.css', './acesso.js', './acesso.css', './movimento.js', './movimento.css',
  './martirologio.js', './devocionario.js', './data/visitas.json', './data/comunhao.json', './data/deprofundis.json', './data/martirologio/01.json', './data/martirologio/02.json', './data/martirologio/03.json', './data/martirologio/04.json', './data/martirologio/05.json', './data/martirologio/06.json', './data/martirologio/07.json', './data/martirologio/08.json', './data/martirologio/09.json', './data/martirologio/10.json', './data/martirologio/11.json', './data/martirologio/12.json', './data/martirologio/movel.json', './festas.js', './data/festas.json', './data/roteiros.json',
  './data/missal/la-tempora.json', './data/missal/la-sancti.json', './data/missal/la-ordo.json',
  './data/missal/kalendarium.json', './data/missal/ordinario.json', './data/missal/pt-tempora.json', './data/missal/pt-sancti.json', './data/missal/comemoracoes.json', './data/entender.json', './data/homilias.json', './data/homilias-indice.json', './data/oracoes.json', './data/completas.json', './data/catecismo.json', './data/pregacoes.json', './data/biblia.json', './data/canto.json', './data/viasacra.json', './data/caminhos.json',
  './luz.js', './luz.css', './menus.css', './tablet.css',
  './data/gravuras.json', './img/misterios/creditos.json', './img/tempos/creditos.json', './img/santos/creditos.json', './img/viasacra/creditos.json', './img/ladainha/creditos.json', './img/mestres/creditos.json', './mestres.css',
  './vendor/exsurge.min.js',   /* desenhador das partituras (310 KB, 95 KB comprimido): no precache de propósito, ver CLAUDE.md > Canto */
  './fonts/eb-garamond-latin.woff2', './fonts/eb-garamond-latin-ext.woff2', './fonts/eb-garamond-italic-latin.woff2', './fonts/eb-garamond-italic-latin-ext.woff2', './fonts/eb-garamond-marcas.woff2',
  './fonts/cormorant-garamond-latin.woff2', './fonts/cormorant-garamond-latin-ext.woff2'];

const RAIZ = new URL('./', self.location.href);
const CHAVE_ESTADO = new URL('__versao-em-uso__', RAIZ).href;

/* ---------- versão em uso ---------- */
let emUsoMemo = null;
async function lerEmUso() {
  const r = await (await caches.open(CACHE_ESTADO)).match(CHAVE_ESTADO);
  return r ? r.text() : null;
}
function versaoEmUso() {
  if (!emUsoMemo) emUsoMemo = lerEmUso().then(async v => v && await caches.has(v) ? v : VERSAO).catch(() => VERSAO);
  return emUsoMemo;
}
/* a pessoa tocou em atualizar (ou é a primeira instalação): VERSAO passa a valer e as antigas saem */
async function adotar() {
  await (await caches.open(CACHE_ESTADO)).put(CHAVE_ESTADO, new Response(VERSAO));
  emUsoMemo = null; listaMemo = null;
}
async function limparVersoes() {
  const usa = await versaoEmUso(), ficam = [VERSAO, usa, CACHE_GRAVURAS, CACHE_ESTADO];
  /* só caches do app: no GitHub Pages a origem é dividida com outros sites da mesma conta */
  await Promise.all((await caches.keys()).filter(k => k.startsWith('stp-') && !ficam.includes(k)).map(k => caches.delete(k)));
  if (usa === VERSAO) await limparGravuras();
}

/* ---------- gravuras ---------- */
let listaMemo = null;
function listaGravuras() {   /* Map caminho → impressão, da versão em uso */
  if (!listaMemo) listaMemo = versaoEmUso().then(v => caches.open(v))
    .then(c => c.match(new URL('data/gravuras.json', RAIZ).href)).then(r => r.json())
    .then(j => new Map(j.gravuras.map(g => [new URL(g.c, RAIZ).href, g.h])))
    .catch(() => { listaMemo = null; return new Map(); });
  return listaMemo;
}
async function impressao(buf) {
  const d = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(d), x => x.toString(16).padStart(2, '0')).join('').slice(0, 16);
}
async function guardarGravura(url, resposta) {
  const buf = await resposta.arrayBuffer();
  const h = await impressao(buf);
  await (await caches.open(CACHE_GRAVURAS)).put(url, new Response(buf, { headers: { 'Content-Type': resposta.headers.get('Content-Type') || 'image/jpeg', 'Content-Length': String(buf.byteLength), 'x-stp-h': h } }));
}
const ehImagem = r => !!r && r.ok && /^image\//.test(r.headers.get('Content-Type') || '');   /* um portal de Wi-Fi responde 200 com HTML */
/* tira as que saíram do app; as que mudaram ficam (servem sem internet) até a nova chegar */
async function limparGravuras() {
  const lista = await listaGravuras(); if (!lista.size) return;
  const c = await caches.open(CACHE_GRAVURAS);
  await Promise.all((await c.keys()).filter(q => !lista.has(q.url)).map(q => c.delete(q)));
}
/* quem vem da v34 tem as gravuras já vistas no cache da versão: passam para o cache próprio antes de ele ser apagado */
async function aproveitarAntigas() {
  const lista = await listaGravuras(); if (!lista.size) return;
  const destino = await caches.open(CACHE_GRAVURAS);
  for (const nome of await caches.keys()) {
    if (!nome.startsWith('stp-v')) continue;
    const c = await caches.open(nome);
    for (const q of await c.keys()) {
      if (!lista.has(q.url) || await destino.match(q.url)) continue;
      const r = await c.match(q);
      if (ehImagem(r)) await guardarGravura(q.url, r);
    }
  }
}
async function responderGravura(e, url, h) {
  const guardada = await (await caches.open(CACHE_GRAVURAS)).match(url).catch(() => undefined);
  if (guardada && guardada.headers.get('x-stp-h') === h) return guardada;
  try {
    const r = await fetch(url, { cache: 'no-cache' });
    if (ehImagem(r)) { e.waitUntil(guardarGravura(url, r.clone()).catch(() => {})); return r; }   /* sem espaço: mostra mesmo assim */
    return guardada || r;
  } catch (err) {
    if (guardada) return guardada;
    throw err;
  }
}

/* ---------- ciclo de vida ---------- */
self.addEventListener('install', e => {
  /* sem skipWaiting aqui: a versão nova espera e a página mostra "Nova versão disponível"; o toque manda ATIVAR */
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(APP.map(u => new Request(u, { cache: 'reload' })))));
});

self.addEventListener('message', e => {
  const tipo = e.data && e.data.tipo;
  const responder = m => { if (e.source) e.source.postMessage(m); };
  /* ATIVAR: toque com o service worker novo à espera. ATUALIZAR: toque quando ele já ativou sozinho (o app foi fechado). */
  if (tipo === 'ATIVAR') e.waitUntil(adotar().then(() => self.skipWaiting()));
  if (tipo === 'ATUALIZAR') e.waitUntil(adotar().then(limparVersoes).then(() => responder({ tipo: 'ATUALIZADO' })));
  if (tipo === 'ESTADO') e.waitUntil(versaoEmUso().then(v => responder({ tipo: 'ESTADO', emUso: v, nova: VERSAO })));
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    emUsoMemo = null; listaMemo = null;
    /* primeira instalação ou vinda da v34 (que não anotava a versão): passa a valer esta */
    const v = await lerEmUso();
    if (!v || !(await caches.has(v))) await adotar();
    await aproveitarAntigas().catch(() => {});   /* falta de espaço não pode travar a ativação */
    await limparVersoes();
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // YouTube, Divinum Officium etc.: sempre pela rede
  if (url.search === '?direto') return;       // gravuras.js baixando para guardar: rede, sem passar por aqui
  e.respondWith((async () => {
    if (req.destination === 'image' || /\.jpg$/.test(url.pathname)) {
      const limpa = url.origin + url.pathname;
      const h = (await listaGravuras()).get(limpa);
      if (h) return responderGravura(e, limpa, h);
    }
    const cache = await caches.open(await versaoEmUso());
    const guardado = await cache.match(req.mode === 'navigate' ? './index.html' : req, { ignoreSearch: req.mode === 'navigate' });
    return guardado || fetch(req);
  })());
});
