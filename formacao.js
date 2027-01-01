/* Formação (#formacao) e Preferências (#preferencias).
   Carregado antes do script principal: aqui só há declarações. `store`, `esc`, `iso`, `HOJE` etc. vêm do script
   principal e só são usados quando uma tela é desenhada. Nada aqui pertence a uma pessoa: estado de vida,
   estante e trilhas vêm sempre do `store` de cada aparelho. Nenhuma fala de pregador é transcrita (princípio 6):
   pregações são só links de busca no YouTube. */

/* Componentes reutilizáveis: estado vazio (.vazio) e esqueleto de carregamento (.esqueleto). Só declarações. */
function vazioHTML(titulo, frase, acao, mini) {
  return '<div class="vazio' + (mini ? ' mini' : '') + '"><span class="orn" aria-hidden="true">❦</span><div class="tx"><h3>' + titulo + '</h3><p>' + frase + '</p></div>' + (acao || '') + '</div>';
}
function esqueletoHTML(n) {
  return '<div class="esqueleto" role="status" aria-busy="true"><span class="sr">Carregando…</span>' + '<i></i>'.repeat(n || 3) + '</div>';
}

/* ---------- Estado de vida ---------- */
const ESTADOS = [['solteiro', 'Solteiro'], ['namorando', 'Namorando'], ['casado', 'Casado'], ['discernimento', 'Discernimento vocacional (sacerdócio)']];
const estadoDeVida = () => { const e = store.get('estado', ''); return ESTADOS.some(x => x[0] === e) ? e : ''; };

/* ---------- Bíblia: capítulos por livro (cânon católico de 73 livros) ----------
   Tabela [abreviatura, nome, nº de capítulos, seção]. Numeração da Vulgata e das edições católicas tradicionais
   (Ave-Maria, Matos Soares, Ignatius RSV-2CE), com todos os acréscimos deuterocanônicos:
   Ester com 16 capítulos (os acréscimos gregos vêm em 10,4–16,24), Daniel com 14 (Susana = 13; Bel e o Dragão = 14),
   Joel com 3 e Malaquias com 4. Edições que seguem a numeração hebraica (por exemplo a Pastoral) dão Joel 4 e
   Malaquias 3, e juntam os acréscimos de Ester ao texto: o total de capítulos é o mesmo.
   Salmos: 150, pela numeração da Vulgata, com a hebraica entre parênteses. Total: 1074 (AT) + 260 (NT) = 1334.
   Conferido por tools/testes/biblia.js. */
const BIB_SECOES = { pent: 'Pentateuco', hist: 'Livros históricos', sap: 'Livros poéticos e sapienciais', prof: 'Profetas', ev: 'Evangelhos', nt: 'Atos, Cartas e Apocalipse' };
const BIB_LIVROS = [
  ['Gn', 'Gênesis', 50, 'pent'], ['Ex', 'Êxodo', 40, 'pent'], ['Lv', 'Levítico', 27, 'pent'], ['Nm', 'Números', 36, 'pent'], ['Dt', 'Deuteronômio', 34, 'pent'],
  ['Js', 'Josué', 24, 'hist'], ['Jz', 'Juízes', 21, 'hist'], ['Rt', 'Rute', 4, 'hist'], ['1Sm', '1 Samuel', 31, 'hist'], ['2Sm', '2 Samuel', 24, 'hist'],
  ['1Rs', '1 Reis', 22, 'hist'], ['2Rs', '2 Reis', 25, 'hist'], ['1Cr', '1 Crônicas', 29, 'hist'], ['2Cr', '2 Crônicas', 36, 'hist'], ['Esd', 'Esdras', 10, 'hist'],
  ['Ne', 'Neemias', 13, 'hist'], ['Tb', 'Tobias', 14, 'hist'], ['Jt', 'Judite', 16, 'hist'], ['Est', 'Ester', 16, 'hist'], ['1Mc', '1 Macabeus', 16, 'hist'], ['2Mc', '2 Macabeus', 15, 'hist'],
  ['Jó', 'Jó', 42, 'sap'], ['Sl', 'Salmos', 150, 'sap'], ['Pr', 'Provérbios', 31, 'sap'], ['Ecl', 'Eclesiastes', 12, 'sap'], ['Ct', 'Cântico dos Cânticos', 8, 'sap'],
  ['Sb', 'Sabedoria', 19, 'sap'], ['Eclo', 'Eclesiástico (Sirácida)', 51, 'sap'],
  ['Is', 'Isaías', 66, 'prof'], ['Jr', 'Jeremias', 52, 'prof'], ['Lm', 'Lamentações', 5, 'prof'], ['Br', 'Baruc', 6, 'prof'], ['Ez', 'Ezequiel', 48, 'prof'],
  ['Dn', 'Daniel', 14, 'prof'], ['Os', 'Oseias', 14, 'prof'], ['Jl', 'Joel', 3, 'prof'], ['Am', 'Amós', 9, 'prof'], ['Ab', 'Abdias', 1, 'prof'],
  ['Jn', 'Jonas', 4, 'prof'], ['Mq', 'Miqueias', 7, 'prof'], ['Na', 'Naum', 3, 'prof'], ['Hc', 'Habacuc', 3, 'prof'], ['Sf', 'Sofonias', 3, 'prof'],
  ['Ag', 'Ageu', 2, 'prof'], ['Zc', 'Zacarias', 14, 'prof'], ['Ml', 'Malaquias', 4, 'prof'],
  ['Mt', 'Mateus', 28, 'ev'], ['Mc', 'Marcos', 16, 'ev'], ['Lc', 'Lucas', 24, 'ev'], ['Jo', 'João', 21, 'ev'],
  ['At', 'Atos dos Apóstolos', 28, 'nt'], ['Rm', 'Romanos', 16, 'nt'], ['1Co', '1 Coríntios', 16, 'nt'], ['2Co', '2 Coríntios', 13, 'nt'], ['Gl', 'Gálatas', 6, 'nt'],
  ['Ef', 'Efésios', 6, 'nt'], ['Fl', 'Filipenses', 4, 'nt'], ['Cl', 'Colossenses', 4, 'nt'], ['1Ts', '1 Tessalonicenses', 5, 'nt'], ['2Ts', '2 Tessalonicenses', 3, 'nt'],
  ['1Tm', '1 Timóteo', 6, 'nt'], ['2Tm', '2 Timóteo', 4, 'nt'], ['Tt', 'Tito', 3, 'nt'], ['Fm', 'Filêmon', 1, 'nt'], ['Hb', 'Hebreus', 13, 'nt'],
  ['Tg', 'Tiago', 5, 'nt'], ['1Pd', '1 Pedro', 5, 'nt'], ['2Pd', '2 Pedro', 3, 'nt'], ['1Jo', '1 João', 5, 'nt'], ['2Jo', '2 João', 1, 'nt'],
  ['3Jo', '3 João', 1, 'nt'], ['Jd', 'Judas', 1, 'nt'], ['Ap', 'Apocalipse', 22, 'nt']
];
const BIB_SL = BIB_LIVROS.findIndex(l => l[0] === 'Sl');

/* Salmos: número da Vulgata -> número(s) hebraico(s). 1–8 e 148–150 coincidem. */
function slHeb(v) {
  if (v <= 8 || v >= 148) return String(v);
  if (v === 9) return '9–10';
  if (v <= 112) return String(v + 1);
  if (v === 113) return '114–115';
  if (v === 114) return '116,1–9';
  if (v === 115) return '116,10–19';
  if (v <= 145) return String(v + 1);
  return v === 146 ? '147,1–11' : '147,12–20';
}
const bibRot = (i, c) => i === BIB_SL ? (slHeb(c) === String(c) ? String(c) : c + ' (' + slHeb(c) + ')') : String(c);
/* Lista de todos os capítulos, em ordem canônica: [livro, capítulo] */
function bibCapitulos() { const o = []; BIB_LIVROS.forEach((l, i) => { for (let c = 1; c <= l[2]; c++) o.push([i, c]); }); return o; }
/* Texto de uma lista de capítulos seguidos, por exemplo "Gênesis 49–50; Êxodo 1–2" */
function bibRef(caps) {
  const grupos = [];
  caps.forEach(([i, c]) => { const g = grupos[grupos.length - 1]; if (g && g.i === i && g.b === c - 1) { g.b = c; } else grupos.push({ i, a: c, b: c }); });
  return grupos.map(g => BIB_LIVROS[g.i][1] + ' ' + (g.a === g.b ? bibRot(g.i, g.a) : bibRot(g.i, g.a) + '–' + bibRot(g.i, g.b))).join('; ');
}
const BIB_PLANOS = [['historia', 'História da salvação'], ['ano', 'Ordem da Bíblia'], ['evangelhos', 'Evangelhos em 90 dias']];   /* a tela e os dois planos novos estão em biblia.js; 'ano' = ordem do cânon, o plano antigo */
/* Cada dia: { ref, caps }. Evangelhos: 89 capítulos, um por dia, e o dia 90 é de recapitulação.
   'ano' ("Ordem da Bíblia"): os 1334 capítulos em ordem canônica, repartidos igualmente em 365 dias (3 ou 4 por dia); fica para quem já começou por ele.
   O plano principal, "História da salvação" (3 leituras por dia, equilibradas em palavras), vem de data/biblia.json e é montado em biblia.js. */
function bibPlano(id) {
  const todos = bibCapitulos();
  if (id === 'evangelhos') {
    const caps = todos.filter(([i]) => BIB_LIVROS[i][3] === 'ev');
    const dias = caps.map(c => ({ ref: bibRef([c]), caps: [c] }));
    dias.push({ ref: '', caps: [], nota: 'Dia de recapitulação: releia o Evangelho que mais lhe falou e agradeça.' });
    return dias;
  }
  const N = todos.length, dias = [];
  for (let d = 0; d < 365; d++) { const caps = todos.slice(Math.floor(d * N / 365), Math.floor((d + 1) * N / 365)); dias.push({ ref: bibRef(caps), caps }); }
  return dias;
}

