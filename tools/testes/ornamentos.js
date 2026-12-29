/* Confere os ornamentos (ornamentos.js): todo motivo e vinheta se desenha sem número quebrado, todo dia de 2025 a 2032 tem motivo,
   e os dias conhecidos têm o motivo e o grau de moldura certos.
   Uso: node tools/testes/ornamentos.js   (sai com código 1 se algo falhar) */
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const js = 'const localStorage = { getItem() { return null }, setItem() {} };\n' + html.slice(html.indexOf('/* === 1. DADOS'), html.indexOf('/* === 7. TELAS')) + '\n' + fs.readFileSync(path.join(raiz, 'ornamentos.js'), 'utf8');
const { ORNA, diaLiturgico, D, add } = new Function(js + '\nreturn { ORNA, diaLiturgico, D, add };')();
let falhas = 0;
const falha = (...a) => { falhas++; console.log('FAIL', ...a); };
const limpo = (nome, s) => { if (!/<path/.test(s) || /NaN|undefined|Infinity/.test(s)) falha('desenho', nome); if (!/aria-hidden="true"/.test(s)) falha('sem aria-hidden', nome); };
ORNA.VIN.forEach(v => limpo(v, ORNA.vinheta(v)));
ORNA.MOT.forEach(m => limpo(m, ORNA.motivo(m)));
limpo('fecho do terço', ORNA.mariano());
for (const g of [1, 2, 3]) if (/NaN|undefined/.test(ORNA.moldura(200, 280, g))) falha('moldura', g);
for (let i = 0; i < 8 * 365; i++) { const L = diaLiturgico(add(D(2025, 1, 1), i)), m = ORNA.motivoDe(L); if (!ORNA.MOT.includes(m) || m === 'florao') falha('dia sem motivo', L.dt.toDateString(), m); }
const CASOS = [
  [2027, 11, 28, 'advento', 2], [2027, 12, 8, 'maria', 1], [2027, 12, 25, 'natal', 1], [2027, 12, 28, 'martires', 2], [2027, 1, 6, 'epifania', 1], [2027, 1, 24, 'quaresma', 2],
  [2027, 2, 10, 'quaresma', 2], [2027, 3, 14, 'paixao', 2], [2027, 3, 21, 'ramos', 2], [2027, 3, 26, 'paixao', 3], [2027, 3, 28, 'pascoa', 1], [2027, 5, 16, 'pentecostes', 1],
  [2027, 5, 27, 'tempo', 1], [2027, 6, 4, 'coracao', 1], [2027, 6, 29, 'martires', 1], [2027, 7, 1, 'paixao', 1], [2027, 7, 14, 'tempo', 3], [2027, 7, 18, 'tempo', 2],
  [2027, 8, 15, 'maria', 1], [2027, 9, 14, 'paixao', 2], [2027, 10, 31, 'rei', 1], [2027, 11, 2, 'defuntos', 3]
];
for (const [y, m, d, mot, grau] of CASOS) { const L = diaLiturgico(D(y, m, d)), a = ORNA.motivoDe(L), g = ORNA.grauDe(L); if (a !== mot || g !== grau) falha(y, m, d, L.titulo, 'motivo', a, 'esperado', mot, '· grau', g, 'esperado', grau); }
console.log(falhas ? falhas + ' falha(s)' : 'ornamentos ok (' + ORNA.VIN.length + ' vinhetas, ' + ORNA.MOT.length + ' motivos, ' + CASOS.length + ' dias)');
process.exit(falhas ? 1 : 0);
