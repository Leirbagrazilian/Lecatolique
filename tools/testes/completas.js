/* Uso: node teste-completas.js [raiz do app]  — só lê o app. */
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const iM = html.indexOf('function marianaDe('), mariana = html.slice(iM, html.indexOf('\nconst DET_ABERTOS', iM));
const js = 'const localStorage={getItem(){return null},setItem(){}};\n' + html.slice(html.indexOf('/* === 1. DADOS'), html.indexOf('/* === 7. TELAS')) +
  '\n' + mariana + '\nreturn { D, add, diff, datas, diaLiturgico, marianaDe, tempo };';
const m = new Function(js)();
const { completasDoDia: C, montarCompletas: M } = require('../../completas.js');
const J = require('../../data/completas.json');
let falhas = 0, n = 0;
const eq = (nome, a, b) => { n++; const ok = JSON.stringify(a) === JSON.stringify(b); if (!ok) { falhas++; console.log('FAIL', nome, JSON.stringify(a), '!=', JSON.stringify(b)); } };
/* [nome, data, dia da semana, tipo, salmodia, antífona, mariana, véspera] */
const casos = [
  ['sábado à noite (I Vésperas do domingo)', [2027,8,7], 6, 'normal','sab','sab','salve', true],
  ['domingo', [2027,8,8], 0, 'normal','dom','dom','salve', false],
  ['féria (quarta)', [2027,8,11], 3, 'normal','qua','qua','salve', false],
  ['festa de 1ª classe em dia de semana (S. Pedro e S. Paulo)', [2027,6,29], 2, 'normal','dom','dom','salve', false],
  ['Quinta-feira Santa', [2027,3,25], 4, 'triduo','dom',null,null, false],
  ['Sexta-feira Santa', [2027,3,26], 5, 'triduo','dom',null,null, false],
  ['Páscoa', [2027,3,28], 0, 'oitava','dom',null,'regina', false],
  ['oitava da Páscoa (quarta)', [2027,3,31], 3, 'oitava','dom',null,'regina', false],
  ['2 de fevereiro (terça)', [2027,2,2], 2, 'normal','dom','dom','ave', false],
  ['Finados (terça)', [2027,11,2], 2, 'defuntos','dom',null,null, false],
  ['sábado antes do Advento', [2026,11,28], 6, 'normal','sab','sab','alma-adv', true],
  ['sábado das Têmporas de Pentecostes', [2027,5,22], 6, 'normal','dom','dom','salve', true],
  /* extras */
  ['véspera de festa de 1ª classe em féria', [2027,6,28], 1, 'normal','dom','dom','salve', true],
  ['Vigília do Natal', [2026,12,24], 4, 'normal','dom','dom','alma-nat', true],
  ['Santos Inocentes (2ª classe)', [2026,12,28], 1, 'normal','dom','dom','alma-nat', false],
  ['Finados ao sábado', [2024,11,2], 6, 'normal','sab','sab','salve', true],
  ['Imaculada ao sábado, antes do 2º do Advento', [2029,12,8], 6, 'normal','dom','dom','alma-adv', false],
  ['Quarta-feira de Cinzas (féria de 1ª classe)', [2027,2,10], 3, 'normal','qua','qua','ave', false],
  ['sábado antes da Septuagésima', [2027,1,23], 6, 'normal','sab','sab','alma-nat', true],
  ['Quarta-feira Santa', [2027,3,24], 3, 'normal','qua','qua','ave', false],
  ['Sábado Santo', [2027,3,27], 6, 'triduo','dom',null,null, false],
  ['sábado in albis', [2027,4,3], 6, 'oitava','dom',null,'regina', false],
  ['1 de novembro', [2027,11,1], 1, 'normal','dom','dom','salve', false],
  ['santo de 3ª classe (quinta)', [2027,1,14], 4, 'normal','qui','qui','alma-nat', false]
];
for (const [nome, d, wd, tipo, sal, ant, mar, vesp] of casos) {
  const dt = m.D(...d), r = C(dt, m);
  eq(nome + ' dia da semana', dt.getDay(), wd);
  eq(nome, [r.tipo, r.salmodia, r.antifona, r.mariana, r.vespera], [tipo, sal, ant, mar, vesp]);
}
const R = d => { const r = C(m.D(...d), m); return { r, rows: M(r, J) }; };
const tem = (x, re) => x.rows.some(l => re.test(l[1] || ''));
const conta = (x, re) => x.rows.filter(l => re.test(l[1] || '')).length;
const pas = R([2027,4,14]);                               /* quarta do Tempo Pascal */
eq('pascal: salmos da quarta com Aleluia', [pas.r.salmodia, pas.r.antifona, pas.r.pascal], ['qua', 'pascal', true]);
eq('pascal: sem Miserere mihi', tem(pas, /^Miserére \* mihi/), false);
eq('pascal: responsório com aleluias', conta(pas, /spíritum meum, \* Allelúja, allelúja\./), 3);
eq('pascal: Salva nos com aleluia', conta(pas, /^Salva nos.*allelúja\.$/), 2);
const tri = R([2027,3,25]);
eq('Tríduo: sem Glória, hino nem leitura', [tem(tri, /Glória Patri/), tem(tri, /Te lucis/), tem(tri, /Jube/)], [false, false, false]);
eq('Quinta: Christus sem a cruz', [tem(tri, /usque ad mortem\.$/), tem(tri, /crucis/)], [true, false]);
eq('Sexta: mortem autem crucis', tem(R([2027,3,26]), /mortem autem crucis/), true);
eq('Sábado: sem Christus', tem(R([2027,3,27]), /Christus factus/), false);
const oit = R([2027,3,31]);
eq('oitava: sem antífona dos salmos, sem hino; Hæc dies', [tem(oit, /^Miserére \* mihi|^Allelúja, \* allelúja/), tem(oit, /Te lucis/), tem(oit, /Hæc dies/)], [false, false, true]);
const def = R([2027,11,2]);
eq('Finados: Requiem após os 3 salmos e o Nunc, mais o final; sem Glória', [conta(def, /^Réquiem ætérnam/), tem(def, /Glória Patri/)], [5, false]);
eq('quaresma: laus', [C(m.D(2027,1,23), m).laus, C(m.D(2027,1,22), m).laus], [true, false]);
/* 2026-2030: toda noite monta, com as mesmas chaves no JSON e sem linha vazia */
for (let d = m.D(2026,1,1), i = 0; i < 1826; i++, d = m.add(d, 1)) {
  const r = C(d, m), rows = M(r, J), s = d.toISOString().slice(0, 10);
  if (rows.length < 30 || rows.some(l => !l || (!l[1] && !l[2]))) { eq('monta ' + s, 'linha vazia', ''); }
  if (r.salmodia !== 'dom' && r.salmodia !== 'sab' && r.salmodia !== ['dom','seg','ter','qua','qui','sex','sab'][d.getDay()]) eq('salmodia ' + s, r.salmodia, 'dia');
  if (r.salmodia === 'sab' && d.getDay() !== 6) eq('sab fora do sábado ' + s, d.getDay(), 6);
}
console.log(falhas ? falhas + ' falhas' : 'tudo certo', 'em', n, 'verificações e 1826 noites');
process.exit(falhas ? 1 : 0);
