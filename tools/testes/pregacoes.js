/* Testa data/pregacoes.json, a sugestão do dia e o arquivo de lembretes (.ics).
   Uso: node tools/testes/pregacoes.js   (sai com código 1 se algo falhar) */
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', '..'), ler = f => fs.readFileSync(path.join(raiz, f), 'utf8');
const html = ler('index.html');
let js = 'const localStorage = { getItem() { return null }, setItem() {} };\n' + html.slice(html.indexOf('/* === 1. DADOS'), html.indexOf('/* === 7. TELAS'));
js += '\nconst catNorm = s => String(s || "").normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").toLowerCase();\n' + ler('pregacoes.js');
if (!/const diaDoAno/.test(js)) js += '\n' + html.match(/const diaDoAno = .*/)[0];
if (!/const dataCurta/.test(js)) js += '\n' + html.match(/const dataCurta = .*/)[0];
if (!/const MESES\b/.test(js)) js += '\n' + html.match(/const MESES = .*/)[0];
js += '\nPREG = dados; return { D, add, iso, diaLiturgico, jejumTradicional, PREG, PREG_TRILHAS, PREG_TEMAS, pregDoDia, pregFiltrar, lembretesICS, LEMB_OPCOES };';
const dados = JSON.parse(ler('data/pregacoes.json'));
const m = new Function('dados', js)(dados);
const { D, add, iso } = m;
let falhas = 0;
const ok = (nome, c, det) => { if (!c) falhas++; console.log(c ? 'ok  ' : 'FAIL', nome, c ? '' : (det || '')); };

/* Dados */
const ids = dados.map(e => e.id), temas = new Set(m.PREG_TEMAS.map(x => x[0]));
ok('ids únicos', new Set(ids).size === ids.length);
ok('links únicos e das duas páginas conhecidas', new Set(dados.map(e => e.u)).size === dados.length && dados.every(e => e.u.startsWith(e.o === 'fsspx' ? 'https://fsspx.com.br/pt/' : 'https://fssp.com/')));
ok('campos completos', dados.every(e => e.t && e.a && e.d && e.q && e.r.length > 300 && e.r.length < 1100 && e.l && e.l.length <= 160), dados.filter(e => !(e.r.length > 300 && e.r.length < 1100 && e.l.length <= 160)).map(e => e.id + ':' + e.r.length).join());
ok('temas conhecidos', dados.every(e => e.te.length && e.te.every(t => temas.has(t))));
ok('chaves bem formadas', dados.every(e => e.k.every(k => /^(\d\d-\d\d|P-?\d+|T:.+|M\d\d|S:(advento|natal|epifania|septuagesima|quaresma|paixao|semanasanta|pascoa|pentecostes|posPentecostes))$/.test(k))));
ok('sem HTML', dados.every(e => !/[<>]/.test(JSON.stringify(e))));
ok('trilhas só com textos que existem', m.PREG_TRILHAS.every(t => t[2].every(id => ids.includes(id))), m.PREG_TRILHAS.flatMap(t => t[2].filter(id => !ids.includes(id))).join());
ok('todo tema tem texto', m.PREG_TEMAS.every(([t]) => m.pregFiltrar('te:' + t, '').length > 2));
ok('busca sem acento', m.pregFiltrar('', 'quaresma leao').some(e => e.id === 'quaresma-sao-leao'));

/* Sugestão do dia */
const vistos = new Set(); let vazios = [];
for (let d = D(2026, 1, 1); d < D(2029, 1, 1); d = add(d, 1)) { const r = m.pregDoDia(d); if (!r.length) vazios.push(iso(d)); else vistos.add(r[0].e.id); }
ok('todo dia de 2026 a 2028 tem sugestão', !vazios.length, vazios.slice(0, 5).join());
const nunca = ids.filter(i => !vistos.has(i)); ok('todos os textos aparecem em algum dia', !nunca.length, nunca.join());
const p1 = (y, a, b) => m.pregDoDia(D(y, a, b))[0].e.id;
for (const [d, id] of [[[2026, 12, 22], 'antifonas-o'], [[2027, 1, 24], 'vinha'], [[2027, 2, 10], 'quarenta-dias'], [[2027, 3, 14], 'domingo-da-paixao'], [[2027, 3, 28], 'pascoa'], [[2027, 4, 5], 'anunciacao'], [[2027, 5, 16], 'pentecostes'], [[2026, 8, 16], 'administrador']]) {
  if (id === 'administrador') continue;
  ok('sugestão de ' + iso(D(...d)), p1(...d) === id || m.pregDoDia(D(...d)).filter(x => x.p >= 95).some(x => x.e.id === id), p1(...d));
}
/* Domingos depois de Pentecostes: o Evangelho do dia combina com a parábola */
for (const [n, id] of [[8, 'administrador'], [10, 'fariseu-publicano'], [15, 'viuva-de-naim'], [16, 'hidropico'], [17, 'preceito-da-caridade'], [19, 'grande-banquete'], [20, 'regulo-doencas']]) {
  const d = add(D(2027, 5, 16), 7 * n), t = m.diaLiturgico(d);
  ok(`${n}º domingo depois de Pentecostes (${iso(d)})`, m.pregDoDia(d).some(x => x.p === 95 && x.e.id === id) && (t.titulo.includes(n + 'º') || String(t.secundario).includes(n + 'º')), t.titulo + ' / ' + p1(d.getFullYear(), d.getMonth() + 1, d.getDate()));
}

/* Lembretes */
const hoje = D(2026, 12, 22), ics = m.lembretesICS(m.LEMB_OPCOES.map(o => o[0]), hoje), linhas = ics.split('\r\n');
ok('ics: CRLF em toda linha', !/[^\r]\n/.test(ics) && ics.endsWith('END:VCALENDAR\r\n'));
ok('ics: linhas de até 75 octetos', linhas.every(l => Buffer.byteLength(l) <= 75));
const conta = t => linhas.filter(l => l === t).length;
ok('ics: blocos fechados', conta('BEGIN:VEVENT') === conta('END:VEVENT') && conta('BEGIN:VALARM') === conta('END:VALARM') && conta('BEGIN:VEVENT') === conta('BEGIN:VALARM'));
const uid = linhas.filter(l => l.startsWith('UID:')); ok('ics: UID únicos', new Set(uid).size === uid.length);
let jj = 0; for (let i = 1; i <= 365; i++) if (m.jejumTradicional(add(hoje, i)).jejum) jj++;
ok('ics: um evento por dia de jejum', uid.filter(u => u.startsWith('UID:jejum-')).length === jj, jj);
ok('ics: 12 primeiras sextas e 12 primeiros sábados', uid.filter(u => u.startsWith('UID:primeira-')).length === 12 && uid.filter(u => u.startsWith('UID:primeiro-')).length === 12);
ok('ics: Septuagésima avisa 7 dias antes', /UID:tempo-20270124@sub-tuum[\s\S]*?TRIGGER:-PT9600M/.test(ics));
ok('ics: Angelus só quando pedido', !m.lembretesICS(['jejum'], hoje).includes('Angelus'));

console.log(falhas ? falhas + ' falha(s)' : 'pregacoes ok: ' + dados.length + ' textos');
process.exit(falhas ? 1 : 0);
