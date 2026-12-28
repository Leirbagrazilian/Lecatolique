/* O nome do santo no lugar do "N." das orações do Comum (tools/missal/nomes.py): caso latino pedido pela frase, português
   com o mesmo nome e o gênero certo, e a lista exata do que ficou com "N.".
   Uso: node tools/testes/nomes.js   (sai com código 1 se algo falhar) */
const fs = require('fs'), path = require('path');
const pasta = path.join(__dirname, '..', '..', 'data', 'missal');
const ler = n => JSON.parse(fs.readFileSync(path.join(pasta, n + '.json'), 'utf8'));
const S = ler('la-sancti'), P = ler('pt-sancti'), C = ler('comemoracoes');
const nomes = Object.fromEntries(fs.readFileSync(path.join(pasta, 'traducao', 'nomes.tsv'), 'utf8').split('\n').filter(l => l && l[0] !== '#').map(l => { const [k, t, n] = l.split('\t'); return [k, { t, n }]; }));
let falhas = 0;
const sim = (nome, v, extra) => { if (!v) falhas++; console.log(v ? 'ok  ' : 'FAIL', nome, v ? '' : extra || ''); };

/* o que ainda tem "N.": sem fonte no caso certo, ou texto do DO que não serve ao santo (ver EXCECOES em nomes.py) */
const FICAM = ['01-11 Oratio', '08-18r Secreta', '10-21 Postcommunio', '10-21 Secreta', '10-23r Postcommunio'];
const N = /(?<![\p{L}])N\./u, texto = l => 'htVR'.includes(l[0]);
const latim = [...Object.keys(S).map(k => [k, { ...S[k].p, ...Object.fromEntries(Object.entries(S[k].pP || {}).map(([p, l]) => ['P:' + p, l])) }, P[k] || {}]), ...Object.keys(C.la).map(k => [k, C.la[k], C.pt[k]])];
const ficaram = [], desiguais = [];
for (const [k, partes, pt] of latim) for (const p in partes) partes[p].filter(texto).forEach((l, i) => {
  const a = N.test(l), b = N.test((pt[p] || [])[i] || '');
  if (a) ficaram.push(k + ' ' + p);
  if (a !== b) desiguais.push(k + ' ' + p);
});
sim('Só fica "N." onde está previsto', JSON.stringify(ficaram.sort()) === JSON.stringify(FICAM), ficaram.join(', '));
sim('Latim e português trocados juntos', !desiguais.length, desiguais.join(', '));

/* o caso: a palavra antes do nome manda na terminação de cada nome (invariável: Ephræm) */
const CASOS = [[/ntercedén(te beát[oa]|tibus sanctis (Virgínibus et )?Martýribus tuis) $/, /(o|e|a)$/], [/(per beát(um|os)|salútis beátum) $/, /(um|em|am)$/],
  [/(beátus|sanctus) $/, /(us|es|as|Beda)$/], [/(beáti|beátæ|Sancti|Mártyrum t[uú][óá]rum|Pont\S+ficum) $/, /(i|æ|is)$/]];
let n = 0; const caso = [], genero = [];
const ver = (k, p, forma, linha, pt) => {
  n++;
  const i = linha.indexOf(forma), regra = CASOS.find(([r]) => r.test(linha.slice(0, i)));
  const lista = forma.replace(/ Vírginis et Mártyris tuæ$/, '').replace(/ et (Soci|Sóci|filiórum|fíliis).*$/, '').split(/, | et | (?=[A-Z])/);
  if (!regra || !lista.every(x => x === 'Ephræm' || regra[1].test(x))) caso.push(`${k} ${p}: ${linha.slice(Math.max(0, i - 25), i + forma.length)}`);
  const { t, n: nome } = nomes[k], j = pt.indexOf(nome), antes = pt.slice(0, j);
  const certo = { São: /(bem-aventurado( Abade)?|santo Abade|de São) $/, Santo: /(bem-aventurado( Abade)?|santo Abade|de Santo) $/, Santa: /bem-aventurada $/, Santos: /(santos Mártires|Pontífices|bem-aventurados) $/, Santas: /santas (Virgens e )?Mártires $/ }[t];
  if (j < 0 || !certo.test(antes)) genero.push(`${k} ${p}: ${antes.slice(-25)}${nome}`);
};
for (const k in S) for (const p in S[k].nm || {}) {
  const forma = S[k].nm[p][1], ls = S[k].p[p].filter(texto), i = ls.findIndex(l => l.includes(forma));
  ver(k, p, forma, ls[i], P[k][p][i]);
}
sim('Missas dos Santos: 152 orações com o nome', n === 152, n);
const daMissa = n;
for (const k in C.nm) for (const p in C.nm[k]) {
  const forma = C.nm[k][p][1], ls = C.la[k][p].filter(texto), i = ls.findIndex(l => l.includes(forma));
  ver(k, p, forma, ls[i], C.pt[k][p][i]);
}
sim('Comemorações: 58 orações com o nome', n - daMissa === 58, n - daMissa);
sim('Cada nome latino no caso que a frase pede', !caso.length, caso.join(' | '));
sim('Cada nome português com o tratamento e o gênero certos', !genero.length, genero.join(' | '));
sim('Santa Sabina, mártir e não virgem', Object.values(C.la['08-29cc']).flat().every(l => !/V[íi]rgin/.test(l)) && Object.values(C.pt['08-29cc']).flat().every(l => !/Virgem/.test(l)));
sim('Santo Agostinho e São Francisco de Sales', S['08-28'].p.Secreta[0].startsWith('t|Sancti Augustíni Pontíficis') && /de Santo Agostinho, vosso/.test(P['08-28'].Secreta[0]) && /de São Francisco, vosso/.test(P['01-29'].Secreta[0]));
console.log(falhas ? falhas + ' falha(s)' : 'Tudo certo.');
process.exit(falhas ? 1 : 0);
