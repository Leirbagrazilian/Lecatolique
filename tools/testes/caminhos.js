/* Testa a Via Sacra (data/viasacra.json) e os Caminhos (data/caminhos.json + regras de data em caminhos.js).
   Uso: node tools/testes/caminhos.js   (sai com código 1 se algo falhar) */
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', '..');
const lerJson = (...p) => JSON.parse(fs.readFileSync(path.join(raiz, ...p), 'utf8'));
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const mjs = fs.readFileSync(path.join(raiz, 'missal.js'), 'utf8');
const cjs = fs.readFileSync(path.join(raiz, 'caminhos.js'), 'utf8');

let js = 'const localStorage = { getItem() { return null }, setItem() {} };\n' + html.slice(html.indexOf('/* === 1. DADOS'), html.indexOf('/* === 7. TELAS'));
js += '\n' + mjs.slice(0, mjs.indexOf('/* ---------- Tela ---------- */'));
js += '\n' + cjs.slice(0, cjs.indexOf('/* ---------- Dados sob demanda'));
js += '\nreturn { D, add, iso, diff, datas, chaveTempora, caminhoJanela, caminhoChave, caminhoPeriodo, caminhoTotal, CAMINHO_IDS };';
const m = new Function(js)();

let falhas = 0, oks = 0;
const eq = (nome, a, b) => { const ok = String(a) === String(b); if (!ok) { falhas++; console.log('FAIL', nome, `${a} != ${b}`); } else oks++; };
const sim = (nome, v) => eq(nome, !!v, true);
const palavras = t => t.trim().split(/\s+/).length;

const via = lerJson('data', 'viasacra.json'), cam = lerJson('data', 'caminhos.json');
const tempora = lerJson('data', 'missal', 'la-tempora.json'), sancti = lerJson('data', 'missal', 'la-sancti.json');

