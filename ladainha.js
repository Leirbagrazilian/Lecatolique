/* "Rezar a ladainha" (Lauretana), uma invocação por tela, no padrão do modo Rezar da Via Sacra.
   Só declarações; reaproveita as classes .viasacra/.est-* de caminhos.css. */
/* Prancha (img/ladainha/NN.jpg) de cada uma das 61 invocações de data/oracoes.json; 0 = o livro de 1758 não a traz (usa o frontispício, 00) */
const LAD_MAPA = [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,0,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,0,0,0,0,54,55,56];
let LAD = null, ladWake = null, ladPedindo = false, LAD_CRED = null;
const ladSrc = n => 'img/ladainha/' + String(n).padStart(2, '0') + '.jpg';
function ladPassos(d) {
  const l = d.ladainhas.find(x => x.id === 'lauretana'), inv = l.rows.filter(r => r[0] === 'L'), fim = l.rows.filter(r => r[0] !== 'L');
  return [...inv.map((r, i) => ({ r, n: LAD_MAPA[i] || 0 })), { fim, n: 0 }];
}
function ladCorpo(p) {
  if (p.fim) return `<div class="lad-fim">${parHTML(p.fim, vsLang())}</div>`;
  const [, la, pt, lr, pr] = p.r, L = vsLang(), rep = lr === la;   /* Kýrie e Christe: o povo repete */
  return `${L !== 'pt' ? `<h2 class="lad-inv" lang="la">${esc(la)}</h2>` : `<h2 class="lad-inv">${esc(pt)}</h2>`}
    ${L === 'ambos' ? `<p class="lad-trad">${esc(pt)}</p>` : ''}
    <p class="lad-resp"><span class="vr">℟.</span> ${L !== 'pt' ? `<span lang="la">${esc(lr)}</span>` : esc(pr)}${L === 'ambos' ? `<span class="lad-resp-pt">${esc(pr)}</span>` : ''}</p>`;
}
function ladPintar() {
  const box = $('#ladBox'); if (!box || !LAD) return;
  const p = LAD.passos[LAD.i], tot = LAD.passos.length;
  const fig = box.querySelector('#ladFig');
  if (fig.dataset.n !== String(p.n)) {
    fig.dataset.n = p.n;
    const c = LAD_CRED && LAD_CRED[String(p.n).padStart(2, '0')];
    fig.innerHTML = `<div class="est-img"><img src="${ladSrc(p.n)}" alt="Gravura: ${esc(c ? c.titulo : 'Ladainha Lauretana')}" draggable="false"></div><figcaption>${c ? creditoMin(c) : ''}</figcaption>`;
    fig.querySelector('img').addEventListener('error', () => { fig.dataset.n = ''; fig.innerHTML = `<div class="est-img">${vsPlacaSVG(0)}</div>`; });
  }
  [1, 2].forEach(k => { const q = LAD.passos[LAD.i + k]; if (q) new Image().src = ladSrc(q.n); });
  const z = box.querySelector('#ladZona'); z.innerHTML = ladCorpo(p); z.scrollTop = 0;
  box.querySelector('#ladFio').style.transform = 'scaleX(' + ((LAD.i + 1) / tot) + ')';
  box.querySelector('#ladAnt').disabled = LAD.i === 0;
  const ult = LAD.i === tot - 1, prox = box.querySelector('#ladProx');
  prox.textContent = ult ? 'Amém' : '›'; prox.setAttribute('aria-label', ult ? 'Terminar' : 'Próxima');
  const lb = box.querySelector('#ladLang'); lb.textContent = { la: 'LA', pt: 'PT', ambos: 'LA·PT' }[vsLang()];
  lb.setAttribute('aria-label', 'Idioma: ' + { la: 'latim', pt: 'português', ambos: 'latim e português' }[vsLang()] + '. Tocar para mudar');
  box.querySelector('#ladDica').textContent = LAD.i === 0 ? 'Toque para avançar · deslize para a direita para voltar' : '';
  box.querySelector('#ladLive').textContent = p.fim ? 'Oração final' : p.r[1] + ' ' + p.r[2];
}
/* Onde a pessoa parou: como o terço (lugarVale, index.html) */
function ladLembrar() {
  if (LAD.i > 0) store.set('ladLugar', { d: LAD.dia, i: LAD.i, t: Date.now() });
  else try { localStorage.removeItem('stp:ladLugar'); } catch (e) {}
}
function ladOferecer() {
  const l = store.get('ladLugar', null, ehObj);
  if (!lugarVale(l) || !(Number.isInteger(l.i) && l.i > 0 && l.i < LAD.passos.length)) return;
  const p = LAD.passos[l.i], box = $('#ladBox');
  const onde = p.fim ? 'Oração final' : 'Invocação ' + (l.i + 1) + ' de ' + (LAD.passos.length - 1) + ' · ' + p.r[2].replace(/[,.;]$/, '');
  const pronto = () => { LAD.oferta = false; box.focus({ preventScroll: true }); };
  LAD.oferta = true;
  folhaContinuar(box, onde, 'Continuar', 'Do começo',
    () => { LAD.i = l.i; LAD.dia = l.d; ladPintar(); pronto(); },
    () => { ladLembrar(); pronto(); },
    () => fecharLadainha());
}
function ladAvancar() {
  if (!LAD) return;
  if (LAD.i >= LAD.passos.length - 1) { try { localStorage.removeItem('stp:ladLugar'); } catch (e) {} fecharLadainha(); return; }
  LAD.i++; ladLembrar(); ladPintar();
}
function ladVoltar() { if (LAD && LAD.i > 0) { LAD.i--; ladLembrar(); ladPintar(); } }
function ladTecla(e) {
  if (!LAD) return;
  if (e.key === 'Escape') { e.preventDefault(); fecharLadainha(); return; }
  if (LAD.oferta) return;
  if (e.target.closest && e.target.closest('button, a')) return;
  if ([' ', 'Enter', 'ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) { e.preventDefault(); ladAvancar(); }
  else if (['ArrowLeft', 'ArrowUp', 'Backspace', 'PageUp'].includes(e.key)) { e.preventDefault(); ladVoltar(); }
}
async function ladPedirWake() {
  if (!LAD || !('wakeLock' in navigator) || ladWake || ladPedindo) return;
  ladPedindo = true;
  try { const l = await navigator.wakeLock.request('screen'); if (!LAD) l.release(); else { ladWake = l; l.addEventListener('release', () => { if (ladWake === l) ladWake = null; }); } } catch (e) { ladWake = null; } finally { ladPedindo = false; }
}
function abrirLadainha() {
  if (LAD) return;
  carregarOracoes().then(d => {
    if (LAD) return;
    LAD = { passos: ladPassos(d), i: 0, dia: iso(HOJE()), volta: document.activeElement, lang: LANG };
    const box = document.createElement('div');
    box.id = 'ladBox'; box.className = 'viasacra ladainha'; box.tabIndex = -1;
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Rezar a ladainha');
    box.innerHTML = `<div class="est-top"><div class="est-bar"><span class="est-rot">Ladainha de Nossa Senhora</span><button class="est-lang" id="ladLang" type="button"></button><button class="est-x" id="ladX" type="button" aria-label="Sair da ladainha">✕</button></div>
      <figure class="est-fig" id="ladFig"></figure></div>
      <div class="est-meio"><i class="lad-fio" id="ladFio" aria-hidden="true"></i><div class="est-zona" id="ladZona" role="region" tabindex="0" aria-label="Invocação"></div><p class="est-dica" id="ladDica"></p>
      <div class="est-nav"><button class="est-seta" id="ladAnt" type="button" aria-label="Anterior">‹</button><span class="lad-vao"></span><button class="est-seta lad-prox" id="ladProx" type="button">›</button></div></div>
      <div class="est-sr" id="ladLive" aria-live="polite"></div>`;
    document.body.appendChild(box);
    document.querySelectorAll('.wrap,.bottombar').forEach(x => { x.inert = true; });
    document.documentElement.classList.add('est-aberto');
    box.querySelector('#ladX').addEventListener('click', () => fecharLadainha());
    box.querySelector('#ladAnt').addEventListener('click', ladVoltar);
    box.querySelector('#ladProx').addEventListener('click', ladAvancar);
    box.querySelector('#ladLang').addEventListener('click', () => { LANG = { la: 'pt', pt: 'ambos', ambos: 'la' }[vsLang()]; store.set('lang', LANG); ladPintar(); });
    /* toque na gravura ou no texto avança; deslizar para a direita volta */
    let p0 = null;
    [box.querySelector('#ladFig'), box.querySelector('#ladZona')].forEach(z => {
      z.addEventListener('pointerdown', e => { p0 = { x: e.clientX, y: e.clientY }; });
      z.addEventListener('pointercancel', () => { p0 = null; });
      z.addEventListener('pointerup', e => {
        if (!p0) return; const dx = e.clientX - p0.x, dy = e.clientY - p0.y; p0 = null;
        if (dx > 60 && Math.abs(dx) > Math.abs(dy)) ladVoltar();
        else if (Math.abs(dx) < 12 && Math.abs(dy) < 12) ladAvancar();
      });
    });
    document.addEventListener('keydown', ladTecla);
    try { history.pushState({ lad: 1 }, ''); } catch (e) {}
    ladPintar(); box.focus({ preventScroll: true }); ladOferecer(); ladPedirWake();
    if (!LAD_CRED) lerCreditos('img/ladainha/creditos.json').then(o => { LAD_CRED = o; if (LAD) { $('#ladFig').dataset.n = ''; ladPintar(); } });
  });
}
function fecharLadainha(semVoltar) {
  if (!LAD) return;
  const voltar = !semVoltar && history.state && history.state.lad, mudou = LAD.lang !== LANG;
  let foco = LAD.volta;
  LAD = null; try { if (ladWake) ladWake.release(); } catch (e) {} ladWake = null;
  document.removeEventListener('keydown', ladTecla);
  const box = $('#ladBox'); if (box) box.remove();
  document.querySelectorAll('.wrap,.bottombar').forEach(x => { x.inert = false; });
  document.documentElement.classList.remove('est-aberto');
  if (mudou && vistaAtual === 'oracoes' && location.hash === '#oracoes') {   /* também no Voltar do Android */
    const y = scrollY; renderOracoes();
    requestAnimationFrame(() => { scrollTo(0, y); const b = $('[data-rezar-ladainha]'); if (b) b.focus({ preventScroll: true }); });
    foco = null;
  }
  if (foco && foco.isConnected) foco.focus({ preventScroll: true });
  if (voltar) history.back();
}
window.addEventListener('popstate', () => { if (LAD) fecharLadainha(true); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') ladPedirWake(); });
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-rezar-ladainha]')) abrirLadainha(); });
