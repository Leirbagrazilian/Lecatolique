/* Testa a precedência litúrgica (Rubricas de 1960), as translações de festas de 1ª classe, Finados em domingo,
   as comemorações, o jejum nas vigílias que caem em domingo, a Quinta-feira Santa e o fim da oitava do Natal.
   As datas esperadas das translações vêm das tabelas Tabulae/Transfer do Divinum Officium (versão "Rubrics 1960").
   Uso: node tools/testes/precedencia.js   (sai com código 1 se algo falhar) */
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const mjs = fs.readFileSync(path.join(raiz, 'missal.js'), 'utf8');
const lerJson = n => JSON.parse(fs.readFileSync(path.join(raiz, 'data', 'missal', n + '.json'), 'utf8'));

let js = 'const localStorage = { getItem() { return null }, setItem() {} };\n' + html.slice(html.indexOf('/* === 1. DADOS'), html.indexOf('/* === 7. TELAS'));
js += '\n' + mjs.slice(0, mjs.indexOf('/* ---------- Tela ---------- */'));
js += `
MISSAL.la = { T: dados.tempora, S: dados.sancti }; MISSAL.laOrdo = dados.ordo; MISSAL.kal = dados.kal; MISSAL.ordo = dados.ordinario;
MISSAL.pt = { T: dados.ptTempora, S: dados.ptSancti };
MLANG = 'la'; mRub = true; mModo = 'completa';
function textoMissa(dt, lang, idx) {
  MLANG = lang || 'la';
  const op = missasDoDia(dt), sel = op.opcoes[idx == null ? op.i : idx], m = obterMissa(sel.f, sel.k), c = contexto(dt, m);
  return { op, m, txt: MISSAL.ordo.blocos.map(b => blocoHTML(b, m, c)).join('') };
}
return { D, add, iso, chave, diaLiturgico, translacoes, jejumTradicional, missasDoDia, chaveTempora, obterMissa, textoMissa, datas, diaSantoDeGuarda, bissexto };`;
const dados = {
  tempora: lerJson('la-tempora'), sancti: lerJson('la-sancti'), ordo: lerJson('la-ordo'), kal: lerJson('kalendarium'), ordinario: lerJson('ordinario'),
  ptTempora: lerJson('pt-tempora'), ptSancti: lerJson('pt-sancti')
};
const m = new Function('dados', js)(dados);
const { D, iso } = m;

let falhas = 0;
const eq = (nome, a, b) => { const ok = String(a) === String(b); if (!ok) falhas++; console.log(ok ? 'ok  ' : 'FAIL', nome, ok ? '' : `${a} != ${b}`); };
const sim = (nome, v) => eq(nome, !!v, true);
const L = (y, mes, dia) => m.diaLiturgico(D(y, mes, dia));
const J = (y, mes, dia) => m.jejumTradicional(D(y, mes, dia));
/* o Último Evangelho aparece com uma rubrica própria e com o fixo or:Ultima Evangelium (o Evangelho de João 1 do Natal não conta) */
const ultimoEv = txt => /Último Evangelho, de pé/.test(txt) && /Inítium|Initium/.test(txt.slice(txt.indexOf('Último Evangelho, de pé')));
const missa = (y, mes, dia, lang, idx) => m.textoMissa(D(y, mes, dia), lang, idx);

