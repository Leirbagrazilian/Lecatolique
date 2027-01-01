/* =====================================================================
   MISSAL ROMANO DE 1962 — aba #missa
   Latim: dados do projeto Divinum Officium (licença MIT), gerados por
   tools/missal/gerar_missal.py. Português: tradução de apoio, não oficial.
   Depende do script principal (index.html): $, esc, store, diaLiturgico,
   datas, SANTORAL, ORACOES, chave, iso, fromIso, add, diff, same, D, HOJE...
   Leia CLAUDE.md (seção Missal) antes de alterar.
   ===================================================================== */

const MISSAL = { la: null, pt: { T: {}, S: {} }, ordo: null, laOrdo: null, kal: null, carregando: null, erro: null };
const ARQ_MISSAL = ['la-tempora', 'la-sancti', 'la-ordo', 'kalendarium', 'ordinario', 'pt-tempora', 'pt-sancti', 'comemoracoes'];

function carregarMissal() {
  if (MISSAL.carregando) return MISSAL.carregando;
  const get = n => fetch('data/missal/' + n + '.json').then(r => { if (!r.ok) throw new Error(n + ': ' + r.status); return r.json(); });
  const opcional = n => get(n).catch(() => ({}));
  MISSAL.carregando = Promise.all([get('la-tempora'), get('la-sancti'), get('la-ordo'), get('kalendarium'), get('ordinario'), opcional('pt-tempora'), opcional('pt-sancti'), opcional('comemoracoes')])
    .then(([t, s, lo, k, o, pt, ps, com]) => { MISSAL.erro = null; MISSAL.la = { T: t, S: s }; MISSAL.laOrdo = lo; MISSAL.kal = k; MISSAL.ordo = o; MISSAL.pt = { T: pt, S: ps }; MISSAL.com = com; })
    .catch(e => { MISSAL.erro = e; MISSAL.carregando = null; throw e; });
  return MISSAL.carregando;
}

/* ---------- Preferências ---------- */
/* Lidas na primeira abertura da aba: este arquivo carrega antes do script principal (store). */
let missaDia = null;                                   /* data escolhida (null = hoje) */
let MLANG = null;                                      /* la | pt | ambos */
let mModo = null;                                      /* completa | proprio */
let mRub = null;                                       /* mostrar rubricas */
let mOpcao = {};                                       /* escolha entre várias Missas no mesmo dia */
let mOptAberto = false;                                /* folha "Opções" aberta (reabre depois de redesenhar) */
function lerPreferenciasMissa() {
  if (MLANG !== null) return;
  MLANG = store.get('missaLang', 'ambos'); mModo = store.get('missaModo', 'completa'); mRub = store.get('missaRub', true);
}

/* ---------- Data -> Missa ---------- */
const pad2 = n => String(n).padStart(2, '0');

/* Chave do Próprio do Tempo (nomes do Divinum Officium) ou null nos dias do Santoral do Natal */
function chaveTempora(dt) {
  const y = dt.getFullYear(), k = datas(y), wd = dt.getDay(), m = dt.getMonth() + 1, d = dt.getDate();
  if (dt >= k.adv1 && dt < k.natal) return 'Adv' + (Math.floor(diff(k.adv1, dt) / 7) + 1) + '-' + wd;
  /* 25 a 28/12: festas dos santos do Natal (Santoral). 29, 30 e 31/12: dias 5, 6 e 7 da oitava (Tempora/Nat29..Nat31, 2ª classe
     nas rubricas de 1960), com o santo do dia só comemorado. Domingo na oitava: Nat1-0. */
  if (m === 12 && d >= 25) return wd === 0 ? 'Nat1-0' : d >= 29 ? 'Nat' + d : null;
  if (m === 1 && d <= 13) {
    if (same(dt, k.santoNome)) return 'Nat2-0';
    if (same(dt, k.sagradaFamilia)) return 'Epi1-0';   /* inclusive a 13/1 */
    if (d >= 2 && d <= 5) return 'Nat0' + d;
    /* 7 a 12/1: antes da Sagrada Família repete-se a Missa da Epifania (Santoral, 01-07 a 01-12); depois dela, a do antigo domingo
       na oitava, "In excélso throno" (Epi1-1 a Epi1-6; horascommon.pl do Divinum Officium, rubricas de 1960) */
    if (d >= 7 && d <= 12 && dt > k.sagradaFamilia) return 'Epi1-' + wd;
    return null;
  }
  if (dt < k.septuagesima) {
    const n = Math.min(6, Math.max(1, Math.floor(diff(k.sagradaFamilia, dt) / 7) + 1));
    return 'Epi' + n + '-' + wd;
  }
  if (dt < k.quad1) return 'Quadp' + (Math.floor(diff(k.septuagesima, dt) / 7) + 1) + '-' + wd;
  if (dt < k.pascoa) return 'Quad' + (Math.floor(diff(k.quad1, dt) / 7) + 1) + '-' + wd;
  const ep = diff(k.pascoa, dt);
  if (ep <= 55) return 'Pasc' + Math.floor(ep / 7) + '-' + wd;
  if (temporasDe(dt) === 'de Setembro') return '093-' + wd;
  const n = Math.floor(diff(k.pentecostes, dt) / 7);
  const total = diff(k.pentecostes, add(k.adv1, -7)) / 7;      /* nº do último domingo depois de Pentecostes */
  if (n >= total) return 'Pent24-' + wd;
  if (n >= 24) return 'PentEpi' + (6 - (total - 1 - n)) + '-' + wd;
  return 'Pent' + pad2(n) + '-' + wd;
}

/* Santa Maria no sábado: qual das Missas do Comum (Divinum Officium, C10b, C10c, C10Pasc e C10). No Advento não há: as férias são de 3ª ou 2ª classe. */
const missaMariaSabado = (dt, k) => {
  const m = dt.getMonth() + 1, ep = diff(k.pascoa, dt);
  return (m === 1 || (m === 2 && dt.getDate() < 2)) ? 'C10b' : ep < 0 ? 'C10c' : ep <= 55 ? 'C10Pasc' : 'C10';
};

/* Retorna { opcoes: [{f, k, rotulo}], i } — f: 'T' (Tempo) ou 'S' (Santos) */
function missasDoDia(dt) {
  const L = diaLiturgico(dt), mmdd = chaveSanto(dt), LA = MISSAL.la;
  const uma = (f, k) => ({ opcoes: [{ f, k }], i: 0 });
  /* santoChave: festa do Santoral cuja Missa vale neste dia (vence o Tempo ou veio transferida de outra data) */
  const sk = L.santoChave, kal = MISSAL.kal[sk || mmdd];
  if (same(dt, L.k.cristoRei)) return uma('S', '10-DUr');
  if (mmdd === '12-25') return { opcoes: [['12-25m1', 'Da noite'], ['12-25m2', 'Da aurora'], ['12-25m3', 'Do dia']].map(([k, r]) => ({ f: 'S', k, rotulo: r })), i: 2 };
  /* Finados: as três Missas. Em domingo a comemoração passa para a segunda-feira 3/11 e o domingo fica com a sua Missa. */
  if (sk === '11-02' && LA.S['11-02m1']) return { opcoes: [1, 2, 3].map(n => ({ f: 'S', k: '11-02m' + n, rotulo: n + 'ª Missa' })), i: 0 };
  if (L.mariaSabado) return uma('S', missaMariaSabado(dt, L.k));
  const tk = chaveTempora(dt);
  if (sk && MISSAL.kal[sk] && LA.S[MISSAL.kal[sk].a]) return uma('S', MISSAL.kal[sk].a);
  if (tk && LA.T[tk]) {
    /* féria simples (4ª classe) com santo de 3ª classe no calendário de 1962 (a Vigília de São Lourenço no sábado se omite: ver precedencia) */
    if (L.classe === 4 && !L.domingo && !(mmdd === '08-09' && dt.getDay() === 6) && kal && LA.S[kal.a] && LA.S[kal.a].c <= 3) return uma('S', kal.a);
    return uma('T', tk);
  }
  if (kal && LA.S[kal.a]) return uma('S', kal.a);
  const dom = add(dt, -dt.getDay());
  const dk = chaveTempora(dom);
  return dk && LA.T[dk] ? uma('T', dk) : uma('T', 'Pent24-0');
}

/* Missa com a referência resolvida (férias que repetem o domingo) */
function obterMissa(f, k) {
  const m = MISSAL.la[f][k];
  if (!m) return null;
  if (!m.ref) return { ...m, f, k, kp: k };
  const base = MISSAL.la[f][m.ref];
  return { ...base, t: m.t, c: m.c, g: m.g, cr: m.cr, pf: m.pf, pfs: m.pfs, f, k, kp: m.ref, feria: true };
}

/* ---------- Regras que dependem do dia ---------- */
const PREF_1962 = new Set(['Nat', 'Epi', 'Quad', 'Quad5', 'Pasch', 'Asc', 'Cord', 'Regis', 'Spiritu', 'Trinitate', 'Maria', 'Joseph', 'Apostolis', 'Communis', 'Defunctorum']);
const PREF_NOME = { Nat: 'do Natal', Epi: 'da Epifania', Quad: 'da Quaresma', Quad5: 'da Santa Cruz', Pasch: 'Pascal', PaschDie: 'Pascal', Asc: 'da Ascensão', Cord: 'do Sagrado Coração', Regis: 'de Cristo Rei', Spiritu: 'do Espírito Santo', Trinitate: 'da Santíssima Trindade', Maria: 'de Nossa Senhora', Joseph: 'de São José', Apostolis: 'dos Apóstolos', Communis: 'Comum', Defunctorum: 'dos Defuntos' };
const PFS_PT = { 'festivitate': 'Festividade', 'festivitáte': 'Festividade', 'apparitióne': 'Aparição', 'annuntiatióne': 'Anunciação', 'solemnitáte': 'Solenidade', 'visitatióne': 'Visitação', 'commemoratione': 'Comemoração', 'assumptióne': 'Assunção', 'nativitate': 'Natividade', 'transfixióne': 'Transfixão', 'presentatióne': 'Apresentação', 'conceptióne immaculáta': 'Conceição imaculada', 'hodierna die': 'neste dia', 'veneratióne': 'veneração' };

