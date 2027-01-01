/* Filoteia: partes I (24) e II (21), e a posição de quem começou a trilha com a contagem antiga (22 e 19). */
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', '..', 'formacao.js'), 'utf8');
const trecho = src.slice(src.indexOf('const FM_ROMANOS'), src.indexOf('const fmEtapaOk'));
const dados = {};
const m = new Function('store', trecho + 'return { FM_TRILHAS, fmLerTrilha };')({ get: (k, d) => k in dados ? JSON.parse(dados[k]) : d });
let falhas = 0;
const eq = (n, a, b) => { const ok = a === b; if (!ok) falhas++; console.log((ok ? 'ok   ' : 'FALHOU ') + n + (ok ? '' : ': ' + a + ' != ' + b)); };
const caps = m.FM_TRILHAS[0].etapas[0].caps;
eq('parte I tem 24 capítulos', caps.filter(c => c.includes('parte I,')).length, 24);
eq('parte II tem 21 capítulos', caps.filter(c => c.includes('parte II,')).length, 21);
const pos = st => { dados['trilha:interior'] = JSON.stringify(st); return caps[m.fmLerTrilha('interior').c]; };
eq('antigo na parte I não muda', pos({ e: 0, c: 5 }), 'Filoteia, parte I, capítulo 6');
eq('antigo na parte II continua no mesmo capítulo', pos({ e: 0, c: 30 }), 'Filoteia, parte II, capítulo 9');
eq('estado novo não anda', pos({ e: 0, c: 22, n: 1 }), 'Filoteia, parte I, capítulo 23');
process.exit(falhas ? 1 : 0);
