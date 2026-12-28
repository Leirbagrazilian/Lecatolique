/* === Dados da Missa nova: calendário e referências das leituras ===
   Rito romano atual (Calendário Romano Geral) com o próprio do Brasil. Nada aqui se mistura com o calendário de 1962.
   Só fatos: nomes, graus, cores, datas e referências bíblicas. Nenhum texto litúrgico, oração, refrão ou tradução.
   novusDoDia(data) → { iso, nome, nomeLa, grau, cor, tempo, semana, cicloDominical, cicloFerial, facultativas: [nome],
     leituras: [{ tipo: 'primeira|salmo|segunda|evangelho', ref, rotulo? }], fontes: [texto],
     missas?: [{ nome, leituras }] (dias de várias Missas; `leituras` é a do dia), nota? }
   `ref` é null quando a referência não pôde ser conferida. " ou " separa opções (forma breve inclusive).
   Salmos: número da Vulgata, como no lecionário, com o hebraico entre parênteses: Sl 121(122).
   Só declarações, sem DOM. ARQUIVO GERADO por tools/novus/montar.js: mude tools/novus/motor.js ou santos.txt e gere de novo. */
const NV_FONTES = ['Calendário Romano Geral: normas do Ano Litúrgico e decretos até novembro de 2025, conferidos com romcal (MIT) e Liturgical Calendar API (Apache 2.0)',
  'Próprio do Brasil: romcal, que cita o Diretório Litúrgico de 2025; graus conferidos em parte',
  'Referências das leituras: Ordo Lectionum Missae (1981), pela Liturgical Calendar API (Apache 2.0). O Lecionário da CNBB pode trazer versículos ligeiramente diferentes'];
/*DADOS*/

/* ---------- datas (sempre ao meio-dia local, para o horário de verão não mudar o dia) ---------- */
const nvData = (a, m, d) => new Date(a, m - 1, d, 12);
const nvMais = (dt, n) => nvData(dt.getFullYear(), dt.getMonth() + 1, dt.getDate() + n);
const nvDif = (a, b) => Math.round((a - b) / 864e5);
const nvISO = dt => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
const nvDomingo = dt => nvMais(dt, (7 - dt.getDay()) % 7); // domingo no próprio dia ou depois
function nvPascoa(a) {
  const g = a % 19, c = Math.floor(a / 100), h = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30,
    i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11)),
    j = (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7, l = i - j, m = 3 + Math.floor((l + 40) / 44);
  return nvData(a, m, l + 28 - 31 * Math.floor(m / 4));
}
const nvAdvento = a => nvDomingo(nvData(a, 11, 27));
/* datas móveis do ano civil, já com as transferências do Brasil */
let nvAnoGuardado = null;
function nvAno(a) {
  if (nvAnoGuardado && nvAnoGuardado.a === a) return nvAnoGuardado;
  const P = nvPascoa(a), ep = nvDomingo(nvData(a, 1, 2)), natal = nvData(a, 12, 25), ramos = nvMais(P, -7), sc = nvMais(P, 68);
  const impedida = (dt, ate, para) => dt >= ramos && dt <= ate ? para : dt.getDay() ? dt : nvMais(dt, 1);
  const jb = nvData(a, 6, 24), finados = nvData(a, 11, 2);
  return nvAnoGuardado = {
    a, P, ep, natal, ramos, cinzas: nvMais(P, -46),
    batismo: nvMais(ep, ep.getDate() >= 7 ? 1 : 7),
    pent: nvMais(P, 49), cristoRei: nvMais(nvAdvento(a), -7), advento: nvAdvento(a),
    familia: natal.getDay() ? nvDomingo(nvData(a, 12, 26)) : nvData(a, 12, 30),
    jose: impedida(nvData(a, 3, 19), P, nvMais(ramos, -1)),
    anunciacao: impedida(nvData(a, 3, 25), nvMais(P, 7), nvMais(P, 8)),
    joao: nvDif(jb, sc) ? jb : nvMais(jb, -1),
    pedro: nvDomingo(nvData(a, 6, 28)), assuncao: nvDomingo(nvData(a, 8, 15)),
    santos: finados.getDay() ? nvDomingo(nvData(a, 11, 1)) : nvData(a, 11, 1), finados
  };
}