function contexto(dt, m) {
  const k = datas(dt.getFullYear()), ep = diff(k.pascoa, dt), t = diaLiturgico(dt).tempo.id;
  const tk = m.f === 'T' ? m.k : '';
  const defuntos = /^11-02/.test(m.k) || m.cm === 'C9';
  return {
    dt, ep, tk, defuntos,
    domingo: dt.getDay() === 0,
    paixao: m.f === 'T' && /^Quad[56]/.test(m.k),
    pascal: ep >= 0 && ep <= 49,                              /* Vidi aquam: Páscoa a Pentecostes */
    oitavaPascoa: ep >= 0 && ep <= 6,
    tracto: ['septuagesima', 'quaresma', 'paixao', 'semanasanta'].includes(t),
    gradPascal: ep >= 0 && ep <= 55,
    triduo: m.f === 'T' && /^Quad6-[56]/.test(m.k),
    /* Quinta-feira Santa (Missa in Cena Domini): Cânon próprio, Benedicamus Domino, sem bênção final, sem "Qui dixisti",
       sem Último Evangelho, 3º Agnus "miserere nobis", sem orações leoninas (Divinum Officium, Tempora/Quad6-4rm2: Rule). */
    quintaSanta: m.f === 'T' && m.k === 'Quad6-4',
    /* Sem Último Evangelho: Quinta-feira Santa, Domingo de Ramos e 3ª Missa do Natal (Rule "no Ultima Evangelium", rubricas de 1960) */
    semUltimoEv: (m.f === 'T' && (m.k === 'Quad6-4' || m.k === 'Quad6-0')) || (m.f === 'S' && m.k === '12-25m3')
  };
}

function nomePrefacio(m, c) {
  if (m.pf && PREF_1962.has(m.pf)) return m.pf === 'Pasch' && c.oitavaPascoa ? 'PaschDie' : m.pf;
  if (c.defuntos) return 'Defunctorum';
  const k = datas(c.dt.getFullYear()), mm = c.dt.getMonth() + 1, d = c.dt.getDate(), tk = m.f === 'T' ? m.kp : (chaveTempora(c.dt) || '');
  if (dentroAdvento(c.dt, k)) return c.domingo ? 'Trinitate' : 'Communis';   /* 1962: não há Prefácio do Advento */
  if ((mm === 12 && d > 24) || (mm === 1 && d === 1)) return 'Nat';
  if (mm === 1 && d > 5 && d < 14) return 'Epi';
  if (/^Quad[1-4]/.test(tk)) return 'Quad';
  if (/^Quad[56]/.test(tk)) return 'Quad5';
  if (/^Pasc0/.test(tk)) return 'PaschDie';
  if (/^Pasc[1-4]/.test(tk) || (/^Pasc5/.test(tk) && c.dt.getDay() < 4)) return 'Pasch';
  if (/^Pasc[56]/.test(tk)) return 'Asc';
  if (/^Pasc7/.test(tk)) return 'Spiritu';
  if (m.bmv) return 'Maria';
  /* as vigílias tomam do Comum só os textos: prefácio comum (Missal, n. 497 e 498) */
  if (/^C1$/.test(m.cm || '') || (/^C[234]b/.test(m.cm || '') && m.k !== '08-09t')) return 'Apostolis';
  return c.domingo ? 'Trinitate' : 'Communis';
}
const dentroAdvento = (dt, k) => dt >= k.adv1 && dt < k.natal;

function nomeCommunicantes(c) {
  const mm = c.dt.getMonth() + 1, d = c.dt.getDate(), tk = chaveTempora(c.dt) || '';
  if ((mm === 12 && d > 24) || (mm === 1 && d === 1)) return 'C-Nat1962';
  if (mm === 1 && d === 6) return 'C-Epi1962';
  if (/^Pasc0/.test(tk)) return 'C-Pasc1962';
  if (tk === 'Pasc5-4') return 'C-Asc1962';
  if (/^Pasc7/.test(tk) || tk === 'Pasc6-6') return 'C-Pent1962';
  return 'C-common1962';
}

/* ---------- Comemorações (2ª e 3ª oração) ---------- */
/* Rubricas gerais de 1960, n. 106 a 114, e do Missal, n. 433 a 443:
   - privilegiadas: domingo, oitava do Natal, Têmporas de setembro, férias do Advento e da Quaresma, Ladainhas Maiores;
   - 1ª classe: só uma, e privilegiada; domingo de 2ª classe: só uma festa de 2ª classe, que cede à privilegiada;
     outros dias de 2ª classe: uma; 3ª e 4ª classe: até duas. A do Tempo vem primeiro;
   - festa do Senhor exclui a do domingo; vigília em domingo omite-se de todo.
   Devolve [{ nome, partes, pt }], com as partes Oratio, Secreta e Postcommunio. */
function comemoracoes(dt, m, c) {
  const L = diaLiturgico(dt), dom = dt.getDay() === 0, mmdd = chaveSanto(dt), dia = chave(dt), C = MISSAL.com || {}, k = datas(dt.getFullYear());
  if (c.triduo || c.quintaSanta || c.defuntos || !C.la || /^12-2[45]/.test(dia)) return [];
  const s = L.santoChave && SANTORAL[L.santoChave], priv = [], ord = [];
  const daMissa = (f, chv, nome) => { const x = obterMissa(f, chv); if (x && x.p.Oratio) return { nome, partes: { ...x.p, ...(c.gradPascal && x.pP ? x.pP : {}) }, pt: p => ptParte(x, c.gradPascal && x.pP && x.pP[p] ? 'P:' + p : p) }; };
  const extra = chv => C.la[chv] && { nome: C.nome[chv], partes: C.la[chv], pt: p => C.pt[chv][p] };
  if (m.f === 'S') {
    const tk = chaveTempora(dt);
    if (tk && (dom ? !(s && s.senhor) && !same(dt, k.cristoRei) : /^(Adv|Quad[1-6]-|Quadp3-[3-6]|093)/.test(tk)))
      priv.push(daMissa('T', tk, dom ? nomeDomingo(dt, k, dt.getFullYear())[0] : nomeFeria(dt, k, dt.getFullYear(), L.tempo)[0]));
    if (/^12-2[678]$/.test(dia)) priv.push(extra('oitava-natal'));
  }
  const pasc = diff(k.pascoa, new Date(dt.getFullYear(), 3, 25, 12));          /* 25/4, ou terça se cair no domingo ou na segunda de Páscoa */
  if (same(dt, pasc === 0 || pasc === 1 ? add(k.pascoa, 2) : new Date(dt.getFullYear(), 3, 25, 12))) priv.push(extra('ladainhas'));
  const kal = MISSAL.kal[mmdd], S = kal && MISSAL.la.S[kal.a];
  const vigiliaOmitida = SANTORAL[mmdd] && /^Vigília/.test(SANTORAL[mmdd].nome) && (dom || (mmdd === '08-09' && dt.getDay() === 6));
  if (S && !L.transladada && m.k !== kal.a && !vigiliaOmitida && !/^01-(0[1-46-9]|1[0-3])$/.test(mmdd))
    ord.push({ cl: S.c, ...daMissa('S', kal.a, (SANTORAL[mmdd] || {}).nome || C.nome[mmdd]) });
  if (!L.transladada) (C.dia[mmdd] || []).forEach(chv => ord.push({ cl: 4, ...extra(chv) }));
  const cl = L.classe;
  if (cl === 1) return priv.slice(0, 1);
  if (dom) return (priv.length ? priv : ord.filter(x => x.cl === 2)).slice(0, 1);
  return priv.concat(ord).filter(Boolean).slice(0, cl === 2 ? 1 : 2);
}
/* As comemorações ficam sob uma só conclusão (n. 437): a de cada uma, menos a da última, não se diz */
function comemoracoesHTML(m, c, parte) {
  const cs = comemoracoes(c.dt, m, c);
  return cs.map((x, i) => {
    let l = x.partes[parte] || [];
    if (l.some(y => y[0] === 'r')) l = l.slice(0, l.findIndex(y => y[0] === 'r'));
    if (i < cs.length - 1) l = l.filter(y => y[0] !== 'k');
    return `<h4 class="mcom">Comemoração: ${esc(x.nome)}</h4>` + (i === 0 && parte !== 'Secreta' ? linha('S', 'Orémus.', 'Oremos.') : '') + linhasHTML(l, x.pt(parte));
  }).join('');
}