/* ---------- Catálogo de livros e estante ---------- */
const FM_CATALOGO = [
  { id: 'imitacao', t: 'Imitação de Cristo', a: 'Tomás de Kempis', uso: 'Leitura espiritual do dia (aba Hoje).' },
  { id: 'confissoes', t: 'Confissões', a: 'Santo Agostinho', uso: 'Trilha Vida interior.' },
  { id: 'filoteia', t: 'Filoteia (Introdução à Vida Devota)', a: 'São Francisco de Sales', uso: 'Trilhas Vida interior e Combate espiritual; castidade (parte III, 12–13).' },
  { id: 'combate', t: 'O Combate Espiritual', a: 'Lourenço Scupoli', uso: 'Trilha Combate espiritual.' },
  { id: 'montfort', t: 'Tratado da Verdadeira Devoção', a: 'São Luís Maria Grignion de Montfort', uso: 'Consagração a Nossa Senhora (aba Devoções).' },
  { id: 'segredo', t: 'O Segredo Admirável do Santíssimo Rosário', a: 'São Luís Maria Grignion de Montfort', uso: 'Santo Rosário (indicação de leitura).' },
  { id: 'gloriasm', t: 'Glórias de Maria', a: 'Santo Afonso de Ligório', uso: 'Devoção a Nossa Senhora (indicação de leitura).' },
  { id: 'morte', t: 'Preparação para a Morte', a: 'Santo Afonso de Ligório', uso: 'Leitura espiritual (indicação), sobretudo em novembro.' },
  { id: 'cristovida', t: 'Cristo, Vida da Alma', a: 'Dom Columba Marmion', uso: 'Vida interior e liturgia (indicação de leitura).' },
  { id: 'almaapostolado', t: 'A Alma de Todo Apostolado', a: 'Dom Jean-Baptiste Chautard', uso: 'Sugestão para quem discerne a vocação.' },
  { id: 'abandono', t: 'O Abandono à Providência Divina', a: 'Pe. Jean-Pierre de Caussade', uso: 'Leitura espiritual (indicação).' },
  { id: 'perfeicao', t: 'Caminho de Perfeição', a: 'Santa Teresa de Jesus', uso: 'Oração e vida interior (indicação de leitura).' },
  { id: 'roma', t: 'Todos os caminhos levam a Roma', a: 'Scott e Kimberly Hahn', uso: 'Trilha Fundamentos.' },
  { id: 'banquete', t: 'O Banquete do Cordeiro', a: 'Scott Hahn', uso: 'Trilha Missa.' },
  { id: 'tentacoes', t: 'Tratado das Tentações', a: '', uso: 'Trilha Combate espiritual. Autor e edição: confira no seu exemplar.' },
  { id: 'desanimo', t: 'Tratado do Desânimo', a: '', uso: 'Trilha Combate espiritual. Autor e edição: confira no seu exemplar.' },
  { id: 'b-pastoral', t: 'Bíblia Pastoral (Paulus)', a: '', biblia: true, uso: 'Plano bíblico.' },
  { id: 'b-ignatius', t: 'Ignatius Catholic Study Bible (RSV-2CE)', a: '', biblia: true, uso: 'Plano bíblico.' },
  { id: 'b-matos', t: 'Bíblia Matos Soares', a: '', biblia: true, uso: 'Plano bíblico.' },
  { id: 'b-avemaria', t: 'Bíblia Ave-Maria', a: '', biblia: true, uso: 'Plano bíblico.' }
];
const fmCat = id => FM_CATALOGO.find(x => x.id === id);
const fmEstante = () => { const e = store.get('estante', []); return Array.isArray(e) ? e.filter(x => x && typeof x === 'object' && typeof x.id === 'string') : []; };
const fmTem = id => fmEstante().some(x => x.id === id);

const FM_SUGESTOES = {
  casado: ['Filoteia, de São Francisco de Sales: os capítulos da parte III dedicados aos casados.', 'Encíclica Casti Connubii (Pio XI, 1930), sobre o matrimônio cristão.'],
  namorando: ['Filoteia, de São Francisco de Sales, parte III: os capítulos sobre as amizades e sobre a castidade.'],
  discernimento: ['Encíclica Ad Catholici Sacerdotii (Pio XI, 1935), sobre o sacerdócio católico.', 'A Alma de Todo Apostolado, de Dom Chautard.', 'Uma vida do Santo Cura d\'Ars (São João Maria Vianney).'],
  solteiro: ['Imitação de Cristo, de Tomás de Kempis.', 'Filoteia, de São Francisco de Sales.']
};

/* ---------- Trilhas: um capítulo por dia, quando puder; nenhum contador de dias ---------- */
const FM_ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII'];
const fmSeq = (n, f) => Array.from({ length: n }, (_, i) => f(i + 1));
/* Filoteia: parte I = 24 capítulos, parte II = 21, parte III = 41 (edição portuguesa de 1784, que segue a francesa). Confissões: 13 livros.
   Nos demais livros a divisão varia conforme a edição: um campo livre, "capítulo onde parei". */
const FM_TRILHAS = [
  { id: 'interior', nome: 'Vida interior', desc: 'A Filoteia (partes I e II) e depois as Confissões.', etapas: [
    { liv: 'filoteia', rot: 'Filoteia, partes I e II', caps: fmSeq(24, n => 'Filoteia, parte I, capítulo ' + n).concat(fmSeq(21, n => 'Filoteia, parte II, capítulo ' + n)) },
    { liv: 'confissoes', rot: 'Confissões, de Santo Agostinho', caps: fmSeq(13, n => 'Confissões, livro ' + FM_ROMANOS[n - 1]) }] },
  { id: 'missa', nome: 'Missa', desc: 'O Banquete do Cordeiro e depois o Ordinário no Missal do app.', etapas: [
    { liv: 'banquete', rot: 'O Banquete do Cordeiro' },
    { rot: 'O Ordinário da Missa, no Missal do app', link: '#missa', linkT: 'Abrir o Missal' }] },
  { id: 'fundamentos', nome: 'Fundamentos', desc: 'Todos os caminhos levam a Roma e depois o Catecismo.', etapas: [
    { liv: 'roma', rot: 'Todos os caminhos levam a Roma' },
    { rot: 'Catecismo Maior de São Pio X, no app', link: '#formacao/catecismo', linkT: 'Abrir o Catecismo' }] },
  { id: 'combate', nome: 'Combate espiritual', desc: 'Livros para os dias de luta; a Filoteia aqui entra só nos capítulos sobre a castidade.', etapas: [
    { liv: 'combate', rot: 'O Combate Espiritual' },
    { liv: 'tentacoes', rot: 'Tratado das Tentações' },
    { liv: 'desanimo', rot: 'Tratado do Desânimo' },
    { liv: 'filoteia', rot: 'Filoteia, parte III, capítulos 12 e 13', caps: ['Filoteia, parte III, capítulo 12', 'Filoteia, parte III, capítulo 13'] }] }
];
/* Estado da trilha. Quem começou a "Vida interior" quando ela contava 22 capítulos na parte I (sem a marca `n`)
   e já estava na parte II continua no mesmo capítulo: a posição anda os 2 que faltavam. */
function fmLerTrilha(id) {
  const st = store.get('trilha:' + id, null);
  if (st && !st.n) { if (id === 'interior' && st.e === 0 && st.c >= 22) st.c += 2; st.n = 1; }
  return st;
}
const fmEtapaOk = e => !e.liv || fmTem(e.liv);
function fmProximaEtapa(tr, de) { for (let i = de; i < tr.etapas.length; i++) if (fmEtapaOk(tr.etapas[i])) return i; return -1; }
/* Passa o estado da trilha à etapa seguinte disponível (ou ao fim) */
function fmEtapaSeguinte(tr, st) {
  const p = fmProximaEtapa(tr, st.e + 1);
  if (p < 0) { st.fim = true; } else { st.e = p; st.c = 0; st.livre = ''; }
  return st;
}

