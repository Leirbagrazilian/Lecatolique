/* ===================================================================
   Sub Tuum Praesidium — Pregações e lembretes
   Pregações: data/pregacoes.json, carregado sob demanda. São RESUMOS redigidos para o app, com autor, data e link;
   nada é copiado das páginas de origem. Campos: id, t (título), a (autor), o (fsspx|fssp), d (data), u (link),
   te (temas), k (quando sugerir), q (ocasião), r (resumo), l (para levar), n (nota, opcional).
   Chaves de k: 'MM-DD' festa fixa; 'P±n' dias a partir da Páscoa; 'T:texto' trecho do título do dia; 'Mnn' mês; 'S:id' tempo.
   Lembretes: arquivo .ics montado no aparelho, sem servidor (Preferências).
   =================================================================== */

let PREG = null, PREG_PROMESSA = null;
function carregarPregacoes() {
  if (PREG) return Promise.resolve(PREG);
  if (!PREG_PROMESSA) PREG_PROMESSA = fetch('data/pregacoes.json').then(r => { if (!r.ok) throw new Error('pregacoes: ' + r.status); return r.json(); })
    .then(d => { PREG = d; return d; }).catch(e => { PREG_PROMESSA = null; throw e; });
  return PREG_PROMESSA;
}

const PREG_TEMAS = [['oracao', 'Oração'], ['missa', 'Missa e Eucaristia'], ['penitencia', 'Penitência e confissão'], ['maria', 'Nossa Senhora e São José'], ['virtudes', 'Virtudes'], ['familia', 'Família'],
  ['cruz', 'Cruz e Redenção'], ['evangelho', 'Evangelho e parábolas'], ['liturgia', 'Ano litúrgico'], ['igreja', 'Igreja e sacerdócio'], ['novissimos', 'Morte, juízo e céu']];
const PREG_TRILHAS = [
  ['natal', 'Advento e Natal', 'advento-tres-disposicoes quatro-vindas sao-carlos-advento antes-do-amanhecer ave-maria-sete advento-preparacao antifonas-o tres-missas-natal olhos-da-alma circuncisao nome-de-jesus cera-pavio-chama'],
  ['oracao', 'Oração e confissão', 'ascensao fariseu-publicano leitura-espiritual utilidade-da-dor davi passado filho-prodigo esperanca providencia'],
  ['quaresma', 'Quaresma e Páscoa', 'quarenta-dias quaresma-sao-leao mortificacao rezar-pelos-mortos-quaresma laetare domingo-da-paixao sete-dores quinta-feira-santa santa-cruz pascoa pascoela'],
  ['missa', 'A Missa', 'preparar-a-missa laetare cordeiro quinta-feira-santa padre-e-paramentos padre-vitima bom-pastor criancas-na-missa requiem'],
  ['maria', 'Nossa Senhora', 'anunciacao ave-maria-sete mae-de-deus santa-ana sete-dores devocao-a-maria rosario-santo-afonso terco-153 maria-maio'],
  ['parabolas', 'As parábolas', 'samaritano-buckley bom-samaritano-afonso administrador vinha trigo-e-joio tesouro-e-fermento filho-prodigo fariseu-publicano vinhateiros grande-banquete'],
  ['casa', 'Família e virtudes de casa', 'sagrada-familia vida-domestica sao-jose paternidade maria-maio educacao-dos-filhos entronizacao divisao ira detracao caridade-e-gentileza'],
  ['fim', 'As últimas coisas', 'todos-os-santos ascensao viuva-de-naim boa-morte requiem purgatorio-alegrias purgatorio-sales purgatorio-catarina quatro-vindas']
].map(([id, nome, ids]) => [id, nome, ids.split(' ')]);
const PREG_CLASSICOS = /^(Santo|São) |Pio XII|Vieira|Faber|Billot|Rohrbacher/;
const PREG_PAG = 15;
const PG = { id: null, filtro: '', busca: '', pag: PREG_PAG, erro: false, y: 0, daLista: false, antes: null };

