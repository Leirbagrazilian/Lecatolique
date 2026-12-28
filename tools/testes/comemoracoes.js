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
  return { k: sel.f + ':' + sel.k, L: diaLiturgico(dt), cs: comemoracoes(dt, m, c), html: p => proprioHTML(m, c, p), so: p => comemoracoesHTML(m, c, p) };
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
eq('2/1/2027: féria (o domingo é a 3/1)', [t(2027, 1, 2)[0], t(2027, 1, 3)[0]], ['T:Nat02', 'T:Nat2-0']);
eq('9/8/2031: a vigília de São Lourenço se omite (n. 33)', t(2031, 8, 9), ['T:Pent09-6', 'Féria', 4, null, null]);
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
console.log(falhas ? falhas + ' falha(s)' : 'Tudo certo.');
process.exit(falhas ? 1 : 0);
