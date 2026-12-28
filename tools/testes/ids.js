/* As abas convivem no mesmo documento: um id igual em dois arquivos faz a tela gravar no campo da outra (a data da confissão se perdeu assim até o stp-v43).
   Exceções: Missal e Missa nova usam a mesma vista, uma de cada vez; vsLive idem (Via Sacra na lista e no modo Rezar). */
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..', '..'), onde = {};
for (const f of fs.readdirSync(R).filter(f => f === 'index.html' || (f.endsWith('.js') && f !== 'service-worker.js')))
  for (const m of fs.readFileSync(path.join(R, f), 'utf8').matchAll(/\bid="([A-Za-z][\w-]*)"/g)) (onde[m[1]] = onde[m[1]] || new Set()).add(f);
const ruins = Object.entries(onde).filter(([id, s]) => s.size > 1 && id !== 'vsLive' && [...s].sort().join() !== 'missal.js,novus.js');
if (ruins.length) { ruins.forEach(([id, s]) => console.log('FAIL id repetido:', id, [...s].join(', '))); process.exit(1); }
console.log('ids ok:', Object.keys(onde).length);
