/* Testa a cópia de segurança (formacao.js): ida e volta, recusas, HTML e __proto__, desfazer em falha de cota,
   e se toda chave usada no código está na tabela COPIA_CHAVES / COPIA_FAMILIAS.
   Uso: node tools/testes/backup.js   (sai com código 1 se algo falhar) */
const fs = require('fs'), path = require('path');
const ler = f => fs.readFileSync(path.join(__dirname, '..', '..', f), 'utf8');
const idx = ler('index.html'), form = ler('formacao.js'), mis = ler('missal.js'), big = ler('biblia.js'), prg = ler('pregacoes.js'), cart = ler('cartao.js'), cam = ler('caminhos.js'), nov = ler('novus.js'), lad = ler('ladainha.js'), cor = ler('coroa.js'), ace = ler('acesso.js');
/* usa as definições reais do index.html, não cópias */
const linha = n => { const m = new RegExp('^const ' + n + ' = .*$', 'm').exec(idx); if (!m) throw new Error('não achei ' + n); return m[0]; };
const m = new Function(['pad', 'chave', 'iso', 'fromIso', 'isoOk', 'ehObj', 'MESES', 'TEMAS_UI', 'CONS_PARTES'].map(linha).join('\n') + '\n' + form +
  '\nreturn { montarCopia, validarCopia, aplicarCopia, copiaValidador, COPIA_FAMILIAS, COPIA_CHAVES, COPIA_LOCAIS, COPIA_MAX, fmCat };')();
let falhas = 0;
const ok = (nome, c, extra) => { if (!c) falhas++; console.log(c ? 'ok  ' : 'FAIL', nome, c ? '' : extra || ''); };
/* localStorage de mentira; `cota` = total de caracteres aceito */
const LS = (ini, cota = Infinity) => {
  const o = new Map(Object.entries(ini || {}));
  return { get length() { return o.size; }, key: i => [...o.keys()][i], getItem: k => o.has(k) ? o.get(k) : null, removeItem: k => { o.delete(k); },
    setItem(k, v) { let t = k.length + v.length; o.forEach((x, c) => { if (c !== k) t += c.length + x.length; }); if (t > cota) throw new Error('QuotaExceededError'); o.set(k, v); },
    foto: () => JSON.stringify([...o].sort()) };
};
const J = JSON.stringify, arquivo = (dados, mais) => J({ app: 'sub-tuum', formato: 1, criado: '2026-12-22T10:00:00.000Z', dados, ...mais });
const livro = 'filoteia';

