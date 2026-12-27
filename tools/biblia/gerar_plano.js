/* Gera data/biblia.json: comprimentos dos capítulos (em palavras e versículos) e o plano "Bíblia em um ano" (história da salvação).
   Uso: node tools/biblia/gerar_plano.js <DRC.json> [saida]
   Fonte dos comprimentos: Douay-Rheims, revisão de Challoner (DRC), domínio público (Vulgata, numeração dos Salmos da Vulgata,
   cânon de 73 livros), arquivo formats/json/DRC.json de github.com/scrollmapper/bible_databases (MIT). Só os números entram no app, nunca o texto.
   Determinístico: mesma entrada, mesma saída. */
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', '..');
const src = fs.readFileSync(path.join(raiz, 'formacao.js'), 'utf8');
const { BIB_LIVROS } = new Function(src + '\nreturn { BIB_LIVROS };')();
const drc = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const saida = process.argv[3] || path.join(raiz, 'data', 'biblia.json');

const NOMES = { Genesis: 'Gn', Exodus: 'Ex', Leviticus: 'Lv', Numbers: 'Nm', Deuteronomy: 'Dt', Joshua: 'Js', Judges: 'Jz', Ruth: 'Rt', 'I Samuel': '1Sm', 'II Samuel': '2Sm',
  'I Kings': '1Rs', 'II Kings': '2Rs', 'I Chronicles': '1Cr', 'II Chronicles': '2Cr', Ezra: 'Esd', Nehemiah: 'Ne', Tobit: 'Tb', Judith: 'Jt', Esther: 'Est', Job: 'Jó', Psalms: 'Sl',
  Proverbs: 'Pr', Ecclesiastes: 'Ecl', 'Song of Solomon': 'Ct', Wisdom: 'Sb', Sirach: 'Eclo', Isaiah: 'Is', Jeremiah: 'Jr', Lamentations: 'Lm', Baruch: 'Br', Ezekiel: 'Ez', Daniel: 'Dn',
  Hosea: 'Os', Joel: 'Jl', Amos: 'Am', Obadiah: 'Ab', Jonah: 'Jn', Micah: 'Mq', Nahum: 'Na', Habakkuk: 'Hc', Zephaniah: 'Sf', Haggai: 'Ag', Zechariah: 'Zc', Malachi: 'Ml',
  'I Maccabees': '1Mc', 'II Maccabees': '2Mc', Matthew: 'Mt', Mark: 'Mc', Luke: 'Lc', John: 'Jo', Acts: 'At', Romans: 'Rm', 'I Corinthians': '1Co', 'II Corinthians': '2Co', Galatians: 'Gl',
  Ephesians: 'Ef', Philippians: 'Fl', Colossians: 'Cl', 'I Thessalonians': '1Ts', 'II Thessalonians': '2Ts', 'I Timothy': '1Tm', 'II Timothy': '2Tm', Titus: 'Tt', Philemon: 'Fm', Hebrews: 'Hb',
  James: 'Tg', 'I Peter': '1Pd', 'II Peter': '2Pd', 'I John': '1Jo', 'II John': '2Jo', 'III John': '3Jo', Jude: 'Jd', 'Revelation of John': 'Ap' };
const palavras = t => t.trim().split(/\s+/).filter(Boolean).length;

/* comprimentos por capítulo, na ordem de BIB_LIVROS */
const ab2i = {}; BIB_LIVROS.forEach((l, i) => { ab2i[l[0]] = i; });
const inicio = []; let n = 0; BIB_LIVROS.forEach(l => { inicio.push(n); n += l[2]; });
const W = new Array(n).fill(0), V = new Array(n).fill(0), VW = new Array(n);   /* VW: palavras de cada versículo */
drc.books.forEach(b => {
  const ab = NOMES[b.name]; if (!ab) return;
  const i = ab2i[ab]; if (b.chapters.length !== BIB_LIVROS[i][2]) throw new Error('capítulos de ' + b.name);
  b.chapters.forEach((c, k) => {
    const g = inicio[i] + k, ws = c.verses.map(v => palavras(v.text));
    c.verses.forEach((v, j) => { if (v.verse !== j + 1) throw new Error('versículos fora de ordem em ' + b.name + ' ' + c.chapter); });
    VW[g] = ws; W[g] = ws.reduce((a, x) => a + x, 0); V[g] = ws.length;
  });
});
if (W.some(x => !x)) throw new Error('capítulo sem texto na fonte');
const cap = (ab, c) => inicio[ab2i[ab]] + c - 1;
const livroDe = g => { let i = 0; while (i + 1 < inicio.length && inicio[i + 1] <= g) i++; return i; };