/* ---------- Mestres: fichas redigidas pelo app, sem citações ---------- */
/* [id, nome, datas, vida, obras, por onde começar, direitos] */
const FM_MESTRES = [
  ['Clássicos', [
    ['crisostomo', 'São João Crisóstomo', 'c. 347–407', 'Nascido em Antioquia, ali foi ordenado sacerdote e ficou conhecido pela pregação; Crisóstomo quer dizer “boca de ouro”. Feito bispo de Constantinopla em 398, foi deposto e exilado, e morreu no exílio. É Doutor da Igreja.', ['Sobre o Sacerdócio', 'Homilias sobre o Evangelho de São Mateus'], 'Uma homilia sobre São Mateus por vez.', 'Texto antigo em domínio público; as traduções recentes podem ser protegidas. Só indicação.', null, [['Obras em inglês, com Sobre o Sacerdócio (CCEL)', 'https://ccel.org/ccel/schaff/npnf109']]],
    ['agostinho', 'Santo Agostinho', '354–430', 'Nascido em Tagaste, no norte da África, foi professor de retórica e andou anos longe da fé. Converteu-se em Milão, sob a pregação de Santo Ambrósio e as orações de Santa Mônica, sua mãe, e foi batizado em 387. Bispo de Hipona desde os anos 390, escreveu contra os erros do seu tempo. É Doutor da Igreja.', ['Confissões', 'A Cidade de Deus', 'Sobre a Trindade', 'Comentários aos Salmos'], 'As Confissões, a começar pelo livro I.', 'Texto antigo em domínio público; muitas traduções recentes são protegidas. Só indicação.'],
    ['bernardo', 'São Bernardo de Claraval', '1090–1153', 'Entrou no mosteiro de Cister por volta de 1112 e em 1115 foi enviado a fundar o de Claraval, do qual foi abade. Homem de oração, foi também muito ouvido na Igreja do seu tempo. É Doutor da Igreja.', ['Sobre o Amor de Deus', 'Sermões sobre o Cântico dos Cânticos', 'Sobre a Consideração (escrito ao Papa Eugênio III)'], 'Sobre o Amor de Deus, que é curto.', 'Texto antigo em domínio público; as traduções recentes podem ser protegidas. Só indicação.', null, [['Sobre o Amor de Deus, em inglês (CCEL)', 'https://www.ccel.org/ccel/bernard/loving_god.html']]],
    ['tomas', 'Santo Tomás de Aquino', '1225–1274', 'Frade dominicano, estudou em Nápoles, Paris e Colônia, com Santo Alberto Magno, e ensinou em Paris e na Itália. Uniu a fé e a razão numa síntese que a Igreja recomenda como guia seguro. Morreu a caminho do Concílio de Lyon. É o Doutor Angélico.', ['Suma Teológica', 'Suma contra os Gentios', 'Questões Disputadas', 'Exposição do Credo e do Pai-Nosso', 'Hinos eucarísticos'], 'Os comentários ao Credo e ao Pai-Nosso e, depois, a Suma Teológica, uma questão por vez.', 'Texto latino em domínio público; as edições em português dependem do tradutor. Só indicação.'],
    ['kempis', 'Tomás de Kempis', 'c. 1380–1471', 'Cônego regular de Santo Agostinho, viveu a maior parte da vida num mosteiro nos Países Baixos, copiando livros, ensinando noviços e rezando. Pertence ao movimento da devoção moderna, de oração simples e vida interior.', ['Imitação de Cristo (quatro livros)'], 'O livro I, em pequenas doses, um capítulo por dia (o app indica o capítulo do dia).', 'Obra antiga em domínio público; o app traz inteira uma tradução portuguesa de 1848.', null, [['Ler a Imitação de Cristo', '#formacao/imitacao']]],
    ['sales', 'São Francisco de Sales', '1567–1622', 'Nobre de Saboia, deixou a carreira de advogado para ser sacerdote e foi bispo de Genebra, com sede em Annecy. Ensinou que a santidade é para todos os estados de vida. Com Santa Joana de Chantal fundou a Visitação. É Doutor da Igreja.', ['Introdução à Vida Devota (Filoteia)', 'Tratado do Amor de Deus'], 'A Filoteia, parte I.', 'Original em domínio público; as edições em português variam. Só indicação.'],
    ['vieira', 'Pe. Antônio Vieira', '1608–1697', 'Nascido em Lisboa, veio menino para a Bahia e entrou na Companhia de Jesus em 1623. Pregou no Brasil e em Portugal. Seus sermões são um marco da língua portuguesa. Morreu na Bahia.', ['Sermões', 'Cartas'], 'O Sermão da Sexagésima, sobre a arte de pregar a palavra de Deus.', 'Texto antigo em domínio público; as edições modernas variam.', null, [['Trechos para ler aqui', '#formacao/pregacoes'], ['Sermão da Sexagésima, inteiro (Wikisource)', 'https://pt.wikisource.org/wiki/Serm%C3%A3o_da_Sexag%C3%A9sima']]],
    ['bernardes', 'Pe. Manuel Bernardes', '1644–1710', 'Sacerdote de Lisboa, entrou em 1674 na Congregação do Oratório, onde foi mestre de noviços. Escreveu livros de meditação e de exemplos.', ['Nova Floresta', 'Luz e Calor', 'Exercícios Espirituais', 'Os Últimos Fins do Homem'], 'Alguns trechos da Nova Floresta.', 'Texto antigo em domínio público; as edições modernas variam.', null, [['Trechos para ler aqui', '#formacao/pregacoes'], ['Nova Floresta e outros, em antologia antiga', 'https://archive.org/details/novaflorestaesti01bernuoft']]],
    ['montfort', 'São Luís Maria Grignion de Montfort', '1673–1716', 'Sacerdote bretão e missionário popular no oeste da França, pregou sobretudo missões e o Santo Rosário. Fundou a Companhia de Maria e as Filhas da Sabedoria. Sua doutrina da consagração a Nossa Senhora marcou a devoção mariana dos séculos seguintes.', ['Tratado da Verdadeira Devoção à Santíssima Virgem', 'O Segredo de Maria', 'O Segredo Admirável do Santíssimo Rosário', 'O Amor da Sabedoria Eterna'], 'O Segredo de Maria, que é curto, e depois o Tratado. A consagração de 33 dias está na aba Devoções.', 'Original em domínio público; as edições em português variam. Só indicação.'],
    ['afonso', 'Santo Afonso Maria de Ligório', '1696–1787', 'Napolitano e advogado, tornou-se sacerdote, missionário dos pobres e fundador dos Redentoristas. Foi bispo de Sant\'Agata dei Goti e é Doutor da Igreja e patrono dos confessores e moralistas. Escreveu para o povo, de modo simples e prático.', ['Glórias de Maria', 'Preparação para a Morte', 'Visitas ao Santíssimo Sacramento', 'A Prática do Amor a Jesus Cristo', 'Teologia Moral'], 'As Visitas ao Santíssimo Sacramento ou a Preparação para a Morte.', 'Original em domínio público; as edições em português variam. Só indicação.'],
    ['scupoli', 'Lourenço Scupoli', 'c. 1530–1610', 'Clérigo regular teatino, natural de Otranto, na Itália. Escreveu um pequeno livro sobre a luta interior, que foi muito apreciado por São Francisco de Sales e acompanhou gerações de leitores.', ['O Combate Espiritual'], 'O próprio Combate Espiritual, em poucos capítulos por vez.', 'Original em domínio público; as edições em português variam. Só indicação.'],
    ['teresa', 'Santa Teresa de Jesus', '1515–1582', 'Carmelita de Ávila, na Espanha, reformou o Carmelo e fundou o convento de São José (1562). Mulher de oração e de ação, escreveu por obediência aos seus confessores. É Doutora da Igreja.', ['Livro da Vida', 'Caminho de Perfeição', 'Castelo Interior (As Moradas)', 'Livro das Fundações'], 'O Caminho de Perfeição.', 'Original em domínio público; as edições em português variam. Só indicação.'],
    ['joao-cruz', 'São João da Cruz', '1542–1591', 'Carmelita descalço, colaborou com Santa Teresa na reforma do Carmelo masculino. Foi preso pelos próprios irmãos e escreveu seus poemas no cárcere. Poeta e mestre da vida espiritual, é Doutor da Igreja.', ['Subida do Monte Carmelo', 'Noite Escura', 'Cântico Espiritual', 'Chama Viva de Amor'], 'Os escritos curtos e os poemas, antes das obras maiores, de preferência com um diretor espiritual.', 'Original em domínio público; as edições em português variam. Só indicação.'],
    ['inacio', 'Santo Inácio de Loyola', '1491–1556', 'Soldado basco ferido em Pamplona, converteu-se durante a convalescença, lendo a vida de Cristo e dos santos. Em Manresa reuniu a experiência que daria nos Exercícios Espirituais. Fundou a Companhia de Jesus, aprovada em 1540.', ['Exercícios Espirituais', 'Autobiografia', 'Constituições'], 'O Princípio e Fundamento dos Exercícios; os Exercícios completos se fazem com um diretor.', 'Original em domínio público; as edições em português variam. Só indicação.'],
    ['vianney', 'São João Maria Vianney (Cura d\'Ars)', '1786–1859', 'Pároco de Ars, na França, durante quarenta anos. Passava longas horas no confessionário, vivia em penitência discreta e rezava pelas almas da paróquia. É o padroeiro dos párocos.', ['Não deixou livros; há coletâneas de seus sermões e catecismos'], 'Uma boa biografia, para ver o sacerdócio vivido.', 'Depende da edição. Só indicação.']
  ]],
  ['Mestres modernos', [
    ['gueranger', 'Dom Prosper Guéranger', '1805–1875', 'Abade de Solesmes, restaurou a vida beneditina na França e promoveu a liturgia romana. Quis que os fiéis rezassem com a Igreja, ao ritmo do ano litúrgico.', ['O Ano Litúrgico (vários volumes)', 'Institutions liturgiques'], 'O volume do tempo litúrgico em que estiver, por exemplo o do Advento ou o da Quaresma.', 'Original em domínio público; as edições em português variam. Só indicação.'],
    ['bosco', 'São João Bosco', '1815–1888', 'Nascido perto de Castelnuovo d\'Asti, no Piemonte. Ordenado sacerdote em 1841, dedicou-se em Turim aos rapazes pobres. Fundou os Salesianos (1859) e, com Santa Maria Domingas Mazzarello, as Filhas de Maria Auxiliadora (1872). Foi canonizado em 1934.', ['O Jovem Instruído', 'Memórias do Oratório'], 'As Memórias do Oratório, em que ele conta a própria obra.', 'Originais em domínio público; as edições em português variam. Só indicação.'],
    ['marmion', 'Dom Columba Marmion', '1858–1923', 'Irlandês, monge e depois abade de Maredsous, na Bélgica. Foi diretor espiritual de muitas almas, leigas e religiosas, e ensinou a vida cristã a partir do mistério de Cristo e da liturgia. Foi beatificado em 2000.', ['Cristo, Vida da Alma', 'Cristo nos seus Mistérios', 'Cristo, Ideal do Sacerdote', 'Cristo, Ideal do Monge'], 'Cristo, Vida da Alma.', 'Original em domínio público; as traduções recentes podem ser protegidas. Só indicação.'],
    ['chautard', 'Dom Jean-Baptiste Chautard', '1858–1935', 'Monge trapista, abade de Sept-Fons, na França. Escreveu para sacerdotes e leigos ativos, lembrando que o apostolado só dá fruto quando nasce da vida interior e da oração.', ['A Alma de Todo Apostolado'], 'O próprio livro, principalmente a primeira parte.', 'Original em domínio público; as traduções recentes podem ser protegidas. Só indicação.'],
    ['tanquerey', 'Pe. Adolphe Tanquerey', '1854–1932', 'Sacerdote sulpiciano francês, professor de teologia nos seminários. Reuniu numa exposição clara a teologia da vida espiritual, para o estudo e para a direção das almas.', ['Compêndio de Teologia Ascética e Mística', 'Manuais de Teologia Dogmática e Moral'], 'O Compêndio de Teologia Ascética e Mística, pelos capítulos sobre os princípios da vida espiritual.', 'Original em domínio público; as edições em português variam. Só indicação.'],
    ['caussade', 'Pe. Jean-Pierre de Caussade', '1675–1751', 'Jesuíta francês, pregador e diretor de almas, orientou as religiosas da Visitação de Nancy. Suas conferências foram reunidas depois da sua morte e se tornaram um clássico da confiança em Deus.', ['O Abandono à Providência Divina'], 'O próprio livro, algumas páginas por dia.', 'Original em domínio público; as edições em português variam. Só indicação.'],
    ['garrigou', 'Pe. Réginald Garrigou-Lagrange', '1877–1964', 'Dominicano francês, professor no Angelicum, em Roma, durante décadas. Foi um dos grandes tomistas do século XX e ensinou a unir a teologia e a vida de oração.', ['As Três Idades da Vida Interior', 'Deus: Sua Existência e Sua Natureza', 'A Providência'], 'Uma obra de cada vez, com calma; é leitura de estudo.', 'Obra protegida. Só indicação.']
  ]],
  ['Tradição recente', [
    ['lefebvre', 'Dom Marcel Lefebvre', '1905–1991', 'Arcebispo francês, missionário na África e fundador da Fraternidade Sacerdotal São Pio X (1970). Defendeu a Missa tradicional e a doutrina anterior às reformas do Concílio Vaticano II. Em 30 de junho de 1988 consagrou quatro bispos da Fraternidade sem mandato pontifício, ato que a Santa Sé declarou cismático e puniu com excomunhão.', ['Itinéraire spirituel', 'Lettre ouverte aux catholiques perplexes (1985)', 'Ils l\'ont découronné (1987)'], 'Os livros de espiritualidade e de doutrina, antes dos escritos de controvérsia.', 'Obra protegida. Só indicação de livros.', [['Sermões', 'Dom Lefebvre sermão'], ['Conferências legendadas', 'Dom Lefebvre conferência legendado']]],
    ['castromayer', 'Dom Antônio de Castro Mayer', '1904–1991', 'Bispo de Campos (RJ) de 1949 a 1981, zelou pela liturgia e pela doutrina tradicionais em sua diocese. Em 1988 foi co-consagrante dos quatro bispos da Fraternidade São Pio X, sem mandato pontifício. Do clero da União Sacerdotal São João Maria Vianney, que ele apoiou, nasceu a Administração Apostólica Pessoal São João Maria Vianney, erigida em 2002 e em plena comunhão com Roma.', ['Cartas pastorais e instruções ao clero e aos fiéis'], 'Uma biografia ou as cartas pastorais, buscadas em publicações da Administração Apostólica.', 'Obra protegida. Só indicação.'],
    ['wagner', 'Pe. Leonardo Wagner', 'Administração Apostólica São João Maria Vianney', 'Sacerdote ligado à Administração Apostólica Pessoal São João Maria Vianney, em Campos (RJ), que celebra a Missa tradicional em plena comunhão com Roma.', ['Pregações e aulas em vídeo'], 'Uma pregação curta, em vídeo.', 'Conteúdo do próprio autor. Só indicação.', [['Vídeos', 'Padre Leonardo Wagner'], ['Administração Apostólica', 'Administração Apostólica São João Maria Vianney Missa']]],
    ['paulo', 'Pe. Paulo Ricardo', 'Arquidiocese de Cuiabá', 'Sacerdote brasileiro conhecido pelos cursos e pregações de formação católica na internet.', ['Cursos e pregações em vídeo'], 'Um curso curto, em vídeo.', 'Conteúdo do próprio autor. Só indicação.', [['Vídeos', 'Padre Paulo Ricardo'], ['Sobre a Missa', 'Padre Paulo Ricardo Santa Missa']]]
  ]]
];

/* ---------- Pregações: só links de busca; nada é transcrito ---------- */
const FM_PREG_INST = [
  ['Fraternidade Sacerdotal São Pio X', 'sermão Fraternidade São Pio X'],
  ['Fraternidade Sacerdotal São Pedro', 'sermão Fraternidade São Pedro missa tridentina'],
  ['Instituto do Bom Pastor', 'Instituto do Bom Pastor sermão'],
  ['Administração Apostólica São João Maria Vianney', 'Administração Apostólica São João Maria Vianney homilia'],
  ['Pe. Leonardo Wagner', 'padre leonardo wagner sermão'],
  ['Pe. Paulo Ricardo', 'padre paulo ricardo']
];
const FM_PREG_TEMAS = [
  ['Castidade', 'sermão castidade pureza missa tridentina'],
  ['Família e namoro', 'sermão namoro casamento família missa tridentina'],
  ['Liturgia e Missa', 'explicação da Missa tridentina Missa de sempre'],
  ['História da Igreja', 'história da Igreja aula padre tradicional'],
  ['Teologia moral', 'teologia moral católica aula padre tradicional'],
  ['Vida interior e oração', 'vida interior oração sermão padre missa tridentina'],
  ['Nossa Senhora', 'sermão Nossa Senhora padre missa tridentina']
];