/* um valor real para cada chave */
const V = {
  'notas': [{ tipo: 'Dúvida', texto: '<b>jejum</b> & "ceia"\nlinha 2', data: '22 de dezembro de 2026' }], 'estante': [{ id: livro }, { id: 'pabc123', titulo: 'Meu livro', autor: '', proprio: true }],
  'estado': 'solteiro', 'minhaBiblia': 'b-matos', 'fmPlano': 'historia', 'bibEd': 'jerusalem', 'bibPag': 2208, 'bibFim': '2027-12-31', 'fmParte': 'leituras', 'catIni': '2026-12-01', 'catRoteiro': true, 'catLang': 'it', 'tema': 'vigilia', 'veu': false,
  'calmo': true, 'contraste': true, 'entrelinha': true, 'topoBotao': 'e',
  'vibrar': true, 'letra': 2, 'lang': 'la', 'clausulas': true, 'rosDica': true, 'medDur': 20, 'missaRito': 'nova', 'missaLang': 'pt', 'missaModo': 'proprio', 'missaRub': false, 'tlm': 'Capela, 10h', 'consParte': 'pureza',
  'exPart': 'paciência', 'montfortInicio': '', 'novJose': '2026-12-02', 'ultimaConfissao': '2026-12-20', 'primeirasSextas': ['4 de dezembro de 2026', null, '6 de março de 2026'], 'primeirosSabados': [null], 'imitacao': { n: 25, d: '2026-12-22' }, 'rol': [{ n: '<b>José</b>', f: true, d: '2020-02-29' }, { n: 'Maria', f: false, d: '' }], 'rolHoje': false, 'roteiroOculto': ['ang', 'leitura'], 'caminhos': ['quaresma'], 'vsDica': true,
  'rosInt': ['Pela família', '', 'Por <i>Maria</i>', '', ''], 'tercoLugar': { d: '2026-12-22', set: 'gozosos', i: 21, t: 1766400000000 }, 'vsLugar': { d: '2026-12-22', i: 5, t: 1766400000000 }, 'coroaLugar': { d: '2026-12-22', i: 30, t: 1766400000000 }, 'ladLugar': { d: '2026-12-22', i: 12, t: 1766400000000 },
  'missaLugar': { h: '2026-12-22', d: '2026-12-27', id: 'm-evangelho', r: 0.25, modo: 'completa', t: 1766400000000 },
  'trilha:interior': { ini: '2026-12-01', e: 1, c: 3, livre: 'cap. 4', fim: false, n: 1 }, 'biblia:ano': { ini: '2026-12-01', lido: 12 },
  'roteiro:2026-12-22': { 'nov-imaculada': true, terco: false }, 'pureza:2026-12-22': { a: true }, 'domingo:2026-12-27': { a: true }, 'medRes:2026-12-22': 'calar', 'exPartDia:2026-12-22': 'duas vezes'
};
const cheio = () => { const o = {}; Object.keys(V).forEach(k => { o['stp:' + k] = J(V[k]); }); o['stp:notas:corrompido'] = '[{"texto":'; return o; };

/* ida e volta */
const semExemplo = Object.keys(m.COPIA_CHAVES).filter(k => !(k in V) && k !== 'notas:corrompido').concat(Object.keys(m.COPIA_FAMILIAS).filter(f => !Object.keys(V).some(k => k.startsWith(f))));
ok('todas as chaves da tabela têm exemplo no teste', !semExemplo.length, semExemplo.join(', '));
const origem = LS({ ...cheio(), 'stp:imgImaculada': '{"v":"x","ok":true}', 'stp:ultimaCopia': '"2026-12-01"', 'stp:penitConf': '"um terço"', 'outro': '1' });
const texto = J(m.montarCopia(origem, '2026-12-22T10:00:00.000Z')), v = m.validarCopia(texto);
ok('arquivo sem chaves locais nem de outros', !/imgImaculada|ultimaCopia|penitConf|um terço|outro/.test(texto));
ok('nada ignorado na ida e volta', !v.erro && v.ignorados === 0, J(v));
const destino = LS({ 'stp:notas': '[]', 'stp:exPart': '"x"', 'stp:ultimaCopia': '"2026-11-01"' });
ok('restaura', m.aplicarCopia(destino, v.dados) === 'ok');
ok('ida e volta igual', destino.foto() === LS({ ...cheio(), 'stp:ultimaCopia': '"2026-11-01"' }).foto());
const troca = LS({ 'stp:exPart': '"some"', 'stp:notas:corrompido': 'cru daqui' });
m.aplicarCopia(troca, m.validarCopia(arquivo({ notas: [], 'notas:corrompido': 'cru do arquivo' })).dados);
ok('substitui o que não está na cópia', troca.getItem('stp:exPart') === null && troca.getItem('stp:notas') === '[]');
ok('notas:corrompido do aparelho nunca é apagada', troca.getItem('stp:notas:corrompido') === 'cru daqui');
ok('Caderno ilegível sai como texto cru', m.montarCopia(LS({ 'stp:notas': '[{' }), '').dados['notas:corrompido'] === '[{');

