/* Movimento: o app se vira como as folhas de um missal (estilos em movimento.css).
   MOV.tela(mudou, trocar): chamado por rota() no index.html; decide como a tela nova entra e onde a rolagem fica.
   O resto é automático: os seletores e setas dentro das telas são reconhecidos no clique (parte()).
   Onde há View Transitions, o navegador anima fotografias das duas telas: o texto que sai chega a zero antes de o outro
   entrar (nunca dois textos sobrepostos); só o pano da cor e a gravura repetida se dissolvem no lugar. Onde não há, só a
   tela nova entra, com element.animate; com movimento reduzido, a troca é direta. Só opacidade e deslocamento, salvo a
   altura do pano e das folhas, que o navegador interpola nas fotografias, sem refazer a página. */
const MOV = (function () {
  'use strict';
  const reduz = { get matches() { return matchMedia('(prefers-reduced-motion: reduce)').matches; } }, raiz = document.documentElement;
  /* perguntado a cada vez: a escolha "menos movimento" do app pode mudar com ele aberto */
  const TEM_VT = typeof document.startViewTransition === 'function';
  const CURVA = 'cubic-bezier(.22,.7,.2,1)', SAI = 110, ENTRA = 260;
  const um = s => document.querySelector(s), todos = s => [...document.querySelectorAll(s)];
  const tela = () => um('.view:not([hidden])');
  const miolo = v => v && (v.querySelector(':scope > .veu') || v.querySelector(':scope > :first-child'));
  const topoDe = el => el ? el.getBoundingClientRect().top : 0;
  const meio = el => { const r = el.getBoundingClientRect(); return (r.top + r.bottom) / 2; };
  const aVista = el => {   /* tem caixa e aparece na janela */
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  };

  /* ---------- Lugares: aba, profundidade e dia de cada endereço ---------- */
  const ABAS = ['hoje', 'missa', 'rosario', 'oracoes'];
  function lugar() {
    const [v0, ...a] = (location.hash || '#hoje').slice(1).split('/'), v = v0 || 'hoje';
    const l = { v, aba: ABAS.indexOf(v), fundo: 0, chave: v, dia: '' };
    if (l.aba < 0) { l.aba = 4; l.fundo = 1; }
    if (v === 'oracoes' && a[0] === 'canto') { l.fundo = 1; l.chave = 'oracoes/canto'; }
    else if (v === 'devocoes' && a[0] === 'viasacra') { l.fundo = 2; l.chave = 'devocoes/viasacra'; }
    else if (v === 'novena' && a[0]) { l.fundo = 2; l.chave = 'novena/' + a[0]; l.dia = a[1] || ''; }
    else if (v === 'caminho') { l.fundo = a[0] ? 3 : 2; if (a[0]) { l.chave = 'caminho/' + a[0]; l.dia = a[1] || ''; } }
    else if ((v === 'formacao' && a[0] === 'pregacoes' && a[1]) || (v === 'busca' && a[0] === 'ler')) { l.fundo = 2; l.chave = [v, ...a].join('/'); }
    return l;
  }

  /* ---------- Histórico: cada entrada leva um número, para distinguir ir de voltar ----------
     O app troca o endereço com replaceState(null, …) em vários lugares; por isso o número é reposto aqui. */
  const numero = () => { const s = history.state; return s && Number.isInteger(s.mov) ? s.mov : null; };
  const poe = history.replaceState.bind(history), empurra = history.pushState.bind(history);
  const comNumero = (s, k) => Object.assign({}, s && typeof s === 'object' ? s : null, { mov: k });
  let n = numero(), passo = null;
  history.replaceState = (s, t, u) => poe(comNumero(s, n), t, u);
  history.pushState = (s, t, u) => { empurra(comNumero(s, n + 1), t, u); n++; };
  if (n == null) { n = 0; poe(comNumero(history.state, 0), ''); }
  const conferir = ua => {
    const k = numero(), de = n;
    if (k === n) return;
    if (k == null) { n = de + 1; poe(comNumero(history.state, n), ''); } else n = k;
    passo = { de, para: n, ua };
  };
  /* Gesto de voltar que o próprio sistema já animou: hasUAVisualTransition; no iOS antigo, sem esse aviso, um toque que nasceu na beirada */
  let beirada = -1e9;
  const TEM_UA = typeof PopStateEvent === 'function' && 'hasUAVisualTransition' in PopStateEvent.prototype;
  if (!TEM_UA) window.addEventListener('touchstart', e => { const x = e.touches[0].clientX; if (x < 28 || x > innerWidth - 28) beirada = performance.now(); }, { passive: true, capture: true });
  window.addEventListener('popstate', e => conferir(TEM_UA ? e.hasUAVisualTransition : performance.now() - beirada < 1500));
  /* A rolagem de cada tela é guardada aqui. Ao sair da página volta ao navegador, para a recarga continuar no lugar. */
  const rolagemPropria = sim => { try { history.scrollRestoration = sim ? 'manual' : 'auto'; } catch (e) {} };
  window.addEventListener('load', () => setTimeout(rolagemPropria, 1000, true));
  window.addEventListener('pageshow', e => { if (e.persisted) rolagemPropria(true); });
  window.addEventListener('pagehide', () => rolagemPropria(false));

  const entradas = {}, lugares = {};   /* entradas[número] = { modo, chave, y }; lugares[chave] = { y, t } */
  const VALE = 30 * 60000;   /* pela barra de baixo, meia hora; depois a aba abre do começo */
  let largaRolagem = null;
  function rolarAte(y) {
    if (largaRolagem) largaRolagem();
    const evs = ['touchstart', 'wheel', 'keydown', 'pointerdown'], ini = performance.now();
    let vivo = true;
    const larga = largaRolagem = () => { vivo = false; largaRolagem = null; evs.forEach(ev => window.removeEventListener(ev, larga, true)); };
    const ir = () => {
      if (!vivo) return;
      if (Math.abs(scrollY - y) >= 1) window.scrollTo({ top: y, behavior: 'instant' });
      const t = performance.now() - ini;   /* gravura ou texto que ainda chega acima empurraria o lugar: segura meio segundo; se ainda não cabe, um pouco mais */
      if (t > (Math.abs(scrollY - y) < 2 ? 500 : 1200)) return larga();
      setTimeout(ir, 80);
    };
    evs.forEach(ev => window.addEventListener(ev, larga, { passive: true, capture: true }));
    ir();
  }

  /* ---------- A marca de ouro da barra ---------- */
  let marca = null;
  function marcar() {
    const barra = um('.bottombar'); if (!barra) return;
    if (!marca) { marca = document.createElement('i'); marca.className = 'mov-marca'; marca.setAttribute('aria-hidden', 'true'); }
    const i = [...barra.querySelectorAll('a,button')].findIndex(a => a.getAttribute('aria-current') === 'page');
    if (i >= 0) marca.style.transform = `translateX(${i * 100}%)`;
    marca.style.opacity = i >= 0 ? '' : '0';
    if (!marca.isConnected) { barra.appendChild(marca); barra.classList.add('com-marca'); }
  }

  /* ---------- O motor ---------- */
  const nomeados = new Set(), usados = new Set(['old root']), correndo = [];
  let lado0 = 'old ';
  const fila = [];   /* os nomes entram todos de uma vez, depois das medidas: escrever e medir alternado refaz a página a cada peça */
  const nomear = (el, nome) => { if (!el) return; usados.add(lado0 + nome); fila.push([el, nome]); };
  const aplicarNomes = () => fila.splice(0).forEach(([el, nome]) => { el.style.viewTransitionName = nome; nomeados.add(el); });
  const limparNomes = () => { nomeados.forEach(el => { el.style.viewTransitionName = ''; }); nomeados.clear(); };
  let atual = null, pendente = null, vez = 0, pronta = Infinity;   /* pronta: quando a fotografia da tela nova foi tirada */

  /* animação de uma fotografia que já não existe ficaria presa ao documento */
  const parar = () => { correndo.splice(0).forEach(a => a.cancel()); usados.clear(); usados.add('old root'); };

  /* fazer(): muda a página. velho() e novo(): dão nome às peças antes e depois. mover(): anima as peças nomeadas. */
  function passar(o) {
    if (pendente) { if (o.substitui && pendente.substitui) pendente.feito = true; else pendente.rodar(); pendente = null; }   /* toque rápido: nada fica por fazer, e em ordem */
    if (atual) { try { atual.skipTransition(); } catch (e) {} atual = null; }
    limparNomes(); parar(); lado0 = 'old ';
    const meu = ++vez;
    if (reduz.matches || o.direto || document.visibilityState !== 'visible') { o.fazer(); return; }
    if (!TEM_VT) { o.fazer(); queueMicrotask(() => { if (meu === vez) o.simples(); }); return; }
    o.velho(); aplicarNomes();
    const p = pendente = { feito: false, substitui: !!o.substitui, rodar() { if (p.feito) return; p.feito = true; if (pendente === p) pendente = null; if (meu === vez) limparNomes(); o.fazer(); } };
    let t;
    try {
      t = atual = document.startViewTransition(async () => {
        p.rodar();
        if (meu !== vez) return;
        await assentar(); pronta = performance.now();
        if (meu === vez) { lado0 = 'new '; o.novo(); aplicarNomes(); }
      });
    } catch (e) { p.rodar(); limparNomes(); return; }
    setTimeout(p.rodar, 900);   /* garantia: se o navegador adiar a transição, a tela troca assim mesmo */
    t.ready.then(() => { if (meu === vez) o.mover(); }, () => {});
    const fim = () => { if (meu === vez) { limparNomes(); parar(); atual = null; } };
    t.finished.then(fim, fim);
  }
  /* O toque durante a passagem. O navegador não deixa tocar numa peça que está sendo fotografada: o toque cai no <html>.
     Então, ao encostar o dedo, a passagem termina na hora, e o toque é entregue ao que está embaixo dele. Nos primeiros
     instantes, com a tela nova ainda invisível, só as barras e os seletores o recebem: o segundo toque de um toque duplo
     não aciona por engano o que acabou de chegar. */
  let atravessa = false;
  window.addEventListener('pointerdown', e => {
    atravessa = !!atual && e.target === raiz;
    if (atravessa && !pendente) { try { atual.skipTransition(); } catch (x) {} }
  }, true);
  window.addEventListener('click', e => {
    if (!atravessa || e.target !== raiz || !e.isTrusted) return;
    atravessa = false; e.stopImmediatePropagation();
    const chegou = performance.now() - pronta > 200, x = e.clientX, y = e.clientY;
    const entregar = k => {
      const el = document.elementFromPoint(x, y);
      if ((!el || el === raiz) && k) { requestAnimationFrame(() => entregar(k - 1)); return; }
      const alvo = el && el.closest('a, button, input, select, textarea, summary, label');
      if (alvo && (chegou || alvo.closest('.bottombar, .thumbbar, .seg, .mnav, .cal-mes, .novdias, .top'))) alvo.click();
    };
    entregar(6);
  }, true);

  const carregando = v => { const m = miolo(v); return !!m && m.children.length < 3 && !!m.querySelector('.esqueleto'); };
  /* Dá um instante ao que já está na memória (créditos, orações) e à gravura do topo, para a fotografia sair completa */
  async function assentar() {
    await new Promise(r => setTimeout(r, 0));
    const v = tela(), ate = performance.now() + 140;
    while (carregando(v) && performance.now() < ate) await new Promise(r => setTimeout(r, 12));   /* o que já está no aparelho chega a tempo: a tela entra pronta, sem barras cinzas */
    const im = v && v.querySelector('.hero-fig img, .estampa.grande img');
    if (im && !im.complete && aVista(im)) await Promise.race([im.decode().catch(() => {}), new Promise(r => setTimeout(r, 70))]);
  }

  const peca = (lado, nome, quadros, opc) => {
    if (!usados.has(lado + ' ' + nome)) return;
    try { correndo.push(raiz.animate(quadros, Object.assign({ easing: CURVA, fill: 'both', pseudoElement: `::view-transition-${lado}(${nome})` }, opc))); } catch (e) { /* fica a dissolução do navegador */ }
  };
  /* primeiro sai um, depois entra o outro */
  const sai = (nome, tr) => peca('old', nome, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: tr }], { duration: SAI, easing: 'ease-out' });
  const entra = (nome, tr) => peca('new', nome, [{ opacity: 0, transform: tr }, { opacity: 1, transform: 'none' }], { duration: ENTRA, delay: SAI - 10 });
  const lado = px => `translateX(${px}px)`, alto = px => `translateY(${px}px)`;
  /* aproxima ou afasta em torno do meio da janela, mesmo que a tela seja muito mais alta do que ela */
  const escala = (s, topo) => `translateY(${((1 - s) * (innerHeight * .42 - topo)).toFixed(1)}px) scale(${s})`;

  /* As barras fixas têm nome próprio para ficar por cima e quietas */
  function nomearFixas() {
    nomear(um('.bottombar'), 'mov-barra');
    const v = tela(), polegar = v && v.querySelector(':scope > .thumbbar'), fina = v && v.querySelector(':scope > .mslim.on');
    if (aVista(polegar)) nomear(polegar, 'mov-polegar');
    if (fina) nomear(fina, 'mov-fina');
  }
  /* Pano e faixa dissolvem no lugar; as letras sobre o pano saem e entram. Se o pano vinha rolado, o novo usa outro nome,
     para não despencar pela tela. Dentro da mesma tela, o pano com gravura não muda, e a folha que pousa sobre ele fica quieta. */
  const topos = {};
  function nomearPano(novo, dentro, soFaixa) {
    const v = tela(), hero = soFaixa ? null : v && v.querySelector('.hero');
    [['mov-faixa', um('.top')], ['mov-pano', dentro && hero && !hero.matches('.faixa') ? null : hero]].forEach(([nome, el]) => {
      const y = aVista(el) ? topoDe(el) : null, antes = topos[nome];
      if (!novo) topos[nome] = y;
      if (y != null) nomear(el, novo && antes != null && Math.abs(y - antes) > 24 ? nome + '-b' : nome);
    });
    if (soFaixa) return;
    const letra = (hero && hero.querySelector('.dia')) || (v && v.querySelector('.cal-mes > div'));
    if (aVista(letra)) nomear(letra, novo ? 'mov-letra-b' : 'mov-letra-a');
  }
  const moverLetra = () => { sai('mov-letra-a', 'none'); entra('mov-letra-b', 'none'); };

  /* ---------- Entre telas ---------- */
  let arrastado = null;   /* arrasto.js: { d, dx, limpar }; a página já está dx fora do lugar */
  let aqui = null, tocado = null;   /* aqui: a tela de fato desenhada (uma troca atropelada por outro toque não conta) */
  window.addEventListener('click', e => { tocado = e.target.closest ? e.target.closest('a[href^="#"]') : null; }, true);
  const inverso = m => m.d ? { tipo: m.tipo, d: -m.d } : { tipo: m.tipo === 'fundo' ? 'volta' : 'fundo', d: 0 };
  function passagem(de, para, p) {
    if (de.chave === para.chave) return { tipo: 'dia', d: (/^\d$/.test(para.dia) ? +para.dia - (+de.dia || 0) : para.dia > de.dia ? 1 : -1) < 0 ? -1 : 1 };
    if (p && p.para < p.de) { const e = entradas[p.de]; if (e && e.modo && e.modo.tipo !== 'dia') return inverso(e.modo); }
    else if (p) { const e = entradas[p.para]; if (e && e.modo && e.modo.tipo !== 'dia' && e.chave === para.chave) return e.modo; }
    if (de.aba === para.aba && para.fundo < de.fundo) return { tipo: 'volta', d: 0 };
    if (para.fundo) return { tipo: 'fundo', d: 0 };
    return { tipo: 'lado', d: para.aba > de.aba ? 1 : -1 };
  }
  const FIGURAS = '.hero-fig:not(.emblema) img, .estampa img, .dev-estampa img', DO_TOPO = '.hero-fig:not(.emblema) img, .estampa.grande img';
  const doDia = () => { const v = tela(), d = v && v.querySelector('.novdias'); return d ? d.previousElementSibling : v && v.querySelector('.cam-passo'); };

  function irPara(mudou, trocar) {
    if (numero() == null) conferir(false);   /* navegador que não avisa popstate ao seguir um link */
    const p = passo, de = aqui, para = lugar(), link = tocado, barra = !!(link && link.closest('.bottombar')), ar = arrastado;
    passo = tocado = arrastado = null;
    para.n = n;
    if (!de) { aqui = para; trocar(); marcar(); if (ar) ar.limpar(); return; }
    const mesma = de.chave === para.chave && de.dia === para.dia;
    if (mesma && !mudou) { aqui = para; trocar(); return; }   /* a mesma tela, redesenhada */
    const modo = mesma ? { tipo: 'fica', d: 0 } : passagem(de, para, p), dia = modo.tipo === 'dia', y = scrollY, agora = Date.now();
    lugares[de.chave] = { y, t: agora };
    entradas[de.n] = Object.assign(entradas[de.n] || {}, { y, chave: de.chave });
    if (p) {
      const e = entradas[p.para];
      if (!e || e.chave !== para.chave) entradas[p.para] = { modo, chave: para.chave };
    }
    const guardado = lugares[para.chave], entrada = p && entradas[p.para];
    /* A Missa cuida da própria rolagem (lembrarMissa/entrarMissa). Trocar só o dia não rola. */
    const destino = para.v === 'missa' || dia ? null
      : mesma ? y
      : entrada && entrada.y != null ? entrada.y
      : modo.tipo === 'volta' && guardado ? guardado.y
      : barra && para.v !== 'hoje' && guardado && agora - guardado.t < VALE ? guardado.y : 0;

    const fazer = () => {
      const nav0 = dia && um('.view:not([hidden]) .novdias'), a0 = topoDe(nav0);
      if (ar) ar.limpar();
      aqui = para; trocar(); marcar();
      if (destino != null) queueMicrotask(() => { if (aqui === para && (destino > 0 || scrollY)) rolarAte(destino); });   /* depois da rolagem ao topo, de rota() */
      if (dia) {
        const nav = um('.view:not([hidden]) .novdias'), leitura = um('#v-caminho:not([hidden]) .cam-passo');
        if (nav && nav0) { window.scrollBy(0, topoDe(nav) - a0); const s = nav.querySelector('[aria-current="true"]'); if (s) s.focus({ preventScroll: true }); }
        if (leitura) {   /* o texto do dia novo começa do começo */
          if (topoDe(leitura) < 0) leitura.scrollIntoView({ block: 'start', behavior: 'instant' });
          const h = um('#camT'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
        }
      } else if (!mudou && typeof focarTitulo === 'function') focarTitulo(tela());   /* subtela na mesma vista: o leitor de tela também é avisado */
      aguardar();
    };

    let fig = null, meioFig = null, topoVelho = 0, topoNovo = 0, comFolha = 0;
    passar({
      fazer, substitui: true, direto: mesma || !!(p && p.ua),
      simples() { subir(dia ? [doDia()] : visiveis(miolo(tela())), modo); },
      velho() {
        /* pela folha "Mais": ela desce, opaca; a tela sob o véu some com ele, como uma coisa só */
        const folha = um('dialog.sheet[open]'); comFolha = folha ? innerHeight - topoDe(folha) : 0;
        if (folha) { nomear(folha, 'mov-gaveta'); return; }
        nomearFixas();
        if (dia) { const c = doDia(); if (aVista(c)) nomear(c, 'mov-a0'); nomear(um('.view:not([hidden]) .novdias'), 'mov-comando'); return; }
        if (ar) { nomearPano(false, false, true); nomear(miolo(tela()), 'mov-vista-a'); return; }   /* a folha inteira vai com o dedo */
        nomearPano(false);
        const v = tela(), m = miolo(v); topoVelho = topoDe(m); nomear(m, 'mov-vista-a');
        /* a gravura que segue para a outra tela: a do item tocado ou a do topo */
        let im = link && link.querySelector('.estampa img');
        const daqui = aVista(im);
        if (!daqui) im = v && [...v.querySelectorAll(DO_TOPO)].find(aVista);
        if (im) { nomear(im, 'mov-gravura'); fig = im.src; meioFig = daqui ? null : meio(im); }
      },
      novo() {
        nomearFixas();
        if (dia) { const c = doDia(); if (aVista(c)) nomear(c, 'mov-b0'); nomear(um('.view:not([hidden]) .novdias'), 'mov-comando'); return; }
        if (ar) { nomearPano(true, false, true); nomear(miolo(tela()), 'mov-vista-b'); return; }
        if (comFolha) topos['mov-faixa'] = topos['mov-pano'] = null;
        nomearPano(true);
        const v = tela(), m = miolo(v); topoNovo = topoDe(m); nomear(m, 'mov-vista-b');
        const figs = v ? [...v.querySelectorAll(FIGURAS)] : [], igual = fig && figs.find(i => i.src === fig && aVista(i) && (meioFig == null || Math.abs(meio(i) - meioFig) < innerHeight * .3));   /* longe demais, a gravura não atravessa a página: sai e entra */
        if (igual) nomear(igual, 'mov-gravura');
        else { const outra = v && [...v.querySelectorAll('.hero ' + DO_TOPO.split(',')[0])].find(aVista); if (outra) nomear(outra, 'mov-quadro'); }
        fig = igual ? fig : null;
      },
      mover() {
        if (dia) { sai('mov-a0', lado(-10 * modo.d)); entra('mov-b0', lado(18 * modo.d)); return; }
        if (ar) {   /* as duas folhas lado a lado: uma acaba de sair enquanto a outra chega, do ponto em que o dedo largou */
          const resto = innerWidth - Math.abs(ar.dx), t = { duration: 170 + 150 * resto / innerWidth };
          peca('old', 'mov-vista-a', [{ opacity: 1, transform: 'none' }, { opacity: 1, transform: lado(-ar.d * resto) }], t);
          peca('new', 'mov-vista-b', [{ opacity: 1, transform: lado(ar.d * resto) }, { opacity: 1, transform: 'none' }], t);
          return;
        }
        moverLetra(); entra('mov-quadro', 'none');
        if (!fig) sai('mov-gravura', 'none');
        const f = modo.tipo === 'fundo', l = modo.tipo === 'lado';
        sai('mov-vista-a', l ? lado(-10 * modo.d) : escala(f ? 1.012 : .982, topoVelho));
        entra('mov-vista-b', l ? lado(22 * modo.d) : escala(f ? .97 : 1.022, topoNovo));
        if (comFolha) { peca('old', 'mov-gaveta', [{ transform: 'none', opacity: 1 }, { transform: alto(comFolha), opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.45,0,.75,.6)' }); sai('root', 'none'); }
      }
    });
  }

  /* Tela que abriu ainda carregando: quando o texto chega, entra com a mesma calma, em vez de saltar */
  let espera = null;
  function aguardar() {
    if (espera) { espera.disconnect(); espera = null; }
    const v = tela(), m = miolo(v); if (reduz.matches || !carregando(v)) return;
    const o = espera = new MutationObserver(() => {
      if (m.isConnected) return;
      o.disconnect(); if (espera === o) espera = null;
      if (tela() === v && !pendente && performance.now() - pronta > 60) subir(visiveis(miolo(v)), { d: 0 });
    });
    o.observe(v, { childList: true });
    setTimeout(() => o.disconnect(), 15000);
  }

  /* Sem View Transitions: só os blocos novos à vista entram */
  const visiveis = m => !m ? [] : m.classList.contains('stack-lg') ? [...m.children].filter(aVista).slice(0, 8) : [m];
  function subir(els, modo) {
    const tr = modo.d ? lado(16 * modo.d) : modo.tipo === 'fundo' ? alto(10) : modo.tipo === 'volta' ? alto(-8) : 'none';
    els.filter(Boolean).forEach(el => { if (el.animate) el.animate([{ opacity: 0, transform: el.matches('.hero') ? 'none' : tr }, { opacity: 1, transform: 'none' }], { duration: 260, easing: CURVA }); });
  }

  /* ---------- Dentro da tela: seletores, saltos, dias e meses ---------- */
  const entreIrmaos = b => { const l = [...b.parentElement.querySelectorAll('button')]; return Math.sign(l.indexOf(b) - l.findIndex(x => x.getAttribute('aria-pressed') === 'true')) || 1; };
  const diaMissa = () => { try { return (missaDia || HOJE()).getTime(); } catch (e) { return 0; } };   /* missal.js */
  function reconhecer(alvo) {
    const b = alvo.closest('button'); if (!b || b.disabled) return null;
    if (b.id === 'temaBtn') return { b, tema: true, d: 0 };
    if (!b.closest('.view:not([hidden])') || b.closest('dialog')) return null;
    if (b.closest('#orSaltos')) return { b, salto: true, d: 0 };
    if (b.closest('#calGrid')) {
      if (!b.dataset.d || b.classList.contains('sel')) return null;
      const s = um('#calGrid .sel');
      return { b, ctrl: '#calGrid', cal: 'dia', d: s && +s.dataset.d > +b.dataset.d ? -1 : 1 };
    }
    if (b.id === 'cPrev' || b.id === 'cNext') return { b, ctrl: '.cal-mes', cal: 'mes', d: b.id === 'cPrev' ? -1 : 1 };
    if (b.id === 'mPrev' || b.id === 'mNext') return { b, ctrl: '.mnav', d: b.id === 'mPrev' ? -1 : 1 };
    if (b.id === 'cHoje') { let d = -1; try { d = calMes < HOJE() ? 1 : -1; } catch (e) {} return { b, ctrl: '.cal-mes', cal: 'mes', d }; }
    if (b.id === 'mHoje' || b.id === 'mDom') { const h = HOJE(), x = b.id === 'mHoje' ? h : add(h, (7 - h.getDay()) % 7); return { b, ctrl: '.mnav', d: x.getTime() < diaMissa() ? -1 : 1 }; }
    const seg = b.closest('.seg');
    if (!seg || !b.hasAttribute('aria-pressed') || b.getAttribute('aria-pressed') === 'true' || b.dataset.dur) return null;
    const r = { b, ctrl: seg.id ? '#' + seg.id : null, pilula: true, d: entreIrmaos(b) };
    if (b.dataset.tema) { r.d = 0; r.tema = true; }
    if (b.dataset.lang || seg.id === 'mLang' || b.dataset.act === 'catlang') r.d = 0;   /* idioma: o texto troca no lugar */
    return r;
  }
  /* o mesmo botão depois de a tela ser redesenhada (toques em sequência) */
  function localizar(b) {
    if (b.id) return () => document.getElementById(b.id);
    const caixa = b.closest('[id]'), at = [...b.attributes].filter(a => a.name.startsWith('data-')).map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join('');
    return () => { const c = caixa && document.getElementById(caixa.id); return c && at ? c.querySelector('button' + at) : null; };
  }
  /* o que vem depois do seletor, na ordem da página: é o que muda. Da barra do polegar, tudo o que está à vista. */
  function seguintes(ctrl) {
    const m = miolo(tela()), l = [];
    if (!ctrl || !m) return l;
    if (ctrl.closest('.thumbbar')) return visiveis(m).filter(x => !x.matches('.hero'));
    if (!m.contains(ctrl)) return l;
    for (let el = ctrl.closest('.hero') || ctrl; el && el !== m; el = el.parentElement) for (let s = el.nextElementSibling; s; s = s.nextElementSibling) l.push(s);
    return l.filter(aVista).slice(0, 8);
  }
  /* o trecho que se lia, para a troca de idioma na barra do polegar não perder o lugar */
  function lerTrecho() {
    const bl = todos('.view:not([hidden]) .mbloco[id]').find(x => x.getBoundingClientRect().bottom > 100);
    if (!bl || topoDe(bl) > 100) return null;
    const ls = [...bl.querySelectorAll('.mlin')], i = ls.findIndex(x => x.getBoundingClientRect().bottom > 60), id = bl.id, r1 = (i >= 0 ? ls[i] : bl).getBoundingClientRect(), dentro = Math.max(0, Math.min(1, (60 - r1.top) / r1.height));
    return () => {
      const b2 = document.getElementById(id); if (!b2) return;
      const l2 = b2.querySelectorAll('.mlin'), a2 = i >= 0 && l2.length ? l2[l2.length === ls.length ? i : Math.round(i / ls.length * l2.length)] || b2 : b2;
      const r2 = a2.getBoundingClientRect(); window.scrollBy(0, dentro ? r2.top + dentro * r2.height - 60 : r2.top - r1.top);   /* a mesma altura da mesma linha */
    };
  }

  let repondo = false;
  function parte(r, agir) {
    const vis0 = tela(); let y0 = 0, y1 = 0;
    const acha = () => { const v = tela(); return r.ctrl && v ? v.querySelector(r.ctrl) : null; };
    const partes = () => r.cal === 'mes' ? todos('#calGrid') : r.cal === 'dia' ? todos('.caldia .cd-topo > *, .caldia .cd-corpo') : seguintes(acha());
    const nomes = novo => {
      if (r.tema) return;   /* o tema inteiro se dissolve, como uma luz que baixa */
      nomearFixas();
      const s = novo ? 'b' : 'a';
      if (r.salto) { nomearPano(novo); nomear(miolo(tela()), 'mov-vista-' + s); return; }
      if (r.cal !== 'dia') nomearPano(novo, true);
      if (r.ctrl === '#rosDias') { const f = um('#v-rosario .hero-fig img'); if (aVista(f)) nomear(f, novo ? 'mov-quadro' : 'mov-gravura'); }
      const c = acha();
      if (aVista(c) && r.cal !== 'dia' && !c.closest('.thumbbar')) nomear(c, 'mov-comando');
      if (r.pilula && aVista(c)) nomear(c.querySelector('[aria-pressed="true"]'), 'mov-pastilha');
      const d = um('.view:not([hidden]) .mdata-txt'); if (aVista(d)) nomear(d, 'mov-data-' + s);
      if (r.cal) { const f = um('.calfolio'), g = um('.caldia'); if (aVista(f)) nomear(f, 'mov-folha'); if (aVista(g)) nomear(g, 'mov-dia'); }
      const rito = um('.view:not([hidden]) .mrito'); if (rito && rito !== c && aVista(rito)) nomear(rito, 'mov-rito');
      partes().filter(aVista).forEach((el, i) => nomear(el, 'mov-' + s + i));
    };
    passar({
      fazer() {
        if (tela() !== vis0) return;   /* a aba mudou antes de a parte mudar */
        const c = acha(), fixo = c && c.closest('.thumbbar'), y = y0 = scrollY, t0 = topoDe(c);
        const volta = fixo ? lerTrecho() : null, focado = c && c.contains(document.activeElement);
        agir(); y1 = scrollY;
        if (volta) volta();
        else if (c && !fixo && Math.abs(scrollY - y) < 1) { const c2 = acha(), dif = c2 ? topoDe(c2) - t0 : 0; if (Math.abs(dif) >= 1) window.scrollBy(0, dif); }   /* o seletor não foge do dedo */
        if (focado && document.activeElement === document.body) { const c2 = acha(), b = c2 && c2.querySelector('[aria-pressed="true"], button.sel'); if (b) b.focus({ preventScroll: true }); }
      },
      simples() { subir(r.tema ? [] : r.salto ? visiveis(miolo(tela())) : partes(), r); },
      velho() { nomes(false); },
      novo() { nomes(true); },
      mover() {
        if (r.tema) return;
        if (r.salto) { const s = y1 < y0 ? -1 : 1; if (!usados.has('new mov-faixa')) sai('mov-faixa', 'none'); sai('mov-vista-a', alto(-10 * s)); entra('mov-vista-b', alto(18 * s)); return; }
        moverLetra(); sai('mov-gravura', 'none'); entra('mov-quadro', 'none'); sai('mov-data-a', 'none'); entra('mov-data-b', 'none');
        for (let i = 0; i < 8; i++) { sai('mov-a' + i, r.d ? lado(-10 * r.d) : 'none'); entra('mov-b' + i, r.d ? lado(18 * r.d) : 'none'); }
      }
    });
  }
  window.addEventListener('click', e => {
    if (repondo || !e.target.closest || reduz.matches || e.defaultPrevented) return;
    const r = reconhecer(e.target); if (!r) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const acha = localizar(r.b);
    parte(r, () => { const b = r.b.isConnected ? r.b : acha(); if (!b) return; repondo = true; try { b.click(); } finally { repondo = false; } });
  }, true);
  window.addEventListener('change', e => {   /* o dia escolhido no calendário do telefone */
    const c = e.target; if (repondo || !c || c.id !== 'mData' || !c.value || reduz.matches) return;
    e.stopImmediatePropagation();
    parte({ ctrl: '.mnav', d: c.value < c.defaultValue ? -1 : 1 }, () => { repondo = true; try { c.dispatchEvent(new Event('change', { bubbles: true })); } finally { repondo = false; } });
  }, true);

  return { tela: irPara, lugar, arrastar: o => { arrastado = o; setTimeout(() => { if (arrastado === o) arrastado = null; }, 700); } };
})();