/* unidade = [capítulo, v1, v2, palavras]; um capítulo inteiro tem v1 = 1 e v2 = último versículo */
const inteira = g => [g, 1, V[g], W[g]];
const parte = (g, a, b) => [g, a, b, VW[g].slice(a - 1, b).reduce((s, x) => s + x, 0)];
const faixa = (seg, dividir) => {
  const u = [];
  seg.forEach(([ab, a, b]) => { for (let c = a; c <= b; c++) { const g = cap(ab, c); (dividir && dividir(g) ? dividir(g) : [inteira(g)]).forEach(x => u.push(x)); } });
  return u;
};

/* ---- 1. História da salvação (períodos) ---- */
const PERIODOS = [
  ['origens', [['Gn', 1, 50], ['Jó', 1, 42]]],
  ['exodo', [['Ex', 1, 40], ['Lv', 1, 27], ['Nm', 1, 36], ['Dt', 1, 34]]],
  ['terra', [['Js', 1, 24], ['Jz', 1, 21], ['Rt', 1, 4]]],
  ['reino', [['1Sm', 1, 31], ['2Sm', 1, 24], ['1Cr', 1, 29], ['1Rs', 1, 11], ['2Cr', 1, 9]]],
  ['dividido', [['1Rs', 12, 22], ['2Cr', 10, 20], ['2Rs', 1, 14], ['2Cr', 21, 25], ['Jn', 1, 4], ['Am', 1, 9], ['Os', 1, 14], ['2Rs', 15, 17], ['2Cr', 26, 28], ['Is', 1, 39], ['Mq', 1, 7], ['Tb', 1, 14]]],
  ['exilio', [['2Rs', 18, 21], ['2Cr', 29, 33], ['Na', 1, 3], ['Jt', 1, 16], ['2Rs', 22, 23], ['2Cr', 34, 35], ['Sf', 1, 3], ['Hc', 1, 3], ['Jr', 1, 52], ['2Rs', 24, 25], ['2Cr', 36, 36],
    ['Lm', 1, 5], ['Br', 1, 6], ['Ab', 1, 1], ['Ez', 1, 48], ['Dn', 1, 14], ['Is', 40, 66]]],
  ['retorno', [['Esd', 1, 6], ['Ag', 1, 2], ['Zc', 1, 14], ['Est', 1, 16], ['Esd', 7, 10], ['Ne', 1, 13], ['Ml', 1, 4], ['Jl', 1, 3]]],
  ['macabeus', [['1Mc', 1, 16], ['2Mc', 1, 15]]]
];
const hist = [], histPeriodos = [];
PERIODOS.forEach(([id, seg]) => { histPeriodos.push([id, hist.length]); faixa(seg).forEach(u => hist.push(u)); });

