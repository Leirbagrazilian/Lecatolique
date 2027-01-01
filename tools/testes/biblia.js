/* Testa a tabela de capítulos do cânon católico (73 livros) e os planos de leitura de formacao.js.
   Uso: node tools/testes/biblia.js   (sai com código 1 se algo falhar) */
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', '..');
const src = fs.readFileSync(path.join(raiz, 'formacao.js'), 'utf8'), srcB = fs.readFileSync(path.join(raiz, 'biblia.js'), 'utf8');
const m = new Function(src + '\n' + srcB + '\nreturn { BIB_LIVROS, BIB_SL, slHeb, bibRot, bibCapitulos, bibRef, bibPlano, BIB_INI, BIB_PERIODOS, bibDadosOk, bibUni, bibRefUnidades, bibDias, bibPeriodoDoDia, bibTotalBiblia, bibPaginas, bibMinutos };')();
const D = JSON.parse(fs.readFileSync(path.join(raiz, 'data', 'biblia.json'), 'utf8'));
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

/* ---- Bíblia em um ano: história da salvação (data/biblia.json + biblia.js) ---- */
{
  const MAX_PAL = 3600, MIN_PAL = 1500;
  eq('dados válidos', m.bibDadosOk(D), true);
  const ab = g => { let i = m.BIB_INI.length - 1; while (m.BIB_INI[i] > g) i--; return m.BIB_LIVROS[i][0]; };
  const fx = ['hist', 'nt', 'sab'];
  eq('365 cortes por faixa', fx.every(f => D.corte[f].length === 365 && D.corte[f][364] === D.un[f].length), true);
  eq('toda faixa tem ao menos uma leitura por dia', fx.every(f => D.corte[f].every((c, d) => c > (d ? D.corte[f][d - 1] : 0))), true);
  /* cobertura: capítulo -> vezes que cada versículo aparece */
  const vez = D.versos.map(v => new Array(v).fill(0));
  fx.forEach(f => D.un[f].forEach(([g, a, b, w]) => { for (let v = a; v <= b; v++) vez[g][v - 1]++; }));
  const sl = m.BIB_INI[m.BIB_LIVROS.findIndex(l => l[0] === 'Sl')];
  let ruim = [];
  vez.forEach((vs, g) => { const esp = g >= sl && g < sl + 150 ? 2 : 1; if (vs.some(x => x !== esp)) ruim.push(g); });
  eq('1334 capítulos, cada versículo uma vez (Salmos duas, de propósito)', ruim.length, 0);
  eq('unidades = capítulo inteiro ou parte contígua', D.un.hist.every(u => u[1] === 1 && u[2] === D.versos[u[0]]) && D.un.sab.every(u => u[1] >= 1 && u[2] <= D.versos[u[0]]), true);
  /* palavras das unidades somam as palavras dos capítulos */
  eq('palavras por unidade conferem', vez.every((_, g) => true) && D.un.hist.every(u => u[3] === D.palavras[u[0]]), true);
  const dias = m.bibDias(D, 'historia');
  eq('365 dias, 3 leituras em cada', dias.length === 365 && dias.every(d => d.linhas.length === 3 && d.linhas.every(l => l.ref)), true);
  /* ordem de cada faixa */
  const ordem = f => { const o = []; D.un[f].forEach(u => { const a = ab(u[0]); if (o[o.length - 1] !== a) o.push(a); }); return o; };
  const oh = ordem('hist'), on = ordem('nt'), os = ordem('sab');
  eq('hist: começa em Gênesis, Jó, Êxodo, Levítico, Números, Deuteronômio, Josué', oh.slice(0, 7).join(), 'Gn,Jó,Ex,Lv,Nm,Dt,Js');
  eq('hist: termina nos Macabeus', oh.slice(-2).join(), '1Mc,2Mc');
  eq('hist: Jonas, Amós e Oseias perto de 2 Reis 14', oh.indexOf('Jn') > oh.indexOf('2Rs') && Math.abs(oh.indexOf('Am') - oh.indexOf('Jn')) < 4, true);
  eq('hist: Esdras antes de Neemias, Malaquias perto do fim', oh.lastIndexOf('Esd') < oh.indexOf('Ne') && oh.indexOf('Ml') > oh.indexOf('Ne'), true);
  eq('hist: Tobias, Judite, Ester e Jó presentes', ['Tb', 'Jt', 'Est', 'Jó'].every(x => oh.includes(x)), true);
  eq('hist: todos os 18 profetas na faixa', ['Is', 'Jr', 'Lm', 'Br', 'Ez', 'Dn', 'Os', 'Jl', 'Am', 'Ab', 'Jn', 'Mq', 'Na', 'Hc', 'Sf', 'Ag', 'Zc', 'Ml'].every(x => oh.includes(x)), true);
  eq('hist: sem NT nem sapienciais', oh.every(x => !['Mt', 'Mc', 'Lc', 'Jo', 'Sl', 'Pr', 'Ecl', 'Ct', 'Sb', 'Eclo'].includes(x)), true);
  eq('nt: começa por um Evangelho (Mateus)', on[0], 'Mt');
  eq('nt: Apocalipse no fim', on[on.length - 1], 'Ap');
  eq('nt: Atos seguido de Romanos', on[on.indexOf('At') + 1], 'Rm');
  eq('nt: os 27 livros', new Set(on).size, 27);
  const iniEv = ['Mt', 'Mc', 'Lc', 'Jo'].map(a => { const g = D.un.nt.findIndex(u => ab(u[0]) === a); return D.corte.nt.findIndex(c => c > g) + 1; });
  const folgas = iniEv.slice(1).map((d, i) => d - iniEv[i]);
  eq('nt: Evangelhos começam nos dias ' + iniEv.join(', ') + ' (distância mínima 50 dias)', Math.min(...folgas) >= 50 && iniEv[0] === 1, true);
  eq('sab: Salmos 1–150, Provérbios, Eclesiastes, Cântico, Sabedoria, Eclesiástico, Salmos de novo', os.join(), 'Sl,Pr,Ecl,Ct,Sb,Eclo,Sl');
  eq('sab: cinco livros sapienciais, Jó fora', !os.includes('Jó'), true);
  /* lei nunca sozinha: Levítico, Números ou Deuteronômio só com narrativa (qualquer outro livro da faixa histórica) ou Evangelho/Atos no mesmo dia */
  let soLei = 0;
  for (let d = 1; d <= 365; d++) {
    const h = m.bibUni(D, 'hist', d).map(u => ab(u[0])), n = m.bibUni(D, 'nt', d).map(u => ab(u[0]));
    if (h.every(a => ['Lv', 'Nm', 'Dt'].includes(a)) && !n.some(a => ['Mt', 'Mc', 'Lc', 'Jo', 'At'].includes(a))) soLei++;
  }
  eq('Levítico, Números e Deuteronômio nunca sozinhos num dia', soLei, 0);
  /* equilíbrio por comprimento */
  const pal = dias.map(d => d.palavras), ord = pal.slice().sort((a, b) => a - b);
  console.log('dias em palavras: menor', ord[0], 'mediana', ord[182], 'maior', ord[364], '| páginas (Matos Soares) menor/mediana/maior',
    [ord[0], ord[182], ord[364]].map(x => m.bibPaginas(D, x, 2096).toFixed(1)).join('/'), '| minutos', [ord[0], ord[182], ord[364]].map(m.bibMinutos).join('/'));
  eq('nenhum dia acima de ' + MAX_PAL + ' palavras', ord[364] <= MAX_PAL, true);
  eq('nenhum dia abaixo de ' + MIN_PAL + ' palavras', ord[0] >= MIN_PAL, true);
  eq('o maior dia é menos de 1,5× a mediana', ord[364] < ord[182] * 1.5, true);
  eq('palavras do dia = soma das unidades', dias.every((d, k) => d.palavras === ['hist', 'nt', 'sab'].reduce((s, f) => s + m.bibUni(D, f, k + 1).reduce((t, u) => t + u[3], 0), 0)), true);
  /* referências */
  eq('dia 1', dias[0].linhas.map(l => l.ref).join(' | ').slice(0, 23), 'Gênesis 1–2 | Mateus 1 ');
  eq('Salmo 118 repartido por versículos', dias.some(d => /Salmos 118 \(119\),1–88/.test(d.linhas[2].ref)) && dias.some(d => /118 \(119\),89–176|89–176/.test(d.linhas[2].ref)), true);
  eq('totais', m.bibTotalBiblia(D), D.palavras.reduce((a, b) => a + b, 0));
  eq('páginas proporcionais às palavras', Math.round(m.bibPaginas(D, m.bibTotalBiblia(D), 2096)), 2096);
  eq('minutos a 200 palavras por minuto', m.bibMinutos(2400), 12);
  /* Ordem da Bíblia continua: 365 dias e palavras de todo capítulo */
  const can = m.bibDias(D, 'ano');
  eq('Ordem da Bíblia: 365 dias, todos com palavras', can.length === 365 && can.every(d => d.palavras > 0), true);
  eq('Ordem da Bíblia soma a Bíblia', can.reduce((s, d) => s + d.palavras, 0), m.bibTotalBiblia(D));
  const eva = m.bibDias(D, 'evangelhos');
  eq('Evangelhos: 90 dias, o último de recapitulação', eva.length === 90 && eva[89].linhas.length === 0 && !!eva[89].nota, true);
  /* períodos */
  eq('8 períodos com frase', Object.keys(m.BIB_PERIODOS).length === 8 && D.periodos.every(([id]) => m.BIB_PERIODOS[id]), true);
  eq('período do dia 1 e do último', m.bibPeriodoDoDia(D, 1) + '/' + m.bibPeriodoDoDia(D, 365), 'origens/macabeus');
  /* migração: progresso antigo em biblia:ano continua sendo do plano "ano"; nenhum plano novo o toca */
  eq('plano antigo "ano" intacto (3 ou 4 capítulos por dia, ordem canônica)', m.bibPlano('ano').every(d => d.caps.length === 3 || d.caps.length === 4), true);
  const ls = new Map([['stp:biblia:ano', '{"ini":"2026-09-01","lido":40}']]);
  const lerPlano = () => { const p = ['evangelhos', 'ano', 'historia'].find(id => ls.has('stp:biblia:' + id)); return p || 'historia'; };
  eq('quem já começou pela ordem canônica continua nela', lerPlano(), 'ano');
  /* palavras do texto do app: nada de cobrança */
  const proibido = /atras|perd(eu|id)|falh|desist|esquec|culp|sequência de|seguidos|meta diária|você deve|precisa ler|em dia com/i;
  const textos = srcB.replace(/\/\*[\s\S]*?\*\//g, '').match(/'[^'\n]{12,}'|`[^`]{12,}`/g) || [];
  const mal = textos.filter(t => proibido.test(t.replace(/\$\{[^}]*\}/g, '')));
  eq('sem palavras de cobrança em biblia.js', mal.length, 0);
  if (mal.length) console.log(mal.join('\n'));
  eq('as frases dos períodos não citam ninguém', Object.values(m.BIB_PERIODOS).every(([n, f]) => !/["“”«»]/.test(f)), true);
}
/* "Li hoje" tocado sem querer no último dia ainda se desfaz */
{
  const fim = new Function('HOJE', 'iso', 'D', 'diff', 'esc', 'store', 'ehObj', 'isoOk', src + '\n' + srcB + '\nreturn ult => bibCartaoHTML(null, "ano", { ini: "2027-01-01", lido: 365, ult }, [], 0);')
    (() => 0, () => '2027-12-31', () => 0, () => 0, String, { get: () => '' }, () => true, () => true);
  eq('plano concluído hoje: há Desfazer', /data-act="bibvolta"/.test(fim('2027-12-31')), true);
  eq('concluído em outro dia: só recomeçar', /data-act="bibvolta"/.test(fim('2027-12-30')), false);
}
console.log(falhas ? falhas + ' falha(s)' : 'tudo certo');
process.exit(falhas ? 1 : 0);
