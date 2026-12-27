/* Confere data/canto.json: fonte, licença e estrutura do GABC de cada peça; o GABC igual ao arquivo de origem (se DO_REPO apontar
   para uma cópia do Divinum Officium); e as palavras latinas da partitura comparadas com o texto que o app mostra (data/oracoes.json).
   Diferenças de texto NÃO são escondidas: todas são impressas; só falha a que não estiver em DIFERENCAS_CONHECIDAS.
   Uso: node tools/testes/canto.js   (opcional: DO_REPO=<pasta do Divinum Officium> GB_DIR=<pasta do GregoBase> node tools/testes/canto.js) */
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', '..');
const { cantoTexto } = require(path.join(raiz, 'canto.js'));
const dados = JSON.parse(fs.readFileSync(path.join(raiz, 'data/canto.json'), 'utf8'));
const orac = JSON.parse(fs.readFileSync(path.join(raiz, 'data/oracoes.json'), 'utf8'));
const idx = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const erros = [], avisos = [];
const err = (id, m) => erros.push(id + ': ' + m);

/* Normaliza para comparar: minúsculas, sem acentos, æ→ae, œ→oe, j→i, v→u (as duas grafias do latim), sem pontuação. */
const norm = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/æ/g, 'ae').replace(/œ/g, 'oe')
  .replace(/j/g, 'i').replace(/v/g, 'u').replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);

/* ---- Texto do app para cada peça (palavras normalizadas) ---- */
const ordo = JSON.parse(fs.readFileSync(path.join(raiz, 'data/missal/la-ordo.json'), 'utf8'));
const ordinario = JSON.parse(fs.readFileSync(path.join(raiz, 'data/missal/ordinario.json'), 'utf8'));
const tempora = JSON.parse(fs.readFileSync(path.join(raiz, 'data/missal/la-tempora.json'), 'utf8'));
/* as linhas 't' do começo, até o primeiro versículo/resposta/oração (a antífona propriamente dita) */
function antesDoVersiculo(rows) { const o = []; for (const r of rows) { if (r[0] !== 't' || /^Or[eé]mus/i.test(r[1])) break; o.push(r[1]); } return o.join(' '); }
/* linhas "t|texto" do missal: texto das 't' */
const linhasT = arr => arr.filter(l => l.startsWith('t|')).map(l => l.slice(2));
function appTexto(ref) {
  const [grupo, chave] = ref.split(/:(.+)/);
  if (grupo === 'mariana') return antesDoVersiculo(orac.completas.mariana[chave].rows);
  if (grupo === 'completas') {   /* o hino inteiro: as linhas 't' seguidas a partir de "Te lucis" (3 estrofes e o Amen) */
    const rows = orac.completas.rows, i = rows.findIndex(r => r[0] === 't' && /^Te lucis/.test(r[1])), o = [];
    for (let k = i; k < rows.length && rows[k][0] === 't'; k++) o.push(rows[k][1]);
    return o.join(' ');
  }
  if (grupo === 'ordo') {   /* Asperges/Vidi aquam: antífona + salmo + Glória (chave "Gloria" do missal), sem a repetição final */
    const l = ordo[chave], o = [];
    for (const x of l) { if (x.startsWith('t|')) o.push(x.slice(2).replace(/^(Ant|Ps)\.\s*/, '').replace(/\t_/g, '')); else if (x === 'k|Gloria') { o.push(ordo['or:Gloria'].map(l => l.slice(2)).join(' ')); break; } }
    return o.join(' ');
  }
  if (grupo === 'kyrie') {   /* as invocações do Ordinário, sem repetir linhas iguais seguidas */
    const b = ordinario.blocos.find(x => x.id === 'kyrie'), o = [];
    for (const it of b.itens) if (it.la && it.la !== o[o.length - 1]) o.push(it.la);
    return o.join(' ');
  }
  if (grupo === 'sequencia') return linhasT(tempora[chave].p.Sequentia).join(' ');
  if (grupo === 'acao') return orac.acao.find(a => /^Adoro te/.test(a.t)).rows.filter(r => r[0] === 't').map(r => r[1]).join(' ');
  throw new Error('referência desconhecida: ' + ref);
}
/* A partitura do Kyrie repete linhas ("iij."): compara sem repetições seguidas */
function palavrasDaPartitura(p) {
  let t = cantoTexto(p.gabc);
  if (p.texto === 'kyrie') { const ls = t.split('\n'), o = []; for (const l of ls) if (l !== o[o.length - 1]) o.push(l); t = o.join('\n'); }
  return t;
}
/* Diferença por LCS: devolve ["-palavra do app", "+palavra da partitura", ...] */
function difPalavras(a, b) {
  const n = a.length, m = b.length, L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = []; let i = 0, j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && a[i] === b[j]) { i++; j++; } else if (j < m && (i === n || L[i][j + 1] >= L[i + 1][j])) out.push('+' + b[j++]); else out.push('-' + a[i++]);
  }
  return out;
}
/* Diferenças de TEXTO aceitas e explicadas: id → { esperado: [...diferenças exatas], porque }. Qualquer outra diferença falha. */
const DIFERENCAS_CONHECIDAS = {
  'veni-sancte': { esperado: ['+solatium', '-solacium'], porque: 'o missal do app (Divinum Officium) tem "solácium"; o GABC do GregoBase tem "solátium" (as duas grafias existem); nada foi alterado' },
};

