/* Movimento dentro das telas. Não expõe nada: só ouve e, onde precisa, embrulha as funções de pintura.
   Regra: o conteúdo troca na hora; a animação vem depois e um novo toque a cancela. */
(function () {
  const reduz = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CURVA = 'cubic-bezier(.2,.7,.25,1)';
  /* anima um elemento, cancelando a anterior dele */
  function mover(el, quadros, ms, extra) {
    if (!el || !el.animate || reduz()) return null;
    el.getAnimations().forEach(a => { if (a.id === 'tq') a.cancel(); });
    const a = el.animate(quadros, Object.assign({ duration: ms, easing: CURVA }, extra));
    a.id = 'tq';
    return a;
  }
  function envolver(nome, fn) {
    const orig = window[nome];
    if (typeof orig === 'function') window[nome] = function (...a) { return fn.call(this, orig, a); };
  }
  const quadro2 = fn => requestAnimationFrame(() => requestAnimationFrame(fn));

  /* ---------- folhas: redesenhada enquanto aberta não sobe de novo; puxar para baixo fecha ---------- */
  const folhas = new Map();
  const abrirModal = window.HTMLDialogElement && HTMLDialogElement.prototype.showModal;
  if (abrirModal) HTMLDialogElement.prototype.showModal = function () {
    if (this.id && this.classList.contains('sheet')) {
      const antes = folhas.get(this.id);
      if (antes && antes !== this && !antes.isConnected && antes.open) { this.classList.add('tq-ja'); quadro2(() => this.classList.remove('tq-ja')); }
      folhas.set(this.id, this);
    }
    return abrirModal.apply(this, arguments);
  };

  let puxa = null;
  const noTopo = (el, folha) => { for (; el; el = el.parentElement) { if (el.scrollTop > 0) return false; if (el === folha) return true; } return true; };
  function soltarPuxa(cancelado) {
    const p = puxa; puxa = null;
    if (!p || !p.ativo) return;
    const fecha = !cancelado && (p.dy > Math.min(110, p.f.offsetHeight / 3) || (p.dy > 30 && p.v > .5));
    p.f.classList.remove('tq-puxa');
    if (fecha) { p.f.style.translate = ''; p.f.close(); }
    else { p.f.style.translate = ''; }
  }
  document.addEventListener('touchstart', e => {
    soltarPuxa(true);
    const f = e.target.closest && e.target.closest('dialog.sheet[open]');
    if (!f || e.touches.length !== 1 || e.target.closest('input[type=range],textarea,select')) return;
    const t = e.touches[0];
    if (t.clientY < f.getBoundingClientRect().top || !noTopo(e.target, f)) return;
    puxa = { f, x: t.clientX, y: t.clientY, dy: 0, v: 0, t: e.timeStamp, ativo: false };
  }, { passive: true });
  document.addEventListener('touchmove', e => {
    if (!puxa) return;
    const t = e.touches[0], dx = t.clientX - puxa.x, dy = t.clientY - puxa.y;
    if (!puxa.ativo) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (dy <= 0 || Math.abs(dx) > dy || !e.cancelable) { puxa = null; return; }
      puxa.ativo = true; puxa.f.classList.add('tq-puxa');
    }
    e.preventDefault();
    const n = Math.max(0, dy), dt = Math.max(1, e.timeStamp - puxa.t);
    puxa.v = (n - puxa.dy) / dt; puxa.dy = n; puxa.t = e.timeStamp;
    puxa.f.style.translate = '0 ' + n + 'px';
  }, { passive: false });
  document.addEventListener('touchend', () => soltarPuxa(false));
  document.addEventListener('touchcancel', () => soltarPuxa(true));

  /* ---------- recolhidos: a transição só vale para o toque da pessoa ---------- */
  const relogios = new WeakMap();
  document.addEventListener('click', e => {
    const s = e.target.closest && e.target.closest('summary'), d = s && s.parentElement;
    if (!d || d.tagName !== 'DETAILS' || reduz()) return;
    d.classList.add('tq-abre');
    clearTimeout(relogios.get(d));
    relogios.set(d, setTimeout(() => d.classList.remove('tq-abre'), 420));
  }, true);

  /* ---------- marcas ---------- */
  function selar(el) {
    if (!el || reduz()) return;
    el.classList.remove('tq-selo'); void el.offsetWidth; el.classList.add('tq-selo');
    el.addEventListener('animationend', () => el.classList.remove('tq-selo'), { once: true });
  }
  document.addEventListener('change', e => { const i = e.target; if (i.matches && i.matches('.check input') && i.checked) selar(i); }, true);
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.slots .slot');
    if (!b || b.classList.contains('on')) return;
    const sel = '#' + b.parentElement.id + ' .slot.on[data-i="' + b.dataset.i + '"]';
    setTimeout(() => selar(document.querySelector(sel)), 0);
  }, true);

  /* ---------- segmentado: pastilha deslizante, mesmo quando a tela se redesenha ---------- */
  const medida = b => ({ x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight });
  const marcado = s => s.querySelector(':scope > button[aria-pressed="true"]');
  const posicao = b => [...b.parentElement.querySelectorAll(':scope > button')].indexOf(b);
  function achador(s) {
    if (s.id) { const id = s.id; return () => document.getElementById(id); }
    const dono = s.parentElement && s.parentElement.closest('[id]'), n = dono ? [...dono.querySelectorAll('.seg')].indexOf(s) : 0, id = dono && dono.id;
    return () => s.isConnected ? s : id ? (document.getElementById(id) || document).querySelectorAll('.seg')[n] : null;
  }
  function voar(s, de, para) {
    s.querySelectorAll(':scope > .tq-pilula').forEach(p => p.remove());
    const m = medida(para);
    if (!m.w || !de.w) return;
    const p = document.createElement('span');
    p.className = 'tq-pilula'; p.setAttribute('aria-hidden', 'true');
    p.style.cssText = `left:${m.x}px;top:${m.y}px;width:${m.w}px;height:${m.h}px`;
    s.appendChild(p); s.classList.add('tq-voa');
    const a = p.animate([{ transform: `translate(${de.x - m.x}px,${de.y - m.y}px) scale(${de.w / m.w},${de.h / m.h})` }, { transform: 'none' }], { duration: 260, easing: CURVA });
    const fim = () => { if (!p.isConnected) return; p.remove(); if (!s.querySelector(':scope > .tq-pilula')) s.classList.remove('tq-voa'); };
    a.onfinish = fim; setTimeout(fim, 400);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.seg > button');
    if (!b || reduz() || b.getAttribute('aria-pressed') !== 'false') return;
    if (!e.isTrusted && document.startViewTransition) return;   /* clique repassado por movimento.js: a passagem dele já leva a pastilha */
    const s = b.parentElement, velho = marcado(s);
    if (!velho) return;
    const de = medida(velho), i = posicao(velho), achar = achador(s);
    let voltas = 0;
    const tentar = () => {
      const n = achar(), p = n && marcado(n);
      if (p && posicao(p) !== i) voar(n, de, p);
      else if (++voltas < 20) requestAnimationFrame(tentar);
    };
    requestAnimationFrame(tentar);
  }, true);

  /* ---------- rezar: cada passo entra do lado de onde vem, como quem vira a folha ou passa a conta ---------- */
  /* sentido: 1 adiante, -1 atrás, 0 nada mudou (primeira pintura ou redesenho) */
  function sentido(estado) {
    const d = estado.tqI == null ? 0 : Math.sign(estado.i - estado.tqI);
    estado.tqI = estado.i;
    return d;
  }
  const entra = (el, d, ms) => mover(el, [{ opacity: 0, transform: `translateX(${18 * d}px)` }, { opacity: 1, transform: 'none' }], ms || 260);
  const surge = (el, ms) => mover(el, [{ opacity: 0 }, { opacity: 1 }], ms || 360);
  const texto = (box, id) => { const el = box.querySelector(id); return el ? el.textContent : ''; };

  /* toque avança, deslize para a direita volta: o mesmo gesto do texto, agora também na gravura */
  function gesto(el, avancar, voltar) {
    let p0 = null;
    el.addEventListener('pointerdown', e => { p0 = e.target.closest('button') ? null : { x: e.clientX, y: e.clientY }; });
    el.addEventListener('pointercancel', () => { p0 = null; });
    el.addEventListener('pointerup', e => {
      if (!p0) return; const dx = e.clientX - p0.x, dy = e.clientY - p0.y; p0 = null;
      if (dx > 60 && Math.abs(dx) > Math.abs(dy)) voltar();
      else if (Math.abs(dx) < 12 && Math.abs(dy) < 12) avancar();
    });
  }
  const AMPLIAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>';
  const SIGLA = { la: 'LA', pt: 'PT', ambos: 'LA·PT' }, NOME = { la: 'latim', pt: 'português', ambos: 'latim e português' };
  /* dá ao terço o mesmo rodapé e o mesmo alto da Via Sacra e da ladainha (uma vez por abertura) */
  function montarRezar(box) {
    if (box.querySelector('.rz-meio')) return;
    const zona = box.querySelector('#rzZona'), meio = document.createElement('div'), nav = document.createElement('div');
    meio.className = 'rz-meio'; nav.className = 'est-nav rz-nav';
    nav.innerHTML = '<button class="est-seta" id="rzAnt" type="button" aria-label="Anterior">‹</button><div class="rz-vao"></div><button class="est-seta" id="rzProx" type="button">›</button>';
    box.insertBefore(meio, zona); meio.append(zona, nav);
    nav.querySelector('.rz-vao').appendChild(box.querySelector('#rzContas'));
    nav.querySelector('#rzAnt').addEventListener('click', () => voltarRezar());
    nav.querySelector('#rzProx').addEventListener('click', () => avancarRezar());
    const lb = document.createElement('button');
    lb.type = 'button'; lb.className = 'est-lang'; lb.id = 'rzLang';
    lb.addEventListener('click', () => { LANG = { la: 'pt', pt: 'ambos', ambos: 'la' }[vsLang()]; store.set('lang', LANG); pintarRezar(); });
    box.querySelector('#rzX').before(lb);
    gesto(box.querySelector('#rzFig'), () => avancarRezar(), () => voltarRezar());
  }
  function vestirRezar(box) {
    const ult = rez.i >= rez.passos.length - 1, prox = box.querySelector('#rzProx');
    box.querySelector('#rzAnt').disabled = rez.i === 0;
    prox.textContent = ult ? 'Amém' : '›'; prox.classList.toggle('tq-amem', ult); prox.setAttribute('aria-label', ult ? 'Terminar' : 'Próxima');
    const lb = box.querySelector('#rzLang');
    lb.textContent = SIGLA[vsLang()]; lb.setAttribute('aria-label', 'Idioma: ' + NOME[vsLang()] + '. Tocar para mudar');
    const ver = box.querySelector('#rzFig .ver-cobre');
    if (ver && !ver.firstChild) ver.innerHTML = AMPLIAR;
    const txt = box.querySelector('#rzTxt');
    txt.classList.toggle('rz-longa', txt.textContent.length > 220);
    ajustarRezar();   /* o alinhamento e o rodapé mudam a altura */
    if (box.classList.contains('rz-rola')) box.querySelector('#rzLive').textContent += '. O texto continua: role para ler até o fim.';
  }

  envolver('pintarRezar', (orig, a) => {
    const box = document.getElementById('rezar');
    if (!box || !rez) return orig(...a);
    montarRezar(box);
    const tit = texto(box, '#rzTit'), ref = texto(box, '#rzRef'), fig = box.querySelector('#rzFig').dataset.id;
    const r = orig(...a);
    vestirRezar(box);
    const d = sentido(rez);
    if (!d) return r;
    entra(box.querySelector('#rzTxt'), d);
    entra(box.querySelector('#rzPasso'), d, 220);
    if (texto(box, '#rzTit') !== tit) entra(box.querySelector('#rzTit'), d);
    if (texto(box, '#rzRef') !== ref) entra(box.querySelector('#rzRef'), d);
    if (box.querySelector('#rzFig').dataset.id !== fig) surge(box.querySelector('#rzFig'));
    mover(box.querySelector('.bead.cur'), [{ transform: 'rotate(45deg) scale(.4)', opacity: .3 }, { transform: 'rotate(45deg) scale(1)', opacity: 1 }], 300);
    return r;
  });
  envolver('vsPintar', (orig, a) => {
    const box = document.getElementById('vsBox');
    if (!box || !VS) return orig(...a);
    if (!box.dataset.tq) {
      box.dataset.tq = 1; gesto(box.querySelector('#vsFig'), () => vsAvancar(), () => vsVoltar());
      /* o texto que continua abaixo esmaece, como no terço, em vez de acabar em corte seco */
      const z = box.querySelector('#vsZona'), ver = () => z.classList.toggle('tq-segue', z.scrollHeight - z.clientHeight - z.scrollTop > 2);
      z.addEventListener('scroll', ver, { passive: true });
      if (window.ResizeObserver) new ResizeObserver(ver).observe(z);
      box.tqVer = ver;
    }
    const fig = box.querySelector('#vsFig').dataset.k;
    const r = orig(...a);
    box.querySelector('#vsProx').classList.toggle('tq-amem', VS.i >= VS.passos.length - 1);
    if (box.tqVer) box.tqVer();
    const d = sentido(VS);
    if (!d) return r;
    entra(box.querySelector('#vsZona'), d, 300);
    if (box.querySelector('#vsFig').dataset.k !== fig) surge(box.querySelector('#vsFig'), 420);
    return r;
  });
  envolver('ladPintar', (orig, a) => {
    const box = document.getElementById('ladBox');
    if (!box || !LAD) return orig(...a);
    const vao = box.querySelector('.lad-vao'), fio = box.querySelector('#ladFio');
    if (fio.parentElement !== vao) vao.appendChild(fio);
    const fig = box.querySelector('#ladFig').dataset.n;
    const r = orig(...a);
    box.querySelector('#ladProx').classList.toggle('tq-amem', LAD.i >= LAD.passos.length - 1);
    const d = sentido(LAD);
    if (!d) return r;
    entra(box.querySelector('#ladZona'), d, 240);
    if (box.querySelector('#ladFig').dataset.n !== fig) surge(box.querySelector('#ladFig'), 320);
    return r;
  });

  /* a página final cobre tudo: o rodapé de baixo dela não recebe foco */
  const rodape = preso => { const n = document.querySelector('#rezar .rz-nav'), t = document.querySelector('#rezar #rzLang'); if (n) n.inert = preso; if (t) t.inert = preso; };
  envolver('pintarFimRezar', (orig, a) => { const r = orig(...a); if (rez && rez.fim) rodape(true); return r; });
  envolver('desfazerFimRezar', (orig, a) => { const r = orig(...a); if (rez && !rez.fim) rodape(false); return r; });

  /* ---------- sair de rezar: a folha desce devagar; o app por baixo já responde ---------- */
  const tirarFantasmas = () => document.querySelectorAll('.tq-saindo').forEach(x => x.remove());
  function aoSair(fechar, abrir, caixa, aberto, depois) {
    envolver(abrir, (orig, a) => { tirarFantasmas(); return orig(...a); });
    envolver(fechar, (orig, a) => {
      if (!aberto()) return orig(...a);
      const box = document.getElementById(caixa), lang = LANG;
      if (box && !reduz()) {
        box.removeAttribute('id');   /* a função de fechar já não a acha; ela sai sozinha, inerte */
        box.classList.add('tq-saindo'); box.inert = true; box.setAttribute('aria-hidden', 'true');
        mover(box, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(14px)' }], 240, { fill: 'forwards' });
        setTimeout(() => box.remove(), 250);
      }
      const r = orig(...a);
      if (depois) depois(box, lang);
      return r;
    });
  }
  /* idioma trocado durante o terço ou a Coroa: a tela de trás acompanha */
  let langAoAbrir = null;
  envolver('abrirRezar', (orig, a) => { langAoAbrir = LANG; return orig(...a); });
  aoSair('fecharRezar', 'abrirRezar', 'rezar', () => !!rez, () => {
    if (langAoAbrir == null || langAoAbrir === LANG || (vistaAtual !== 'rosario' && vistaAtual !== 'devocoes')) return;
    const y = scrollY; VIEWS[vistaAtual](); scrollTo(0, y);
    const b = document.querySelector('#rzIni'); if (b && vistaAtual === 'rosario') b.focus({ preventScroll: true });
  });
  aoSair('fecharViaSacra', 'abrirViaSacra', 'vsBox', () => !!VS);
  aoSair('fecharLadainha', 'abrirLadainha', 'ladBox', () => !!LAD);

  /* o texto acompanha o dedo no deslize para voltar (o gesto em si continua sendo do app) */
  let dedo = null;
  const podeVoltar = id => id === 'rzZona' ? !!rez && !rez.oferta && rez.i > 0 : id === 'vsZona' ? !!VS && !VS.oferta && VS.i > 0 : !!LAD && !LAD.oferta && LAD.i > 0;
  function largar() {
    const p = dedo; dedo = null;
    if (!p || !p.dx) return;
    p.els.forEach(el => { const de = el.style.translate; el.style.translate = ''; mover(el, [{ translate: de }, { translate: '0px' }], 220); });
  }
  document.addEventListener('pointerdown', e => {
    largar();
    if (e.pointerType === 'mouse' || !e.isPrimary || reduz()) return;
    const z = e.target.closest && e.target.closest('#rzZona,#vsZona,#ladZona');
    if (z && podeVoltar(z.id)) dedo = { x: e.clientX, y: e.clientY, dx: 0, id: e.pointerId, els: [...z.children] };
  }, true);
  document.addEventListener('pointermove', e => {
    if (!dedo || e.pointerId !== dedo.id) return;
    const dx = e.clientX - dedo.x, dy = e.clientY - dedo.y;
    if (!dedo.dx && !(dx > 10 && dx > Math.abs(dy) * 1.3)) return;
    dedo.dx = Math.max(.01, Math.min(70, dx * .35));
    dedo.els.forEach(el => { el.style.translate = dedo.dx + 'px'; });
  }, true);
  document.addEventListener('pointerup', largar, true);
  document.addEventListener('pointercancel', largar, true);

  /* ---------- visor: a gravura sai do seu lugar e volta para ele ---------- */
  const imagemDe = a => a && (a.matches('img') ? a : a.querySelector('img') || (a.parentElement && a.parentElement.querySelector('img')));
  /* onde o desenho está de fato dentro da caixa da miniatura (object-fit/position) e que parte dela se vê */
  function lugar(img) {
    if (!img || !img.isConnected || !img.naturalWidth) return null;
    const r = img.getBoundingClientRect();
    if (!r.width || !r.height || r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) return null;
    const cs = getComputedStyle(img), nw = img.naturalWidth, nh = img.naturalHeight;
    let w = r.width, h = r.height;
    if (cs.objectFit === 'cover' || cs.objectFit === 'contain') {
      const s = (cs.objectFit === 'cover' ? Math.max : Math.min)(r.width / nw, r.height / nh);
      w = nw * s; h = nh * s;
    }
    const [px, py] = cs.objectPosition.split(' ').map(v => v.endsWith('%') ? parseFloat(v) / 100 : .5);
    return { x: r.left + (r.width - w) * px, y: r.top + (r.height - h) * py, w, h, r };
  }
  /* transformação (e recorte) que põe a gravura do visor, em repouso, sobre a miniatura */
  function sobre(o, alvo) {
    const s = o.w / alvo.width;
    const t = Math.max(0, o.r.top - o.y) / s, l = Math.max(0, o.r.left - o.x) / s;
    const b = Math.max(0, o.y + o.h - o.r.bottom) / s, d = Math.max(0, o.x + o.w - o.r.right) / s;
    return { transform: `translate(${o.x + o.w / 2 - alvo.left - alvo.width / 2}px,${o.y + o.h / 2 - alvo.top - alvo.height / 2}px) scale(${s})`, clipPath: `inset(${t}px ${d}px ${b}px ${l}px)` };
  }
  /* a miniatura some enquanto a gravura está no ar, para não haver duas */
  function esconder(img, ms) {
    if (!img) return;
    img.style.visibility = 'hidden';
    setTimeout(() => { img.style.visibility = ''; }, ms);
  }
  function fundo(el, saindo, ms) {
    const op = { duration: ms, easing: 'ease', fill: saindo ? 'forwards' : 'none' };
    [el, el.querySelector('.vs-palco')].forEach(x => {
      const cor = getComputedStyle(x).backgroundColor, q = [{ backgroundColor: 'transparent' }, { backgroundColor: cor }];
      x.animate(saindo ? q.reverse() : q, op);
    });
    el.querySelectorAll('.vs-bar,.vs-pe').forEach(x => x.animate(saindo ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 1 }], op));
  }
  envolver('abrirVisor', (orig, a) => {
    const havia = !!vis;
    const mini = a[0] && imagemDe(a[0].abridor), de = !havia && !reduz() ? lugar(mini) : null;
    const r = orig(...a);
    if (havia || !vis || !de) return r;
    const el = vis.el, img = el.querySelector('.vs-img');
    el.classList.add('tq-voo'); fundo(el, false, 300);
    img.style.opacity = '0';
    const voa = () => {
      img.style.opacity = '';
      if (!el.isConnected) return;
      const alvo = img.getBoundingClientRect();
      if (!alvo.width) return;
      const voo = img.animate([sobre(de, alvo), { transform: 'none', clipPath: 'inset(0px)' }], { duration: 340, easing: 'cubic-bezier(.25,.7,.2,1)' });
      esconder(mini, 320);
      el.addEventListener('pointerdown', () => voo.cancel(), { once: true });
    };
    (img.decode ? img.decode() : Promise.resolve()).then(voa, () => { img.style.opacity = ''; });
    return r;
  });
  envolver('fecharVisor', (orig, a) => {
    const v = vis;
    if (!v || reduz()) return orig(...a);
    const y = window.scrollY, r = orig(...a);
    /* o visor de verdade já saiu (foco e toque liberados); fica só uma cópia inerte que volta ao lugar */
    const g = v.el.cloneNode(true);
    g.classList.remove('entrando'); g.classList.add('tq-voo', 'tq-fantasma'); g.inert = true;
    ['role', 'aria-modal', 'aria-label'].forEach(n => g.removeAttribute(n)); g.setAttribute('aria-hidden', 'true');
    g.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
    document.querySelectorAll('.tq-fantasma').forEach(x => x.remove());
    document.body.appendChild(g);
    const img = g.querySelector('.vs-img'), agora = img.style.transform || 'none';
    img.style.transition = 'none'; img.style.transform = ''; img.style.opacity = '';
    const alvo = img.getBoundingClientRect(), para = window.scrollY === y ? lugar(imagemDe(v.abridor)) : null;
    img.style.transform = agora;
    fundo(g, true, 260);
    if (para && alvo.width) {
      esconder(imagemDe(v.abridor), 230);
      img.animate([{ transform: agora, clipPath: 'inset(0px)' }, sobre(para, alvo)], { duration: 280, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
      img.animate([{ opacity: 1 }, { opacity: 1, offset: .75 }, { opacity: 0 }], { duration: 280, fill: 'forwards' });
    } else img.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' });
    setTimeout(() => g.remove(), 290);
    return r;
  });
  if (rez) pintarRezar();   /* aberto pelo endereço #rosario/rezar, antes deste arquivo carregar */
})();
