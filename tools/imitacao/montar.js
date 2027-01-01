/* Monta data/imitacao/1.json a 4.json e indice.json a partir de tools/imitacao/cap/<livro>-<cap>.json.
   Uso: node tools/imitacao/montar.js [pasta]   (com pasta, copia antes os capítulos dela para tools/imitacao/cap/)
   Fonte: tradução portuguesa de A imitação de Cristo publicada em Paris (Belin-Leprieur e Morizot, 1848), em domínio
   público, com a grafia atualizada. Os arquivos de data/imitacao/ são gerados: não editar à mão.
   Capítulo que ainda falta não impede a montagem; o que falta é listado no fim. */
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', '..'), cap = path.join(__dirname, 'cap'), saida = path.join(raiz, 'data', 'imitacao');
const CAPS = [25, 12, 59, 18];
/* títulos dos livros como estão no índice da mesma edição, em grafia atual */
const LIVROS = ['Avisos bem importantes à alma que entra na vida espiritual', 'Avisos para o trato interior',
  'Diálogo entre Jesus Cristo e o seu servo, no qual se representa o que se passa na vida interior',
  'Do augustíssimo sacramento do altar, e do modo com que a alma deve preparar-se para o receber'];
const NOME = /^([1-4])-(\d\d)\.json$/;
fs.mkdirSync(cap, { recursive: true }); fs.mkdirSync(saida, { recursive: true });
const origem = process.argv[2];
if (origem) for (const f of fs.readdirSync(origem).filter(f => NOME.test(f))) {
  try { JSON.parse(fs.readFileSync(path.join(origem, f), 'utf8')); } catch (e) { console.log('ainda ilegível, fica de fora: ' + f); continue; }
  fs.copyFileSync(path.join(origem, f), path.join(cap, f));
}
const erros = [], faltam = [], indice = [];
const limpo = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
CAPS.forEach((total, i) => {
  const l = i + 1, caps = {}, titulos = [];
  for (let c = 1; c <= total; c++) {
    const nome = l + '-' + String(c).padStart(2, '0') + '.json', arq = path.join(cap, nome);
    if (!fs.existsSync(arq)) { faltam.push(l + ',' + c); titulos.push(''); continue; }
    const d = JSON.parse(fs.readFileSync(arq, 'utf8'));
    const t = limpo(d.t).replace(/\.$/, '');
    const ps = (Array.isArray(d.ps) ? d.ps : []).map(p => ({ v: p.v === 'cristo' || p.v === 'alma' ? p.v : '', p: limpo(p.p) })).filter(p => p.p);
    if (d.l !== l || d.c !== c || !t || !ps.length) erros.push(nome + ': livro, capítulo, título ou texto não conferem');
    caps[c] = { t, ps }; titulos.push(t);
  }
  fs.writeFileSync(path.join(saida, l + '.json'), JSON.stringify({ l, caps }) + '\n');
  indice.push({ l, t: LIVROS[i], caps: titulos });
});
fs.writeFileSync(path.join(saida, 'indice.json'), JSON.stringify({ fonte: 'Tradução portuguesa publicada em Paris em 1848, com a grafia atualizada e os erros de impressão corrigidos pelo latim', livros: indice }) + '\n');
const tem = CAPS.reduce((a, b) => a + b, 0) - faltam.length;
console.log('imitacao: ' + tem + ' capítulos montados' + (faltam.length ? ', faltam ' + faltam.length + ': ' + faltam.join(' ') : ', nenhum falta'));
if (erros.length) { console.error(erros.join('\n')); process.exit(1); }
