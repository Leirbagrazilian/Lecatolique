/* Dados da Missa nova: datas difíceis de 2026 a 2030, contrato de novusDoDia e forma das referências.
   Uso: node tools/testes/novus.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const raiz = path.join(__dirname, '../..'), src = fs.readFileSync(path.join(raiz, 'novus-dados.js'), 'utf8');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(src + '\n;this.novusDoDia = novusDoDia; this.S = NV_SANTOS; this.L = NV_LEITURAS;', ctx);
const f = ctx.novusDoDia; let erros = 0, feitos = 0;
const ok = (c, m) => { feitos++; if (!c) { erros++; console.log('FALHA', m); } };
/* data | grau | cor | começo ou parte do nome | parte das leituras (opcional) */
const CASOS = `2026-01-04|solenidade|w|Epifania|Mt 2,1-12
2026-01-11|festa|w|Batismo|Mt 3,13-17
2026-01-12|feria|g|Segunda-feira da 1ª semana do Tempo Comum|1Sm 1,1-8
2026-02-02|festa|w|Apresentação do Senhor| ou Hb 2,14-18
2026-02-18|feria|v|Quarta-feira de Cinzas|2Cor 5,20–6,2
2026-02-22|domingo|v|1º Domingo da Quaresma|Mt 4,1-11
2026-03-15|domingo|p|4º Domingo da Quaresma|Jo 9,1-41
2026-03-19|solenidade|w|São José|2Sm 7,4-5a.12-14a.16
2026-04-02|feria|w|Quinta-feira Santa|Jo 13,1-15
2026-04-03|feria|r|Sexta-feira da Paixão|Jo 18,1–19,42
2026-04-05|solenidade|w|Domingo da Páscoa|Jo 20,1-9
2026-05-14|festa|r|São Matias|At 1,15-17.20-26
2026-05-17|solenidade|w|Ascensão|Mt 28,16-20
2026-05-24|solenidade|r|Domingo de Pentecostes|Jo 20,19-23
2026-05-25|memoria|w|Nossa Senhora, Mãe da Igreja|Jo 19,25-34
2026-06-04|solenidade|w|Santíssimo Corpo e Sangue|Jo 6,51-58
2026-06-13|feria|g|Sábado da 10ª semana
2026-06-28|solenidade|r|São Pedro e São Paulo|Mt 16,13-19
2026-06-29|feria|g|Segunda-feira da 13ª semana
2026-07-16|festa|w|Nossa Senhora do Carmo|Mt 12,46-50
2026-08-15|feria|g|Sábado da 19ª semana
2026-08-16|solenidade|w|Assunção|Lc 1,39-56
2026-08-29|memoria|r|Martírio de São João Batista|Mc 6,17-29
2026-10-12|solenidade|w|Nossa Senhora da Conceição Aparecida|Jo 2,1-11
2026-11-01|solenidade|w|Todos os Santos|Mt 5,1-12a
2026-11-02|solenidade|v|Comemoração de Todos os Fiéis Defuntos
2026-11-22|solenidade|w|Nosso Senhor Jesus Cristo, Rei|Mt 25,31-46
2026-11-29|domingo|v|1º Domingo do Advento|Mc 13,33-37
2026-12-08|solenidade|w|Imaculada Conceição|Lc 1,26-38
2026-12-12|festa|w|Nossa Senhora de Guadalupe|Gl 4,4-7
2026-12-13|domingo|p|3º Domingo do Advento
2026-12-27|festa|w|Sagrada Família|Lc 2,22-40
2026-12-28|festa|r|Santos Inocentes|Mt 2,13-18
2027-01-03|solenidade|w|Epifania
2027-01-10|festa|w|Batismo|Mc 1,7-11
2027-03-19|solenidade|w|São José
2027-03-25|feria|w|Quinta-feira Santa
2027-04-05|solenidade|w|Anunciação
2027-05-31|festa|w|Visitação
2027-06-05|feria|g|Sábado da 9ª semana
2027-06-24|solenidade|w|Natividade de São João Batista|Lc 1,57-66.80
2027-07-04|solenidade|r|São Pedro e São Paulo
2027-08-06|festa|w|Transfiguração|Mc 9,2-10
2027-08-15|solenidade|w|Assunção
2027-11-07|solenidade|w|Todos os Santos
2027-11-09|festa|w|Dedicação da Basílica do Latrão| ou 1Cor 3,9c-11.16-17
2028-01-09|festa|w|Batismo
2028-01-10|feria|g|Segunda-feira da 1ª semana do Tempo Comum
2028-02-29|feria|g|Terça-feira da 8ª semana
2028-03-20|solenidade|w|São José
2028-03-25|solenidade|w|Anunciação
2028-06-05|memoria|w|Nossa Senhora, Mãe da Igreja
2028-06-24|solenidade|w|Natividade de São João Batista
2028-12-24|domingo|v|4º Domingo do Advento
2028-12-31|festa|w|Sagrada Família
2029-01-07|solenidade|w|Epifania
2029-01-08|festa|w|Batismo
2029-01-09|feria|g|Terça-feira da 1ª semana do Tempo Comum|Hb 2,5-12
2029-04-09|solenidade|w|Anunciação
2029-06-24|solenidade|w|Natividade de São João Batista
2029-09-14|festa|r|Exaltação da Santa Cruz|Jo 3,13-17
2030-01-13|festa|w|Batismo|Mc 1,7-11
2030-06-28|solenidade|w|Sagrado Coração
2030-06-29|memoria|w|Imaculado Coração de Maria|Lc 2,41-51
2030-06-30|solenidade|r|São Pedro e São Paulo
2030-11-03|solenidade|w|Todos os Santos
2030-12-08|solenidade|w|Imaculada Conceição
2030-12-09|feria|v|Segunda-feira da 2ª semana do Advento
2025-11-01|solenidade|w|Todos os Santos
2025-11-02|solenidade|v|Comemoração de Todos os Fiéis Defuntos`;
for (const l of CASOS.split('\n')) {
  const [d, grau, cor, nome, ref] = l.split('|'), r = f(d);
  ok(r.grau === grau && r.cor === cor && r.nome.startsWith(nome), `${l} -> ${r.nome} ${r.grau} ${r.cor}`);
  if (ref) ok(r.leituras.some(x => x.ref && x.ref.includes(ref)), `${d} ${ref} -> ${r.leituras.map(x => x.ref)}`);
}
/* ciclos: mudam no 1º Domingo do Advento */
for (const [d, a, b] of [['2026-11-28', 'A', 'II'], ['2026-11-29', 'B', 'I'], ['2027-11-28', 'C', 'II'], ['2028-12-03', 'A', 'I'], ['2030-01-01', 'B', 'II']])
  ok(f(d).cicloDominical === a && f(d).cicloFerial === b, 'ciclos ' + d);