/* ---------- E1: translação de festas de 1ª classe impedidas ---------- */
{
  /* Anunciação na Semana Santa ou na oitava da Páscoa -> segunda-feira depois do Domingo in Albis */
  const casos = [
    [2024, 3, 25, 4, 8, 'Segunda-feira Santa'], [2027, 3, 25, 4, 5, 'Quinta-feira Santa (Ceia do Senhor)'], [2029, 3, 25, 4, 9, 'Domingo da Paixão ou de Ramos'],
    [2005, 3, 25, 4, 4, 'Sexta-feira Santa (Paixão do Senhor)'], [2035, 3, 25, 4, 2, 'Domingo da Ressurreição'], [2008, 3, 25, 3, 31, 'Terça-feira da Oitava da Páscoa']
  ];
  for (const [y, mm, d, ty, tm, base] of casos) {
    const orig = L(y, mm, d), dest = L(y, ty, tm);
    sim(`Anunciação ${y}: ${d}/${mm} é ${base}`, orig.titulo.startsWith(base.replace(' ou de Ramos', '')) || orig.titulo === base || orig.titulo.includes(base.split(' (')[0]));
    sim(`Anunciação ${y}: dia impedido diz "transferida para ${pad(tm)}/${pad(ty)}"`, orig.santo && orig.santo.includes('(transferida para ' + pad(tm) + '/' + pad(ty) + ')'));
    eq(`Anunciação ${y}: aparece em ${ty}/${tm}`, dest.titulo, 'Anunciação da Bem-aventurada Virgem Maria');
    eq(`Anunciação ${y}: 1ª classe em ${ty}/${tm}`, dest.classe, 1);
    eq(`Anunciação ${y}: branco em ${ty}/${tm}`, dest.cor, 'w');
    eq(`Anunciação ${y}: Missa de 03-25 em ${ty}/${tm}`, m.missasDoDia(D(y, ty, tm)).opcoes[0].k, '03-25');
  }
  eq('Anunciação 2024: segunda depois do Domingo in Albis é 8 de abril', iso(m.translacoes(2024).origem['2024-03-25']), '2024-04-08');
  /* São José em domingo da Quaresma -> segunda-feira seguinte */
  eq('São José 2028 (3º domingo da Quaresma)', L(2028, 3, 19).titulo, '3º Domingo da Quaresma');
  sim('São José 2028: domingo diz transferida para 20/03', L(2028, 3, 19).santo.includes('(transferida para 20/03)'));
  eq('São José 2028 aparece em 20/03', L(2028, 3, 20).titulo, 'São José, Esposo da Bem-aventurada Virgem Maria');
  eq('São José 2028: Missa 03-19 em 20/03', m.missasDoDia(D(2028, 3, 20)).opcoes[0].k, '03-19');
  eq('São José 2028: 19/03 mantém a Missa do domingo', m.missasDoDia(D(2028, 3, 19)).opcoes[0].k, 'Quad3-0');
  /* São José na Semana Santa: depois da Anunciação, no primeiro dia livre depois do Domingo in Albis (DO: 2008 e 2062) */
  eq('2062: Anunciação em 3/4', L(2062, 4, 3).titulo, 'Anunciação da Bem-aventurada Virgem Maria');
  eq('2062: São José em 4/4', L(2062, 4, 4).titulo, 'São José, Esposo da Bem-aventurada Virgem Maria');
  eq('2008: Anunciação em 31/3', L(2008, 3, 31).titulo, 'Anunciação da Bem-aventurada Virgem Maria');
  eq('2008: São José em 1/4', L(2008, 4, 1).titulo, 'São José, Esposo da Bem-aventurada Virgem Maria');
  /* Outras festas de 1ª classe (DO): São João Batista e Pedro e Paulo diante do Sagrado Coração/Corpus Christi; Preciosíssimo Sangue; São José Operário */
  eq('João Batista 2022 (Sagrado Coração em 24/6) vai para 25/6', L(2022, 6, 25).titulo, 'Natividade de São João Batista');
  eq('Pedro e Paulo 2057 (Sagrado Coração em 29/6) vai para 30/6', L(2057, 6, 30).titulo, 'São Pedro e São Paulo, apóstolos');
  eq('Preciosíssimo Sangue 2011 vai para 4/7 (2/7 Visitação e 3/7 domingo são de 2ª classe)', L(2011, 7, 4).titulo, 'Preciosíssimo Sangue de Nosso Senhor');
  eq('São José Operário 2038 (sábado in Albis) vai para 3/5', L(2038, 5, 3).titulo, 'São José Operário');
  eq('São José Operário 2011 (Domingo in Albis) vai para 2/5', L(2011, 5, 2).titulo, 'São José Operário');
  /* Feriado sem translação: Anunciação numa sexta da Quaresma fica onde está */
  eq('Anunciação 2026 (quarta da 4ª semana) fica em 25/3', L(2026, 3, 25).titulo, 'Anunciação da Bem-aventurada Virgem Maria');
  eq('São José 2027 (sexta da 3ª semana) fica em 19/3', L(2027, 3, 19).titulo, 'São José, Esposo da Bem-aventurada Virgem Maria');
}