/* ---- 2. Novo Testamento: grupos intercalados ---- */
const GRUPOS_NT = [['Mt'], ['At', 'Rm', '1Co', '2Co', 'Gl'], ['Mc'], ['Ef', 'Fl', 'Cl', '1Ts', '2Ts', 'Fm', '1Tm', '2Tm', 'Tt'], ['Lc'], ['Hb', 'Tg', '1Pd', '2Pd'], ['Jo'], ['1Jo', '2Jo', '3Jo', 'Jd', 'Ap']];
const LIMITE_PARTE = 420;   /* capítulos do NT são lidos em partes de cerca de 420 palavras (no máximo 4 partes) */
/* Onde começa cada parte de um capítulo longo do NT: no início de uma cena, parábola ou discurso (numeração da Vulgata), não por contagem de palavras. */
const CORTES_NT = {};
`Mt 5:21 6:19 7:15 8:18 9:18 10:24 11:20 12:22,38 13:24,44 14:22 15:21 16:13 18:15 19:16 20:17 21:18,33 22:23 23:13 24:29 25:31 26:17,36,57 27:27,45
At 1:15 2:22 4:23 5:17 7:20,44 8:26 9:20,32 10:24,34 11:19 12:18 13:16,42 15:22 16:16 17:16 18:18 19:21 20:17 21:17 22:22 23:12 25:13 26:19 27:27 28:17
Rm 1:18 8:18 9:14 11:13 15:14
1Co 1:18 7:25 9:15 10:14 11:17 14:26 15:20,35
2Co 11:16
Gl 3:15
Mc 1:21 2:18 3:20 4:21 5:21 6:14,30 7:24 8:22 9:13,29 10:17,35 11:15 12:18,35 13:14 14:17,32,53 15:21
Fl 1:12
Cl 1:15
Lc 1:26,39,57 2:21,41 3:21 4:31 5:17 6:20,39 7:18,36 8:22,40 9:18,37 10:25 11:14,37 12:22,35 13:22 14:15 15:11 16:19 17:20 18:18 19:28 20:20 21:20 22:24,47 23:26,44 24:36
Hb 9:15 10:19 11:17 12:14
Jo 1:29 3:22 4:27,43 5:19 6:22,41,61 7:25 8:21,48 9:18 10:22 11:17,45 12:20,37 13:21 14:15 16:16 17:9 18:28 19:17 20:19 21:15
1Jo 2:18
Ap 2:12 3:7 14:14 18:9 19:11 21:9`.split("\n").forEach(l => { const [ab, ...c] = l.split(" "); c.forEach(x => { const [k, v] = x.split(":"); CORTES_NT[cap(ab, +k)] = v.split(",").map(Number); }); });
const divNT = g => {
  const k = Math.min(4, Math.round(W[g] / LIMITE_PARTE)); if (k < 2) return null;
  const c = CORTES_NT[g]; if (!c || c.length !== k - 1) throw new Error('sem divisão natural para o capítulo ' + g);
  return [1, ...c].map((v, i) => parte(g, v, i < c.length ? c[i] - 1 : V[g]));
};
const nt = [];
GRUPOS_NT.forEach(gr => gr.forEach(ab => { for (let c = 1; c <= BIB_LIVROS[ab2i[ab]][2]; c++) { const g = cap(ab, c), p = divNT(g); (p || [inteira(g)]).forEach(x => nt.push(x)); } }));

/* ---- 3. Salmos e Sabedoria: Salmos duas vezes, os livros sapienciais entre as duas leituras ---- */
const divSl = g => g === cap('Sl', 118) ? [parte(g, 1, 88), parte(g, 89, 176)] : null;
const salmos = () => faixa([['Sl', 1, 150]], divSl);
const sab = [...salmos(), ...faixa([['Pr', 1, 31], ['Ecl', 1, 12], ['Ct', 1, 8], ['Sb', 1, 19], ['Eclo', 1, 51]]), ...salmos()];

const faixas = { hist, nt, sab };
const DIAS = 365;
Object.keys(faixas).forEach(k => { if (faixas[k].length < DIAS) throw new Error('faixa ' + k + ' tem só ' + faixas[k].length + ' unidades'); });

