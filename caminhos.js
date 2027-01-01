/* ===================================================================
   Sub Tuum Praesidium — Via Sacra e Caminhos do tempo litúrgico
   Carregado depois de formacao.js e antes do script principal (só declarações; nada roda ao carregar).
   Dados: data/viasacra.json (montado por tools/caminhos/montar_viasacra.py: latim copiado do Missal do app, que vem do
   Divinum Officium, MIT) e data/caminhos.json (montado por tools/caminhos/montar_caminhos.py). Os dois são carregados sob demanda.
   Gravuras da Via Sacra: img/viasacra/<1..14>.jpg, só as listadas em img/viasacra/creditos.json (mesmo esquema de img/misterios).
   Estilos: caminhos.css. Rotas: #devocoes/viasacra[/rezar], #caminho, #caminho/<id>[/<AAAA-MM-DD>].
   =================================================================== */

/* ---------- Caminhos: regras de data (puras; tools/testes/caminhos.js as carrega) ---------- */
const CAMINHO_IDS = ['advento', 'quaresma'];
/* Janela de um caminho num ano civil: do primeiro ao último dia. Quaresma = Septuagésima ao Sábado Santo; Advento = 1º Domingo até 24/12. */
function caminhoJanela(id, ano) {
  const k = datas(ano);
  if (id === 'quaresma') return { ini: k.septuagesima, fim: k.sabadoSanto };
  if (id === 'advento') return { ini: k.adv1, fim: D(ano, 12, 24) };
  return null;
}
/* Chave do passo do dia (a chave do Tempo em data/missal/la-tempora.json; 'v24' = Vigília do Natal fora do domingo) ou null fora da janela */
function caminhoChave(id, dt) {
  const j = caminhoJanela(id, dt.getFullYear());
  if (!j || dt < j.ini || dt > j.fim) return null;
  if (id === 'advento' && dt.getMonth() === 11 && dt.getDate() === 24 && dt.getDay() !== 0) return 'v24';
  return chaveTempora(dt);
}
/* Qual janela mostrar em torno de ref: a que está em curso; senão a próxima que começa; senão a última que passou. */
function caminhoPeriodo(id, ref) {
  const y = ref.getFullYear(), js = [y - 1, y, y + 1].map(a => ({ ano: a, ...caminhoJanela(id, a) }));
  const em = js.find(j => ref >= j.ini && ref <= j.fim);
  if (em) return { ...em, estado: 'curso' };
  const prox = js.find(j => j.ini > ref);
  if (prox) return { ...prox, estado: 'breve' };
  return { ...js[js.length - 1], estado: 'passou' };
}
const caminhoTotal = j => diff(j.ini, j.fim) + 1;
const ROMANO = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV'];

/* ---------- Dados sob demanda ---------- */
let VS_DADOS = null, VS_PROMESSA = null, CAM_DADOS = null, CAM_PROMESSA = null, VS_CRED = null;
function carregarJson(url, atribuir, chave) {
  const p = fetch(url).then(r => { if (!r.ok) throw new Error(url + ': ' + r.status); return r.json(); }).then(d => { atribuir(d); return d; });
  p.catch(() => { if (chave === 'vs') VS_PROMESSA = null; else CAM_PROMESSA = null; });
  return p;
}
function carregarViaSacra() {
  if (VS_DADOS) return Promise.resolve(VS_DADOS);
  if (!VS_PROMESSA) VS_PROMESSA = carregarJson('data/viasacra.json', d => { VS_DADOS = d; }, 'vs');
  return VS_PROMESSA;
}
function carregarCaminhos() {
  if (CAM_DADOS) return Promise.resolve(CAM_DADOS);
  if (!CAM_PROMESSA) CAM_PROMESSA = carregarJson('data/caminhos.json', d => { CAM_DADOS = d; }, 'cam');
  return CAM_PROMESSA;
}
/* O que o usuário escolheu acompanhar no Hoje: lista de ids, nunca ligada por padrão */
const caminhosEscolhidos = () => store.arr('caminhos').filter(x => CAMINHO_IDS.includes(x));

/* ---------- Via Sacra ---------- */
const vsLang = () => (['la', 'pt', 'ambos'].includes(LANG) ? LANG : 'ambos');
/* Texto em latim e/ou português conforme o idioma escolhido; linhas = listas de linhas */
function vsDuplo(la, pt, cls) {
  const bl = (ls, c) => `<div class="${c}">${ls.map(esc).join('<br>')}</div>`;
  const L = vsLang();
  if (L === 'la') return bl(la, 'la ' + cls);
  if (L === 'pt') return bl(pt, cls);
  return `<div class="pcols two">${bl(la, 'la ' + cls)}${bl(pt, cls)}</div>`;
}
const vsOrigem = e => e.origem === 'tradicao'
  ? `<p class="est-orig tr">${esc(e.nota)}</p>`
  : `<p class="est-orig">${e.ref ? esc(e.ref) : ''}${e.nota ? (e.ref ? ' · ' : '') + esc(e.nota) : ''}</p>`;