/* penitência a cumprir: fica só no aparelho, nem entra pelo arquivo nem é apagada ao restaurar */
const aqui = LS({ 'stp:penitConf': '"daqui"' }), deFora = m.validarCopia(arquivo({ veu: true, penitConf: 'de fora' }));
m.aplicarCopia(aqui, deFora.dados);
ok('penitConf: não entra pelo arquivo nem é apagada', deFora.ignorados === 1 && aqui.getItem('stp:penitConf') === '"daqui"');
const ids = [...new Function('return ' + /const ROTEIRO = (\[[\s\S]*?\n\]);/.exec(idx)[1])()].map(r => r[0]);
ok('ids escondíveis = ids de ROTEIRO', J(ids) === J(new Function(/const ROTEIRO_IDS = \[.*?\];/.exec(form)[0] + 'return ROTEIRO_IDS;')()), J(ids));

/* recusas do arquivo */
const recusa = (nome, t) => ok('recusa: ' + nome, !!m.validarCopia(t).erro);
recusa('JSON quebrado', texto.slice(0, -5)); recusa('vazio', ''); recusa('lista', '[]'); recusa('null', 'null');
recusa('outro app', arquivo(V, { app: 'outro' })); recusa('formato maior', arquivo(V, { formato: 2 })); recusa('formato texto', arquivo(V, { formato: '1' }));
recusa('dados em lista', arquivo([])); recusa('sem dados', arquivo({})); recusa('só chave desconhecida', arquivo({ x: 1 }));
recusa('acima de 5 MB', arquivo({ exPart: 'a', tlm: 'a'.repeat(m.COPIA_MAX) }));
ok('data inválida vira null', m.validarCopia(arquivo(V, { criado: '<img>' })).criado === null);

/* valores inválidos: ignorados e contados */
const x = '<img src=x onerror=alert(1)>';
const ruim = (k, val) => { const r = m.validarCopia(arquivo({ veu: true, [k]: val })); ok('ignora ' + k + ' = ' + J(val).slice(0, 60), !r.erro && r.ignorados === 1 && !r.dados.has(k) && r.dados.size === 1, J([...(r.dados || [])])); };
[['primeirasSextas', [x]], ['primeirosSabados', ['4 de ' + x + ' de 2026']], ['primeirasSextas', Array(10).fill(null)], ['primeirasSextas', ['4 de foo de 2026']], ['tema', x], ['tema', 'constructor'], ['letra', 4], ['letra', '2'], ['estado', x], ['minhaBiblia', livro],
  ['medDur', '15'], ['veus', true], ['catIni', '2026-02-31'], ['ultimaConfissao', x], ['notas', { length: 1 }], ['notas', 'x'], ['trilha:interior', { ini: '', e: x, c: 0, livre: '', fim: false }],
  ['trilha:interior', { ini: '', e: 99, c: 0, livre: '', fim: false }], ['trilha:outra', V['trilha:interior']], ['biblia:ano', { ini: '', lido: -1 }], ['biblia:' + x, V['biblia:ano']], ['roteiro:2026-13-01', {}], ['roteiro:2026-12-22', [true]],
  ['exPart', 'a'.repeat(201)], ['imitacao', { n: 114, d: '' }], ['imitacao', { n: 1, d: x }], ['rol', 'x'], ['roteiroOculto', 'ang'], ['imgImaculada', { v: 'x', ok: true }], ['ultimaCopia', '2026-12-01'], ['constructor', 1], ['toString', 1], ['trilha:__proto__', V['trilha:interior']]].forEach(a => ruim(...a));
