/* Confere a busca (busca.js): fora do carregamento inicial, no precache, discreta (nada de Caderno, Consciência, rol
   ou penitência), sem gravar nada, texto escapado, e os destinos que ela usa existem no app.
   Uso: node tools/testes/busca.js   (sai com código 1 se algo falhar) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const raiz = path.join(__dirname, '..', '..'), ler = f => fs.readFileSync(path.join(raiz, f), 'utf8');
const src = ler('busca.js'), idx = ler('index.html'), sw = ler('service-worker.js');
let falhas = 0;
const ok = (c, m) => { if (!c) { falhas++; console.log('FAIL', m); } };
new vm.Script(src, { filename: 'busca.js' });
ok(!/<script[^>]+src="busca\.js"|href="busca\.css"/.test(idx), 'busca.js/css não podem carregar com o app');
ok(sw.includes("'./busca.js'") && sw.includes("'./busca.css'"), 'busca.js e busca.css no precache');
ok(/busca: renderBusca/.test(idx) && idx.includes('id="v-busca"') && /mais-lista">\s*<ul>\s*<li class="busca-linha"><a href="#busca"/.test(idx), 'rota e primeiro item da folha Mais');
const codigo = src.replace(/\/\*[\s\S]*?\*\//g, '');
ok(!/store\.|localStorage|sessionStorage|indexedDB/.test(codigo), 'a busca não lê nem grava dados da pessoa');
for (const p of ['PENITENCIAS', 'EX_GERAL', 'EX_NAMORO', 'EX_CASADO', 'PUREZA_', 'NOVENA_JOSE', 'CONF_PASSOS', 'rolLer', 'notas(', 'penitConf'])
  ok(!codigo.includes(p), 'conteúdo que não pode entrar: ' + p);
/* ORACOES, MISTERIOS e NOVENAS citados pela busca existem */
const lista = /\['sinal', 'adoracao'([\s\S]*?)\.forEach\(id => onde\[id\]/.exec(src);
ok(lista, 'lista de orações das telas');
const ids = [...idx.slice(idx.indexOf('const ORACOES = {'), idx.indexOf('const TEMAS = {')).matchAll(/^  ([a-z]+): \{ t:/gm)].map(m => m[1]);
for (const m of (lista ? lista[0] + " 'pai', 'ave', 'credo', 'fe', 'esperanca', 'caridade', 'gloria', 'fatima'" : '').matchAll(/'([a-z]+)'/g)) ok(ids.includes(m[1]), 'oração sem texto: ' + m[1]);
for (const det of ['ros-ora', 'ros-med']) ok(idx.includes("detHTML('" + det + "'"), 'bloco ' + det);
ok(idx.includes('id="myst-${i}"') && ler('missal.js').includes('id="mPrep"') && ler('formacao.js').includes('id="catLista"'), 'alvos dos resultados');
/* normalização e marca: extrai as funções puras e testa */
const ini = src.indexOf('  const simples ='), fim = src.indexOf('  /* ---------- índice');
const ctx = { esc: s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])) };
vm.createContext(ctx);
vm.runInContext(src.slice(ini, fim) + ';this.f = { norm, palavras, marcar, trecho };', ctx);
const f = ctx.f, eq = (a, b, m) => ok(a === b, m + ': ' + JSON.stringify(a));
eq(f.palavras('  ORAÇÃO de São José ').join(','), 'oracao,de,sao,jose', 'sem acento nem maiúsculas');
eq(f.palavras('Ave-Maria, cæli').join(','), 'ave,maria,caeli', 'hífen e æ');
eq(f.marcar('A Assunção', ['assuncao']), 'A <mark>Assunção</mark>', 'marca com acento');
eq(f.marcar('Regina cæli', ['caeli']), 'Regina <mark>cæli</mark>', 'marca ligadura');
eq(f.marcar('a chave', ['ave']), 'a chave', 'só início de palavra');
eq(f.marcar('São José'.normalize('NFD'), ['sao', 'jose']).replace(/[\u0300-\u036f]/g, ''), '<mark>Sao</mark> <mark>Jose</mark>', 'texto decomposto');
eq(f.marcar('<img onerror=x> & "a"', ['img']), '&lt;<mark>img</mark> onerror=x&gt; &amp; &quot;a&quot;', 'escapa');
ok(!/<(?!\/?mark>)/.test(f.trecho('x '.repeat(80) + '<script>alert(1)</script> fim', ['alert'])), 'trecho escapado');
ok(src.includes("'#v-formacao #mst-'") && ler('formacao.js').includes('id="mst-${esc(id)}"'), 'as fichas dos Mestres entram na busca e o destino existe');
console.log(falhas ? falhas + ' falha(s)' : 'busca ok');
process.exit(falhas ? 1 : 0);
