/* Gera data/gravuras.json: a lista das gravuras do app (as dos creditos.json), com tamanho e impressão do conteúdo.
   O service worker usa a impressão para saber que uma imagem mudou ou saiu; Preferências usa os tamanhos.
   Uso: node tools/gravuras/montar.js (rode sempre que mexer em img/, e aumente VERSAO). */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const raiz = path.join(__dirname, '..', '..');
function lista() {
  const arqs = [];
  for (const pasta of ['img/misterios', 'img/tempos', 'img/santos', 'img/viasacra', 'img/ladainha', 'img/mestres'])
    for (const c of JSON.parse(fs.readFileSync(path.join(raiz, pasta, 'creditos.json'), 'utf8'))) arqs.push(`${pasta}/${String(c.id || c.arquivo).replace(/\.jpe?g$/i, '')}.jpg`);
  if (fs.existsSync(path.join(raiz, 'img/imaculada.jpg'))) arqs.push('img/imaculada.jpg');
  return arqs.map(c => {
    const d = fs.readFileSync(path.join(raiz, c));
    return { c, b: d.length, h: crypto.createHash('sha256').update(d).digest('hex').slice(0, 16) };
  });
}
const texto = () => JSON.stringify({ v: 1, gravuras: lista() }, null, 1) + '\n';
module.exports = { texto, lista };
if (require.main === module) {
  fs.writeFileSync(path.join(raiz, 'data/gravuras.json'), texto());
  const l = lista(); console.log(`data/gravuras.json: ${l.length} gravuras, ${(l.reduce((s, g) => s + g.b, 0) / 1e6).toFixed(1)} MB`);
}
