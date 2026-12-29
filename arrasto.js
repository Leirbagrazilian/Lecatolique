/* Arrastar a tela para o lado troca de seção, na ordem da barra de baixo: Hoje, Missa, Rosário, Orações, Mais.
   A página acompanha o dedo e a beirada mostra para onde se vai; soltar cedo devolve a página ao lugar. A passagem em si é
   de movimento.js (MOV.arrastar), pelo mesmo caminho do toque na barra. O deslize na vertical continua do navegador
   (touch-action, em arrasto.css), por isso a rolagem não espera por este arquivo.
   Fica de fora onde o dedo para o lado já faz outra coisa: tela cheia (terço, Via Sacra, ladainha, gravura), folhas, campos,
   listas que correm para o lado, e as telas de dentro (Partituras, um dia de novena…), que não estão na barra. */
(function () {
  'use strict';
  if (typeof MOV !== 'object' || !window.PointerEvent) return;
  const BEIRA = 22, COMECA = 10;   /* a beirada é do gesto de voltar do telefone */
  const FORA = 'dialog,.rezar,.viasacra,.ladainha,.visor,input,select,textarea,[contenteditable],.vs-palco,[data-sem-arrasto]';
  const barra = document.querySelector('.bottombar'); if (!barra) return;
  const abas = [...barra.querySelectorAll('a,button')];
  const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.calmo === '1';
  let g = null, guia = null, quadro = 0, acabou = -1e9;

  const correParaOLado = el => {
    for (let e = el; e && e !== document.body; e = e.parentElement)
      if (e.scrollWidth > e.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(e).overflowX)) return true;
    return false;
  };
  const miolo = () => { const v = document.querySelector('.view:not([hidden])'); return v && (v.querySelector(':scope > .veu') || v.firstElementChild); };

  function mostrarGuia(alvo, d) {
    if (!guia) { guia = document.createElement('div'); guia.className = 'arr-guia'; guia.setAttribute('aria-hidden', 'true'); document.body.appendChild(guia); }
    const svg = alvo.querySelector('svg');
    guia.replaceChildren(...(svg ? [svg.cloneNode(true)] : []), Object.assign(document.createElement('span'), { textContent: alvo.textContent.trim() }));
    guia.dataset.lado = d > 0 ? 'dir' : 'esq'; guia.hidden = false;
  }
  const marca = () => barra.querySelector('.mov-marca');
  function limpar(m) {
    cancelAnimationFrame(quadro);
    document.documentElement.classList.remove('arr-puxa');
    if (m) { m.style.translate = ''; m.style.willChange = ''; }
    if (guia) { guia.hidden = true; guia.classList.remove('arr-vai'); guia.style.opacity = ''; }
    const k = marca(); if (k) k.style.translate = '';
  }
  function pintar() {
    quadro = 0; if (!g || !g.ativo) return;
    const x = g.alvo ? g.dx : g.dx * .22;   /* sem seção desse lado, a página resiste */
    if (!calmo()) {
      g.m.style.translate = x + 'px';
      const k = marca(); if (k && g.alvo) k.style.translate = (-g.dx / innerWidth * 100).toFixed(2) + '%';
    }
    if (g.alvo) { guia.style.opacity = Math.min(1, Math.abs(g.dx) / 70).toFixed(2); guia.classList.toggle('arr-vai', passou()); }
  }
  const limite = () => Math.min(120, innerWidth * .28);
  const passou = () => Math.abs(g.dx) > limite();
  function voltar(o) {
    const m = o.m, de = m.style.translate;
    limpar(m);
    if (de && !calmo()) m.animate([{ translate: de }, { translate: '0px' }], { duration: 240, easing: 'cubic-bezier(.22,.7,.2,1)' });
  }
  /* o dedo pode ir para um lado e mudar de ideia: o destino acompanha */
  function mirar() {
    const d = g.dx < 0 ? 1 : -1; if (d === g.d) return;
    g.d = d; g.alvo = abas[g.aba + d] || null;
    if (g.alvo) mostrarGuia(g.alvo, d); else if (guia) guia.hidden = true;
  }

  document.addEventListener('pointerdown', e => {
    if (g) { if (g.ativo) voltar(g); g = null; return; }   /* segundo dedo: é pinça */
    if (e.pointerType === 'mouse' || !e.isPrimary || !e.target.closest) return;
    if (e.clientX < BEIRA || e.clientX > innerWidth - BEIRA || (window.visualViewport && visualViewport.scale > 1.02)) return;
    if (!e.target.closest('.wrap') || e.target.closest(FORA) || document.querySelector('dialog[open],.rezar,.viasacra,.visor')) return;
    if (document.activeElement && document.activeElement.matches('input:not([type=checkbox]):not([type=radio]),textarea')) return;
    const l = MOV.lugar(), s = getSelection();
    if (l.fundo > (l.aba === 4 ? 1 : 0) || (s && !s.isCollapsed) || correParaOLado(e.target)) return;
    g = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, v: 0, t: e.timeStamp, aba: l.aba, d: 0, alvo: null, m: null, ativo: false };
  }, { passive: true });

  document.addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.ativo) {
      if (Math.abs(dx) < COMECA && Math.abs(dy) < COMECA) return;
      if (Math.abs(dx) < 1.4 * Math.abs(dy)) { g = null; return; }
      g.m = miolo(); if (!g.m) { g = null; return; }
      g.ativo = true; g.x += Math.sign(dx) * COMECA;   /* começa do lugar, sem salto */
      g.m.getAnimations().forEach(a => a.finish()); g.m.style.willChange = 'translate';
      document.documentElement.classList.add('arr-puxa');
    }
    const n = e.clientX - g.x, dt = Math.max(1, e.timeStamp - g.t);
    g.v = .6 * (n - g.dx) / dt + .4 * g.v; g.dx = n; g.t = e.timeStamp;
    mirar(); if (!quadro) quadro = requestAnimationFrame(pintar);
  }, { passive: true });

  function soltar(e, cancelado) {
    if (!g || e.pointerId !== g.id) return;
    const o = g; if (!o.ativo) { g = null; return; }
    acabou = performance.now();
    const v = e.timeStamp - o.t > 80 ? 0 : o.v;   /* parou o dedo antes de soltar */
    const vai = !cancelado && o.alvo && (passou() ? v * o.d < .25 : Math.abs(o.dx) > 32 && v * o.d < -.45);   /* v contrário ao avanço desiste */
    g = null;
    if (!vai) { voltar(o); return; }
    if (o.alvo.tagName !== 'A') { voltar(o); o.alvo.click(); return; }   /* Mais: abre a folha */
    cancelAnimationFrame(quadro); quadro = 0;
    let feito = false;
    const fim = () => { if (!feito) { feito = true; limpar(o.m); } };
    MOV.arrastar({ d: o.d, dx: calmo() ? 0 : o.dx, limpar: fim });
    o.alvo.click();
    setTimeout(fim, 1200);
  }
  document.addEventListener('pointerup', e => soltar(e, false));
  document.addEventListener('pointercancel', e => soltar(e, true));
  /* o fim do arrasto não é um toque no botão que estava sob o dedo */
  document.addEventListener('click', e => { if (e.isTrusted && performance.now() - acabou < 60) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
})();