/* ---------- Catecismo de São Pio X: data/catecismo.json, carregado só quando a aba é aberta ----------
   Cada item: { n, parte, capitolo, sezione, domanda, risposta (italiano) ; parte_pt, capitulo_pt, secao_pt, pergunta, resposta (português) }.
   Sem os campos em português, o app mostra o italiano com a nota "tradução em preparo". */
let CAT = null, CAT_PROMESSA = null, CAT_IDX = null, CAT_N = 993;
function carregarCatecismo() {
  if (CAT) return Promise.resolve(CAT);
  if (!CAT_PROMESSA) CAT_PROMESSA = fetch('data/catecismo.json').then(r => { if (!r.ok) throw new Error('catecismo: ' + r.status); return r.json(); })
    .then(d => { CAT = d; CAT_N = d.length; CAT_IDX = null; return d; }).catch(e => { CAT_PROMESSA = null; throw e; });
  return CAT_PROMESSA;
}
const catNorm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const catTemPt = e => !!(e.pergunta && e.resposta);
/* índice (0..N-1) da pergunta do dia, a partir de catIni; null se ainda não começou */
function catDoDia(dt) {
  const ini = store.iso('catIni'); if (!ini) return null;
  const d = diff(fromIso(ini), dt || HOJE());
  return ((d % CAT_N) + CAT_N) % CAT_N;
}
function catBuscar(q) {
  const ws = catNorm(q).split(/\s+/).filter(w => w.length >= 2);
  if (!ws.length || !CAT) return [];
  if (!CAT_IDX) CAT_IDX = CAT.map(e => catNorm([e.domanda, e.risposta, e.pergunta, e.resposta].join(' ')));
  const out = [];
  for (let i = 0; i < CAT.length; i++) if (ws.every(w => CAT_IDX[i].includes(w))) out.push(CAT[i]);
  return out;
}
/* Perguntas do Catecismo de 1905 cuja disciplina difere da do Código de 1917 (jejum de Advento, abstinência aos sábados, idades, núpcias) */
const CAT_DISC_NOTA = 'Disciplina de 1905; o app segue a do Código de 1917 (aba Jejum).';
const CAT_DISC_EUC = 'Disciplina de 1905. O app segue a de Pio XII (Sacram Communionem, 1957): três horas sem alimento sólido nem bebida alcoólica, uma hora sem outra bebida; a água não quebra o jejum. Ver a aba Jejum.';
const CAT_DISC_1905 = {
  474: CAT_DISC_NOTA, 483: CAT_DISC_NOTA, 485: CAT_DISC_NOTA, 487: CAT_DISC_NOTA, 490: CAT_DISC_NOTA, 493: CAT_DISC_NOTA, 494: CAT_DISC_NOTA, 505: CAT_DISC_NOTA,
  628: CAT_DISC_EUC, 633: CAT_DISC_EUC, 634: CAT_DISC_EUC, 635: CAT_DISC_EUC,
  650: 'São Pio X abriu depois a Comunhão frequente e diária a todos os que estejam em estado de graça e tenham reta intenção (decreto Sacra Tridentina Synodus). O conselho do confessor continua recomendado.',
  846: 'Disciplina de 1905: os graus do impedimento mudaram depois. Em caso concreto, pergunte ao pároco.'
};
const catDisc1905 = n => Object.prototype.hasOwnProperty.call(CAT_DISC_1905, n);
const catDiscNota = n => CAT_DISC_1905[n] || '';
function catEntradaHTML(e, ctx) {
  const lang = store.get('catLang', 'pt') === 'it' ? 'it' : 'pt', pt = catTemPt(e), usaPt = lang === 'pt' && pt;
  const q = usaPt ? e.pergunta : e.domanda, r = usaPt ? e.resposta : e.risposta;
  return `<div class="cat-q"><div class="meta"><span class="rubrica cat-n"><span class="sr">nº </span>${e.n}</span>${lang === 'pt' && !pt ? '<span class="small muted">tradução em preparo</span>' : ''}</div>
    ${ctx ? `<p class="small muted">${esc(catRotulo(e, 'parte') + (e.capitolo ? ' · ' + catRotulo(e, 'capitolo') : ''))}</p>` : ''}
    <p${usaPt ? '' : ' lang="it"'}><b>${esc(q)}</b></p><p class="ptext"${usaPt ? '' : ' lang="it"'}>${esc(r)}</p>${catDisc1905(e.n) ? `<p class="small muted"><i>${esc(catDiscNota(e.n))}</i></p>` : ''}</div>`;
}
function catRotulo(e, campo) {
  const lang = store.get('catLang', 'pt') === 'it' ? 'it' : 'pt';
  const it = campo === 'parte' ? e.parte : campo === 'capitolo' ? e.capitolo : e.sezione;
  const pt = campo === 'parte' ? e.parte_pt : campo === 'capitolo' ? e.capitulo_pt : e.secao_pt;
  return (lang === 'pt' && pt) ? pt : (it || '');
}
/* partes e capítulos, na ordem do livro: [{ rot, caps: [{ rot, itens: [entradas] }] }] */
function catEstrutura() {
  const partes = [];
  CAT.forEach(e => {
    let p = partes.find(x => x.chave === e.parte); if (!p) { p = { chave: e.parte, ref: e, caps: [] }; partes.push(p); }
    const ck = e.capitolo || '';
    let c = p.caps.find(x => x.chave === ck); if (!c) { c = { chave: ck, ref: e, itens: [] }; p.caps.push(c); }
    c.itens.push(e);
  });
  return partes;
}

/* ---------- Tela: estado ---------- */
const FM_PARTES = [['catecismo', 'Catecismo'], ['leituras', 'Leituras'], ['mestres', 'Mestres'], ['pregacoes', 'Pregações']];
const FM = { catalogo: false, novo: { t: '', a: '' }, msg: '', conf: null, catParte: 0, catCap: 0, catPag: 25, catBusca: '', ligado: false };
const fmPoeMsg = m => { FM.msg = m; };

function fmFoco(sel) { if (!sel) return; const el = document.querySelector(sel); if (el) el.focus(); }
function fmRedesenhar(foco) { renderFormacao(); fmFoco(foco); }

/* ---------- Catecismo: HTML ---------- */
function fmCatecismoHTML() {
  const lang = store.get('catLang', 'pt') === 'it' ? 'it' : 'pt';
  const topo = `<div class="stack"><h2>Catecismo Maior de São Pio X (1905)</h2>
    <p class="muted">A doutrina cristã em perguntas e respostas.</p></div>`;
  const sobre = `<div class="folio larga"><details class="det" data-det="cat-ed"${DET_ABERTOS.has('cat-ed') ? ' open' : ''}><summary>Sobre esta edição</summary><div class="det-corpo"><p class="muted">O texto original é italiano, em domínio público; a tradução para o português é de apoio, feita para este app. O nº é a numeração do app, na ordem do livro, e não a numeração oficial. As normas disciplinares são as de 1905 (jejum de Advento, abstinência também aos sábados, idades do jejum, tempos de núpcias, jejum eucarístico desde a meia-noite). O app segue a disciplina tradicional do Código de 1917, com o jejum eucarístico de Pio XII (1957), explicada na aba Jejum; onde as duas diferem, as perguntas trazem um aviso.</p></div></details></div>`;
  const idioma = `<div class="seg" role="group" aria-label="Idioma do Catecismo" id="catLangSeg"><button type="button" data-act="catlang" data-v="pt" aria-pressed="${lang === 'pt'}">Português</button><button type="button" data-act="catlang" data-v="it" aria-pressed="${lang === 'it'}">Italiano</button></div>`;
  if (!CAT) {
    return topo + `<div class="folio stack" id="catCarga">${FM.catErro ? '<p class="muted" role="status">Não foi possível carregar o Catecismo agora (talvez sem conexão).</p>' : esqueletoHTML(5)}${FM.catErro ? '<div><button type="button" class="btn" data-act="catretry">Tentar de novo</button></div>' : ''}</div>` + FESTAS.estudoHTML() + sobre;
  }
  /* pergunta do dia */
  const idx = catDoDia(), ini = store.iso('catIni');
  const dia = idx === null
    ? `<p class="muted">Uma pergunta por dia, em ordem, a partir da data em que começar. Sem pressa e sem cobrança.</p><div><button type="button" class="btn primario" data-act="catini">Começar hoje</button></div>`
    : `${catEntradaHTML(CAT[idx], true)}
       <p class="small muted">Pergunta do dia, a partir de ${esc(dataCurta(fromIso(ini)) + ' de ' + fromIso(ini).getFullYear())}. Amanhã vem a seguinte.</p>
       <div class="check"><label for="catRot"><input type="checkbox" id="catRot" data-ch="catroteiro" ${store.get('catRoteiro', false) ? 'checked' : ''}><span class="t">Mostrar no roteiro do Hoje</span></label></div>
       <div><button type="button" class="linkbtn" data-act="catini">Recomeçar a partir de hoje</button></div>`;
  /* navegação */
  const est = catEstrutura();
  if (FM.catParte >= est.length) FM.catParte = 0;
  const parte = est[FM.catParte];
  if (FM.catCap >= parte.caps.length) FM.catCap = 0;
  const cap = parte.caps[FM.catCap];
  const itens = cap.itens.slice(0, FM.catPag);
  let secAnt = null;
  const lista = itens.map(e => {
    const sec = catRotulo(e, 'sezione');
    const cab = (sec && sec !== secAnt) ? `<h3 class="cat-sec">${esc(sec)}</h3>` : '';
    secAnt = sec;
    return cab + catEntradaHTML(e, false);
  }).join('');
  const nav = `<div class="folio stack larga"><span class="rubrica">Por parte e capítulo</span>
    <label class="field" for="catParte"><span>Parte</span><select id="catParte" data-ch="catparte">${est.map((p, i) => `<option value="${i}"${i === FM.catParte ? ' selected' : ''}>${esc(catRotulo(p.ref, 'parte'))}</option>`).join('')}</select></label>
    ${parte.caps.length > 1 || parte.caps[0].chave ? `<label class="field" for="catCap"><span>Capítulo</span><select id="catCap" data-ch="catcap">${parte.caps.map((c, i) => `<option value="${i}"${i === FM.catCap ? ' selected' : ''}>${esc(c.chave ? catRotulo(c.ref, 'capitolo') : 'Sem capítulo')}</option>`).join('')}</select></label>` : ''}
    <p class="small muted">${cap.itens.length} pergunta${cap.itens.length === 1 ? '' : 's'} neste ${cap.chave ? 'capítulo' : 'trecho'}.</p>
    <div class="stack" id="catLista">${lista}</div>
    ${cap.itens.length > FM.catPag ? `<div><button type="button" class="btn" data-act="catmais">Mostrar mais</button></div>` : ''}</div>`;
  return topo + `<div class="folio stack"><div class="cab-idioma"><span class="rubrica">Pergunta do dia</span>${idioma}</div>${dia}</div>
    ${FESTAS.estudoHTML()}
    <div class="folio stack"><span class="rubrica">Buscar</span>
      <label class="field" for="catBusca"><span>Palavra (em português ou italiano)</span><input type="search" id="catBusca" maxlength="60" autocomplete="off" value="${esc(FM.catBusca)}"></label>
      <div class="stack" id="catResultados" role="status" aria-live="polite">${fmCatBuscaHTML()}</div></div>` + nav + sobre;
}
function fmCatBuscaHTML() {
  const q = FM.catBusca.trim();
  if (q.length < 2) return '';
  const r = catBuscar(q);
  if (!r.length) return vazioHTML('Nada encontrado', 'Nenhuma pergunta com essa busca. Tente outra palavra, em português ou em italiano.');
  return `<p class="small muted">${r.length} resultado${r.length === 1 ? '' : 's'}${r.length > 30 ? ' (mostrando os 30 primeiros)' : ''}.</p>` + r.slice(0, 30).map(e => catEntradaHTML(e, true)).join('');
}