/* ---------- Escolha para o dia ---------- */
function pregPeso(e, dt, L) {
  let peso = 0;
  const n = diff(L.k.pascoa, dt), mes = 'M' + pad(dt.getMonth() + 1), t = L.tempo.id;
  for (const k of e.k) {
    let p = 0;
    if (/^\d\d-\d\d$/.test(k)) p = L.santoChave === k ? 100 : chave(dt) === k ? 90 : 0;
    else if (k[0] === 'P') { const d = n - Number(k.slice(1)); p = d === 0 ? 95 : (Number(k.slice(1)) % 7 === 0 && d > 0 && d < 7) ? 60 : 0; }
    else if (k.startsWith('T:')) p = L.titulo.includes(k.slice(2)) ? 100 : 0;
    else if (k[0] === 'M') p = k === mes ? 45 : 0;
    else if (k.startsWith('S:')) { const s = k.slice(2); p = s === t ? 40 : (s === 'quaresma' && (t === 'paixao' || t === 'semanasanta')) ? 36 : 0; }
    if (p > peso) peso = p;
  }
  return peso;
}
/* Lista em ordem de proximidade com o dia; os empates giram com o dia do ano, para não repetir sempre o mesmo. */
function pregDoDia(dt) {
  const L = diaLiturgico(dt), giro = diaDoAno(dt), grupos = {};
  PREG.forEach(e => { const p = pregPeso(e, dt, L); if (p) (grupos[p] = grupos[p] || []).push(e); });
  return Object.keys(grupos).map(Number).sort((a, b) => b - a).flatMap(p => { const g = grupos[p], i = giro % g.length; return g.slice(i).concat(g.slice(0, i)).map(e => ({ e, p })); });
}
const pregQuando = (p, dt) => p >= 90 ? 'Para hoje' : p === 60 ? 'Para esta semana' : p === 45 ? 'Para este mês' : 'Para ' + ({ advento: 'o Advento', natal: 'o tempo do Natal', septuagesima: 'a Septuagésima', quaresma: 'a Quaresma', paixao: 'o tempo da Paixão', semanasanta: 'a Semana Santa', pascoa: 'o Tempo Pascal', pentecostes: 'a oitava de Pentecostes' }[tempo(dt).id] || 'estes dias');
/* "São José, 19 de março" não se escreve em 1º de maio: ocasião com data só vale na própria data */
const pregOcasiaoDe = (q, dt) => { const d = [...q.matchAll(/(\d{1,2})º? de ([a-zç]+)/g)]; return !d.length || d.some(m => +m[1] === dt.getDate() && m[2] === MESES[dt.getMonth()]); };
const pregRota = e => '#formacao/pregacoes/' + e.id;

