/* Testa as festas do ano (data/festas.json), os roteiros e listas de cor (data/roteiros.json) e a escolha do capítulo por dia (festas.js).
   Uso: node tools/testes/festas.js   (sai com código 1 se algo falhar) */
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', '..');
const ler = (...p) => fs.readFileSync(path.join(raiz, ...p), 'utf8');
const lerJson = (...p) => JSON.parse(ler(...p));
const html = ler('index.html');

let js = 'const localStorage = { getItem() { return null }, setItem() {} };\n' + html.slice(html.indexOf('/* === 1. DADOS'), html.indexOf('/* === 7. TELAS'));
js += '\nconst detHTML = (i, t, c) => t + c;';
js += '\nconst window = {};\n' + ler('festas.js');
js += '\nreturn { D, add, iso, datas, diaLiturgico, FESTAS: window.FESTAS, fruto: window.missaComFrutoHTML };';
const m = new Function(js)();

let falhas = 0, oks = 0;
const eq = (nome, a, b) => { const ok = String(a) === String(b); if (!ok) { falhas++; console.log('FAIL', nome, `${a} != ${b}`); } else oks++; };
const sim = (nome, v) => eq(nome, !!v, true);

const festas = lerJson('data', 'festas.json'), rot = lerJson('data', 'roteiros.json'), cat = lerJson('data', 'catecismo.json');
const caps = festas.capitulos, ids = caps.map(c => c.id);