/* ---------- Leituras: HTML ---------- */
function fmEstanteHTML() {
  const est = fmEstante();
  const itens = est.map(x => {
    const c = x.proprio ? null : fmCat(x.id); if (!x.proprio && !c) return '';
    const t = x.proprio ? x.titulo : c.t, a = x.proprio ? x.autor : c.a, uso = x.proprio ? '' : c.uso;
    return `<li><span><b>${esc(t)}</b>${a ? `<br><span class="small muted">${esc(a)}</span>` : ''}${uso ? `<br><span class="small muted">${esc(uso)}</span>` : ''}</span><button type="button" class="linkbtn" data-act="estrem" data-id="${esc(x.id)}" aria-label="Remover ${esc(t)}">Remover</button></li>`;
  }).join('');
  const cat = FM.catalogo ? `<div class="stack" id="estCatalogo"><span class="rubrica">Livros sugeridos</span>
      <div class="check marca">${FM_CATALOGO.filter(c => !c.biblia).map(c => `<label for="est-${c.id}"><input type="checkbox" id="est-${c.id}" data-ch="estcat" data-id="${c.id}" ${fmTem(c.id) ? 'checked' : ''}><span class="t">${esc(c.t)}<span class="sub">${esc(c.a ? c.a + '. ' : '')}Tenho este livro</span></span></label>`).join('')}</div>
      <span class="rubrica">Minha Bíblia</span>
      <div class="check marca">${FM_CATALOGO.filter(c => c.biblia).map(c => `<label for="est-${c.id}"><input type="checkbox" id="est-${c.id}" data-ch="estcat" data-id="${c.id}" ${fmTem(c.id) ? 'checked' : ''}><span class="t">${esc(c.t)}<span class="sub">Tenho esta Bíblia</span></span></label>`).join('')}</div>
      <form class="stack" id="fNovoLivro" autocomplete="off"><span class="rubrica">Acrescentar outro livro</span>
        <label class="field" for="novoT"><span>Título</span><input type="text" id="novoT" maxlength="120" value="${esc(FM.novo.t)}"></label>
        <label class="field" for="novoA"><span>Autor (se quiser)</span><input type="text" id="novoA" maxlength="80" value="${esc(FM.novo.a)}"></label>
        <p class="small" id="novoMsg" role="status">${esc(FM.msg)}</p>
        <div><button type="submit" class="btn">Acrescentar</button></div></form>
      <div><button type="button" class="btn primario" data-act="estfechar">Pronto</button></div></div>` : '';
  return `<div class="folio stack larga"><span class="rubrica">A minha estante</span>
    ${est.length ? `<ul class="list estante">${itens}</ul>` : vazioHTML('Estante vazia', 'Marque os livros que você tem, e as trilhas de leitura passam a sugerir só esses.')}
    ${FM.catalogo ? '' : `<div><button type="button" class="btn${est.length ? '' : ' primario'}" data-act="estabrir">${est.length ? 'Editar a minha estante' : 'Montar a minha estante'}</button></div>`}
    ${cat}</div>`;
}
function fmTrilhaHTML(tr) {
  const st = fmLerTrilha(tr.id);
  const ativa = st && typeof st === 'object' ? st : null;
  const lista = tr.etapas.map((e, i) => {
    const ok = fmEtapaOk(e);
    let marca = '';
    if (!ok) marca = 'Você não marcou este livro';
    else if (ativa && (ativa.fim || i < ativa.e)) marca = 'feito';
    else if (ativa && i === ativa.e) marca = 'agora';
    return `<li><span>${esc(e.rot)}</span><span class="when">${esc(marca)}</span></li>`;
  }).join('');
  let ctl;
  if (!ativa) {
    ctl = fmProximaEtapa(tr, 0) >= 0
      ? `<div><button type="button" class="btn" data-act="trini" data-id="${tr.id}">Começar a trilha</button></div>`
      : `<p class="small muted">Marque na estante os livros desta trilha para começar.</p>`;
  } else if (ativa.fim) {
    ctl = `<p>Trilha concluída. Deo gratias.</p>`;
  } else {
    const e = tr.etapas[ativa.e];
    if (!e || !fmEtapaOk(e)) {
      ctl = `<p class="small muted">Você não marcou este livro. Marque-o na estante ou passe à etapa seguinte.</p><div><button type="button" class="btn" data-act="trfim" data-id="${tr.id}">Passar à etapa seguinte</button></div>`;
    } else if (e.caps) {
      ctl = `<p>Hoje: <b>${esc(e.caps[ativa.c] || e.caps[e.caps.length - 1])}</b></p><p class="small muted">Capítulo ${Math.min(ativa.c + 1, e.caps.length)} de ${e.caps.length}.</p>
        <div class="row"><button type="button" class="btn primario" data-act="trli" data-id="${tr.id}">Li este capítulo</button>${ativa.c > 0 ? `<button type="button" class="linkbtn" data-act="trvolta" data-id="${tr.id}">Voltar um</button>` : ''}</div>`;
    } else if (e.link) {
      ctl = `<p>Agora: <b>${esc(e.rot)}</b></p><div class="row"><a class="btn" href="${e.link}">${esc(e.linkT)}</a><button type="button" class="btn" data-act="trfim" data-id="${tr.id}">Concluí esta etapa</button></div>`;
    } else {
      ctl = `<p>Agora: <b>${esc(e.rot)}</b></p>
        <label class="field" for="tl-${tr.id}"><span>Capítulo onde parei</span><input type="text" id="tl-${tr.id}" class="trLivre" data-id="${tr.id}" maxlength="80" value="${esc(ativa.livre || '')}"></label>
        <div><button type="button" class="btn" data-act="trfim" data-id="${tr.id}">Terminei este livro</button></div>`;
    }
  }
  const reinicio = ativa ? (FM.conf === 'tr:' + tr.id
    ? `<p class="small">Recomeçar do início? <button type="button" class="linkbtn" data-act="trreset" data-id="${tr.id}">Sim, recomeçar</button> · <button type="button" class="linkbtn" data-act="cancela">Cancelar</button></p>`
    : `<div><button type="button" class="linkbtn" data-act="trconf" data-id="${tr.id}">Recomeçar a trilha</button></div>`) : '';
  return `<div class="folio stack"><h3>${esc(tr.nome)}</h3><p class="muted">${esc(tr.desc)}</p><ul class="list">${lista}</ul>${ctl}${reinicio}</div>`;
}
function fmMinhaBiblia() {
  let b = store.get('minhaBiblia', ''); if (!fmCat(b) || !fmCat(b).biblia) b = '';
  if (!b) { const m = fmEstante().find(x => (fmCat(x.id) || {}).biblia); if (m) b = m.id; }
  return b;
}
const FM_NOTA_BIBLIA = {
  'b-pastoral': 'Na Pastoral, leia o texto bíblico; as notas de rodapé dela são discutidas nos meios tradicionais. Para estudo e notas, prefira uma edição como a Ignatius ou a Matos Soares.',
  'b-ignatius': 'A Ignatius traz notas de estudo e leituras dos Padres; é boa para estudar o trecho do dia.',
  'b-matos': 'Na Matos Soares, as notas são tradicionais. A numeração dos Salmos segue a Vulgata, como neste plano.',
  'b-avemaria': 'Na Ave-Maria, a numeração dos Salmos segue a Vulgata, como neste plano.'
};
function fmBibliaHTML() {
  return `<div class="folio stack larga"><span class="rubrica">Bíblia em um ano</span>
    <p class="muted">Agora tem tela própria: três leituras por dia (história da salvação, Novo Testamento, Salmos e Sabedoria), com páginas e minutos, e o plano acompanha você, não o calendário. Também estão lá a Ordem da Bíblia e os Evangelhos em 90 dias.</p>
    <div><a class="btn primario" href="#biblia">Abrir a Bíblia em um ano</a></div></div>`;
}
/* Onde se está na Imitação de Cristo (o capítulo que o Hoje mostra) */
function fmImitacaoHTML() {
  const c = imitacaoDoDia(HOJE()), op = (n, sel) => Array.from({ length: n }, (_, i) => `<option value="${i + 1}"${i + 1 === sel ? ' selected' : ''}>${i + 1}</option>`).join('');
  return `<div class="folio stack larga"><span class="rubrica">Imitação de Cristo</span><p class="muted small">O capítulo que o Hoje mostra. Se você já está adiante, escolha aqui.</p>
    <div class="row"><label class="field" for="imiLivro"><span>Livro</span><select id="imiLivro" data-ch="imilivro">${op(IMITACAO.length, c.livro)}</select></label>
    <label class="field" for="imiCapitulo"><span>Capítulo</span><select id="imiCapitulo" data-ch="imicap">${op(IMITACAO[c.livro - 1], c.cap)}</select></label></div>
    <div class="row"><a class="btn" href="${Imitacao.rota(c.livro, c.cap)}">Ler o capítulo</a><a class="btn" href="#formacao/imitacao">Sumário</a></div></div>`;
}
function fmLeiturasHTML() {
  const e = estadoDeVida(), sug = e ? FM_SUGESTOES[e] : null;
  return fmEstanteHTML() +
    (sug ? `<div class="folio stack larga"><span class="rubrica">Sugestões para o seu estado de vida</span><ul class="list">${sug.map(s => `<li><span>${esc(s)}</span></li>`).join('')}</ul><p class="small muted">Só indicações de leitura; destes livros, o app traz o texto apenas da Imitação de Cristo.</p></div>` : '') +
    fmImitacaoHTML() +
    `<div class="fio" aria-hidden="true"><span>❦</span></div><span class="rubrica">Trilhas de leitura</span><p class="muted small">Um capítulo por dia, quando puder. Pode parar e retomar sem culpa.</p>` +
    FM_TRILHAS.map(fmTrilhaHTML).join('') + `<div class="fio" aria-hidden="true"><span>❦</span></div>` + fmBibliaHTML();
}

