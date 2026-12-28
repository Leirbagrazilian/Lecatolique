/* Gera novus-dados.js. Uso: node tools/novus/montar.js <clone de github.com/Liturgical-Calendar/LiturgicalCalendarAPI>
   Lê só dados (JSON): referências do lecionário em italiano (Ordo Lectionum Missae, 1981), versículos dos salmos em inglês e nomes latinos.
   Commit usado: a790ff16e2be61d12392c270b82d59408befdbd5. Licença Apache 2.0 (data/novus/LICENCA-LiturgicalCalendarAPI.txt); mudou-se a forma: siglas e pontuação brasileiras.
   Lista e graus dos santos (santos.txt) conferidos com o romcal 3.0.0-dev.152, MIT (data/novus/LICENCA-romcal.txt). */
const fs = require('fs'), path = require('path');
const base = path.resolve(process.argv[2], 'jsondata/sourcedata/rite/roman'), J = f => JSON.parse(fs.readFileSync(path.join(base, f), 'utf8'));
const LIV = { Genesi: 'Gn', Esodo: 'Ex', Levitico: 'Lv', Numeri: 'Nm', Deuteronomio: 'Dt', 'Giosuè': 'Js', Giudici: 'Jz', Rut: 'Rt', '1 Samuele': '1Sm', '2 Samuele': '2Sm', '1 Re': '1Rs', '2 Re': '2Rs',
  '1 Cronache': '1Cr', '2 Cronache': '2Cr', Esdra: 'Esd', Neemia: 'Ne', Tobia: 'Tb', Giuditta: 'Jt', Ester: 'Est', '1 Maccabei': '1Mc', '2 Maccabei': '2Mc', Giobbe: 'Jó', Salmo: 'Sl', Proverbi: 'Pr', 'Qoèlet': 'Ecl',
  Cantico: 'Ct', Sapienza: 'Sb', Siracide: 'Eclo', Isaia: 'Is', Geremia: 'Jr', Lamentazioni: 'Lm', Baruc: 'Br', Ezechiele: 'Ez', Daniele: 'Dn', Osea: 'Os', Gioele: 'Jl', Amos: 'Am', Abdia: 'Ab', Giona: 'Jn', Michea: 'Mq',
  Naum: 'Na', Abacuc: 'Hab', Sofonia: 'Sf', Aggeo: 'Ag', Zaccaria: 'Zc', Malachia: 'Ml', Matteo: 'Mt', Marco: 'Mc', Luca: 'Lc', Giovanni: 'Jo', Atti: 'At', Romani: 'Rm', '1 Corinzi': '1Cor', '2 Corinzi': '2Cor',
  Galati: 'Gl', Efesini: 'Ef', Filippesi: 'Fl', Colossesi: 'Cl', '1 Tessalonicesi': '1Ts', '2 Tessalonicesi': '2Ts', '1 Timoteo': '1Tm', '2 Timoteo': '2Tm', Tito: 'Tt', Filemone: 'Fm', Ebrei: 'Hb', Giacomo: 'Tg',
  '1 Pietro': '1Pd', '2 Pietro': '2Pd', '1 Giovanni': '1Jo', '2 Giovanni': '2Jo', '3 Giovanni': '3Jo', Giuda: 'Jd', Apocalisse: 'Ap' };