/* ---------- E2: Finados em domingo -> segunda-feira 3/11 ---------- */
for (const y of [2025, 2031]) {
  const dom = L(y, 11, 2), seg = L(y, 11, 3);
  sim(`Finados ${y}: 2/11 é domingo`, dom.domingo);
  sim(`Finados ${y}: domingo mantém o seu título`, dom.titulo.includes('Domingo depois de Pentecostes'));
  sim(`Finados ${y}: domingo avisa "transferida para 03/11"`, dom.santo && dom.santo.includes('(transferida para 03/11)'));
  eq(`Finados ${y}: Missa do domingo (uma só opção, do Tempo)`, m.missasDoDia(D(y, 11, 2)).opcoes.map(o => o.f + ':' + o.k).join(','), 'T:' + m.chaveTempora(D(y, 11, 2)));
  eq(`Finados ${y}: 3/11 é a Comemoração dos Fiéis Defuntos`, seg.titulo, 'Comemoração de Todos os Fiéis Defuntos');
  eq(`Finados ${y}: 3/11 é de 1ª classe, preto`, seg.classe + seg.cor, '1n');
  eq(`Finados ${y}: 3/11 tem as três Missas`, m.missasDoDia(D(y, 11, 3)).opcoes.map(o => o.k).join(','), '11-02m1,11-02m2,11-02m3');
  sim(`Finados ${y}: a Aspersão não aparece em 2/11 como Missa de defuntos`, !/Requiéscant/.test(missa(y, 11, 2).txt));
}
eq('Finados 2026 (segunda): fica em 2/11', L(2026, 11, 2).titulo, 'Comemoração de Todos os Fiéis Defuntos');
eq('Finados 2026: 3/11 é féria comum', L(2026, 11, 3).transladada, false);

/* ---------- Quinta-feira Santa 2027 (25/3): Missa in Cena Domini ---------- */
{
  const lat = missa(2027, 3, 25, 'la'), pt = missa(2027, 3, 25, 'pt'), dia = missa(2027, 4, 4, 'la'), dom = missa(2027, 5, 9, 'la');
  eq('Quinta-feira Santa: é o Próprio Quad6-4', lat.m.k, 'Quad6-4');
  sim('Sem Último Evangelho', !ultimoEv(lat.txt));
  sim('Sem bênção final (Benedícat vos)', !/Benedícat vos/.test(lat.txt));
  sim('Sem orações leoninas (Cor Jesu sacratíssimum, Sancte Míchaël)', !/Cor Jesu sacratíssimum/.test(lat.txt) && !/Sancte Míchaël/.test(lat.txt));
  sim('Sem a oração "Dómine Jesu Christe, qui dixísti" (da paz)', !/qui dixísti/.test(lat.txt));
  sim('Terceiro Agnus diz "miserére nobis" (sem "dona nobis pacem")', !/dona nobis pacem/.test(lat.txt) && (lat.txt.match(/Agnus Dei, qui tollis peccáta mundi: miserére nobis/g) || []).length === 3);
  sim('Termina com Benedicámus Dómino, não com Ite, Missa est', /Benedicámus Dómino/.test(lat.txt) && !/Ite, Missa est/.test(lat.txt));
  sim('Communicantes próprio ("diem sacratíssimum celebrántes, quo Dóminus noster Jesus Christus pro nobis est tráditus")', /Communicántes et diem sacratíssimum celebrántes, quo Dóminus noster Jesus Christus pro nobis est tráditus/.test(lat.txt));
  sim('Com a linha de São José (rubricas de 1960)', /et beati Ioseph, eiusdem Virginis Sponsi/.test(lat.txt));
  sim('Hanc igitur próprio ("ob diem, in qua Dóminus noster Jesus Christus trádidit")', /ob diem, in qua Dóminus noster Jesus Christus trádidit discípulis suis Córporis et Sánguinis sui mystéria celebránda/.test(lat.txt));
  sim('Qui prídie próprio ("hoc est hódie")', /Qui prídie, quam pro nostra omniúmque salúte paterétur, hoc est hódie/.test(lat.txt));
  sim('Não repete o Hanc igitur nem o Qui prídie comuns', (lat.txt.match(/Hanc ígitur oblatiónem/g) || []).length === 1 && (lat.txt.match(/Qui prídie/g) || []).length === 1 && !/Qui prídie quam paterétur/.test(lat.txt));
  sim('Mantém as palavras da Consagração', /HOC EST ENIM CORPUS MEUM/.test(lat.txt));
  sim('Tem Glória e não tem Credo', /Glória in excélsis/.test(lat.txt) && !/Credo in unum Deum/.test(lat.txt));
  sim('Português: Communicantes próprio ("foi entregue por nós")', /foi entregue por nós/.test(pt.txt) && /isto é, hoje/.test(pt.txt));
  sim('Português: Benedicamus Domino ("Bendigamos ao Senhor")', /Bendigamos ao Senhor/.test(pt.txt));
  /* contraste: uma Missa comum mantém tudo */
  sim('Dia comum (4/4/2027, Páscoa): tem Último Evangelho', ultimoEv(dia.txt));
  sim('Domingo comum: tem bênção, leoninas e Ite, Missa est', /Benedícat vos/.test(dom.txt) && /Cor Jesu sacratíssimum/.test(dom.txt) && /Ite, Missa est/.test(dom.txt));
  sim('Domingo comum: Communicantes e Hanc igitur comuns', /Hanc ígitur oblatiónem servitútis nostræ, sed et cunctæ famíliæ tuæ,/.test(dom.txt) && !/hoc est hódie/.test(dom.txt));
  /* Domingo de Ramos e 3ª Missa do Natal: sem Último Evangelho (Rule "no Ultima Evangelium") */
  sim('Domingo de Ramos 2027 (21/3): sem Último Evangelho', !ultimoEv(missa(2027, 3, 21, 'la').txt));
  sim('Missa do dia do Natal (3ª): sem Último Evangelho', !ultimoEv(missa(2027, 12, 25, 'la', 2).txt) && /Benedícat vos/.test(missa(2027, 12, 25, 'la', 2).txt));
  sim('Missa da noite do Natal (1ª): com Último Evangelho', ultimoEv(missa(2027, 12, 25, 'la', 0).txt));
}