/* O que se aprende com cada mestre (linha da lista) */
const FM_MESTRE_LINHA = {
  'crisostomo': 'O Evangelho pregado para a vida de cada dia.',
  'agostinho': 'A conversão e a sede de Deus.',
  'bernardo': 'O amor a Deus e a oração.',
  'tomas': 'Pensar a fé com ordem e clareza.',
  'kempis': 'A humildade e a vida interior.',
  'sales': 'A devoção de quem vive no mundo.',
  'vieira': 'A palavra de Deus em português clássico.',
  'bernardes': 'Meditar com exemplos e prosa clara.',
  'montfort': 'A consagração a Nossa Senhora.',
  'afonso': 'A oração simples e confiante.',
  'scupoli': 'A luta contra os próprios defeitos.',
  'teresa': 'A oração como trato com Deus.',
  'joao-cruz': 'O desapego e a união com Deus.',
  'inacio': 'O exame de consciência e o discernimento.',
  'vianney': 'A confissão e a santidade de um pároco.',
  'gueranger': 'Rezar com o ano litúrgico.',
  'bosco': 'Formar os jovens com bondade e alegria.',
  'marmion': 'Cristo no centro da vida cristã.',
  'chautard': 'A ação que nasce da oração.',
  'tanquerey': 'A vida espiritual estudada com ordem.',
  'caussade': 'A confiança na Providência.',
  'garrigou': 'As etapas da vida interior.',
  'lefebvre': 'O sacerdócio e a Missa tradicional.',
  'castromayer': 'A doutrina e a liturgia numa diocese.',
  'wagner': 'Pregações e aulas curtas, em vídeo.',
  'paulo': 'A fé explicada em cursos.',
};
/* "Comece por aqui": leitura fácil para um leigo */
const FM_COMECE = [
  ['sales', 'Filoteia, para quem vive no mundo.'],
  ['afonso', 'As Visitas, simples e curtas.'],
  ['vianney', 'Uma boa biografia do Cura d\'Ars.']
];
/* gravuras reaproveitadas de img/santos; as demais vêm de img/mestres (mesmo id do mestre) */
const FM_MESTRE_SANTOS = { agostinho: 'santo-agostinho', teresa: 'santa-teresa', inacio: 'santo-inacio' };
let FM_MESTRE_CRED = null, FM_MESTRE_PEDIDO = false;
function fmMestreGravura(id) {
  if (!FM_MESTRE_CRED) return null;
  const santo = FM_MESTRE_SANTOS[id], c = FM_MESTRE_CRED[santo || id];
  return c ? { src: santo ? `img/santos/${santo}.jpg` : `img/mestres/${id}.jpg`, c } : null;
}
function fmMestreCreditos() {
  if (FM_MESTRE_CRED || FM_MESTRE_PEDIDO) return;
  FM_MESTRE_PEDIDO = true;
  Promise.all([lerCreditos('img/santos/creditos.json'), lerCreditos('img/mestres/creditos.json')]).then(([s, m]) => {
    FM_MESTRE_PEDIDO = false;
    if (!s || !m) return;   /* sem os créditos, a lista fica com as iniciais */
    FM_MESTRE_CRED = Object.assign({}, s, m);
    if (vistaAtual === 'formacao' && store.get('fmParte', 'catecismo') === 'mestres') renderFormacao();
  });
}
/* sem gravura, a inicial do nome (sem o tratamento) ocupa o lugar, sem moldura: a lista fica alinhada */
const fmInicial = nome => String(nome || '').replace(/^(São|Santo|Santa|Pe\.|Dom) /, '').charAt(0);
const fmMestreLetra = letra => `<b class="mst-letra" aria-hidden="true">${esc(letra)}</b>`;
function fmMestreFig(id, nome) {
  const g = fmMestreGravura(id), l = fmInicial(nome);
  return `<span class="mst-fig" data-l="${esc(l)}">${g ? `<img src="${esc(g.src)}" alt="" loading="lazy" decoding="async">` : fmMestreLetra(l)}</span>`;
}

/* ---------- Mestres e Pregações: HTML ---------- */
function fmMestresHTML() {
  fmMestreCreditos();
  const ficha = ([id, nome, datas, vida, obras, comeco, dir, links, textos]) => {
    const g = fmMestreGravura(id);
    return `<details class="folio ficha mst" id="mst-${esc(id)}"><summary>${fmMestreFig(id, nome)}<span class="mst-txt"><span class="nome">${esc(nome)}</span><span class="small muted">${esc(datas)}</span><span class="small mst-linha">${esc(FM_MESTRE_LINHA[id] || '')}</span></span></summary>
    <div class="stack">${g ? `<figure class="mst-estampa"><img src="${esc(g.src)}" alt="${esc(g.c.titulo || nome)}" loading="lazy" decoding="async"><figcaption class="small muted">${esc([g.c.artista, g.c.titulo, g.c.data].filter(Boolean).join(', '))}</figcaption></figure>` : ''}<p>${esc(vida)}</p>
      <p class="small"><b>Obras:</b> ${obras.map(esc).join('; ')}.</p>
      <p class="small"><b>Por onde começar:</b> ${esc(comeco)}</p>
      <p class="small muted"><b>Direitos:</b> ${esc(dir)}</p>
      ${links || textos ? `<div class="links small">${(links || []).map(([l, q]) => `<a href="${yt(q)}" target="_blank" rel="noopener">${esc(l)}</a>`).join('')}${(textos || []).map(([l, u]) => `<a href="${esc(u)}"${u[0] === '#' ? '' : ' target="_blank" rel="noopener"'}>${esc(l)}</a>`).join('')}</div>` : ''}</div></details>`;
  };
  const todos = FM_MESTRES.reduce((a, [, l]) => a.concat(l), []);
  const comece = FM_COMECE.map(([id, porque]) => { const m = todos.find(x => x[0] === id); return m ? `<li><button type="button" data-act="mestre" data-id="${esc(id)}"><span class="mst-txt"><span class="nome">${esc(m[1])}</span><span class="small muted">${esc(porque)}</span></span><span class="mst-seta" aria-hidden="true">›</span></button></li>` : ''; }).join('');
  return `<p class="muted">Fichas curtas, redigidas pelo app, sem citações. Toque no nome para abrir.</p>` +
    `<div class="folio larga mst-comece"><span class="rubrica">Comece por aqui</span><ul>${comece}</ul></div>` +
    FM_MESTRES.map(([g, lista]) => `<span class="rubrica">${esc(g)}</span>${lista.map(ficha).join('')}`).join('');
}
function renderFormacao() {
  const el = document.getElementById('v-formacao');
  if (novArg && novArg[0] === 'imitacao') return Imitacao.render(el, novArg[1]);   /* imitacao.js: sumário e capítulo */
  pregAntes(novArg);
  if (novArg && novArg[0] && FM_PARTES.some(p => p[0] === novArg[0])) { store.set('fmParte', novArg[0]); if (!PG.id) { history.replaceState(null, '', '#formacao'); window.scrollTo(0, 0); } novArg = []; }   /* um texto aberto conserva o endereço, para o Voltar do telefone */
  let parte = store.get('fmParte', 'catecismo'); if (!FM_PARTES.some(p => p[0] === parte)) parte = 'catecismo';
  const corpo = parte === 'catecismo' ? fmCatecismoHTML() : parte === 'leituras' ? fmLeiturasHTML() : parte === 'mestres' ? fmMestresHTML() : pregacoesHTML();
  el.innerHTML = `<div class="stack-lg"><div class="stack">${aberturaHTML('formacao', 'Formação', 'Mestres, leituras e catecismo')}
    <div class="seg" role="group" aria-label="Parte" id="fmSeg">${FM_PARTES.map(([v, l]) => `<button type="button" data-act="parte" data-v="${v}" aria-pressed="${parte === v}">${l}</button>`).join('')}</div></div>${corpo}</div>`;
  if (!FM.ligado) { FM.ligado = true; fmLigar(el); ligarDetalhes(el); }
  if (parte === 'pregacoes') pregDepois();
  Imitacao.voltando();
  if (parte === 'catecismo' && !CAT && !FM.catErro) {
    carregarCatecismo().then(() => { FM.catErro = false; if (vistaAtual === 'formacao' && store.get('fmParte', 'catecismo') === 'catecismo') renderFormacao(); })
      .catch(() => { FM.catErro = true; if (vistaAtual === 'formacao') renderFormacao(); });
  }
}

function fmLigar(el) {
  /* gravura que não veio (sem internet): o ornamento toma o lugar; na ficha aberta, a figura some */
  el.addEventListener('error', e => {
    const i = e.target; if (!i || i.tagName !== 'IMG') return;
    if (i.parentElement.className === 'mst-fig') i.parentElement.innerHTML = fmMestreLetra(i.parentElement.dataset.l);
    else if (i.parentElement.className === 'mst-estampa') i.parentElement.remove();
  }, true);
  const gravaEstante = arr => store.set('estante', arr);
  const trilha = id => FM_TRILHAS.find(t => t.id === id);
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const act = b.dataset.act, id = b.dataset.id, v = b.dataset.v;
    if (act === 'mestre') { const d = document.getElementById('mst-' + id); if (d) { d.open = true; d.scrollIntoView({ block: 'start' }); d.querySelector('summary').focus({ preventScroll: true }); } return; }
    if (act.startsWith('preg') && pregClique(act, id)) return e.preventDefault();
    if (act === 'parte') { store.set('fmParte', v); FM.conf = null; if (PG.id) { PG.id = PG.antes = null; PG.y = 0; history.replaceState(null, '', '#formacao'); } return fmRedesenhar(); }
    if (act === 'catlang') { store.set('catLang', v); return fmRedesenhar(); }
    if (act === 'catretry') { FM.catErro = false; return renderFormacao(); }
    if (act === 'catini') { store.set('catIni', iso(HOJE())); return fmRedesenhar(); }
    if (act === 'catmais') { FM.catPag += 25; return fmRedesenhar(); }
    if (act === 'estabrir') { FM.catalogo = true; return fmRedesenhar('#estCatalogo input'); }
    if (act === 'estfechar') { FM.catalogo = false; FM.msg = ''; return fmRedesenhar(); }
    if (act === 'estrem') { gravaEstante(fmEstante().filter(x => x.id !== id)); return fmRedesenhar(); }
    if (act === 'trini') { const tr = trilha(id); store.set('trilha:' + id, { ini: iso(HOJE()), e: fmProximaEtapa(tr, 0), c: 0, livre: '', fim: false, n: 1 }); return fmRedesenhar(); }
    if (act === 'trli' || act === 'trvolta' || act === 'trfim') {
      const tr = trilha(id), st = fmLerTrilha(id); if (!tr || !st) return;
      const et = tr.etapas[st.e];
      if (act === 'trvolta') st.c = Math.max(0, st.c - 1);
      else if (act === 'trli' && et && et.caps && st.c + 1 < et.caps.length) st.c++;
      else fmEtapaSeguinte(tr, st);
      store.set('trilha:' + id, st); return fmRedesenhar();
    }
    if (act === 'trconf') { FM.conf = 'tr:' + id; return fmRedesenhar(); }
    if (act === 'trreset') { try { localStorage.removeItem('stp:trilha:' + id); } catch (x) { /* sem armazenamento */ } FM.conf = null; return fmRedesenhar(); }
    if (act === 'cancela') { FM.conf = null; return fmRedesenhar(); }
  });
  el.addEventListener('change', e => {
    const t = e.target, ch = t.dataset.ch; if (!ch) return;
    if (ch === 'estcat') {
      const arr = fmEstante().filter(x => x.id !== t.dataset.id);
      if (t.checked) arr.push({ id: t.dataset.id });
      store.set('estante', arr); return fmRedesenhar('#est-' + t.dataset.id);
    }
    if (ch === 'imilivro' || ch === 'imicap') {
      store.set('imitacao', imiEscolher(+document.getElementById('imiLivro').value, ch === 'imilivro' ? 1 : +t.value));
      return fmRedesenhar('#' + t.id);
    }
    if (ch === 'catroteiro') store.set('catRoteiro', t.checked);
    else if (ch === 'catparte') { FM.catParte = +t.value; FM.catCap = 0; FM.catPag = 25; fmRedesenhar('#catParte'); }
    else if (ch === 'catcap') { FM.catCap = +t.value; FM.catPag = 25; fmRedesenhar('#catCap'); }
    else if (ch === 'pregfiltro') { PG.filtro = t.value; PG.pag = PREG_PAG; pregPintarLista(); }
  });
  el.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'catBusca') { FM.catBusca = t.value; const r = document.getElementById('catResultados'); if (r) r.innerHTML = fmCatBuscaHTML(); }
    else if (t.id === 'pregBusca') { PG.busca = t.value; PG.pag = PREG_PAG; pregPintarLista(); }
    else if (t.id === 'novoT') FM.novo.t = t.value;
    else if (t.id === 'novoA') FM.novo.a = t.value;
    else if (t.classList.contains('trLivre')) { const st = store.get('trilha:' + t.dataset.id, null); if (st) { st.livre = t.value; store.set('trilha:' + t.dataset.id, st); } }
  });
  el.addEventListener('submit', e => {
    if (e.target.id !== 'fNovoLivro') return;
    e.preventDefault();
    const t = FM.novo.t.trim().slice(0, 120), a = FM.novo.a.trim().slice(0, 80);
    if (!t) { FM.msg = 'Escreva o título do livro.'; return fmRedesenhar('#novoT'); }
    const arr = fmEstante(); arr.push({ id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), titulo: t, autor: a, proprio: true });
    FM.msg = store.set('estante', arr) ? '' : 'Não foi possível guardar neste aparelho.';
    FM.novo = { t: '', a: '' }; fmRedesenhar('#novoT');
  });
}