let semVersos = 0;
function ref(it, en) {
  if (!it) return '';
  const E = (en || '').split('|');
  return it.split('|').map((v, i) => {
    const m = /^((?:\d )?[^\d]+?) (\d.*)$/.exec(v.trim());
    if (!m || !LIV[m[1]]) throw new Error('livro desconhecido: ' + v);
    let r = m[2].replace(/\s*-\s*(?=\d+, )/g, '–').replace(/, /g, ',').replace(/; ?/g, '; ').replace(/ \((\d+)\)/g, '($1)').replace(/\. /g, '.');
    /* o italiano dá só o número do salmo; os versículos vêm do inglês, que numera os versículos do mesmo modo */
    if (m[1] === 'Salmo' && !/,/.test(r)) {
      const e = /^Psalm (\d+):([^;]+)(?:; (\d+):(.+))?$/.exec((E[i] || '').trim()), heb = x => (/\((\d+)\)/.exec(x) || /^(\d+)/.exec(x))[1];
      const p = r.split('; ');
      if (e && e[1] === heb(p[0]) && (!p[1] || e[3] === heb(p[1]))) r = p.map((x, j) => x + ',' + (j ? e[4] : e[2]).replace(/, | and /g, '.')).join('; ');
      else semVersos++;
    }
    return LIV[m[1]] + ' ' + r;
  }).join(' ou ');
}
const out = [], grava = (k, o, e) => {
  if (o.year_a) return ['a', 'b', 'c'].forEach(y => grava(k + (/\.I+$/.test(k) ? '' : '.') + y.toUpperCase(), o['year_' + y], (e || {})['year_' + y]));
  if (o.day) { for (const x in o) grava(x === 'day' ? k : k.replace(/(\.\w+)?$/, '_' + x + '$1'), o[x], (e || {})[x]); return; }
  if (o.schema_one) return [['schema_one', ''], ['schema_two', '_2'], ['schema_three', '_3']].forEach(([x, s]) => grava(k + s, o[x], e[x]));
  e = e || {}; const l = [], p = (t, c) => o[c] && l.push(t + ':' + ref(o[c], e[c]));
  if (o.epistle) {
    ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh'].forEach((n, i) => {
      const s = 'responsorial_psalm' + (i ? '_' + (i + 1) : '');
      p(`p[${i + 1}ª leitura]`, n + '_reading'); p(`s[Salmo da ${i + 1}ª leitura]`, s);
    });
    p('g[Epístola]', 'epistle'); p('s[Salmo antes do Evangelho]', 'responsorial_psalm_epistle');
  } else { if (o.palm_gospel) p('e[Evangelho da bênção dos ramos]', 'palm_gospel'); p('p', 'first_reading'); p('s', 'responsorial_psalm'); p('g', 'second_reading'); }
  p('e', 'gospel');
  out.push(k + '=' + l.join('~'));
};
const santos = fs.readFileSync(path.join(__dirname, 'santos.txt'), 'utf8').split('\n').filter(l => l && l[0] !== '#');
const FORA = { HolyThursChrism: 'HolyThurs_chrism' }, sec = (dir, suf, so) => {
  const it = J(`lectionary/${dir}/it.json`), en = J(`lectionary/${dir}/en.json`);
  for (const k in it) if (!so || so.has(k)) grava((FORA[k] || k) + suf, it[k], en[k]);
};
for (const y of 'ABC') sec('dominicale_et_festivum_' + y, '.' + y);
sec('feriale_per_annum_I', '.I'); sec('feriale_per_annum_II', '.II');
for (const x of ['adventus', 'nativitatis', 'quadragesimae', 'paschatis']) sec('feriale_tempus_' + x, '');
const MOVEIS = ['StJoseph', 'Annunciation', 'NativityJohnBaptist', 'StsPeterPaulAp', 'Assumption', 'AllSaints', 'AllSouls', 'ImmaculateConception', 'ImmaculateHeart'];
const PARCIAIS = ['StsTimothyTitus', 'StBarnabasAp', 'StMartha', 'BeheadingJohnBaptist', 'OurLadyOfSorrows', 'GuardianAngels'];
const so = new Set([...MOVEIS, ...PARCIAIS, ...santos.filter(l => /^[^|]*\|b?[Ff]\|/.test(l)).map(l => l.split('|')[3])]); so.delete('OurLadyOfGuadalupe');
sec('sanctorum', '', so);
/* fora do lecionário geral: conferidas à parte (ver o relatório e tools/testes/novus.js) */
out.push('Aparecida=p:Est 5,1b-2; 7,2b-3~s:Sl 44(45)~g:Ap 12,1.5.13a.15-16a~e:Jo 2,1-11');
out.push('OurLadyOfGuadalupe=p:Gl 4,4-7~s:~e:Lc 1,39-47');
out.push('MaryMotherChurch=p:Gn 3,9-15.20 ou At 1,12-14~s:Sl 86(87),1-2.3.5.6-7~e:Jo 19,25-34');
const latim = {};
for (const f of ['propriumdetempore', 'propriumdesanctis_1970', 'propriumdesanctis_2002', 'propriumdesanctis_2008']) Object.assign(latim, J(`missals/${f}/i18n/la.json`));
Object.assign(latim, J('decrees/i18n/la.json'));
const usadas = new Set([...out.map(l => l.split('=')[0].split('.')[0]), ...santos.map(l => l.split('|')[3])]);
const L = {}; for (const k in latim) if (usadas.has(k) && latim[k]) L[k] = latim[k];
const dados = '/* data|grau|cor|chave|nome; b = próprio do Brasil */\nconst NV_SANTOS = `' + santos.join('\n') + '`;\n' +
  'const NV_LATIM = ' + JSON.stringify(L).replace(/","/g, '",\n"') + ';\n' +
  '/* chave[.ciclo]=tipo[rótulo]:referência~… (p primeira, s salmo, g segunda, e evangelho) */\nconst NV_LEITURAS = `' + out.join('\n') + '`;';
fs.writeFileSync(path.join(__dirname, '../../novus-dados.js'), fs.readFileSync(path.join(__dirname, 'motor.js'), 'utf8').replace('/*DADOS*/', () => dados));
console.log(out.length, 'conjuntos de leituras;', semVersos, 'salmos só com o número;', santos.length, 'santos;', Object.keys(L).length, 'nomes latinos');
