/* Confere data/vida.json e vida.js: completo, sem campo vazio, refs do Catecismo existentes, sem latim sem conferência,
   no precache, sem gravar nada, texto escapado.
   Uso: node tools/testes/vida.js   (sai com código 1 se algo falhar) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const raiz = path.join(__dirname, '..', '..'), ler = f => fs.readFileSync(path.join(raiz, f), 'utf8');
const d = JSON.parse(ler('data/vida.json')), src = ler('vida.js'), idx = ler('index.html'), sw = ler('service-worker.js');
let falhas = 0;
const ok = (c, m) => { if (!c) { falhas++; console.log('FAIL', m); } };
new vm.Script(src, { filename: 'vida.js' });

/* nenhum campo vazio */
(function andar(x, onde) {
  if (typeof x === 'string') return ok(x.trim(), 'vazio em ' + onde);
  ok(x && typeof x === 'object' && Object.keys(x).length, 'vazio em ' + onde);
  for (const k in x) andar(x[k], onde + '.' + k);
})(d, '');
for (const k of ['antes', 'durante', 'depois', 'escrupulos']) ok(d.confessar[k].titulo && d.confessar[k].texto.length && d.confessar[k].fonte, 'confessar.' + k);
ok(d.confessar.antes.oracao && d.confessar.depois.oracao, 'as duas orações');
ok(d.confessar.perguntas.itens.length === 8 && d.confessar.perguntas.itens.every(q => q.p && q.r && q.fonte), '8 perguntas');
ok(d.defeito.vicios.length === 7 && d.defeito.vicios.every(v => ['vicio', 'virtude', 'sinais', 'ato', 'jaculatoria'].every(c => v[c])), '7 vícios completos');
for (const k of ['chamar', 'preparar', 'visitar', 'pelo_doente', 'curta', 'do_doente', 'jaculatorias', 'agonia', 'expirou', 'agonizantes'])
  ok(d.doentes[k] && d.doentes[k].titulo && d.doentes[k].texto.length && d.doentes[k].fonte, 'doentes.' + k);
for (const k of ['pelo_doente', 'jaculatorias', 'agonia', 'expirou']) ok(d.doentes[k].fonte.startsWith('Tradução de apoio, do Ritual Romano, edição de 1903'), 'rótulo do Ritual: ' + k);
ok(!/"la"|Proficiscere|Domine|Subvenite/.test(JSON.stringify(d.doentes)), 'latim do Ritual (OCR) ainda não entra');
ok(d.morte.passos.length === 5 && d.morte.oracao.texto, 'boa morte');
ok(d.dia.partes.length === 6 && d.dia.regra.texto.length, 'dia cristão');

/* refs do Catecismo */
const nums = new Set(JSON.parse(ler('data/catecismo.json')).map(e => e.n));
const refs = [...(JSON.stringify(d) + idx.slice(idx.indexOf('const exCriterioHTML'), idx.indexOf('const EX_RODAPE'))).matchAll(/(?:Catecismo de São Pio X, n\.) (\d+(?:(?:, | a )\d+)*)/g)];
ok(refs.length > 15, 'refs achadas: ' + refs.length);
for (const r of refs) for (const n of r[1].match(/\d+/g)) ok(nums.has(+n), 'Catecismo sem o n. ' + n);

ok(sw.includes("'./vida.js'") && sw.includes("'./data/vida.json'"), 'precache');
ok(idx.includes('<script src="vida.js"></script>'), 'script no index');
ok(!/store\.|localStorage|sessionStorage|indexedDB/.test(src), 'vida.js não grava nem lê dados da pessoa');
const usados = [...idx.matchAll(/Vida\.det\('(\w+)'/g)].map(m => m[1]).concat(['antes', 'durante', 'depois', 'perguntas', 'escrupulos']);
for (const s of usados) ok(new RegExp('^    ' + s + ':', 'm').test(src), 'seção sem desenho: ' + s);

/* desenha todas as seções, com marcação injetada: nada pode passar sem escape */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sujo = JSON.parse(JSON.stringify(d), (k, v) => typeof v === 'string' ? v + '<img x>' : v);
const alvos = usados.map(s => ({ dataset: { vida: s }, innerHTML: '' }));
const ctx = { window: {}, esc, rubricas: esc, detHTML: (i, t, c) => `<details><summary>${esc(t)}</summary>${c}</details>`, fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve(sujo) }) };
vm.createContext(ctx); vm.runInContext(src, ctx);
ctx.window.Vida.preencher({ querySelectorAll: () => alvos });
setTimeout(() => {
  for (const a of alvos) ok(a.innerHTML.length > 100 && !/<img|undefined|\[object/.test(a.innerHTML), 'desenho de ' + a.dataset.vida);
  console.log(falhas ? falhas + ' falha(s)' : 'vida ok (' + alvos.length + ' seções, ' + refs.length + ' refs)');
  process.exit(falhas ? 1 : 0);
}, 20);
