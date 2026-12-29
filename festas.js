/* As festas do ano (Instrução de São Pio X sobre as Festas, 1905), roteiros do Catecismo "Por assunto",
   "Para saber de cor" e "Assistir à Missa com fruto". Dados em data/festas.json e data/roteiros.json, carregados sob demanda.
   Os scripts dividem o mesmo escopo: tudo fica dentro desta função; para fora saem só
   missaComFrutoHTML() e o objeto FESTAS (festasHoje, estudoHTML, doDia). */
(function (w) {
  const CREDITO = 'Compêndio da Doutrina Cristã, São Pio X, 1905. Texto italiano: Wikisource (CC BY-SA). Tradução de apoio do app.';
  const DADOS = {}, PEDIDOS = {};
  function carregar(nome) {
    if (DADOS[nome]) return Promise.resolve(DADOS[nome]);
    if (!PEDIDOS[nome]) PEDIDOS[nome] = fetch('data/' + nome + '.json').then(r => { if (!r.ok) throw new Error(nome + ': ' + r.status); return r.json(); })
      .then(d => (DADOS[nome] = d)).catch(e => { PEDIDOS[nome] = null; throw e; });
    return PEDIDOS[nome];
  }

  /* ---------- Que capítulo cabe no dia ---------- */
  /* festas de data fixa: MM-DD do santoral → capítulo */
  const FIXAS = { '01-01': 'circuncisao', '01-06': 'epifania', '02-02': 'purificacao', '03-19': 'sao-jose', '03-25': 'anunciacao', '06-24': 'joao-batista',
    '06-29': 'pedro-e-paulo', '08-15': 'assuncao', '09-08': 'natividade-maria', '09-29': 'anjos', '10-02': 'anjos', '11-01': 'todos-os-santos',
    '11-02': 'finados', '11-09': 'dedicacao', '12-08': 'imaculada', '12-25': 'natal' };
  const TEMPOS = { advento: 'advento', septuagesima: 'septuagesima', quaresma: 'quaresma', paixao: 'quaresma', semanasanta: 'semana-santa' };

  /* { festas: [ids], tempo: id ou null }. A festa vale no dia em que é celebrada (a transferida vai junto);
     a que cede ao domingo continua lembrada na sua data. */
  function doDia(dt) {
    const L = diaLiturgico(dt), k = L.k, festas = [];
    const mmdd = iso(L.dt).slice(5);
    const chave = L.santoChave || (FIXAS[mmdd] && !translacoes(L.dt.getFullYear()).origem[iso(L.dt)] ? mmdd : null);
    const depois = base => diff(base, L.dt);
    if (depois(k.pascoa) >= 0 && depois(k.pascoa) <= 7) festas.push('pascoa');
    if (same(L.dt, k.ascensao)) festas.push('ascensao');
    if (depois(k.pentecostes) >= 0 && depois(k.pentecostes) <= 6) festas.push('pentecostes');
    if (same(L.dt, k.trindade)) festas.push('trindade');
    if (same(L.dt, k.corpus)) festas.push('corpus');
    if (chave && FIXAS[chave]) festas.push(FIXAS[chave]);
    /* Ladainhas: 25 de abril (na terça, se a Páscoa cai no dia 25 ou na véspera) e os três dias antes da Ascensão */
    const e = depois(k.pascoa);
    const marcos = mmdd === '04-25' && e !== 0 && e !== 1 || (mmdd === '04-26' || mmdd === '04-27') && e === 2;
    const rog = depois(k.ascensao) >= -3 && depois(k.ascensao) <= -1;
    if (marcos || rog) festas.push('rogacoes');
    return { festas, tempo: festas.length ? null : TEMPOS[L.tempo.id] || null };
  }

  /* ---------- HTML ---------- */
  const lingua = () => store.get('catLang', 'pt') === 'it' ? 'it' : 'pt';
  const capitulo = id => DADOS.festas.capitulos.find(c => c.id === id);
  const nomeCap = c => lingua() === 'it' ? c.titolo : c.titulo;
  const aviso = c => c.nota ? `<p class="small muted"><i>${esc(c.nota)}</i></p>` : '';
  const credito = () => `<p class="small muted">${esc(CREDITO)}</p>`;
  function perguntasHTML(c) {
    const it = lingua() === 'it', l = it ? ' lang="it"' : '';
    return `<div class="stack">${c.perguntas.map(q => `<div class="fa-q"><p${l}><b>${esc(it ? q.domanda : q.pergunta)}</b></p><p class="ptext"${l}>${esc(it ? q.risposta : q.resposta)}</p></div>`).join('')}</div>`;
  }
  /* bloco recolhido cujo miolo só é montado quando aberto (data-fa = o que montar) */
  function bloco(det, titulo, fa) {
    const aberto = DET_ABERTOS.has(det), pronto = aberto ? miolo(fa) : null;
    return `<details class="det" data-det="${esc(det)}" data-fa="${esc(fa)}"${aberto ? ' open' : ''}><summary>${esc(titulo)}</summary><div class="det-corpo"${pronto === null ? ' data-vazio' : ''}>${pronto === null ? '' : pronto}</div></details>`;
  }
  const precisa = fa => {
    const t = fa.split(':')[0];
    return t === 'festas' || t === 'fes' ? ['festas'] : t === 'perg' ? ['cat'] : t === 'rot' ? ['roteiros', 'cat'] : ['roteiros'];
  };
  const tem = n => n === 'cat' ? !!CAT : !!DADOS[n];
  const perguntasCat = ns => ns.map(n => CAT[n - 1] ? catEntradaHTML(CAT[n - 1], false) : '').join('');
  /* null enquanto os dados não chegaram */
  function miolo(fa) {
    if (!precisa(fa).every(tem)) return null;
    const [tipo, id] = fa.split(':');
    if (tipo === 'assunto') return '<p class="small muted">Perguntas do Catecismo em ordem de estudo. As frases entre elas são do app.</p>' +
      DADOS.roteiros.roteiros.map(r => bloco('rot-' + r.id, r.titulo, 'rot:' + r.id)).join('');
    if (tipo === 'rot') {
      const r = DADOS.roteiros.roteiros.find(x => x.id === id); if (!r) return '';
      return (id === 'missa' ? missaComFrutoHTML() : '') + r.passos.map(p => `<h3 class="cat-sec">${esc(p.frase)}</h3>${perguntasCat(p.n)}`).join('');
    }
    if (tipo === 'festas') {
      const partes = [[1, 'Festas do Senhor'], [2, 'Nossa Senhora e os Santos']];
      return partes.map(([n, nome]) => `<h3 class="cat-sec">${nome}</h3>` + DADOS.festas.capitulos.filter(c => c.parte === n)
        .map(c => bloco('fes-' + c.id, nomeCap(c), 'fes:' + c.id)).join('')).join('') + credito();
    }
    if (tipo === 'fes') {
      const c = capitulo(id); if (!c) return '';
      return `<p class="small muted">${esc(c.quando)}</p>${aviso(c)}${perguntasHTML(c)}`;
    }
    if (tipo === 'decor') return DADOS.roteiros.decor.map((x, i) => bloco('cor-' + i, x.titulo, 'lista:' + i)).join('');
    if (tipo === 'lista') {
      const x = DADOS.roteiros.decor[+id]; if (!x) return '';
      const nn = x.n.join(' e ');
      return `<ol>${x.itens.map(i => `<li>${esc(i)}</li>`).join('')}</ol>` + bloco('cor-p-' + id, 'No Catecismo, nº ' + nn, 'perg:' + x.n.join(','));
    }
    if (tipo === 'perg') return perguntasCat(id.split(',').map(Number));
    return '';
  }
  function montar(d) {
    const corpo = d.querySelector(':scope > .det-corpo'); if (!corpo || !corpo.hasAttribute('data-vazio')) return;
    const fa = d.dataset.fa;
    const pintar = () => { const h = miolo(fa); if (h !== null && corpo.hasAttribute('data-vazio')) { corpo.removeAttribute('data-vazio'); corpo.innerHTML = h; } };
    if (miolo(fa) !== null) return pintar();
    corpo.innerHTML = esqueletoHTML(3);
    Promise.all(precisa(fa).map(n => n === 'cat' ? carregarCatecismo() : carregar(n))).then(pintar)
      .catch(() => { corpo.innerHTML = '<p class="muted" role="status">Não foi possível carregar agora (talvez sem conexão). Feche e abra de novo.</p>'; });
  }

  /* Formação, junto do Catecismo (formacao.js) */
  function estudoHTML() {
    return `<div class="folio stack larga" id="faEstudo"><span class="rubrica">Para estudar</span>${bloco('fa-assunto', 'Por assunto', 'assunto')}${bloco('festas', 'As festas do ano', 'festas')}${bloco('fa-decor', 'Para saber de cor', 'decor')}</div>`;
  }

  /* "Assistir à Missa com fruto": Catecismo Maior, nn. 655-671; redação do app */
  const FRUTO = [
    ['', 'A Missa é o mesmo sacrifício da Cruz: Jesus Cristo, que se ofereceu no Calvário, oferece-se no altar pelas mãos do sacerdote, sem derramar sangue, e nos aplica os frutos da sua Paixão.', '655-656'],
    ['Ao começar.', 'Una a sua intenção à do sacerdote. Ofereça a Missa pelos quatro fins: honrar a Deus, agradecer-lhe, satisfazer pelos pecados e sufragar as almas do purgatório, e pedir as graças de que precisa.', '659, 667'],
    ['Durante.', 'Acompanhe o sacerdote em cada oração e ação. Pense na Paixão e deteste os pecados que a causaram. Reze também pelos outros: o tempo da Missa é o mais oportuno para rogar pelos vivos e pelos mortos.', '667, 670'],
    ['Na Comunhão.', 'Comungue, se estiver em estado de graça e com o jejum eucarístico (ver a aba Jejum); se não, faça a comunhão espiritual.', '628, 667-668'],
    ['Ao terminar.', 'Agradeça a Deus ter assistido a tão grande sacrifício e peça perdão das distrações.', '671']
  ];
  w.missaComFrutoHTML = function () {
    return detHTML('missa-fruto', 'Assistir à Missa com fruto', `<div class="stack">${FRUTO.map(([q, t, n]) =>
      `<p>${q ? `<b>${q}</b> ` : ''}${esc(t)} <span class="small muted">(Catecismo, nn. ${n})</span></p>`).join('')}</div>`);
  };

  /* Hoje: um bloco fechado, "São Pio X explica: ...", para a festa ou, sem festa, o tempo */
  function festasHoje(el, dt) {
    if (!el) return;
    const d = doDia(dt), ids = d.festas.length ? d.festas : d.tempo ? [d.tempo] : [];
    if (!ids.length) return;
    carregar('festas').then(() => {
      if (!el.isConnected) return;
      el.innerHTML = ids.map(id => {
        const c = capitulo(id); if (!c) return '';
        return detHTML('hfes-' + id, 'São Pio X explica: ' + nomeCap(c).replace(/^(D[aoe]s?|De|Dell[ao]|Del|Dei|Degli) /, '').replace(/^./, x => x.toUpperCase()), `${aviso(c)}${perguntasHTML(c)}<p><a class="alvo" href="#formacao/catecismo" data-festa="${esc(id)}">Todas as festas do ano</a></p>${credito()}`);
      }).join('');
      el.hidden = false;
    }).catch(() => { /* sem o arquivo, o Hoje segue sem o bloco */ });
  }

  w.FESTAS = { doDia, festasHoje, estudoHTML, FIXAS, TEMPOS, CREDITO };
  if (typeof document === 'undefined') return;   /* testes */

  document.addEventListener('toggle', e => { const d = e.target; if (d && d.dataset && d.dataset.fa && d.open) montar(d); }, true);
  /* do Hoje para o capítulo: abre a lista e o capítulo na Formação e leva até ele */
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[data-festa]'); if (!a) return;
    const id = a.dataset.festa;
    DET_ABERTOS.add('festas'); DET_ABERTOS.add('fes-' + id);
    let n = 0;
    const ir = () => {
      const s = document.querySelector(`#v-formacao:not([hidden]) details[data-det="fes-${id}"] .fa-q`);
      if (s && CAT) return setTimeout(() => { const d = document.querySelector(`#v-formacao details[data-det="fes-${id}"]`); if (d) { d.scrollIntoView({ block: 'start' }); d.querySelector('summary').focus({ preventScroll: true }); } }, 450);
      if (++n < 40) setTimeout(ir, 100);
    };
    setTimeout(ir, 100);
  });
})(typeof window !== 'undefined' ? window : globalThis);