const ids = new Set();
for (const p of dados.pecas) {
  if (ids.has(p.id)) err(p.id, 'id duplicado'); ids.add(p.id);
  for (const k of ['id', 'titulo', 'latim', 'modo', 'fonte', 'url', 'licenca', 'gabc']) if (!p[k] || typeof p[k] !== 'string') err(p.id, 'falta ' + k);
  if (p.url && !/^https:\/\/github\.com\/DivinumOfficium\/divinum-officium\/blob\/[0-9a-f]{40}\/|^https:\/\/gregobase\.net\/chant\/\d+$/.test(p.url)) err(p.id, 'url de origem fora do padrão (DO em commit fixo ou página do GregoBase): ' + p.url);
  if (!p.livro) err(p.id, 'falta o livro de origem');
  if (p.licenca && !/MIT|domínio público|CC0/.test(p.licenca)) err(p.id, 'licença não reconhecida: ' + p.licenca);
  const g = p.gabc || '';
  /* estrutura: cabeçalho, %%, chave no começo do corpo, parênteses e chaves balanceados, barra final */
  if ((g.match(/^%%\s*$/gm) || []).length !== 1) err(p.id, 'esperava um único "%%"');
  const [cab, corpo = ''] = g.split(/^%%\s*$/m);
  if (!/^name:/m.test(cab) || !/^mode:/m.test(cab)) err(p.id, 'cabeçalho sem name/mode');
  if (!/^\s*\(\s*[cf]b?[1-4]\s*\)/.test(corpo)) err(p.id, 'o corpo não começa com a clave (c1–c4/f1–f4)');
  let n = 0, ok = true; for (const c of corpo) { if (c === '(') n++; if (c === ')') { n--; if (n < 0) ok = false; } }
  if (n !== 0 || !ok) err(p.id, 'parênteses desbalanceados');
  if ((corpo.match(/\{/g) || []).length !== (corpo.match(/\}/g) || []).length) err(p.id, 'chaves desbalanceadas');
  if (!/\(::\)\s*$/.test(corpo)) err(p.id, 'não termina em barra dupla final (::)');
  if (/[^\x00-\u024F\u2019\u2013\u2014]/.test(g)) err(p.id, 'caractere fora do latim estendido no GABC');
  /* igual à origem */
  if (process.env.GB_DIR && /^GregoBase, chant (\d+)/.test(p.fonte)) {
    const arq = path.join(process.env.GB_DIR, 'g' + /^GregoBase, chant (\d+)/.exec(p.fonte)[1] + '.gabc');
    if (!fs.existsSync(arq) || fs.readFileSync(arq, 'utf8') !== g) err(p.id, 'GABC difere do arquivo de origem do GregoBase (alterado!)');
  } else if (process.env.DO_REPO && /^Divinum Officium/.test(p.fonte)) {
    const arq = path.join(process.env.DO_REPO, p.fonte.replace(/^Divinum Officium, /, ''));
    if (!fs.existsSync(arq)) err(p.id, 'arquivo de origem não achado: ' + arq);
    else if (fs.readFileSync(arq, 'utf8') !== g) err(p.id, 'GABC difere do arquivo de origem (alterado!)');
  }
  /* palavras latinas × texto do app */
  const palavras = norm(cantoTexto(g));
  if (!palavras.length) err(p.id, 'cantoTexto vazio');
  if (p.texto) {
    const app = norm(appTexto(p.texto)), part = norm(palavrasDaPartitura(p));
    const difs = difPalavras(app, part), conh = DIFERENCAS_CONHECIDAS[p.id];
    console.log(`${p.id}: ${part.length} palavras na partitura, ${app.length} no app; ` + (difs.length ? `${difs.length} diferença(s) de palavra (- só no app, + só na partitura): ${difs.join(' ')}` : 'texto igual'));
    /* só informativo: grafia estrita (acentos, æ, j/i, u/v), nas palavras que coincidem em posição */
    const estrita = t => t.toLowerCase().replace(/[^\p{L}\s]/gu, ' ').split(/\s+/).filter(Boolean);
    const ea = estrita(appTexto(p.texto).replace(/^(Ant|Ps)\.\s*/g, '')), ep = estrita(palavrasDaPartitura(p)), gr = [];
    if (ea.length === ep.length) ea.forEach((w, i) => { if (w !== ep[i]) gr.push(`"${w}" (app) × "${ep[i]}" (partitura)`); });
    if (gr.length) console.log(`    grafia (só informativo, não falha): ${gr.length} palavra(s): ` + gr.slice(0, 8).join('; ') + (gr.length > 8 ? '; …' : ''));
    if (difs.length && !(conh && JSON.stringify(conh.esperado) === JSON.stringify(difs))) err(p.id, difs.length + ' diferença(s) de texto com o app, não previstas (impressas acima)');
    if (!difs.length && conh) err(p.id, 'DIFERENCAS_CONHECIDAS obsoleta: não há mais diferença');
  } else console.log(`${p.id}: ${palavras.length} palavras; sem texto correspondente no app (nada a comparar)`);
}
/* ganchos: todo id usado em index.html existe */
const usados = new Set(['te-lucis', 'alma', 'ave', 'regina', 'salve', 'asperges', 'vidi-aquam', 'kyrie-viii']);
if (!/canto\('te-lucis'\)/.test(idx) || !/#oracoes\/canto/.test(idx)) err('index.html', 'ganchos do canto não encontrados');
if (!/cantoDet\('kyrie-viii'/.test(fs.readFileSync(path.join(raiz, 'missal.js'), 'utf8'))) err('missal.js', 'gancho da Missa (asperges/vidi aquam/kyrie) não encontrado');
for (const u of usados) if (!ids.has(u)) err('ganchos', 'peça usada no app e ausente em canto.json: ' + u);
const m = /function marianaDe[\s\S]*?\n}\n/.exec(idx);
if (m) for (const x of m[0].matchAll(/return '([a-z-]+)'/g)) if (!ids.has(x[1].replace(/-.*/, ''))) err('marianaDe', 'sem partitura para ' + x[1]);
/* cantoTexto */
const t = cantoTexto('name:x;\n%%\n(c4) A<sc>l</sc>(c_0!ef/gh)ma(g.) *() Red(g)em(g\')ptó(h)ris(i\') Ma(j)ter,(g.) (;)\n2. Pro(g)cul(i) {ia}(h) (::)');
if (t !== 'Alma Redemptóris Mater,\nProcul ia') erros.push('cantoTexto: saída inesperada: ' + JSON.stringify(t));
if (erros.length) { console.error('\ncanto: ' + erros.length + ' problema(s)\n  ' + erros.join('\n  ')); process.exit(1); }
console.log('\ncanto ok: ' + dados.pecas.length + ' peças');