/* ---------- 29, 30 e 31 de dezembro: oitava do Natal ---------- */
for (const [d, k, ord, latim] of [[29, 'Nat29', '5º', 'Die V infra Octavam Nativitatis'], [30, 'Nat30', '6º', 'Die VI infra Octavam Nativitatis'], [31, 'Nat31', '7º', 'Die VII infra Octavam Nativitatis']]) {
  const l = L(2027, 12, d), op = m.missasDoDia(D(2027, 12, d)).opcoes[0], ms = m.obterMissa(op.f, op.k);
  eq(`${d}/12/2027: título "${ord} dia na Oitava do Natal"`, l.titulo, ord + ' dia na Oitava do Natal');
  eq(`${d}/12/2027: 2ª classe`, l.classe, 2);
  eq(`${d}/12/2027: a Missa é a do Tempo ${k}`, op.f + ':' + op.k, 'T:' + k);
  eq(`${d}/12/2027: título e Missa concordam (${latim})`, ms.t, latim);
  eq(`${d}/12/2027: a classe da Missa é a do dia`, ms.c, l.classe);
  sim(`${d}/12/2027: a Missa tem tradução`, dados.ptTempora[k] && dados.ptTempora[k].Introitus);
}
sim('29/12/2027: o santo só é comemorado (Tomás Becket)', L(2027, 12, 29).santo === 'Comemoração: São Tomás Becket, bispo e mártir' || /^Comemoração: .*Tomás/.test(L(2027, 12, 29).santo));
sim('31/12/2027: o santo só é comemorado (Silvestre)', /^Comemoração: .*Silvestre/.test(L(2027, 12, 31).santo));
eq('30/12/2029 (domingo): Missa do domingo na oitava', m.missasDoDia(D(2029, 12, 30)).opcoes[0].k, 'Nat1-0');
eq('29/12/2027 não usa mais a Missa do santo (12-29r)', m.missasDoDia(D(2027, 12, 29)).opcoes[0].f, 'T');
sim('29/12: cor branca, com Glória e Credo', L(2027, 12, 29).cor === 'w' && dados.tempora.Nat29.g && dados.tempora.Nat29.cr);

