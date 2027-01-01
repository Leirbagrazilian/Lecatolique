/* Confere data/sermoes.json (textos inteiros, em domínio público) e o sermoes.js: lista por assunto, leitura escapada
   com a fonte no fim e a escolha pelo tempo litúrgico. Uso: node tools/testes/sermoes.js */
const fs = require('fs'), path = require('path'), raiz = path.join(__dirname, '..', '..');
const ler = f => fs.readFileSync(path.join(raiz, f), 'utf8');
let falhas = 0;
const ok = (c, m) => { if (!c) { falhas++; console.log('FAIL', m); } };
const dados = JSON.parse(ler('data/sermoes.json')), ids = new Set();
ok(Array.isArray(dados), 'sermoes.json é uma lista');
for (const s of dados) {
  ok(/^[a-z0-9-]+$/.test(s.id || '') && !ids.has(s.id), 'id: ' + s.id); ids.add(s.id);
  ok(s.t && s.autor && s.obra && s.fonte && (/^Sermão /.test(s.obra) || /Bernardes/.test(s.autor)), 'falta título, autor, obra ou fonte: ' + s.id);
  ok(!s.url || /^https:\/\//.test(s.url), 'url sem https: ' + s.id);
  ok(Array.isArray(s.temas) && s.temas.length, 'sem assunto: ' + s.id);
  ok(s.minutos > 0, 'sem minutos: ' + s.id);
  ok(Array.isArray(s.ps) && s.ps.length && s.ps.every(p => typeof p === 'string' && p.trim() && !/<[a-z\/]/i.test(p)), 'parágrafos: ' + s.id);
}
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const amostra = [{ id: 'um', t: 'Um <b>', autor: 'Autor', obra: 'Obra', fonte: 'Fonte', url: 'javascript:x', temas: ['advento'], minutos: 7, edicao: 'Texto (a página não indica a edição de origem)', ps: ['Texto <i> de exemplo.'] }];
amostra[0].obra = 'Sermão do Advento';
const S = new Function('esc', 'detHTML', 'capClasse', 'esqueletoHTML', 'diaLiturgico', 'diaDoAno', 'diff', 'datas', 'fetch', ler('sermoes.js') + 'return Sermoes;')(
  esc, (i, t, c) => t + c, () => '', () => '', d => ({ tempo: { id: d.getMonth() === 11 ? 'advento' : 'posPentecostes' } }), () => 3,
  (a, b) => Math.round((b - a) / 864e5), y => ({ pentecostes: new Date(2027, 4, 16) }),
  () => Promise.resolve({ ok: true, json: () => Promise.resolve(amostra) }));
S.carregar().then(() => {
  ok(S.blocoHTML().includes('Advento (1)') && S.blocoHTML().includes('Autor · 7 min'), 'lista por assunto, com autor e minutos');
  const h = S.leituraHTML('ler-um');
  ok(h.includes('Texto &#60;i&#62;') && !h.includes('<i>'), 'texto escapado');
  ok(!h.includes('javascript:') && h.indexOf('Fonte') > h.indexOf('Texto'), 'fonte no fim, só https');
  ok(S.doTempo(new Date(2027, 11, 5)) && !S.doTempo(new Date(2027, 7, 5)), 'escolha pelo tempo litúrgico');
  amostra[0].obra = 'Sermão da Dominga XIX depois do Pentecostes';
  ok(S.doTempo(new Date(2027, 8, 27)) && !S.doTempo(new Date(2027, 8, 25)) && !S.doTempo(new Date(2027, 9, 3)), 'Dominga XIX só na sua semana');
  amostra[0].obra = 'Sermão do Advento';
  ok(h.includes('Trecho do Sermão do Advento') && !h.includes('não indica'), 'diz que é trecho e não mostra edição sem indicação');
  for (const s of dados) for (const p of s.ps) {
    const partes = S.partir(p);
    ok(partes.join(' ').replace(/\s+/g, ' ') === p.replace(/\s+/g, ' '), 'a quebra mudou palavra: ' + s.id);
    ok(partes.every(x => /[.!?:;”"»]$/.test(x.trim())) && partes.every(x => !/\bS\.$/.test(x)), 'quebra no meio de frase: ' + s.id);
  }
  ok(S.eh('ler-um') && !S.eh('um'), 'rota própria');
  console.log(falhas ? falhas + ' falha(s)' : 'sermões ok (' + dados.length + ')');
  process.exit(falhas ? 1 : 0);
});
