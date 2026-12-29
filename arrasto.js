/* Arrastar a tela para o lado troca de seção, na ordem da barra de baixo: Hoje, Missa, Rosário, Orações, Mais.
   A página que se lê fica parada; a seção vizinha, já desenhada (PRONTA, no index.html), entra por cima dela presa ao dedo,
   como uma folha do tamanho da janela, no mesmo ponto da rolagem em que vai ficar. Ao soltar, ela acaba de entrar e só então
   a rota muda (MOV.arrastar), sem outra animação; soltando cedo, sai por onde veio e nada mudou. Assim o telefone só move
   uma folha pequena, por mais comprida que seja a página. O deslize na vertical continua do navegador (touch-action).
   Fica de fora onde o dedo para o lado já faz outra coisa: tela cheia (terço, Via Sacra, ladainha, gravura), folhas, campos,
   listas que correm para o lado, e as telas de dentro (Partituras, um dia de novena…), que não estão na barra. */
(function () {
  'use strict';
  if (typeof MOV !== 'object' || typeof PRONTA !== 'object' || !window.PointerEvent) return;
  const BEIRA = 22, COMECA = 10;   /* a beirada é do gesto de voltar do telefone */
  const FORA = 'dialog,.rezar,.viasacra,.ladainha,.visor,input,select,textarea,[contenteditable],.vs-palco,[data-sem-arrasto]';
  const CURVA = 'cubic-bezier(.22,.7,.2,1)';
  const barra = document.querySelector('.bottombar'); if (!barra) return;
  const abas = [...barra.querySelectorAll('a,button')];
  const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.calmo === '1';
  let g = null, folha = null, guia = null, quadro = 0, acabou = -1e9, chegando = null;

  const correParaOLado = el => {
    for (let e = el; e && e !== document.body; e = e.parentElement)
      if (e.scrollWidth > e.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(e).overflowX)) return true;
    return false;
  };

  /* ---------- A folha que entra ---------- */
  function abrirFolha(nome, d) {
    fecharFolha();
    PRONTA.garantir(nome);
    const v = document.getElementById('v-' + nome), atual = document.querySelector('.view:not([hidden])');
    const corpo = v && v.firstElementChild; if (!corpo || !atual) return;
    const w = document.querySelector('.wrap').getBoundingClientRect(), 
      alto = document.querySelector('.top').offsetHeight + document.getElementById('swNovo').offsetHeight,
      colada = nome !== 'oracoes' && !!v.querySelector('.hero');   /* o pano da tela encosta na faixa (regra :has de .top) */
    v.style.cssText = `padding:calc(${alto}px + ${colada ? '0px' : 'var(--folga-top,var(--s5))'}) ${innerWidth - w.right}px 0 ${w.left}px;height:${innerHeight}px;translate:${d * innerWidth}px`;
    v.classList.add('arr-folha');
    const faixa = document.querySelector('.top').cloneNode(true), hero = v.querySelector('.hero');
    faixa.classList.add('arr-top'); faixa.removeAttribute('id'); faixa.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
    if (nome === 'missa' && hero && hero.dataset.cor) faixa.dataset.cor = hero.dataset.cor; else faixa.removeAttribute('data-cor');
    v.appendChild(faixa);
    folha = { v, nome, d, corpo, faixa };
    if (nome === 'hoje' && typeof ajustarTopo === 'function') ajustarTopo();
    const y = nome === 'missa' ? Math.max(0, mTopoLugar() || 0) : MOV.destino(nome);
    if (y) { corpo.style.position = 'relative'; corpo.style.top = faixa.style.top = -y + 'px'; }
  }
  function fecharFolha() {
    if (!folha) return;
    const f = folha; folha = null;
    f.v.getAnimations().forEach(a => a.cancel());
    f.faixa.remove(); f.corpo.style.position = f.corpo.style.top = '';
    f.v.classList.remove('arr-folha'); f.v.style.cssText = '';
  }

  /* ---------- Marca da barra e aviso de "Mais" (que abre uma folha de baixo, não uma tela) ---------- */
  const marca = () => barra.querySelector('.mov-marca');
  function mostrarGuia(alvo, d) {
    if (!guia) { guia = document.createElement('div'); guia.className = 'arr-guia'; guia.setAttribute('aria-hidden', 'true'); document.body.appendChild(guia); }
    const svg = alvo.querySelector('svg');
    guia.innerHTML = (svg ? svg.outerHTML : '') + '<span></span>'; guia.lastChild.textContent = alvo.textContent.trim();
    guia.dataset.lado = d > 0 ? 'dir' : 'esq'; guia.hidden = false; guia.style.opacity = 0;
  }
  function limpar() {
    cancelAnimationFrame(quadro); quadro = 0;
    barra.classList.remove('arr-puxa');
    if (guia) { guia.hidden = true; guia.classList.remove('arr-vai'); }
    const k = marca(); if (k) k.style.translate = '';
    fecharFolha();
  }
  const limite = () => Math.min(110, innerWidth * .26);
  const passou = () => Math.abs(g.dx) > limite();
  const lugarDaFolha = o => Math.max(0, innerWidth - Math.abs(o.dx)) * o.d;   /* a beira da folha anda tanto quanto o dedo */
  function pintar() {
    quadro = 0; if (!g || !g.ativo || !g.alvo) return;
    if (folha) folha.v.style.translate = lugarDaFolha(g) + 'px';
    if (guia && !guia.hidden) { guia.style.opacity = Math.min(1, Math.abs(g.dx) / 70).toFixed(2); guia.classList.toggle('arr-vai', passou()); }
    const k = marca(); if (k && !calmo()) k.style.translate = (-Math.max(-1, Math.min(1, g.dx / innerWidth)) * 100).toFixed(2) + '%';
  }
  /* o dedo pode ir para um lado e mudar de ideia: o destino acompanha */
  function mirar() {
    const d = g.dx < 0 ? 1 : -1; if (d === g.d) return;
    g.d = d; g.alvo = abas[g.aba + d] || null; fecharFolha(); if (guia) guia.hidden = true;
    if (!g.alvo) return;
    if (g.alvo.tagName === 'A' && !calmo()) abrirFolha(g.alvo.hash.slice(1), d); else mostrarGuia(g.alvo, d);
  }

  /* ---------- Soltar ---------- */
  function trocar(alvo) {
    chegando = null;
    history.pushState(null, '', alvo.hash);
    MOV.arrastar({ limpar });
    rota();
    window.dispatchEvent(new Event('arrasto'));   /* pushState não avisa hashchange: quem precisa saber escuta este */
  }
  function assentar(o, para, v, fim) {   /* leva a folha até o fim do caminho; fim() roda uma vez, mesmo que outro toque apresse */
    const de = lugarDaFolha(o), resto = Math.abs(para - de), dur = Math.max(110, Math.min(260, resto / Math.max(1.1, Math.abs(v) * 1.25)));
    const a = folha.v.animate([{ translate: de + 'px' }, { translate: para + 'px' }], { duration: dur, easing: CURVA, fill: 'forwards' });
    let feito = false;
    const acabar = () => { if (!feito) { feito = true; chegando = null; fim(); } };
    a.onfinish = acabar; setTimeout(acabar, dur + 250);
    chegando = { acabar, desistir() { if (!feito) { feito = true; chegando = null; limpar(); } } };
  }
  function voltar(o) {
    cancelAnimationFrame(quadro); quadro = 0;
    if (folha && o.alvo) assentar(o, o.d * innerWidth, o.v, limpar); else limpar();
  }

  document.addEventListener('pointerdown', e => {
    if (g) {
      const o = g; g = null; if (o.ativo) voltar(o);
      if (!e.isPrimary) return;   /* segundo dedo: é pinça */
    }
    if (e.pointerType === 'mouse' || !e.isPrimary || !e.target.closest) return;
    let onde = e.target;
    if (chegando) { chegando.acabar(); onde = document.elementFromPoint(e.clientX, e.clientY) || onde; }   /* gesto emendado: a folha anterior acaba de entrar agora */
    if (e.clientX < BEIRA || e.clientX > innerWidth - BEIRA || (window.visualViewport && visualViewport.scale > 1.02)) return;
    if (onde !== document.documentElement && (!onde.closest('.wrap') || onde.closest(FORA)) || document.querySelector('dialog[open],.rezar,.viasacra,.visor')) return;
    if (document.activeElement && document.activeElement.matches('input:not([type=checkbox]):not([type=radio]),textarea')) return;
    const l = MOV.lugar(), s = getSelection();
    if (l.fundo > (l.aba === 4 ? 1 : 0) || (s && !s.isCollapsed) || correParaOLado(onde)) return;
    g = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, v: 0, t: e.timeStamp, aba: l.aba, d: 0, alvo: null, ativo: false };
  }, { passive: true });

  document.addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.ativo) {
      if (Math.abs(dx) < COMECA && Math.abs(dy) < COMECA) return;
      if (Math.abs(dx) < 1.4 * Math.abs(dy)) { g = null; return; }
      g.ativo = true; g.x += Math.sign(dx) * COMECA;   /* começa do lugar, sem salto */
      barra.classList.add('arr-puxa')   /* na barra, não no <html>: ali o navegador recalcularia o estilo da página inteira */;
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
    const vai = !cancelado && o.alvo && (passou() ? v * o.d < .25 : Math.abs(o.dx) > 24 && v * o.d < -.35);   /* v contrário ao avanço desiste */
    g = null; o.v = v; cancelAnimationFrame(quadro); quadro = 0;
    if (!vai) { voltar(o); return; }
    if (o.alvo.tagName !== 'A') { limpar(); o.alvo.click(); return; }   /* Mais: abre a folha */
    if (!folha) { trocar(o.alvo); return; }
    const k = marca(); if (k) k.style.translate = o.d * 100 + '%';
    assentar(o, 0, v, () => trocar(o.alvo));
  }
  document.addEventListener('pointerup', e => soltar(e, false));
  document.addEventListener('pointercancel', e => soltar(e, true));
  window.addEventListener('popstate', () => { if (chegando) chegando.desistir(); }, true);
  window.addEventListener('resize', () => { if (chegando) chegando.acabar(); else if (g && g.ativo) { g = null; limpar(); } });
  /* o fim do arrasto não é um toque no botão que estava sob o dedo */
  document.addEventListener('click', e => { if (e.isTrusted && performance.now() - acabou < 60) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
})();