/* ---------- Via Sacra ---------- */
eq('14 estações', via.estacoes.length, 14);
via.estacoes.forEach((e, i) => {
  const n = palavras(e.med);
  eq(`estação ${i + 1}: número`, e.n, i + 1);
  sim(`estação ${i + 1}: meditação de 50 a 90 palavras (${n})`, n >= 50 && n <= 90);
  sim(`estação ${i + 1}: título, fruto, origem`, e.titulo && e.fruto && ['evangelho', 'tradicao'].includes(e.origem));
  sim(`estação ${i + 1}: estrofe com 3 linhas em latim e em português`, e.estrofe.la.length === 3 && e.estrofe.pt.length === 3);
  eq(`estação ${i + 1}: estrofe do mesmo número (Via crucis de San Polo)`, e.estrofe.n, i + 1);
  sim(`estação ${i + 1}: estrofe tem fonte registrada`, via.fontes[e.estrofe.fonte]);
});
sim('estações da tradição marcadas (III, IV, VI, VII, IX)', [3, 4, 6, 7, 9].every(n => via.estacoes[n - 1].origem === 'tradicao' && via.estacoes[n - 1].nota));
eq('as outras nove vêm do Evangelho', via.estacoes.filter(e => e.origem === 'evangelho').length, 9);
/* o latim da Via Sacra tem de existir, sem alteração, nos dados do Missal (que vêm do Divinum Officium) */
const todasLinhasLatim = new Set();
const colher = o => { if (typeof o === 'string') { o.split('\n').forEach(l => { todasLinhasLatim.add(l.replace(/^[a-zA-Z]\|/, '').trim()); }); } else if (Array.isArray(o)) o.forEach(colher); else if (o && typeof o === 'object') Object.values(o).forEach(colher); };
colher(tempora); colher(sancti); colher(lerJson('data', 'missal', 'la-ordo.json')); colher(lerJson('data', 'missal', 'ordinario.json'));
const linhasLatim = [...via.estacoes.flatMap(e => e.estrofe.la), via.versiculo.la, ...via.fecho.colecta.la];
linhasLatim.forEach(l => {
  const frase = l.trim();
  const achou = todasLinhasLatim.has(frase) || [...todasLinhasLatim].some(x => x.includes(frase));
  sim('latim com fonte nos dados do Missal: ' + frase.slice(0, 40), achou);
});
sim('toda fonte de latim tem URL (só as orações do app, já no index.html, ficam sem)', Object.entries(via.fontes).every(([k, f]) => k === 'oracoes-app' || /^https:\/\//.test(f.url || '')));
sim('latim: versículo, colecta e cada estrofe declaram a fonte', via.versiculo.fonte && via.fecho.colecta.fonte.length === via.fecho.colecta.la.length);
/* gravuras: só valem se listadas com crédito completo e o arquivo existir */
const cred = lerJson('img', 'viasacra', 'creditos.json');
sim('creditos.json é uma lista', Array.isArray(cred));
const ids = new Set();
cred.forEach(c => {
  sim(`gravura ${c.id}: id de 1 a 14, sem repetição`, /^(1[0-4]|[1-9])$/.test(String(c.id)) && !ids.has(String(c.id)));
  ids.add(String(c.id));
  sim(`gravura ${c.id}: artista, título, data, licença e url`, c.artista && c.titulo && c.data && c.licenca && /^https:\/\//.test(c.url));
  sim(`gravura ${c.id}: arquivo existe`, fs.existsSync(path.join(raiz, 'img', 'viasacra', c.id + '.jpg')));
});

/* ---------- Caminhos: datas ---------- */
const { D, add, diff, iso, datas, chaveTempora } = m;
for (let ano = 2026; ano <= 2030; ano++) {
  const k = datas(ano), j = m.caminhoJanela('quaresma', ano);
  eq(`${ano}: a Quaresma começa na Septuagésima`, iso(j.ini), iso(k.septuagesima));
  eq(`${ano}: termina no Sábado Santo`, iso(j.fim), iso(add(k.pascoa, -1)));
  const vistas = new Set(); let falta = 0, repetida = 0;
  for (let d = j.ini; diff(d, j.fim) >= 0; d = add(d, 1)) {
    const ch = m.caminhoChave('quaresma', d);
    if (!ch || !cam.caminhos.quaresma.dias[ch]) { falta++; console.log('   sem passo:', iso(d), ch); }
    if (vistas.has(ch)) repetida++; vistas.add(ch);
  }
  eq(`${ano}: Septuagésima ao Sábado Santo sem lacunas`, falta, 0);
  eq(`${ano}: sem chaves repetidas`, repetida, 0);
  eq(`${ano}: ${diff(j.ini, j.fim) + 1} dias = ${vistas.size} passos`, vistas.size, diff(j.ini, j.fim) + 1);
  eq(`${ano}: fora da janela não há passo`, [m.caminhoChave('quaresma', add(j.ini, -1)), m.caminhoChave('quaresma', add(j.fim, 1))].map(String).join(','), 'null,null');
  /* Advento */
  const a = m.caminhoJanela('advento', ano), va = new Set(); let faltaA = 0;
  for (let d = a.ini; diff(d, a.fim) >= 0; d = add(d, 1)) {
    const ch = m.caminhoChave('advento', d);
    if (!ch || !cam.caminhos.advento.dias[ch]) { faltaA++; console.log('   sem passo (Advento):', iso(d), ch); }
    va.add(ch);
  }
  eq(`${ano}: Advento sem lacunas`, faltaA, 0);
  eq(`${ano}: Advento sem repetidas`, va.size, diff(a.ini, a.fim) + 1);
  eq(`${ano}: Advento começa em domingo`, a.ini.getDay(), 0);
  sim(`${ano}: Advento tem de 22 a 28 dias`, diff(a.ini, a.fim) + 1 >= 22 && diff(a.ini, a.fim) + 1 <= 28);
}
/* a Vigília do Natal usa o passo próprio, exceto quando 24/12 é domingo (4º Domingo do Advento) */
eq('24/12/2026 (quinta) = v24', m.caminhoChave('advento', D(2026, 12, 24)), 'v24');
eq('24/12/2028 (domingo) = Adv4-0', m.caminhoChave('advento', D(2028, 12, 24)), 'Adv4-0');
/* períodos */
eq('em curso (Quaresma 2027)', m.caminhoPeriodo('quaresma', D(2027, 3, 1)).estado, 'curso');
eq('começa em breve (Advento, 1/11/2026)', m.caminhoPeriodo('advento', D(2026, 11, 1)).estado, 'breve');
eq('depois do Natal o próximo Advento está "em breve"', m.caminhoPeriodo('advento', D(2026, 12, 28)).estado + m.caminhoPeriodo('advento', D(2026, 12, 28)).ini.getFullYear(), 'breve2027');

/* ---------- Caminhos: textos ---------- */
for (const [id, c] of Object.entries(cam.caminhos)) {
  const ks = Object.keys(c.dias);
  sim(`${id}: nome, curto e introdução`, c.nome && c.curto && c.intro);
  ks.forEach(k => {
    const p = c.dias[k], n = palavras(p.m);
    if (!(n >= 40 && n <= 80)) { falhas++; console.log('FAIL', id, k, 'meditação com', n, 'palavras'); } else oks++;
    if (!(p.t && p.p && (p.ev || p.ep))) { falhas++; console.log('FAIL', id, k, 'faltam título, prática ou leitura'); } else oks++;
    if (/\b(CNBB|pecado mortal)\b/i.test(p.m + p.p)) { falhas++; console.log('FAIL', id, k, 'palavra proibida'); } else oks++;
    /* a chave tem de ser uma Missa real do app */
    const real = k === 'v24' ? sancti['12-24'] : tempora[k];
    if (!real) { falhas++; console.log('FAIL', id, k, 'não existe no Missal'); } else oks++;
  });
  console.log(`   ${id}: ${ks.length} passos`);
}
eq('Quaresma tem 63 passos (21 + 42)', Object.keys(cam.caminhos.quaresma.dias).length, 63);
eq('Advento tem 28 passos', Object.keys(cam.caminhos.advento.dias).length, 28);

console.log(falhas ? `\n${falhas} falha(s), ${oks} ok` : `\ntudo certo (${oks} verificações)`);
process.exit(falhas ? 1 : 0);
