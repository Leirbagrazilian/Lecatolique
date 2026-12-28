/* Sub Tuum Praesidium — gravuras sem internet (item de Preferências).
   Guarda no cache próprio as gravuras listadas em data/gravuras.json. Cada uma é gravada sozinha: se o app fechar,
   a internet cair ou faltar espaço, o que já veio fica e o resto continua depois. Só declarações e um início leve. */
const CACHE_GRAVURAS = 'stp-gravuras';   /* igual em service-worker.js */
const GRAV = { lista: null, tem: {}, baixando: false, parar: null, erro: '' };
const gravPode = () => 'caches' in window && !!(window.crypto && crypto.subtle) && 'serviceWorker' in navigator;
const gravMB = b => (b / 1e6).toFixed(1).replace('.', ',') + ' MB';
const gravUrl = g => new URL(g.c, document.baseURI).href;

async function gravLista() {
  if (!GRAV.lista) GRAV.lista = (await (await fetch('data/gravuras.json')).json()).gravuras;
  return GRAV.lista;
}
/* o que já está guardado: caminho → true (atual) ou 'velha' (serve sem internet, mas há uma nova) */
async function gravConferir() {
  const c = await caches.open(CACHE_GRAVURAS), tem = {};
  for (const g of await gravLista()) { const r = await c.match(gravUrl(g)); if (r) tem[g.c] = r.headers.get('x-stp-h') === g.h ? true : 'velha'; }
  return (GRAV.tem = tem);
}
async function gravUma(c, g, sinal) {
  const r = await fetch(gravUrl(g) + '?direto', { cache: 'no-cache', signal: sinal });   /* ?direto: o service worker não intercepta nem grava outra vez */
  if (!r.ok || !/^image\//.test(r.headers.get('Content-Type') || '')) throw new Error('resposta');
  const buf = await r.arrayBuffer();
  const h = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', buf)), x => x.toString(16).padStart(2, '0')).join('').slice(0, 16);
  if (h !== g.h) throw new Error('conteudo');   /* incompleta, ou o site ainda publica a versão anterior */
  await c.put(gravUrl(g), new Response(buf, { headers: { 'Content-Type': r.headers.get('Content-Type'), 'Content-Length': String(buf.byteLength), 'x-stp-h': h } }));
}
const gravSemEspaco = e => !!e && (e.name === 'QuotaExceededError' || /quota/i.test(e.message || ''));

async function gravBaixar() {
  if (GRAV.baixando) return;
  GRAV.baixando = true; GRAV.erro = ''; GRAV.parar = new AbortController();
  const parar = GRAV.parar;
  gravPintar();
  try {
    const lista = await gravLista(); await gravConferir();
    const faltam = lista.filter(g => GRAV.tem[g.c] !== true);
    const precisa = faltam.reduce((s, g) => s + g.b, 0);
    const est = navigator.storage && navigator.storage.estimate ? await navigator.storage.estimate().catch(() => null) : null;
    if (est && est.quota && est.quota - (est.usage || 0) < precisa * 1.2) throw new DOMException('quota', 'QuotaExceededError');
    const c = await caches.open(CACHE_GRAVURAS);
    let falhas = 0, seguidas = 0;
    for (const g of faltam) {
      if (parar.signal.aborted) break;
      const uma = new AbortController(), abortar = () => uma.abort();
      parar.signal.addEventListener('abort', abortar);
      const prazo = setTimeout(abortar, 30000);
      try { await gravUma(c, g, uma.signal); GRAV.tem[g.c] = true; seguidas = 0; }
      catch (e) {
        if (gravSemEspaco(e)) throw e;
        if (!parar.signal.aborted) { falhas++; seguidas++; }
      }
      finally { clearTimeout(prazo); parar.signal.removeEventListener('abort', abortar); }
      gravPintar();
      if (seguidas >= 3 || navigator.onLine === false) break;   /* sem conexão: não insistir nas 35 */
    }
    if (!parar.signal.aborted && lista.some(g => GRAV.tem[g.c] !== true))
      GRAV.erro = navigator.onLine === false || seguidas >= 3 || falhas === 0
        ? 'A conexão falhou. O que já veio fica guardado; toque em Continuar quando a internet voltar.'
        : 'Algumas gravuras não vieram. Toque em Continuar para tentar de novo.';
  } catch (e) {
    GRAV.erro = gravSemEspaco(e) ? 'Falta espaço no aparelho. O que já veio fica guardado; libere espaço e toque em Continuar.'
      : 'Não foi possível guardar agora. Tente de novo com internet.';
  }
  GRAV.baixando = false; gravPintar();
}

function gravurasHTML() {
  if (!gravPode()) return '';
  return `<div class="folio stack"><span class="rubrica">Sem internet</span>
    <p class="muted">Os textos já funcionam sem internet. As gravuras ocupam mais e só vêm todas se você pedir.</p>
    <div class="stack" id="prefGravuras"><p class="small">Conferindo…</p></div>
    <p class="sr" role="status" id="prefGravurasAviso"></p></div>`;
}
let gravAvisado = '';
function gravPintar() {
  const box = document.getElementById('prefGravuras'), lista = GRAV.lista;
  if (!box || !lista) return;
  const feitas = lista.filter(g => GRAV.tem[g.c]), atuais = lista.filter(g => GRAV.tem[g.c] === true);
  const soma = l => l.reduce((s, g) => s + g.b, 0), total = soma(lista);
  if (!box.querySelector('#gravBtn')) box.innerHTML = `<p class="small" id="gravEstado"></p><progress id="gravBarra" aria-label="Gravuras guardadas" style="width:100%;accent-color:var(--text-accent)"></progress><p class="small" id="gravErro"></p><button type="button" class="btn" id="gravBtn"></button>`;
  const completo = atuais.length === lista.length;
  const pediu = store.get('gravurasGuardar', null);   /* null: nunca tocou no botão; false: tocou em Parar */
  const estado = completo ? `Guardadas neste aparelho: ${lista.length} gravuras, ${gravMB(total)}.`
    : GRAV.baixando ? `Guardando… ${atuais.length} de ${lista.length} · ${gravMB(soma(atuais))} de ${gravMB(total)}`
    : pediu === null ? (feitas.length ? `Já guardadas as que apareceram na tela: ${feitas.length} de ${lista.length}.` : '')
    : feitas.length ? `Guardadas ${feitas.length} de ${lista.length} (${gravMB(soma(feitas))} de ${gravMB(total)}).` + (feitas.length > atuais.length ? ' Há gravuras novas para baixar.' : '')
    : '';
  box.querySelector('#gravEstado').textContent = estado;
  box.querySelector('#gravEstado').hidden = !estado;
  const barra = box.querySelector('#gravBarra'); barra.max = total; barra.value = soma(atuais); barra.hidden = !GRAV.baixando;
  box.querySelector('#gravErro').textContent = GRAV.erro; box.querySelector('#gravErro').hidden = !GRAV.erro;
  const b = box.querySelector('#gravBtn');
  b.hidden = completo;
  b.textContent = GRAV.baixando ? 'Parar' : pediu !== null ? `Continuar (${gravMB(total - soma(atuais))})` : `Guardar as gravuras para usar sem internet (${gravMB(total)})`;
  b.onclick = () => {
    if (GRAV.baixando) { store.set('gravurasGuardar', false); GRAV.parar.abort(); return; }
    store.set('gravurasGuardar', true); gravBaixar();
  };
  /* leitor de tela: só o começo e o fim, não cada gravura */
  const aviso = GRAV.erro || (GRAV.baixando ? 'Guardando as gravuras.' : completo ? estado : '');
  const sr = document.getElementById('prefGravurasAviso');
  if (sr && aviso !== gravAvisado) sr.textContent = gravAvisado = aviso;
}
function ligarGravuras() {
  if (!gravPode()) return;
  gravAvisado = '';
  (GRAV.baixando ? Promise.resolve() : gravConferir()).then(gravPintar).catch(() => {
    const box = document.getElementById('prefGravuras'); if (box) box.innerHTML = '<p class="small">Disponível depois que o app terminar de se instalar, com internet.</p>';
  });
}

/* Ao abrir o app: (1) guarda as gravuras que já apareceram antes de o service worker controlar a página (primeira visita);
   (2) se a pessoa pediu para guardar todas, continua o que faltou (interrupção, ou gravura nova numa versão nova). */
async function gravIniciar() {
  if (!gravPode()) return;
  await navigator.serviceWorker.ready;
  if (store.get('gravurasGuardar', false)) { await gravBaixar(); return; }
  const lista = await gravLista(), c = await caches.open(CACHE_GRAVURAS);
  const vistas = new Set([...performance.getEntriesByType('resource').map(r => r.name.split('?')[0]), ...Array.from(document.images, i => i.currentSrc.split('?')[0])]);
  for (const g of lista) if (vistas.has(gravUrl(g)) && !await c.match(gravUrl(g))) await gravUma(c, g).catch(() => {});
}
window.addEventListener('load', () => { setTimeout(() => gravIniciar().catch(() => {}), 1500); });
window.addEventListener('online', () => { if (gravPode() && store.get('gravurasGuardar', false)) gravBaixar(); });