const vsOracoesBasicas = () => ['pai', 'ave', 'gloria'].map(id => oracaoHTML(id)).join('');
/* Gravura da estação: arco de missal com a cruz traçada e o numeral romano (serve até chegar a gravura) */
function vsPlacaSVG(n) {
  return `<svg class="est-placa" viewBox="0 0 120 150" role="img" aria-label="${n ? 'Estação ' + ROMANO[n] : 'Cruz'}">
    <path class="est-arco" d="M12 146V58a48 48 0 0 1 96 0v88z"/><path class="est-arco f" d="M19 140V58a41 41 0 0 1 82 0v82z"/>
    <path class="est-cruz" d="M60 24v70M43 44h34"/>
    ${n ? `<path class="est-chao" d="M40 100h40"/><text class="est-num" x="60" y="128" text-anchor="middle">${ROMANO[n]}</text>` : '<path class="est-chao" d="M44 102h32"/><text class="est-num" x="60" y="127" text-anchor="middle">✠</text>'}
  </svg>`;
}
/* Passos do modo Rezar da Via Sacra: abertura, 14 estações, fecho */
const vsPassos = d => [{ t: 'abertura' }, ...d.estacoes.map(e => ({ t: 'estacao', e })), { t: 'fecho' }];
let VS = null, vsWake = null, vsDica = false;

