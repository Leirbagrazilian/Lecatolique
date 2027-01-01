/* Canto gregoriano (notação quadrada) — partituras de data/canto.json desenhadas pelo exsurge (vendor/exsurge.min.js, MIT).
   Carregado antes do script principal; só declarações. O desenhador (≈310 KB) só é baixado quando a primeira partitura aparece na tela.
   Uso por outras telas (ganchos mínimos):
     cantoDet(id)          → HTML de um bloco recolhível "Partitura" (usa detHTML) para a peça `id` de canto.json
     cantoPagina(el)       → desenha a página #oracoes/canto (todas as partituras) dentro de `el`
   Tudo o resto é automático: um MutationObserver acha os `.canto-box` que entram na página e um IntersectionObserver só
   desenha os que estão visíveis (um bloco recolhível fechado não tem caixa, então não é desenhado até abrir).
   Regras (ver CLAUDE.md, "Canto"): GABC copiado sem alterações da fonte e nunca escrito de memória; sem áudio. */
(function () {
  'use strict';
  const NS_JS = 'vendor/exsurge.min.js', NS_DADOS = 'data/canto.json';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---- Texto latino da partitura: tira cabeçalho, notas, marcas de GABC, números de estrofe e sinais de edição ---- */
  function cantoTexto(gabc) {
    const corpo = String(gabc).split('%%').slice(1).join('%%');
    return corpo
      .replace(/<i>[^<]*<\/i>/gi, '')              /* rubricas em itálico (Ps. 50, iij., Repetitur Ant.): não são texto cantado */
      .replace(/\([^)]*\)/g, '')                   /* notas */
      .replace(/<\/?[a-z][a-z0-9-]*>/gi, '')       /* <sc>, <sp>, <i>, <nlba>… */
      .replace(/\{([^}]*)\}/g, '$1')               /* {ia}: sílabas sob outra marca, o texto conta */
      .replace(/[*^_~`]/g, '')
      .replace(/\s*\n\s*/g, '\n')
      .split('\n').map(l => l.replace(/^\s*\d+\.\s*/, '').replace(/\s+/g, ' ').trim()).filter(Boolean)
      .join('\n');
  }
  /* Texto dividido em sílabas → palavras: o GABC separa as sílabas com ")" "(" e espaços; ao tirar as notas, as sílabas de uma
     palavra ficam coladas ("Sal" + "ve," → "Salve,"), e as palavras ficam separadas por espaço. */

  /* ---- Dados ---- */
  let DADOS = null, dadosPromessa = null;
  function cantoDados() {
    if (DADOS) return Promise.resolve(DADOS);
    if (!dadosPromessa) dadosPromessa = fetch(NS_DADOS).then(r => { if (!r.ok) throw new Error('canto: ' + r.status); return r.json(); })
      .then(d => (DADOS = d)).catch(e => { dadosPromessa = null; throw e; });
    return dadosPromessa;
  }

  /* ---- Desenhador (carregado sob demanda) ---- */
  let libPromessa = null;
  function carregarLib() {
    if (typeof exsurge !== 'undefined') return Promise.resolve();
    if (!libPromessa) libPromessa = new Promise((ok, erro) => {
      const s = document.createElement('script');
      s.src = NS_JS; s.async = true;
      s.onload = () => (typeof exsurge !== 'undefined' ? ok() : erro(new Error('exsurge ausente')));
      s.onerror = () => { libPromessa = null; s.remove(); erro(new Error('exsurge: falha ao carregar')); };
      document.head.appendChild(s);
    });
    return libPromessa;
  }
  const fontes = () => (document.fonts && document.fonts.load
    ? Promise.race([Promise.all([document.fonts.load("17px 'EB Garamond'"), document.fonts.load("italic 17px 'EB Garamond'"), document.fonts.load("600 40px 'Cormorant Garamond'")]).catch(() => {}), new Promise(r => setTimeout(r, 2500))])
    : Promise.resolve());

  /* ---- Estilo (injetado uma vez; só tokens do app, nenhuma cor solta) ---- */
  function estilo() {
    if (document.getElementById('canto-css')) return;
    const s = document.createElement('style'); s.id = 'canto-css';
    s.textContent = `
.canto-box{position:relative;min-height:56px;max-width:100%}
.canto-fig{display:block;width:100%;color:var(--text,inherit)}
.canto-fig{contain-intrinsic-height:auto 200px}   /* só a altura: lembrar a largura alargava a página ao girar o aparelho */
.canto-fig.longe{content-visibility:auto}   /* só longe da tela: o telefone não recalcula a partitura já desenhada; perto, o desenho é o de sempre */
.canto-fig svg use{fill:var(--text,currentColor)}
.canto-fig .DoClef use,.canto-fig .FaClef use{fill:var(--text-accent,#8B1E24)}
.canto-fig svg{display:block;margin-left:6px;width:calc(100% - 6px);height:auto;overflow:visible}   /* 6px = RECUO: a clave sai um pouco à esquerda do quadro */
.canto-fig svg text{font-family:'EB Garamond',Georgia,serif}
.canto-txt{white-space:pre-line;font-size:var(--t-base,17px);line-height:1.5;margin:0;color:var(--text,inherit)}
.canto-nota{font-size:var(--t-sm,14px);color:var(--text-muted,inherit);margin:var(--s2,8px) 0 0}
.canto-cred{font-size:var(--t-sm,14px);color:var(--text-muted,inherit);margin:var(--s3,12px) 0 0;line-height:1.45}
.canto-cred a{overflow-wrap:anywhere}
.canto-pagina .canto-lista{display:grid;grid-template-columns:minmax(0,1fr);align-items:start;gap:var(--s4,16px);margin:0;padding:0;list-style:none}
.canto-pag-t{display:flex;flex-direction:column;gap:2px;margin:0 0 var(--s3,12px)}
.canto-pag-t .canto-q{font-size:var(--t-sm,14px);color:var(--text-muted,inherit)}
@media (min-width:768px){.canto-pagina .canto-lista{grid-template-columns:repeat(2,minmax(0,1fr))}.canto-pagina .canto-lista>.larga{grid-column:1/-1}}
`;
    document.head.appendChild(s);
  }

  /* ---- Cores do tema atual (lidas dos tokens; o desenhador só aceita valores literais) ---- */
  function cores(el) {
    const cs = getComputedStyle(el), rs = getComputedStyle(document.documentElement);
    const v = (...nomes) => { for (const n of nomes) { const x = rs.getPropertyValue(n).trim(); if (x) return x; } return ''; };
    return { tinta: cs.color || '#000', rubrica: v('--text-accent', '--rubric') || '#8B1E24' };
  }

  /* ---- Desenho de uma partitura numa caixa ---- */
  /* tamanho-base do desenhador: a letra sai com 0,9 desse valor (18 px em telas largas, 16,5 px em 320; nunca abaixo de 13) */
const TAMANHO = w => (w < 360 ? 18.4 : 20), ESCALA_NOTAS = 1.2, MARGEM = 18, RECUO = 6;   /* MARGEM: folga à direita para o custos no fim da linha */
  /* Em telefone lento o desenho de uma página inteira travava a tela. Por isso: uma partitura de cada vez (fila), em etapas,
     só as que estão perto da tela, e a pauta aparece linha por linha. O desenho pronto fica guardado enquanto a largura e as cores não mudam. */
  const LARGURA_PAPEL = 560;
  const prontos = new Map();   /* peça|largura|cores → { svg, n } */
  const respiro = () => new Promise(r => { let feito = false; const ir = () => { if (!feito) { feito = true; r(); } };
    requestAnimationFrame(() => setTimeout(ir, 0)); setTimeout(ir, 100); });   /* deixa a tela pintar e responder ao toque */
  let fila = Promise.resolve(), imprimindo = false;   /* no papel, só o desenho feito de uma vez: o redesenho em etapas apagaria a pauta */
  /* uma folha por tamanho de letra: no tablet, a peça de largura inteira e as de meia largura têm letras diferentes; uma regra só
     para todas mostrava a letra maior numa pauta disposta para a menor, com as sílabas umas sobre as outras */
  function regrasNaPagina(regras, classe) {
    const id = 'canto-svg-css-' + classe;
    let folha = document.getElementById(id);
    if (!folha) { folha = document.createElement('style'); folha.id = id; document.head.appendChild(folha); }
    if (folha.textContent !== regras) folha.textContent = regras;
  }
  function desenhar(box) {
    if (!box._peca || box._naFila || imprimindo) return;
    box._naFila = true;
    fila = fila.then(() => { box._naFila = false; if (box._perto && box.isConnected) return tracar(box); }).catch(() => {});
  }
  /* `ja`: desenha de uma vez, sem esperar a tela (impressão); só com o desenhador já carregado */
  async function tracar(box, ja) {
    const peca = box._peca, fig = box.querySelector('.canto-fig'), naTela = Math.floor(fig.clientWidth);
    if (naTela < 120) return;   /* fechado ou ainda sem caixa */
    const largura = ja ? LARGURA_PAPEL : naTela;   /* o papel sai igual em qualquer aparelho */
    const cor = cores(fig), chave = largura + '|' + cor.tinta + '|' + cor.rubrica;
    if (imprimindo && !ja) return;
    if (box._chave === chave) { regrasNaPagina(box._regras, box._classe); return; }   /* outra partitura, de outra largura, pode ter trocado a folha */
    const velho = () => !box.isConnected;
    try {
      let feito = prontos.get(peca.id + '|' + chave);
      if (!feito) {
        if (!ja) { await carregarLib(); await fontes(); await respiro(); if (velho()) return; }
        const fs = TAMANHO(largura), ctxt = new exsurge.ChantContext();
        ctxt.textColor = cor.tinta;
        ctxt.setFont("'EB Garamond', Georgia, serif", fs);
        ctxt.setRubricColor(cor.rubrica);
        /* <sc>l</sc> (Alma Redemptoris): o desenhador encolhe a versalete; aqui ela fica do tamanho da letra, em maiúscula, como nas sílabas capitais de TE lucis */
        ctxt.fontStyleDictionary.sc = { 'font-variant': 'normal', 'text-transform': 'uppercase' };
        ctxt.neumeLineColor = cor.tinta;
        ctxt.dividerLineColor = cor.tinta;
        ctxt.staffLineColor = cor.rubrica;
        ctxt.negativeFillColor = 'transparent';
        ctxt.textStyles.dropCap.color = cor.rubrica;
        ctxt.textStyles.dropCap.size = Math.round(fs * 2.6);
        ctxt.noteIdPrefix = 'cn' + (box._id || 0) + '-';
        ctxt.glyphIdPrefix = 'cg' + (box._id || 0) + '-';
        ctxt.setGlyphScaling(ctxt.glyphScaling * ESCALA_NOTAS);
        ctxt.defIdPrefix = 'f' + Math.round(fs * 10) + '-';   /* o desenhador prende as regras a esta classe */
        const mapas = exsurge.Gabc.createMappingsFromSource(ctxt, peca.gabc);
        const score = new exsurge.ChantScore(ctxt, mapas, true);
        score.performLayout(ctxt);
        if (!ja) { await respiro(); if (velho()) return; }
        const pronta = new Promise(ok => score.layoutChantLines(ctxt, largura - MARGEM - RECUO, () => ok()));   /* dispõe já na chamada */
        if (!ja) { await pronta; await respiro(); if (velho()) return; }
        const svg = score.createSvg(ctxt);
        feito = { svg: typeof svg === 'string' ? svg : '', n: box._id || 0 };
        if (prontos.size > 40) prontos.clear();   /* girar e trocar de tema muitas vezes não enche a memória */
        prontos.set(peca.id + '|' + chave, feito);
        if (!ja) { await respiro(); if (velho()) return; }
      }
      const molde = document.createElement('template');
      /* guardado de outra caixa: os identificadores dos sinais passam a ser os desta */
      molde.innerHTML = feito.n === (box._id || 0) ? feito.svg : feito.svg.replace(new RegExp('(c[ng])' + feito.n + '-', 'g'), '$1' + (box._id || 0) + '-');
      const el = molde.content.querySelector('svg');
      if (!el) throw new Error('svg vazio');
      el.removeAttribute('width'); el.removeAttribute('height');
      /* o custos do fim da linha cai logo depois da largura de layout: alarga o quadro e a pauta pela folga reservada */
      const vb = (el.getAttribute('viewBox') || '').split(/\s+/).map(Number);
      if (vb.length === 4 && vb[2] > 0) { vb[2] += MARGEM; el.setAttribute('viewBox', vb.join(' ')); el.querySelectorAll('line.staffLine').forEach(l => l.setAttribute('x2', vb[2])); }
      /* depois da capitular o desenhador põe um hífen ("A-ve"); nos livros a capitular se junta à sílaba sem hífen */
      const l1 = el.querySelector('.chantLine .lyric'), ts = l1 && l1.querySelectorAll('tspan');
      if (ts && ts.length > 1 && ts[0].textContent === '' && ts[1].textContent === '-' && el.querySelector('.chantLine .dropCap')) ts[1].textContent = '';
      el.setAttribute('aria-hidden', 'true'); el.setAttribute('focusable', 'false');
      /* cada desenho traz um <style> que vale para a página inteira: ao entrar, obrigava o telefone a recalcular todas as partituras. Fica um só, no <head>, trocado apenas se mudar */
      const regras = Array.from(el.querySelectorAll('style'), x => { x.remove(); return x.textContent; }).join('\n');
      const classe = 'f' + Math.round(TAMANHO(largura) * 10);
      box._regras = regras; box._classe = classe; regrasNaPagina(regras, classe);
      /* as linhas entram escondidas e aparecem uma por quadro; o quadro (viewBox) já tem a altura final, a página não pula */
      const linhas = Array.from(el.querySelectorAll('.chantLine'), l => { const antes = l.getAttribute('style'); l.style.display = 'none'; return [l, antes]; });
      box._chave = null;
      fig.replaceChildren(el);
      fig.setAttribute('role', 'img');
      fig.setAttribute('aria-label', 'Partitura em notação quadrada: ' + peca.titulo + '. Texto latino: ' + cantoTexto(peca.gabc).replace(/\n+/g, ' '));
      const t = box.querySelector('.canto-txt'); if (t) t.remove();
      const n = box.querySelector('.canto-nota'); if (n) n.remove();
      const vez = box._vez = (box._vez || 0) + 1;
      for (const [l, antes] of linhas) {
        if (!ja) { await respiro(); if (velho()) return; }
        if (box._vez !== vez) return;
        if (antes === null) l.removeAttribute('style'); else l.setAttribute('style', antes);
      }
      box.removeAttribute('aria-busy'); box._chave = chave;
      if (!box._perto) fig.classList.add('longe');
    } catch (e) { falha(box); }
  }
  function falha(box) {
    if (box._ficha === undefined || box._morta) return;
    box.removeAttribute('aria-busy');
    if (!box.querySelector('.canto-nota') && !box.querySelector('svg')) box.insertAdjacentHTML('beforeend', '<p class="canto-nota">Não foi possível desenhar a partitura agora (o texto vai acima). Abra o app uma vez com internet para guardar o desenhador no aparelho.</p>');
  }

  /* ---- Impressão (o "Imprimir" do navegador) ----
     Sai no papel claro, sem a barra do app, com todas as partituras desenhadas e uma linha de pauta por bloco, que não se parte. */
  function estiloImpresso() {
    const s = document.createElement('style'); s.id = 'canto-print-css';
    s.textContent = `
.canto-linhas{display:none}
@media print{
  .bottombar,.ac-flutua,.ac-pular,.temabtn,.canto-pagina a.alvo{display:none!important}
  html .canto-pagina .canto-lista{display:block}
  .canto-pagina .canto-lista>.folio{box-shadow:none;border:0;padding:0;margin:0 0 var(--s4,16px)}
  .canto-pag-t{break-inside:avoid;break-after:avoid}
  .canto-fig{content-visibility:visible!important}
  .canto-fig.impressa>svg{display:none}
  .canto-fig.impressa>.canto-linhas{display:block;max-width:34rem}
  .canto-linhas>svg{break-inside:avoid;margin-bottom:var(--s2,8px)}
}`;
    document.head.appendChild(s);
  }
  function separarLinhas(fig) {
    const svg = fig.querySelector(':scope>svg'); if (!svg) return;
    const vb = (svg.getAttribute('viewBox') || '').split(/\s+/).map(Number), q = svg.getBoundingClientRect();
    if (vb.length !== 4 || !q.width) return;
    const k = vb[2] / q.width, caixa = document.createElement('div');
    caixa.className = 'canto-linhas';
    svg.querySelectorAll('.chantLine').forEach((linha, i) => {
      const r = linha.getBoundingClientRect(), copia = svg.cloneNode(true);
      copia.querySelectorAll('.chantLine').forEach((l, j) => { if (j !== i) l.remove(); });
      copia.setAttribute('viewBox', [vb[0], vb[1] + (r.top - q.top) * k - 2, vb[2], r.height * k + 4].join(' '));
      caixa.appendChild(copia);
    });
    fig.appendChild(caixa); fig.classList.add('impressa');
  }
  function limparImpressao() {
    document.querySelectorAll('.canto-linhas').forEach(c => { c.parentNode.classList.remove('impressa'); c.remove(); });
  }
  let temaAntes;
  function antesDeImprimir() {
    const raiz = document.documentElement;
    if (temaAntes === undefined) temaAntes = raiz.getAttribute('data-theme');
    raiz.setAttribute('data-theme', 'light');   /* tinta escura no papel, também para quem usa a Vigília */
    limparImpressao();
    imprimindo = true;
    document.querySelectorAll('.canto-box').forEach(box => {
      const fig = box.querySelector('.canto-fig');
      if (!box._peca || !fig) return;
      fig.classList.remove('longe');
      if (typeof exsurge !== 'undefined') tracar(box, true);
      separarLinhas(fig);
    });
  }
  function depoisDeImprimir() {
    imprimindo = false;
    limparImpressao();
    if (temaAntes === undefined) return;
    if (temaAntes === null) document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', temaAntes);
    temaAntes = undefined;
  }
  if (typeof window !== 'undefined' && typeof document !== 'undefined' && window.addEventListener) {
    estiloImpresso();
    window.addEventListener('beforeprint', antesDeImprimir);
    window.addEventListener('afterprint', depoisDeImprimir);
  }

  /* ---- Observadores: acham as caixas, desenham as visíveis, redesenham quando a largura ou o tema mudam ---- */
  let contador = 0, io = null, ro = null, mo = null, temaMo = null;
  function ligar(box) {
    if (box._ficha !== undefined) return;
    box._ficha = 0; box._id = ++contador;
    cantoDados().then(d => {
      const p = d.pecas.find(x => x.id === box.dataset.canto);
      if (!p) { falha(box); return; }
      box._peca = p;
      const fig = box.querySelector('.canto-fig');
      if (!box.querySelector('.canto-txt')) fig.insertAdjacentHTML('beforebegin', `<p class="canto-txt">${esc(cantoTexto(p.gabc))}</p>`);
      io.observe(box); ro.observe(box.querySelector('.canto-fig'));
    }).catch(() => falha(box));
  }
  function varrer(raiz) {
    if (!raiz || raiz.nodeType !== 1) return;
    if (raiz.matches && raiz.matches('.canto-box')) ligar(raiz);
    if (raiz.querySelectorAll) raiz.querySelectorAll('.canto-box').forEach(ligar);
  }
  function iniciar() {
    if (io || typeof IntersectionObserver === 'undefined') return;
    estilo();
    io = new IntersectionObserver(es => es.forEach(e => { e.target._perto = e.isIntersecting; const f = e.target.querySelector('.canto-fig'); if (f) f.classList.toggle('longe', !e.isIntersecting && !!f.firstChild); if (e.isIntersecting) desenhar(e.target); }), { rootMargin: '200px 0px' });
    ro = new ResizeObserver(es => es.forEach(e => {
      const box = e.target.closest('.canto-box'); if (!box || !box._peca) return;
      clearTimeout(box._t); box._t = setTimeout(() => desenhar(box), 120);
    }));
    mo = new MutationObserver(ms => ms.forEach(m => { m.addedNodes.forEach(varrer); m.removedNodes.forEach(n => { if (n.querySelectorAll) n.querySelectorAll('.canto-box').forEach(b => { b._morta = true; io.unobserve(b); const f = b.querySelector('.canto-fig'); if (f) ro.unobserve(f); }); }); }));
    mo.observe(document.body, { childList: true, subtree: true });
    const retema = () => document.querySelectorAll('.canto-box').forEach(b => { if (b._peca && !b._morta) { b._chave = null; clearTimeout(b._t); b._t = setTimeout(() => desenhar(b), 60); } });
    temaMo = new MutationObserver(retema); temaMo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-cor'] });
    if (window.matchMedia) { const q = matchMedia('(prefers-color-scheme: dark)'); (q.addEventListener ? q.addEventListener.bind(q, 'change') : q.addListener.bind(q))(retema); }
    varrer(document.body);
  }

  /* ---- HTML dos ganchos ---- */
  function caixaHTML(id) { return `<div class="canto-box" data-canto="${esc(id)}" aria-busy="true"><div class="canto-fig"></div></div>`; }
  function credito(p) {
    return `<p class="canto-cred">${esc(p.livro ? 'Fonte da melodia: ' + p.livro.replace(/\s*&\s*/g, '; ') + '.' : '')} Partitura (GABC) de <a href="${esc(p.url)}" rel="noopener" target="_blank">${esc(p.fonte)}</a>, transcrição de ${esc(p.transcritor || 'autor não informado')}. Licença: ${esc(p.licenca)}. Desenhada pelo exsurge (MIT).</p>`;
  }
  /* Bloco recolhível "Partitura". Os créditos entram quando a peça é carregada (credito()), com o conteúdo do bloco. */
  function cantoDet(id, rotulo) {
    iniciar();
    const corpo = caixaHTML(id) + `<div class="canto-creditos" data-canto-cred="${esc(id)}"></div>`;
    const html = typeof detHTML === 'function' ? detHTML('canto-' + id, rotulo || 'Partitura', corpo)
      : `<details class="det"><summary>${esc(rotulo || 'Partitura')}</summary><div class="det-corpo">${corpo}</div></details>`;
    cantoDados().then(d => { const p = d.pecas.find(x => x.id === id); if (p) preencherCred(id, p); }).catch(() => {});
    return html;
  }
  function preencherCred(id, p) {
    const poe = () => document.querySelectorAll('[data-canto-cred="' + id + '"]').forEach(el => { if (!el.firstChild) el.innerHTML = credito(p); });
    poe(); setTimeout(poe, 0); requestAnimationFrame(poe);
  }

  /* ---- Página #oracoes/canto ---- */
  function cantoPagina(el) {
    iniciar();
    el.innerHTML = `<div class="stack-lg canto-pagina">
      <div class="stack"><a class="alvo" href="#oracoes">‹ Orações</a><span class="rubrica">Canto gregoriano</span><h1>Partituras</h1>
        <p class="small muted">Melodias em notação quadrada, para acompanhar com os olhos o texto que o app já traz. Sem áudio. Os textos latinos seguem as fontes citadas; a tradução fica nas Orações.</p></div>
      <div id="cantoLista" class="canto-lista" role="list"><div class="folio">${typeof esqueletoHTML === 'function' ? esqueletoHTML(4) : ''}</div></div></div>`;
    cantoDados().then(d => {
      const alvo = el.querySelector('#cantoLista'); if (!alvo || !alvo.isConnected) return;
      alvo.innerHTML = d.pecas.map(p => `<div class="folio stack${p.gabc.length > 2500 ? ' larga' : ''}" role="listitem" id="canto-${esc(p.id)}">
        <div class="canto-pag-t"><span class="rubrica">${esc(p.titulo)}</span><span class="canto-q">${esc(p.quando)}${p.modo ? ' · modo ' + esc(p.modo) : ''}</span></div>
        ${caixaHTML(p.id)}${credito(p)}</div>`).join('');
    }).catch(() => { const a = el.querySelector('#cantoLista'); if (a) a.innerHTML = '<p class="small muted">Não foi possível carregar as partituras. Abra o app uma vez com internet para guardá-las no aparelho.</p>'; });
  }

  if (typeof window !== 'undefined') { window.cantoDet = cantoDet; window.cantoPagina = cantoPagina; window.cantoTexto = cantoTexto; }
  if (typeof module !== 'undefined' && module.exports) module.exports = { cantoTexto };
})();
