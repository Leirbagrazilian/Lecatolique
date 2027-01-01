/* Orações em blocos: toda oração de ORACOES e de data/oracoes.json continua acessível, e o formato de data/necessidades.json. */
const fs = require('fs'), path = require('path'), raiz = path.join(__dirname, '..', '..');
const ler = f => fs.readFileSync(path.join(raiz, f), 'utf8');
const html = ler('index.html'), mom = ler('momentos.js'), d = JSON.parse(ler('data/oracoes.json'));
const ini = html.indexOf('const ORACOES = {'), O = new Function(html.slice(ini, html.indexOf('\n};', ini) + 3) + 'return ORACOES;')();
const erros = [], ok = (c, m) => { if (!c) erros.push(m); };
/* chaves citadas na tela; as outras têm de aparecer no resto do app (Rosário, Consciência, Novena) */
const naTela = k => new RegExp("(varias\\(\\[[^\\]]*'" + k + "'|oracaoHTML\\((pascal \\? )?('[a-z]+' : )?'" + k + "')").test(mom);
const FORA = { gloria: /passosTerco|'gloria'/, fatima: /'fatima'/, saojose: /'saojose'/, saomiguel: /oracaoHTML\('saomiguel'/ };   /* Consciência, Rosário e Devoções */
for (const k of Object.keys(O)) ok(naTela(k) || (k === 'reginacaeli' && mom.includes("'reginacaeli' : 'angelus'")) || (k === 'comunhao' && mom.includes('Devocionario.comunhaoFolio()')) || (FORA[k] && FORA[k].test(html)), 'oração sem lugar: ' + k);
/* cada parte de data/oracoes.json é desenhada por esta tela ou pela Missa */
const USO = { v: /./, preparacao: /\.preparacao/, acao: /\.acao/, marianas: /marianasHTML/, montfort: /\.montfort/, ladainhas: /ladainhasHTML/, mesa: /mesaHTML/, completas: /completasHTML/ };
const app = mom + html + ler('missal.js');
for (const k of Object.keys(d)) ok(USO[k] && USO[k].test(app), 'parte de oracoes.json sem lugar: ' + k);
for (const f of ['marianasHTML', 'ladainhasHTML', 'mesaHTML', 'completasHTML']) ok(mom.includes(f + '(d, LANG)'), 'Orações não desenha ' + f);
for (const a of ['manha', 'angelus', 'noite', 'completas', 'ladainhas', 'mesa', 'jaculatorias', 'sacerdotes', 'comunhao', 'deprofundis']) ok(new RegExp('\\b' + a + ': \\[').test(mom), 'sem destino: #oracoes/' + a);
ok(mom.includes('data-terminei'), 'sem o botão Terminei');

ok(/addEventListener\('visibilitychange', acertarHora\)/.test(mom) && /desenhado = mom\[3\]/.test(mom), 'a oração da hora acompanha o relógio quando se volta às Orações');
const n = JSON.parse(ler('data/necessidades.json')), id = /^[a-z0-9-]+$/, vistos = new Set();
ok(Array.isArray(n.grupos), 'necessidades: falta "grupos"');
for (const g of n.grupos || []) {
  ok(id.test(g.id || '') && !vistos.has(g.id), 'necessidades: id de grupo ' + g.id); vistos.add(g.id);
  ok(g.nome && g.icone && Array.isArray(g.oracoes) && g.oracoes.length, 'necessidades: grupo incompleto ' + g.id);
  const dentro = new Set();
  for (const o of g.oracoes || []) {
    ok(id.test(o.id || '') && !dentro.has(o.id), 'necessidades: id de oração ' + g.id + '/' + o.id); dentro.add(o.id);
    ok(o.t && typeof o.pt === 'string' && o.pt.trim(), 'necessidades: sem título ou português ' + g.id + '/' + o.id);
    for (const c of ['la', 'autor', 'fonte']) ok(o[c] === undefined || typeof o[c] === 'string', 'necessidades: campo ' + c + ' em ' + o.id);
    ok(!o.url || /^https:\/\//.test(o.url), 'necessidades: url sem https em ' + o.id);
  }
}
const nomes = [...ler('icones.js').matchAll(/^    ([a-z]+): \[/gm)].map(m => m[1]), latino = /[æœǽ]|\b(Dóminum|Dómine|quǽsumus|sǽcula|Fílium|nóbis|ómnia)\b/;
for (const g of n.grupos || []) {
  ok(nomes.includes(g.icone), 'necessidades: ícone inexistente ' + g.icone);
  for (const o of g.oracoes || []) ok(!latino.test([o.t, o.pt].join(' ').replace(/Actiones nostras/g, '')), 'necessidades: latim fora do campo la em ' + o.id);
}
for (const a of ['subtuum', 'anjo']) ok((n.grupos || []).some(g => g.id === 'tentacao' && g.oracoes.some(o => o.id === a)), 'necessidades: sumiu ' + a);
ok(ler('busca.js').includes("fetch('data/necessidades.json')"), 'a busca não lê as orações conforme a necessidade');
if (erros.length) { console.error('FALHOU\n' + erros.join('\n')); process.exit(1); }
console.log('Orações em blocos: todas as orações têm lugar; ' + n.grupos.length + ' grupo(s) de necessidades.');
