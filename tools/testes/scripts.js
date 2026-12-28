/* Todos os scripts do index.html, juntos, no mesmo escopo: acusa nome declarado duas vezes em arquivos diferentes
   (no navegador, o segundo arquivo inteiro deixa de valer, sem aviso na tela).
   Uso: node tools/testes/scripts.js   (sai com código 1 se algo falhar) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const raiz = path.join(__dirname, '..', '..'), idx = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const partes = [...idx.matchAll(/<script(?:\s+src="([^"]+)")?\s*>([\s\S]*?)<\/script>/g)].map(m => m[1] ? [m[1], fs.readFileSync(path.join(raiz, m[1]), 'utf8')] : ['index.html', m[2]]);
let falhas = 0;
const tenta = (nome, cod) => { try { new vm.Script(cod, { filename: nome }); return true; } catch (e) { falhas++; console.log('FAIL', nome, e.message); return false; } };
let junto = '';
for (const [nome, cod] of partes) { if (tenta(nome, cod) && !tenta(nome + ' (com os anteriores)', junto + '\n;' + cod)) continue; junto += '\n;' + cod; }
if (partes.length < 8) { falhas++; console.log('FAIL poucos scripts achados:', partes.length); }
console.log(falhas ? falhas + ' falha(s)' : 'scripts ok (' + partes.length + ')');
process.exit(falhas ? 1 : 0);