/* ---- 4. Repartir em 365 dias: busca local (recozimento simulado, semente fixa) ---- */
let semente = 20260103;
const rnd = () => { semente |= 0; semente = semente + 0x6D2B79F5 | 0; let t = Math.imul(semente ^ semente >>> 15, 1 | semente); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ids = ['hist', 'nt', 'sab'];
const pre = {}, tot = {};
ids.forEach(k => { const a = [0]; faixas[k].forEach(u => a.push(a[a.length - 1] + u[3])); pre[k] = a; tot[k] = a[a.length - 1]; });
const totalAno = ids.reduce((s, k) => s + tot[k], 0), alvo = totalAno / DIAS;
const LEI = new Set(['Lv', 'Nm', 'Dt']), NARRA = new Set(['Mt', 'Mc', 'Lc', 'Jo', 'At']);
const abDe = u => BIB_LIVROS[livroDe(u[0])][0];
const corte = {};
ids.forEach(k => { corte[k] = []; const U = faixas[k].length; for (let d = 0; d < DIAS; d++) { let c = Math.round(pre[k].length > 0 ? bisect(pre[k], tot[k] * (d + 1) / DIAS) : 0); c = Math.max(c, (corte[k][d - 1] || 0) + 1); c = Math.min(c, U - (DIAS - 1 - d)); corte[k].push(c); } });
function bisect(a, x) { let lo = 0, hi = a.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (a[m] < x) lo = m + 1; else hi = m; } return lo > 0 && x - a[lo - 1] < a[lo] - x ? lo - 1 : lo; }
const ini = (k, d) => d === 0 ? 0 : corte[k][d - 1];
const palDia = d => ids.reduce((s, k) => s + pre[k][corte[k][d]] - pre[k][ini(k, d)], 0);
/* violação da regra da lei: dia só com Levítico, Números ou Deuteronômio na história, sem Evangelho nem Atos */
function viola(d) {
  const h = faixas.hist.slice(ini('hist', d), corte.hist[d]);
  if (!h.length || !h.every(u => LEI.has(abDe(u)))) return 0;
  return faixas.nt.slice(ini('nt', d), corte.nt[d]).some(u => NARRA.has(abDe(u))) ? 0 : 1;
}
const PESO_LEI = 4e8, PESO_FIO = 0.004;
const custoDia = d => { const x = palDia(d) - alvo; return x * x + PESO_LEI * viola(d); };
const desvio = (k, d) => { const x = pre[k][corte[k][d]] - tot[k] * (d + 1) / DIAS; return PESO_FIO * x * x; };
const custoLocal = (k, b) => custoDia(b) + (b + 1 < DIAS ? custoDia(b + 1) : 0) + desvio(k, b);
const T0 = 60000, N = 3000000;
for (let it = 0; it < N; it++) {
  const temp = T0 * Math.pow(1e-4, it / N);
  const k = ids[(rnd() * 3) | 0], b = (rnd() * (DIAS - 1)) | 0, passo = rnd() < 0.5 ? -1 : 1;
  if (rnd() < 0.25) {   /* desloca um bloco de cortes de uma vez */
    const m = 1 + ((rnd() * 40) | 0), f = Math.min(DIAS - 2, b + m - 1);
    if (passo < 0 ? corte[k][b] - 1 <= ini(k, b) : corte[k][f] + 1 >= corte[k][f + 1]) continue;
    const soma = () => { let c = 0; for (let d = b; d <= f + 1; d++) c += custoDia(d); for (let d = b; d <= f; d++) c += desvio(k, d); return c; };
    const a0 = soma(); for (let d = b; d <= f; d++) corte[k][d] += passo;
    const dc = soma() - a0;
    if (dc > 0 && rnd() >= Math.exp(-dc / temp)) for (let d = b; d <= f; d++) corte[k][d] -= passo;
    continue;
  }
  const novo = corte[k][b] + passo;
  if (novo <= ini(k, b) || novo >= corte[k][b + 1]) continue;
  const antes = custoLocal(k, b); corte[k][b] = novo;
  const depois = custoLocal(k, b), dc = depois - antes;
  if (dc > 0 && rnd() >= Math.exp(-dc / temp)) corte[k][b] = novo - passo;
}
/* descida final, sem temperatura */
for (let rodada = 0, mexeu = true; mexeu && rodada < 50; rodada++) {
  mexeu = false;
  ids.forEach(k => { for (let b = 0; b < DIAS - 1; b++) for (const passo of [-1, 1]) {
    const novo = corte[k][b] + passo; if (novo <= ini(k, b) || novo >= corte[k][b + 1]) continue;
    const antes = custoLocal(k, b); corte[k][b] = novo;
    if (custoLocal(k, b) < antes) mexeu = true; else corte[k][b] = novo - passo;
  } });
}
let viol = 0; for (let d = 0; d < DIAS; d++) viol += viola(d);
const pd = Array.from({ length: DIAS }, (_, d) => palDia(d)).sort((a, b) => a - b);
console.error('palavras no ano', totalAno, 'média/dia', Math.round(alvo), 'menor', pd[0], 'mediana', pd[DIAS >> 1], 'maior', pd[DIAS - 1], 'violações da regra da lei', viol);
if (viol) { for (let d = 0; d < DIAS; d++) if (viola(d)) console.error('dia', d + 1, faixas.hist.slice(ini('hist', d), corte.hist[d]).map(abDe).join(), '/', faixas.nt.slice(ini('nt', d), corte.nt[d]).map(abDe).join());
  const a = []; for (let d = 30; d < 120; d += 5) a.push((d + 1) + ':' + abDe(faixas.hist[ini('hist', d)]) + '|' + abDe(faixas.nt[ini('nt', d)])); console.error(a.join(' ')); throw new Error('regra da lei violada em ' + viol + ' dia(s)'); }

const out = {
  fonte: 'Comprimentos (palavras e versículos) de cada capítulo, contados na Bíblia Douay-Rheims, revisão de Challoner (DRC), domínio público, cânon de 73 livros e numeração da Vulgata (Salmos incluídos); arquivo formats/json/DRC.json de github.com/scrollmapper/bible_databases (licença MIT, texto em domínio público). O app guarda só os números, nunca o texto. Gerado por tools/biblia/gerar_plano.js.',
  palavras: W, versos: V,
  periodos: histPeriodos,
  un: faixas, corte
};
fs.writeFileSync(saida, JSON.stringify(out));
console.error('escrito', saida, fs.statSync(saida).size, 'bytes');
