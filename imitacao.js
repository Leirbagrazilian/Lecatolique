/* A imitação de Cristo para ler no app: data/imitacao/ (gerado por tools/imitacao/montar.js, no precache).
   Rotas: #formacao/imitacao (sumário) e #formacao/imitacao/<livro>-<capítulo>; quem desenha é renderFormacao.
   O lugar de quem lê continua o mesmo (stp:imitacao, imiMarcar no index.html): aqui nada conta nem cobra. */
const Imitacao = (() => {
  const ROM = ['I', 'II', 'III', 'IV'], VOZ = { cristo: 'Cristo', alma: 'A alma' };
  let dados = null, promessa = null, erro = false, ligado = false;
  const json = u => fetch(u).then(r => { if (!r.ok) throw new Error(u + ': ' + r.status); return r.json(); });
  function carregar() {
    if (dados) return Promise.resolve(dados);
    return promessa || (promessa = Promise.all([json('data/imitacao/indice.json'), ...ROM.map((_, i) => json('data/imitacao/' + (i + 1) + '.json'))])
      .then(([indice, ...livros]) => { erro = false; return (dados = { indice, livros }); })
      .catch(e => { promessa = null; erro = true; throw e; }));
  }
  const rota = (l, c) => '#formacao/imitacao/' + l + '-' + c;
  const ler = arg => { const m = /^([1-4])-([1-9]\d?)$/.exec(arg || ''); return m && +m[2] <= IMITACAO[+m[1] - 1] ? { livro: +m[1], cap: +m[2] } : null; };
  const doHoje = () => imitacaoDoDia(HOJE());
  const onde = (l, c) => 'Livro ' + ROM[l - 1] + ', capítulo ' + c;
  const titulo = (l, c) => dados.indice.livros[l - 1].caps[c - 1] || onde(l, c);
  const capitulo = (l, c) => dados && dados.livros[l - 1].caps[c] || null;
  const volta = '<div><button type="button" class="linkbtn imi-volta" data-act="imivolta">‹ Voltar</button></div>';
  const fonte = (falta) => `<p class="small muted">Tomás de Kempis. ${esc(dados.indice.fonte)}.${falta ? ' O sinal […] marca uma linha que falta na edição.' : ''}</p>`;

  function sumarioHTML() {
    const h = doHoje();
    return `<div class="stack-lg imi" data-imi="">
      <div class="stack">${volta}<span class="rubrica">Tomás de Kempis</span><h2 id="imiTit" role="heading" aria-level="1" tabindex="-1">Imitação de Cristo</h2></div>
      <div>${dados.indice.livros.map(b => `<details class="det"${(abertos ? abertos[b.l - 1] : b.l === h.livro) ? ' open' : ''}><summary><span>Livro ${ROM[b.l - 1]}</span></summary><div class="det-corpo"><p class="muted">${esc(b.t)}.</p>
        <div class="novlista">${b.caps.map((_, i) => { const c = i + 1, hoje = b.l === h.livro && c === h.cap;
          return `<a href="${rota(b.l, c)}"><span><span class="imi-n">${c}.</span> ${esc(titulo(b.l, c))}${hoje ? ' <span class="small muted">(o capítulo do Hoje)</span>' : ''}</span><span aria-hidden="true">›</span></a>`; }).join('')}</div></div></details>`).join('')}</div>
      ${fonte()}</div>`;
  }

  /* anterior e próximo atravessam os livros; não empilham, para o Voltar sair da leitura */
  function vizinho(l, c, d) {
    c += d;
    if (c < 1) { l--; c = IMITACAO[l - 1]; } else if (c > IMITACAO[l - 1]) { l++; c = 1; }
    if (l < 1 || l > 4) return '';
    return `<a href="${rota(l, c)}" data-act="imiir"><span><span class="small muted">${d < 0 ? 'Anterior' : 'Próximo'} · ${onde(l, c)}</span><br><b>${esc(titulo(l, c))}</b></span><span aria-hidden="true">${d < 0 ? '‹' : '›'}</span></a>`;
  }

  /* só no capítulo do dia: o mesmo item do roteiro do Hoje, marcado com a mesma função */
  function fimHTML(l, c) {
    const h = doHoje(), r = imiLer(), dia = iso(HOJE());
    if (h.livro !== l || h.cap !== c) return '';
    return store.obj('roteiro:' + dia).leitura && r && r.d === dia
      ? '<p class="muted" id="imiFeito" role="status" tabindex="-1">Leitura de hoje marcada. <a class="alvo" href="#hoje">Ir ao Hoje</a></p>'
      : '<div><button type="button" class="btn primario" data-act="imifim">Terminei</button></div>';
  }

  function capituloHTML(l, c) {
    const d = capitulo(l, c);
    let voz = '';
    const corpo = d ? d.ps.map((p, i) => {
      const rubrica = p.v && p.v !== voz ? `<span class="rub imi-voz">${VOZ[p.v]}</span>` : '';
      if (p.v) voz = p.v;   /* parágrafo sem marca continua quem falava */
      if (!p.v && /^Oração/.test(p.p) && p.p.length < 120) { voz = ''; return `<h3 class="par-h" role="heading" aria-level="2">${esc(p.p)}</h3>`; }   /* título de oração dentro do capítulo */
      return rubrica + `<p class="${i ? '' : ('grande' + capClasse(p.p))}">${esc(p.p)}</p>`;
    }).join('') : '<p class="muted">Este capítulo ainda não está no app.</p>';
    return `<article class="stack-lg imi" data-imi="${l}-${c}" aria-labelledby="imiTit">
      <div class="stack">${volta}<span class="rubrica">Imitação de Cristo · ${onde(l, c)}</span><h2 id="imiTit" role="heading" aria-level="1" tabindex="-1">${esc(titulo(l, c))}</h2></div>
      <div class="stack imi-texto">${corpo}</div>
      ${fimHTML(l, c)}
      <nav class="novlista" aria-label="Outros capítulos">${vizinho(l, c, -1)}${vizinho(l, c, 1)}</nav>
      <div><a class="btn" href="#formacao/imitacao">Sumário</a></div>
      ${fonte(d && d.ps.some(x => x.p.includes('[…]')))}</article>`;
  }

  function ligar(el) {
    if (ligado) return;
    ligado = true;
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-act^="imi"]'); if (!b) return;
      const act = b.dataset.act;
      if (act === 'imivolta') { if (history.length > 1) history.back(); else location.hash = '#formacao'; }
      else if (act === 'imiir') { e.preventDefault(); location.replace(b.getAttribute('href')); }
      else if (act === 'imiretry') { erro = false; renderFormacao(); }
      else if (act === 'imifim') {
        const dia = iso(HOJE()), m = store.obj('roteiro:' + dia); m.leitura = true; store.set('roteiro:' + dia, m);
        const r = imiMarcar(imiLer(), true, dia); if (r) store.set('imitacao', r);
        renderFormacao();
        const f = document.getElementById('imiFeito'); if (f) f.focus({ preventScroll: true });
      }
    });
  }

  function render(el, arg) {
    ligar(el);
    const p = ler(arg), chave = p ? p.livro + '-' + p.cap : '', antes = el.querySelector('.imi[data-imi]');
    if (!dados) {
      el.innerHTML = `<div class="stack-lg">${volta}${erro ? '<p class="muted" role="status">Não foi possível carregar o texto agora. Abra o app uma vez com internet.</p><div><button type="button" class="btn" data-act="imiretry">Tentar de novo</button></div>' : esqueletoHTML(6)}</div>`;
      if (!erro) { const redesenha = () => { if (vistaAtual === 'formacao' && novArg[0] === 'imitacao') renderFormacao(); }; carregar().then(redesenha, redesenha); }
      return;
    }
    el.innerHTML = p ? capituloHTML(p.livro, p.cap) : sumarioHTML();
    /* outro capítulo começa do alto; redesenhar o mesmo não mexe no lugar */
    if (!antes || antes.dataset.imi !== chave) {
      const y = !p && reporSum ? ySum : 0;
      reporSum = false;
      requestAnimationFrame(() => { window.scrollTo(0, y); const h = el.querySelector('#imiTit'); if (h) h.focus({ preventScroll: true }); });
    }
  }

  /* Voltar do capítulo ou do sumário devolve a lista de Formação ao ponto em que estava (o mesmo endereço-base: rota() não mexe) */
  let yLista = 0, repor = false, ySum = 0, reporSum = false, abertos = null;
  if (typeof window !== 'undefined') window.addEventListener('hashchange', e => {
    const h = u => String(u).split('#')[1] || '', de = h(e.oldURL), para = h(e.newURL), imi = x => x.startsWith('formacao/imitacao');
    if (imi(para) && !imi(de)) yLista = de === 'formacao' || de.startsWith('formacao/') ? window.scrollY : 0;
    repor = imi(de) && para === 'formacao' && yLista > 0;
    if (de === 'formacao/imitacao') { ySum = window.scrollY; abertos = [...document.querySelectorAll('#v-formacao .imi details')].map(d => d.open); }
    reporSum = para === 'formacao/imitacao' && imi(de) && ySum > 0;
    if (!imi(de) && imi(para)) { ySum = 0; abertos = null; }
  });
  function voltando() {
    if (!repor) return;
    repor = false;
    const y = yLista;
    requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo(0, y)));
  }

  /* para a Busca: só os capítulos que há */
  const todos = () => !dados ? [] : dados.livros.flatMap((b, i) => Object.keys(b.caps).map(c => ({ hash: rota(i + 1, +c), t: b.caps[c].t, onde: onde(i + 1, +c), texto: b.caps[c].ps.map(p => p.p).join(' ') })));
  return { carregar, rota, ler, render, voltando, todos };
})();
