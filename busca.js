/* Busca no app inteiro (rota #busca). Carregado só quando a pessoa abre a busca (ver renderBusca no index.html).
   Fora de propósito, por discrição: Caderno, conteúdo da Consciência, "Por quem rezo" e penitência.
   Nada do que se digita é guardado: o texto fica só na memória, para o Voltar. Tudo passa por esc(). */
(function () {
  const GRUPOS = [['sec', 'Seções do app'], ['ora', 'Orações'], ['lad', 'Ladainhas'], ['fes', 'Santos e festas'], ['mis', 'Mistérios do Rosário'],
    ['nov', 'Novenas'], ['via', 'Via Sacra'], ['dev', 'Devoções'], ['imi', 'Imitação de Cristo'], ['cat', 'Catecismo'], ['pre', 'Pregações'], ['mst', 'Mestres']];
  const POUCOS = 4, MUITOS = 40;
  const SECOES = [['#hoje', 'Hoje', 'dia litúrgico, roteiro do dia'], ['#missa', 'Missa', 'Missal de 1962, próprio, domingo em casa, comunhão espiritual'],
    ['#rosario', 'Rosário', 'terço, mistérios, meditação'], ['#oracoes', 'Orações', 'manhã, Angelus, noite, ladainhas, Completas, jaculatórias'],
    ['#oracoes/canto', 'Canto gregoriano', 'partituras'], ['#calendario', 'Calendário', 'tempos e festas de 1962'], ['#jejum', 'Jejum', 'jejum e abstinência'],
    ['#devocoes', 'Devoções', 'consagração, primeiras sextas, primeiros sábados'], ['#caminho', 'Caminhos do ano litúrgico', 'Advento, Septuagésima, Quaresma'],
    ['#novena', 'Novenas', 'nove dias de oração'], ['#consciencia', 'Consciência', 'exame e confissão'], ['#caderno', 'Caderno', 'notas para o confessor'],
    ['#formacao', 'Formação', 'catecismo, leituras, mestres, pregações'], ['#biblia', 'Bíblia em um ano', 'plano de leitura'],
    ['#preferencias', 'Preferências', 'tema, tamanho do texto, cópia de segurança, sem internet, lembretes']];

  /* ---------- texto sem acento nem maiúsculas, com o caminho de volta para o original ---------- */
  const simples = c => c === 'æ' || c === 'ǽ' ? 'ae' : c === 'œ' ? 'oe' : c.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const TAB = {};
  const nc = c => TAB[c] !== undefined ? TAB[c] : (TAB[c] = simples(c.toLowerCase()).replace(/[^a-z0-9\u0300-\u036f]/g, ' '));
  function norm(s) { let o = ' '; for (const c of String(s)) o += nc(c); return o.replace(/ +/g, ' '); }   /* começa com espaço: casa só início de palavra */
  function mapa(s) {
    let o = ' '; const m = [0]; let i = 0;
    for (const c of String(s)) { const n = nc(c); for (let j = 0; j < n.length; j++) m.push(i); o += n; i += c.length; }
    m.push(i);
    return { o, m };
  }
  const palavras = q => norm(q).split(' ').filter(Boolean);
  function marcar(s, ws) {
    const { o, m } = mapa(s), faixas = [];
    ws.forEach(w => { for (let p = o.indexOf(' ' + w); p >= 0; p = o.indexOf(' ' + w, p + 1)) faixas.push([m[p + 1], m[p + w.length] + 1]); });
    faixas.sort((a, b) => a[0] - b[0]);
    let out = '', fim = 0;
    faixas.forEach(([a, b]) => { if (b <= fim) return; a = Math.max(a, fim); out += esc(s.slice(fim, a)) + '<mark>' + esc(s.slice(a, b)) + '</mark>'; fim = b; });
    return out + esc(s.slice(fim));
  }
  function trecho(x, ws) {
    const { o, m } = mapa(x);
    let p = o.indexOf(' ' + ws.join(' '));
    for (let i = 0; p < 0 && i < ws.length; i++) p = o.indexOf(' ' + ws[i]);
    if (p < 0) return '';
    const c = m[p + 1];
    let a = Math.max(0, c - 40), b = Math.min(x.length, c + 90);
    if (a) { const e = x.indexOf(' ', a); if (e >= 0 && e < c) a = e + 1; }
    if (b < x.length) { const e = x.lastIndexOf(' ', b); if (e > c) b = e; }
    return (a ? '… ' : '') + marcar(x.slice(a, b), ws) + (b < x.length ? ' …' : '');
  }

  /* ---------- índice ---------- */
  let itens = [], feitoDia = '', carga = null, pendentes = 0, falhou = false, DADOS = null;
  const item = (g, t, sub, x, abrir) => itens.push({ g, t, sub, x, abrir, nt: norm(t), ns: norm(sub), nx: norm(x) });
  const comeco = la => la ? la.replace(/[℣℟]\.?/g, '').trim().split(/\s+/).slice(0, 5).join(' ').replace(/[,.;:]+$/, '') + '…' : '';
  const linhasTxt = rows => rows.filter(r => r[0] !== 'r' && r[0] !== 's').map(r => [r[2], r[4], r[1], r[3]].filter(Boolean).join(' ')).join(' · ');
  const ler = id => ({ hash: '#busca/ler/' + id });
  const naTela = (hash, sel, h3, extra) => Object.assign({ hash, sel, h3 }, extra);

  function locais() {
    const hoje = HOJE(), pascal = ['pascoa', 'pentecostes'].includes(diaLiturgico(hoje).tempo.id);
    SECOES.forEach(([h, t, sub]) => item('sec', t, sub, sub, { hash: h }));
    /* orações: abrem onde aparecem na tela; as que só aparecem em outro contexto abrem numa leitura própria */
    const onde = {};
    ['sinal', 'adoracao', 'anjo', 'oferecimento', 'subtuum', 'contricao', 'adormecer', 'inmanus', 'salve', 'requiem', 'comunhao', 'sacerdotes', pascal ? 'reginacaeli' : 'angelus']
      .forEach(id => onde[id] = '#v-oracoes');
    ['pai', 'ave', 'credo'].forEach(id => onde[id] = 'cat-manha');
    ['fe', 'esperanca', 'caridade'].forEach(id => onde[id] = 'atos-manha');
    ['gloria', 'fatima'].forEach(id => onde[id] = 'ros-ora');
    Object.keys(ORACOES).forEach(id => {
      if (id === 'saojose') return;   /* só aparece na Consciência: fica fora, por discrição */
      const o = ORACOES[id], w = onde[id];
      const abrir = !w ? ler(id) : w === '#v-oracoes' ? naTela('#oracoes', w, o.t) : w === 'ros-ora' ? naTela('#rosario', '#v-rosario [data-det="ros-ora"]', o.t)
        : naTela('#oracoes', '#v-oracoes [data-det="' + w + '"]', o.t);
      item('ora', o.t, comeco(o.la), [o.pt, o.la].filter(Boolean).join(' · '), abrir);   /* o sub é o começo latino: acha pelo nome latino */
    });
    /* santos do calendário de 1962: próxima vez, já com as transferências */
    const y0 = hoje.getFullYear();
    Object.keys(SANTORAL).forEach(k => {
      for (let y = y0; y <= y0 + 4; y++) {
        let dt = null;
        if (k.startsWith('02')) { for (let d = 1; d <= 29 && !dt; d++) { const x = D(y, 2, d); if (x.getMonth() === 1 && chaveSanto(x) === k) dt = x; } }
        else dt = D(y, +k.slice(0, 2), +k.slice(3));
        if (!dt) continue;
        const t = translacoes(y).origem[iso(dt)] || dt;
        if (diff(hoje, t) < 0) continue;
        festa(SANTORAL[k].nome, t, k, same(t, dt) ? '' : 'transferida');
        break;
      }
    });
    /* festas móveis e domingos: o que não vem do santoral, nos próximos doze meses */
    const vistos = new Set();
    for (let i = 0; i < 385; i++) {
      const dt = add(hoje, i), L = diaLiturgico(dt);
      if (L.santoChave || (!L.domingo && L.classe > 2) || /^(Féria|Sábado Santo na|Dia )/.test(L.titulo) || vistos.has(L.titulo)) continue;
      vistos.add(L.titulo);
      festa(L.titulo, dt, '', '');
    }
    /* mistérios */
    Object.keys(MISTERIOS).forEach(set => MISTERIOS[set].itens.forEach(([t, ref, med, fruto], i) =>
      item('mis', t, ord(i + 1) + ' · ' + MISTERIOS[set].nome + ' · ' + ref, med + ' Fruto: ' + fruto,
        { hash: '#rosario', sel: '#v-rosario #myst-' + i, antes: () => { rosDia = MISTERIO_DO_DIA.indexOf(set); } })));
    NOVENAS.forEach(n => {
      item('nov', n.nome, n.quando, n.intencao, { hash: '#novena/' + n.id });
      n.dias.forEach((d, i) => item('nov', n.nome + ', dia ' + (i + 1), '', d, { hash: '#novena/' + n.id + '/' + (i + 1) }));
    });
    /* Formação > Mestres: abre a ficha */
    FM_MESTRES.forEach(([, fichas]) => fichas.forEach(([id, nome, datas, vida, obras]) =>
      item('mst', nome, datas, [vida, ...obras].join(' '), { hash: '#formacao/mestres', sel: '#v-formacao #mst-' + id })));
    /* devoções */
    const dev = (t, x, rub) => item('dev', t, '', x, { hash: '#devocoes', sel: '#v-devocoes .rubrica', rub, pai: '.folio, .secao' });
    item('dev', 'Via Sacra', '', 'As quatorze estações do caminho do Senhor. Stabat Mater.', { hash: '#devocoes/viasacra' });
    item('dev', 'Coroa das Sete Dores', '', 'Nossa Senhora das Dores: sete dores, sete Ave-Marias em cada uma. Lágrimas, Soledade.', { hash: '#devocoes/coroa' });
    item('dev', 'Visita ao Santíssimo Sacramento', '', 'Santo Afonso de Ligório: uma visita para cada dia do mês, comunhão espiritual e visita a Nossa Senhora.', { hash: '#devocoes/visita' });
    item('ora', 'De profundis', 'Salmo 129', 'Do profundo clamei a Vós, Senhor. Pelos fiéis defuntos.', { hash: '#oracoes/deprofundis' });
    item('dev', 'Caminhos do ano litúrgico', '', 'Um passo por dia no Advento, na Septuagésima e na Quaresma.', { hash: '#caminho' });
    dev('Consagração a Nossa Senhora', 'São Luís de Montfort, 33 dias de preparação.', 'Consagração');
    dev('Nove primeiras sextas-feiras', 'Comunhão em reparação ao Sagrado Coração.', 'primeiras sextas');
    dev('Cinco primeiros sábados', 'Confissão, comunhão, terço e meditação em reparação ao Imaculado Coração.', 'primeiros sábados');
    dev('Reinado Social de Nosso Senhor', 'Cristo Rei, Quas Primas, entronização do Sagrado Coração em casa.', 'Reinado Social');
  }
  function festa(nome, dt, chave, nota) {
    const L = diaLiturgico(dt), outra = chave && L.santoChave !== chave;
    const quandoTxt = dataCurta(dt) + ' de ' + dt.getFullYear();
    item('fes', nome, quandoTxt + (nota ? ' (' + nota + ')' : '') + (outra ? ' · nesse ano o dia é: ' + L.titulo : ' · ' + CLASSES[L.classe]), '', { missa: dt });
  }

  function deFora(d) {
    const o = d.oracoes, v = d.via;
    /* Conforme a necessidade: abre o bloco do grupo e cai na oração (as que já são orações do app já estão na lista) */
    if (d.nec) d.nec.grupos.forEach(g => g.oracoes.forEach(r => {
      if (ORACOES.hasOwnProperty(r.id)) return;
      item('ora', r.t, 'Conforme a necessidade: ' + g.nome, [r.pt, r.la].filter(Boolean).join(' · '), naTela('#oracoes', '#v-oracoes [data-det="nec-' + g.id + '"]', r.t));
    }));
    if (o) {
      const prep = (t, sub, x) => item('ora', t, sub, x, naTela('#missa', '#v-missa #mPrep', t));
      o.preparacao.forEach((r, i) => { const n = o.preparacao[i + 1]; if (r[0] === 'h' && n) prep(r[2], 'Preparação para a Missa', n[2]); });
      o.acao.forEach(a => prep(a.t, a.sub || 'Ação de graças', linhasTxt(a.rows)));
      o.mesa.forEach(m => item('ora', m.t, 'Bênção da mesa', linhasTxt(m.rows), naTela('#oracoes', '#v-oracoes [data-det="mesa"]', m.t)));
      o.marianas.forEach(m => item('ora', m.t, '', linhasTxt(m.rows), { hash: '#oracoes', sel: '#v-oracoes [data-det="mar-' + m.id + '"]' }));
      Object.keys(o.completas.mariana).filter(k => k !== 'alma-nat').forEach(k => { const a = o.completas.mariana[k]; item('ora', a.t, 'Antífona mariana', linhasTxt(a.rows), ler('ant-' + k)); });
      item('ora', 'Completas', 'Oração da noite', 'Completas de hoje, breviário de 1962', { hash: '#oracoes', sel: '#v-oracoes [data-det="completas"]' });
      item('dev', o.montfort.t, 'São Luís de Montfort', linhasTxt(o.montfort.rows), ler('montfort'));
      o.ladainhas.forEach(l => item('lad', l.t, '', linhasTxt(l.rows), { hash: '#oracoes', sel: '#v-oracoes [data-det="lit-' + l.id + '"]', linha: true }));
    }
    if (d.cat) d.cat.forEach(e => item('cat', e.pergunta || e.domanda, 'Catecismo de São Pio X · nº ' + e.n, e.domanda,
      { hash: '#formacao/catecismo', sel: '#v-formacao #catLista .cat-q', rub: 'nº ' + e.n, antes: () => irCatecismo(e) }));
    if (d.imi) d.imi.forEach(c => item('imi', c.t, c.onde, c.texto, { hash: c.hash }));
    if (d.serm) d.serm.forEach(s => item('pre', s.t, Sermoes.quem(s), [s.obra || '', Sermoes.assunto(s), ...s.ps].join(' '), { hash: Sermoes.rota(s) }));
    if (d.preg) d.preg.forEach(e => item('pre', e.t, e.a, e.a, { hash: pregRota(e) }));
    /* de vida.json só o que está em Orações: o da Consciência fica fora, por discrição */
    if (d.vida) {
      const vida = (sec, t, x, h3) => item('ora', t, 'Orações', x, naTela('#oracoes', '#v-oracoes [data-det="vida-' + sec + '"]', h3));
      const { dia, doentes, morte } = d.vida;
      vida('dia', 'Um dia cristão', [...dia.partes.map(p => p.hora + ' ' + p.texto), ...dia.regra.texto, dia.ansiedade.texto].join(' · '));
      vida('doentes', 'Junto de quem está doente', '');
      Object.values(doentes).forEach(b => vida('doentes', b.titulo, b.texto.join(' · '), b.titulo));
      vida('morte', 'Preparação para a morte', [morte.intro, ...morte.passos.map(p => p.d)].join(' · '));
      vida('morte', morte.oracao.titulo, morte.oracao.texto, morte.oracao.titulo);
    }
    if (v) v.estacoes.forEach(e => item('via', ROMANO[e.n] + '. ' + e.titulo, 'Estação', e.med + ' Fruto: ' + e.fruto, { hash: '#devocoes/viasacra', estacao: e.n }));
  }
  function irCatecismo(e) {
    const est = catEstrutura();
    est.forEach((p, i) => p.caps.forEach((c, j) => {
      const n = c.itens.indexOf(e);
      if (n >= 0) { FM.catParte = i; FM.catCap = j; FM.catPag = Math.max(25, Math.ceil((n + 1) / 25) * 25); }
    }));
  }

  /* Monta o índice: primeiro o que já está na memória, depois o que vem dos arquivos (todos no precache). */
  function indexar() {
    if (carga && feitoDia === iso(HOJE()) && !falhou) return;
    feitoDia = iso(HOJE()); falhou = false; itens = []; DADOS = {}; pendentes = 8;
    locais();
    const um = (nome, p) => p.then(x => { DADOS[nome] = x; deFora({ [nome]: x }); }).catch(() => { falhou = true; }).then(() => { pendentes--; atualizar(); });
    carga = Promise.all([um('oracoes', carregarOracoes()), um('cat', carregarCatecismo()), um('preg', carregarPregacoes()), um('serm', Sermoes.carregar()), um('imi', Imitacao.carregar().then(() => Imitacao.todos())), um('via', carregarViaSacra()), um('vida', window.Vida.carregar()), um('nec', fetch('data/necessidades.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }))]);
  }

  /* ---------- tela ---------- */
  let q = '', abertos = {}, rolagem = 0, relogio = 0, achados = [];
  function buscar() {
    const ws = palavras(q), frase = ' ' + ws.join(' ');
    if (ws.join('').length < 2) return null;
    const grupos = {};
    for (const it of itens) {
      const nt = it.nt, todo = nt + it.ns + it.nx;
      if (!ws.every(w => todo.includes(' ' + w))) continue;
      const p = nt.startsWith(frase) || it.ns.startsWith(frase) ? 0 : nt.includes(frase) ? 1 : ws.every(w => nt.includes(' ' + w)) ? 2 : it.ns.includes(frase) || it.nx.includes(frase) ? 3 : 4;
      (grupos[it.g] = grupos[it.g] || []).push({ it, p });
    }
    return { ws, grupos: GRUPOS.filter(g => grupos[g[0]]).map(([id, rot]) => ({ id, rot, r: grupos[id].sort((a, b) => a.p - b.p) })).sort((a, b) => Math.min(a.r[0].p, 3) - Math.min(b.r[0].p, 3)) };
  }
  function linha({ it }, ws) {
    const sub = it.sub ? `<span class="bres-sub">${marcar(it.sub, ws)}</span>` : '';
    const naoNoTitulo = !ws.every(w => (it.nt + it.ns).includes(' ' + w));
    const tr = it.x && naoNoTitulo ? `<span class="bres-tr">${trecho(it.x, ws)}</span>` : '';
    const n = achados.push(it) - 1, a = it.abrir;
    return `<li><a class="bres" data-i="${n}" ${a.missa ? `href="#missa" data-missa="${iso(a.missa)}"` : `href="${esc(a.hash)}"`}><b>${marcar(it.t, ws)}</b>${sub}${tr}</a></li>`;
  }
  function resultadosHTML() {
    const r = buscar();
    achados = [];
    if (!r) return { html: '<p class="small muted">Escreva ao menos duas letras. Procura em orações, ladainhas, novenas, mistérios, santos e festas, Imitação de Cristo, Catecismo, pregações, devoções, Via Sacra e seções do app.</p>', n: '' };
    const total = r.grupos.reduce((s, g) => s + g.r.length, 0);
    const aviso = pendentes ? esqueletoHTML(3) : falhou ? '<p class="small muted">Parte do conteúdo não pôde ser carregada. Abra o app uma vez com internet para guardá-la.</p>' : '';
    if (!total) return { html: aviso + (pendentes ? '' : vazioHTML('Nada encontrado', 'Tente outra palavra ou só o começo dela.')), n: pendentes ? '' : 'Nada encontrado' };
    const html = r.grupos.map(g => {
      const max = abertos[g.id] || POUCOS, resto = g.r.length - max;
      return `<section class="folio bgrupo" aria-labelledby="bg-${g.id}"><h2 id="bg-${g.id}" class="rubrica">${g.rot}</h2><ul>${g.r.slice(0, max).map(x => linha(x, r.ws)).join('')}</ul>${resto > 0 ? `<button type="button" class="linkbtn" data-mais="${g.id}">Ver mais (faltam ${resto})</button>` : ''}</section>`;
    }).join('');
    return { html: html + aviso, n: total + (total === 1 ? ' resultado' : ' resultados') };
  }
  function atualizar() {
    const box = $('#bRes'); if (!box) return;
    const r = resultadosHTML();
    box.innerHTML = r.html; $('#bConta').textContent = r.n;
  }

  /* Texto que não tem lugar fixo na tela (ex.: Regina Caeli fora do Tempo Pascal) */
  function leitura(el, id) {
    const volta = '<div><a class="alvo" href="#busca" data-voltar>‹ Voltar à busca</a></div>';
    const pintar = corpo => { el.innerHTML = `<div class="stack-lg"><div class="stack">${volta}<span class="rubrica">Oração</span>${segLang('bLang')}</div><div class="folio stack">${corpo}</div></div>`; ligarLang('bLang', () => leitura(el, id)); };
    const vai = el.dataset.ler = id;
    if (id !== 'saojose' && ORACOES.hasOwnProperty(id)) return pintar(oracaoHTML(id));
    carregarOracoes().then(d => {
      if (el.dataset.ler !== vai || !location.hash.startsWith('#busca/ler/')) return;
      const a = id === 'montfort' ? d.montfort : d.completas.mariana[id.slice(4)];
      if (a) pintar(`<h2>${esc(a.t)}</h2>${parHTML(a.rows, LANG)}`); else location.replace('#busca');
    }).catch(() => pintar('<p class="muted">Não foi possível carregar agora. Abra o app uma vez com internet.</p>'));
  }

  function render() {
    const el = $('#v-busca');
    indexar();
    if (novArg[0] === 'ler') return leitura(el, novArg[1] || '');
    el.dataset.ler = '';
    const voltou = !!(history.state && history.state.busca);   /* Voltar do telefone a partir de um resultado */
    if (!voltou) { q = ''; abertos = {}; }
    el.innerHTML = `<div class="stack-lg"><div class="stack"><h1>Buscar</h1>
        <form role="search" id="bForm"><label class="field" for="bCampo"><span>Palavra, santo, oração…</span><input type="search" id="bCampo" maxlength="60" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" value="${esc(q)}"></label></form>
        <p class="small muted">Por discrição, a busca não entra no Caderno, na Consciência, em “Por quem rezo” nem nas penitências. Nada do que se procura é guardado.</p></div>
      <p class="sr" id="bConta" role="status" aria-live="polite"></p><div class="stack-lg" id="bRes"></div></div>`;
    const campo = $('#bCampo');
    atualizar();
    campo.addEventListener('input', () => { q = campo.value; abertos = {}; clearTimeout(relogio); relogio = setTimeout(atualizar, 140); });
    $('#bForm').addEventListener('submit', e => { e.preventDefault(); clearTimeout(relogio); atualizar(); campo.blur(); });
    if (voltou) carga.then(() => requestAnimationFrame(() => scrollTo(0, rolagem)));
    else campo.focus({ preventScroll: true });
  }

  /* Leva até o lugar: espera a tela desenhar, abre os blocos recolhidos, rola e assinala. */
  function revelar(a, ws) {
    const fim = Date.now() + 6000, view = () => document.querySelector('.view:not([hidden])');
    let parou = false;
    const parar = () => { parou = true; }, evs = ['touchstart', 'wheel', 'keydown', 'pointerdown'];
    evs.forEach(ev => window.addEventListener(ev, parar, { once: true, passive: true }));
    const soltar = () => evs.forEach(ev => window.removeEventListener(ev, parar));
    const achar = () => {
      let e = a.sel ? document.querySelector(a.sel) : null;
      if (a.rub) e = [...document.querySelectorAll(a.sel)].map(x => a.pai ? [x, x.closest(a.pai)] : [x.querySelector('.rubrica'), x]).filter(p => p[0] && p[0].textContent.toLowerCase().includes(a.rub.toLowerCase()) && (a.pai || p[0].textContent === a.rub)).map(p => p[1])[0];
      if (e && a.h3) { const h = [...e.querySelectorAll('h3')].find(x => x.textContent === a.h3); e = h ? (h.closest('.prayer') || h) : null; }
      if (e && a.linha && !e.querySelector('.par')) e = null;
      return e && e.closest('.view:not([hidden])') ? e : null;
    };
    const tentar = () => {
      if (parou) return soltar();
      let e = achar();
      if (!e) { if (Date.now() < fim && view()) setTimeout(tentar, 100); else soltar(); return; }
      for (let d = e.closest('details'); d; d = d.parentElement.closest('details')) {
        d.open = true; if (d.dataset.det) DET_ABERTOS.add(d.dataset.det); if (d.id === 'mPrep') mPrepAberta = true;
      }
      if (a.linha && !ws.every(w => norm(e.querySelector('summary').textContent).includes(' ' + w))) {
        const pars = [...e.querySelectorAll('.par')];
        e = pars.find(p => ws.every(w => norm(p.textContent).includes(' ' + w))) || pars.find(p => ws.some(w => norm(p.textContent).includes(' ' + w))) || e;
      }
      e.classList.add('achado'); e.setAttribute('tabindex', '-1'); e.focus({ preventScroll: true });
      /* rola de novo enquanto a tela termina de carregar (e depois de a Missa repor o lugar antigo), até a pessoa tocar */
      let n = 0;
      const rolar = () => { if (parou || !e.isConnected || e.closest('[hidden]')) return soltar(); e.scrollIntoView({ block: 'start', behavior: 'instant' }); if (++n < 5) setTimeout(rolar, 220); else soltar(); };
      requestAnimationFrame(rolar);
    };
    setTimeout(tentar, 60);
  }
  function abrirEstacao(n) {
    const fim = Date.now() + 6000;
    const tentar = () => {
      if (!location.hash.startsWith('#devocoes/viasacra')) return;
      if (vistaAtual === 'devocoes' && document.querySelector('#v-devocoes .est-lista')) return abrirViaSacra(n);
      if (Date.now() < fim) setTimeout(tentar, 100);
    };
    setTimeout(tentar, 60);
  }

  $('#v-busca').addEventListener('click', e => {
    const mais = e.target.closest('button[data-mais]');
    if (mais) {
      const g = mais.dataset.mais, antes = abertos[g] || POUCOS;
      abertos[g] = antes + MUITOS; atualizar();
      const novo = document.querySelectorAll('[aria-labelledby="bg-' + g + '"] a.bres')[antes]; if (novo) novo.focus({ preventScroll: true });
      return;
    }
    if (e.target.closest('a[data-voltar]')) { if (history.length > 1) { e.preventDefault(); history.back(); } return; }
    const l = e.target.closest('a.bres'); if (!l) return;
    const a = achados[+l.dataset.i].abrir, ws = palavras(q);
    rolagem = scrollY;
    try { history.replaceState({ busca: 1 }, ''); } catch (x) { /* segue sem guardar o lugar */ }
    if (a.antes) a.antes();
    if (a.sel) revelar(a, ws);
    if (a.estacao) abrirEstacao(a.estacao);
  });

  window.Busca = { render };
})();
