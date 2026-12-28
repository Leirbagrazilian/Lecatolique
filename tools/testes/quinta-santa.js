/* Quinta-feira Santa: Lava-pés (depois do Evangelho, antes do Ofertório) e trasladação do Santíssimo com a desnudação dos altares
   (depois da Missa). Com DO_REPO=<pasta do Divinum Officium> confere também que o latim é o de Tempora/Quad6-4rm2.txt.
   Uso: node tools/testes/quinta-santa.js   (sai com código 1 se algo falhar) */
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8'), mjs = fs.readFileSync(path.join(raiz, 'missal.js'), 'utf8');
const ler = n => JSON.parse(fs.readFileSync(path.join(raiz, 'data', 'missal', n + '.json'), 'utf8'));
const dados = { T: ler('la-tempora'), S: ler('la-sancti'), lo: ler('la-ordo'), k: ler('kalendarium'), o: ler('ordinario'), pT: ler('pt-tempora'), pS: ler('pt-sancti'), com: ler('comemoracoes') };
/* renderMissa inteira, com uma página de mentira: guarda o HTML e para no primeiro passo depois dele */
const js = 'const localStorage = { getItem() { return null }, setItem() {} };\n' + html.slice(html.indexOf('/* === 1. DADOS'), html.indexOf('/* === 7. TELAS')) + '\n' + mjs.slice(0, mjs.indexOf('/* Anúncio do dia novo')) + `
MISSAL.la = { T: dados.T, S: dados.S }; MISSAL.laOrdo = dados.lo; MISSAL.kal = dados.k; MISSAL.ordo = dados.o; MISSAL.pt = { T: dados.pT, S: dados.pS }; MISSAL.com = dados.com;
const tela = { innerHTML: '' }, parar = {};
$ = () => tela; heroHTML = () => ''; h1HTML = () => ''; pregConvite = () => { throw parar }; preparacaoHTML = () => ''; emCasaHTML = () => '';
return { D, dia(dt, lang, modo, rubr) {
  MLANG = lang; mModo = modo; mRub = rubr !== false; missaDia = dt; tela.innerHTML = '';
  try { renderMissa(); } catch (e) { if (e !== parar) throw e; }
  return tela.innerHTML;
} };`;
const m = new Function('dados', js.replace(/const \$ = /, () => 'var $ = '))(dados), D = m.D;
let falhas = 0;
const sim = (nome, v) => { if (!v) falhas++; console.log(v ? 'ok  ' : 'FAIL', nome); };
const ordem = (h, ids) => { const p = ids.map(id => h.indexOf(`id="${id}"`)); return p.every((x, i) => x > (i ? p[i - 1] : -1)); };
const secao = (h, id) => { const i = h.indexOf(`<section class="folio mbloco" id="${id}"`); return i < 0 ? '' : h.slice(i, h.indexOf('</section>', i)); };

const la = dados.T['Quad6-4'].p, pt = dados.pT['Quad6-4'];
for (const p of ['Maundi', 'Post Missam']) {
  const texto = la[p].filter(l => 'htVR'.includes(l[0]));
  sim(`${p}: uma linha portuguesa para cada latina`, pt[p].length === texto.length && pt[p].every(x => x && !/^=/.test(x)));
  sim(`${p}: toda rubrica tem tradução`, la[p].filter(l => l[0] === 'r').every(l => dados.o.rubricas[l.slice(2)]));
}
sim('As oito antífonas do Lava-pés', la.Maundi.filter(l => /^r\|Antiphona \d$/.test(l)).length === 8);
sim('O salmo 21 inteiro, sem os números dos versículos', la['Post Missam'].filter(l => / \* /.test(l)).length === 34 && !la['Post Missam'].some(l => /\(\d+:\d+\)/.test(l)));
sim('Só a Quinta-feira Santa tem estas partes', Object.keys(dados.T).filter(k => (dados.T[k].p || {}).Maundi || (dados.T[k].p || {})['Post Missam']).join() === 'Quad6-4');