function vsCorpo(p, d) {
  const sinal = ORACOES.sinal, L = vsLang();
  if (p.t === 'abertura') {
    return `<div class="est-cab"><h2>Oração inicial</h2></div>
      <div class="est-txt">${vsDuplo([sinal.la], [sinal.pt], 'est-orac')}</div>
      <div class="est-med">${d.abertura.map(t => `<p>${esc(t)}</p>`).join('')}</div>
      <p class="est-dica">Cada estação tem uma meditação curta, o Pai-Nosso, a Ave-Maria, o Glória e uma estrofe do <i>Stabat Mater</i>.</p>`;
  }
  if (p.t === 'fecho') {
    const c = d.fecho.colecta;
    return `<div class="est-cab"><h2>Oração final</h2></div>
      <div class="est-med">${d.fecho.pt.map(t => `<p>${esc(t)}</p>`).join('')}</div>
      <div class="est-txt">${vsDuplo(c.la, c.pt, 'est-orac')}</div>
      <div class="est-txt">${vsDuplo([sinal.la], [sinal.pt], 'est-orac')}</div>`;
  }
  const e = p.e, v = d.versiculo, s = e.estrofe;
  return `<div class="est-cab"><h2>${esc(e.titulo)}</h2>${vsOrigem(e)}</div>
    <div class="est-ver"><span class="vr">℣.</span> ${vsDuplo([v.la], [v.pt], 'est-vers')}</div>
    <div class="est-med"><p>${esc(e.med)}</p><p class="est-fruto"><b>Fruto:</b> ${esc(e.fruto)}</p></div>
    <details class="est-orac" id="vsOrac"${VS.orac ? ' open' : ''}><summary>Pai-Nosso, Ave-Maria e Glória</summary><div class="est-orac-corpo">${vsOracoesBasicas()}</div></details>
    <div class="est-estrofe"><span class="est-rot">Stabat Mater</span>${vsDuplo(s.la, s.pt, 'est-est')}</div>`;
}
function vsPintar() {
  const box = $('#vsBox'); if (!box || !VS) return;
  const d = VS.d, p = VS.passos[VS.i], n = p.t === 'estacao' ? p.e.n : 0, tot = VS.passos.length;
  const rot = p.t === 'estacao' ? 'Estação ' + ROMANO[n] + ' de XIV' : p.t === 'abertura' ? 'Via Sacra' : 'Via Sacra · fim';
  box.querySelector('#vsRot').textContent = rot;
  /* gravura (se listada em creditos.json) ou a placa desenhada */
  const fig = box.querySelector('#vsFig'), cred = n && VS_CRED ? VS_CRED[String(n)] : null;
  const abre = n ? '' : p.t === 'fecho' ? 'doloroso-5' : 'doloroso-4', credAbre = abre && CRED ? CRED[abre] : null;   /* abertura e fim: a Cruz às costas e a Crucifixão, de Dürer */
  const chaveFig = cred ? 'img' + n : credAbre ? abre : !n && !CRED ? 'espera' : 'placa' + n;
  if (fig.dataset.k !== chaveFig) {
    fig.dataset.k = chaveFig;
    if (cred) {
      fig.innerHTML = `<div class="est-img"><img src="img/viasacra/${n}.jpg" alt="${esc(p.e.titulo)}, gravura"></div><figcaption>${creditoMin(cred)}</figcaption>`;
      fig.querySelector('img').addEventListener('error', () => { fig.dataset.k = ''; fig.innerHTML = `<div class="est-img">${vsPlacaSVG(n)}</div>`; });
    } else if (credAbre) {
      fig.innerHTML = `<div class="est-img"><img src="img/misterios/${abre}.jpg" alt="${esc(credAbre.titulo)}, gravura"></div><figcaption>${creditoMin(credAbre)}</figcaption>`;
      fig.querySelector('img').addEventListener('error', () => { fig.dataset.k = ''; fig.innerHTML = `<div class="est-img">${vsPlacaSVG(0)}</div>`; });
    } else fig.innerHTML = `<div class="est-img">${chaveFig !== 'espera' && (!n || VS_CRED || VS.semCred) ? vsPlacaSVG(n) : ''}</div>`;   /* créditos a caminho: só o papel */
  }
  const z = box.querySelector('#vsZona');
  z.innerHTML = vsCorpo(p, d);
  z.scrollTop = 0;
  const det = z.querySelector('#vsOrac'); if (det) det.addEventListener('toggle', () => { VS.orac = det.open; });
  box.querySelector('#vsPts').innerHTML = d.estacoes.map(e => `<i class="${n && e.n === n ? 'cur' : n && e.n < n ? 'feito' : p.t === 'fecho' ? 'feito' : ''}"></i>`).join('');
  box.querySelector('#vsAnt').disabled = VS.i === 0;
  box.querySelector('#vsProx').setAttribute('aria-label', VS.i === tot - 1 ? 'Terminar' : 'Próxima');
  box.querySelector('#vsProx').textContent = VS.i === tot - 1 ? 'Amém' : '›';
  box.querySelector('#vsLangBtn').textContent = { la: 'LA', pt: 'PT', ambos: 'LA·PT' }[vsLang()];
  box.querySelector('#vsLangBtn').setAttribute('aria-label', 'Idioma: ' + { la: 'latim', pt: 'português', ambos: 'latim e português' }[vsLang()] + '. Tocar para mudar');
  box.querySelector('#vsDica').textContent = vsDica ? '' : 'Toque no texto para avançar · deslize para a direita para voltar';
  box.querySelector('#vsLive').textContent = rot + (p.t === 'estacao' ? ': ' + p.e.titulo : '');
}
function vsLembrar() {
  if (!VS) return;
  if (VS.i > 0) store.set('vsLugar', { d: VS.dia, i: VS.i, t: Date.now() });
  else try { localStorage.removeItem('stp:vsLugar'); } catch (e) {}
}
function oferecerViaSacra() {
  const l = store.get('vsLugar', null, ehObj);
  if (!lugarVale(l) || !(Number.isInteger(l.i) && l.i > 0 && l.i < VS.passos.length)) return;
  const p = VS.passos[l.i], onde = p.t === 'estacao' ? 'Estação ' + ROMANO[p.e.n] + ' · ' + p.e.titulo : 'Oração final';
  VS.oferta = true;
  folhaContinuar($('#vsBox'), onde, p.t === 'estacao' ? 'Continuar na ' + ROMANO[p.e.n] + ' estação' : 'Continuar', 'Do começo',
    () => { VS.oferta = false; VS.i = l.i; VS.dia = l.d; vsPintar(); $('#vsBox').focus({ preventScroll: true }); },
    () => { VS.oferta = false; vsLembrar(); $('#vsBox').focus({ preventScroll: true }); },
    () => fecharViaSacra());
}
function vsAvancar() {
  if (!VS || VS.oferta) return;
  if (!vsDica) { vsDica = true; store.set('vsDica', true); }
  if (VS.i >= VS.passos.length - 1) { try { localStorage.removeItem('stp:vsLugar'); } catch (e) {} fecharViaSacra(); return; }
  VS.i++; vsLembrar(); vsPintar();
}
function vsVoltar() { if (VS && !VS.oferta && VS.i > 0) { VS.i--; vsLembrar(); vsPintar(); } }
function vsTecla(e) {
  if (!VS) return;
  if (e.key === 'Escape') { e.preventDefault(); fecharViaSacra(); return; }
  if (e.target.closest && e.target.closest('button, summary, a')) return;
  if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); vsAvancar(); }
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'Backspace' || e.key === 'PageUp') { e.preventDefault(); vsVoltar(); }
}
let vsPedindo = false;
async function vsPedirWake() {
  if (!VS || !('wakeLock' in navigator) || vsWake || vsPedindo) return;
  vsPedindo = true;
  try {
    const l = await navigator.wakeLock.request('screen');
    if (!VS) { try { l.release(); } catch (e) {} } else { vsWake = l; l.addEventListener('release', () => { if (vsWake === l) vsWake = null; }); }
  } catch (e) { vsWake = null; } finally { vsPedindo = false; }
}
function vsSoltarWake() { try { if (vsWake) vsWake.release(); } catch (e) {} vsWake = null; }
/* Abre o modo Rezar da Via Sacra na estação i (0 = oração inicial, 1 a 14 = estações, 15 = oração final) */
function abrirViaSacra(i) {
  if (VS || !VS_DADOS) return;
  const langAntes = LANG;
  vsDica = store.get('vsDica', false);
  VS = { d: VS_DADOS, passos: vsPassos(VS_DADOS), i: Math.max(0, Math.min(15, i | 0)), orac: false, dia: iso(HOJE()), lang: langAntes };
  const box = document.createElement('div');
  box.id = 'vsBox'; box.className = 'viasacra'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Rezar a Via Sacra'); box.tabIndex = -1;
  box.innerHTML = `<div class="est-top"><div class="est-bar"><span class="est-rot" id="vsRot"></span><button class="est-lang" id="vsLangBtn" type="button"></button><button class="est-x" id="vsX" type="button" aria-label="Sair da Via Sacra">✕</button></div>
    <figure class="est-fig" id="vsFig"></figure></div>
    <div class="est-meio"><div class="est-zona" id="vsZona" role="region" tabindex="0" aria-label="Texto da estação"></div><p class="est-dica" id="vsDica"></p>
    <div class="est-nav"><button class="est-seta" id="vsAnt" type="button" aria-label="Anterior">‹</button><div class="est-pts" id="vsPts" aria-hidden="true"></div><button class="est-seta" id="vsProx" type="button">›</button></div></div>
    <div class="est-sr" id="vsLive" aria-live="polite"></div>`;
  document.body.appendChild(box);
  const wrap = document.querySelector('.wrap'); if (wrap) wrap.inert = true;
  const bb = document.querySelector('.bottombar'); if (bb) bb.inert = true;
  document.documentElement.classList.add('est-aberto');
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  box.querySelector('#vsX').addEventListener('click', () => fecharViaSacra());
  box.querySelector('#vsAnt').addEventListener('click', vsVoltar);
  box.querySelector('#vsProx').addEventListener('click', vsAvancar);
  box.querySelector('#vsLangBtn').addEventListener('click', () => { LANG = { la: 'pt', pt: 'ambos', ambos: 'la' }[vsLang()]; store.set('lang', LANG); vsPintar(); });
  const z = box.querySelector('#vsZona'); let p0 = null;
  z.addEventListener('pointerdown', e => { p0 = { x: e.clientX, y: e.clientY }; });
  z.addEventListener('pointercancel', () => { p0 = null; });
  z.addEventListener('pointerup', e => {
    if (!p0) return; const dx = e.clientX - p0.x, dy = e.clientY - p0.y; p0 = null;
    if (e.target.closest && e.target.closest('summary, details[open] .est-orac-corpo, a, button')) return;   /* abrir a lista das orações não avança */
    if (dx > 60 && Math.abs(dx) > Math.abs(dy)) vsVoltar();
    else if (Math.abs(dx) < 12 && Math.abs(dy) < 12) vsAvancar();
  });
  document.addEventListener('keydown', vsTecla);
  try { history.pushState({ vs: 1 }, ''); } catch (e) {}
  vsPintar(); box.focus({ preventScroll: true }); vsPedirWake();
  if (!VS.i) oferecerViaSacra();
  if (!CRED) carregarCreditos().then(() => { const f = VS && $('#vsFig'); if (f) { f.dataset.k = ''; vsPintar(); } });
  if (!VS_CRED) lerCreditos('img/viasacra/creditos.json').then(o => { VS_CRED = o; if (VS) { VS.semCred = !o; const f = $('#vsFig'); if (f) f.dataset.k = ''; vsPintar(); } });
}
/* Voltar do Android: abrir empurra uma entrada no histórico (mesmo hash); voltar fecha. Igual ao modo Rezar do terço. */
function fecharViaSacra(semVoltar) {
  if (!VS) return;
  const voltar = !semVoltar && history.state && history.state.vs, mudou = VS.lang !== LANG;
  VS = null; vsSoltarWake(); setTimeout(conferirDia, 80);
  document.removeEventListener('keydown', vsTecla);
  const box = $('#vsBox'); if (box) box.remove();
  const wrap = document.querySelector('.wrap'); if (wrap) wrap.inert = false;
  const bb = document.querySelector('.bottombar'); if (bb) bb.inert = false;
  document.documentElement.classList.remove('est-aberto');
  if (mudou && location.hash === '#devocoes/viasacra') { const y = scrollY; renderViaSacra(false); requestAnimationFrame(() => scrollTo(0, y)); }
  const b = $('#vsIni'); if (b) b.focus({ preventScroll: true });
  if (voltar) history.back();
}
window.addEventListener('popstate', () => { if (VS) fecharViaSacra(true); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') vsPedirWake(); });

/* Troca a placa desenhada pela estampa nas estações listadas em creditos.json */
function vsEstampas(el) {
  const pintar = () => el.querySelectorAll('.est-estampa').forEach(s => {
    const n = +s.dataset.n; if (!VS_CRED || !VS_CRED[String(n)]) return;
    s.innerHTML = `<img src="img/viasacra/${n}.jpg" width="800" height="970" loading="lazy" alt="">`;
    s.firstChild.addEventListener('error', () => { s.innerHTML = vsPlacaSVG(n); });
  });
  if (VS_CRED) pintar(); else lerCreditos('img/viasacra/creditos.json').then(o => { VS_CRED = o; pintar(); });
}
/* Página da Via Sacra (dentro de #v-devocoes, rota #devocoes/viasacra) */
function renderViaSacra(rezarJa) {
  const el = $('#v-devocoes');
  const nova = () => location.hash.startsWith('#devocoes/viasacra');
  if (!VS_DADOS) {
    el.innerHTML = `<div class="stack-lg"><div class="stack"><span class="rubrica">Devoção</span><h1>Via Sacra</h1>${esqueletoHTML(5)}</div></div>`;
    carregarViaSacra().then(() => { if (nova() && !$('#v-devocoes').hidden) renderViaSacra(rezarJa); })
      .catch(() => {
        if (!nova()) return;
        el.innerHTML = `<div class="stack-lg"><div class="stack"><span class="rubrica">Devoção</span><h1>Via Sacra</h1><p class="muted">Não foi possível carregar a Via Sacra. Abra o app uma vez com internet para guardá-la no aparelho.</p>
          <div><button class="btn" type="button" id="vsRetry">Tentar de novo</button> <a class="btn" href="#devocoes">Voltar às Devoções</a></div></div></div>`;
        $('#vsRetry').addEventListener('click', () => renderViaSacra(rezarJa));
      });
    return;
  }
  const d = VS_DADOS, sinal = ORACOES.sinal;
  el.innerHTML = `<div class="stack-lg">
    <div class="stack"><a class="alvo" href="#devocoes">‹ Devoções</a><span class="rubrica">Devoção</span><h1>Via Sacra</h1>
      <p class="muted">Quatorze estações do caminho de Jesus até o sepulcro, para rezar com calma, em casa ou na igreja. É costume especial na Quaresma, sobretudo às sextas-feiras. Ao longo do ano, pode ser rezada em qualquer dia.</p>
      <div><button class="btn primario" type="button" id="vsIni">Rezar a Via Sacra</button></div>
      <p class="small muted">Uma estação por tela. Toque para avançar; deslize para a direita para voltar.</p>
      ${segLang('vsLang')}</div>
    <div class="folio stack"><span class="rubrica">Oração inicial</span>
      ${vsDuplo([sinal.la], [sinal.pt], 'est-orac')}${d.abertura.map(t => `<p>${esc(t)}</p>`).join('')}</div>
    <div class="folio stack"><span class="rubrica">As quatorze estações</span>
      <ol class="est-lista">${d.estacoes.map(e => `<li><button type="button" class="est-item" data-i="${e.n}"><span class="est-estampa" data-n="${e.n}" aria-hidden="true">${vsPlacaSVG(e.n)}</span><span class="est-n" aria-hidden="true">${ROMANO[e.n]}</span><span class="sr">Estação ${ROMANO[e.n]}: </span><span class="est-tt">${esc(e.titulo)}</span>${e.origem === 'tradicao' ? '<span class="est-trad">Da tradição piedosa</span>' : ''}</button></li>`).join('')}</ol>
      <p class="small muted">As estações assinaladas “da tradição piedosa” não vêm do Evangelho; a Igreja as conserva como meditação.</p></div>
    <div class="folio stack"><span class="rubrica">Oração final</span>
      ${d.fecho.pt.map(t => `<p>${esc(t)}</p>`).join('')}${vsDuplo(d.fecho.colecta.la, d.fecho.colecta.pt, 'est-orac')}</div>
    <details class="det"><summary>Fontes e créditos</summary><div class="det-corpo stack small muted">
      <p>Latim copiado, sem alterações, do Missal de 1962 que o app já traz (dados do Divinum Officium, licença MIT): o versículo <i>Adorámus te, Christe</i> (ação litúrgica da Sexta-feira da Paixão), as estrofes do <i>Stabat Mater</i> (Missa de Nossa Senhora das Dores), uma por estação na ordem do hino, como na <i>Via crucis</i> da igreja de San Polo, em Veneza (século XVIII), e a oração <i>Réspice, quǽsumus</i> (Quarta-feira Santa). Sinal da Cruz, Pai-Nosso, Ave-Maria e Glória são os do app.</p>
      <p>Meditações, frutos e orações em português escritos para o app. A tradução do latim é de apoio, sem valor oficial.</p>
      <p>Gravuras: Jacopo Leonardis, segundo Giovanni Domenico Tiepolo, do mesmo livro; domínio público, exemplar do Getty Research Institute (archive.org).</p></div></details>
    <p class="cred"></p></div>`;
  ligarLang('vsLang', () => renderViaSacra(false));
  vsEstampas(el);
  $('#vsIni').addEventListener('click', () => abrirViaSacra(0));
  el.querySelector('.est-lista').addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) abrirViaSacra(+b.dataset.i); });
  if (rezarJa) { history.replaceState(null, '', '#devocoes/viasacra'); abrirViaSacra(0); }
}

