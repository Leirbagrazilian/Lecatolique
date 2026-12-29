/* Comemorações da Missa (Rubricas gerais de 1960, n. 106 a 114; Rubricas do Missal, n. 433 a 443) e quatro dias difíceis do calendário.
   Com DO_REPO=<pasta do Divinum Officium> confere também que o latim das orações é o do arquivo de origem.
   Uso: node tools/testes/comemoracoes.js   (sai com código 1 se algo falhar) */
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8'), mjs = fs.readFileSync(path.join(raiz, 'missal.js'), 'utf8');
const ler = n => JSON.parse(fs.readFileSync(path.join(raiz, 'data', 'missal', n + '.json'), 'utf8'));
const dados = { T: ler('la-tempora'), S: ler('la-sancti'), lo: ler('la-ordo'), k: ler('kalendarium'), o: ler('ordinario'), pT: ler('pt-tempora'), pS: ler('pt-sancti'), com: ler('comemoracoes') };
const js = 'const localStorage = { getItem() { return null }, setItem() {} };\n' + html.slice(html.indexOf('/* === 1. DADOS'), html.indexOf('/* === 7. TELAS')) + '\n'
  + mjs.slice(0, mjs.indexOf('/* ---------- Tela ---------- */')) + `
MISSAL.la = { T: dados.T, S: dados.S }; MISSAL.laOrdo = dados.lo; MISSAL.kal = dados.k; MISSAL.ordo = dados.o; MISSAL.pt = { T: dados.pT, S: dados.pS }; MISSAL.com = dados.com;
MLANG = 'la'; mRub = true; mModo = 'completa';
return { D, add, diaLiturgico, avisoDoDia, ver(dt) {
  const op = missasDoDia(dt), sel = op.opcoes[op.i], m = obterMissa(sel.f, sel.k), c = contexto(dt, m);
  return { k: sel.f + ':' + sel.k, L: diaLiturgico(dt), cs: comemoracoes(dt, m, c), html: p => proprioHTML(m, c, p), so: p => comemoracoesHTML(m, c, p), pref: nomePrefacio(m, c), bloco: id => dados.o.blocos.find(b => b.id === id).itens.map(it => itemHTML(it, m, c)).join(''), it: x => itemHTML(x, m, c) };
} };`;
const m = new Function('dados', js)(dados), D = m.D;
let falhas = 0;
const eq = (nome, a, b) => { const ok = JSON.stringify(a) === JSON.stringify(b); if (!ok) falhas++; console.log(ok ? 'ok  ' : 'FAIL', nome, ok ? '' : '-> ' + JSON.stringify(a) + ' (esperado ' + JSON.stringify(b) + ')'); };
const nomes = (a, me, d) => m.ver(D(a, me, d)).cs.map(x => x.nome);

const CASOS = [
  [[2027, 1, 19], ['São Mário e companheiros, Mártires', 'São Canuto, Rei e Mártir'], 'féria de 4ª classe: até duas (111d)'],
  [[2027, 1, 14], ['São Félix, Presbítero e Mártir'], 'festa de 3ª classe'],
  [[2027, 2, 2], [], 'Apresentação: nenhuma'],
  [[2027, 2, 24], ['Quarta-feira da 2ª semana da Quaresma'], 'festa de 2ª classe na Quaresma: a féria, privilegiada (108e, 111c)'],
  [[2027, 3, 19], ['Sexta-feira da semana da Paixão'], 'São José, 1ª classe: só a privilegiada (111a)'],
  [[2027, 3, 25], [], 'Quinta-feira Santa: nenhuma'],
  [[2027, 3, 29], [], 'oitava da Páscoa: nenhuma'],
  [[2027, 4, 25], ['Ladainhas Maiores'], 'domingo: as Ladainhas Maiores tomam o lugar de São Marcos (108f, 111b)'],
  [[2028, 4, 25], ['Ladainhas Maiores'], 'São Marcos com as Ladainhas Maiores'],
  [[2027, 7, 25], ['São Tiago Maior, apóstolo'], 'domingo comum: festa de 2ª classe (111b)'],
  [[2028, 8, 6], [], 'Transfiguração em domingo: nem o domingo (112b) nem santo de 4ª classe'],
  [[2027, 8, 6], ['Santos Sisto II, Papa, Felicíssimo e Agapito, Mártires'], 'Transfiguração em dia de semana'],
  [[2027, 8, 15], ['13º Domingo depois de Pentecostes'], 'Assunção em domingo (108a)'],
  [[2031, 8, 9], ['São Romano, Mártir'], 'véspera de São Lourenço sem a vigília'],
  [[2027, 10, 31], [], 'Cristo Rei: nenhuma (112b)'],
  [[2028, 11, 2], [], 'Finados: nenhuma'],
  [[2027, 12, 4], ['Féria do Advento', 'Santa Bárbara, Virgem e Mártir'], 'a do Tempo em primeiro lugar (113)'],
  [[2027, 12, 7], ['Féria do Advento'], 'Santo Ambrósio, sem a vigília da Imaculada, suprimida'],
  [[2024, 12, 8], ['2º Domingo do Advento'], 'Imaculada em domingo'],
  [[2028, 12, 24], [], 'Vigília do Natal em domingo: nenhuma'],
  [[2027, 12, 25], [], 'Natal: nenhuma'],
  [[2027, 12, 26], ['Santo Estêvão, protomártir'], 'domingo na oitava do Natal (69)'],
  [[2027, 12, 27], ['Oitava do Natal'], 'São João na oitava (108c)'],
  [[2027, 12, 29], ['São Tomás Becket, bispo e mártir'], 'dia 5 da oitava (68d)']
];
for (const [d, esp, por] of CASOS) eq(`${d.slice().reverse().join('/')}: ${por}`, nomes(...d), esp);

