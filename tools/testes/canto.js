/* Confere data/canto.json: fonte, licença e estrutura do GABC de cada peça; o GABC igual ao arquivo de origem (se DO_REPO apontar
   para uma cópia do Divinum Officium); e as palavras latinas da partitura comparadas com o texto que o app mostra (data/oracoes.json).
   Diferenças de texto NÃO são escondidas: todas são impressas; só falha a que não estiver em DIFERENCAS_CONHECIDAS.
   Uso: node tools/testes/canto.js   (opcional: DO_REPO=<pasta do Divinum Officium> node tools/testes/canto.js) */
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

/* Texto do app para cada peça: [palavras do app, quantas palavras da partitura comparar (null = todas)] */
/* as linhas 't' do começo, até o primeiro versículo/resposta/oração (a antífona propriamente dita) */
function antesDoVersiculo(rows) { const o = []; for (const r of rows) { if (r[0] !== 't' || /^Or[eé]mus/i.test(r[1])) break; o.push(r[1]); } return o.join(' '); }
function app0(ref) {
  const [grupo, chave] = ref.split(':');
  return grupo === 'mariana' ? antesDoVersiculo(orac.completas.mariana[chave].rows) : orac.completas.rows.find(r => r[0] === 't' && /^Te lucis/.test(r[1]))[1];
}
function textoApp(ref) {
  const [grupo, chave] = ref.split(':');
  if (grupo === 'mariana') return norm(antesDoVersiculo(orac.completas.mariana[chave].rows));
  if (grupo === 'completas' && chave === 'te-lucis') return norm(orac.completas.rows.find(r => r[0] === 't' && /^Te lucis/.test(r[1]))[1]);
  throw new Error('referência desconhecida: ' + ref);
}
/* Diferenças aceitas e explicadas (peça → lista de "app→partitura"); o resto falha. */
const DIFERENCAS_CONHECIDAS = {
  'te-lucis': 'o app traz só a 1ª estrofe; a partitura traz as 3 estrofes e o Amen (compara-se a 1ª estrofe)',
};