/* ---------- Caminhos (#caminho, #caminho/<id>[/<data>]) ---------- */
const diaNome = dt => DIAS[dt.getDay()];
function camMissaLink(dt) { return `<a class="btn" href="#missa" data-missa="${iso(dt)}">Abrir a Missa deste dia</a>`; }
/* O app mostra, na Missa, a do santo quando ele vence a féria; o passo segue o Evangelho da féria. */
function camNotaMissa(dt) {
  try {
    const op = missasDoDia(dt).opcoes[0], tk = chaveTempora(dt);
    if (op && !(op.f === 'T' && op.k === tk) && MISSAL && MISSAL.la) {
      const L = diaLiturgico(dt);
      return `Neste dia a Missa é a de ${L.titulo}; a meditação segue o Evangelho da féria.`;
    }
  } catch (e) {}
  return '';
}
function camTira(j, hoje, sel) {
  const total = caminhoTotal(j);
  let h = '';
  for (let i = 0; i < total; i++) {
    const dt = add(j.ini, i), hojeDia = same(dt, hoje), s = same(dt, sel);
    h += `<i class="${dt.getDay() === 0 ? 'dom ' : ''}${hojeDia ? 'hoje ' : ''}${s ? 'sel' : ''}"></i>`;
  }
  return `<div class="cam-tira" aria-hidden="true">${h}</div>`;
}
function camGrade(id, c, j, hoje, sel) {
  const total = caminhoTotal(j);
  let h = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((x, i) => `<span class="wd" aria-hidden="true">${x}</span>`).join('');
  for (let i = 0; i < total; i++) {
    const dt = add(j.ini, i), k = caminhoChave(id, dt), p = c.dias[k];
    const rot = `${diaNome(dt)}, ${dataCurta(dt)}${p ? ': ' + p.t : ''}${same(dt, hoje) ? ' (hoje)' : ''}`;
    h += `<a href="#caminho/${id}/${iso(dt)}" aria-label="${esc(rot)}"${same(dt, sel) ? ' aria-current="true"' : ''} class="${same(dt, hoje) ? 'hoje' : ''}"><i class="${dt.getDay() === 0 ? 'dom' : ''}"></i></a>`;
  }
  return `<div class="cam-grade" role="group" aria-label="Todos os dias do caminho">${h}</div>`;
}
function renderCaminho() {
  const el = $('#v-caminho'), [id, dArg] = novArg, hoje = HOJE();
  if (!CAM_DADOS) {
    el.innerHTML = `<div class="stack-lg"><div class="stack"><span class="rubrica">Caminho</span><h1>Caminhos do ano litúrgico</h1>${esqueletoHTML(4)}</div></div>`;
    carregarCaminhos().then(() => { if (!$('#v-caminho').hidden) renderCaminho(); })
      .catch(() => {
        el.innerHTML = `<div class="stack-lg"><div class="stack"><span class="rubrica">Caminho</span><h1>Caminhos do ano litúrgico</h1><p class="muted">Não foi possível carregar os caminhos. Abra o app uma vez com internet para guardá-los no aparelho.</p>
          <div><button class="btn" type="button" id="camRetry">Tentar de novo</button></div></div></div>`;
        $('#camRetry').addEventListener('click', renderCaminho);
      });
    return;
  }
  const c = CAM_DADOS.caminhos[id];
  if (!c || !CAMINHO_IDS.includes(id)) return renderCaminhoLista(hoje);
  const j = caminhoPeriodo(id, hoje), total = caminhoTotal(j), escolhidos = caminhosEscolhidos();
  /* dia mostrado: o da URL (se dentro da janela), senão hoje (em curso), senão o primeiro (breve) ou o último (passou) */
  let sel = isoOk(dArg) ? fromIso(dArg) : null;
  if (!sel || sel < j.ini || sel > j.fim) sel = j.estado === 'curso' ? hoje : j.estado === 'breve' ? j.ini : j.fim;
  const k = caminhoChave(id, sel), p = c.dias[k], n = diff(j.ini, sel) + 1;
  const estado = j.estado === 'curso' ? `Em curso: hoje é o dia ${diff(j.ini, hoje) + 1} de ${total}.` : j.estado === 'breve' ? `Começa em ${dataCurta(j.ini)} de ${j.ini.getFullYear()} (${emDias(diff(hoje, j.ini))}). Você já pode ler os passos.` : `O caminho deste ano terminou em ${dataCurta(j.fim)}. Os passos continuam aqui para ler.`;
  const jt = jejumTradicional(sel);
  const ant = n > 1 ? add(sel, -1) : null, prox = n < total ? add(sel, 1) : null;
  const navDia = `<div class="cam-nav">${ant ? `<a class="btn" href="#caminho/${id}/${iso(ant)}" aria-label="Dia anterior, ${esc(dataCurta(ant))}">‹ Anterior</a>` : '<span></span>'}${prox ? `<a class="btn" href="#caminho/${id}/${iso(prox)}" aria-label="Dia seguinte, ${esc(dataCurta(prox))}">Seguinte ›</a>` : '<span></span>'}</div>`;
  el.innerHTML = `<div class="stack-lg">
    <div class="stack"><a class="alvo" href="#caminho">‹ Caminhos</a><span class="rubrica">Caminho</span><h1>${esc(c.nome)}</h1>
      <p class="muted">${esc(c.intro)}</p><p class="small">${esc(estado)}</p></div>
    <div class="folio stack cam-passo" aria-labelledby="camT">
      <span class="rubrica">Dia ${n} de ${total} · ${esc(diaNome(sel))}, ${esc(dataCurta(sel))}${same(sel, hoje) ? ' (hoje)' : ''}</span>
      <h2 id="camT">${esc(p.t)}</h2>
      <p class="rub">${p.ev ? 'Evangelho: ' + esc(p.ev) : ''}${p.ev && p.ep ? ' · ' : ''}${p.ep ? 'Epístola: ' + esc(p.ep) : ''}</p>
      <p class="small muted" id="camNota" hidden></p>
      <p class="${capClasse(p.m).trim()}">${esc(p.m)}</p>
      <div class="cam-pratica"><span class="rubrica">Para hoje</span><p>${esc(p.p)}</p></div>
      ${jt.jejum || jt.abst ? `<div class="fast"><div class="lbl">Disciplina tradicional (Código de 1917)</div><div class="st on">${statusTxt(jt)}</div><p class="small muted">${esc(jt.nota)}</p></div>` : `<p class="small muted">${esc(jt.nota)}</p>`}
      <div class="row">${camMissaLink(sel)}</div>
      <p class="small muted">Penitências maiores, só com o confessor. Respeite os limites da saúde.</p>
    </div>
    ${navDia}
    <div class="stack"><span class="rubrica">Os dias</span>${camTira(j, hoje, sel)}
      <details class="det"><summary>Escolher outro dia</summary><div class="det-corpo">${camGrade(id, c, j, hoje, sel)}</div></details></div>
    <div class="folio stack pref"><span class="rubrica">No Hoje</span>
      <label><input type="checkbox" id="camHoje"${escolhidos.includes(id) ? ' checked' : ''}><span>Mostrar o passo do dia na tela Hoje enquanto este caminho durar<span class="small">Desligado por padrão. Sem contagem de dias lidos.</span></span></label></div>
    <p class="cred"></p></div>`;
  /* a Missa do santo pode vencer a féria: o aviso só aparece com o Missal carregado */
  const notaMissa = () => { const nota = camNotaMissa(sel), b = $('#camNota'); if (b && nota) { b.textContent = nota; b.hidden = false; } };
  if (MISSAL.la) notaMissa(); else carregarMissal().then(notaMissa).catch(() => {});
  $('#camHoje').addEventListener('change', e => {
    const a = caminhosEscolhidos().filter(x => x !== id); if (e.target.checked) a.push(id); store.set('caminhos', a);
  });
}
function renderCaminhoLista(hoje) {
  const el = $('#v-caminho'), esc2 = caminhosEscolhidos();
  const linhas = CAMINHO_IDS.map(id => {
    const c = CAM_DADOS.caminhos[id], j = caminhoPeriodo(id, hoje), t = caminhoTotal(j);
    const est = j.estado === 'curso' ? `Em curso: dia ${diff(j.ini, hoje) + 1} de ${t}` : j.estado === 'breve' ? `Começa em ${dataCurta(j.ini)} (${emDias(diff(hoje, j.ini))})` : `Termina em ${dataCurta(j.fim)}; volta no próximo ano`;
    return `<li><a class="cam-item" href="#caminho/${id}"><span><b>${esc(c.nome)}</b><br><span class="small muted">${esc(est)}${esc2.includes(id) ? ' · no Hoje' : ''}</span></span><span aria-hidden="true">›</span></a></li>`;
  }).join('');
  el.innerHTML = `<div class="stack-lg"><div class="stack"><a class="alvo" href="#devocoes">‹ Devoções</a><span class="rubrica">Caminho</span><h1>Caminhos do ano litúrgico</h1>
    <p class="muted">Um passo por dia, nos tempos fortes: o Evangelho ou a Epístola da féria, uma meditação curta, uma prática moderada e a nota do jejum. É um auxílio, sem cobrança: quem perde um dia retoma no seguinte.</p></div>
    <div class="folio"><ul class="cam-lista">${linhas}</ul></div><p class="small muted">Penitências maiores, só com o confessor.</p></div>`;
}
/* Clique em "Abrir a Missa deste dia": a Missa abre na data do passo (missaDia vive em missal.js; null = hoje) */
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[data-missa]'); if (!a) return;
  const dt = fromIso(a.dataset.missa); missaDia = same(dt, HOJE()) ? null : dt;
});