/* Limites, texto e tradução de todos os dias */
const ruins = [];
for (let dt = D(2026, 1, 1); dt.getFullYear() <= 2032; dt = m.add(dt, 1)) {
  const v = m.ver(dt), cl = v.L.classe, max = cl <= 2 ? 1 : 2;
  if (v.cs.length > max || v.cs.some(x => !x.nome)) ruins.push(dt.toDateString() + ' limite');
  for (const x of v.cs) for (const p of ['Oratio', 'Secreta', 'Postcommunio']) {
    const l = (x.partes[p] || []).filter(y => 'htVR'.includes(y[0])), pt = x.pt(p) || [];
    if (!l.length || pt.length !== l.length || pt.some(y => !y)) ruins.push(dt.toDateString() + ' ' + p + ' ' + x.nome);
  }
}
eq('2026 a 2032: nunca passa do limite, nada sem texto ou tradução', ruins, []);
const conta = (h, r) => (h.match(r) || []).length, dois = m.ver(D(2027, 1, 19));
eq('Duas comemorações: uma só conclusão e um só Oremus', [conta(dois.so('Oratio'), /Amen\./g), conta(dois.so('Oratio'), /Orémus/g), conta(dois.so('Secreta'), /Orémus/g)], [1, 1, 0]);
const h = m.ver(D(2026, 9, 16)).html('Oratio');
eq('Têmporas: a comemoração vem depois da última oração antes da Epístola (n. 442)', h.lastIndexOf('mcom') > h.lastIndexOf('mparte'), true);

/* Calendário: dias que o app errava */
const t = (a, me, d) => { const v = m.ver(D(a, me, d)); return [v.k, v.L.titulo, v.L.classe, v.L.santo, v.L.secundario]; };
eq('13/1/2030, domingo: Sagrada Família, sem comemorar o Batismo (Variationes, n. 24)', [t(2030, 1, 13), nomes(2030, 1, 13)], [['T:Epi1-0', 'Sagrada Família (1º Domingo depois da Epifania)', 2, null, null], []]);
eq('13/1/2027: Batismo do Senhor', t(2027, 1, 13)[0], 'S:01-13');
for (const a of [2029, 2030]) eq(`2/1/${a}: Santíssimo Nome de Jesus (n. 17a)`, t(a, 1, 2), ['T:Nat2-0', 'Santíssimo Nome de Jesus', 2, null, null]);
eq('2/1/2027: Santa Maria no sábado (o domingo é a 3/1)', [t(2027, 1, 2)[0], t(2027, 1, 3)[0]], ['S:C10b', 'T:Nat2-0']);
eq('9/8/2031: a vigília de São Lourenço se omite (n. 33)', t(2031, 8, 9), ['S:C10', 'Santa Maria no sábado', 4, null, null]);
eq('9/8/2027: vigília de São Lourenço', t(2027, 8, 9)[0], 'S:08-09t');
eq('23/6/2030, domingo: sem a vigília de São João', t(2030, 6, 23)[3], null);
eq('6/1/2030 e 25/12/2027: sem segundo título', [t(2030, 1, 6)[4], t(2027, 12, 25)[4]], [null, null]);

