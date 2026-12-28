/* Orações: textos que precisam ser iguais em dois lugares, e o que a tela espera de data/oracoes.json. */
const fs = require('fs'), path = require('path'), raiz = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8'), d = JSON.parse(fs.readFileSync(path.join(raiz, 'data/oracoes.json'), 'utf8'));
const cat = JSON.parse(fs.readFileSync(path.join(raiz, 'data/catecismo.json'), 'utf8')), lista = cat.perguntas || cat.itens || cat;
const ini = html.indexOf('const ORACOES = {'), O = new Function(html.slice(ini, html.indexOf('\n};', ini) + 3) + 'return ORACOES;')();
const erros = [], ok = (c, m) => { if (!c) erros.push(m); };
const nota = n => lista.find(x => x.n === n).resposta;
ok(nota(974).includes(O.adoracao.pt.replace(/\.$/, '')), 'ato de adoração difere do n. 974');
ok(nota(985).includes(O.adormecer.pt.replace(/\.$/, '')), 'oração antes de adormecer difere do n. 985');
for (const k of ['fe', 'esperanca', 'caridade']) ok(d.preparacao.some(r => r[2] === O[k].pt), k + ' difere de data/oracoes.json');
ok(d.marianas.map(m => m.id).join() === 'avemaris,magnificat', 'orações marianas');
ok(d.marianas[0].rows.length === 7 && d.marianas[1].rows.length === 11, 'número de versos');
ok(d.montfort.rows.length > 10 && d.montfort.rows.every(r => r[2]), 'ato de consagração');
for (const q of ['Calei de propósito, na confissão', 'cumprir a penitência dada', 'Procurei um aborto']) ok(html.includes(q), 'exame sem: ' + q);
if (erros.length) { console.error('FALHOU\n' + erros.join('\n')); process.exit(1); }
console.log('Orações: Catecismo n. 974 e 985, atos, marianas, consagração e exame conferidos.');
