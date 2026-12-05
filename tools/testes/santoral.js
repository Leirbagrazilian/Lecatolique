/* Compara o SANTORAL do app (index.html) com data/missal/kalendarium.json + la-sancti.json (1962).
   Uso: node tools/testes/santoral.js   (sai com código 1 se houver divergência)
   Regras: toda data do SANTORAL deve existir no kalendarium com a mesma classe;
   toda data do kalendarium de 1ª a 3ª classe deve existir no SANTORAL. A 4ª classe é opcional. */
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const m = html.match(/const SANTORAL_TXT = `([\s\S]*?)`;/);
if (!m) { console.error('SANTORAL_TXT não encontrado em index.html'); process.exit(2); }
const SANTORAL = {};
m[1].trim().split('\n').forEach(l => { const [k, nome, cl, cor, L] = l.split('|'); SANTORAL[k] = { nome, classe: +cl, cor, senhor: L === 'L' }; });
const kal = JSON.parse(fs.readFileSync(path.join(raiz, 'data/missal/kalendarium.json'), 'utf8'));
const sancti = JSON.parse(fs.readFileSync(path.join(raiz, 'data/missal/la-sancti.json'), 'utf8'));

/* Exceções deliberadas (data -> motivo) */
const PERMITIDAS = {
  '10-12': 'Nossa Senhora Aparecida (1ª classe, próprio do Brasil): não consta do Missal de 1962 nos dados; o app avisa na aba Missa.'
};

const erros = [];
const classeDe = d => { const k = kal[d]; const e = k && (sancti[k.a] || sancti[k.a + 'm3']); return e ? e.c : null; };   /* 12-25: Missa do dia = m3 */
for (const d of Object.keys(SANTORAL).sort()) {
  if (PERMITIDAS[d] && !kal[d]) continue;
  const c = classeDe(d);
  if (!kal[d] || c == null) erros.push(`${d} ${SANTORAL[d].nome}: no app, mas ausente nos dados`);
  else if (c !== SANTORAL[d].classe) erros.push(`${d} ${SANTORAL[d].nome}: classe ${SANTORAL[d].classe} no app, ${c} nos dados (${kal[d].n})`);
}
for (const d of Object.keys(kal).sort()) {
  if (d.endsWith('-00')) continue;   /* 01-00: Santíssimo Nome (data móvel) */
  const c = classeDe(d);
  if (c != null && c <= 3 && !SANTORAL[d] && !PERMITIDAS[d]) erros.push(`${d} ${kal[d].n}: classe ${c} nos dados, ausente no app`);
}
if (erros.length) { console.log(erros.length + ' divergência(s):\n' + erros.join('\n')); process.exit(1); }
console.log('Santoral confere com o kalendarium (' + Object.keys(SANTORAL).length + ' datas).');