if (process.env.DO_REPO) {
  const chao = s => s.replace(/\s+/g, ' ').trim();
  const comum = (k, p, s) => { const t = (dados.com.nm[k] || {})[p]; return t ? s.replace(t[1], t[0]) : s; };   /* o nome do santo volta a "N." */
  const tudo = ['missa/Latin/Sancti', 'missa/Latin/Commune', 'horas/Latin/Sancti', 'horas/Latin/Commune'].map(p => path.join(process.env.DO_REPO, 'web/www', p))
    .flatMap(p => fs.readdirSync(p).filter(f => /\.txt$/.test(f)).map(f => fs.readFileSync(path.join(p, f), 'utf8'))).join('\n');
  const linhas = new Set(tudo.split('\n').map(chao));
  /* orações que o próprio DO monta do Comum com uma troca (@Commune/C5:Oratio:s/N\./Eusébii/): não existem escritas por inteiro */
  const MONTADAS = ['05-19o Oratio', '05-31o Oratio', '07-21 Oratio', '07-23cc Oratio', '08-14cc Oratio', '08-29cc Oratio', '08-29cc Secreta', '08-29cc Postcommunio', '11-24o Postcommunio'];
  eq('Latim idêntico ao do Divinum Officium', Object.entries(dados.com.la).flatMap(([k, ps]) => Object.entries(ps).filter(([p, l]) => l.some(x => x[0] === 't' && !linhas.has(chao(comum(k, p, x.slice(2)))))).map(([p]) => k + ' ' + p)).filter(x => !MONTADAS.includes(x)), []);
}
/* Santa Maria no sábado (Rubricas gerais de 1960, n. 78) e as férias depois da Epifania */
{
  const sab = []; for (let d = D(2027, 1, 1); d.getFullYear() === 2027; d = m.add(d, 1)) if (m.diaLiturgico(d).mariaSabado) sab.push(d.getDate() + '/' + (d.getMonth() + 1) + ' ' + m.ver(d).k.slice(2));
  eq('2027: os sábados de Santa Maria e a Missa de cada um', sab, ['2/1 C10b', '9/1 C10b', '10/4 C10Pasc', '17/4 C10Pasc', '8/5 C10Pasc', '17/7 C10', '24/7 C10', '4/9 C10', '11/9 C10', '30/10 C10', '6/11 C10', '27/11 C10']);
  let ruins = [];
  for (let d = D(2024, 1, 1); d.getFullYear() < 2050; d = m.add(d, 1)) {
    const L = m.diaLiturgico(d), v = m.ver(d);
    if (L.mariaSabado !== /^S:C10/.test(v.k) || (L.mariaSabado && (d.getDay() !== 6 || L.classe !== 4 || L.cor !== 'w' || ['advento', 'quaresma', 'paixao', 'semanasanta'].includes(L.tempo.id)))) ruins.push(d.toDateString());
  }
  eq('2024 a 2049: o título e a Missa de Santa Maria andam juntos, só em sábado de 4ª classe', ruins, []);
  const k = (a, me, d) => m.ver(D(a, me, d)).k;
  eq('7 a 12/1/2027: Epifania antes da Sagrada Família, "In excélso throno" depois', [7, 8, 9, 10, 11, 12].map(d => k(2027, 1, d)), ['S:01-07', 'S:01-08', 'S:C10b', 'T:Epi1-0', 'T:Epi1-1', 'T:Epi1-2']);
  eq('8/1/2029 (domingo a 7/1): já depois da Sagrada Família', k(2029, 1, 8), 'T:Epi1-1');
  eq('Intróito de 11/1/2027', /In excélso throno/.test(m.ver(D(2027, 1, 11)).html('Introitus')), true);
  eq('Evangelho da Conversão de São Paulo: Mt 19, 27-29', /relíquimus ómnia/.test(m.ver(D(2027, 1, 25)).html('Evangelium')), true);
}