/* ---------- Lista e filtros ---------- */
function pregFiltrar(f, busca) {
  const [tipo, v] = String(f || '').split(':');
  let r = PREG;
  if (tipo === 'tr') { const tr = PREG_TRILHAS.find(x => x[0] === v); r = tr ? tr[2].map(id => PREG.find(e => e.id === id)).filter(Boolean) : PREG; }
  else if (tipo === 'te') r = PREG.filter(e => e.te.includes(v));
  else if (tipo === 'or') r = PREG.filter(e => v === 'classicos' ? PREG_CLASSICOS.test(e.a) : e.o === v);
  const ps = catNorm(busca).split(/\s+/).filter(p => p.length > 1);
  return ps.length ? r.filter(e => { const x = catNorm([e.t, e.a, e.q, e.r, e.l].join(' ')); return ps.every(p => x.includes(p)); }) : r;
}
const pregLinha = (e, i) => `<a href="${pregRota(e)}"><span><b>${i == null ? '' : (i + 1) + '. '}${esc(e.t)}</b><br><span class="small muted">${esc(e.a)}${e.o === 'fsspx' ? ' · via FSSPX' : ''}</span></span><span aria-hidden="true">›</span></a>`;
function pregListaHTML() {
  const r = pregFiltrar(PG.filtro, PG.busca), trilha = PG.filtro.startsWith('tr:');
  if (!r.length) return vazioHTML('Nada encontrado', 'Nenhum resumo com essa busca. Tente outra palavra ou escolha Todas.');
  return `<p class="small muted" role="status">${r.length} texto${r.length === 1 ? '' : 's'}${trilha ? ', na ordem sugerida' : ''}.</p>
    <div class="novlista">${r.slice(0, PG.pag).map((e, i) => pregLinha(e, trilha ? i : null)).join('')}</div>
    ${r.length > PG.pag ? '<div><button type="button" class="btn" data-act="pregmais">Mostrar mais</button></div>' : ''}`;
}
function pregAvisoHTML() {
  return `<div class="stack"><p>Em julho de 2026, depois de consagrações de bispos sem mandato do papa, a Santa Sé declarou a Fraternidade Sacerdotal São Pio X em cisma. Uma declaração publicada em dezembro reafirmou que os padres dela não podem ouvir confissões nem celebrar matrimônios validamente. A Fraternidade não aceita essas decisões.</p>
    <p>Aqui há só resumos da parte espiritual, e muitos dos textos são de santos e papas. As páginas originais podem trazer polêmica. Para a confissão e a Missa, procure um padre em plena comunhão com o papa.</p>
    <div class="links small"><a href="https://www.doctrinafidei.va/en/attivita/news/2026/dichiarazione-su-fsspx.html" target="_blank" rel="noopener">Declaração da Santa Sé</a><a href="https://fsspx.news/en/news/note-general-house-gravis-vulneris-62435" target="_blank" rel="noopener">Nota da FSSPX, em inglês</a></div></div>`;
}
function pregacoesHTML() {
  const videos = `<div class="folio larga"><span class="rubrica">Mais fontes</span>
    ${detHTML('preg-inst', 'Vídeos por instituição', `<div class="links">${FM_PREG_INST.map(pregVideo).join('')}</div>`)}
    ${detHTML('preg-tema', 'Vídeos por tema', `<div class="links">${FM_PREG_TEMAS.map(pregVideo).join('')}</div><p class="small muted">Os links abrem uma busca no YouTube.</p>`)}
    ${detHTML('preg-fsspx', 'Sobre os textos da FSSPX', pregAvisoHTML())}</div>`;
  const temSermoes = typeof Sermoes !== 'undefined';
  if (temSermoes && Sermoes.eh(PG.id)) return Sermoes.leituraHTML(PG.id);   /* sermão inteiro: sermoes.js */
  if (!PREG) return `<div class="folio stack">${PG.erro ? '<p class="muted" role="status">Não foi possível carregar os textos agora (talvez sem conexão).</p><div><button type="button" class="btn" data-act="pregretry">Tentar de novo</button></div>' : esqueletoHTML(5)}</div>${videos}`;
  const aberta = PG.id && PREG.find(e => e.id === PG.id);
  if (aberta) return pregLeituraHTML(aberta);
  const dt = HOJE(), dia = pregDoDia(dt), op = (v, t) => `<option value="${v}"${PG.filtro === v ? ' selected' : ''}>${esc(t)}</option>`;
  const n = f => pregFiltrar(f, '').length;
  return `${dia.length ? `<section class="folio principal stack larga" aria-labelledby="pregDia"><span class="rubrica">${pregQuando(dia[0].p, dt)}</span>
      <h2 id="pregDia">${esc(dia[0].e.t)}</h2><p class="muted">${esc(dia[0].e.a)}</p>
      <div><a class="btn primario" href="${pregRota(dia[0].e)}">Ler o resumo</a></div>
      ${dia.length > 1 ? `<div class="novlista">${dia.slice(1, 4).map(x => pregLinha(x.e)).join('')}</div>` : ''}</section>` : ''}
    ${temSermoes ? Sermoes.blocoHTML() : ''}
    <div class="folio stack larga"><span class="rubrica">Sermões e textos espirituais</span>
      <p class="muted">${PREG.length} resumos redigidos para o app, com o link do original.</p>
      <label class="field" for="pregFiltro"><span>Mostrar</span><select id="pregFiltro" data-ch="pregfiltro">${op('', 'Todos os textos')}
        <optgroup label="Trilhas, em ordem">${PREG_TRILHAS.map(([id, t]) => op('tr:' + id, t)).join('')}</optgroup>
        <optgroup label="Temas">${PREG_TEMAS.map(([id, t]) => op('te:' + id, `${t} (${n('te:' + id)})`)).join('')}</optgroup>
        <optgroup label="Origem">${op('or:classicos', 'Santos, papas e clássicos')}${op('or:fssp', 'Fraternidade São Pedro (FSSP)')}${op('or:fsspx', 'Publicados pela FSSPX')}</optgroup></select></label>
      <label class="field" for="pregBusca"><span>Buscar por palavra ou autor</span><input type="search" id="pregBusca" maxlength="60" autocomplete="off" value="${esc(PG.busca)}"></label>
      <div class="stack" id="pregLista">${pregListaHTML()}</div></div>${videos}`;
}
const pregVideo = ([t, q]) => `<a href="${yt(q)}" target="_blank" rel="noopener">${esc(t)}</a>`;

