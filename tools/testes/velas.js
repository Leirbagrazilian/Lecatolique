/* Bênção das velas (2/2) e o aviso das orações ao pé do altar depois de uma bênção (Rubricas do Missal de 1960, n. 424).
   Com DO_REPO=<pasta do Divinum Officium> confere também que o latim é o do arquivo Sancti/02-02.txt, seção [Prelude] de 1960.
   Uso: node tools/testes/velas.js   (sai com código 1 se algo falhar) */
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8'), mjs = fs.readFileSync(path.join(raiz, 'missal.js'), 'utf8');
const ler = n => JSON.parse(fs.readFileSync(path.join(raiz, 'data', 'missal', n + '.json'), 'utf8'));
const dados = { T: ler('la-tempora'), S: ler('la-sancti'), lo: ler('la-ordo'), k: ler('kalendarium'), o: ler('ordinario'), pT: ler('pt-tempora'), pS: ler('pt-sancti') };
const js = 'const localStorage = { getItem() { return null }, setItem() {} };\n' + html.slice(html.indexOf('/* === 1. DADOS'), html.indexOf('/* === 7. TELAS')) + '\n'
  + mjs.slice(0, mjs.indexOf('/* ---------- Tela ---------- */')) + `
MISSAL.la = { T: dados.T, S: dados.S }; MISSAL.laOrdo = dados.lo; MISSAL.kal = dados.k; MISSAL.ordo = dados.o; MISSAL.pt = { T: dados.pT, S: dados.pS };
MLANG = 'la'; mRub = true; mModo = 'completa';
return { D, missasDoDia, ver(dt, lang, rubr) {
  MLANG = lang; mRub = rubr !== false;
  const op = missasDoDia(dt), sel = op.opcoes[op.i], m = obterMissa(sel.f, sel.k), c = contexto(dt, m);
  return { k: m.k, rito: m.p.Prelude ? linhasHTML(m.p.Prelude, ptParte(m, 'Prelude')) : '', pe: blocoHTML(MISSAL.ordo.blocos.find(b => b.id === 'pe'), m, c) };
}, RITO_ANTES };`;
const m = new Function('dados', js)(dados), D = m.D;
let falhas = 0;
const sim = (nome, v) => { if (!v) falhas++; console.log(v ? 'ok  ' : 'FAIL', nome); };
const semMarca = h => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

const la = dados.S['02-02'].p.Prelude, pt = dados.pS['02-02'].Prelude || [], texto = la.filter(l => 'htVR'.includes(l[0])), rubs = la.filter(l => l[0] === 'r').map(l => l.slice(2));
sim('A tradução tem uma linha para cada linha latina', pt.length === texto.length && pt.every(x => x && !/^=/.test(x)));
sim('As cinco orações de bênção', texto.filter(l => /✠/.test(l)).length === 4 && pt.filter(l => /✠/.test(l)).length === 4 && texto.filter(l => /^t\|Orémus\. ./.test(l)).length === 5);
sim('Cada cruz do latim está na tradução', texto.every((l, i) => (l.match(/✠/g) || []).length === ((pt[i] || '').match(/✠/g) || []).length));
sim('Cinco vezes a antífona Lumen, mais a repetição final', pt.filter(l => /^Ant\. Luz para iluminar/.test(l)).length === 6);
sim('Toda rubrica tem tradução', rubs.every(r => dados.o.rubricas[r]));
const quinta = dados.T['Quad6-4'].p, rubsQuinta = [...quinta.Maundi, ...quinta['Post Missam']].filter(l => l[0] === 'r').map(l => l.slice(2));   /* Lava-pés e trasladação: quinta-santa.js */
sim('Nenhuma tradução de rubrica sobra', Object.keys(dados.o.rubricas).every(r => rubs.includes(r) || rubsQuinta.includes(r)));

for (const [y, nome] of [[2027, 'terça, Septuagésima'], [2028, 'quarta'], [2031, 'domingo']]) {
  const v = m.ver(D(y, 2, 2), 'pt');
  sim(`2/2/${y} (${nome}): Missa da Apresentação com a bênção`, v.k === '02-02' && /iluminais todo homem/.test(v.rito));
  sim(`2/2/${y}: em português não sobra latim`, !/Orémus|Celebrans|celebrans|Candel|quǽsumus|lang="la"/.test(v.rito));
}
const lat = m.ver(D(2027, 2, 2), 'la'), so = m.ver(D(2027, 2, 2), 'pt', false);
sim('Em latim: texto e rubricas latinas', /per ópera apum/.test(lat.rito) && /Finitis Orationibus/.test(lat.rito) && !/Senhor/.test(lat.rito));
sim('Sem rubricas: só o texto', !/turiferário|celebrante/.test(so.rito) && /Caminhemos em paz/.test(so.rito));
for (const [dt, nome] of [[D(2027, 2, 2), 'bênção das velas'], [D(2027, 2, 10), 'bênção das cinzas'], [D(2027, 3, 21), 'bênção dos ramos']])
  sim(`${dt.toLocaleDateString('pt-BR')}: aviso ao pé do altar (${nome})`, semMarca(m.ver(dt, 'pt').pe).includes('se segue à ' + nome));
sim('Dia comum: sem o aviso', !/se segue à/.test(m.ver(D(2027, 2, 9), 'pt').pe));

if (process.env.DO_REPO) {
  const bruto = fs.readFileSync(path.join(process.env.DO_REPO, 'web/www/missa/Latin/Sancti/02-02.txt'), 'utf8');
  const sec = bruto.split(/\n(?=\[)/).find(s => s.startsWith('[Prelude](rubrica 1960)'));
  const chao = s => s.replace(/\+|✠/g, '').replace(/\s+/g, ' ').trim();
  const doDO = sec.split('\n').slice(1).filter(l => l.trim() && !/^_/.test(l.trim())).map(l => chao(l.replace(/^!+\s*/, '').replace(/^[vVRr]\.\s*/, '')));
  sim('Latim idêntico ao do Divinum Officium', JSON.stringify(la.filter(l => l[0] !== 's').map(l => chao(l.slice(2)))) === JSON.stringify(doDO));
}
console.log(falhas ? falhas + ' falha(s)' : 'Tudo certo.');
process.exit(falhas ? 1 : 0);
