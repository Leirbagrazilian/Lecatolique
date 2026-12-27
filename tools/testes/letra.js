/* Tamanho do texto (cartao.css): os literais que repõem os tokens nos controles e nas barras devem ser os de :root no index.html,
   os passos só crescem, nenhum texto fica abaixo de 13px e o cartão não lê o store.
   Uso: node tools/testes/letra.js   (sai com código 1 se algo falhar) */
const fs = require('fs'), path = require('path');
const ler = f => fs.readFileSync(path.join(__dirname, '..', '..', f), 'utf8');
const idx = ler('index.html'), css = ler('cartao.css'), js = ler('cartao.js');
let falhas = 0;
const ok = (nome, c, extra) => { if (!c) falhas++; console.log(c ? 'ok  ' : 'FAIL', nome, c ? '' : extra || ''); };
const raiz = idx.slice(idx.indexOf(':root{'), idx.indexOf('@media (prefers-color-scheme: dark)'));
const base = {}; ['xs', 'sm', 'md', 'lg', 'xl'].forEach(k => { const m = new RegExp('--t-' + k + ':([\\d.]+)px').exec(raiz); base[k] = m && +m[1]; });
ok('tokens --t-* lidos de :root', Object.values(base).every(Boolean), JSON.stringify(base));
const reposicao = /\.letra\)\{\s*--t-xs:([\d.]+)px; --t-sm:([\d.]+)px; --t-md:([\d.]+)px; --t-lg:([\d.]+)px; --t-xl:([\d.]+)px;/.exec(css);
ok('literais de reposição iguais aos de :root', !!reposicao && ['xs', 'sm', 'md', 'lg', 'xl'].every((k, i) => +reposicao[i + 1] === base[k]), reposicao && reposicao.slice(1).join(','));
const escala = { xs: 14, sm: 16, md: 18.5, lg: 23, xl: 29 };
const escalado = /--t-xs:calc\(([\d.]+)px \* var\(--ls\)\); --t-sm:calc\(([\d.]+)px \* var\(--ls\)\); --t-md:calc\(([\d.]+)px \* var\(--ls\)\); --t-lg:calc\(([\d.]+)px \* var\(--ls\)\); --t-xl:calc\(([\d.]+)px \* var\(--ls\)\)/.exec(css);
ok('tokens escalados partem dos de :root', !!escalado && ['xs', 'sm', 'md', 'lg', 'xl'].every((k, i) => +escalado[i + 1] === base[k]));
const passos = [1, 2, 3].map(n => +new RegExp('data-letra="' + n + '"\\]\\{--ls:([\\d.]+)\\}').exec(css)[1]);
ok('passos só crescem (1 < 2 < 3) e o padrão é 1', passos.every((v, i) => v > (passos[i - 1] || 1)) && /:root\{--ls:1\}/.test(css), passos.join(','));
ok('nenhum passo deixa o texto abaixo de 13px', base.xs * Math.min(1, ...passos) >= 13);
ok('o <head> aplica data-letra antes da primeira pintura', /localStorage\.getItem\('stp:letra'\)/.test(idx));
const cartao = js.slice(js.indexOf('/* ============ 1. CARTÃO'), js.indexOf('/* ---- prévia e entrega'));
ok('o cartão não lê o store nem o localStorage', !/\bstore\b|localStorage|sessionStorage/.test(cartao));
console.log(falhas ? falhas + ' falha(s)' : 'letra ok');
process.exit(falhas ? 1 : 0);
