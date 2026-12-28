/* Coroa das Sete Dores: contagem das orações e o texto em data/coroa.json. Uso: node tools/testes/coroa.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const raiz = path.join(__dirname, '..', '..');
const ler = f => fs.readFileSync(path.join(raiz, f), 'utf8');
let falhas = 0;
const ok = (nome, c) => { console.log((c ? 'ok   ' : 'FAIL ') + nome); if (!c) falhas++; };
const p = vm.runInNewContext(ler('coroa.js') + ';passosCoroa()', {});
const d = JSON.parse(ler('data/coroa.json'));
const conta = f => p.filter(f).length;
ok('7 Pai-Nossos', conta(x => x[0] === 'pai') === 7);
ok('49 Ave-Marias nas dores, 7 em cada', [0, 1, 2, 3, 4, 5, 6].every(m => conta(x => x[0] === 'ave' && x[1] === m) === 7) && conta(x => x[0] === 'ave' && x[1] != null) === 49);
ok('3 Ave-Marias das lágrimas, depois das dores', conta(x => x[0] === 'ave' && x[1] == null) === 3 && p.findIndex(x => x[0] === 'ave' && x[1] == null) > p.map(x => x[0]).lastIndexOf('orDor'));
ok('7 Glórias, cada uma depois da sétima Ave e antes da oração da dor', conta(x => x[0] === 'gloria') === 7 &&
  p.every((x, i) => x[0] !== 'gloria' || (p[i - 1][0] === 'ave' && p[i - 1][2] === 7 && p[i + 1][0] === 'orDor')));
ok('começa pela contrição e termina nas lágrimas, versículo e oração', p[0][0] === 'contricao' && p.slice(-2).map(x => x[0]).join() === 'orLagrimas,orFinal' && /℣\..*\n℟\./.test(d.versiculo));
ok('sete dores com título, contemplação e oração', d.dores.length === 7 && d.dores.every(x => x.titulo && x.contemplacao && x.oracao));
ok('gravuras existem', d.dores.every(x => !x.gravura || fs.existsSync(path.join(raiz, 'img', x.gravura.startsWith('via-') ? 'viasacra/' + x.gravura.slice(4) : 'misterios/' + x.gravura) + '.jpg')));
ok('fonte e link', /1858/.test(d.fonte) && d.url.startsWith('https://archive.org/'));
ok('o maior índice cabe no validador do lugar guardado', p.length <= 100);
if (falhas) { console.error(falhas + ' falha(s)'); process.exit(1); }
console.log('coroa ok');
