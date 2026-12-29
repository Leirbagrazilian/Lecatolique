/* Visita ao Santíssimo (31 dias), Martirológio (366 dias, bissexto, festas móveis), De profundis, atos da Comunhão e as ligações.
   Uso: node tools/testes/devocoes.js   (sai com código 1 se algo falhar) */
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', '..');
const ler = f => fs.readFileSync(path.join(raiz, f), 'utf8'), json = f => JSON.parse(ler(f));
const html = ler('index.html');
const js = 'const localStorage = { getItem() { return null }, setItem() {} };\n' + html.slice(html.indexOf('/* === 1. DADOS'), html.indexOf('/* === 7. TELAS')) + '\n'
  + 'const detHTML = id => `<details data-det="${id}">`;\n' + ler('martirologio.js') + ler('devocionario.js') + `
return { D, add, datas, same, Martirologio, Devocionario, PENITENCIAS };`;
const m = new Function(js)();
let falhas = 0;
const ok = (nome, c) => { if (!c) falhas++; console.log((c ? 'ok   ' : 'FAIL ') + nome); };
const cheio = a => Array.isArray(a) && a.length > 0 && a.every(t => typeof t === 'string' && t.trim().length > 1 && !/[<>_\[\]]/.test(t));

const v = json('data/visitas.json');
ok('31 visitas, na ordem', v.dias.length === 31 && v.dias.every((d, i) => d.n === i + 1));
ok('cada dia tem a visita ao Santíssimo e a Nossa Senhora', v.dias.every(d => cheio(d.santissimo) && cheio(d.maria)));
ok('ato inicial, súplica, fonte e link', cheio(v.ato) && cheio(v.suplica) && /1858/.test(v.fonte) && v.url.startsWith('https://archive.org/'));

const meses = Array.from({ length: 12 }, (_, i) => json('data/martirologio/' + String(i + 1).padStart(2, '0') + '.json'));
const chaves = [];
for (let dt = m.D(2028, 1, 1); dt.getFullYear() === 2028; dt = m.add(dt, 1)) chaves.push([dt, m.Martirologio.chaveDe(dt)]);
ok('366 dias de 2028: só o 24/2 fica sem bloco', chaves.length === 366 && chaves.filter(x => !x[1]).map(x => x[0].getMonth() + '-' + x[0].getDate()).join() === '1-24');
ok('365 chaves distintas, cada uma com elogios no mês certo', new Set(chaves.map(x => x[1]).filter(Boolean)).size === 365 &&
  chaves.every(([, c]) => !c || cheio(meses[+c.slice(0, 2) - 1][c])));
const ch = (y, mes, d) => m.Martirologio.chaveDe(m.D(y, mes, d));
ok('bissexto: 23/2 fica, 25 a 29 recuam um dia', [23, 25, 26, 27, 28, 29].map(d => ch(2028, 2, d)).join() === '02-23,02-24,02-25,02-26,02-27,02-28');
ok('ano comum: fevereiro sem deslocamento', ch(2027, 2, 24) === '02-24' && ch(2027, 2, 28) === '02-28' && ch(2027, 3, 1) === '03-01');
ok('bloco some no 24/2 bissexto e existe nos outros dias', m.Martirologio.html(m.D(2028, 2, 24), 'x', 't') === '' && /<details/.test(m.Martirologio.html(m.D(2028, 2, 25), 'x', 't')));
const mov = json('data/martirologio/movel.json'), k = m.datas(2027);
ok('cada festa móvel tem data e texto', Object.values(mov).every(x => cheio(x.textos) && (Number.isInteger(x.p) || k[x.k] instanceof Date)));
ok('licença e aviso do Divinum Officium junto do dado', ler('data/martirologio/LICENCA-DivinumOfficium.txt') === ler('data/missal/LICENCA-DivinumOfficium.txt'));

const dp = json('data/deprofundis.json');
ok('De profundis: 8 versículos e o Requiem, latim e português', dp.rows.length === 12 && dp.rows.every(r => r[1] && r[2]) && /De profúndis/.test(dp.rows[0][1]));
const c = json('data/comunhao.json');
const nomes = l => c[l].map(b => b.t).join(' | ');
ok('atos antes: seis e a oração', nomes('antes') === 'Ato de fé | Ato de confiança | Ato de amor | Ato de humildade | Ato de contrição | Ato de desejo | Oração para antes da Comunhão');
ok('atos depois: oração, ação de graças e cinco atos', nomes('depois') === 'Oração para depois da Comunhão | Ação de graças | Ato de fé | Ato de humildade | Ato de agradecimento | Ato de oferecimento | Ato de petição');
ok('todos os blocos com texto, fonte', ['antes', 'depois'].every(l => c[l].every(b => cheio(b.ps))) && /1858/.test(c.fonte));

const D = m.Devocionario, mes = n => D.mesLinks(m.D(2027, n, 10));
ok('maio e outubro: visita a Nossa Senhora; novembro: De profundis; o resto nada', [5, 10].every(n => mes(n).includes('#devocoes/visita/maria')) && mes(11).includes('#oracoes/deprofundis') && [1, 2, 3, 4, 6, 7, 8, 9, 12].every(n => mes(n) === ''));
ok('só a penitência da visita ganha a ligação', m.PENITENCIAS.filter(p => D.penitencia(p)).length === 1);
ok('a Nossa Senhora não se diz "adoro-vos"', !/adoro-vos/i.test(JSON.stringify([v.suplica, v.dias.map(d => d.maria)])));
ok('fora os dois elogios contra os judeus (24/3 e 9/11)', !/Simeão, menino/.test(ler('data/martirologio/03.json')) && !/crucificada pelos Judeus/.test(ler('data/martirologio/11.json')));
if (falhas) { console.error(falhas + ' falha(s)'); process.exit(1); }
console.log('devocoes ok');