/* ---------- tempo ---------- */
const NV_DIAS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
const NV_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const NV_MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
/* p = precedência (tabela dos dias litúrgicos: 1 Tríduo … 13 férias comuns); k = chave das leituras */
function nvTempo(dt) {
  const A = nvAno(dt.getFullYear()), s = dt.getDay(), m = dt.getMonth() + 1, dia = dt.getDate(), x = nvDif(dt, A.P);
  const r = (nome, tempo, semana, cor, grau, p, k) => ({ nome, tempo, semana, cor, grau, p, k });
  const naSemana = (n, de) => `${NV_DIAS[s]} da ${n}ª semana ${de}`;
  if (dt >= A.natal || dt <= A.batismo) {
    const N = (nome, grau, p, k) => r(nome, 'Natal', null, 'w', grau, p, k);
    if (m === 12) {
      if (dia === 25) return N('Natal do Senhor', 'solenidade', 2, 'Christmas');
      if (!nvDif(dt, A.familia)) return N('Sagrada Família de Jesus, Maria e José', 'festa', 5, 'HolyFamily');
      return N(`${dia - 24}º dia na Oitava do Natal`, 'feria', 9, 'ChristmasWeekdayDec' + dia);
    }
    if (dia === 1) return N('Santa Maria, Mãe de Deus', 'solenidade', 3, 'MaryMotherOfGod');
    if (!nvDif(dt, A.ep)) return N('Epifania do Senhor', 'solenidade', 2, 'Epiphany');
    if (!nvDif(dt, A.batismo)) return N('Batismo do Senhor', 'festa', 5, 'BaptismLord');
    if (dt < A.ep) return N(`${NV_DIAS[s]} do Tempo do Natal, antes da Epifania`, 'feria', 13, 'ChristmasWeekdayJan' + dia);
    return N(`${NV_DIAS[s]} depois da Epifania`, 'feria', 13, 'DayAfterEpiphany' + NV_EN[s]);
  }
  if (dt >= A.advento) {
    const n = Math.floor(nvDif(dt, A.advento) / 7) + 1;
    if (!s) return r(`${n}º Domingo do Advento`, 'Advento', n, n === 3 ? 'p' : 'v', 'domingo', 2, 'Advent' + n);
    if (dia >= 17 && m === 12) return r(`${NV_DIAS[s]}, ${dia} de dezembro, ${n}ª semana do Advento`, 'Advento', n, 'v', 'feria', 9, 'AdventWeekdayDec' + dia);
    return r(naSemana(n, 'do Advento'), 'Advento', n, 'v', 'feria', 13, `AdventWeekday${n}${NV_EN[s]}`);
  }
  if (x >= -46 && x < 0) {
    const Q = (nome, semana, cor, grau, p, k) => r(nome, x >= -3 ? 'Tríduo Pascal' : 'Quaresma', semana, cor, grau, p, k);
    if (x === -46) return Q('Quarta-feira de Cinzas', null, 'v', 'feria', 2, 'AshWednesday');
    if (x < -42) return Q(`${NV_DIAS[s]} depois das Cinzas`, null, 'v', 'feria', 9, NV_EN[s] + 'AfterAshWednesday');
    if (x === -3) return Q('Quinta-feira Santa, Ceia do Senhor', 6, 'w', 'feria', 1, 'HolyThurs');
    if (x === -2) return Q('Sexta-feira da Paixão do Senhor', 6, 'r', 'feria', 1, 'GoodFri');
    if (x === -1) return Q('Sábado Santo e Vigília Pascal', 6, 'w', 'feria', 1, 'EasterVigil');
    if (x === -7) return Q('Domingo de Ramos e da Paixão do Senhor', 6, 'r', 'domingo', 2, 'PalmSun');
    if (x > -7) return Q(`${NV_DIAS[s]} da Semana Santa`, 6, 'v', 'feria', 2, ['', 'Mon', 'Tue', 'Wed'][s] + 'HolyWeek');
    const n = Math.floor((x + 42) / 7) + 1;
    if (!s) return Q(`${n}º Domingo da Quaresma`, n, n === 4 ? 'p' : 'v', 'domingo', 2, 'Lent' + n);
    return Q(naSemana(n, 'da Quaresma'), n, 'v', 'feria', 9, `LentWeekday${n}${NV_EN[s]}`);
  }
  if (x >= 0 && x <= 49) {
    const n = Math.floor(x / 7) + 1, T = (nome, grau, p, k, cor = 'w') => r(nome, 'Páscoa', x === 49 ? null : n, cor, grau, p, k);
    if (!x) return T('Domingo da Páscoa na Ressurreição do Senhor', 'solenidade', 1, 'Easter');
    if (x < 7) return T(`${NV_DIAS[s]} na Oitava da Páscoa`, 'solenidade', 2, NV_EN[s].slice(0, 3) + 'OctaveEaster');
    if (x === 42) return T('Ascensão do Senhor', 'solenidade', 2, 'Ascension');
    if (x === 49) return T('Domingo de Pentecostes', 'solenidade', 2, 'Pentecost', 'r');
    if (!s) return T(`${n}º Domingo da Páscoa`, 'domingo', 2, 'Easter' + n);
    return T(naSemana(n, 'da Páscoa'), 'feria', 13, `EasterWeekday${n}${NV_EN[s]}`);
  }
  const TC = 'Tempo Comum', dom = nvMais(dt, -s);
  /* antes da Quaresma conta-se do Batismo; depois de Pentecostes, para trás, de Cristo Rei = 34ª */
  const n = dt < A.cinzas ? Math.floor(nvDif(dt, nvMais(A.batismo, -A.batismo.getDay())) / 7) + 1 : 34 - nvDif(A.cristoRei, dom) / 7;
  if (x === 56) return r('Santíssima Trindade', TC, n, 'w', 'solenidade', 3, 'Trinity');
  if (x === 60) return r('Santíssimo Corpo e Sangue de Cristo', TC, n, 'w', 'solenidade', 3, 'CorpusChristi');
  if (x === 68) return r('Sagrado Coração de Jesus', TC, n, 'w', 'solenidade', 3, 'SacredHeart');
  if (n === 34 && !s) return r('Nosso Senhor Jesus Cristo, Rei do Universo', TC, n, 'w', 'solenidade', 3, 'ChristKing');
  if (!s) return r(`${n}º Domingo do Tempo Comum`, TC, n, 'g', 'domingo', 6, 'OrdSunday' + n);
  return r(naSemana(n, 'do Tempo Comum'), TC, n, 'g', 'feria', 13, `OrdWeekday${n}${NV_EN[s]}`);
}

