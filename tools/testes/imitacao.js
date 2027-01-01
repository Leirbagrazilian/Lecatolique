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
/* o texto (data/imitacao/, gerado por tools/imitacao/montar.js) bate com as fontes de tools/imitacao/cap/ */
const raiz = path.join(__dirname, '..', '..'), lerJSON = (...p) => JSON.parse(fs.readFileSync(path.join(raiz, ...p), 'utf8'));
const indice = lerJSON('data', 'imitacao', 'indice.json'), livros = [1, 2, 3, 4].map(l => lerJSON('data', 'imitacao', l + '.json'));
const fontes = fs.readdirSync(path.join(raiz, 'tools', 'imitacao', 'cap')).filter(f => /^[1-4]-\d\d\.json$/.test(f));
const montados = livros.reduce((a, b) => a + Object.keys(b.caps).length, 0);
ok('índice com os quatro livros e o lugar de cada capítulo', indice.livros.length === 4 && indice.livros.every((b, i) => b.t && b.caps.length === m.IMITACAO[i]));
ok('um capítulo montado por fonte', montados === fontes.length, montados + ' × ' + fontes.length);
const ruins = fontes.filter(f => {
  const d = lerJSON('tools', 'imitacao', 'cap', f), x = livros[d.l - 1] && livros[d.l - 1].caps[d.c];
  return !x || f !== d.l + '-' + String(d.c).padStart(2, '0') + '.json' || indice.livros[d.l - 1].caps[d.c - 1] !== x.t || x.ps.length !== d.ps.filter(p => p.p.trim()).length
    || x.ps.some(p => !['', 'cristo', 'alma'].includes(p.v) || !p.p) || /\.$/.test(x.t);
});
ok('cada capítulo: título no índice, parágrafos e vozes', !ruins.length, ruins.join(' '));
if (montados < 114) console.log('aviso: ainda faltam ' + (114 - montados) + ' capítulos');
const Imitacao = new Function('IMITACAO', fs.readFileSync(path.join(raiz, 'imitacao.js'), 'utf8') + '\nreturn Imitacao;')(m.IMITACAO);
ok('rota e leitura do endereço', Imitacao.rota(3, 59) === '#formacao/imitacao/3-59' && Imitacao.ler('3-59').cap === 59 && ['', '5-1', '1-26', '2-0', '1-1x'].every(a => Imitacao.ler(a) === null));
console.log(falhas ? falhas + ' falha(s)' : 'imitacao ok');
process.exit(falhas ? 1 : 0);
