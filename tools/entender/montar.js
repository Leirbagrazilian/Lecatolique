/* Gera os textos de "Para entender esta Missa" e "O que dizem os Padres" (missal.js) a partir das fontes desta pasta:
     entender.json  { fonte, url, missas (ou domingos): { "T:Adv1-0": { titulo, texto, … } } }
     homilias.json  { licencaLatim, traducao, homilias: [{ chave, autor, obra, evangelho, licoes: [{ la, pt }] }] }
   Saída: data/entender.json, data/homilias.json e data/homilias-indice.json (chave → autor). Não editar a saída à mão.
   Uso: node tools/entender/montar.js */
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', '..');
const ler = p => JSON.parse(fs.readFileSync(path.join(raiz, p), 'utf8'));
const gravar = (n, o) => fs.writeFileSync(path.join(raiz, 'data', n), JSON.stringify(o) + '\n');
const la = { T: ler('data/missal/la-tempora.json'), S: ler('data/missal/la-sancti.json') };
const erros = [];
const conferir = chave => { const [f, k] = chave.split(':'); if (!(la[f] && la[f][k])) erros.push('Missa que o app não tem: ' + chave); };

const e = ler('tools/entender/entender.json'), missas = {};
for (const [chave, v] of Object.entries(e.missas || e.domingos)) {
  conferir(chave);
  if (!v.titulo || !v.texto) erros.push('sem título ou texto: ' + chave);
  missas[chave] = { titulo: v.titulo, texto: v.texto };
}
const h = ler('tools/entender/homilias.json'), indice = {};
/* decisões do revisor, sobre o que vem nas notas da fonte (as outras notas são só para quem edita) */
const SEM_BLOCO = ['T:Pasc4-0'];                                                  /* a lição não se entende sozinha */
const AUTOR = { 'T:Pent01-0': 'atribuído a São Gregório Nazianzeno' };
const COM_NOTA = ['T:Epi2-0', 'S:06-29'];                                                    /* aviso que vai junto do texto */
const homilias = h.homilias.filter(x => !SEM_BLOCO.includes(x.chave)).map(x => {
  conferir(x.chave);
  const autor = AUTOR[x.chave] || x.autor;
  const nota = COM_NOTA.includes(x.chave) ? x.nota.replace(/ *Convém mostrar este aviso junto do texto\./, '') : '';
  if (indice[x.chave]) erros.push('homilia repetida: ' + x.chave);
  if (!x.autor || !x.obra || !x.evangelho || !(x.licoes || []).length || x.licoes.some(l => !l.la || !l.pt)) erros.push('homilia incompleta: ' + x.chave);
  indice[x.chave] = autor;
  return { chave: x.chave, autor, ...(nota ? { nota } : {}), obra: x.obra, evangelho: x.evangelho, licoes: (x.licoes || []).map(l => ({ la: l.la, pt: l.pt })) };
});
if (erros.length) { console.error(erros.join('\n')); process.exit(1); }
gravar('entender.json', { fonte: e.fonte.split('; onde a entrada')[0], url: e.url, missas });   /* a nota sobre o campo "fonte" é para quem edita, não para a tela */
gravar('homilias.json', { licencaLatim: h.licencaLatim, traducao: h.traducao, homilias });
gravar('homilias-indice.json', indice);
console.log('Missas com resumo:', Object.keys(missas).length, '| homilias:', homilias.length);
