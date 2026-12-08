/* Testa datas das novenas, dias santos de guarda e a linha de aviso do Hoje.
   Uso: node tools/testes/novenas.js   (sai com código 1 se algo falhar) */
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
let js = 'const localStorage = { getItem() { return null }, setItem() {} };\n' + html.slice(html.indexOf('/* === 1. DADOS'), html.indexOf('/* === 7. TELAS'));
js += '\nreturn { D, pascoa, datas, add, diff, same, iso, jejumTradicional, diaSantoDeGuarda, NOVENAS, novenasEm, periodoNovena, avisoDoDia, NOTA_GUARDA, LISTA_GUARDA };';
const m = new Function(js)();
const { D, add, diff, iso } = m;
let falhas = 0;
const eq = (nome, a, b) => { const ok = String(a) === String(b); if (!ok) falhas++; console.log(ok ? 'ok  ' : 'FAIL', nome, ok ? '' : `${a} != ${b}`); };

/* Espírito Santo 2027: começa na sexta depois da Ascensão e termina no sábado antes de Pentecostes */
{
  const k = m.datas(2027), n = m.NOVENAS.find(x => x.id === 'espirito'), p = m.periodoNovena(n, 2027);
  eq('Ascensão 2027', iso(k.ascensao), '2027-05-06');
  eq('Espírito Santo 2027 começa', iso(p.ini), '2027-05-07');
  eq('Espírito Santo 2027 começa numa sexta', p.ini.getDay(), 5);
  eq('Espírito Santo 2027 termina na vigília', iso(p.fim), iso(k.vigPentecostes));
  eq('Espírito Santo 2027 termina no sábado', p.fim.getDay(), 6);
  eq('Pentecostes é o dia seguinte', diff(p.fim, k.pentecostes), 1);
}
/* Imaculada 2026: 29/11 a 7/12 */
{
  const p = m.periodoNovena(m.NOVENAS.find(x => x.id === 'imaculada'), 2026);
  eq('Imaculada 2026 início', iso(p.ini), '2026-11-29');
  eq('Imaculada 2026 fim', iso(p.fim), '2026-12-07');
}
/* Sagrado Coração 2027: sexta, 19 dias depois de Pentecostes; novena nos 9 dias anteriores */
{
  const k = m.datas(2027), esperado = add(k.pentecostes, 19);
  eq('Pentecostes 2027', iso(k.pentecostes), '2027-05-16');
  eq('Sagrado Coração 2027', iso(k.sagradoCoracao), iso(esperado));
  eq('Sagrado Coração 2027 (data)', iso(esperado), '2027-06-04');
  eq('Sagrado Coração é sexta', k.sagradoCoracao.getDay(), 5);
  eq('Corpus Christi é quinta, 8 dias antes', diff(k.corpus, k.sagradoCoracao), 8);
  const p = m.periodoNovena(m.NOVENAS.find(x => x.id === 'coracao'), 2027);
  eq('Novena do Sagrado Coração começa', iso(p.ini), '2027-05-26');
  eq('Novena do Sagrado Coração termina na véspera', iso(p.fim), '2027-06-03');
}
/* Todas as novenas: 9 dias, 9 meditações, sem aspas, sem sobreposição, dentro do ano */
for (const y of [2025, 2026, 2027, 2028, 2038]) {
  const ps = m.NOVENAS.map(n => ({ n, ...m.periodoNovena(n, y) })).sort((a, b) => a.ini - b.ini);
  eq('novenas ' + y + ': no mesmo ano', ps.every(p => p.ini.getFullYear() === y && p.fim.getFullYear() === y), true);
  eq('novenas ' + y + ': sem sobreposição', ps.every((p, i) => i === 0 || diff(ps[i - 1].fim, p.ini) > 0), true);
}
eq('9 meditações em cada novena', m.NOVENAS.every(n => n.dias.length === 9 && n.dias.every(d => d.length > 20)), true);
eq('meditações sem aspas', m.NOVENAS.every(n => n.dias.every(d => !/["“”«»]/.test(d))), true);
eq('novenasEm 2026-12-05', m.novenasEm(D(2026, 12, 5)).map(x => x.n.id + ':' + x.dia).join(), 'imaculada:7');
eq('novenasEm 2026-12-08 vazio', m.novenasEm(D(2026, 12, 8)).length, 0);
eq('novenasEm 2026-10-12 vazio (festa de Aparecida)', m.novenasEm(D(2026, 10, 12)).length, 0);
eq('Aparecida: 3 a 11/10', ['10-03', '10-11'].map((s, i) => iso(i ? m.periodoNovena(m.NOVENAS.find(x => x.id === 'aparecida'), 2026).fim : m.periodoNovena(m.NOVENAS.find(x => x.id === 'aparecida'), 2026).ini).slice(5)).join(), '10-03,10-11');

/* Dias santos de guarda e abstinência */
eq('sexta 25/12/2026 é sexta', D(2026, 12, 25).getDay(), 5);
{ const j = m.jejumTradicional(D(2026, 12, 25)); eq('25/12/2026 sem abstinência nem jejum', j.abst + '/' + j.jejum, 'false/false'); }
eq('25/12 é dia santo', m.diaSantoDeGuarda(D(2026, 12, 25)), 'Natal do Senhor');
eq('15/08 é dia santo', m.diaSantoDeGuarda(D(2026, 8, 15)), 'Assunção de Nossa Senhora');
eq('Ascensão 2027 é dia santo', m.diaSantoDeGuarda(D(2027, 5, 6)), 'Ascensão do Senhor');
eq('Corpus Christi 2027 é dia santo', m.diaSantoDeGuarda(D(2027, 5, 27)), 'Corpus Christi');
eq('19/03 São José', m.diaSantoDeGuarda(D(2026, 3, 19)), 'São José');
eq('dia comum não é dia santo', m.diaSantoDeGuarda(D(2026, 8, 14)), null);
eq('domingo comum não é listado', m.diaSantoDeGuarda(D(2026, 8, 16)), null);
eq('sexta comum mantém abstinência', m.jejumTradicional(D(2026, 6, 5)).abst, true);
eq('nota de 1917 presente', /Código de 1917/.test(m.NOTA_GUARDA) && /confirme na sua paróquia/.test(m.NOTA_GUARDA), true);

/* Linha de aviso do Hoje: uma só, por prioridade */
const av = (d, u) => m.avisoDoDia(d, u);
eq('véspera de jejum vence a novena (15/12/2026)', av(D(2026, 12, 15)), 'Amanhã é dia de jejum e abstinência.');
eq('véspera de dia santo (07/12/2026)', av(D(2026, 12, 7)), 'Amanhã é dia santo de guarda: Imaculada Conceição.');
eq('novena amanhã (28/11/2026)', av(D(2026, 11, 28)), 'Amanhã começa a novena da Imaculada Conceição.');
eq('Septuagésima em 7 dias (17/01/2027)', /^A Septuagésima começa em 7 dias/.test(av(D(2027, 1, 17))), true);
eq('confissão antiga', av(D(2026, 7, 21), '2026-06-01'), 'Já faz um tempo desde a última confissão. Quando puder, procure um confessor.');
eq('confissão recente: sem aviso', av(D(2026, 7, 21), '2026-07-10'), null);
eq('sem registro de confissão: sem aviso', av(D(2026, 7, 21), ''), null);
eq('aviso sem a palavra pecado', /pecad/i.test(av(D(2026, 7, 21), '2026-01-01')), false);
{ let ruim = 0; for (let i = 0; i < 800; i++) { const t = av(add(D(2026, 1, 1), i), '2020-01-01'); if (t !== null && (typeof t !== 'string' || /pecad/i.test(t))) ruim++; } eq('800 dias: sempre texto único, sem "pecado"', ruim, 0); }

console.log(falhas ? `\n${falhas} FALHA(S)` : '\nTUDO OK');
process.exit(falhas ? 1 : 0);
