/* Leitor de tela (VoiceOver e TalkBack): acertos que valem para todas as telas, postos antes da pintura por um
   MutationObserver, sem mexer nos modelos. Nada muda no que se vê. Não expõe nada. */
(() => {
  /* ℣ ℟ ✠ S. M.: o sinal continua na tela; o leitor de tela ouve a palavra */
  const MARCAS = { '℣.': 'Versículo.', '℟.': 'Resposta.', '℟. br.': 'Resposta breve.', '✠': '(sinal da cruz)', 'S.': 'Sacerdote.', 'M.': 'Ministro.' };
  const cada = (raiz, sel, f) => { if (raiz.matches(sel)) f(raiz); raiz.querySelectorAll(sel).forEach(f); };

  /* A Missa tem centenas de marcas: vestem-se aos poucos, com o aparelho folgado, para não pesar na abertura */
  const fila = []; let marcado = 0;
  const depois = f => window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 200);
  function marca(e) {
    const sinal = e.childElementCount ? '' : e.textContent.trim();
    if (!Object.prototype.hasOwnProperty.call(MARCAS, sinal) || e.closest('[aria-hidden="true"]')) return;
    const g = document.createElement('span'), dito = document.createElement('span');
    g.setAttribute('aria-hidden', 'true'); g.textContent = e.textContent;
    dito.className = 'sr'; dito.lang = 'pt-BR'; dito.textContent = ' ' + MARCAS[sinal] + ' ';
    e.replaceChildren(g, dito);
  }
  function marcas() {
    for (let i = 0; i < 40 && fila.length; i++) { const e = fila.shift(); if (e.isConnected) marca(e); }
    obs.takeRecords();   /* só o que nós mesmos pusemos */
    marcado = fila.length ? depois(marcas) : 0;
  }

  function vestir(no) {
    cada(no, '.la, .mla, .canto-txt', e => { if (!e.hasAttribute('lang')) e.setAttribute('lang', 'la'); });
    cada(no, '.vr', e => fila.push(e));
    if (fila.length && !marcado) marcado = depois(marcas);
    /* na galeria o botão já traz o título por escrito: a imagem não o repete */
    cada(no, '.galeria img', i => { if (i.alt) i.alt = ''; });
    /* o rótulo vermelho que abre uma seção é o título dela: assim se pula de parte em parte */
    cada(no, 'span.rubrica', e => {
      const p = e.parentElement, prox = e.nextElementSibling;
      if (!p || e.hasAttribute('role') || e.classList.contains('cat-n') || !e.closest('main')) return;
      if (p.querySelector(':scope > h1') || (prox && /^H[1-6]$/.test(prox.tagName)) || p.matches('header')) return;   /* chapéu de um título */
      e.setAttribute('role', 'heading'); e.setAttribute('aria-level', '2');
    });
  }

  /* Quando a tela se redesenha, o botão usado some e o foco cairia no começo da página: volta ao botão equivalente */
  const ALVOS = 'button, a[href], summary, input[type="checkbox"], input[type="radio"]';
  let ultimo = null;
  function retrato(el) {
    const vista = el.closest('.view'); if (!vista) return null;
    const dados = Object.entries(el.dataset), pai = el.parentElement.closest('[id]');
    return { el, vista, id: el.id, tag: el.tagName, pai: pai && pai !== vista ? pai.id : '', dados, texto: el.textContent.trim() };
  }
  function igual(u) {
    if (u.id) { const e = document.getElementById(u.id); if (e) return e; }
    const raiz = (u.pai && document.getElementById(u.pai)) || u.vista;
    const lista = [...raiz.querySelectorAll(u.tag)];
    return lista.find(e => u.dados.length && u.dados.every(([k, v]) => e.dataset[k] === v))
      || lista.find(e => u.texto && e.textContent.trim() === u.texto);
  }
  function devolver() {
    const u = ultimo;
    if (!u || u.el.isConnected || u.vista.hidden || document.activeElement !== document.body) return;
    if (document.querySelector('dialog[open], .rezar, .viasacra, .visor')) return;
    ultimo = null;
    let e = igual(u);
    if (!e || e.disabled) { e = u.vista.querySelector('h1, h2'); if (e) e.setAttribute('tabindex', '-1'); }
    if (e) e.focus({ preventScroll: true });
  }
  document.addEventListener('focusin', ev => { ultimo = ev.target.matches(ALVOS) ? retrato(ev.target) : null; });

  /* Calendário e Rosário: a seta ou o dia troca a tela inteira sem sair dela; diz-se o título novo.
     A Missa fica de fora: ela já anuncia o dia (anunciarDia). */
  const voz = document.createElement('p');
  voz.className = 'sr'; voz.id = 'leitorVoz'; voz.setAttribute('role', 'status');
  document.body.appendChild(voz);
  const titulo = v => { const h = v && v.querySelector('h1'); return h ? h.textContent.trim() : ''; };
  document.addEventListener('click', ev => {
    const v = ev.target.closest && ev.target.closest('#v-calendario, #v-rosario');
    if (!v) return;
    const antes = titulo(v); voz.textContent = '';
    setTimeout(() => { const depois = titulo(v); if (!v.hidden && depois !== antes) voz.textContent = depois; }, 250);
  }, true);

  const obs = new MutationObserver(ms => {
    ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 && n.isConnected) vestir(n); }));
    devolver();
  });
  obs.observe(document.body, { childList: true, subtree: true });
  vestir(document.body);
})();