ok(f('2025-12-01').leituras[0].ref === 'Is 4,2-6' && f('2026-11-30').nome.startsWith('Santo André') && f('2027-11-29').leituras[0].ref === 'Is 2,1-5', 'Is 4 na 1ª segunda do Advento do ano A');
/* facultativas */
ok(JSON.stringify([...f('2026-06-13').facultativas].slice(0, 2).sort()) === JSON.stringify(['Imaculado Coração de Maria', 'Santo Antônio de Pádua (de Lisboa), presbítero e doutor da Igreja']), 'duas memórias no mesmo dia ficam facultativas');
ok(f('2028-06-05').facultativas.length === 0, 'Mãe da Igreja prevalece');
ok(f('2027-02-23').facultativas[0].startsWith('São Policarpo') && f('2027-02-23').cor === 'v', 'memória na Quaresma é facultativa');
ok(f('2026-04-07').facultativas.length === 0 && f('2027-03-23').facultativas.length === 0, 'sem memórias na Oitava da Páscoa nem na Semana Santa');
/* todos os dias: contrato, forma das referências, cobertura */
const G = ['solenidade', 'festa', 'memoria', 'domingo', 'feria'], LIV = /^(?:Gn|Ex|Lv|Nm|Dt|Js|Jz|Rt|[12]Sm|[12]Rs|[12]Cr|Esd|Ne|Tb|Jt|Est|[12]Mc|Jó|Sl|Pr|Ecl|Ct|Sb|Eclo|Is|Jr|Lm|Br|Ez|Dn|Os|Jl|Am|Ab|Jn|Mq|Na|Hab|Sf|Ag|Zc|Ml|Mt|Mc|Lc|Jo|At|Rm|[12]Cor|Gl|Ef|Fl|Cl|[12]Ts|[12]Tm|Tt|Fm|Hb|Tg|[12]Pd|[123]Jo|Jd|Ap) \d[\dA-Ba-z,.;–()\- ]*$/;
let dias = 0, semRef = [];
for (let d = new Date(2026, 0, 1, 12); d.getFullYear() < 2031; d.setDate(d.getDate() + 1)) {
  const r = f(d); dias++;
  ok(G.includes(r.grau) && 'vwgrpn'.includes(r.cor) && r.nome && r.tempo && (r.semana === null || (Number.isInteger(r.semana) && r.semana > 0 && r.semana < 35)) && Array.isArray(r.facultativas) && r.facultativas.every(x => typeof x === 'string') && r.fontes.length, 'contrato ' + r.iso);
  const t = r.leituras.map(x => x.tipo);
  ok(['primeira', 'salmo', 'evangelho'].every(x => t.includes(x)), 'leituras de ' + r.iso + ': ' + t);
  if (d.getDay() === 0) ok(t.includes('segunda'), 'segunda leitura no domingo ' + r.iso);
  for (const l of [...r.leituras, ...(r.missas || []).flatMap(m => m.leituras)]) {
    if (l.ref === null) { semRef.push(r.iso + ' ' + l.tipo); continue; }
    ok(l.ref.split(' ou ').every(x => LIV.test(x)), `forma da referência ${r.iso}: ${l.ref}`);
    if (l.tipo === 'evangelho') ok(/^(Mt|Mc|Lc|Jo) /.test(l.ref), 'evangelho ' + r.iso + ' ' + l.ref);
  }
}
ok(semRef.every(x => /-12-12 salmo$/.test(x)), 'só o salmo de 12/12 fica sem referência: ' + semRef);
/* nenhum texto: cada linha de leituras só tem tipos, rótulos e referências */
ok(ctx.L.split('\n').every(l => l.length < 1000 && l.split('=')[1].split('~').every(x => /^[psge](\[[^\]]{3,32}\])?:/.test(x))), 'só referências');
/* hora do dia e fuso não mudam o resultado */
ok(f(new Date(2026, 9, 12, 0, 5)).iso === '2026-10-12' && f(new Date(2026, 9, 12, 23, 55)).iso === '2026-10-12', 'hora do dia');
console.log(erros ? `${erros} falhas em ${feitos}` : `novus: ${feitos} conferências, ${dias} dias, tudo certo (sem referência conferida: ${semRef.length} salmos de 12/12)`);
process.exitCode = erros ? 1 : 0;
