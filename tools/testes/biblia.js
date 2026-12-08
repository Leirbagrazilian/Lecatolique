/* Testa a tabela de capítulos do cânon católico (73 livros) e os planos de leitura de formacao.js.
   Uso: node tools/testes/biblia.js   (sai com código 1 se algo falhar) */
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', '..', 'formacao.js'), 'utf8');
const m = new Function(src + '\nreturn { BIB_LIVROS, BIB_SL, slHeb, bibRot, bibCapitulos, bibRef, bibPlano };')();
let falhas = 0;
const eq = (nome, a, b) => { const ok = String(a) === String(b); if (!ok) falhas++; console.log(ok ? 'ok  ' : 'FAIL', nome, ok ? '' : `${a} != ${b}`); };
const soma = (sec) => m.BIB_LIVROS.filter(l => l[3] === sec).reduce((t, l) => t + l[2], 0);
const cap = ab => m.BIB_LIVROS.find(l => l[0] === ab)[2];

/* Derivação do total esperado (cânon católico, numeração da Vulgata; Est 16, Dn 14, Jl 3, Ml 4):
   Pentateuco 50+40+27+36+34 = 187
   Históricos: Js24 Jz21 Rt4 1Sm31 2Sm24 1Rs22 2Rs25 1Cr29 2Cr36 Esd10 Ne13 Tb14 Jt16 Est16 1Mc16 2Mc15 = 316
   Poéticos e sapienciais: Jó42 Sl150 Pr31 Ecl12 Ct8 Sb19 Eclo51 = 313
   Profetas: Is66 Jr52 Lm5 Br6 Ez48 Dn14 Os14 Jl3 Am9 Ab1 Jn4 Mq7 Na3 Hc3 Sf3 Ag2 Zc14 Ml4 = 258
   AT = 187+316+313+258 = 1074   (conferência: 929 do AT protestante + 137 dos deuterocanônicos
        Tb14 Jt16 Sb19 Eclo51 Br6 1Mc16 2Mc15 + 8 dos acréscimos de Ester (+6) e Daniel (+2) = 1074)
   Evangelhos 28+16+24+21 = 89; Atos, Cartas e Apocalipse = 171; NT = 260
   Total = 1074 + 260 = 1334 */
eq('73 livros', m.BIB_LIVROS.length, 73);
eq('46 livros do AT', m.BIB_LIVROS.filter(l => ['pent', 'hist', 'sap', 'prof'].includes(l[3])).length, 46);
eq('27 livros do NT', m.BIB_LIVROS.filter(l => ['ev', 'nt'].includes(l[3])).length, 27);
eq('Pentateuco', soma('pent'), 187);
eq('Históricos', soma('hist'), 316);
eq('Poéticos e sapienciais', soma('sap'), 313);
eq('Profetas', soma('prof'), 258);
eq('AT', soma('pent') + soma('hist') + soma('sap') + soma('prof'), 1074);
eq('Evangelhos', soma('ev'), 89);
eq('NT sem Evangelhos', soma('nt'), 171);
eq('NT', soma('ev') + soma('nt'), 260);
eq('total de capítulos', m.bibCapitulos().length, 1334);
eq('Salmos = 150', cap('Sl'), 150);
eq('Evangelhos 28+16+24+21', [cap('Mt'), cap('Mc'), cap('Lc'), cap('Jo')].join('+'), '28+16+24+21');
eq('Evangelhos somam 89', cap('Mt') + cap('Mc') + cap('Lc') + cap('Jo'), 89);
eq('Ester 16 e Daniel 14', cap('Est') + '/' + cap('Dn'), '16/14');
eq('abreviaturas únicas', new Set(m.BIB_LIVROS.map(l => l[0])).size, 73);

/* Salmos: a numeração hebraica cobre 1..150 exatamente uma vez */
{
  const vistos = [];
  for (let v = 1; v <= 150; v++) {
    const h = m.slHeb(v), r = h.match(/^(\d+)–(\d+)$/);
    if (r) for (let k = +r[1]; k <= +r[2]; k++) vistos.push(k); else vistos.push(parseInt(h, 10));
  }
  const u = [...new Set(vistos)].sort((a, b) => a - b);
  eq('Salmos hebraicos cobrem 1..150', u.join() === Array.from({ length: 150 }, (_, i) => i + 1).join(), true);
  eq('Sl 50 (51)', m.bibRot(m.BIB_SL, 50), '50 (51)');
  eq('Sl 22 (23)', m.bibRot(m.BIB_SL, 22), '22 (23)');
  eq('Sl 8 sem parênteses', m.bibRot(m.BIB_SL, 8), '8');
  eq('Sl 118 (119)', m.bibRot(m.BIB_SL, 118), '118 (119)');
  eq('Sl 149 sem parênteses', m.bibRot(m.BIB_SL, 149), '149');
}
/* Planos */
{
  const ev = m.bibPlano('evangelhos');
  eq('Evangelhos: 90 dias', ev.length, 90);
  eq('Evangelhos: dia 1', ev[0].ref, 'Mateus 1');
  eq('Evangelhos: dia 89', ev[88].ref, 'João 21');
  eq('Evangelhos: dia 90 é recapitulação', ev[89].caps.length + '/' + !!ev[89].nota, '0/true');
  eq('Evangelhos: 89 capítulos, um por dia', ev.slice(0, 89).every(d => d.caps.length === 1), true);
  const ano = m.bibPlano('ano'), todos = ano.flatMap(d => d.caps), ref = m.bibCapitulos();
  eq('Ano: 365 dias', ano.length, 365);
  eq('Ano: todos os capítulos, uma vez, em ordem', JSON.stringify(todos) === JSON.stringify(ref), true);
  eq('Ano: 3 ou 4 capítulos por dia', ano.every(d => d.caps.length === 3 || d.caps.length === 4), true);
  eq('Ano: dia 1', ano[0].ref, 'Gênesis 1–3');
  eq('Ano: último dia termina no Apocalipse 22', /Apocalipse [\d–]*22$/.test(ano[364].ref), true);
  eq('referência com salmos', m.bibRef([[m.BIB_SL, 50], [m.BIB_SL, 51]]), 'Salmos 50 (51)–51 (52)');
  eq('referência entre livros', m.bibRef([[0, 50], [1, 1]]), 'Gênesis 50; Êxodo 1');
}
console.log(falhas ? falhas + ' falha(s)' : 'tudo certo');
process.exit(falhas ? 1 : 0);
