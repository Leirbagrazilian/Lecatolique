/* Caridade mês a mês: doze meses, cada um com traço, virtude, texto e três atos; nada entre aspas como frase de santo.
   Uso: node tools/testes/caridade.js */
const fs = require('fs'), path = require('path');
const C = new Function('detHTML', 'esc', fs.readFileSync(path.join(__dirname, '..', '..', 'caridade.js'), 'utf8') + 'return Caridade;')((id, t, c) => t + c, s => String(s));
let falhas = 0;
const ok = (c, m) => { if (!c) { falhas++; console.log('FAIL', m); } };
ok(C.meses.length === 12, 'são 12 meses');
C.meses.forEach((m, i) => {
  ok(m.cap && m.traco && m.virtude && m.texto.length > 80 && m.atos.length === 3, 'mês incompleto: ' + (i + 1));
  ok(!/["“”«»]/.test(m.texto + m.atos.join(' ')), 'aspas no mês ' + (i + 1));
  ok(C.html(new Date(2027, i, 15, 12)).includes(m.virtude), 'Hoje do mês ' + (i + 1));
});
console.log(falhas ? falhas + ' falha(s)' : 'caridade ok');
process.exit(falhas ? 1 : 0);