/* ---------- Leitura ---------- */
function pregLeituraHTML(e) {
  const r = pregFiltrar(PG.filtro, PG.busca), i = r.indexOf(e), prox = i >= 0 ? r[i + 1] : null, x = e.o === 'fsspx';
  const res = store.get('medRes:' + iso(HOJE()), ''), feita = res === e.l;
  return `<article class="stack-lg" aria-labelledby="pregTit">
    <div class="stack"><div><button type="button" class="linkbtn" style="margin-left:-6px" data-act="pregvolta">‹ Todos os textos</button></div>
      <span class="rubrica">${esc(e.q)}</span><h2 id="pregTit" tabindex="-1">${esc(e.t)}</h2><p class="muted">${esc(e.a)}${/^sem data/.test(e.d) ? '' : '<br>' + (x && !/Hojitas|Página da|Mouroux|Calixto|Toti|Herrera|Francisco \(|Lefebvre$/.test(e.a) ? 'Publicado em ' : '') + esc(e.d)}</p></div>
    <p class="${capClasse(e.r).trim()}">${esc(e.r)}</p>
    <div class="folio principal stack"><span class="rubrica">Para levar</span><p>${esc(e.l)}</p>
      <div>${feita ? '<p class="small muted" role="status" id="pregRes" tabindex="-1">É a sua resolução de hoje.</p>' : `<button type="button" class="btn" data-act="pregres" data-id="${esc(e.id)}">${res ? 'Trocar a resolução de hoje por esta' : 'Fazer disto a resolução de hoje'}</button>`}</div></div>
    ${e.n ? `<p class="small muted">${esc(e.n)}</p>` : ''}
    <div class="stack"><p class="small muted">Resumo redigido para o app, com palavras próprias; o original é mais completo.</p>
      <div><a class="btn" href="${esc(e.u)}" target="_blank" rel="noopener">Ler o original${x ? '' : ', em inglês'}</a></div>
      ${x ? `<div class="folio"><p class="small">Publicado na página da FSSPX no Brasil, que não está em plena comunhão com Roma.</p>${detHTML('preg-aviso', 'Entenda a situação', pregAvisoHTML())}</div>` : '<p class="small muted">Publicado na página da Fraternidade Sacerdotal São Pedro (FSSP).</p>'}</div>
    ${prox ? `<nav class="novlista" aria-label="Próximo texto"><a href="${pregRota(prox)}" data-act="pregprox" data-id="${esc(prox.id)}"><span><span class="small muted">Próximo</span><br><b>${esc(prox.t)}</b></span><span aria-hidden="true">›</span></a></nav>` : ''}
  </article>`;
}

/* Chamado por renderFormacao antes (rota) e depois (carga, foco e rolagem) de desenhar. */
function pregAntes(arg) {
  if (arg && arg[0] === 'pregacoes' && arg[1]) PG.id = arg[1];
  else if ((location.hash || '') === '#formacao' || (arg && arg[0])) PG.id = null;
  if (PG.id && !PG.antes) { PG.y = window.scrollY; PG.daLista = vistaAtual === 'formacao'; }
}
function pregDepois() {
  const sermao = typeof Sermoes !== 'undefined' && Sermoes.eh(PG.id);
  if (typeof Sermoes !== 'undefined' && !Sermoes.pronto() && !Sermoes.falhou())
    Sermoes.carregar().catch(() => {}).then(() => { if (vistaAtual === 'formacao' && store.get('fmParte', 'catecismo') === 'pregacoes') renderFormacao(); });
  if (sermao && Sermoes.pronto() && !Sermoes.achar(PG.id)) { PG.id = null; history.replaceState(null, '', '#formacao'); renderFormacao(); return; }
  if (!PREG && !PG.erro) {
    carregarPregacoes().catch(() => { PG.erro = true; }).then(() => { if (vistaAtual === 'formacao' && store.get('fmParte', 'catecismo') === 'pregacoes') renderFormacao(); });
    return;
  }
  if (PREG && PG.id && !sermao && !PREG.some(e => e.id === PG.id)) { PG.id = null; history.replaceState(null, '', '#formacao'); renderFormacao(); return; }   /* endereço que não existe */
  if (PG.antes === PG.id) return;
  const abriu = !!PG.id; PG.antes = PG.id;
  requestAnimationFrame(() => { window.scrollTo(0, abriu ? 0 : PG.y); if (abriu) { const h = document.getElementById('pregTit') || document.getElementById('sermTit'); if (h) h.focus({ preventScroll: true }); } });
}
function pregClique(act, id) {   /* devolve true se tratou */
  if (act === 'pregretry') { PG.erro = false; renderFormacao(); }
  else if (act === 'pregmais') { const n = PG.pag; PG.pag += PREG_PAG; pregPintarLista(); const a = document.querySelectorAll('#pregLista .novlista a')[n]; if (a) a.focus({ preventScroll: true }); }
  else if (act === 'pregvolta') { if (PG.daLista && history.length > 1) history.back(); else location.hash = '#formacao'; }
  else if (act === 'pregres') { const e = PREG.find(x => x.id === id); if (e) { store.set('medRes:' + iso(HOJE()), e.l); fmRedesenhar('#pregRes'); } }
  else if (act === 'pregprox') location.replace('#formacao/pregacoes/' + id);   /* sem empilhar: o Voltar e o "Todos os textos" levam à lista */
  else return false;
  return true;
}
function pregPintarLista() { const el = document.getElementById('pregLista'); if (el) el.innerHTML = pregListaHTML(); }

