/* Leitor de tela: o que dá para conferir sem navegador. node tools/testes/leitor.js */
const fs = require('fs'), path = require('path'), assert = require('assert');
const raiz = path.join(__dirname, '..', '..');
const ler = f => fs.readFileSync(path.join(raiz, f), 'utf8');
const idx = ler('index.html'), sw = ler('service-worker.js'), leitor = ler('leitor.js');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };

ok(idx.includes('<script src="leitor.js"></script>') && sw.includes("'./leitor.js'"), 'leitor.js carregado e no precache');
ok(/<html[^>]*lang="pt-BR"/.test(idx), 'idioma da página');
ok(!/user-scalable\s*=\s*no|maximum-scale/.test(idx), 'o zoom não pode ser travado');

/* a área do texto guiado não é botão (um botão engole o texto que contém) e tem nome com papel */
[['index.html', 'rzZona'], ['caminhos.js', 'vsZona'], ['ladainha.js', 'ladZona']].forEach(([f, id]) => {
  const tag = (ler(f).match(new RegExp('<div[^>]*id="' + id + '"[^>]*>')) || [''])[0];
  ok(/role="region"/.test(tag) && /aria-label="/.test(tag) && /tabindex="0"/.test(tag), id + ' é região com nome');
});

ok(/\.la, \.mla, \.canto-txt/.test(leitor) && /setAttribute\('lang', 'la'\)/.test(leitor), 'latim marcado');
['℣.', '℟.', '✠'].forEach(s => ok(leitor.includes("'" + s + "':"), 'nome falado de ' + s));
ok((idx.match(/<div\$\{cv\} lang="la">/g) || []).length === 2, 'latim das Completas e ladainhas com lang');
ok(idx.includes('<span lang="la">Sancta Maria, Mater Dei'), 'rodapé em latim com lang');
ok(idx.includes('<span class="wd" aria-hidden="true">'), 'letras dos dias da semana não são lidas soltas');
ok(/aria-pressed="\$\{same\(dt, calSel\)\}" aria-label="\$\{esc\(DIAS\[dt\.getDay\(\)\]/.test(idx), 'dia do calendário diz a semana e se está escolhido');
ok(idx.includes('id="veuSr"'), 'véu da Consciência abre sem toque longo no leitor de tela');
ok(/box\.tabIndex = -1; box\.focus/.test(idx), 'o modo Rezar recebe o foco');
ok(/tit\.focus\(\{ preventScroll: true \}\)/.test(ler('missal.js')), 'o Índice da Missa leva o foco à parte');

/* nenhum botão só de sinal (‹ › ✕) fica sem nome */
['index.html', 'caminhos.js', 'ladainha.js', 'toque.js', 'devocionario.js', 'biblia.js'].forEach(f => {
  const src = ler(f);
  (src.match(/<button[^>]*>[‹›✕×]<\/button>/g) || []).forEach(b => ok(/aria-label=/.test(b) || (/id="\w+Prox"/.test(b) && /prox\b[\s\S]{0,120}setAttribute\('aria-label'/i.test(src)), f + ': ' + b));
});
console.log('leitor: ' + n + ' verificações ok');