/* ---------- Texto ---------- */
const LIVROS = { Ps: 'Sl', Psalm: 'Sl', Matt: 'Mt', Matth: 'Mt', Marc: 'Mc', Luc: 'Lc', Joann: 'Jo', Joan: 'Jo', Rom: 'Rm', Cor: 'Cor', Gal: 'Gl', Eph: 'Ef', Ephes: 'Ef', Phil: 'Fl', Philipp: 'Fl', Col: 'Cl', Thess: 'Ts', Tim: 'Tm', Tit: 'Tt', Hebr: 'Hb', Heb: 'Hb', Jac: 'Tg', Petri: 'Pd', Pet: 'Pd', Apoc: 'Ap', Act: 'At', Gen: 'Gn', Exod: 'Ex', Lev: 'Lv', Num: 'Nm', Deut: 'Dt', Jos: 'Js', Judic: 'Jz', Par: 'Cr', Tob: 'Tb', Judith: 'Jt', Esth: 'Est', Job: 'Jó', Prov: 'Pr', Eccl: 'Ecl', Cant: 'Ct', Sap: 'Sb', Eccli: 'Eclo', Is: 'Is', Isa: 'Is', Jer: 'Jr', Thren: 'Lm', Bar: 'Br', Ezech: 'Ez', Dan: 'Dn', Osee: 'Os', Joel: 'Jl', Joël: 'Jl', Amos: 'Am', Jon: 'Jn', Mich: 'Mq', Hab: 'Hab', Soph: 'Sf', Agg: 'Ag', Zach: 'Zc', Mal: 'Ml', Malach: 'Ml', Mach: 'Mc' };
const REG = { '1': '1Sm', '2': '2Sm', '3': '1Rs', '4': '2Rs' };
function citacaoPT(s) {
  return s.replace(/(?:([1-4])\s*)?([A-ZÆ][A-Za-zæëé]*)\.?\s*:?\s*(?=\d)/g, (all, n, livro) => {
    if (livro === 'Reg' && n) return REG[n] + ' ';
    const pt = LIVROS[livro];
    return pt ? (n ? n : '') + pt + ' ' : all;
  }).replace(/(\d):(\d)/g, '$1, $2');
}
const RUB_PT = { 'Tractus': 'Tracto', 'Oratio super populum': 'Oração sobre o povo', 'Oratio super Populum': 'Oração sobre o povo', 'Sequentia': 'Sequência', 'Graduale': 'Gradual', 'Evangelium': 'Evangelho', 'Lectio prima': 'Primeira leitura', 'Oratio': 'Oração', 'Hymnus': 'Hino', 'Canticum': 'Cântico', 'Responsorium': 'Responsório', 'Antiphona.': 'Antífona' };

/* Rubricas longas (bênção das velas): tradução de apoio em ordinario.json, "rubricas"; sem tradução, fica o latim */
const rubricaPT = s => RUB_PT[s] || (MISSAL.ordo.rubricas || {})[s] || s;

function fmt(s) {
  return esc(s)
    .replace(/\*/g, '')
    .replace(/✠/g, '<span class="vr">✠</span>')
    .replace(/^(Ant|Ps)\. /, '<span class="vr">$1.</span> ')   /* Asperges e Vidi aquam: "Ant." e "Ps." são rubrica, vão em vermelho */
    .replace(/\(([^)]{2,160})\)/g, '<span class="rub-i">($1)</span>');
}
const MARCA = { V: '℣.', R: '℟.', S: 'S.', M: 'M.' };

/* Uma linha (latim e português) conforme o idioma escolhido */
function linha(tipo, la, pt, sufixo = '') {
  const marca = MARCA[tipo] ? `<span class="vr">${MARCA[tipo]}</span> ` : '';
  const cls = tipo === 'h' ? ' ml-h' : tipo === 'C' ? ' ml-c' : tipo === 'V' || tipo === 'R' ? ' ln-vr' : '';   /* ln-vr: recuo pendente depois de ℣ e ℟ (iniciais.css) */
  const L = `<div class="ml${cls}" lang="la">${marca}${fmt(la)}${sufixo}</div>`;
  const P = pt ? `<div class="mp${cls}">${marca}${fmt(pt)}${sufixo}</div>` : '';
  if (MLANG === 'la' || !pt) return `<div class="mlin${!pt && MLANG === 'pt' ? ' sem' : ''}">${L}</div>`;
  if (MLANG === 'pt') return `<div class="mlin">${P}</div>`;
  return `<div class="mlin par">${L}${P}</div>`;
}
const rub = (s, extra = '') => mRub ? `<p class="mrub${extra}">${fmt(s)}</p>` : '';

/* Linhas no formato "x|texto" + tradução alinhada (só h, t, V, R) */
function linhasHTML(latinas, ptArr) {
  let i = 0, out = '';
  for (const [n, ln] of (latinas || []).entries()) {
    const t = ln[0], s = ln.slice(2);
    /* São Pedro e São Paulo (25/1, 22/2, 30/6): as duas orações sob uma só conclusão (rubricas de 1960, n. 110b) */
    if (t === 'k' && /^r\|(Pro S\. Petro|Commemoratio S\. Pauli)/.test(latinas[n + 1] || '')) continue;
    if (t === 's') { out += '<div class="msep"></div>'; continue; }
    if (t === 'c') { out += `<p class="mcit">${esc(MLANG === 'la' ? s : citacaoPT(s))}</p>`; continue; }
    if (t === 'r') { out += mRub ? `<p class="mrub">${fmt(MLANG === 'la' ? s : rubricaPT(s))}</p>` : ''; continue; }
    if (t === 'k') { out += fixoHTML('or:' + aliasFixo(s)); continue; }
    const pt = ptArr ? ptArr[i] : null; i++;
    out += linha(t, s, pt);
  }
  return out;
}
const aliasFixo = s => ({ 'DominusVobiscum': 'Dominus vobiscum', 'Glória': 'Gloria', 'Per Dominum.': 'Per Dominum' }[s] || s);

function fixoHTML(chaveFixo, trocar, semGloria) {
  let la = MISSAL.laOrdo[chaveFixo], pt = MISSAL.ordo.fixos[chaveFixo];
  if (!la) return '';
  if (semGloria) la = la.filter(l => l !== 'k|Gloria');
  if (trocar) { la = la.map(l => trocar(l, 'la')); pt = pt && pt.map(l => trocar(l, 'pt')); }
  const ptRes = pt ? pt.map((x, i, arr) => /^=\d+$/.test(x) ? arr[+x.slice(1) - 1] : x) : null;
  return linhasHTML(la, ptRes);
}

/* ---------- Próprio ---------- */
function ptParte(m, parte) {
  const tr = MISSAL.pt[m.f][m.kp];
  return tr ? tr[parte] || null : null;
}
function parteHTML(m, c, parte, titulo) {
  const p = { ...m.p, ...(c.gradPascal && m.pP ? m.pP : {}) };
  if (!p[parte]) return '';
  const pt = (c.gradPascal && m.pP && m.pP[parte]) ? ptParte(m, 'P:' + parte) : ptParte(m, parte);
  return (titulo ? `<h3 class="mparte">${titulo}</h3>` : '') + linhasHTML(p[parte], pt);
}
function gradualHTML(m, c) {
  let g = 'Graduale';
  if (c.tracto && m.p.Tractus) g = 'Tractus';
  else if (c.gradPascal && m.p.GradualeP) g = 'GradualeP';
  else if (m.feria && c.dt.getDay() > 0 && m.p.GradualeF) g = 'GradualeF';
  return parteHTML(m, c, g) + (m.p.Sequentia ? parteHTML(m, c, 'Sequentia', MLANG === 'la' ? 'Sequentia' : 'Sequência') : '');
}
function oratioHTML(m, c) {
  let out = '';
  const extras = (m.ord || []).filter(x => /^LectioL\d/.test(x)).length;
  if (extras && !c.gradPascal) out += linha('V', 'Flectámus génua.', 'Ajoelhemo-nos.') + linha('R', 'Leváte.', 'Levantai-vos.');
  out += parteHTML(m, c, 'Oratio');
  for (let i = 1; i <= extras; i++) {
    out += parteHTML(m, c, 'LectioL' + i, MLANG === 'la' ? 'Lectio' : 'Leitura');
    out += parteHTML(m, c, 'GradualeL' + i, MLANG === 'la' ? 'Graduale' : 'Gradual');
    if (i === extras) out += linha('V', 'Dóminus vobíscum.', 'O Senhor esteja convosco.') + linha('R', 'Et cum spíritu tuo.', 'E com o vosso espírito.');
    out += linha('S', 'Orémus.', 'Oremos.');
    if (i < extras && !c.gradPascal) out += linha('V', 'Flectámus génua.', 'Ajoelhemo-nos.') + linha('R', 'Leváte.', 'Levantai-vos.');
    out += parteHTML(m, c, 'OratioL' + i);
  }
  return out + comemoracoesHTML(m, c, 'Oratio');
}
function proprioHTML(m, c, parte) {
  if (parte === 'Oratio') return oratioHTML(m, c);
  if (parte === 'Graduale') return gradualHTML(m, c);
  if (parte === 'Postcommunio') return parteHTML(m, c, 'Postcommunio') + comemoracoesHTML(m, c, 'Postcommunio') + (m.p['Super populum'] ? parteHTML(m, c, 'Super populum', MLANG === 'la' ? 'Oratio super populum' : 'Oração sobre o povo') : '');
  if (parte === 'Secreta') return parteHTML(m, c, parte) + comemoracoesHTML(m, c, parte);
  return parteHTML(m, c, parte);
}
function prefacioHTML(m, c) {
  const nome = nomePrefacio(m, c);
  const pfsPT = m.pfs ? (PFS_PT[m.pfs.toLowerCase()] || m.pfs) : null;
  const trocar = (l, lang) => {
    if (lang === 'la') {
      const tipo = l[0], s = l.slice(2);
      return tipo + '|' + (m.pfs ? s.replace(/\*[^*]*\*/, m.pfs) : s.replace(/\*/g, '')).replace(/\s{2,}/g, ' ');
    }
    return (pfsPT ? l.replace(/\*[^*]*\*/, pfsPT) : nome === 'Spiritu' ? l.replace(/\s*\*[^*]*\*/, '') : l.replace(/\*/g, '')).replace(/\s{2,}/g, ' ');
  };
  return `<h3 class="mparte">Prefácio ${PREF_NOME[nome] || ''}</h3>` + fixoHTML('pf:' + nome, trocar);
}

