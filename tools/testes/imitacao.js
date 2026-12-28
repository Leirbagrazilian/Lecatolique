/* Imitação de Cristo no Hoje: o lugar segue quem lê, não o calendário.
   Uso: node tools/testes/imitacao.js   (sai com código 1 se algo falhar) */
const fs = require('fs'), path = require('path');
const idx = fs.readFileSync(path.join(__dirname, '..', '..', 'index.html'), 'utf8');
const linha = n => { const m = new RegExp('^const ' + n + ' = .*$', 'm').exec(idx); if (!m) throw new Error('não achei ' + n); return m[0]; };
const m = new Function(['IMITACAO', 'IMI_TOTAL', 'imiCap', 'imiAtual', 'imiMarcar', 'imiEscolher'].map(linha).join('\n') + '\nreturn { IMITACAO, IMI_TOTAL, imiCap, imiAtual, imiMarcar, imiEscolher };')();
let falhas = 0;
const ok = (nome, c, extra) => { if (!c) falhas++; console.log(c ? 'ok  ' : 'FAIL', nome, c ? '' : extra || ''); };
const nome = n => { const c = m.imiCap(n); return c.livro + ',' + c.cap; };
const dias = Array.from({ length: 140 }, (_, i) => new Date(Date.UTC(2026, 11, 1 + i)).toISOString().slice(0, 10));

ok('114 capítulos nos quatro livros', m.IMI_TOTAL === 114);
ok('sem marca: começa em I,1', nome(m.imiAtual(null, dias[0])) === '1,1');
let r = null; const lidos = dias.map(d => { r = m.imiMarcar(r, true, d); return nome(r.n); });
ok('passa de I,25 a II,1', lidos[24] === '1,25' && lidos[25] === '2,1');
ok('passa de IV,18 a I,1', lidos[113] === '4,18' && lidos[114] === '1,1');
ok('31/12 → 1/1 continua', nome(m.imiAtual({ n: 30, d: '2026-12-31' }, '2027-01-01')) === nome(31));
r = m.imiMarcar(null, true, '2027-03-01');
ok('falta de três dias não pula capítulo', nome(m.imiAtual(r, '2027-03-05')) === '1,2');
ok('marcado, o capítulo não muda no mesmo dia', nome(m.imiAtual(r, '2027-03-01')) === '1,1' && m.imiMarcar(r, true, '2027-03-01').n === r.n);
const des = m.imiMarcar(m.imiMarcar(r, true, '2027-03-02'), false, '2027-03-02');
ok('desmarcar no mesmo dia desfaz', des.n === 0 && des.d === '' && nome(m.imiAtual(des, '2027-03-02')) === '1,2');
ok('desfazer o primeiro capítulo volta a I,1', nome(m.imiAtual(m.imiMarcar(r, false, '2027-03-01'), '2027-03-01')) === '1,1');
ok('desmarcar em outro dia não mexe', m.imiMarcar(r, false, '2027-03-02') === r);
ok('escolher livro e capítulo leva o Hoje até lá', [[1, 1], [1, 25], [2, 1], [3, 59], [4, 18]].every(([l, c]) => nome(m.imiAtual(m.imiEscolher(l, c), dias[0])) === l + ',' + c));
console.log(falhas ? falhas + ' falha(s)' : 'imitacao ok');
process.exit(falhas ? 1 : 0);