/* Missas de março a maio (rodada do Juiz) */
{
  const v = (me, d) => m.ver(D(2027, me, d));
  eq('Prefácios: Filipe e Tiago (497) e Corpus Christi (482, 484, 498)', [v(5, 11).pref, v(5, 27).pref], ['Apostolis', 'Communis']);
  const dv = h => (h.match(/Dóminus vobíscum/g) || []).length;
  eq('Dóminus vobíscum da Coleta: uma vez, com uma ou várias leituras', [[3, 9], [3, 10], [3, 24], [5, 19], [5, 22]].map(x => dv(v(...x).bloco('coleta'))), [1, 1, 1, 1, 1]);
  const ev = v(3, 23).bloco('evangelho');
  eq('Terça-feira Santa: a Paixão sem Dóminus vobíscum, Glória tibi e Laus tibi, e um só Munda cor (472)', [dv(ev), /Glória tibi/.test(ev), /Laus tibi/.test(ev), (ev.match(/Munda cor/g) || []).length], [0, false, false, 1]);
  eq('Segunda-feira Santa: Evangelho com o cerimonial comum', [dv(v(3, 22).bloco('evangelho')), /Laus tibi/.test(v(3, 22).bloco('evangelho'))], [1, true]);
  const asp = d => /Glória Patri/.test(v(3, d).bloco('asperges'));
  eq('Aspérges: Glória Patri em 7/3, omitido na Paixão, 14/3', [asp(7), asp(14)], [true, false]);
  eq('Hanc ígitur próprio: Vigília de Pentecostes sim, véspera não', [v(5, 15), v(5, 14)].map(x => !!x.it({ x: 'hancigitur' })), [true, false]);
  eq('24/5: Missa do 1º domingo depois de Pentecostes, não a da Trindade', /in tua misericórdia sperávi/.test(v(5, 24).html('Introitus')), true);
  eq('Círio pascal: só na Ascensão', [v(5, 6), v(5, 14)].map(x => /Cereus|círio/i.test(x.html('Evangelium'))), [true, false]);
}

/* Missas de junho a agosto (rodada do Juiz) */
{
  const v = (me, d) => m.ver(D(2027, me, d));
  eq('2 e 3/6: Missa do 2º domingo depois de Pentecostes, não a de Corpus Christi (299)', [2, 3].map(d => /factus est Dóminus protéctor meus/i.test(v(6, d).html('Introitus'))), [true, true]);
  eq('São Lourenço: com Glória e sem Credo (476 b)', [v(8, 10).it({ cond: 'gloria', r: 'x' }) !== '', v(8, 10).it({ cond: 'credo', r: 'x' }) !== ''], [true, false]);
  eq('Vigílias de São Lourenço e de São Pedro e São Paulo: prefácio comum; a festa, dos Apóstolos', [v(8, 9).pref, v(6, 28).pref, v(6, 29).pref], ['Communis', 'Communis', 'Apostolis']);
  const ruins = [];
  for (const f of ['T', 'S']) for (const [k, x] of Object.entries(dados[f])) for (const l of Object.values(x.p || {}).flat()) if (/^[tVR]/.test(l) && /\(\(|\(commemorati|Non dicitur|quǽsumus\. Dóm|\p{Ll}\p{Lu}/u.test(l)) ruins.push(k + ': ' + l.slice(0, 60));
  eq('Latim sem marcas internas do DO, variantes impressas nem palavras coladas', ruins, []);
}

/* Missas de setembro a dezembro e latim das leituras do ano (rodada do Juiz) */
{
  const v = (me, d) => m.ver(D(2027, me, d));
  const g = v(10, 3).html('Graduale'), ptT = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '../../data/missal/pt-tempora.json'), 'utf8'));
  eq('20º domingo depois de Pentecostes: o versículo do Gradual em linha própria', [/ V\. Aperis/.test(g), /Aperis tu manum/.test(g), /^Abris a vossa mão/.test(ptT['Pent20-0'].Graduale[1])], [false, true, true]);
  eq('22/9: o pai do menino fala a Jesus por "tu"', /eu te trouxe meu filho/.test(ptT['093-3'].Evangelium[1]), true);
  const maus = /invénia es|exprobréverint|æstimála|defriménta|multas arguméntis|niitti|sin per illos|Inter dígitum|quóies|substántia\?|dimittibus|verus est Angus|capift|pæsídia|cpmpet|tecérunt|damántes|pópulo recreáti|vos fletus|in dic mala|de ducet|fiébant et|Antequant|later ibus|\t_/, achados = [];
  for (const f of ['T', 'S']) for (const [k, x] of Object.entries(dados[f])) for (const [p, ls] of Object.entries({ ...x.p, ...x.pP })) for (const l of ls) if (maus.test(l)) achados.push(k + ' ' + p);
  eq('Latim sem os erros de digitação da tabela correcoes.tsv', achados, []);
}

console.log(falhas ? falhas + ' falha(s)' : 'Tudo certo.');
process.exit(falhas ? 1 : 0);