/* ---------- Para entender ---------- */
/* Textos em data/entender.json, data/homilias.json e data/homilias-indice.json, gerados por tools/entender/montar.js.
   O índice (chave → autor) é pequeno e diz se o Evangelho tem homilia; os textos só se leem ao abrir o bloco. */
const ENT = {};
const entLer = arq => ENT[arq] || (ENT[arq] = fetch('data/' + arq + '.json').then(r => { if (!r.ok) throw new Error(arq + ': ' + r.status); return r.json(); })
  .catch(e => { delete ENT[arq]; throw e; }));
const entChaves = m => [m.f + ':' + m.k, m.f + ':' + m.kp];
const entAchar = (mapa, chaves) => chaves.map(k => mapa[k]).find(Boolean);
const entPadresLugar = m => `<div class="ent-caixa" id="entPadres" data-chaves="${esc(entChaves(m).join(' '))}"></div>`;
const ENT_PARTES = [
  ['Orações ao pé do altar', 'Antes de subir ao altar, o sacerdote e o ministro pedem perdão.'],
  ['Intróito', 'O canto de entrada: dá o tom do dia.'],
  ['Kyrie', 'Pedimos misericórdia às três Pessoas divinas.'],
  ['Glória', 'O hino dos anjos em Belém. Não se diz nos tempos de penitência nem nas Missas de defuntos.'],
  ['Coleta', 'A oração que recolhe os pedidos de todos, própria do dia.'],
  ['Epístola', 'Leitura dos Apóstolos ou dos Profetas.'],
  ['Gradual e Aleluia (ou Trato)', 'Versos dos salmos, como resposta à leitura.'],
  ['Evangelho', 'Palavra do próprio Senhor. Ouve-se de pé.'],
  ['Credo', 'A profissão de fé. Diz-se aos domingos e em certas festas.'],
  ['Ofertório', 'O pão e o vinho são oferecidos. Ofereça junto o seu dia.'],
  ['Secreta', 'Oração em voz baixa sobre as oferendas.'],
  ['Prefácio e Sanctus', 'Ação de graças que abre o Cânon.'],
  ['Cânon', 'A parte central, em silêncio. Na consagração, adore.'],
  ['Pai-Nosso', 'Começa a preparação para a Comunhão.'],
  ['Comunhão', 'Se não for comungar, faça aqui a comunhão espiritual.'],
  ['Pós-comunhão', 'Agradecimento, pedindo o fruto do sacramento.']
];
function entenderHTML(m, c) {
  if (typeof detHTML !== 'function') return '';   /* testes em node */
  const vr = x => `<span class="vr">${x}</span>`;
  return `<div class="ent-caixa">${detHTML('ent-missa', 'Para entender esta Missa', `
    ${c.defuntos && m.f === 'S' && /^11-02/.test(m.k) ? '<p>Neste dia cada sacerdote pode celebrar três Missas (Bento XV, 1915).</p>' : ''}
    <div id="entTexto" data-chaves="${esc(entChaves(m).join(' '))}"></div>
    <h3 class="par-h">Quem fala e o que cada parte é</h3>
    <ul class="ent-leg">
      <li>${vr('S.')} o sacerdote.</li>
      <li>${vr('M.')} o ministro, que responde pelo povo (o coroinha; onde se faz a Missa dialogada, também os fiéis).</li>
      <li>${vr('℣.')} versículo; ${vr('℟.')} resposta.</li>
      <li>${vr('✠')} faz-se o sinal da cruz.</li>
    </ul>
    <dl class="ent-partes">${ENT_PARTES.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>`)}</div>`;
}
const entSemRede = '<p class="small muted">Não foi possível carregar este texto agora.</p>';
/* abre → carrega; já aberto ao redesenhar (idioma, outro dia) → carrega logo */
function entAoAbrir(det, encher) {
  let feito = false;
  const ver = () => {
    if (det.open) DET_ABERTOS.add(det.dataset.det); else { DET_ABERTOS.delete(det.dataset.det); return; }
    if (feito) return;
    feito = true;
    encher().catch(() => { feito = false; const alvo = det.querySelector('[data-chaves]'); if (alvo) alvo.innerHTML = entSemRede; });
  };
  det.addEventListener('toggle', ver);
  if (det.open) ver();
}
function entTextoHTML(d, e) {
  if (!e) return '';
  const link = /^https:\/\//.test(d.url || '') ? ` <a href="${esc(d.url)}" target="_blank" rel="noopener">Ver o livro</a>` : '';
  return `<p class="small muted">${esc(e.titulo)}</p><p>${esc(e.texto)}</p><p class="small muted">${esc(d.fonte)}.${link}</p>`;
}
function entHomiliaHTML(h) {
  const paragrafos = (campo, attr) => h.licoes.map(l => `<p${attr}>${esc(l[campo])}</p>`).join('');
  const pt = MLANG !== 'la', la = MLANG !== 'pt';
  return `${h.nota ? `<p class="small">${esc(h.nota)}</p>` : ''}${pt ? paragrafos('pt', '') : ''}${la ? (pt ? '<h3 class="par-h">Latim</h3>' : '') + paragrafos('la', ' lang="la"') : ''}
    <p class="small muted">${esc(h.obra)}. Sobre o Evangelho ${esc(h.evangelho)}.${pt ? ' Tradução de apoio do app.' : ''}</p>`;
}
function ligarEntender() {
  const texto = document.getElementById('entTexto');
  if (texto) entAoAbrir(texto.closest('details'), () => {
    texto.innerHTML = esqueletoHTML(3);
    return entLer('entender').then(d => { texto.innerHTML = entTextoHTML(d, entAchar(d.missas, texto.dataset.chaves.split(' '))); });
  });
  const lugar = document.getElementById('entPadres'); if (!lugar) return;
  const chaves = lugar.dataset.chaves.split(' ');
  entLer('homilias-indice').then(ind => {
    const chave1 = chaves.find(k => ind[k]); if (!chave1 || !lugar.isConnected) return;
    lugar.innerHTML = detHTML('ent-padres', 'O que dizem os Padres: ' + ind[chave1], `<div id="entHomilia" data-chaves="${esc(chave1)}"></div>`);
    const alvo = document.getElementById('entHomilia');
    entAoAbrir(lugar.firstElementChild, () => {
      alvo.innerHTML = esqueletoHTML(3);
      return entLer('homilias').then(d => { const h = d.homilias.find(x => x.chave === chave1); alvo.innerHTML = h ? entHomiliaHTML(h) : ''; });
    });
  }).catch(() => {});   /* sem o índice, o Evangelho fica como sempre */
}

/* ---------- Ordinário ---------- */
function condOK(cond, m, c) {
  switch (cond) {
    case undefined: return true;
    case 'gloria': return !!m.g && !(m.f === 'T' && /^Epi1-[1-6]/.test(m.k) && c.dt.getDate() > 13);   /* o Tempo do Natal acaba em 13/1 (RG 72) */
    case 'credo': return !!m.cr;
    case 'judica': return !c.defuntos && !c.paixao;
    /* Paixão (Ramos, terça e quarta-feira Santa): sem Dóminus vobíscum, Glória tibi nem Laus tibi; o Munda cor vem no próprio (Missal, n. 472) */
    case 'naoPassio': return !/^Quad6-[023]$/.test(c.tk);
    case 'jube': return !c.defuntos && !/^Quad6-[023]$/.test(c.tk);
    /* com várias leituras, o Dóminus vobíscum só vem antes da última oração (oratioHTML) */
    case 'umaLeitura': return !(m.ord || []).includes('LectioL1');
    case 'defuntos': return c.defuntos;
    case 'naoDefuntos': return !c.defuntos;
    case 'pascal': return c.pascal;
    case 'naoPascal': return !c.pascal;
    case 'domingo': return c.domingo;
    case 'costume': return true;
    case 'iteAleluia': return !c.defuntos && c.oitavaPascoa;
    case 'iteComum': return !c.defuntos && !c.oitavaPascoa && !c.quintaSanta;
    case 'quintaSanta': return c.quintaSanta;
    case 'canonComum': return !c.quintaSanta;
    case 'agnusPax': return !c.defuntos && !c.quintaSanta;           /* na Quinta-feira Santa o 3º Agnus também diz "miserere nobis" */
    case 'quiDixisti': return !c.defuntos && !c.quintaSanta;         /* a oração "Domine Iesu Christe, qui dixisti" (da paz) é omitida */
    case 'bencao': return !c.defuntos && !c.quintaSanta;
    case 'ultimoEv': return !c.semUltimoEv;
    case 'leoninas': return !c.quintaSanta;
    default: return true;
  }
}
function itemHTML(it, m, c) {
  if (!condOK(it.cond, m, c)) return '';
  if (it.r) return rub(it.r, it.cond === 'costume' ? ' costume' : '');
  if (it.x === 'proprio') return proprioHTML(m, c, it.p);
  if (it.x === 'prefacio') return prefacioHTML(m, c);
  if (it.x === 'communicantes') return fixoHTML(nomeCommunicantes(c));
  if (it.x === 'hancigitur') return /^(Pasc[07]|Pasc6-6)/.test(c.tk) ? fixoHTML('H-Pent') : '';
  /* no Tempo da Paixão o Aspérges não tem Glória Patri (só a linha "k", que não conta na tradução) */
  if (it.x === 'fixo') return fixoHTML(it.k, null, it.k === 'or:Asperges me' && c.paixao);
  if (it.x === 'comunhaoEspiritual') {
    const o = ORACOES.comunhao;
    return `<div class="mesp">${rub('Se não puder comungar, faça a comunhão espiritual:')}<p class="mp">${esc(o.pt)}</p></div>`;
  }
  const vezes = it.vezes ? ` <span class="rub-i">(${it.vezes} vezes)</span>` : '';
  return linha(it.w || 't', it.la, it.pt, vezes);
}
function blocoHTML(b, m, c) {
  if (!condOK(b.cond, m, c)) return '';
  /* Depois da bênção das velas, das cinzas ou dos ramos não há orações ao pé do altar (Rubricas do Missal de 1960, n. 424).
     A Missa sem a bênção as conserva: por isso o app avisa e não as esconde. */
  const semPe = b.id === 'pe' && m.p.Prelude ? rub('Omitem-se quando a Missa se segue à ' + (RITO_ANTES[m.k] || 'bênção').toLowerCase() + ': o sacerdote sobe logo ao altar e começa o Intróito.') : '';
  /* No Cânon a primeira linha sai sem o "S.": o T do Te igitur é a capitular */
  const itens = b.itens.map((it, i) => itemHTML(b.id === 'canon' && i === 0 ? { ...it, w: 't' } : it, m, c)).join('');
  if (!itens.trim()) return '';
  /* A prancha fica antes da seção: quem vem do Prefácio a encontra; o Índice vai direto ao texto */
  return `${b.id === 'canon' ? pranchaCanonHTML() : ''}<section class="folio mbloco" id="m-${b.id}">
    <div class="mcab"><h2>${esc(b.titulo)}</h2><span class="mla">${esc(b.la)}</span></div>
    ${(b.pos && mRub) ? `<p class="mpos">${esc(b.pos)}</p>` : ''}${(b.nota && mRub) ? `<p class="small muted">${esc(b.nota)}</p>` : ''}
    ${semPe}${itens}${b.id === 'evangelho' ? entPadresLugar(m) : ''}${typeof cantoDet === 'function' && (b.id === 'asperges' || b.id === 'kyrie') ? (b.id === 'kyrie' ? cantoDet('kyrie-viii', 'Partitura: Kyrie VIII') : cantoDet(c.pascal ? 'vidi-aquam' : 'asperges')) : ''}</section>`;   /* canto.js: partitura recolhível */
}

/* Prancha da Crucifixão diante do Cânon, como nos missais de altar */
function pranchaCanonHTML() {
  return `<figure class="prancha" id="mPrancha"><button type="button" class="prancha-ver" aria-label="Ver a Crucifixão em tela cheia"><img src="img/misterios/doloroso-5.jpg" width="800" height="1048" loading="lazy" alt="A Crucifixão, gravura"></button><figcaption class="cred"></figcaption></figure>`;
}
function ligarPrancha() {
  carregarCreditos().then(() => {
    const f = $('#mPrancha'), cred = CRED && CRED['doloroso-5']; if (!f) return;
    if (!cred) { f.remove(); return; }   /* sem crédito listado, sem gravura */
    f.querySelector('figcaption').innerHTML = 'Gravura: ' + creditoMin(cred);
    f.querySelector('img').addEventListener('error', () => f.remove());
    const b = f.querySelector('button');
    b.addEventListener('click', () => abrirVisor({ src: 'img/misterios/doloroso-5.jpg', titulo: 'A Crucifixão', cred, abridor: b }));
  });
}

/* O rito que vem antes da Missa (parte Prelude) */
const RITO_ANTES = { '02-02': 'Bênção das velas', 'Quadp3-3': 'Bênção das cinzas', 'Quad6-0': 'Bênção dos ramos' };

/* Quinta-feira Santa: o Lava-pés vem depois do Evangelho (e da homilia), antes do Ofertório; a trasladação do Santíssimo e a
   desnudação dos altares, depois da Missa (Divinum Officium, Tempora/Quad6-4rm2, seções Maundi e Post Missam). */
const RITO_QUINTA = { Maundi: ['m-lavapes', 'Lava-pés', 'De lotione pedum'], 'Post Missam': ['m-trasladacao', 'Trasladação do Santíssimo', 'Post Missam'] };
function ritoQuintaHTML(m, parte) {
  const l = m.p[parte]; if (!l) return '';
  const [id, titulo, la] = RITO_QUINTA[parte], pt = ptParte(m, parte), n = l.indexOf('r|Denudatione altaris');
  const corpo = n < 0 ? linhasHTML(l.slice(1), pt)   /* a primeira linha é o título */
    : linhasHTML(l.slice(1, n), pt) + `<h3 class="mparte">${MLANG === 'la' ? 'Altarium denudatio' : 'Desnudação dos altares'}</h3>` + linhasHTML(l.slice(n + 1), pt && pt.slice(l.slice(0, n).filter(x => 'htVR'.includes(x[0])).length));
  return `<section class="folio mbloco" id="${id}"><div class="mcab"><h2>${titulo}</h2><span class="mla">${la}</span></div>${corpo}</section>`;
}

const PARTES_PROPRIO = [['Introitus', 'Intróito'], ['Oratio', 'Coleta'], ['Lectio', 'Epístola'], ['Graduale', 'Gradual'], ['Evangelium', 'Evangelho'], ['Maundi', 'Lava-pés'], ['Offertorium', 'Ofertório'], ['Secreta', 'Secreta'], ['_prefacio', 'Prefácio'], ['Communio', 'Comunhão'], ['Postcommunio', 'Pós-Comunhão'], ['Post Missam', 'Trasladação do Santíssimo']];
const LA_PARTE = { Introitus: 'Introitus', Oratio: 'Oratio', Lectio: 'Lectio', Graduale: 'Graduale', Evangelium: 'Evangelium', Offertorium: 'Offertorium', Secreta: 'Secreta', _prefacio: 'Præfatio', Communio: 'Communio', Postcommunio: 'Postcommunio' };

function soProprioHTML(m, c) {
  return PARTES_PROPRIO.map(([p, t]) => {
    if (RITO_QUINTA[p]) return ritoQuintaHTML(m, p);
    const corpo = p === '_prefacio' ? prefacioHTML(m, c).replace(/^<h3[^>]*>.*?<\/h3>/, '') : proprioHTML(m, c, p);
    if (!corpo.trim()) return '';
    return `<section class="folio mbloco" id="m-p-${p}"><div class="mcab"><h2>${t}</h2><span class="mla">${LA_PARTE[p]}</span></div>${corpo}${p === 'Evangelium' ? entPadresLugar(m) : ''}</section>`;
  }).join('');
}

/* ---------- O lugar da leitura ---------- */
/* Guarda a parte visível (e quanto dela já passou) por 3 horas, no mesmo dia: trocar de aba ou recarregar volta ali.
   É a exceção à regra de que trocar de seção volta ao topo. */
const M_LUGAR_HORAS = 3 * 36e5;
let mAntes = '';   /* modo a repor depois de "Ler o Próprio", que vale uma só visita */
let mVoltar = false, mDestino = '', mRelogio = 0;
let mSo1962 = false;   /* atalhos do Hoje para o Próprio ou o Domingo em casa: esta visita é do Missal de 1962 (novus.js) */
const mBlocos = () => [...document.querySelectorAll('#v-missa .mbloco, #m-casa')];
function lembrarMissa() {
  clearTimeout(mRelogio); mRelogio = 0;
  const v = document.getElementById('v-missa');
  if (mAntes || mVoltar || !v || v.hidden) return;
  guardarAlturas();
  const todos = mBlocos(); if (!todos.length) return;
  const el = todos.filter(x => x.getBoundingClientRect().top <= 100).pop();
  if (!el) { try { localStorage.removeItem('stp:missaLugar'); } catch (e) {} return; }
  const r = el.getBoundingClientRect();
  store.set('missaLugar', { h: iso(HOJE()), d: iso(missaDia || HOJE()), id: el.id, r: Math.round(-r.top / r.height * 1000) / 1000, modo: mModo, t: Date.now() });
}
if (typeof window !== 'undefined') {   /* os testes em node carregam este arquivo sem navegador */
  window.addEventListener('scroll', () => {
    if (vistaAtual !== 'missa' || mVoltar) return;
    clearTimeout(mRelogio); mRelogio = setTimeout(lembrarMissa, 250);
  }, { passive: true });
  /* só grava o que ainda estava por gravar: esconder ou recarregar horas depois não renova a validade */
  const acabar = () => { if (mRelogio && vistaAtual === 'missa') lembrarMissa(); };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') acabar(); });
  window.addEventListener('pagehide', acabar);
}
const mLugar = () => { const l = store.get('missaLugar', null, ehObj); return l && l.h === iso(HOJE()) && Date.now() - l.t < M_LUGAR_HORAS ? l : null; };
/* Chamada pelo roteador. destino: 'proprio' ou 'casa' (botões do Hoje de domingo), senão volta ao lugar guardado. */
function entrarMissa(chegando, destino) {
  if (chegando && mAntes) { mModo = mAntes; mAntes = ''; }
  if (chegando) mSo1962 = false;
  if (destino === 'proprio' || destino === 'casa') mSo1962 = true;
  if (destino === 'proprio' || destino === 'casa') {
    lerPreferenciasMissa();
    mDestino = destino; mVoltar = false; missaDia = null;
    if (destino === 'proprio' && mModo !== 'proprio') { mAntes = mModo; mModo = 'proprio'; }   /* só desta vez: não muda a preferência guardada */
  } else if (chegando) mVoltar = true;
}
/* Onde está, na janela, a linha em que a pessoa lia (null se não há lugar guardado para o dia mostrado) */
function mTopoLugar(l = mLugar()) {
  if (!l || l.d !== iso(missaDia || HOJE())) return null;
  const el = document.getElementById(l.id); if (!el) return null;
  const r = el.getBoundingClientRect(); return r.top + l.r * r.height;
}
/* A tela desenhada de antemão (PRONTA) entra em uso: falta só o que depende de estar à vista. Devolve o topo do lugar guardado. */
let mRetoma = null;
function mRetomar() {
  mVoltar = false;
  if (mRetoma) { mRetoma(); mRetoma = null; }
  const topo = document.querySelector('.top'), hero = document.querySelector('#v-missa .hero');
  if (topo && hero && hero.dataset.cor) { topo.style.transition = 'none'; topo.dataset.cor = hero.dataset.cor; requestAnimationFrame(() => requestAnimationFrame(() => { topo.style.transition = ''; })); }
  if (refazData) refazData();
  const l = mLugar();   /* lido uma vez: a própria rolagem da volta regrava o lugar */
  const y = () => { const t = l && mTopoLugar(l); return t == null ? null : t + window.scrollY; };
  if (l) irNaMissa(y);
  return y;
}
function irNaMissa(topo) {
  let mexeu = false;
  const parar = () => { mexeu = true; }, evs = ['touchstart', 'wheel', 'keydown', 'pointerdown'];
  evs.forEach(ev => window.addEventListener(ev, parar, { once: true, passive: true }));
  const ir = () => { const y = topo(); if (!mexeu && vistaAtual === 'missa' && y != null) window.scrollTo({ top: y, behavior: 'instant' }); };
  requestAnimationFrame(() => requestAnimationFrame(ir));
  setTimeout(ir, 450);   /* depois das fontes e do que entra por último na página */
}

/* ---------- Abrir depressa ----------
   A Missa inteira tem dezenas de telas de texto. Ao abrir, o navegador só dispõe as partes à vista (content-visibility,
   em .m-leve); as outras ficam com a altura guardada da última vez e são dispostas aos poucos, com a tela já parada.
   Sem a altura guardada, só quem abre no começo da página ganha isso: o lugar da leitura tem de cair na linha certa. */
const M_ALTURAS = new Map();
let mChaveAltura = '', mChaveTela = '', mSoltar = null;
const mPartes = () => [...document.querySelectorAll('#v-missa > .stack-lg > *')];
function guardarAlturas() {
  const ps = mPartes(); if (!mChaveAltura || mSoltar || !ps.length || !ps[0].offsetHeight) return;
  M_ALTURAS.set(mChaveAltura, ps.map(x => x.offsetHeight));
  if (M_ALTURAS.size > 12) M_ALTURAS.delete(M_ALTURAS.keys().next().value);
}
function aliviarMissa(chaveTela, doComeco) {
  if (typeof innerWidth === 'undefined') return;   /* testes em node */
  if (mSoltar) mSoltar();
  mRetoma = null; mChaveTela = chaveTela;
  mChaveAltura = [chaveTela, innerWidth, document.documentElement.dataset.letra || '', document.documentElement.dataset.entre || ''].join('|');
  if (!('contentVisibility' in document.documentElement.style)) return;
  const ps = mPartes(), h = M_ALTURAS.get(mChaveAltura), certo = !!h && h.length === ps.length;
  if (!certo && !doComeco) return;
  const leves = ps.slice(certo ? 1 : 4).filter(x => !x.hidden);   /* as primeiras aparecem já; sem altura guardada, com folga */
  leves.forEach(x => { x.style.setProperty('--m-alt', (certo ? h[ps.indexOf(x)] : 700) + 'px'); x.classList.add('m-leve'); });
  let relogio = 0;
  const ociosa = f => { relogio = setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 400 }) : f()), 60); };
  const fim = mSoltar = () => { clearTimeout(relogio); mSoltar = null; leves.splice(0).forEach(x => { x.classList.remove('m-leve'); x.style.removeProperty('--m-alt'); }); };
  const passo = () => {
    if (mSoltar !== fim) return;
    if (vistaAtual !== 'missa') { mRetoma = () => { relogio = setTimeout(passo, 900); }; return; }   /* escondida: continua quando for aberta */
    const x = leves.shift(); if (!x) { mSoltar = null; guardarAlturas(); return; }
    x.classList.remove('m-leve'); x.style.removeProperty('--m-alt'); ociosa(passo);
  };
  relogio = setTimeout(passo, 900);   /* depois da passagem */
}
/* Ao sair, a Missa já desenhada fica leve de novo, com as alturas certas: voltar a ela não dispõe a página inteira */
function realiviarMissa() { if (mChaveTela && !mSoltar && document.querySelector('#v-missa .mcabeca')) aliviarMissa(mChaveTela, false); }
/* O missal é lido do aparelho com o app parado, antes do primeiro toque em Missa */
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => setTimeout(() => {
  if (!MISSAL.la && !MISSAL.carregando) carregarMissal().then(() => PRONTA.agendar(300)).catch(() => { MISSAL.erro = null; });
}, 1000));