const ids = new Set();
for (const p of dados.pecas) {
  if (ids.has(p.id)) err(p.id, 'id duplicado'); ids.add(p.id);
  for (const k of ['id', 'titulo', 'latim', 'modo', 'fonte', 'url', 'licenca', 'gabc']) if (!p[k] || typeof p[k] !== 'string') err(p.id, 'falta ' + k);
  if (p.url && !/^https:\/\/github\.com\/DivinumOfficium\/divinum-officium\/blob\/[0-9a-f]{40}\//.test(p.url)) err(p.id, 'url de origem fora do padrão (commit fixo): ' + p.url);
  if (p.licenca && !/MIT|domínio público|CC0/.test(p.licenca)) err(p.id, 'licença não reconhecida: ' + p.licenca);
  const g = p.gabc || '';
  /* estrutura: cabeçalho, %%, chave no começo do corpo, parênteses e chaves balanceados, barra final */
  if ((g.match(/^%%\s*$/gm) || []).length !== 1) err(p.id, 'esperava um único "%%"');
  const [cab, corpo = ''] = g.split(/^%%\s*$/m);
  if (!/^name:/m.test(cab) || !/^mode:/m.test(cab)) err(p.id, 'cabeçalho sem name/mode');
  if (!/^\s*\(\s*[cf][1-4]\s*\)/.test(corpo)) err(p.id, 'o corpo não começa com a clave (c1–c4/f1–f4)');
  let n = 0, ok = true; for (const c of corpo) { if (c === '(') n++; if (c === ')') { n--; if (n < 0) ok = false; } }
  if (n !== 0 || !ok) err(p.id, 'parênteses desbalanceados');
  if ((corpo.match(/\{/g) || []).length !== (corpo.match(/\}/g) || []).length) err(p.id, 'chaves desbalanceadas');
  if (!/\(::\)\s*$/.test(corpo)) err(p.id, 'não termina em barra dupla final (::)');
  if (/[^\x00-\u024F\u2019\u2013\u2014]/.test(g)) err(p.id, 'caractere fora do latim estendido no GABC');
  /* igual à origem */
  if (process.env.DO_REPO) {
    const arq = path.join(process.env.DO_REPO, p.fonte.replace(/^Divinum Officium, /, ''));
    if (!fs.existsSync(arq)) err(p.id, 'arquivo de origem não achado: ' + arq);
    else if (fs.readFileSync(arq, 'utf8') !== g) err(p.id, 'GABC difere do arquivo de origem (alterado!)');
  }
  /* palavras latinas × texto do app */
  const palavras = norm(cantoTexto(g));
  if (!palavras.length) err(p.id, 'cantoTexto vazio');
  if (p.texto) {
    const app = textoApp(p.texto), cmp = palavras.slice(0, app.length);
    const difs = [];
    for (let i = 0; i < Math.max(app.length, cmp.length); i++) if (app[i] !== cmp[i]) difs.push(`#${i + 1} app "${app[i] || '—'}" × partitura "${cmp[i] || '—'}"`);
    const resto = palavras.length - app.length;
    console.log(`${p.id}: ${palavras.length} palavras na partitura, ${app.length} no app` + (resto ? ` (partitura tem ${resto} a mais: ${DIFERENCAS_CONHECIDAS[p.id] || 'NÃO EXPLICADO'})` : '') + (difs.length ? `; ${difs.length} diferença(s) de palavra:` : '; texto igual'));
    difs.forEach(d => console.log('    ' + d));
    /* só informativo: grafia estrita (acentos, æ, j/i, u/v) */
    const estrita = t => t.toLowerCase().replace(/[^\p{L}\s]/gu, ' ').split(/\s+/).filter(Boolean);
    const ea = estrita(app0(p.texto)), ep = estrita(cantoTexto(g)).slice(0, ea.length), gr = [];
    ea.forEach((w, i) => { if (w !== ep[i]) gr.push(`"${w}" (app) × "${ep[i]}" (partitura)`); });
    if (gr.length) console.log(`    grafia (só informativo, não falha): ${gr.length} palavra(s): ` + gr.join('; '));
    if (difs.length && !DIFERENCAS_CONHECIDAS[p.id]) err(p.id, difs.length + ' diferença(s) de texto com o app (impressas acima)');
    if (resto > 0 && !DIFERENCAS_CONHECIDAS[p.id]) err(p.id, 'partitura com palavras a mais que o app');
    if (resto < 0) err(p.id, 'o app tem mais palavras que a partitura');
  } else console.log(`${p.id}: ${palavras.length} palavras; sem texto correspondente no app (nada a comparar)`);
}
/* ganchos: todo id usado em index.html existe */
const usados = new Set(['te-lucis', 'alma', 'ave', 'regina', 'salve']);
if (!/canto\('te-lucis'\)/.test(idx) || !/#oracoes\/canto/.test(idx)) err('index.html', 'ganchos do canto não encontrados');
for (const u of usados) if (!ids.has(u)) err('ganchos', 'peça usada no app e ausente em canto.json: ' + u);
const m = /function marianaDe[\s\S]*?\n}\n/.exec(idx);
if (m) for (const x of m[0].matchAll(/return '([a-z-]+)'/g)) if (!ids.has(x[1].replace(/-.*/, ''))) err('marianaDe', 'sem partitura para ' + x[1]);
/* cantoTexto */
const t = cantoTexto('name:x;\n%%\n(c4) A<sc>l</sc>(c_0!ef/gh)ma(g.) *() Red(g)em(g\')ptó(h)ris(i\') Ma(j)ter,(g.) (;)\n2. Pro(g)cul(i) {ia}(h) (::)');
if (t !== 'Alma Redemptóris Mater,\nProcul ia') erros.push('cantoTexto: saída inesperada: ' + JSON.stringify(t));
if (erros.length) { console.error('\ncanto: ' + erros.length + ' problema(s)\n  ' + erros.join('\n  ')); process.exit(1); }
console.log('\ncanto ok: ' + dados.pecas.length + ' peças');
