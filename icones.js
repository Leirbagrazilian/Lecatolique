/* Família de ícones litúrgicos, desenhada para o app. ICONE('calice') devolve o SVG; ICONE.sinal('J') os miúdos do Calendário.
   Sempre ao lado do texto e com aria-hidden: o ícone nunca é a única informação.
   Grade 24x24, traço 1,5, ponta quadrada, sem preenchimento. Cada ícone: [traço, realce]; o realce toma --ic-a (icones.css). */
const ICONE = (() => {
  const D = {
    /* --- barra de baixo --- */
    sol: ['M2.75 17.25h18.5M8 21h8M7 17.25a5 5 0 0 1 10 0', 'M12 9.25V6.5M16.6 10.7l1.5-2.2M7.4 10.7L5.900 8.5M19.500 14.200l1.500-.600M4.500 14.200L3 13.600'],
    calice: ['M6 11.250h12c0 3.250-2.250 5.250-6 5.250S6 14.500 6 11.250zM12 16.500v4.750M7.250 21.250c3 0 4.750-1 4.750-3 0 2 1.750 3 4.750 3z', 'M12 3a2.750 2.750 0 1 0 .01 0zM6.750 5.750h-1M17.250 5.750h1M8.100 1.900l-.4-.4M15.900 1.900l.4-.4'],
    contas: ['M12 13.500h.01M14.490 11.540h.01M16.790 9.350h.01M18.460 6.700h.01M17.880 3.770h.01M15.130 2.290h.01M12 1.900h.01M8.850 2.300h.01M6.110 3.780h.01M5.540 6.720h.01M7.220 9.370h.01M9.530 11.550h.01', 'M12 16v6M9.500 18.250h5'],
    livro: ['M12 7C10 5.500 7 5 3.250 5.250V18c3.750-.25 6.750.25 8.750 1.750 2-1.500 5-2 8.750-1.750V5.250C17 5 14 5.500 12 7zM12 7v12.500', 'M6.250 9.250l2.750.500M6.250 12.750l2.750.500M17.750 9.250l-2.750.500M17.750 12.750l-2.750.500'],
    mais: ['M12 2.250L15.250 5.500 12 8.750 8.750 5.500zM12 15.250l3.250 3.250L12 21.750 8.750 18.500zM5.500 8.750L8.750 12 5.500 15.250 2.250 12zM18.500 8.750L21.750 12l-3.250 3.250L15.250 12z', ''],
    /* --- o ano da Igreja --- */
    calendario: ['M3.750 5.250h16.500v15.500H3.750zM3.750 9.750h16.500M8 3v4M16 3v4', 'M12 12.250v5.750M9.750 14.250h4.500'],
    chama: ['M12.750 5.750c.25 3 4 4.750 4 9a4.750 4.750 0 0 1-9.500 0c0-2.250 1-3.500 2-4.750.5 1 1 1.500 1.750 1.750-.25-2.500.25-4.250 1.750-6z', 'M20.200 15.750l1.250.400M20.200 10.250l1.250-.400M17 5.750l.75-1.100M12 2.900V2M7 5.750l-.75-1.100M3.800 10.250l-1.250-.400M3.800 15.750l-1.250.400M17 20.250l.75 1.100M7 20.250l-.75 1.100'],
    cinzas: ['M3.250 11.750h17.500c0 5-3.500 7.500-8.750 7.500s-8.750-2.500-8.750-7.500zM8.500 21.750h7', 'M12 9V2.750M9.750 5h4.500'],
    peixe: ['M21 7c-5 9.500-13 11.500-18.250 5C8 5.500 16 7.500 21 17z', 'M7 11.250h.01'],
    /* --- vida interior e estudo --- */
    coracao: ['M12 21.250C6.250 17 4 14.500 4 11.500 4 9.250 5.500 7.750 7.500 7.750c2 0 3.500 1 4.500 2.750 1-1.750 2.500-2.750 4.500-2.750 2 0 3.500 1.500 3.500 3.750 0 3-2.250 5.500-8 9.750zM13.500 14.250L15 13', 'M12 7.500V2M9.750 4.250h4.500'],
    chaves: ['M6.750 17.250L19.250 4.750M18.500 5.500l2.250 2.250M15.750 8.250L18 10.500M17.250 17.250L4.750 4.750M5.500 5.500L3.250 7.750M8.250 8.250L6 10.500', 'M5 16.500a2.500 2.500 0 1 0 .01 0zM19 16.500a2.500 2.500 0 1 0 .01 0z'],
    caderno: ['M5.250 3.250h13.500v17.500H5.250zM8.750 3.250v17.500M12 11.750h3.500M12 15h3.500', 'M12 7.250h3.500'],
    pena: ['M3.750 15.250h8.500v5.500h-8.500zM2.750 20.750h10.500', 'M8 15C9 9 13 4 20.750 2.750c-.25 6.500-4 10.250-9.750 11.250M8 15l7.500-7.500'],
    biblia: ['M18.750 16.750V3.250H7.250a2 2 0 0 0-2 2v13.500a2 2 0 0 0 2 2h11.500v-4H7.250a2 2 0 0 0-2 2', 'M12 6v7.500M9.500 8.500h5'],
    ajustes: ['M12 7h9M12 17h9M6 3.750L9.250 7 6 10.250 2.750 7z', 'M6 13.750L9.250 17 6 20.250 2.750 17zM6 17h.01'],
    lupa: ['M10.250 3.750a6.500 6.500 0 1 0 .01 0zM15.250 15.250l5.500 5.500', ''],
    /* --- orações --- */
    estrela: ['M4 21h16', 'M12 2.300L10.340 7.940 4.700 9.600l5.640 1.660L12 16.900l1.660-5.640L19.300 9.600l-5.640-1.660z'],
    sino: ['M6 17.500c1.500-2 1.750-4 1.750-6.500 0-3.250 1.750-5.250 4.250-5.250s4.250 2 4.250 5.250c0 2.500.25 4.500 1.750 6.500M4.500 17.500h15M8.250 3h7.500M12 3v2.500', 'M12 18v3.250M11 21.250h2'],
    lua: ['M12.500 3.750a8.750 8.750 0 1 0 8 11.500 8 8 0 0 1-8-11.500z', 'M18.500 3v5M16 5.500h5'],
    vela: ['M10 9.750h4v7.500h-4zM5.750 17.250h12.500c-.5 2.500-1.750 3.750-3.750 3.750h-5c-2 0-3.250-1.250-3.750-3.750z', 'M12 1.750c1.750 2 1.750 3.750 0 5-1.750-1.250-1.750-3 0-5z'],
    dardo: ['M6 18l9-9M6 18H3.250M6 18v2.750M9.750 14.250H6.500M9.750 14.250v3.250', 'M20.750 3.250L13 5.750 18.250 11z'],
    rosa: ['M16.170 6.460A4.550 4.550 0 0 0 7.830 6.460 4.550 4.550 0 0 0 5.250 14.390 4.550 4.550 0 0 0 12 19.300 4.550 4.550 0 0 0 18.750 14.390 4.550 4.550 0 0 0 16.170 6.460zM7.830 6.460l1.200 1.650M5.250 14.390l1.950-.630M12 19.300v-2.050M18.750 14.390l-1.950-.630M16.170 6.460l-1.200 1.650', 'M12 9.950a2.250 2.250 0 1 0 .01 0z'],
    pao: ['M4.250 17.750C2.250 12.250 6 7.500 12 7.500s9.750 4.750 7.750 10.250zM2.750 21h18.500', 'M12 10.250v4.750M9 12.250h6'],
    /* --- devoções --- */
    espada: ['M12 20.500C6.250 16.500 4 14.250 4 11.500c0-2.250 1.500-3.750 3.500-3.750s3.500 1 4.500 2.750c1-1.750 2.500-2.750 4.500-2.750s3.500 1.500 3.500 3.750c0 2.750-2.250 5-8 9z', 'M21.250 2.750l-7.500 7.500M16.750 3.750l3.500 3.500M7 17l-3.250 3.250'],
    lirio: ['M9.750 14.250C9.750 10 7.750 7.750 5.500 7.750c-2.750 0-3.250 3.500-.75 4M14.250 14.250c0-4.250 2-6.500 4.250-6.500 2.750 0 3.250 3.500.75 4M7.750 14.250h8.500M10 14.250c0 2.750-1.250 4.500-3.500 5.250M14 14.250c0 2.750 1.250 4.500 3.500 5.250M12 14.250v7.250', 'M12 2.250C9.250 5.250 9 8.250 10.250 11.750h3.500C15 8.250 14.750 5.250 12 2.250z'],
    monograma: ['M5 21V10l7 8.250L19 10v11M2.750 21h4.500M16.750 21h4.500', 'M12 14.500V2.500M9 5.750h6'],
    calvario: ['M8.750 14.750h6.500M6 18h12M3.250 21.250h17.500', 'M12 14V2.500M7.250 6.750h9.500'],
    concha: ['M10.250 18.400L3.850 12.260A2.700 2.700 0 0 1 5.360 7.340 2.700 2.700 0 0 1 9.460 4.020 2.700 2.700 0 0 1 14.540 4.020 2.700 2.700 0 0 1 18.640 7.340 2.700 2.700 0 0 1 20.150 12.260L13.750 18.400M8.250 21v-2.600h7.500V21z', 'M6.200 8.750L10.900 16M9.750 5.500l1.750 10M14.250 5.500l-1.750 10M17.800 8.750L13.100 16'],
    globo: ['M12 8.250a6.500 6.500 0 1 0 .01 0zM5.750 13.250h12.500M12 13.250v8', 'M12 8V1.750M9.750 4h4.500'],
    coroa: ['M4.250 18.250L3 9.500l5 3.750 4-6 4 6 5-3.750-1.250 8.750zM4.500 21.500h15', 'M12 4.750V1.500M10.500 3h3'],
    /* --- partes da Missa --- */
    aspersorio: ['M3.750 12.750h11.500l-1.500 8.500h-8.500zM10 12.500l6-6', 'M17.750 2.500a2.250 2.250 0 1 0 .01 0zM20.750 9.500v.750M17.500 11.250v.750'],
    altar: ['M2.750 11.250h18.500M4.750 11.250v10h14.500v-10M4.750 15h14.500M6 8.500v2M18 8.500v2M6 5.250v.5M18 5.250v.5', 'M12 10.500V2.500M9.500 5.250h5'],
    estante: ['M12 6.750C10 5.500 7.500 5 4 5.250l-1 9c3.750-.25 7 .25 9 1.500 2-1.250 5.250-1.750 9-1.500l-1-9c-3.500-.25-6 .25-8 1.500zM12 6.750V21M8 21.250h8', 'M7 9l2 .350M6.750 11.750l2.250.350M17 9l-2 .350M17.250 11.750l-2.250.350'],
    pergaminho: ['M6.500 5.500v13M17.500 5.500v13M4.250 3h15.500v2.500H4.250zM4.250 18.500h15.500V21H4.250z', 'M9.500 9.500h5M9.500 12.500h5M9.500 15.500h2'],
    evangelho: ['M12 11.500c-2-1.500-5-2-8.750-1.750V20c3.750-.25 6.750.25 8.750 1.500 2-1.250 5-1.750 8.750-1.500V9.750C17 9.500 14 10 12 11.500zM12 11.500v9.750', 'M12 8V1.750M9.750 4h4.500'],
    trindade: ['M12 3.250A8.660 8.660 0 0 1 3.340 18.250 8.660 8.660 0 0 1 20.660 18.250 8.660 8.660 0 0 1 12 3.250z', ''],
    jarro: ['M9 2.750h6l-1 3.500c2 1.250 2.750 2.750 2.750 4.500 0 1.500-.75 2.750-1.750 3.500H9c-1-.75-1.750-2-1.750-3.500 0-1.750.75-3.250 2.750-4.500zM15 3.750c4 0 4.750 3.500 2 6', 'M3.250 17.250h17.500c-.75 2.500-2.250 3.750-5 3.750h-7.500c-2.750 0-4.250-1.250-5-3.750z'],
    galhetas: ['M2.750 21.250h18.500M5.750 4.250h2.500v5c2 1 2.750 2.750 2.750 4.750 0 1.750-.75 3.250-1.750 4.250h-4.500C3.750 17.250 3 15.750 3 14c0-2 .75-3.750 2.750-4.750zM15.750 4.250h2.500v5C20.250 10.250 21 12 21 14c0 1.750-.75 3.250-1.750 4.250h-4.500C13.750 17.250 13 15.750 13 14c0-2 .75-3.750 2.750-4.750z', 'M4.500 13.750h5'],
    campainha: ['M5.500 18.500c1.750-2 1.500-4 2-6 .5-2.500 2-3.750 4.500-3.750s4 1.250 4.500 3.750c.5 2 .25 4 2 6zM12 8.500v-6M10.500 2.500h3', 'M12 19.250v2'],
    hostia: ['M12 5.750a6.250 6.250 0 1 0 .01 0z', 'M12 8.750v6.500M9.500 11h5M12 3.200V2.250M12 21.750v-.95M20.800 12h.95M2.250 12h.95M18.220 5.780l.67-.67M5.110 18.890l.67-.67M18.220 18.220l.67.67M5.110 5.110l.67.67'],
    fracao: ['M10.200 3.500A6.750 6.750 0 0 0 9.300 17zM13.800 3.500A6.750 6.750 0 0 1 14.700 17z', 'M4 21h16'],
    ciborio: ['M6 12.250h12c0 3.500-2.250 5.250-6 5.250s-6-1.750-6-5.250zM12 17.500v3.500M8 21.250h8M6.750 9.750c.25-2.500 2.250-4 5.250-4s5 1.500 5.250 4z', 'M12 5.250v-3.500M10.500 3h3'],
    bencao: ['M8.500 3.250h7L13.400 10.600l7.350-2.100v7l-7.350-2.100 2.100 7.350h-7l2.100-7.350-7.350 2.100v-7l7.350 2.100z', ''],
    neuma: ['M2.750 5.250h18.500M2.750 9.750h18.500M2.750 14.250h18.500M2.750 18.750h18.500', 'M6 10.500h3.500v3.500h-3.500zM12 6h3.500v3.500h-3.500zM15.500 6v7.500'],   /* pauta de quatro linhas e nota quadrada: canto */
    lampada: ['M12 1.500a1.250 1.250 0 1 0 .01 0zM11 4.250C10.500 8 8.500 10.500 5.750 13M13 4.250c.5 3.750 2.500 6.250 5.250 8.750M5 13.250h14M6.250 13.250c0 3.500 2 5.500 5.750 5.500s5.750-2 5.750-5.500M12 18.750v2.500M9.500 21.250h5', 'M12 6.750c1.600 1.750 1.600 3 0 4-1.600-1-1.600-2.250 0-4z']
  };
  /* Sinais miúdos do Calendário, na grade 12x12 (13px na tela). A letra é a que renderCalendario() escreve em .mk */
  const S = {
    J: 'M1.250 5.750h9.500c0 3-1.750 4.500-4.750 4.500s-4.750-1.500-4.750-4.500zM6 3.500v-2.750M4.750 2h2.500',      /* escudela: jejum */
    T: 'M6 10.750V2M2.750 2.500L6 5.250l3.250-2.750M2.750 6L6 8.750 9.250 6',                    /* espiga: Quatro Têmporas */
    V: 'M4.250 5.250h3.500v5.250h-3.500zM6 3v-2M2.500 10.750h7',                                              /* vela: vigília */
    G: 'M6 1.500v9M1.500 6h9M4.500 1.250h3M4.500 10.750h3M1.250 4.500v3M10.750 4.500v3',            /* cruz: dia santo de guarda */
    N: 'M6.750 1c.25 2.250 2.750 3 2.750 6a3.500 3.500 0 0 1-7 0c0-1.600.75-2.600 1.500-3.400.25.800.600 1.150 1.100 1.400C4.950 3.300 5.500 2 6.750 1z'  /* chama: novena */
  };
  const SINAIS = [['J', 'jejum'], ['T', 'Têmporas'], ['V', 'vigília'], ['G', 'dia santo de guarda'], ['N', 'começa uma novena']];
  const APELIDO = { missa: 'calice', rosario: 'contas', oracoes: 'livro', hoje: 'sol' };
  const ICONE = (n, classe) => {
    n = APELIDO[n] || n; const d = D[n]; if (!d) return '';
    return `<svg class="ic${classe ? ' ' + classe : ''}" data-ic="${n}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${d[0]}"/>${d[1] ? `<path class="ic-a" d="${d[1]}"/>` : ''}</svg>`;
  };
  ICONE.sinal = l => S[l] ? `<svg class="ic-s" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="${S[l]}"/></svg>` : '';
  ICONE.nomes = Object.keys(D);
  ICONE.missa = ICONE('missa');   /* usado no atalho do Hoje */

  /* ---- Onde entram. As telas são redesenhadas por innerHTML; em vez de espalhar chamadas pelos modelos, um observador
     põe o ícone antes da primeira pintura (microtarefa), uma vez por elemento. ---- */
  const posto = new WeakSet();
  const por = (el, nome, onde) => {
    if (!el || posto.has(el) || !D[APELIDO[nome] || nome]) return;
    posto.add(el);
    const velho = el.querySelector(':scope>svg');
    if (velho) velho.outerHTML = ICONE(nome); else { el.insertAdjacentHTML(onde || 'afterbegin', ICONE(nome)); el.classList.add('com-ic'); }
  };
  const MAIS = { busca: 'lupa', 'devocoes/viasacra': 'calvario', caminho: 'concha', calendario: 'calendario', novena: 'chama', jejum: 'cinzas', devocoes: 'coracao', consciencia: 'chaves', caderno: 'caderno', formacao: 'pena', biblia: 'biblia', preferencias: 'ajustes', caminho: 'concha' };
  const ORAR = { manha: 'estrela', angelus: 'sino', noite: 'lua', completas: 'vela', jaculatorias: 'dardo', ladainhas: 'rosa', mesa: 'pao' };
  const PARTE = {
    'm-introito': 'altar', 'm-gloria': 'estrela', 'm-coleta': 'estante', 'm-epistola': 'pergaminho', 'm-evangelho': 'evangelho', 'm-credo': 'trindade', 'm-lavapes': 'jarro', 'm-ofertorio': 'galhetas',
    'm-prefacio': 'campainha', 'm-canon': 'hostia', 'm-pater': 'pao', 'm-agnus': 'fracao', 'm-comunhao': 'ciborio', 'm-conclusao': 'bencao', 'm-trasladacao': 'lampada',
    'm-p-Introitus': 'altar', 'm-p-Oratio': 'estante', 'm-p-Lectio': 'pergaminho', 'm-p-Graduale': 'livro', 'm-p-Evangelium': 'evangelho', 'm-p-Offertorium': 'galhetas', 'm-p-Secreta': 'estante', 'm-p-_prefacio': 'campainha', 'm-p-Communio': 'ciborio', 'm-p-Postcommunio': 'estante',
    'm-n-leituras': 'evangelho', 'm-n-iniciais': 'altar', 'm-n-palavra': 'estante', 'm-n-eucaristia': 'calice', 'm-n-comunhao': 'ciborio', 'm-n-finais': 'bencao', 'm-n-arquivo': 'caderno'
  };
  const rito = t => /cinza/i.test(t) ? 'cinzas' : /vela|vigília/i.test(t) ? 'vela' : /paixão/i.test(t) ? 'calvario' : 'aspersorio';
  const todos = (sel, fn) => document.querySelectorAll(sel).forEach(fn);
  function fixos() {
    for (const [h, n] of [['hoje', 'sol'], ['missa', 'calice'], ['rosario', 'contas'], ['oracoes', 'livro']]) por(document.querySelector(`.bottombar a[href="#${h}"]`), n);
    por(document.getElementById('maisBtn'), 'mais');
    todos('#maisSheet .mais-lista a', a => por(a, MAIS[a.hash.slice(1)]));
  }
  function telas() {
    todos('#orSaltos button[data-ir]', b => por(b, b.dataset.ir === 'angelus' && /Regina/.test(b.textContent) ? 'coroa' : ORAR[b.dataset.ir]));
    por(document.querySelector('#orSaltos>a[href="#oracoes/canto"]'), 'neuma');
    todos('#mIndice a[data-alvo]', a => por(a, PARTE[a.dataset.alvo] || (a.dataset.alvo === 'm-rito' ? rito(a.textContent) : '')));
    /* Hoje */
    por(document.getElementById('bibAtalho'), 'biblia');
    /* Devoções */
    todos('#v-devocoes .row a.btn', a => por(a, a.hash === '#caminho' ? 'concha' : 'calvario'));
    por(document.querySelector('#coroaFolio summary'), 'espada');
    por(document.querySelector('#visitaFolio summary'), 'hostia');
    const v = document.getElementById('v-devocoes');
    if (v) for (const [id, n] of [['montOr', 'monograma'], ['sSextas', 'coracao'], ['sSabados', 'lirio']]) {
      const e = v.querySelector('#' + id), f = e && e.closest('.folio'); if (f) por(f.querySelector('.rubrica'), n);
    }
    por(document.querySelector('#v-devocoes .stack-lg>.secao>.rubrica'), 'globo');
    /* Jejum */
    todos('#v-jejum .regras dt', dt => { const n = { Jejum: 'cinzas', 'Abstinência de carne': 'peixe', 'Jejum eucarístico': 'hostia' }[dt.textContent]; if (n) por(dt, n); });
    /* Calendário */
    todos('#v-calendario a.alvo[href="#novena"]', a => por(a, 'chama'));
    calendario();
  }
  /* Calendário: sinais no lugar das letras (o nome por extenso continua no aria-label do dia) e legenda curta só do que há no mês */
  function calendario() {
    const g = document.getElementById('calGrid'); if (!g || posto.has(g)) return;
    posto.add(g);
    const ha = new Set();
    g.querySelectorAll('.mk').forEach(m => { const l = m.textContent.trim(); if (!l) return; m.innerHTML = l.split(' ').map(x => (ha.add(x), ICONE.sinal(x) || x)).join(''); });
    const quais = SINAIS.filter(([l]) => ha.has(l));
    if (quais.length) g.parentElement.insertAdjacentHTML('afterend', `<p class="cal-sinais">${quais.map(([l, t]) => `<span>${ICONE.sinal(l)}${t}</span>`).join('')}</p>`);
    todos('#calLeg .legend b.vr', b => { const s = ICONE.sinal(b.textContent.trim()); if (s) b.innerHTML = s; });
  }
  if (typeof document !== 'undefined' && document.querySelector) {
    fixos();
    const main = document.querySelector('main');
    if (main) new MutationObserver(telas).observe(main, { childList: true, subtree: true });
  }
  return ICONE;
})();