/* ---------- Tela ---------- */
function renderMissa() {
  lerPreferenciasMissa();
  const el = $('#v-missa');
  if (typeof renderNovus === 'function' && novusEscolhido() && !mSo1962) { renderNovus(); return; }
  if (!MISSAL.la) {
    const falhou = !!MISSAL.erro;
    el.innerHTML = `<div class="stack-lg"><div class="stack">${typeof ritoHTML === 'function' ? ritoHTML() : ''}<span class="rubrica">Missal Romano de 1962</span><h1>Abrindo o missal…</h1>
      <p class="muted">${falhou ? 'Não foi possível carregar o missal. Abra o app uma vez com internet para guardá-lo no aparelho.' : 'Na primeira vez, o missal é baixado e guardado para funcionar sem internet.'}</p>
      ${falhou ? '' : esqueletoHTML(5)}
      ${falhou ? '<div><button class="btn" type="button" id="mRetry">Tentar de novo</button></div>' : ''}</div></div>`;
    if (typeof ligarRito === 'function') ligarRito();
    if (falhou) $('#mRetry').addEventListener('click', () => { MISSAL.erro = null; renderMissa(); });
    else carregarMissal().then(() => { if (!$('#v-missa').hidden) renderMissa(); }).catch(() => { if (!$('#v-missa').hidden) renderMissa(); });
    return;
  }
  const lugar = mVoltar ? mLugar() : null;
  if (lugar) {   /* depois de recarregar, volta também ao dia e ao modo em que a pessoa lia */
    if (!missaDia && lugar.d !== iso(HOJE()) && isoOk(lugar.d)) missaDia = fromIso(lugar.d);
    if (lugar.d === iso(missaDia || HOJE()) && ['completa', 'proprio'].includes(lugar.modo)) mModo = lugar.modo;
  }
  const dt = missaDia || HOJE();
  const L = diaLiturgico(dt);
  const op = missasDoDia(dt);
  const chaveDia = iso(dt);
  const idx = mOpcao[chaveDia] != null ? mOpcao[chaveDia] : op.i;
  const sel = op.opcoes[Math.min(idx, op.opcoes.length - 1)];
  const m = obterMissa(sel.f, sel.k);
  const c = contexto(dt, m);
  const temPT = !!MISSAL.pt[m.f][m.kp];
  const hoje = HOJE(), proxDom = add(hoje, (7 - hoje.getDay()) % 7);
  const dataLonga = DIAS[dt.getDay()].toLowerCase() + ', ' + (dt.getDate() === 1 ? '1º' : dt.getDate()) + ' de ' + MESES[dt.getMonth()] + (dt.getFullYear() !== hoje.getFullYear() ? ' de ' + dt.getFullYear() : '');
  const tituloRito = m.k === 'Quad6-5' ? 'Ação litúrgica da Paixão' : 'Vigília Pascal';
  const corpo = c.triduo ? '' : mModo === 'proprio' ? soProprioHTML(m, c) : MISSAL.ordo.blocos.map(b => (b.id === 'ofertorio' ? ritoQuintaHTML(m, 'Maundi') : '') + blocoHTML(b, m, c)).join('') + ritoQuintaHTML(m, 'Post Missam');
  const indice = c.triduo ? [['m-rito', tituloRito]]
    : mModo === 'proprio'
    ? PARTES_PROPRIO.filter(([p]) => p === '_prefacio' || m.p[p]).map(([p, t]) => [RITO_QUINTA[p] ? RITO_QUINTA[p][0] : `m-p-${p}`, t])
    : [['m-introito', 'Intróito'], ['m-gloria', 'Glória'], ['m-coleta', 'Coleta'], ['m-epistola', 'Epístola'], ['m-evangelho', 'Evangelho'], ['m-credo', 'Credo'], ['m-lavapes', 'Lava-pés'], ['m-ofertorio', 'Ofertório'], ['m-prefacio', 'Prefácio e Sanctus'], ['m-canon', 'Cânon'], ['m-pater', 'Pai-Nosso'], ['m-agnus', 'Agnus Dei'], ['m-comunhao', 'Comunhão'], ['m-conclusao', 'Conclusão'], ['m-trasladacao', 'Trasladação do Santíssimo']]
      .filter(([id]) => corpo.includes(`id="${id}"`));   /* Glória e Credo só nos dias que os têm */
  if (!c.triduo && m.p.Prelude) indice.unshift(['m-rito', RITO_ANTES[m.k] || 'Antes da Missa']);
  /* A classe é a do dia (motor litúrgico): uma féria da 3ª semana do Advento usa a mesma Missa antes e depois de 17/12,
     mas de 17 a 23/12 é de 2ª classe (Rubricas gerais de 1960, n. 24). */

  el.innerHTML = `
  <div class="stack-lg">
    ${heroHTML(L.cor, '', `
      <div class="mcabeca">
        ${h1HTML(L.titulo)}
        <p class="mlatim"><i lang="la">${esc(m.t)}</i></p>
        <p class="mmeta">${CORES[L.cor]} · ${CLASSES[L.classe] || CLASSES[m.c]}${L.santo ? ` · <span class="msanto">${esc(L.santo)}</span>` : ''}</p>
        <div class="mnav">
          <button class="btn" type="button" id="mPrev" aria-label="Dia anterior"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
          <label class="mdata"><span class="mdata-txt" aria-hidden="true" data-d="${iso(dt)}">${esc(dataLonga)}</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5"/></svg>
            <input type="date" id="mData" value="${iso(dt)}" aria-label="Escolher o dia. Dia atual: ${esc(dataLonga)}"></label>
          <button class="btn" type="button" id="mNext" aria-label="Dia seguinte"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
        </div>
        ${same(dt, hoje) && same(dt, proxDom) ? '' : `<div class="mir">${same(dt, hoje) ? '' : '<button type="button" id="mHoje">Voltar a hoje</button>'}${same(dt, proxDom) ? '' : `<button type="button" id="mDom">${hoje.getDay() === 0 ? 'Ir ao domingo' : 'Ir ao próximo domingo'}</button>`}</div>`}
        ${typeof ritoHTML === 'function' ? ritoHTML() : ''}
      </div>
    `)}
    ${temPT ? '' : '<div class="aviso"><p>O Próprio desta Missa ainda está só em latim; a tradução de apoio está em andamento.</p></div>'}
    ${chave(dt) === '10-12' ? '<div class="aviso"><p>A Missa própria de Nossa Senhora Aparecida (Brasil) não está incluída; abaixo, a Missa do dia.</p></div>' : ''}

    ${op.opcoes.length > 1 || c.triduo ? '<div class="stack">' : ''}
      ${op.opcoes.length > 1 ? `<div class="seg" role="group" aria-label="Escolha da Missa" id="mOp">${op.opcoes.map((o, i) => `<button type="button" data-i="${i}" aria-pressed="${o === sel}">${esc(o.rotulo)}</button>`).join('')}</div>` : ''}
      ${c.triduo ? '<p class="small muted">Neste dia a liturgia é própria e vem inteira abaixo, na ordem: não se usa o Ordinário.</p>' : ''}
    ${op.opcoes.length > 1 || c.triduo ? '</div>' : ''}

    ${entenderHTML(m, c)}

    ${m.p.Prelude ? `<section class="folio mbloco" id="m-rito"><div class="mcab"><h2>${c.triduo ? tituloRito : RITO_ANTES[m.k] || 'Antes da Missa'}</h2><span class="mla">Ritus</span></div>${linhasHTML(m.p.Prelude, ptParte(m, 'Prelude')).replace(rub(RITO_ANTES[m.k] || ' '), '')}</section>` : ''}
    ${corpo}

    <section class="secao stack" id="mPreg" aria-label="Sobre este dia" hidden></section>
    ${preparacaoHTML()}
    ${emCasaHTML(dt)}
  </div>

  <div class="mslim" id="mSlim" aria-hidden="true" data-cor="${L.cor}"><span>${esc(L.titulo)}</span></div>

  <div class="thumbbar" id="mThumb"><div class="thumb-in">
    <div class="seg" role="group" aria-label="Idioma" id="mLang">${[['la', 'Latim'], ['pt', 'Português'], ['ambos', 'Ambos']].map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${MLANG === v}">${l}</button>`).join('')}</div>
    <button class="btn" type="button" id="mIndiceBtn" aria-haspopup="dialog">Índice</button>
    <button class="btn" type="button" id="mOptsBtn" aria-haspopup="dialog">Opções</button>
  </div></div>

  <dialog class="sheet" id="mIndice" aria-label="Partes da Missa">
    <div class="sheet-head"><span class="titsec">Partes da Missa</span><button type="button" class="linkbtn" data-fechar>Fechar</button></div>
    <ul>${indice.map(([id, t]) => `<li><a href="#missa" data-alvo="${id}">${t}</a></li>`).join('')}</ul>
  </dialog>

  <dialog class="sheet" id="mOpts" aria-label="Opções da Missa">
    <div class="sheet-head"><span class="titsec">Opções</span><button type="button" class="linkbtn" data-fechar>Fechar</button></div>
    <div class="opt-row">
      <div class="seg" role="group" aria-label="O que mostrar" id="mModo">${[['completa', 'Missa inteira'], ['proprio', 'Só o Próprio']].map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${mModo === v}">${l}</button>`).join('')}</div>
      <div><button class="btn" type="button" id="mRub" aria-pressed="${mRub}">${mRub ? 'Rubricas: sim' : 'Rubricas: não'}</button></div>
      <p class="small muted">${esc(MISSAL.ordo.aviso)}</p>
    </div>
  </dialog>`;

  aliviarMissa([chaveDia, idx, mModo, MLANG, mRub].join('|'), !mDestino && !lugar);
  pregConvite($('#mPreg'), dt, 60);
  const ir = (d, foco) => {
    missaDia = d; renderMissa(); window.scrollTo(0, 0);
    const alvo = document.getElementById(foco) || document.querySelector('#v-missa h1');
    if (alvo) { if (!alvo.matches('button, input')) alvo.setAttribute('tabindex', '-1'); alvo.focus({ preventScroll: true }); }
    anunciarDia(diaLiturgico(d).titulo, d);
  };
  $('#mPrev').addEventListener('click', () => ir(add(dt, -1), 'mPrev'));
  $('#mNext').addEventListener('click', () => ir(add(dt, 1), 'mNext'));
  const bH = $('#mHoje'), bD = $('#mDom');
  if (bH) bH.addEventListener('click', () => ir(hoje));
  if (bD) bD.addEventListener('click', () => ir(proxDom));
  const campo = $('#mData');
  campo.addEventListener('click', () => { try { campo.showPicker(); } catch (e) { /* sem showPicker: o toque nativo abre */ } });
  campo.addEventListener('change', e => { if (e.target.value) ir(fromIso(e.target.value), 'mData'); });
  ligarLinhaFina();
  ajustarData(dt, hoje);
  const topo = document.querySelector('.top'); if (topo) topo.dataset.cor = L.cor;   /* a faixa do app toma a cor da Missa mostrada */
  const seg = (id, fn) => { const s = document.getElementById(id); if (s) s.addEventListener('click', e => { const b = e.target.closest('button'); if (b) fn(b); }); };
  seg('mOp', b => { mOpcao[chaveDia] = +b.dataset.i; renderMissa(); });
  seg('mLang', b => { MLANG = b.dataset.v; store.set('missaLang', MLANG); renderMissa(); });
  seg('mModo', b => { mAntes = ''; mModo = b.dataset.v; store.set('missaModo', mModo); renderMissa(); });
  $('#mRub').addEventListener('click', () => { mRub = !mRub; store.set('missaRub', mRub); renderMissa(); });
  /* Folhas: Índice e Opções */
  const fIndice = $('#mIndice'), fOpts = $('#mOpts');
  [fIndice, fOpts].forEach(f => {
    f.addEventListener('click', e => { const r = f.getBoundingClientRect(); if (e.clientY < r.top || e.target.closest('[data-fechar]')) f.close(); });
  });
  fOpts.addEventListener('close', () => { mOptAberto = false; });
  $('#mIndiceBtn').addEventListener('click', () => fIndice.showModal());
  $('#mOptsBtn').addEventListener('click', () => { mOptAberto = true; fOpts.showModal(); });
  if (mOptAberto) fOpts.showModal();
  fIndice.addEventListener('click', e => {
    const a = e.target.closest('a[data-alvo]'); if (!a) return;
    e.preventDefault(); if (mSoltar) mSoltar(); fIndice.close();
    const alvo = document.getElementById(a.dataset.alvo);
    if (alvo) alvo.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    const tit = alvo && alvo.querySelector('h2, summary');   /* o leitor de tela continua dali, e não do alto da página */
    if (tit) { tit.setAttribute('tabindex', '-1'); tit.focus({ preventScroll: true }); }
  });
  /* Capitulares: no começo das partes maiores, em latim e em português, e só se o texto começar por letra.
     Linha que abre com marca (℣, ℟, S., M.) ou com rubrica entre parênteses fica de fora, e texto curto também. */
  const GRANDES = ['introito', 'evangelho', 'canon', 'Introitus', 'Evangelium'];
  ['introito', 'coleta', 'epistola', 'evangelho', 'ofertorio', 'prefacio', 'canon', 'comunhao', 'poscomunhao',
   'p-Introitus', 'p-Oratio', 'p-Lectio', 'p-Evangelium', 'p-Offertorium', 'p-Secreta', 'p-_prefacio', 'p-Communio', 'p-Postcommunio'].forEach(sid => {
    const sec = document.getElementById('m-' + sid); if (!sec) return;
    const ev = /evangelho|Evangelium/.test(sid);
    const linhas = [...sec.querySelectorAll('.mlin')];
    const ini = ev ? linhas.findIndex(l => l.querySelector('.ml-h')) + 1 : 0;
    for (const l of linhas.slice(ini)) {
      const la = l.querySelector('.ml'), pt = l.querySelector('.mp');
      const col = [la, pt].filter(Boolean);
      if (!col.length || col.some(x => x.classList.contains('ml-h') || x.classList.contains('ml-c'))) continue;
      if (col.some(x => x.firstChild && x.firstChild.nodeType === 1 && x.firstChild.classList.contains('vr'))) continue;
      if (col.some(x => !/^\p{L}/u.test(x.textContent.trim()) || x.textContent.trim().length < 40)) continue;
      const grande = GRANDES.some(g => sid.endsWith(g)) && col.every(x => x.textContent.trim().length > 90);
      col.forEach(x => x.classList.add('capitular', ...(grande ? ['grande'] : [])));
      break;
    }
  });
  if (typeof ligarRito === 'function') ligarRito();
  ligarPrancha();
  ligarEntender();
  ligarEmCasa(dt);
  ligarPreparacao();
  if (mDestino) {
    const casa = mDestino === 'casa'; mDestino = '';
    if (casa) irNaMissa(() => { const el = $('#m-casa'); return el && el.getBoundingClientRect().top + window.scrollY - 60; });
  } else if (mVoltar) {
    mVoltar = false;
    if (lugar && lugar.d === iso(dt)) irNaMissa(() => {
      const el = document.getElementById(lugar.id); if (!el) return null;
      const r = el.getBoundingClientRect();
      return r.top + window.scrollY + lugar.r * r.height;
    });
  }
}

/* Anúncio do dia novo para leitores de tela (a região fica fora da tela, que é redesenhada) */
function anunciarDia(titulo, d) {
  let r = document.getElementById('mAnuncio');
  if (!r) { r = document.createElement('p'); r.id = 'mAnuncio'; r.className = 'sr'; r.setAttribute('role', 'status'); document.body.appendChild(r); }
  r.textContent = '';
  setTimeout(() => { r.textContent = 'Missa de ' + DIAS[d.getDay()].toLowerCase() + ', ' + d.getDate() + ' de ' + MESES[d.getMonth()] + ': ' + titulo; }, 60);
}
/* A data cabe no botão: se não couber por extenso, abrevia o dia da semana e, no limite, o mês */
const DIA_ABREV = ['dom.', 'seg.', 'ter.', 'qua.', 'qui.', 'sex.', 'sáb.'];
function ajustarData(dt, hoje) {
  const t = document.querySelector('.mdata-txt'); if (!t) return;
  const ano = dt.getFullYear() !== hoje.getFullYear() ? ' de ' + dt.getFullYear() : '', d = dt.getDate() === 1 ? '1º' : dt.getDate();
  const formas = [DIAS[dt.getDay()].toLowerCase() + ', ' + d + ' de ' + MESES[dt.getMonth()] + ano, DIA_ABREV[dt.getDay()] + ', ' + d + ' de ' + MESES[dt.getMonth()] + ano, DIA_ABREV[dt.getDay()] + ', ' + d + ' ' + MESES[dt.getMonth()].slice(0, 3) + '.' + (ano ? ' ' + dt.getFullYear() : '')];
  /* medir só no quadro seguinte: medir já aqui obrigava o telefone a dispor a Missa inteira uma vez a mais */
  const fit = () => requestAnimationFrame(() => { if (!t.isConnected) return; for (const f of formas) { t.textContent = f; if (t.scrollWidth <= t.clientWidth + 1) return; } });
  refazData = fit;
  fit();
  if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => { if (t.isConnected) fit(); });
}
/* girar o aparelho muda a largura: a data volta a ser escolhida */
let refazData = null;
window.addEventListener('resize', () => { if (refazData) refazData(); });
/* Linha fina com o nome do dia: aparece quando o topo da Missa sai da tela */
let mObs = null;
function ligarLinhaFina() {
  if (mObs) mObs.disconnect();
  const hero = document.querySelector('#v-missa .hero'), fina = document.getElementById('mSlim');
  if (!hero || !fina || !('IntersectionObserver' in window)) return;
  mObs = new IntersectionObserver(([e]) => fina.classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
  mObs.observe(hero);
}

/* ---------- Barra do polegar: some ao rolar para baixo, volta ao rolar para cima ---------- */
(function () {
  let y = window.scrollY;
  window.addEventListener('scroll', () => {
    const b = document.getElementById('mThumb'); if (!b) return;
    const ny = window.scrollY, d = ny - y;
    if (Math.abs(d) < 8) return;
    const ocultar = d > 0 && ny > 120;
    b.classList.toggle('oculta', ocultar); b.inert = ocultar;
    y = ny;
  }, { passive: true });
})();

/* ---------- Preparação e ação de graças (data/oracoes.json, carregado sob demanda) ---------- */
/* Latim: Divinum Officium (Post.txt, Ordo67.txt) e Wikisource latina (En ego). Sem notas de indulgência. */
let mPrepAberta = false;
function preparacaoHTML() {
  return `<div class="folio"><details class="det" id="mPrep"${mPrepAberta ? ' open' : ''}><summary>Preparação e ação de graças</summary>
    <div class="det-corpo" id="mPrepCorpo">${esqueletoHTML(4)}</div></details></div>`;
}
function ligarPreparacao() {
  const det = document.getElementById('mPrep'), corpo = document.getElementById('mPrepCorpo'); if (!det) return;
  det.addEventListener('toggle', () => { mPrepAberta = det.open; });
  carregarOracoes().then(d => {
    if (!corpo.isConnected) return;
    const acao = d.acao.map(a => `<h3 class="par-h">${esc(a.t)}</h3>${a.sub ? `<p class="par-r">${esc(a.sub)}</p>` : ''}${parHTML(a.rows, MLANG)}`).join('');
    corpo.innerHTML = `${missaComFrutoHTML()}<h3 class="par-h">Preparação</h3>${parHTML(d.preparacao, MLANG)}<div data-atos="antes"></div>
      <h3 class="par-h">Ação de graças</h3><p class="par-r">Depois da Comunhão, em silêncio e sem pressa. A comunhão espiritual está logo abaixo, em "Domingo em casa".</p>${acao}<div data-atos="depois"></div>`;
    Devocionario.comunhao(corpo);
  }).catch(() => { if (corpo.isConnected) corpo.innerHTML = '<p class="small muted">Não foi possível carregar essas orações. Abra o app uma vez com internet para guardá-las no aparelho.</p>'; });
}

/* ---------- Domingo em casa (o que já existia na aba) ---------- */
function emCasaHTML(dt) {
  const dom = dt.getDay() === 0 ? dt : add(dt, 7 - dt.getDay());
  const ultConf = store.iso('ultimaConfissao');
  const dias = ultConf ? diff(fromIso(ultConf), HOJE()) : null;
  const domMarc = store.obj('domingo:' + iso(dom));
  return `
    <div class="folio" id="m-casa">
      <span class="rubrica">Domingo em casa · ${dataCurta(dom)}</span>
      <div class="stack">
        <p>Participe da Missa da sua paróquia e, em casa, una-se à liturgia tradicional do dia.</p>
        <div class="check" id="domCheck">
          ${[['missa', 'Missa dominical, onde você puder ir.'], ['proprio', 'Ler o Próprio da Missa de 1962 do dia (acima, em "Só o Próprio").'], ['comunhao', 'Comunhão espiritual, sobretudo se não puder comungar sacramentalmente.'], ['terco', 'Terço em família.'], ['evangelho', 'Leia o Evangelho no Próprio (acima) e, se quiser, o texto da semana em Formação > Pregações. Depois pergunte: o que o Senhor me pede nesta semana?']].map(([id, t]) =>
            `<label for="d-${id}"><input type="checkbox" id="d-${id}" data-id="${id}" ${domMarc[id] ? 'checked' : ''}><span class="t">${esc(t)}</span></label>`).join('')}
        </div>
      </div>
    </div>
    <div class="folio">${oracaoHTML('comunhao')}</div>
    <div class="grid2">
      <div class="folio stack">
        <span class="rubrica">Missa tradicional mais próxima</span>
        
        <label class="field" for="tlm"><span>Local, horário e distância</span>
          <textarea id="tlm" placeholder="Ex.: Capela de ..., 1º domingo do mês, 10h. 2h de viagem.">${esc(store.get('tlm', ''))}</textarea></label>
        <p class="small muted">Programe-se para ir de tempos em tempos e aproveite para se confessar.</p>
      </div>
      <div class="folio stack">
        <span class="rubrica">Confissão</span>
        <label class="field" for="confMissa"><span>Última confissão</span><input type="date" id="confMissa" max="${iso(HOJE())}" value="${esc(ultConf)}"></label>
        ${dias == null ? '' : `<p class="${dias > 30 ? 'rub' : 'muted'}">${dias < 0 ? 'Essa data ainda não chegou: confira o dia e o ano.' : dias === 0 ? 'Hoje. Deo gratias!' : (dias === 1 ? 'Há 1 dia.' : 'Há ' + dias + ' dias.') + (dias > 30 ? ' Que tal marcar uma confissão?' : '')}</p>`}
      </div>
    </div>`;
}
function ligarEmCasa(dt) {
  const dom = dt.getDay() === 0 ? dt : add(dt, 7 - dt.getDay());
  $('#domCheck').addEventListener('change', e => {
    const id = e.target.dataset.id; if (!id) return;
    const m = store.obj('domingo:' + iso(dom)); m[id] = e.target.checked; store.set('domingo:' + iso(dom), m);
  });
  $('#tlm').addEventListener('input', e => store.set('tlm', e.target.value));
  $('#confMissa').addEventListener('change', e => { store.set('ultimaConfissao', e.target.value); renderMissa(); });
}