/* ---------- santos ---------- */
const NV_GRAU = { s: ['solenidade', 3], F: ['festa', 5], f: ['festa', 7], M: ['memoria', 10], m: ['memoria-facultativa', 12] };
function nvSantos(dt) {
  const A = nvAno(dt.getFullYear()), md = nvISO(dt).slice(5), v = [];
  for (const l of NV_SANTOS.split('\n')) if (l.startsWith(md)) {
    const [, g, cor, k, nome] = l.split('|'), br = g.length > 1, [grau, p] = NV_GRAU[g.slice(-1)];
    v.push({ nome, cor, k, grau, p: p + (br && p < 12 ? 1 : 0) });
  }
  const s = (quando, nome, k, cor = 'w', p = 3) => { if (!nvDif(dt, quando)) v.push({ nome, cor, k, grau: 'solenidade', p }); };
  s(A.jose, 'São José, esposo de Nossa Senhora, padroeiro da Igreja', 'StJoseph');
  s(A.anunciacao, 'Anunciação do Senhor', 'Annunciation');
  s(A.joao, 'Natividade de São João Batista', 'NativityJohnBaptist');
  s(A.pedro, 'São Pedro e São Paulo, Apóstolos', 'StsPeterPaulAp', 'r');
  s(A.assuncao, 'Assunção de Nossa Senhora', 'Assumption');
  s(nvData(A.a, 10, 12), 'Nossa Senhora da Conceição Aparecida, padroeira do Brasil', 'Aparecida', 'w', 4);
  s(A.santos, 'Todos os Santos', 'AllSaints');
  s(A.finados, 'Comemoração de Todos os Fiéis Defuntos', 'AllSouls', 'v');
  s(nvData(A.a, 12, 8), 'Imaculada Conceição de Nossa Senhora', 'ImmaculateConception', 'w', 1.5); // no Brasil fica em 8/12 mesmo em domingo do Advento
  if (nvDif(dt, A.P) === 50) v.push({ nome: 'Nossa Senhora, Mãe da Igreja', cor: 'w', k: 'MaryMotherChurch', grau: 'memoria', p: 9.5 });
  if (nvDif(dt, A.P) === 69) v.push({ nome: 'Imaculado Coração de Maria', cor: 'w', k: 'ImmaculateHeart', grau: 'memoria', p: 10 });
  return v;
}

