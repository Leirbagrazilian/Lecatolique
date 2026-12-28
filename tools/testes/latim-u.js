/* A EB Garamond troca "u" por "v" em lang="la" (recurso locl). O CSS tem de desligar isso para todo texto em latim. */
const fs = require('fs'), path = require('path');
const css = fs.readFileSync(path.join(__dirname, '..', '..', 'index.html'), 'utf8');
if (!/\n\[lang=la\][^{\n]*\{font-feature-settings:"locl" 0\}/.test(css)) { console.log('FAIL falta [lang=la]{font-feature-settings:"locl" 0} no index.html'); process.exit(1); }
console.log('latim-u ok');