for (const y of [2027, 2028]) {
  const dt = y === 2027 ? D(2027, 3, 25) : D(2028, 4, 13), h = m.dia(dt, 'pt', 'completa'), so = m.dia(dt, 'pt', 'proprio');
  sim(`${y}: Evangelho, Lava-pés, Ofertório, Conclusão, trasladação`, ordem(h, ['m-evangelho', 'm-lavapes', 'm-ofertorio', 'm-canon', 'm-conclusao', 'm-trasladacao']));
  sim(`${y}: sem Último Evangelho nem leoninas entre a Missa e a trasladação`, !/id="m-leoninas"/.test(h) && !/No princípio era o Verbo/.test(h));
  sim(`${y}, só o Próprio: mesma ordem`, ordem(so, ['m-p-Evangelium', 'm-lavapes', 'm-p-Offertorium', 'm-p-Postcommunio', 'm-trasladacao']));
  for (const x of [h, so]) sim(`${y}: as duas entradas no Índice`, /data-alvo="m-lavapes">Lava-pés</.test(x) && /data-alvo="m-trasladacao">Trasladação do Santíssimo</.test(x));
  const l = secao(h, 'm-lavapes'), t = secao(h, 'm-trasladacao');
  sim(`${y}: Pai-Nosso, versículos e oração no fim do Lava-pés`, /Pai Nosso, que estais/.test(l) && /Assisti, Senhor/.test(l) && /Onde há caridade e amor/.test(l));
  sim(`${y}: a desnudação dos altares tem título e começa pela antífona`, /<h3 class="mparte">Desnudação dos altares<\/h3>/.test(t) && t.split('</h3>')[1].indexOf('Ant. Repartiram') < t.split('</h3>')[1].indexOf('por que me abandonastes'));
  sim(`${y}: em português não sobra latim`, !/lang="la"/.test(l + t) && !/Orémus|celebrans|Antiphona|Dómin/.test(l + t));
}
const lat = m.dia(D(2027, 3, 25), 'la', 'completa'), sem = m.dia(D(2027, 3, 25), 'pt', 'completa', false);
sim('Em latim: texto e rubricas latinas', /Mandátum novum/.test(lat) && /Pange língua/.test(lat) && /lotionem pedum/.test(lat) && !/Um mandamento novo/.test(lat));
sim('Sem rubricas: fica só o texto, com o título da desnudação', !/credência|turíbulos/.test(sem) && /Um mandamento novo/.test(sem) && /Desnudação dos altares/.test(sem));
for (const [dt, nome] of [[D(2027, 3, 24), 'quarta-feira Santa'], [D(2027, 3, 26), 'Sexta-feira Santa'], [D(2027, 5, 27), 'Corpus Christi']])
  sim(`${nome}: sem Lava-pés nem trasladação`, !/m-lavapes|m-trasladacao/.test(m.dia(dt, 'pt', 'completa')));

if (process.env.DO_REPO) {
  const bruto = fs.readFileSync(path.join(process.env.DO_REPO, 'web/www/missa/Latin/Tempora/Quad6-4rm2.txt'), 'utf8');
  const chao = s => s.replace(/\s+/g, ' ').trim();
  for (const p of ['Maundi', 'Post Missam']) {
    const sec = bruto.split(/\n(?=\[)/).find(s => s.startsWith(`[${p}]`)).split('\n').slice(1).filter(l => l.trim() && !/^_/.test(l.trim()));
    const doDO = sec.map(l => chao(l.replace(/^!+\s*/, '').replace(/^~\(\d+:\d+\)\s*/, '').replace(/^[vVRr]\.\s*/, '').replace(/^\$/, '').replace('incolátus.', 'incolátus')));
    sim(`${p}: latim idêntico ao do Divinum Officium`, JSON.stringify(la[p].filter(l => l[0] !== 's').map(l => chao(l.slice(2)))) === JSON.stringify(doDO));
  }
}
console.log(falhas ? falhas + ' falha(s)' : 'Tudo certo.');
process.exit(falhas ? 1 : 0);