const rol = m.validarCopia(arquivo({ rol: [{ n: 'a', f: false, d: '' }, { n: 'a'.repeat(61), f: true, d: '' }, { n: 'b', f: true, d: '2026-02-31' }, ...Array(61).fill({ n: 'c', f: true, d: '' })], roteiroOculto: ['ang', x, 'catecismo'] }));
ok('rol: no máximo 60 nomes válidos; roteiroOculto recusa id desconhecido', rol.dados.get('rol').length === 60 && J(rol.dados.get('roteiroOculto')) === '["ang"]' && rol.ignorados === 2 + 2 + 2, J([rol.ignorados]));
const parcial = m.validarCopia(arquivo({ notas: [V.notas[0], null, { tipo: 'a', texto: 1, data: '' }, { ...V.notas[0], extra: x }], estante: [{ id: x }, { id: 'p1"><i>', titulo: 'a', autor: '', proprio: true }, { id: livro, titulo: x }], 'roteiro:2026-12-22': { [x]: true, a: 1, b: true } }));
ok('listas: guarda os bons e conta os ruins', parcial.ignorados === 6 && J([...parcial.dados.values()]) === J([[V.notas[0], V.notas[0]], [{ id: livro }], { b: true }]), J([parcial.ignorados, [...parcial.dados]]));
const proto = m.validarCopia('{"app":"sub-tuum","formato":1,"dados":{"veu":true,"__proto__":{"sujo":1},"roteiro:2026-12-22":{"__proto__":{"sujo":1},"a":true}}}');
ok('__proto__ ignorado e sem efeito', proto.ignorados === 2 && ({}).sujo === undefined && proto.dados.get('roteiro:2026-12-22').sujo === undefined && J(proto.dados.get('roteiro:2026-12-22')) === '{"a":true}');

/* falha de cota: volta tudo */
const cheia = LS({ ...cheio(), 'stp:ultimaCopia': '"2026-11-01"' }, 4000), antes = cheia.foto();
ok('falha de cota devolve "desfeito"', m.aplicarCopia(cheia, m.validarCopia(arquivo({ exPart: 'nova', notas: [{ tipo: 'a', texto: 'a'.repeat(5000), data: '' }], veu: true })).dados) === 'desfeito');
ok('estado anterior intacto', cheia.foto() === antes);

/* varredura: toda chave do código está na tabela (ou é local) */
const usadas = new Map(), dinamicas = [];
const VARS = ['k', 'key', 'chaveDia'];   /* repasses conhecidos: a chave literal aparece em toggle(…), gravar(…) ou chaveDia = … */
for (const [arq, src] of [['index.html', idx], ['missal.js', mis], ['formacao.js', form], ['pregacoes.js', prg], ['cartao.js', cart], ['caminhos.js', cam], ['biblia.js', big], ['novus.js', nov], ['ladainha.js', lad], ['coroa.js', cor], ['acesso.js', ace]]) {
  const re = /(?:\bstore\.(?:get|set|arr|obj|iso)|\bgravar|(?<!\.)\btoggle)\(\s*(?:(['"`])([^'"`$]*)|([^,)]+))|\bchaveDia = '([^']+)'|localStorage\.(?:get|set)Item\(\s*(?:'stp:([^']*)'|([^,)]+))/g;
  for (const a of src.matchAll(re)) {
    const lit = a[2] !== undefined ? a[2] : a[4] !== undefined ? a[4] : a[5];
    const n = src.slice(0, a.index).split('\n').length;
    if (lit) usadas.set(lit, arq + ':' + n);
    else if (lit === undefined && a[3] && !VARS.includes(a[3].trim())) dinamicas.push(arq + ':' + n + ' ' + a[3]);
    else if (lit === undefined && a[6] && !/^'stp:' \+ k$/.test(a[6].trim())) dinamicas.push(arq + ':' + n + ' ' + a[6]);
  }
}
const conhecida = k => m.COPIA_LOCAIS.includes(k) || k in m.COPIA_FAMILIAS || !!m.copiaValidador(k);
const fora = [...usadas].filter(([k]) => !conhecida(k));
ok('varredura achou as chaves (' + usadas.size + ')', usadas.size >= Object.keys(m.COPIA_CHAVES).length);
ok('toda chave do código está na tabela', !fora.length, fora.map(f => f.join(' em ')).join('; '));
ok('nenhuma chave montada de modo que a varredura não veja', !dinamicas.length, dinamicas.join('; '));
const mortas = Object.keys(m.COPIA_CHAVES).concat(Object.keys(m.COPIA_FAMILIAS)).filter(k => !usadas.has(k));
ok('nenhuma linha da tabela sem uso no código', !mortas.length, mortas.join(', '));

console.log(falhas ? falhas + ' falha(s)' : 'backup ok');
process.exit(falhas ? 1 : 0);
