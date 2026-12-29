/* Luz, gravuras e telas (luz.css): a gravura que surge do papel, a entrada no silêncio
   do Rezar, as estampas das telas de estudo e o gesto dos dias fortes. Carregar por último. Não expõe nada; tudo aqui é
   adorno: se este arquivo falhar, as telas continuam inteiras. */
(function () {
  const raiz = document.documentElement;
  const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CURVA = 'cubic-bezier(.3,.1,.3,1)';

  /* ---------- 1. A gravura surge do papel ----------
     Só quando demorou a chegar. A que já está em cache aparece no lugar, sem piscar. A espera é invisível (opacity), nunca muda a medida. */
  const PRONTA = 90;   /* ms: até aqui a pessoa não chega a ver o papel vazio, e a dissolução seria um pisco */
  function esperar(img) {
    if (img.dataset.luz || (img.complete && img.naturalWidth) || img.closest('.visor, .cartao-previa')) return;
    img.dataset.luz = '1';
    const t0 = performance.now(), sem = calmo();
    img.classList.add('luz-espera');
    const fim = ok => {
      img.classList.remove('luz-espera');
      if (ok && !sem && performance.now() - t0 > PRONTA) img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: CURVA });
    };
    img.addEventListener('load', () => (img.decode ? img.decode() : Promise.resolve()).then(() => fim(true), () => fim(true)), { once: true });
    img.addEventListener('error', () => fim(false), { once: true });
  }
  new MutationObserver(ms => {
    for (const m of ms) for (const n of m.addedNodes) {
      if (n.nodeType !== 1) continue;
      if (n.tagName === 'IMG') esperar(n); else n.querySelectorAll('img').forEach(esperar);
    }
  }).observe(document.body, { childList: true, subtree: true });

  /* No terço, a gravura do mistério seguinte já vem vindo enquanto se rezam as dez Ave-Marias */
  const adiante = new Set();
  function adiantar(box) {
    const m = /^(gozoso|doloroso|glorioso)-([1-4])$/.exec((box.querySelector('#rzFig') || {}).dataset?.id || '');
    const s = m && 'img/misterios/' + m[1] + '-' + (+m[2] + 1) + '.jpg';
    if (s && !adiante.has(s)) { adiante.add(s); new Image().src = s; }
  }

  /* ---------- 2. Dias fortes ----------
     solene: 1ª classe em branco ou vermelho; luto: paramento preto; despojado: Sexta-feira Santa e o Sábado Santo até cair
     a noite, quando começa a Vigília e o ouro volta. */
  function grau(dt, agora) {
    const L = diaLiturgico(dt), k = L.k;
    if (same(dt, k.sextaSanta) || (same(dt, k.sabadoSanto) && !(agora && agora.getHours() >= 18))) return 'despojado';
    if (L.cor === 'n') return 'luto';
    return L.classe === 1 && (L.cor === 'w' || L.cor === 'r') ? 'solene' : '';
  }
  const por = (el, g) => { if ((el.dataset.grau || '') !== g) { if (g) el.dataset.grau = g; else delete el.dataset.grau; return true; } };
  function dia() { por(raiz, grau(HOJE(), new Date())); }

  /* ---------- 3. Entrada no silêncio ----------
     A folha da oração cobre a tela, a gravura vem primeiro e o texto se assenta depois (luz.css). O toque nunca espera:
     ao primeiro contato tudo o que falta chega de uma vez. Ao sair, a tela de antes volta com a mesma calma. */
  new MutationObserver(ms => {
    for (const m of ms) {
      m.addedNodes.forEach(n => {
        if (n.nodeType !== 1 || !n.matches('.rezar, .viasacra')) return;
        /* a classe só existe durante a entrada: passar de uma oração a outra nunca repete a passagem */
        const ja = () => n.classList.remove('luz-entra');
        n.classList.add('luz-entra'); setTimeout(ja, 700);
        n.addEventListener('pointerdown', ja, { capture: true, once: true }); n.addEventListener('keydown', ja, { capture: true, once: true });
        const fig = n.querySelector('#rzFig');
        if (fig) { adiantar(n); new MutationObserver(() => adiantar(n)).observe(fig, { attributes: true, attributeFilter: ['data-id'] }); }
      });
      m.removedNodes.forEach(n => {
        if (n.nodeType !== 1 || !n.matches('.rezar, .viasacra') || n.matches('.tq-saindo') || n.querySelector('.rz-fim') || calmo()) return;
        const w = document.querySelector('.wrap'); if (w) w.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
      });
    }
  }).observe(document.body, { childList: true });

  /* ---------- 4. Estampas das telas de estudo ---------- */
  /* só gravuras que o app já tem, cada uma com o seu crédito na própria tela; [arquivo, título no visor, crédito] */
  const LAD = (n, t) => ['img/ladainha/' + n + '.jpg', t, { artista: 'Irmãos Klauber', titulo: 'Ladainha Lauretana, ' + t, data: '1758', licenca: 'domínio público' }];
  const EST = {
    montanha: ['img/tempos/sermao-montanha.jpg', 'O Sermão da Montanha', { artista: 'Gustave Doré', titulo: 'O Sermão da Montanha', data: 'c. 1866', licenca: 'domínio público' }],
    jeronimo: ['img/santos/sao-jeronimo.jpg', 'São Jerônimo', { artista: 'Albrecht Dürer', titulo: 'São Jerônimo' }],
    agostinho: ['img/santos/santo-agostinho.jpg', 'Santo Agostinho', { artista: 'Nicolas Pitau', titulo: 'Santo Agostinho' }],
    teresa: ['img/santos/santa-teresa.jpg', 'O êxtase de Santa Teresa', { artista: 'Antonius Wierix II', titulo: 'O êxtase de Santa Teresa' }],
    inacio: ['img/santos/santo-inacio.jpg', 'Santo Inácio em êxtase', { artista: 'Claude Mellan', titulo: 'Santo Inácio em êxtase' }],
    patriarcas: LAD('47', 'Regina Patriarcharum'), arca: LAD('39', 'Foederis arca'), profetas: LAD('48', 'Regina Prophetarum')
  };
  function estampa(id) {
    const [src, titulo, cred] = EST[id], b = document.createElement('button');
    b.type = 'button'; b.className = 'estampa grande'; b.setAttribute('aria-label', 'Ver a gravura em tela cheia: ' + titulo);
    const img = new Image(); img.alt = ''; img.loading = 'lazy'; img.src = src;
    img.addEventListener('error', () => { const c = b.closest('.luz-cab'); b.remove(); if (c) { c.classList.remove('luz-cab'); const p = c.querySelector('.cred'); if (p) p.remove(); } });
    b.appendChild(img);
    b.addEventListener('click', () => abrirVisor({ src, titulo, cred, abridor: b }));
    return b;
  }
  /* cabeçalho com estampa: o texto que já existe à esquerda, a gravura à direita, o crédito ao pé; solto = o texto contorna a gravura */
  function cabecalho(bloco, id, solto) {
    if (!bloco || bloco.classList.contains('luz-cab')) return;
    const txt = document.createElement('div'); txt.className = 'luz-txt';
    [...bloco.children].forEach(x => txt.appendChild(x));
    const est = estampa(id); bloco.append(...(solto ? [est, txt] : [txt, est])); bloco.classList.add('luz-cab'); if (solto) bloco.classList.add('luz-solto');
    const c = document.createElement('p'); c.className = 'cred'; c.innerHTML = 'Gravura: ' + creditoMin(EST[id][2]);
    txt.appendChild(c);
  }
  const VESTE = {
    missa(v) {
      const g = grau(missaDia || HOJE(), null), h = v.querySelector('.hero'), t = document.querySelector('.top');
      if (h) por(h, g); if (t) por(t, h ? g : '');
    },
    calendario(v) {
      const s = v.querySelector('.caldia');
      if (s) por(s, grau(calSel || HOJE(), null));
      const y = calMes.getFullYear(), m = calMes.getMonth() + 1;
      v.querySelectorAll('#calGrid button[data-d]').forEach(b => { if (diaSantoDeGuarda(D(y, m, +b.dataset.d))) b.classList.add('luz-guarda'); });
      const lg = v.querySelector('.legend'), h = lg && lg.querySelector('.lg-hoje');
      if (h) h.parentElement.insertAdjacentHTML('beforebegin', '<span><b class="vr">1</b> domingo ou guarda</span>');
    },
    biblia(v) {
      const t = v.querySelector('#hBibPer'); if (!t) return;
      const nome = t.parentElement.querySelector('h2').textContent, p = Object.keys(BIB_PERIODOS).find(k => BIB_PERIODOS[k][0] === nome);
      cabecalho(t.parentElement, { origens: 'patriarcas', exodo: 'arca', terra: 'arca', reino: 'profetas', dividido: 'profetas', exilio: 'profetas' }[p] || 'jeronimo', true);
    },
    formacao(v) {
      const h = v.querySelector('.stack-lg > .stack:nth-child(2) > h2');
      if (h && /^Catecismo/.test(h.textContent)) cabecalho(h.parentElement, 'montanha');
      v.querySelectorAll('.ficha').forEach(f => {
        const id = { 'Santo Agostinho': 'agostinho', 'Santa Teresa de Jesus': 'teresa', 'Santo Inácio de Loyola': 'inacio' }[f.querySelector('.nome').textContent];
        if (!id) return;
        const s = f.querySelector('.stack'), p = s.firstElementChild, w = document.createElement('div');
        s.prepend(w); w.appendChild(p); cabecalho(w, id, true);
      });
    }
  };
  function vestir(v) { const f = VESTE[v.id.slice(2)]; if (f && v.firstElementChild) try { f(v); } catch (e) { /* adorno: a tela fica como estava */ } }
  const vig = new MutationObserver(ms => {
    if (vistaAtual !== 'missa') por(document.querySelector('.top'), '');
    const s = new Set(ms.map(m => m.target)); s.forEach(vestir); dia(); });
  document.querySelectorAll('.view').forEach(v => { vig.observe(v, { childList: true }); vestir(v); });

  dia();
  setInterval(dia, 60000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') dia(); });
})();