/* ---------- capítulos ---------- */
eq('26 capítulos', caps.length, 26);
eq('14 da primeira parte e 12 da segunda', [1, 2].map(p => caps.filter(c => c.parte === p).length).join(), '14,12');
eq('ids sem repetição', new Set(ids).size, 26);
eq('218 perguntas do livro menos as 3 de ritos anteriores a 1955', caps.reduce((s, c) => s + c.perguntas.length, 0), 215);
caps.forEach(c => {
  sim(`${c.id}: título, quando, italiano, endereço`, c.titulo && c.quando && c.titolo && /^https:\/\/it\.wikisource\.org\//.test(c.url));
  c.perguntas.forEach((q, i) => {
    sim(`${c.id} ${i + 1}: quatro textos`, q.pergunta && q.resposta && q.domanda && q.risposta);
    const nums = t => (t.match(/\d\.º/g) || []).length;
    if (/1\.º/.test(q.risposta) && !/4\.º gli/.test(q.risposta)) sim(`${c.id} ${i + 1}: itens numerados como no italiano`, Math.abs(nums(q.resposta) - nums(q.risposta)) <= 1);
  });
});
const todo = JSON.stringify(caps.map(c => c.perguntas));
sim('sem as perguntas dos ritos anteriores a 1955', !/bate três vezes|sinal do Glória|hóstia grande/.test(todo));
['assuncao', 'corpus', 'natal', 'quaresma', 'semana-santa'].forEach(id => sim(`${id}: tem nota`, caps.find(c => c.id === id).nota));

/* ---------- roteiros e listas ---------- */
const numeros = new Set(cat.map(e => e.n));
eq('11 roteiros', rot.roteiros.length, 11);
eq('14 listas de cor', rot.decor.length, 14);
rot.roteiros.forEach(r => {
  const nn = r.passos.flatMap(p => p.n);
  sim(`roteiro ${r.id}: título, frases, de 11 a 46 perguntas (${nn.length})`, r.titulo && r.passos.every(p => p.frase && p.n.length) && nn.length >= 11 && nn.length <= 46);
  sim(`roteiro ${r.id}: números existem no Catecismo`, nn.every(n => numeros.has(n)));
  eq(`roteiro ${r.id}: sem pergunta repetida`, new Set(nn).size, nn.length);
});
rot.decor.forEach(x => sim(`lista ${x.titulo}: itens e números do Catecismo`, x.itens.length && x.n.length && x.n.every(n => numeros.has(n))));
sim('o roteiro da Missa existe (é onde entra "Assistir à Missa com fruto")', rot.roteiros.some(r => r.id === 'missa'));

/* ---------- dia e capítulo, 2026 a 2030 ---------- */
const vistos = new Set();
for (let y = 2026; y <= 2030; y++) {
  const k = m.datas(y), dias = {};
  for (let d = m.D(y, 1, 1); d.getFullYear() === y; d = m.add(d, 1)) {
    const r = m.FESTAS.doDia(d);
    [...r.festas, r.tempo].filter(Boolean).forEach(id => { vistos.add(id); (dias[id] = dias[id] || []).push(m.iso(d).slice(5)); sim(`${y} ${m.iso(d)}: capítulo ${id} existe`, ids.includes(id)); });
    eq(`${y} ${m.iso(d)}: sem capítulo repetido`, new Set(r.festas).size, r.festas.length);
    sim(`${y} ${m.iso(d)}: festa ou tempo, não os dois`, !(r.festas.length && r.tempo));
  }
  const em = (id, d) => sim(`${y} ${id} em ${m.iso(d)}`, (dias[id] || []).includes(m.iso(d).slice(5)));
  em('pascoa', k.pascoa); em('pascoa', m.add(k.pascoa, 7)); em('ascensao', k.ascensao); em('pentecostes', k.pentecostes);
  em('trindade', k.trindade); em('corpus', k.corpus); em('rogacoes', m.add(k.ascensao, -1)); em('rogacoes', m.add(k.ascensao, -3)); em('rogacoes', m.D(y, 4, 25));
  em('septuagesima', k.septuagesima); em('quaresma', k.cinzas); em('semana-santa', k.ramos); em('semana-santa', k.sabadoSanto); em('advento', k.adv1);
  em('natal', k.natal); em('circuncisao', m.D(y, 1, 1)); em('epifania', m.D(y, 1, 6)); em('imaculada', m.D(y, 12, 8)); em('todos-os-santos', m.D(y, 11, 1));
  eq(`${y}: uma Imaculada, um São José, uma Anunciação`, ['imaculada', 'sao-jose', 'anunciacao'].map(i => (dias[i] || []).length).join(), '1,1,1');
}
/* festas transferidas vão para o dia em que são celebradas */
const um = (s, id) => sim(`${s}: ${id}`, m.FESTAS.doDia(m.D(...s.split('-').map(Number))).festas.includes(id));
um('2027-04-05', 'anunciacao'); um('2028-03-20', 'sao-jose'); um('2029-04-09', 'anunciacao'); um('2030-09-08', 'natividade-maria');
sim('2027-03-25 (Quinta-feira Santa): sem Anunciação', !m.FESTAS.doDia(m.D(2027, 3, 25)).festas.includes('anunciacao'));
eq('todo capítulo aparece em algum dia (menos os santos protetores)', ids.filter(i => !vistos.has(i)).join(), 'santos-protetores');
Object.values(m.FESTAS.FIXAS).concat(Object.values(m.FESTAS.TEMPOS)).forEach(id => sim(`mapa: ${id} existe`, ids.includes(id)));

/* ---------- encaixes ---------- */
/* festas.js carrega antes do script principal: nada dele pode ser usado na hora de carregar */
let carga = ''; try { new Function('window', ler('festas.js'))({}); } catch (e) { carga = e.message; }
eq('festas.js carrega sozinho', carga, '');
sim('missaComFrutoHTML é função global', typeof m.fruto === 'function');
const fr = m.fruto();
sim('Assistir à Missa com fruto: título, cinco parágrafos com números', /Assistir à Missa com fruto/.test(fr) && (fr.match(/<p>/g) || []).length === 5 && (fr.match(/Catecismo, nn\. \d/g) || []).length === 5);
sim('crédito', m.FESTAS.CREDITO === 'Compêndio da Doutrina Cristã, São Pio X, 1905. Texto italiano: Wikisource (CC BY-SA). Tradução de apoio do app.');
const sw = ler('service-worker.js');
['./festas.js', './data/festas.json', './data/roteiros.json'].forEach(f => sim('precache: ' + f, sw.includes(`'${f}'`)));
sim('index.html carrega festas.js', html.includes('<script src="festas.js"></script>'));

console.log(falhas ? `festas: ${falhas} falha(s)` : `festas ok: ${oks} verificações`);
process.exit(falhas ? 1 : 0);
