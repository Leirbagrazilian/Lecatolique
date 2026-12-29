/* Meditação do dia (temaDoDia): em cada data presa de 2026 a 2030 sai o tema certo, e nenhum tema preso aparece em outro dia.
   As datas esperadas são escritas aqui à mão (Páscoa, Cristo Rei e transferências), sem usar a conta do app.
   Uso: node tools/testes/temas.js */
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', '..', 'index.html'), 'utf8');
const js = 'const localStorage = { getItem() { return null }, setItem() {} };\n' + html.slice(html.indexOf('/* === 1. DADOS'), html.indexOf('/* === 7. TELAS'))
  + '\nreturn { D, add, iso, temaDoDia, TEMAS, TEMAS_PRESOS };';
const m = new Function(js)();
const PASCOA = { 2026: [4, 5], 2027: [3, 28], 2028: [4, 16], 2029: [4, 1], 2030: [4, 21] };
const CRISTO_REI = { 2026: [10, 25], 2027: [10, 31], 2028: [10, 29], 2029: [10, 28], 2030: [10, 27] };
/* 19/3/2028 cai no 3º domingo da Quaresma: São José passa para 20/3 */
const SAO_JOSE = { 2028: [3, 20] };
const esperado = {};
for (const y of [2026, 2027, 2028, 2029, 2030]) {
  const E = m.D(y, ...PASCOA[y]);
  const por = (dt, t) => { esperado[m.iso(dt)] = t; };
  for (const [n, t] of [[-63, 'Os trabalhadores da vinha'], [-56, 'A parábola do semeador'], [-46, 'Jejum, oração e esmola'], [-42, 'As tentações de Cristo'], [-35, 'A Transfiguração'],
    [-21, 'Laetare'], [-3, 'A Quinta-feira Santa'], [-2, 'As sete palavras de Cristo na Cruz'], [0, 'A Ressurreição, fundamento da fé'], [14, 'O Bom Pastor'], [39, 'A Ascensão e o desejo do Céu'],
    [49, 'Os sete dons do Espírito Santo'], [56, 'A Santíssima Trindade'], [60, 'A Presença Real na Eucaristia'], [68, 'O Coração de Jesus']]) por(m.add(E, n), t);
  por(m.D(y, ...CRISTO_REI[y]), 'O Reinado Social de Cristo');
  for (const [mes, dia, t] of [[1, 6, 'A Epifania'], [...(SAO_JOSE[y] || [3, 19]), 'São José'], [8, 15, 'A Assunção de Nossa Senhora'], [11, 1, 'Todos os Santos'], [11, 2, 'As almas do Purgatório'],
    [12, 8, 'A Imaculada Conceição'], [12, 25, 'O mistério do Natal']]) por(m.D(y, mes, dia), t);
}
const presos = new Set(m.TEMAS_PRESOS.map(p => p[0])), todos = Object.values(m.TEMAS).flat().map(x => x.t);
let falhas = 0;
const falha = x => { falhas++; console.log('FAIL', x); };
for (const t of presos) if (!todos.includes(t)) falha('tema preso sem texto: ' + t);
for (const t of presos) if (!Object.values(esperado).includes(t)) falha('tema preso sem data no teste: ' + t);
const vistos = {};
for (let dt = m.D(2026, 1, 1); dt <= m.D(2030, 12, 31); dt = m.add(dt, 1)) {
  const k = m.iso(dt), tema = m.temaDoDia(dt);
  if (!tema) { falha(k + ' sem tema'); continue; }
  vistos[tema.t] = 1;
  if (esperado[k]) { if (tema.t !== esperado[k]) falha(k + ': ' + tema.t + ' != ' + esperado[k]); }
  else if (presos.has(tema.t)) falha(k + ': tema preso fora do dia: ' + tema.t);
}
for (const t of todos) if (!vistos[t]) console.log('aviso: tema que não sai de 2026 a 2030:', t);
if (falhas) { console.log(falhas + ' falha(s)'); process.exit(1); }
console.log('temas ok:', Object.keys(esperado).length, 'datas presas,', todos.length, 'temas');
