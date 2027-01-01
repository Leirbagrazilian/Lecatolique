/* Confere o precache do service worker: todo caminho de APP existe, sem duplicatas, e VERSAO == APP_VERSAO do index.html.
   Uso: node tools/testes/precache.js (falha com código 1 se algo estiver errado). */
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', '..');
const sw = fs.readFileSync(path.join(raiz, 'service-worker.js'), 'utf8');
const idx = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const erros = [];
const bloco = /const APP = \[([\s\S]*?)\];/.exec(sw);
if (!bloco) { console.error('APP não encontrado em service-worker.js'); process.exit(1); }
const caminhos = [...bloco[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
const vistos = new Set();
for (const c of caminhos) {
  if (vistos.has(c)) erros.push('duplicado: ' + c);
  vistos.add(c);
  const arq = path.join(raiz, c === './' ? 'index.html' : c);
  if (!fs.existsSync(arq) || !fs.statSync(arq).isFile()) erros.push('não existe: ' + c);
}
/* o service worker não guarda nada em tempo de execução (fora as gravuras): todo arquivo do app tem de estar no APP */
for (const [dir, re] of [['', /\.(js|css)$/], ['data', /\.json$/], ['data/missal', /\.json$/], ['data/imitacao', /\.json$/], ['data/martirologio', /\.json$/]])
  for (const f of fs.readdirSync(path.join(raiz, dir)).filter(f => re.test(f))) { const c = './' + (dir ? dir + '/' : '') + f; if (f !== 'service-worker.js' && !vistos.has(c)) erros.push('fora do precache: ' + c); }
const v1 = /const VERSAO = '([^']+)'/.exec(sw), v2 = /const APP_VERSAO = '([^']+)'/.exec(idx);
if (!v1 || !v2 || v1[1] !== v2[1]) erros.push('VERSAO (service-worker.js) e APP_VERSAO (index.html) diferem: ' + (v1 && v1[1]) + ' × ' + (v2 && v2[1]));
for (const f of fs.readdirSync(path.join(raiz, 'fonts')).filter(f => f.endsWith('.woff2'))) if (!vistos.has('./fonts/' + f)) erros.push('fonte fora do precache: ' + f);
if (erros.length) { console.error('precache: ' + erros.length + ' problema(s)\n  ' + erros.join('\n  ')); process.exit(1); }
console.log('precache ok: ' + caminhos.length + ' caminhos, VERSAO ' + v1[1]);
