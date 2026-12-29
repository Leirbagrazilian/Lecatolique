/* Acessibilidade e navegação fácil: voltar ao topo, índice das páginas longas, "Leitura e acessibilidade" nas Preferências
   e "menos movimento" (html[data-calmo="1"], posto antes da primeira pintura pelo script do <head>).
   Chaves do store: calmo, contraste, entrelinha (booleanos) e topoBotao ('d' | 'e' | 'nao'). Expõe só ACESSO. */
const ACESSO = (() => {
  const raiz = document.documentElement;

  /* ---- Menos movimento ----
     Quem pergunta por matchMedia (rota(), o Índice da Missa, o Rezar) recebe a resposta do app; assim nenhuma tela precisa
     conhecer a preferência. O CSS cuida das animações e transições. */
  const calmo = () => raiz.dataset.calmo === '1';
  const midia = window.matchMedia.bind(window);
  window.matchMedia = q => {
    const m = /prefers-reduced-motion\s*:\s*(reduce|no-preference)/.exec(q);
    if (!m || !calmo()) return midia(q);
    const nada = () => {};
    return { matches: m[1] === 'reduce', media: q, onchange: null, addEventListener: nada, removeEventListener: nada, addListener: nada, removeListener: nada, dispatchEvent: () => false };
  };
  if (document.startViewTransition) {
    const transicao = document.startViewTransition.bind(document);
    document.startViewTransition = fn => {
      if (!calmo()) return transicao(fn);
      let feito; try { fn(); feito = Promise.resolve(); } catch (e) { feito = Promise.reject(e); }
      return { ready: feito, finished: feito, updateCallbackDone: feito, skipTransition() {} };
    };
  }
  const rolar = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

  const ehBool = v => typeof v === 'boolean';
  const contrasteAtual = () => store.get('contraste', midia('(prefers-contrast: more)').matches, ehBool);
  const lado = () => store.get('topoBotao', 'd', v => ['d', 'e', 'nao'].includes(v));
  function marcar(nome, sim) { if (sim) raiz.setAttribute('data-' + nome, '1'); else raiz.removeAttribute('data-' + nome); }
  function aplicar() {
    marcar('calmo', store.get('calmo', false, ehBool));
    marcar('contraste', contrasteAtual());
    marcar('entre', store.get('entrelinha', false, ehBool));
  }

  /* ---- Voltar ao topo ---- */
  const vista = () => document.querySelector('.view:not([hidden])');
  const coberto = () => !!document.querySelector('.rezar, .viasacra, .visor, dialog[open]');
  function tituloDaVista() {
    const s = vista(); if (!s) return null;
    const t = s.querySelector('h1, h2'); if (t) t.setAttribute('tabindex', '-1');
    return t;
  }
  let indoAoTopo = false, fimDaIda = 0;
  function topo() {
    indoAoTopo = window.scrollY > 4;
    esconder();
    const t = tituloDaVista(); if (t) t.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: rolar() });
    clearTimeout(fimDaIda); fimDaIda = setTimeout(() => { indoAoTopo = false; }, 1500);
  }

  const SVG = d => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
  const I_TOPO = SVG('M5 4.5h14M12 20V9M6.5 14.5L12 9l5.5 5.5');
  const I_INDICE = SVG('M4 6h2M9 6h11M4 12h2M9 12h11M4 18h2M9 18h11');

  const caixa = document.createElement('div');
  caixa.className = 'ac-flutua';
  caixa.innerHTML = `<button type="button" class="ac-topo" aria-label="Voltar ao topo" title="Voltar ao topo">${I_TOPO}</button>`;
  const bTopo = caixa.firstChild;
  const folha = document.createElement('dialog');
  folha.className = 'sheet'; folha.id = 'acIndice'; folha.setAttribute('aria-labelledby', 'acIndiceTit');

  /* As partes de uma página: as folhas e seções com título. A Missa fica de fora: já tem o Índice dela. */
  function partes() {
    const s = vista(); if (!s || s.id === 'v-missa') return [];
    const rotulos = {};
    s.querySelectorAll('#orSaltos [data-ir]').forEach(b => { rotulos['or-' + b.dataset.ir] = b.textContent.trim(); });
    const achadas = [];
    s.querySelectorAll('.folio, .secao').forEach(el => {
      if (!el.getClientRects().length || achadas.some(p => p.el.contains(el))) return;
      const h = el.querySelector(':scope > .rubrica, :scope > h2, :scope > h3, :scope > * > .rubrica, :scope > * > h2');
      const nome = rotulos[el.id] || (h && h.textContent.trim().replace(/\s+/g, ' '));
      if (nome) achadas.push({ el, nome });
    });
    return achadas;
  }
  function irParte(el) {
    el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true });
    el.scrollIntoView({ behavior: rolar(), block: 'start' });
  }
  function abrirIndice() {
    const ps = partes(); if (!ps.length) return;
    folha.innerHTML = `<div class="sheet-head"><span class="titsec" id="acIndiceTit">Partes desta página</span><button type="button" class="linkbtn" data-fechar>Fechar</button></div>
      <ul>${ps.map((p, i) => `<li><a href="${esc(location.hash || '#hoje')}" data-i="${i}">${esc(p.nome)}</a></li>`).join('')}</ul>`;
    folha._partes = ps;
    esconder();
    folha.showModal();
  }
  folha.addEventListener('click', e => {
    const a = e.target.closest('a[data-i]');
    if (a) { e.preventDefault(); folha.close(); const p = folha._partes[+a.dataset.i]; if (p) irParte(p.el); return; }
    if (e.clientY && e.clientY < folha.getBoundingClientRect().top || e.target.closest('[data-fechar]')) folha.close();
  });

  /* Flutuante: só fora da Missa, só em página longa, ao começar a subir */
  let ultimoY = 0, subiu = 0, desceu = 0, visivel = false, relogio = 0, mexeu = false, pedido = 0;
  function esconder() { visivel = false; caixa.classList.remove('on'); clearTimeout(relogio); }
  function posicionar() {
    const barra = document.querySelector('.bottombar');
    caixa.style.bottom = (barra.offsetHeight + 10) + 'px';
    /* em tela larga, na margem, fora da coluna de texto */
    const esq = lado() === 'e', w = document.querySelector('.wrap').getBoundingClientRect();
    caixa.classList.toggle('esq', esq);
    const sobra = esq ? w.left : raiz.clientWidth - w.right;
    const fora = sobra > caixa.offsetWidth + 8 ? Math.round(sobra - caixa.offsetWidth - 4) + 'px' : '';
    caixa.style.left = esq ? fora : ''; caixa.style.right = esq ? '' : fora;
  }
  const preso = () => caixa.contains(document.activeElement) || (midia('(hover:hover)').matches && caixa.matches(':hover'));
  function descansar() { clearTimeout(relogio); relogio = setTimeout(() => { if (preso()) descansar(); else esconder(); }, 2500); }
  function aoRolar() {
    pedido = 0;
    const y = Math.max(0, window.scrollY), d = y - ultimoY, tela = window.innerHeight; ultimoY = y;
    if (d < 0) { subiu -= d; desceu = 0; } else if (d > 0) { desceu += d; subiu = 0; }
    if (indoAoTopo) { if (y < 4) indoAoTopo = false; return; }
    const s = vista();
    if (!mexeu || coberto() || !s || s.id === 'v-missa') return esconder();
    if (lado() === 'nao' || raiz.scrollHeight < tela * 4 || y < tela * 1.8) return esconder();
    const noFim = y + tela >= raiz.scrollHeight - 8;
    if (subiu > 24 || noFim) { posicionar(); visivel = true; caixa.classList.add('on'); descansar(); }
    else if (desceu > 10) esconder();
  }
  addEventListener('scroll', () => { if (!pedido) pedido = requestAnimationFrame(aoRolar); }, { passive: true });
  ['touchstart', 'wheel', 'keydown', 'pointerdown'].forEach(t => addEventListener(t, () => { mexeu = true; indoAoTopo = false; }, { passive: true }));
  addEventListener('resize', () => { if (visivel) posicionar(); }, { passive: true });
  const trocouTela = f => ['hashchange', 'arrasto'].forEach(t => addEventListener(t, f));   /* 'arrasto': a seção mudou pelo dedo (arrasto.js) */
  trocouTela(() => { mexeu = false; subiu = desceu = 0; esconder(); aplicar(); });
  bTopo.addEventListener('click', topo);

  /* A linha fina da Missa (nome do dia, fixa no alto) é o outro caminho para o começo: vira botão, com nome */
  function linhaFina() {
    const f = document.getElementById('mSlim'); if (!f || f.hasAttribute('role')) return;
    f.removeAttribute('aria-hidden'); f.setAttribute('role', 'button'); f.tabIndex = 0;
    f.setAttribute('aria-label', 'Voltar ao topo: ' + f.textContent.trim());
    f.insertAdjacentHTML('beforeend', I_TOPO);
    f.addEventListener('click', topo);
    f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); topo(); } });
  }

  /* Deitado (altura curta), ao descer saem as abas e a linha fina; ao subir, voltam */
  const baixo = midia('(max-height:500px)');
  let yBaixo = 0;
  addEventListener('scroll', () => {
    const y = window.scrollY, d = y - yBaixo; if (Math.abs(d) < 8) return; yBaixo = y;
    raiz.classList.toggle('ac-descendo', baixo.matches && d > 0 && y > 120 && y + window.innerHeight < raiz.scrollHeight - 8);
  }, { passive: true });
  trocouTela(() => raiz.classList.remove('ac-descendo'));

  /* Na Missa, a ação mora na barra do polegar, ao lado de Índice e Opções: não cobre o texto */
  function naBarraDaMissa() {
    linhaFina();
    const barra = document.querySelector('#mThumb .thumb-in'); if (!barra) return;
    const l = lado(); let b = barra.querySelector('.ac-mtopo');
    if (l === 'nao') { if (b) b.remove(); return; }
    if (b && b.dataset.lado === l) return;
    if (!b) {
      b = document.createElement('button');
      b.type = 'button'; b.className = 'btn ac-mtopo'; b.setAttribute('aria-label', 'Voltar ao topo'); b.title = 'Voltar ao topo'; b.innerHTML = I_TOPO;
      b.addEventListener('click', topo);
    }
    b.dataset.lado = l;
    if (l === 'e') barra.prepend(b); else barra.append(b);
  }

  /* Tocar na aba em que já se está ou na faixa do alto sobe ao começo */
  document.addEventListener('click', e => {
    const alvo = e.target.closest ? e.target : null; if (!alvo) return;
    const a = alvo.closest('.bottombar a, #maisSheet a, .brand');
    if (a) {
      if (a.getAttribute('href') === (location.hash || '#hoje')) { e.preventDefault(); const f = document.getElementById('maisSheet'); if (f.open) f.close(); topo(); }
      return;
    }
    if (alvo.closest('.top') && !alvo.closest('a, button')) topo();
  });

  /* Pular para o conteúdo (teclado e leitor de tela) */
  const pular = document.createElement('button');
  pular.type = 'button'; pular.className = 'ac-pular'; pular.textContent = 'Pular para o conteúdo';
  pular.addEventListener('click', () => { const t = tituloDaVista(); if (t) t.focus(); });

  /* ---- Preferências: "Leitura e acessibilidade" ---- */
  let devolver = '';   /* o seletor de Tema redesenha a tela inteira: o foco volta ao botão tocado */
  const caixinha = (id, sim, titulo, nota) => `<label for="${id}"><input type="checkbox" id="${id}"${sim ? ' checked' : ''}><span class="t">${titulo}<span class="sub">${nota}</span></span></label>`;
  function secaoHTML() {
    const l = lado(), jaPede = midia('(prefers-reduced-motion: reduce)').matches;
    return `<div class="folio stack ac-leitura" id="acLeitura"><span class="rubrica">Leitura e acessibilidade</span>
      <figure class="ac-amostra"><figcaption class="small muted">Amostra</figcaption></figure>
      <div class="ac-grupo" id="acLetra"><h3>Tamanho da letra</h3></div>
      <div class="ac-grupo" id="acTema"><h3>Tema</h3></div>
      <div class="ac-grupo"><h3>Conforto</h3><div class="check">
        ${caixinha('acContraste', contrasteAtual(), 'Contraste reforçado', 'Letras mais fortes, filetes e contornos mais nítidos.')}
        ${caixinha('acEntre', store.get('entrelinha', false, ehBool), 'Mais espaço entre as linhas', 'Ajuda a não perder a linha nas leituras longas.')}
        ${caixinha('acCalmo', store.get('calmo', false, ehBool), 'Menos movimento', jaPede ? 'O seu aparelho já pede menos movimento, e o app atende.' : 'Sem animações nem passagens entre telas, mesmo que o telefone não peça.')}</div></div>
      <div class="ac-grupo"><h3 id="acTopoRot">Botão de voltar ao topo</h3>
        <div class="seg" role="group" aria-labelledby="acTopoRot" id="acTopo">${[['e', 'Esquerda'], ['d', 'Direita'], ['nao', 'Desligado']].map(([v, r]) => `<button type="button" data-v="${v}" aria-pressed="${l === v}">${r}</button>`).join('')}</div>
        <p class="small muted">Nas páginas longas, aparece quando se começa a subir; na Missa, fica na barra de baixo da leitura. Tocar de novo na aba também leva ao começo.</p></div></div>`;
  }
  function arrumarPreferencias() {
    const pref = document.getElementById('v-preferencias');
    const tema = pref.querySelector('#prefTema'); if (!tema) return;
    let sec = pref.querySelector('#acLeitura');
    if (!sec) {
      const antiga = tema.closest('.folio'), pai = antiga.parentElement;
      pai.firstElementChild.insertAdjacentHTML('afterend', secaoHTML());
      sec = pref.querySelector('#acLeitura');
      sec.querySelector('#acTema').appendChild(tema);
      antiga.remove();
      sec.addEventListener('change', e => {
        const { id, checked } = e.target;
        if (id === 'acContraste') store.set('contraste', checked); else if (id === 'acEntre') store.set('entrelinha', checked); else if (id === 'acCalmo') store.set('calmo', checked);
        aplicar();
      });
      sec.querySelector('#acTopo').addEventListener('click', e => {
        const b = e.target.closest('button[data-v]'); if (!b) return;
        store.set('topoBotao', b.dataset.v); esconder();
        sec.querySelectorAll('#acTopo button').forEach(x => x.setAttribute('aria-pressed', x === b));
      });
      if (devolver) { const b = tema.querySelector(`[data-tema="${devolver}"]`); devolver = ''; if (b) b.focus({ preventScroll: true }); }
    }
    /* o tamanho da letra é do cartao.js, que o desenha um quadro depois: o controle vem para cá */
    const letra = pref.querySelector('#prefLetra');
    if (letra && !sec.contains(letra)) {
      const folio = letra.closest('.folio'), amostra = folio.querySelector('.letra-amostra'), nota = folio.querySelector('p.muted:not(.letra-nome):not(.letra-amostra)');
      sec.querySelector('.ac-amostra').prepend(amostra);
      sec.querySelector('#acLetra').append(letra);
      if (nota) { nota.classList.add('small'); sec.querySelector('#acLetra').append(nota); }
      folio.remove();
    }
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#prefTema [data-tema]'); if (b) devolver = b.dataset.tema; }, true);

  /* "Índice desta página" no começo das páginas longas (Orações já tem os atalhos) */
  const COM_BOTAO = ['v-preferencias', 'v-devocoes', 'v-jejum', 'v-formacao'];
  function botaoNoComeco() {
    const s = vista(); if (!s || !COM_BOTAO.includes(s.id)) return;
    const pai = s.querySelector(':scope > .stack-lg'); if (!pai || pai.querySelector(':scope > .ac-comeco')) return;
    if (partes().length < 3) return;
    pai.firstElementChild.insertAdjacentHTML('afterend', `<div class="ac-comeco"><button type="button" class="linkbtn" aria-haspopup="dialog">${I_INDICE}Índice desta página</button></div>`);
    pai.querySelector(':scope > .ac-comeco button').addEventListener('click', abrirIndice);
  }

  aplicar();
  document.body.prepend(pular);
  document.querySelector('.wrap').after(caixa);
  document.body.appendChild(folha);
  const mais = document.querySelector('#maisSheet a[href="#preferencias"] span');
  if (mais) mais.textContent = 'letra, tema e acessibilidade';
  new MutationObserver(arrumarPreferencias).observe(document.getElementById('v-preferencias'), { childList: true, subtree: true });
  new MutationObserver(naBarraDaMissa).observe(document.getElementById('v-missa'), { childList: true });
  let agenda = 0;
  new MutationObserver(() => { cancelAnimationFrame(agenda); agenda = requestAnimationFrame(botaoNoComeco); }).observe(document.querySelector('main'), { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  /* mudar o lado nas Preferências vale para a Missa já desenhada */
  trocouTela(naBarraDaMissa);
  arrumarPreferencias(); botaoNoComeco(); naBarraDaMissa();

  return { topo, calmo };
})();