/* ---------- leituras ---------- */
/* memórias em que só algumas leituras são próprias: as outras são as da féria */
const NV_PARCIAL = { StsTimothyTitus: 'ps', StBarnabasAp: 'ps', StMartha: 'e', BeheadingJohnBaptist: 'e', OurLadyOfSorrows: 'e', GuardianAngels: 'e', ImmaculateHeart: 'e', MaryMotherChurch: 'pse' };
const NV_TIPO = { p: 'primeira', s: 'salmo', g: 'segunda', e: 'evangelho' };
let nvMapa = null;
function nvRefs(k, dominical, ferial) {
  if (!nvMapa) nvMapa = new Map(NV_LEITURAS.split('\n').map(l => { const i = l.indexOf('='); return [l.slice(0, i), l.slice(i + 1)]; }));
  const t = [k + '.' + dominical, k + '.' + ferial, k + '.' + ferial + dominical, k].map(x => nvMapa.get(x)).find(x => x !== undefined);
  if (t === undefined) return [];
  return t.split('~').map(x => {
    const [, tipo, rotulo, ref] = /^([psge])(?:\[(.*?)\])?:(.*)$/.exec(x);
    return { tipo: NV_TIPO[tipo], ref: ref || null, ...(rotulo ? { rotulo } : {}) };
  });
}
const NV_MISSAS = {
  Christmas: [['vigil', 'Missa da vigília'], ['night', 'Missa da noite'], ['dawn', 'Missa da aurora'], ['', 'Missa do dia']],
  HolyThurs: [['chrism', 'Missa do Crisma'], ['', 'Missa da Ceia do Senhor']],
  Easter: [['', 'Missa do dia'], ['evening', 'Missa da tarde']],
  Pentecost: [['vigil', 'Missa da vigília'], ['', 'Missa do dia']],
  NativityJohnBaptist: [['vigil', 'Missa da vigília'], ['', 'Missa do dia']],
  StsPeterPaulAp: [['vigil', 'Missa da vigília'], ['', 'Missa do dia']],
  Assumption: [['vigil', 'Missa da vigília'], ['', 'Missa do dia']],
  AllSouls: [['', 'Primeira Missa'], ['2', 'Segunda Missa'], ['3', 'Terceira Missa']]
};
const NV_NOTA = {
  EasterVigil: 'Durante o dia não se celebra a Missa. As leituras são as da Vigília Pascal, na noite do sábado para o domingo.',
  GoodFri: 'Hoje não se celebra a Missa. As leituras são as da celebração da Paixão do Senhor.',
  AllSouls: 'As leituras de Finados podem ser escolhidas entre várias; aqui estão as três séries do Ordo Lectionum Missae.',
  OurLadyOfGuadalupe: 'A referência do salmo próprio do Brasil não foi conferida e por isso não aparece.'
};