/* ---------- E3: comemorações só onde as rubricas de 1960 as admitem ---------- */
{
  const semCom = [
    [2027, 3, 24, 'Quarta-feira Santa (São Gabriel)'], [2027, 3, 27, 'Sábado Santo (São João Damasceno)'], [2024, 4, 2, 'terça da oitava da Páscoa'],
    [2027, 5, 17, 'segunda da oitava de Pentecostes'], [2027, 5, 18, 'terça da oitava de Pentecostes'], [2027, 5, 20, 'quinta da oitava de Pentecostes'],
    [2027, 5, 27, 'Corpus Christi'], [2027, 2, 10, 'Quarta-feira de Cinzas'], [2027, 5, 6, 'Ascensão'], [2027, 6, 4, 'Sagrado Coração'],
    [2027, 12, 24, 'Vigília do Natal'], [2027, 4, 1, 'Quinta-feira Santa']
  ];
  for (const [y, mm, d, nome] of semCom) {
    const l = L(y, mm, d);
    sim(`Sem comemoração: ${nome} (${d}/${mm}/${y}: ${l.titulo})`, !l.santo || !/^Comemoração/.test(l.santo));
  }
  /* onde a comemoração existe: férias comuns de 2ª a 4ª classe */
  sim('Comemoração em féria da Quaresma: 12/3/2027 (São Gregório Magno)', /^Comemoração: /.test(L(2027, 3, 12).santo || ''));
  sim('Comemoração em féria comum: 18/1/2027 (Santa Prisca)', /^Comemoração: .*Prisca/.test(L(2027, 1, 18).santo || ''));
  sim('Comemoração em Têmpora (2ª classe) com santo de 3ª classe: 22/9/2027', /^Comemoração: .*Vilanova/.test(L(2027, 9, 22).santo || ''));
}

/* ---------- Têmporas e festas de apóstolos de 2ª classe (posto 5 contra 4,9 no Divinum Officium) ---------- */
{
  eq('21/9/2029 (sexta, Têmpora de Setembro): São Mateus', L(2029, 9, 21).titulo, 'São Mateus, apóstolo e evangelista');
  eq('21/12/2024 (sábado, Têmpora do Advento): São Tomé', L(2024, 12, 21).titulo, 'São Tomé, apóstolo');
  sim('As Têmporas continuam sendo dia de jejum e abstinência mesmo com a festa do apóstolo', J(2029, 9, 21).jejum && J(2029, 9, 21).abst && J(2024, 12, 21).jejum);
  eq('Têmpora sem festa de apóstolo segue como Têmpora: 18/9/2029', L(2029, 9, 19).titulo.includes('Quatro Têmporas'), true);
}

/* ---------- Ano bissexto: São Matias em 25/2 e São Gabriel em 28/2 (Date.pm, get_sday, do Divinum Officium) ---------- */
{
  sim('2028 é bissexto', m.bissexto(2028));
  eq('24/2/2028 (dia dobrado): sem santo', L(2028, 2, 24).santo, null);
  sim('24/2/2028: Missa do Tempo', m.missasDoDia(D(2028, 2, 24)).opcoes[0].f === 'T');
  eq('25/2/2028: São Matias', L(2028, 2, 25).titulo, 'São Matias, apóstolo');
  eq('25/2/2028: Missa de 02-24', m.missasDoDia(D(2028, 2, 25)).opcoes[0].k, '02-24');
  sim('28/2/2028: São Gabriel (comemoração ou Missa)', /Gabriel/.test(L(2028, 2, 28).titulo + (L(2028, 2, 28).santo || '')));
  eq('24/2/2027 (não bissexto): São Matias fica em 24/2', L(2027, 2, 24).titulo, 'São Matias, apóstolo');
}