/* Convite discreto em outras telas: preenche o elemento `alvo` quando os dados chegam; sem dados, ele continua escondido. */
function pregConvite(alvo, dt, minimo) {
  if (!alvo) return;
  return carregarPregacoes().then(() => {
    const x = pregDoDia(dt)[0];
    if (!alvo.isConnected || !x || x.p < minimo) return;
    const noDia = x.p >= 90;   /* fora do próprio dia, o rótulo diz por que vale e o nome da festa não aparece */
    alvo.innerHTML = `<span class="rubrica">${!noDia ? pregQuando(x.p, dt) : minimo > 40 ? 'Sobre este dia' : 'Para ler hoje'}</span><h2>${esc(x.e.t)}</h2>
      <p class="muted">${esc(x.e.a)}.${noDia && pregOcasiaoDe(x.e.q, dt) ? ' ' + esc(x.e.q) + '.' : ''}</p><div><a class="btn" href="${pregRota(x.e)}">Ler o resumo</a></div>`;
    alvo.hidden = false;
  }).catch(() => { /* sem conexão na primeira vez: fica escondido */ });
}

/* ---------- Lembretes no calendário (.ics) ----------
   O app não tem servidor, então não manda notificações com ele fechado. O arquivo leva as datas para o calendário do
   telefone, que avisa sozinho. Horário local flutuante (sem fuso), de propósito: 6h é 6h onde a pessoa estiver. */
