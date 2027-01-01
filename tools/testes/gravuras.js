/* Confere data/gravuras.json com os arquivos de img/ (lista, tamanho e conteúdo) e que o precache leva os creditos.json.
   Uso: node tools/testes/gravuras.js */
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', '..');
const { texto, lista } = require('../gravuras/montar.js');
const erros = [];
if (fs.readFileSync(path.join(raiz, 'data/gravuras.json'), 'utf8') !== texto()) erros.push('data/gravuras.json desatualizado: rode node tools/gravuras/montar.js e aumente VERSAO');
const sw = fs.readFileSync(path.join(raiz, 'service-worker.js'), 'utf8');
for (const a of ['./data/gravuras.json', './gravuras.js', './img/misterios/creditos.json', './img/tempos/creditos.json', './img/santos/creditos.json', './img/viasacra/creditos.json', './img/mestres/creditos.json']) if (!sw.includes(`'${a}'`)) erros.push('fora do precache: ' + a);
const nomes = f => new RegExp(`const CACHE_GRAVURAS = '([^']+)'`).exec(fs.readFileSync(path.join(raiz, f), 'utf8'));
const n1 = nomes('service-worker.js'), n2 = nomes('gravuras.js');
if (!n1 || !n2 || n1[1] !== n2[1]) erros.push('CACHE_GRAVURAS difere entre service-worker.js e gravuras.js');
if (erros.length) { console.error('gravuras: ' + erros.join('\n  ')); process.exit(1); }
console.log('gravuras ok: ' + lista().length + ' arquivos conferem');