/* ---------- Cópia de segurança (Preferências) ----------
   Arquivo: { app, formato, criado, dados }, com `dados` = chave sem o prefixo stp: -> valor já lido do JSON.
   O arquivo que volta é entrada não confiável: só entra o que passa por esta tabela. Chave nova gravada no `store`
   precisa de uma linha aqui (tools/testes/backup.js falha se faltar). Cada validador devolve o valor limpo,
   ou undefined para recusar; `ig(n)` soma itens recusados dentro de uma lista ou objeto. */
const COPIA_APP = 'sub-tuum', COPIA_FORMATO = 1, COPIA_MAX = 5 * 1024 * 1024;
const COPIA_LOCAIS = ['imgImaculada', 'ultimaCopia', 'persistPedido', 'gravurasGuardar', 'penitConf'];   /* só deste aparelho: não saem no arquivo nem são tocadas ao restaurar */
const cpBool = v => typeof v === 'boolean' ? v : undefined;
const cpTexto = max => v => typeof v === 'string' && v.length <= max ? v : undefined;
const cpUm = lista => v => lista().includes(v) ? v : undefined;
const cpData = v => v === '' || isoOk(v) ? v : undefined;
const cpInt = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
const cpLista = (v, ig, limpar) => {
  if (!Array.isArray(v)) return undefined;
  const bons = v.map(limpar).filter(x => x !== undefined); ig(v.length - bons.length); return bons;
};
/* "Por quem rezo": { n: nome, f: falecido?, d: data da morte ou '' } */
const ROL_MAX = 60;
const cpNome = v => ehObj(v) && typeof v.n === 'string' && v.n.trim() && v.n.length <= 60 && typeof v.f === 'boolean' && cpData(v.d) !== undefined ? { n: v.n, f: v.f, d: v.f ? v.d : '' } : undefined;
const ROTEIRO_IDS = ['oferecimento', 'ang', 'terco', 'leitura', 'meditacao', 'sacerdotes', 'exame'];   /* os ids de ROTEIRO (index.html); o teste confere */
/* marcas do dia: { id: true|false } */
const cpMarcas = (v, ig) => {
  if (!ehObj(v)) return undefined;
  const todos = Object.entries(v), bons = todos.filter(([k, x]) => /^[A-Za-z0-9][\w-]{0,40}$/.test(k) && typeof x === 'boolean');
  ig(todos.length - bons.length); return Object.fromEntries(bons);
};
/* datas por extenso das primeiras sextas e sábados ("4 de dezembro de 2026") ou null */
const cpFeitos = n => v => Array.isArray(v) && v.length <= n && v.every(x => x === null ||
  (typeof x === 'string' && (m => !!m && MESES.includes(m[1]))(/^\d{1,2} de ([a-zç]+) de \d{4}$/.exec(x)))) ? v : undefined;
const cpNota = n => ehObj(n) && typeof n.texto === 'string' && [n.tipo, n.data].every(x => typeof x === 'string' && x.length <= 60)
  ? { tipo: n.tipo, texto: n.texto, data: n.data } : undefined;
const cpLivro = x => {
  if (!ehObj(x) || typeof x.id !== 'string') return undefined;
  if (x.proprio !== true) return fmCat(x.id) ? { id: x.id } : undefined;
  return /^p[a-z0-9]{1,30}$/.test(x.id) && cpTexto(120)(x.titulo) && cpTexto(80)(x.autor) !== undefined
    ? { id: x.id, titulo: x.titulo, autor: x.autor, proprio: true } : undefined;
};
const COPIA_CHAVES = {
  'notas': (v, ig) => cpLista(v, ig, cpNota),
  'notas:corrompido': v => typeof v === 'string' ? v : undefined,   /* texto cru, não é JSON */
  'estante': (v, ig) => cpLista(v, ig, cpLivro),
  'estado': cpUm(() => ['', ...ESTADOS.map(x => x[0])]),
  'minhaBiblia': cpUm(() => ['', ...FM_CATALOGO.filter(c => c.biblia).map(c => c.id)]),
  'fmPlano': cpUm(() => BIB_PLANOS.map(p => p[0])),
  'bibEd': cpUm(() => ['', ...FM_CATALOGO.filter(c => c.biblia).map(c => c.id), 'jerusalem', 'outra']), 'bibPag': v => cpInt(v, 5000) ? v : undefined, 'bibFim': cpData,
  'fmParte': cpUm(() => FM_PARTES.map(p => p[0])),
  'catIni': cpData, 'catRoteiro': cpBool, 'catLang': cpUm(() => ['pt', 'it']),
  'tema': cpUm(() => Object.keys(TEMAS_UI)), 'veu': cpBool, 'vibrar': cpBool,
  'calmo': cpBool, 'contraste': cpBool, 'entrelinha': cpBool, 'topoBotao': cpUm(() => ['d', 'e', 'nao']),   /* acesso.js */
  'lang': cpUm(() => ['la', 'pt', 'ambos']), 'letra': cpUm(() => [0, 1, 2, 3]), 'clausulas': cpBool, 'rosDica': cpBool, 'medDur': cpUm(() => [10, 15, 20]),
  'missaRito': cpUm(() => ['1962', 'nova']), 'missaLang': cpUm(() => ['la', 'pt', 'ambos']), 'missaModo': cpUm(() => ['completa', 'proprio']), 'missaRub': cpBool, 'tlm': cpTexto(20000),
  'consParte': cpUm(() => CONS_PARTES.map(p => p[0])), 'exPart': cpTexto(200),
  'montfortInicio': cpData, 'novJose': cpData, 'ultimaConfissao': cpData,
  'primeirasSextas': cpFeitos(9), 'primeirosSabados': cpFeitos(5),
  'imitacao': v => ehObj(v) && cpInt(v.n, 113) && cpData(v.d) !== undefined ? { n: v.n, d: v.d } : undefined,
  'rol': (v, ig) => { const l = cpLista(v, ig, cpNome); if (l && l.length > ROL_MAX) { ig(l.length - ROL_MAX); return l.slice(0, ROL_MAX); } return l; }, 'rolHoje': cpBool,
  'roteiroOculto': (v, ig) => cpLista(v, ig, x => ROTEIRO_IDS.includes(x) ? x : undefined),
  'caminhos': (v, ig) => cpLista(v, ig, x => ['advento', 'quaresma'].includes(x) ? x : undefined), 'vsDica': cpBool,   /* caminhos.js */
  'rosInt': v => Array.isArray(v) && v.length <= 5 && v.every(x => typeof x === 'string' && x.length <= 80) ? v : undefined,   /* intenção de cada dezena */
  /* onde a pessoa parou (vale por horas) */
  'tercoLugar': v => ehObj(v) && isoOk(v.d) && ['gozosos', 'dolorosos', 'gloriosos'].includes(v.set) && cpInt(v.i, 99) && cpInt(v.t, 1e14) ? { d: v.d, set: v.set, i: v.i, t: v.t } : undefined,
  'vsLugar': v => ehObj(v) && isoOk(v.d) && cpInt(v.i, 15) && cpInt(v.t, 1e14) ? { d: v.d, i: v.i, t: v.t } : undefined,
  'coroaLugar': v => ehObj(v) && isoOk(v.d) && cpInt(v.i, 99) && cpInt(v.t, 1e14) ? { d: v.d, i: v.i, t: v.t } : undefined,   /* Coroa das Sete Dores (coroa.js) */
  'ladLugar': v => ehObj(v) && isoOk(v.d) && cpInt(v.i, 99) && cpInt(v.t, 1e14) ? { d: v.d, i: v.i, t: v.t } : undefined,
  'missaLugar': v => ehObj(v) && isoOk(v.h) && isoOk(v.d) && typeof v.id === 'string' && /^m-[\w-]{1,30}$/.test(v.id) && Number.isFinite(v.r) && Math.abs(v.r) < 10 && ['completa', 'proprio'].includes(v.modo) && cpInt(v.t, 1e14)
    ? { h: v.h, d: v.d, id: v.id, r: v.r, modo: v.modo, t: v.t } : undefined
};
/* famílias "prefixo:sufixo": [o sufixo é aceito?, validador(valor, ig, sufixo)] */
const COPIA_FAMILIAS = {
  'trilha:': [s => FM_TRILHAS.some(t => t.id === s), (v, ig, s) => ehObj(v) && cpData(v.ini) !== undefined &&
    cpInt(v.e, FM_TRILHAS.find(t => t.id === s).etapas.length - 1) && cpInt(v.c, 999) && cpTexto(80)(v.livre) !== undefined && typeof v.fim === 'boolean'
    ? { ini: v.ini, e: v.e, c: v.c, livre: v.livre, fim: v.fim, ...(v.n === 1 ? { n: 1 } : {}) } : undefined],
  'biblia:': [s => BIB_PLANOS.some(p => p[0] === s), v => ehObj(v) && cpData(v.ini) !== undefined && cpInt(v.lido, 2000) && (v.ult === undefined || cpData(v.ult) !== undefined)
    ? (v.ult === undefined ? { ini: v.ini, lido: v.lido } : { ini: v.ini, lido: v.lido, ult: v.ult }) : undefined],
  'roteiro:': [s => isoOk(s), cpMarcas], 'pureza:': [s => isoOk(s), cpMarcas], 'domingo:': [s => isoOk(s), cpMarcas],
  'medRes:': [s => isoOk(s), cpTexto(20000)], 'exPartDia:': [s => isoOk(s), cpTexto(300)]
};
/* validador da chave, ou null se ela não estiver na tabela */
function copiaValidador(k) {
  const tem = (o, x) => Object.prototype.hasOwnProperty.call(o, x);
  if (tem(COPIA_CHAVES, k)) return COPIA_CHAVES[k];
  const i = k.indexOf(':') + 1, fam = k.slice(0, i), suf = k.slice(i);
  return i && tem(COPIA_FAMILIAS, fam) && COPIA_FAMILIAS[fam][0](suf) ? (v, ig) => COPIA_FAMILIAS[fam][1](v, ig, suf) : null;
}
/* chaves deste app no aparelho que a cópia cobre, com o texto cru: [[chave, cru]] */
function copiaLer(ls) {
  const r = [];
  for (let i = 0; i < ls.length; i++) { const c = ls.key(i); if (c.startsWith('stp:') && copiaValidador(c.slice(4))) r.push([c.slice(4), ls.getItem(c)]); }
  return r;
}
function montarCopia(ls, criado) {
  const dados = {}, lidas = copiaLer(ls);
  lidas.forEach(([k, cru]) => {
    if (k === 'notas:corrompido') { dados[k] = cru; return; }
    try { dados[k] = JSON.parse(cru); }
    catch (e) { if (k === 'notas' && !lidas.some(x => x[0] === 'notas:corrompido')) dados['notas:corrompido'] = cru; }   /* Caderno ilegível: vai o texto cru */
  });
  return { app: COPIA_APP, formato: COPIA_FORMATO, criado, dados };
}
/* texto do arquivo -> { erro } ou { criado: Date|null, dados: Map(chave -> valor limpo), ignorados } */
function validarCopia(texto) {
  if (texto.length > COPIA_MAX) return { erro: 'O arquivo é grande demais (o limite é 5 MB). Confira se escolheu a cópia certa.' };
  let c; try { c = JSON.parse(texto.replace(/^\uFEFF/, '')); } catch (e) { return { erro: 'Não foi possível ler o arquivo. Ele está incompleto ou não é uma cópia deste app.' }; }
  if (!ehObj(c) || c.app !== COPIA_APP) return { erro: 'Este arquivo não é uma cópia deste app.' };
  if (!Number.isInteger(c.formato) || c.formato < 1 || !ehObj(c.dados)) return { erro: 'A cópia está danificada e não pode ser restaurada.' };
  if (c.formato > COPIA_FORMATO) return { erro: 'Esta cópia foi feita por uma versão mais nova do app. Atualize o app e tente de novo.' };
  const dados = new Map(); let ignorados = 0;
  Object.keys(c.dados).forEach(k => {
    const f = copiaValidador(k), v = f ? f(c.dados[k], n => { ignorados += n; }) : undefined;
    if (v === undefined) ignorados++; else dados.set(k, v);
  });
  if (!dados.size) return { erro: 'A cópia não tem dados que possam ser restaurados.' };
  const d = typeof c.criado === 'string' && /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/.test(c.criado) ? new Date(c.criado) : null;
  return { criado: d && !isNaN(d) ? d : null, dados, ignorados };
}
/* Troca os dados atuais pelos da cópia. Se alguma gravação falhar, volta tudo ao que era.
   stp:notas:corrompido que já exista no aparelho fica: nunca é apagada. Devolve 'ok', 'desfeito' ou 'falha'. */
