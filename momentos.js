/* Tela Orações: no alto, a oração da hora, aberta; o resto em blocos recolhidos.
   index.html só chama Momentos.desenhar (renderOracoes). Textos: ORACOES, data/oracoes.json e data/necessidades.json.
   Blocos: <div id="or-X"> com um <details> dentro; os atalhos, o Hoje e a busca abrem o bloco e caem nele. */
const Momentos = (() => {
  /* #oracoes/<parte> → blocos que precisam estar abertos */
  const ABRIR = { manha: ['or-manha'], angelus: ['or-angelus'], noite: ['or-noite'], completas: ['completas'], necessidades: ['or-necessidades'],
    ladainhas: ['or-ladainhas'], mesa: ['mesa'], jaculatorias: ['or-jaculatorias'], sacerdotes: ['or-defuntos'], comunhao: ['or-comunhao'],
    deprofundis: ['or-defuntos', 'deprofundis'] };
  const ID = /^[a-z0-9-]+$/;

  /* ---- Conforme a necessidade (data/necessidades.json) ---- */
  let necessidades = null;
  const carregarNec = () => necessidades || (necessidades = fetch('data/necessidades.json')
    .then(r => { if (!r.ok) throw new Error('necessidades: ' + r.status); return r.json(); })
    .catch(e => { necessidades = null; throw e; }));
  function oracaoDaNecessidade(o, lang) {
    if (!o || !o.t || !(o.pt || o.la)) return '';
    const la = o.la ? `<div class="la ptext">${rubricas(o.la)}</div>` : '', pt = o.pt ? `<div class="ptext">${rubricas(o.pt)}</div>` : '';
    const corpo = la && pt ? (lang === 'la' ? la : lang === 'ambos' ? `<div class="pcols two">${la}${pt}</div>` : pt) : la || pt;
    const url = /^https:\/\//.test(o.url || '') ? ` <a class="alvo" href="${esc(o.url)}" target="_blank" rel="noopener">Ver a fonte</a>` : '';
    const ref = [o.autor, o.fonte].filter(Boolean).map(x => esc(String(x).replace(/\.$/, '') + '.')).join(' ');
    return `<div class="prayer"><h3>${esc(o.t)}</h3>${corpo}${ref || url ? `<p class="small muted">${ref}${url}</p>` : ''}</div>`;
  }
  function necessidadesHTML(d, lang) {
    return (d && Array.isArray(d.grupos) ? d.grupos : []).map(g => {
      if (!g || !ID.test(g.id || '') || !g.nome || !Array.isArray(g.oracoes)) return '';
      const corpo = g.oracoes.map(o => oracaoDaNecessidade(o, lang)).join('');
      return corpo && bloco('nec-' + g.id, g.nome, ICONE(g.icone) ? g.icone : 'coracao', `<div class="stack-lg">${corpo}</div>`);
    }).join('');
  }

  const bloco = (det, titulo, icone, corpo) => `<details class="det or-det" data-det="${det}"${DET_ABERTOS.has(det) ? ' open' : ''}><summary class="com-ic">${ICONE(icone)}<span>${esc(titulo)}</span></summary><div class="det-corpo">${corpo}</div></details>`;
  const parte = (v, titulo, icone, corpo, det = 'or-' + v) => `<div class="or-bloco" id="or-${v}">${bloco(det, titulo, icone, corpo)}</div>`;
  /* um bloco aberto por vez, sem que o tocado saia do lugar */
  function fecharOutros(raiz, d) {
    if (raiz) raiz.querySelectorAll('.or-bloco > details[open]').forEach(o => { if (o !== d && !o.contains(d)) o.open = false; });
  }
  const abrir = d => { d.open = true; if (d.dataset.det) DET_ABERTOS.add(d.dataset.det); };
  /* abre o bloco e os que o envolvem, e leva a tela até ele */
  function mostrar(el) {
    fecharOutros(el.closest('.view'), el.querySelector('details'));
    el.querySelectorAll(':scope > details').forEach(abrir);
    if (el.id === 'or-completas') el.querySelectorAll('[data-det="completas"]').forEach(abrir);   /* na hora delas, o bloco fica dentro do cartão */
    for (let d = el.closest('details'); d; d = d.parentElement.closest('details')) abrir(d);
    irPara(el.id);
  }

  /* o momento desenhado; se o app fica aberto e a hora passa, refaz na volta ou no toque na aba, só com a tela no alto (quem está lendo fica) */
  let desenhado = null;
  const momentoAgora = () => { const L = diaLiturgico(HOJE()); return momentoDoHoje(new Date(), MISTERIOS[MISTERIO_DO_DIA[HOJE().getDay()]], L.tempo.id === 'pascoa' || L.tempo.id === 'pentecostes')[3]; };
  function acertarHora() {
    if (document.visibilityState !== 'visible' || vistaAtual !== 'oracoes' || scrollY > 200 || momentoAgora() === desenhado) return;
    const a = document.activeElement;
    if (document.querySelector('dialog[open]') || (typeof rez !== 'undefined' && rez) || (a && a.matches('input, textarea'))) return;
    renderOracoes();
  }
  document.addEventListener('visibilitychange', acertarHora);
  document.addEventListener('click', e => { if (e.target.closest('.bottombar a[href="#oracoes"]')) setTimeout(acertarHora, 0); });

  function desenhar(tela) {
    const alvo = novArg[0];
    const L = diaLiturgico(HOJE()), pascal = L.tempo.id === 'pascoa' || L.tempo.id === 'pentecostes';
    const mom = momentoDoHoje(new Date(), MISTERIOS[MISTERIO_DO_DIA[HOJE().getDay()]], pascal);
    desenhado = mom[3];
    const atual = mom[3] === '#oracoes/manha' ? 'manha' : mom[3] === '#oracoes/angelus' ? 'angelus' : mom[3] === '#oracoes/completas' ? 'completas' : 'terco';
    (ABRIR[alvo] || []).forEach(d => DET_ABERTOS.add(d));

    const sep = '<div class="fio" aria-hidden="true"><span>✠</span></div>';
    const varias = ids => ids.map(k => oracaoHTML(k)).join(sep);
    const pilha = h => `<div class="stack-lg">${h}</div>`;
    /* Catecismo de São Pio X, n. 974 e 984: as mesmas orações pela manhã e à noite */
    const comuns = v => detHTML('cat-' + v, 'Pai-Nosso, Ave-Maria e Credo', pilha(varias(['pai', 'ave', 'credo']))) + detHTML('atos-' + v, 'Atos de fé, esperança e caridade', pilha(varias(['fe', 'esperanca', 'caridade'])));
    /* Fecho da Manhã e da Noite: só o botão marca o item do roteiro */
    const terminei = id => `<div class="stack"><div class="fio" aria-hidden="true"><span>❦</span></div><div><button type="button" class="btn grande" data-terminei="${id}">Terminei</button></div></div>`;
    const espera = '<p class="small muted">Carregando…</p>';
    const noturno = alvoId => `<div id="${alvoId}">${espera}</div>`;

    const DIA = {
      manha: ['Manhã', 'estrela', () => varias(['sinal', 'adoracao', 'anjo', 'oferecimento', 'subtuum']) + `<div>${comuns('manha')}</div>` + terminei('oferecimento')],
      angelus: [pascal ? 'Regina Caeli' : 'Angelus', pascal ? 'coroa' : 'sino', () => `${oracaoHTML(pascal ? 'reginacaeli' : 'angelus')}<p class="small muted">Às 6h, 12h e 18h. ${pascal ? 'No Tempo Pascal reza-se o Regina Caeli em lugar do Angelus.' : 'Do domingo da Páscoa até o sábado depois de Pentecostes, reza-se o Regina Caeli.'}</p>`],
      noite: ['Noite: exame de consciência', 'lua', () => `<div class="links small"><a href="#consciencia" id="exCompleto">Perguntas para o exame: Consciência</a></div>
        <p>Ponha-se na presença de Deus, agradeça o dia, peça luz e recorde com calma o que fez, disse, pensou e deixou de fazer. Depois peça perdão.</p>
        <div>${comuns('noite')}</div>${varias(['contricao', 'adormecer', 'inmanus'])}${terminei('exame')}`],
      completas: ['Completas', 'vela', () => noturno('orCompletas')],
    };
    const doDia = v => parte(v, DIA[v][0], DIA[v][1], pilha(DIA[v][2]()), v === 'completas' ? 'completas' : 'or-' + v);
    const cabeca = (v, titulo, corpo) => `<div class="folio stack-lg larga or-momento" id="or-${v}"><div class="stack"><p class="small muted">${esc(mom[0])}</p><span class="rubrica">${esc(titulo)}</span></div>${corpo}</div>`;
    const momento = atual === 'terco'
      ? cabeca('terco', mom[1], `<p>${esc(mom[2])}</p><div><a class="btn primario grande" href="${esc(mom[3])}">${esc(mom[4])}</a></div>`)
      : atual === 'completas' ? cabeca('completas', 'Completas', `<div><button type="button" class="btn primario grande" data-rezar>Rezar as Completas</button></div><div>${bloco('completas', 'Completas de hoje', 'vela', noturno('orCompletas'))}</div>`)
        : cabeca(atual, DIA[atual][0], DIA[atual][2]());

    tela.innerHTML = `
  <div class="stack-lg">
    <div class="stack">${aberturaHTML('oracoes', 'Orações', 'O ritmo do dia')}
      <nav class="saltos" id="orSaltos" aria-label="Ir para">${[['manha', 'Manhã'], ['angelus', pascal ? 'Regina Caeli' : 'Angelus'], ['noite', 'Noite'], ['completas', 'Completas'], ['jaculatorias', 'Jaculatórias'], ['ladainhas', 'Ladainhas'], ['mesa', 'Bênção da mesa']].map(([v, l]) => `<button type="button" data-ir="${v}">${l}</button>`).join('')}</nav>
      ${segLang('langOr')}<a class="alvo" href="#oracoes/canto">Partituras do canto gregoriano ›</a></div>
    ${momento}
    <div class="folio stack larga"><span class="rubrica">Ao longo do dia</span><div>${['manha', 'angelus', 'noite', 'completas'].filter(v => v !== atual).map(doDia).join('')}</div></div>
    <div class="folio stack larga"><span class="rubrica">Para rezar</span><div>
      <div class="or-bloco" id="or-necessidades" hidden>${bloco('or-necessidades', 'Conforme a necessidade', 'coracao', '<div id="orNec"></div>')}</div>
      ${parte('marianas', 'Nossa Senhora', 'lirio', pilha(oracaoHTML('salve') + `<div id="orMarianas">${espera}</div>`))}
      ${parte('defuntos', 'Defuntos e sacerdotes', 'calvario', pilha(`${oracaoHTML('requiem')}${Devocionario.deprofundis()}<div>${detHTML('rol', 'Por quem rezo', '<div id="rolCaixa">' + rolHTML() + '</div><p><button type="button" class="linkbtn" id="rolDoente">Alguém está doente? Junto de quem está doente ›</button></p>')}</div>${sep}<div id="or-sacerdotes">${oracaoHTML('sacerdotes')}</div>`))}
      ${parte('vida', 'Na vida e na morte', 'lampada', Vida.det('dia', 'Um dia cristão') + Vida.det('doentes', 'Junto de quem está doente') + Vida.det('morte', 'Preparação para a morte'))}
      ${parte('comunhao', 'Comunhão espiritual', 'hostia', Devocionario.comunhaoFolio())}
      ${parte('jaculatorias', 'Jaculatórias', 'dardo', `<p class="small muted">Orações curtas, para repetir ao longo do dia.</p><ul class="jac">${JACULATORIAS.map(j => `<li>${esc(j)}</li>`).join('')}</ul>`)}
      ${parte('ladainhas', 'Ladainhas', 'rosa', `<div id="orLadainhas">${espera}</div>`)}
      ${parte('mesa', 'Bênção da mesa', 'pao', `<div id="orMesa">${espera}</div>`, 'mesa')}
    </div></div>
    <p class="small muted">As indulgências seguem hoje o <i>Enchiridion Indulgentiarum</i>; as contagens em dias da antiga <i>Raccolta</i> são históricas.
      Latim: Divinum Officium (licença MIT) e Wikisource latina (domínio público). Português: tradução de apoio do app.</p>
  </div>`;

    const q = s => tela.querySelector(s), raiz = tela.firstElementChild;
    tela.querySelectorAll('[data-terminei]').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.terminei, chaveDia = 'roteiro:' + iso(id === 'exame' ? noiteDe() : HOJE());   /* até as 3h, a noite é a de ontem */
      const m = store.obj(chaveDia); m[id] = true; store.set(chaveDia, m);
      location.hash = '#hoje';
    }));
    q('#exCompleto').addEventListener('click', () => store.set('consParte', 'exame'));
    ligarLang('langOr', renderOracoes);
    ligarRol();
    Vida.preencher(tela);
    q('#rolDoente').addEventListener('click', () => {
      const d = q('[data-det="vida-doentes"]');
      for (let x = d; x; x = x.parentElement.closest('details')) abrir(x);
      d.querySelector('summary').focus({ preventScroll: true }); d.scrollIntoView({ block: 'start' });
    });
    ligarDetalhes(raiz);
    raiz.addEventListener('click', e => {
      const s = e.target.closest('summary'), d = s && s.parentElement;
      if (!d || d.open || !d.parentElement.classList.contains('or-bloco')) return;
      const y = s.getBoundingClientRect().top;
      fecharOutros(raiz, d);
      scrollBy({ top: s.getBoundingClientRect().top - y, behavior: 'instant' });
    });

    /* atalhos do topo e #oracoes/<parte>; se os textos ainda não chegaram, volta ao lugar quando chegarem */
    let pend = null;
    const ir = v => { const el = q('#or-' + v); if (!el || el.hidden) return; mostrar(el); if (!ORAC) pend = v; };
    q('#orSaltos').addEventListener('click', e => { const b = e.target.closest('button[data-ir]'); if (b) ir(b.dataset.ir); });
    q('[data-rezar]')?.addEventListener('click', () => ir('completas'));
    if (alvo) {
      novArg = []; history.replaceState(null, '', '#oracoes');
      /* De profundis e comunhão: quem rola é Devocionario.oracoes */
      if (ABRIR[alvo] && alvo !== 'deprofundis' && alvo !== 'comunhao' && alvo !== 'necessidades') requestAnimationFrame(() => ir(alvo));
    }
    Devocionario.oracoes(alvo);

    carregarNec().then(d => {
      if (!raiz.isConnected) return;
      const html = necessidadesHTML(d, LANG); if (!html) return;
      q('#orNec').innerHTML = html; q('#or-necessidades').hidden = false;
      /* só depois das orações maiores: o que chega acima mudaria o lugar */
      if (alvo === 'necessidades') carregarOracoes().catch(() => {}).then(() => requestAnimationFrame(() => { if (raiz.isConnected) ir(alvo); }));
    }).catch(() => {});

    carregarOracoes().then(d => {
      if (!raiz.isConnected) return;
      q('#orCompletas').innerHTML = completasHTML(d, LANG);
      q('#orMarianas').innerHTML = marianasHTML(d, LANG);
      q('#orLadainhas').innerHTML = ladainhasHTML(d, LANG);
      q('#orMesa').innerHTML = mesaHTML(d, LANG);
      if (pend) { const el = q('#or-' + pend); pend = null; if (el) irPara(el.id); }
    }).catch(() => {
      if (!raiz.isConnected) return;
      const falha = '<p class="small muted">Não foi possível carregar essas orações. Abra o app uma vez com internet para guardá-las no aparelho.</p>';
      ['#orCompletas', '#orMarianas', '#orLadainhas', '#orMesa'].forEach(s => { q(s).innerHTML = falha; });
    });
  }
  return { desenhar };
})();