/* ---------- Vigílias que caem em domingo: o jejum cessa e não se antecipa (cân. 1252 §4) ---------- */
{
  /* 31/10/2027, 24/12/2028 e 14/8/2022 são domingos */
  for (const [y, mm, d, nome] of [[2027, 10, 31, 'Todos os Santos'], [2028, 12, 24, 'Natal'], [2022, 8, 14, 'Assunção'], [2033, 8, 14, 'Assunção']]) {
    sim(`Vigília de ${nome} ${y}: ${d}/${mm} cai em domingo`, D(y, mm, d).getDay() === 0);
    const dom = J(y, mm, d), sab = J(y, mm, d - 1);
    sim(`Vigília de ${nome} ${y}: domingo sem jejum nem abstinência`, !dom.jejum && !dom.abst);
    sim(`Vigília de ${nome} ${y}: a nota explica que não se antecipa (cân. 1252 §4)`, /não se antecipa/.test(dom.nota) && /1252/.test(dom.nota));
    if (!(y === 2028)) sim(`Vigília de ${nome} ${y}: sábado anterior SEM jejum (não antecipa)`, !sab.jejum && !sab.abst);
  }
  /* 2028: o sábado 23/12 é Têmpora do Advento, e continua com jejum e abstinência por esse título */
  sim('23/12/2028 (sábado): jejum e abstinência, por ser Têmpora e não por antecipação', J(2028, 12, 23).jejum && J(2028, 12, 23).abst && /Têmporas/.test(J(2028, 12, 23).nota));
  /* vigílias em dia comum continuam */
  sim('Vigília da Assunção 2027 (sábado 14/8): jejum e abstinência', J(2027, 8, 14).jejum && J(2027, 8, 14).abst && /Vigília da Assunção/.test(J(2027, 8, 14).nota));
  sim('Vigília de Todos os Santos 2026 (sábado 31/10): jejum e abstinência', J(2026, 10, 31).jejum && J(2026, 10, 31).abst);
  sim('Vigília do Natal 2027 (sexta 24/12): jejum e abstinência', J(2027, 12, 24).jejum && J(2027, 12, 24).abst);
  sim('Vigília de Pentecostes 2027 (sábado 15/5): jejum e abstinência', J(2027, 5, 15).jejum && J(2027, 5, 15).abst);
}

/* ---------- Dia santo de guarda na Quaresma NÃO dispensa (cân. 1252 §4, "excepto festo tempore Quadragesimae") ---------- */
{
  const j = J(2027, 3, 19);
  sim('19/3/2027 (sexta de Quaresma e São José): jejum e abstinência', j.jejum && j.abst);
  sim('19/3/2027: a nota cita a exceção da Quaresma', /excepto festo tempore Quadragesimae/.test(j.nota));
  sim('Sexta que é dia santo fora da Quaresma ainda dispensa (25/12/2026)', !J(2026, 12, 25).abst && !J(2026, 12, 25).jejum);
}

/* ---------- Sábado Santo: o jejum e a abstinência terminam ao meio-dia ---------- */
{
  const j = J(2027, 3, 27);
  sim('Sábado Santo 2027: jejum e abstinência', j.jejum && j.abst);
  sim('Sábado Santo: nota "o jejum e a abstinência terminam ao meio-dia (cân. 1252 §4)"', j.nota.includes('o jejum e a abstinência terminam ao meio-dia (cân. 1252 §4)'));
}

/* ---------- Casos que não podem mudar ---------- */
eq('Imaculada Conceição vence o 2º domingo do Advento (8/12/2024)', L(2024, 12, 8).titulo, 'Imaculada Conceição da Bem-aventurada Virgem Maria');
eq('Vigília do Natal vence o 4º domingo do Advento (24/12/2028)', L(2028, 12, 24).titulo, 'Vigília do Natal');
eq('Rogações: quarta-feira é a Vigília da Ascensão, de 2ª classe (5/5/2027)', L(2027, 5, 5).classe, 2);
eq('Rogações: a Missa dessa quarta é Pasc5-3 e a classe da Missa concorda', m.obterMissa('T', 'Pasc5-3').c, 2);
eq('São José 2027 (sexta da Quaresma) continua em 19/3 com Missa própria', m.missasDoDia(D(2027, 3, 19)).opcoes[0].k, '03-19');
eq('Santos Inocentes 28/12/2027: vermelho (com Glória e Credo, como na Missa 12-28r)', L(2027, 12, 28).cor, 'r');

function pad(n) { return String(n).padStart(2, '0'); }
console.log(falhas ? `\n${falhas} FALHA(S)` : '\nTUDO OK');
process.exit(falhas ? 1 : 0);