function aplicarCopia(ls, dados) {
  const antes = copiaLer(ls), fica = k => k === 'notas:corrompido' && antes.some(x => x[0] === k);
  const novas = [...dados].filter(([k]) => !fica(k));
  try {
    antes.forEach(([k]) => { if (!fica(k)) ls.removeItem('stp:' + k); });
    novas.forEach(([k, v]) => ls.setItem('stp:' + k, k === 'notas:corrompido' ? v : JSON.stringify(v)));
    return 'ok';
  } catch (e) {
    try {
      novas.forEach(([k]) => ls.removeItem('stp:' + k));
      antes.forEach(([k, cru]) => ls.setItem('stp:' + k, cru));
      return 'desfeito';
    } catch (x) { return 'falha'; }
  }
}

const COPIA_AVISO = 'stp:avisoCopia';   /* sessionStorage: recado de uma só vez depois de recarregar */
const cpNum = (n, um, varios) => n + ' ' + (n === 1 ? um : varios);
const cpDia = d => dataCurta(d) + ' de ' + d.getFullYear();
/* msg: recado; erro: se o recado é de erro; pend: cópia validada à espera da confirmação */
function desenharCopia(msg, erro, pend) {
  const el = $('#prefCopia'), ult = store.iso('ultimaCopia');
  let corpo;
  if (pend) {
    const n = (pend.dados.get('notas') || []).length, l = (pend.dados.get('estante') || []).length, aqui = store.notas().length;
    corpo = `<div class="stack" role="group" aria-labelledby="copiaTit"><h3 id="copiaTit" tabindex="-1">Restaurar esta cópia?</h3>
      <p>${pend.criado ? 'Cópia de ' + esc(cpDia(pend.criado)) : 'Cópia sem data'}, com ${cpNum(n, 'anotação', 'anotações')} no Caderno e ${cpNum(l, 'livro', 'livros')} na estante.</p>
      <p>Os dados atuais deste aparelho serão substituídos pelos da cópia. ${aqui ? (aqui === 1 ? 'A anotação que está aqui será substituída.' : 'As ' + aqui + ' anotações que estão aqui serão substituídas.') : 'Não há anotações neste aparelho.'}</p>
      ${pend.ignorados ? `<p class="small">${pend.ignorados === 1 ? '1 item do arquivo não foi reconhecido e ficará de fora.' : pend.ignorados + ' itens do arquivo não foram reconhecidos e ficarão de fora.'}</p>` : ''}
      <div class="row"><button type="button" class="btn primario" data-cp="sim">Substituir e restaurar</button><button type="button" class="linkbtn" data-cp="nao">Cancelar</button></div></div>`;
  } else {
    corpo = `<div class="row"><button type="button" class="btn" data-cp="guardar">Guardar cópia</button><button type="button" class="btn" data-cp="escolher">Restaurar cópia</button></div>
      <p class="small muted">${ult ? 'Última cópia feita neste aparelho: ' + esc(cpDia(fromIso(ult))) + '.' : 'Nenhuma cópia feita neste aparelho.'}</p>`;
  }
  el.innerHTML = `${corpo}<p class="small" id="copiaMsg" role="${erro ? 'alert' : 'status'}">${esc(msg || '')}</p>`;
  if (pend) $('#copiaTit').focus();
}
async function guardarCopia() {
  const nome = COPIA_APP + '-' + iso(HOJE()) + '.json', tipo = 'application/json';
  let texto; try { texto = JSON.stringify(montarCopia(localStorage, new Date().toISOString())); } catch (e) { return desenharCopia('Não foi possível ler os dados deste navegador.', true); }
  const pronto = m => { store.set('ultimaCopia', iso(HOJE())); if ($('#prefCopia')) desenharCopia(m); };
  const r = await entregarArquivo(nome, texto, tipo);
  if (r) pronto(r === 'partilhado' ? 'Cópia guardada.' : 'O arquivo ' + nome + ' foi enviado para os downloads.');
}
function ligarCopia() {
  let pend = null, aviso = '';
  try { aviso = sessionStorage.getItem(COPIA_AVISO) ? 'Cópia restaurada.' : ''; sessionStorage.removeItem(COPIA_AVISO); } catch (e) { /* sem armazenamento */ }
  desenharCopia(aviso);
  const arq = $('#copiaArq');
  $('#prefCopia').addEventListener('click', e => {
    const b = e.target.closest('button[data-cp]'); if (!b) return;
    const act = b.dataset.cp;
    if (act === 'guardar') guardarCopia();
    else if (act === 'escolher') arq.click();
    else if (act === 'nao') { pend = null; desenharCopia('Nada foi alterado.'); $('#prefCopia [data-cp="escolher"]').focus(); }
    else if (act === 'sim' && pend) {
      let r; try { r = aplicarCopia(localStorage, pend.dados); } catch (x) { r = 'desfeito'; }
      pend = null;
      if (r === 'ok') { try { sessionStorage.setItem(COPIA_AVISO, '1'); } catch (x) { /* só perde o recado */ } location.reload(); return; }
      desenharCopia(r === 'desfeito' ? 'Não foi possível gravar a cópia neste navegador, talvez por falta de espaço. Os seus dados continuam como estavam.'
        : 'A gravação falhou e parte dos dados pode ter se perdido. Guarde bem o arquivo da cópia e tente restaurar de novo.', true);
    }
  });
  arq.addEventListener('change', async () => {
    const f = arq.files[0]; arq.value = ''; if (!f) return;
    let r;
    if (f.size > COPIA_MAX) r = { erro: 'O arquivo é grande demais (o limite é 5 MB). Confira se escolheu a cópia certa.' };
    else { try { r = validarCopia(await f.text()); } catch (e) { r = { erro: 'Não foi possível abrir o arquivo.' }; } }
    if (!arq.isConnected) return;   /* a tela foi redesenhada enquanto o arquivo era lido */
    pend = r.erro ? null : r;
    desenharCopia(r.erro, !!r.erro, pend);
  });
}

/* ---------- Preferências (#preferencias) ---------- */
function renderPreferencias() {
  const est = estadoDeVida();
  let tema = store.get('tema', 'auto'); if (!TEMAS_UI[tema]) tema = 'auto';
  const veu = store.get('veu', true) !== false, vib = !!store.get('vibrar', false);
  $('#v-preferencias').innerHTML = `<div class="stack-lg">
    <div class="stack"><span class="rubrica">Preferências</span><h1>O seu aparelho</h1>
      <p class="muted">Os seus dados ficam só neste aparelho.</p></div>
    <div class="folio stack"><span class="rubrica">Estado de vida</span>
      <p class="muted">Define o exame de consciência próprio e as sugestões de leitura. Pode mudar quando quiser.</p>
      <div class="check marca" role="radiogroup" aria-label="Estado de vida" id="prefEstado">
        ${ESTADOS.map(([v, l]) => `<label for="pe-${v}"><input type="radio" name="estado" id="pe-${v}" value="${v}" ${est === v ? 'checked' : ''}><span class="t">${esc(l)}</span></label>`).join('')}
        <label for="pe-nenhum"><input type="radio" name="estado" id="pe-nenhum" value="" ${est === '' ? 'checked' : ''}><span class="t">Prefiro não dizer<span class="sub">Só o exame geral.</span></span></label></div></div>
    <div class="folio stack" id="prefRoteiro"><span class="rubrica">O que fazer hoje</span>
      <p class="muted">Desmarque o que não cabe na sua rotina. Sai da lista do Hoje e da contagem.</p>
      <div class="check marca">${ROTEIRO.map(([id, t]) => `<label for="pr-${id}"><input type="checkbox" id="pr-${id}" data-id="${id}" ${store.arr('roteiroOculto').includes(id) ? '' : 'checked'}><span class="t">${esc(t || 'Angelus ou Regina Caeli')}</span></label>`).join('')}</div></div>
    <div class="folio stack"><span class="rubrica">Tema</span>
      <div class="seg" role="group" aria-label="Tema" id="prefTema">${Object.entries(TEMAS_UI).map(([v, l]) => `<button type="button" data-tema="${v}" aria-pressed="${tema === v}">${l}</button>`).join('')}</div></div>
    <div class="folio stack"><span class="rubrica">Discrição e terço</span>
      <div class="check">
        <label for="prefVeu"><input type="checkbox" id="prefVeu" ${veu ? 'checked' : ''}><span class="t">Véu de discrição na aba Consciência<span class="sub">Cobre a tela até um toque longo. É só discrição diante de quem olha a tela.</span></span></label>
        <label for="prefVib"><input type="checkbox" id="prefVib" ${vib ? 'checked' : ''}><span class="t">Vibração leve no terço<span class="sub">No iPhone o navegador não permite vibração.</span></span></label></div></div>
    ${lembretesHTML()}
    ${typeof gravurasHTML === 'function' ? gravurasHTML() : ''}
    <div class="folio stack"><span class="rubrica">Cópia de segurança</span>
      <p class="muted">Os seus dados ficam só neste aparelho. Se limpar os dados do navegador ou trocar de telefone, só uma cópia guardada antes os traz de volta.</p>
      <p class="small">O arquivo não é cifrado e contém as anotações do Caderno: quem o abrir pode lê-las. Guarde-o em lugar reservado.</p>
      <div class="stack" id="prefCopia"></div>
      <input type="file" id="copiaArq" accept=".json,application/json" aria-label="Arquivo da cópia" hidden></div></div>`;
  ligarCopia(); ligarLembretes(); if (typeof ligarGravuras === 'function') ligarGravuras();
  $('#prefEstado').addEventListener('change', e => { if (e.target.name === 'estado') store.set('estado', e.target.value); });
  $('#prefTema').addEventListener('click', e => { const b = e.target.closest('button[data-tema]'); if (!b) return; store.set('tema', b.dataset.tema); aplicarTema(b.dataset.tema, true); renderPreferencias(); });
  $('#prefVeu').addEventListener('change', e => store.set('veu', e.target.checked));
  $('#prefRoteiro').addEventListener('change', () => store.set('roteiroOculto', [...document.querySelectorAll('#prefRoteiro input:not(:checked)')].map(i => i.dataset.id)));
  if (novArg[0] === 'roteiro') { novArg = []; history.replaceState(null, '', '#preferencias'); requestAnimationFrame(() => irPara('prefRoteiro')); }
  $('#prefVib').addEventListener('change', e => store.set('vibrar', e.target.checked));
}
