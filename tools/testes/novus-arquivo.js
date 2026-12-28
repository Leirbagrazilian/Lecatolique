/* Validador do arquivo de textos da Missa nova e partes comuns. node tools/testes/novus-arquivo.js */
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', '..');
const n = require(path.join(raiz, 'novus.js'));
let falhas = 0, total = 0;
const ok = (cond, msg) => { total++; if (!cond) { falhas++; console.log('FALHOU:', msg); } };
const base = extra => ({ formato: 'stp-missa-nova', versao: 1, dias: { '2027-01-03': { coleta: { pt: 'x' } } }, ...extra });
const v = x => n.novusValidarArquivo(typeof x === 'string' ? x : JSON.stringify(x));

const modelo = fs.readFileSync(path.join(raiz, 'tools/novus/modelo-missa-nova.json'), 'utf8');
ok(v(modelo).ok, 'o modelo deve ser aceito: ' + v(modelo).erro);
ok(v('\uFEFF' + JSON.stringify(base())).ok, 'BOM aceito');
ok(v(base({ dias: undefined, fixos: { prefacio: { la: 'a\r\nb' } } })).dados.fixos.prefacio.la === 'a\nb', 'só fixos; CRLF normalizado');
ok(v(v(modelo).dados).ok, 'o que é guardado passa de novo pelo validador');
const recusas = {
  vazio: '', lixo: '{', lista: [], nulo: 'null', semFormato: { versao: 1 }, versao: base({ versao: 2 }),
  campoExtra: base({ script: 'x' }), semTexto: base({ dias: {} }),
  protoRaiz: '{"formato":"stp-missa-nova","versao":1,"__proto__":{"a":1},"dias":{}}',
  protoDias: '{"formato":"stp-missa-nova","versao":1,"dias":{"__proto__":{"coleta":{"pt":"x"}}}}',
  protoParte: '{"formato":"stp-missa-nova","versao":1,"dias":{"2027-01-03":{"__proto__":{"pt":"x"}}}}',
  construtor: base({ dias: { '2027-01-03': { constructor: { pt: 'x' } } } }),
  dataRuim: base({ dias: { '2027-02-30': { coleta: { pt: 'x' } } } }),
  dataTexto: base({ dias: { amanha: { coleta: { pt: 'x' } } } }),
  parteTexto: base({ dias: { '2027-01-03': { coleta: 'x' } } }),
  parteVazia: base({ dias: { '2027-01-03': { coleta: {} } } }),
  outraLingua: base({ dias: { '2027-01-03': { coleta: { en: 'x' } } } }),
  numero: base({ dias: { '2027-01-03': { coleta: { pt: 1 } } } }),
  html: base({ dias: { '2027-01-03': { coleta: { pt: '<img src=x onerror=alert(1)>' } } } }),
  htmlTitulo: base({ titulo: '<script>1</script>' }),
  controle: base({ titulo: 'a\u0000b' }),
  longo: base({ dias: { '2027-01-03': { coleta: { pt: 'a'.repeat(n.NOVUS_MAX_TEXTO + 1) } } } }),
  muitosDias: base({ dias: Object.fromEntries(Array.from({ length: n.NOVUS_MAX_DIAS + 1 }, (_, i) => [new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10), { coleta: { pt: 'x' } }])) }),
  grande: ' '.repeat(10) + 'a'.repeat(n.NOVUS_MAX)
};
for (const [nome, x] of Object.entries(recusas)) { const r = v(x); ok(!r.ok && typeof r.erro === 'string' && r.erro, 'deveria recusar: ' + nome); }
ok(({}).pt === undefined && ({}).a === undefined, 'protótipo intacto');

/* cada linha comum existe no Ordinário, com latim e português */
const ordo = JSON.parse(fs.readFileSync(path.join(raiz, 'data/missal/ordinario.json'), 'utf8'));
for (const [nome, refs] of Object.entries(n.NOVUS_PARTES)) {
  const l = n.novusLinhas(ordo, nome);
  ok(l.length === refs.length && l.every(x => x.la && x.pt), 'parte incompleta: ' + nome);
  if (nome !== 'sinal' && nome !== 'bencao') ok(!l.some(x => (x.la + x.pt).includes('✠')), 'sobrou ✠ em ' + nome);
}
ok(n.novusLinhas(ordo, 'pax')[0].la === 'Pax Dómini sit semper vobíscum.', 'Pax: ' + n.novusLinhas(ordo, 'pax')[0].la);
ok(n.novusLinhas(ordo, 'pater')[0].la.startsWith('Præcéptis') && n.novusLinhas(ordo, 'pater')[0].pt.startsWith('Advertidos'), 'convite ao Pai-Nosso sem "Orémus"');

/* o arquivo da pessoa não passa por store, cópia, precache nem cartão */
const src = fs.readFileSync(path.join(raiz, 'novus.js'), 'utf8');
ok(!/localStorage\.setItem|caches\./.test(src) && (src.match(/store\.set\('(\w+)'/g) || []).every(s => /missaRito|missaLang/.test(s)), 'novus.js só grava preferências no store');
for (const f of ['service-worker.js', 'cartao.js', 'formacao.js']) ok(!/stp-novus|modelo-missa-nova/.test(fs.readFileSync(path.join(raiz, f), 'utf8')), f + ' não toca no arquivo');

console.log(falhas ? `${falhas} de ${total} falharam` : `ok (${total} conferências)`);
process.exit(falhas ? 1 : 0);