/* ---------- Hoje: convites discretos (Via Sacra nas sextas da Quaresma; passo do dia dos caminhos escolhidos) ---------- */
function sextaDaQuaresma(dt) {
  return dt.getDay() === 5 && ['quaresma', 'paixao', 'semanasanta'].includes(tempo(dt).id);
}
function caminhoConvite(alvo, dt) {
  if (!alvo) return;
  const blocos = [];
  if (sextaDaQuaresma(dt)) {
    const sexta = same(dt, datas(dt.getFullYear()).sextaSanta);
    blocos.push(`<div class="stack"><span class="rubrica">Via Sacra</span><p class="muted">${sexta ? 'Na Sexta-feira da Paixão' : 'Nas sextas-feiras da Quaresma'} é costume rezar a Via Sacra, as quatorze estações do caminho do Senhor até o sepulcro.</p>
      <div><a class="btn" href="#devocoes/viasacra">Rezar a Via Sacra</a></div></div>`);
  }
  const ativos = caminhosEscolhidos().filter(id => { const j = caminhoPeriodo(id, dt); return j.estado === 'curso'; });
  const mostrar = () => {
    if (!alvo.isConnected) return;
    const passos = ativos.map(id => {
      const c = CAM_DADOS.caminhos[id], j = caminhoPeriodo(id, dt), p = c && c.dias[caminhoChave(id, dt)];
      if (!p) return '';
      return `<div class="stack"><span class="rubrica">Caminho · ${esc(c.curto)} · dia ${diff(j.ini, dt) + 1} de ${caminhoTotal(j)}</span><h2>${esc(p.t)}</h2>
        <p class="muted">${esc(p.p)}</p><div><a class="btn" href="#caminho/${id}">Abrir o passo de hoje</a></div></div>`;
    }).filter(Boolean);
    const todos = [...passos, ...blocos];
    if (!todos.length) { alvo.hidden = true; return; }
    alvo.innerHTML = todos.join('<div class="fio" aria-hidden="true"><span>✠</span></div>');
    alvo.hidden = false;
  };
  if (!ativos.length) { mostrar(); return; }
  carregarCaminhos().then(mostrar).catch(() => { if (blocos.length) mostrar(); });
}