function novusDoDia(data) {
  if (typeof data === 'string') { const [a, m, d] = data.slice(0, 10).split('-').map(Number); data = nvData(a, m, d); }
  const dt = nvData(data.getFullYear(), data.getMonth() + 1, data.getDate()), A = nvAno(dt.getFullYear());
  const t = nvTempo(dt), anoLit = dt >= A.advento ? A.a + 1 : A.a;
  const dominical = 'CAB'[anoLit % 3], ferial = anoLit % 2 ? 'I' : 'II';
  let santos = nvSantos(dt).sort((a, b) => a.p - b.p);
  const memorias = santos.filter(s => s.grau === 'memoria');
  /* duas memórias obrigatórias no mesmo dia: as duas ficam facultativas (Mãe da Igreja prevalece) */
  if (memorias.length > 1 && memorias[0].p >= 10) memorias.forEach(s => { s.p = 12; s.grau = 'memoria-facultativa'; });
  santos.sort((a, b) => a.p - b.p);
  const vence = santos[0] && santos[0].p < t.p && santos[0].grau !== 'memoria-facultativa' ? santos[0] : null;
  const dia = vence || t;
  /* memórias só cabem em féria: comuns (13) ou, como facultativas, as da Quaresma, de 17 a 24/12 e da Oitava do Natal (9) */
  const cabem = !vence && (t.p === 13 || t.p === 9) && t.grau === 'feria';
  const facultativas = cabem ? santos.filter(s => /^memoria/.test(s.grau)).map(s => s.nome) : [];
  if (cabem && dt.getDay() === 6 && t.tempo === 'Tempo Comum') facultativas.push('Nossa Senhora no sábado');
  const daFeria = nvRefs(t.k, dominical, ferial);
  let leituras, missas;
  if (vence && vence.grau === 'memoria') {
    const partes = NV_PARCIAL[vence.k] || '', prop = partes ? nvRefs(vence.k, dominical, ferial) : [];
    const tem = l => partes.includes(l.tipo[0] === 's' && l.tipo !== 'salmo' ? 'g' : l.tipo[0]);
    leituras = daFeria.map(l => tem(l) && prop.find(x => x.tipo === l.tipo) || l);
  } else {
    leituras = vence ? nvRefs(vence.k, dominical, ferial) : daFeria;
    /* festa do Senhor fora de domingo: uma só leitura antes do Evangelho, à escolha */
    if (dia.grau === 'festa' && dt.getDay()) {
      const a = leituras.find(l => l.tipo === 'primeira'), b = leituras.find(l => l.tipo === 'segunda');
      if (a && b) leituras = leituras.filter(l => l !== b).map(l => l === a ? { ...a, ref: `${a.ref} ou ${b.ref}` } : l);
    }
    if (NV_MISSAS[dia.k]) missas = NV_MISSAS[dia.k].map(([x, nome]) => ({ nome, leituras: nvRefs(dia.k + (x && '_' + x), dominical, ferial) }));
  }
  return {
    iso: nvISO(dt), nome: dia.nome, nomeLa: NV_LATIM[dia.k] || null, grau: dia.grau, cor: dia.cor, tempo: t.tempo, semana: t.semana,
    cicloDominical: dominical, cicloFerial: ferial, facultativas, leituras, ...(missas ? { missas } : {}),
    ...(NV_NOTA[dia.k] ? { nota: NV_NOTA[dia.k] } : {}), fontes: NV_FONTES
  };
}