const LEMB_OPCOES = [
  ['angelus', 'Angelus às 6h, 12h e 18h', 'No Tempo Pascal, Regina Caeli.'],
  ['jejum', 'Dias de jejum', 'Aviso na véspera, às 20h.'],
  ['datas', 'Festas e tempos do ano', 'Dias santos, Septuagésima, Cinzas, Advento.'],
  ['primeiros', 'Primeiras sextas e primeiros sábados', 'Aviso às 8h do dia.']
];
const LEMB_DIAS = 365;
function lembretesICS(quais, hoje) {
  const ev = [], d8 = d => iso(d).replace(/-/g, ''), quer = k => quais.includes(k);
  const txt = s => String(s).replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n');
  /* aviso: minutos em relação ao começo do dia (negativo = antes) */
  const dia = (id, d, t, desc, aviso) => ev.push(['BEGIN:VEVENT', `UID:${id}-${d8(d)}@sub-tuum`, 'DTSTAMP:' + d8(hoje) + 'T120000Z', 'DTSTART;VALUE=DATE:' + d8(d), 'DTEND;VALUE=DATE:' + d8(add(d, 1)), 'SUMMARY:' + txt(t), ...(desc ? ['DESCRIPTION:' + txt(desc)] : []), 'TRANSP:TRANSPARENT',
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + txt(t), 'TRIGGER:' + (aviso < 0 ? '-' : '') + 'PT' + Math.abs(aviso) + 'M', 'END:VALARM', 'END:VEVENT']);
  if (quer('angelus')) for (const h of ['06', '12', '18']) ev.push(['BEGIN:VEVENT', `UID:angelus-${h}@sub-tuum`, 'DTSTAMP:' + d8(hoje) + 'T120000Z', `DTSTART:${d8(add(hoje, 1))}T${h}0000`, `DTEND:${d8(add(hoje, 1))}T${h}0500`, `RRULE:FREQ=DAILY;COUNT=${LEMB_DIAS}`, 'SUMMARY:Angelus', 'DESCRIPTION:' + txt('No Tempo Pascal, Regina Caeli.'), 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Angelus', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT']);
  for (let i = 1; i <= LEMB_DIAS; i++) {
    const d = add(hoje, i), k = datas(d.getFullYear()), wd = d.getDay();
    if (quer('jejum')) { const j = jejumTradicional(d); if (j.jejum) dia('jejum', d, statusTxt(j), j.nota + ' Disciplina do Código de 1917.', -240); }
    if (quer('datas')) {
      const g = diaSantoDeGuarda(d);
      if (g) dia('santo', d, g + ' (dia santo de guarda)', NOTA_GUARDA, -240);
      if (same(d, k.adv1)) dia('tempo', d, 'Começa o Advento', '', -240);
      if (same(d, k.septuagesima)) dia('tempo', d, 'Septuagésima', 'A Igreja começa a preparar a Quaresma. Cinzas: ' + dataCurta(k.cinzas) + '.', -7 * 1440 + 480);
      if (same(d, k.cinzas)) dia('tempo', d, 'Quarta-feira de Cinzas', '', -240);
      if (same(d, k.pascoa)) dia('tempo', d, 'Páscoa da Ressurreição', '', -240);
      if (same(d, k.pentecostes)) dia('tempo', d, 'Pentecostes', '', -240);
    }
    if (quer('primeiros') && d.getDate() <= 7) {
      if (wd === 5) dia('primeira', d, 'Primeira sexta-feira', 'Comunhão reparadora ao Sagrado Coração de Jesus.', 480);
      if (wd === 6) dia('primeiro', d, 'Primeiro sábado', 'Comunhão reparadora ao Imaculado Coração de Maria. A devoção inclui a confissão.', 480);
    }
  }
  const linhas = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sub Tuum Praesidium//Lembretes//PT', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Sub Tuum Praesidium', ...ev.flat(), 'END:VCALENDAR'];
  return linhas.map(icsDobrar).join('\r\n') + '\r\n';
}
/* RFC 5545: linha de no máximo 75 octetos, continuada por CRLF + espaço; sem cortar um caractere acentuado ao meio. */
function icsDobrar(l) {
  const larg = c => { const n = c.codePointAt(0); return n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4; };
  let out = '', w = 0;
  for (const c of l) { const n = larg(c); if (w + n > 74) { out += '\r\n '; w = 1; } out += c; w += n; }
  return out;
}
function lembretesHTML() {
  return `<div class="folio stack"><span class="rubrica">Lembretes no calendário</span>
    <p class="muted">O app não avisa quando está fechado. Leve as datas do próximo ano para o calendário do telefone, e ele avisa por você.</p>
    <div class="check" id="lembOpc">${LEMB_OPCOES.map(([v, t, s]) => `<label for="lb-${v}"><input type="checkbox" id="lb-${v}" value="${v}" ${v === 'angelus' ? '' : 'checked'}><span class="t">${esc(t)}<span class="sub">${esc(s)}</span></span></label>`).join('')}</div>
    <div><button type="button" class="btn" id="lembBtn">Criar arquivo de lembretes</button></div>
    <p class="small muted">Abra o arquivo com o app de calendário. Se puder, crie antes um calendário só para isto: fica fácil apagar tudo depois.</p>
    <p class="small" id="lembMsg" role="status"></p></div>`;
}
function ligarLembretes() {
  $('#lembBtn').addEventListener('click', async () => {
    const quais = [...document.querySelectorAll('#lembOpc input:checked')].map(i => i.value), msg = m => { const el = $('#lembMsg'); if (el) el.textContent = m; };
    if (!quais.length) return msg('Marque pelo menos um lembrete.');
    const r = await entregarArquivo('lembretes-' + iso(HOJE()) + '.ics', lembretesICS(quais, HOJE()), 'text/calendar');
    if (r) msg(r === 'partilhado' ? 'Arquivo entregue. Abra-o com o app de calendário.' : 'O arquivo foi para os downloads. Abra-o com o app de calendário.');
  });
}
/* Entrega um arquivo criado no aparelho: folha de compartilhar, se houver; senão, download. Devolve '' se a pessoa cancelou. */
async function entregarArquivo(nome, texto, mime) {
  const tipo = { type: mime };
  let arq = null; try { arq = new File([texto], nome, tipo); } catch (e) { /* navegador sem File */ }
  if (arq && navigator.share && navigator.canShare && navigator.canShare({ files: [arq] })) {
    try { await navigator.share({ files: [arq] }); return 'partilhado'; }
    catch (e) { if (e && (e.name === 'AbortError' || e.name === 'InvalidStateError')) return ''; }   /* cancelou ou a folha já está aberta; outro erro: baixa o arquivo */
  }
  const url = URL.createObjectURL(new Blob([texto], tipo)), a = document.createElement('a');
  a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  return 'baixado';
}
