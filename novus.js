/* =====================================================================
   MISSA NOVA (rito romano atual) — dentro da aba #missa, separada do Missal de 1962.
   Dia e referências: novusDoDia(data) (novus-dados.js). Aqui só a tela.
   O app não traz os textos com direitos reservados (Santa Sé, CNBB, leituras): a pessoa pode
   importar um arquivo seu, guardado só neste aparelho (IndexedDB). Ele nunca entra no
   repositório, no precache, na cópia de segurança nem no cartão. Formato: tools/novus/FORMATO.txt.
   Nada aqui lê os dados do Missal de 1962 além das partes comuns de ordinario.json (NOVUS_PARTES).
   Depende do script principal e de missal.js (linha, rub, MLANG, heroHTML...).
   ===================================================================== */

/* ---------- Arquivo da pessoa: validador (entrada não confiável) ---------- */
const NOVUS_FORMATO = 'stp-missa-nova';
const NOVUS_MAX = 6 * 1024 * 1024, NOVUS_MAX_TEXTO = 20000, NOVUS_MAX_DIAS = 1500;
const NOVUS_CAMPOS = ['entrada', 'atoPenitencial', 'coleta', 'leitura1', 'salmo', 'leitura2', 'aclamacao', 'evangelho',
  'oferendas', 'prefacio', 'oracaoEucaristica', 'antifonaComunhao', 'posComunhao', 'bencao'];

function novusValidarArquivo(cru) {
  const nao = erro => ({ ok: false, erro });
  const obj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  if (typeof cru !== 'string' || !cru.trim()) return nao('O arquivo está vazio.');
  if (cru.length > NOVUS_MAX) return nao('O arquivo é grande demais (o limite é de 6 MB).');
  let j;
  try { j = JSON.parse(cru.replace(/^\uFEFF/, '')); } catch (e) { return nao('O arquivo não é um JSON válido.'); }
  if (!obj(j) || j.formato !== NOVUS_FORMATO) return nao('Este arquivo não é de textos da Missa nova (falta "formato": "stp-missa-nova").');
  if (j.versao !== 1) return nao('Versão do arquivo não reconhecida (esperada: 1).');
  const extra = Object.keys(j).find(k => !['formato', 'versao', 'titulo', 'dias', 'fixos'].includes(k));
  if (extra !== undefined) return nao('Campo desconhecido: ' + extra.slice(0, 40));
  const texto = (v, max) => typeof v === 'string' && v.trim() !== '' && v.length <= max && !/[\u0000-\u0008\u000B-\u001F\u007F]/.test(v.replace(/\r\n/g, '\n')) && !/<[a-z!\/?]/i.test(v);
  const partes = (v, onde) => {
    if (!obj(v)) return { erro: onde + ': esperado um objeto com as partes da Missa.' };
    const r = {};
    for (const k of Object.keys(v)) {
      if (!NOVUS_CAMPOS.includes(k)) return { erro: onde + ': parte desconhecida "' + k.slice(0, 40) + '".' };
      const p = v[k];
      if (!obj(p) || !Object.keys(p).length || Object.keys(p).some(x => x !== 'la' && x !== 'pt')) return { erro: onde + ', ' + k + ': use só "la" e "pt".' };
      r[k] = {};
      for (const l of Object.keys(p)) {
        if (!texto(p[l], NOVUS_MAX_TEXTO)) return { erro: onde + ', ' + k + ': o texto deve ser simples (sem HTML), não vazio e com até 20 mil caracteres.' };
        r[k][l] = p[l].replace(/\r\n/g, '\n');
      }
    }
    return { r };
  };
  const out = { formato: NOVUS_FORMATO, versao: 1, titulo: '', dias: {}, fixos: {} };
  if (j.titulo !== undefined) { if (!texto(j.titulo, 120)) return nao('O título deve ser um texto simples de até 120 caracteres.'); out.titulo = j.titulo; }
  if (j.fixos !== undefined) { const f = partes(j.fixos, 'fixos'); if (f.erro) return nao(f.erro); out.fixos = f.r; }
  if (j.dias !== undefined) {
    if (!obj(j.dias)) return nao('"dias" deve ser um objeto com uma chave por data.');
    const ks = Object.keys(j.dias);
    if (ks.length > NOVUS_MAX_DIAS) return nao('Datas demais no arquivo (o limite é ' + NOVUS_MAX_DIAS + ').');
    for (const k of ks) {
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(k);
      const d = m && new Date(Date.UTC(+m[1], m[2] - 1, +m[3]));
      if (!m || d.toISOString().slice(0, 10) !== k) return nao('Data inválida em "dias": ' + k.slice(0, 20) + ' (use AAAA-MM-DD).');
      const p = partes(j.dias[k], k); if (p.erro) return nao(p.erro);
      out.dias[k] = p.r;
    }
  }
  if (!Object.keys(out.dias).length && !Object.keys(out.fixos).length) return nao('O arquivo não traz nenhum texto.');
  return { ok: true, dados: out };
}

/* ---------- Guarda: só IndexedDB deste aparelho ---------- */
let nvArq = null, nvArqLido = null, nvArqMsg = '';   /* arquivo em memória; promessa de leitura; aviso da última ação */
function nvBanco(modo, fn) {
  return new Promise((ok, falha) => {
    const ab = indexedDB.open('stp-novus', 1);
    ab.onupgradeneeded = () => ab.result.createObjectStore('arquivo');
    ab.onerror = () => falha(ab.error);
    ab.onsuccess = () => {
      const db = ab.result, tx = db.transaction('arquivo', modo), req = fn(tx.objectStore('arquivo'));
      tx.oncomplete = () => { db.close(); ok(req.result); };
      tx.onerror = tx.onabort = () => { db.close(); falha(tx.error); };
    };
  });
}
/* o que está guardado também passa pelo validador antes de ir para a tela */
function nvLer() {
  if (!nvArqLido) nvArqLido = nvBanco('readonly', s => s.get('atual'))
    .then(v => { const r = typeof v === 'string' ? novusValidarArquivo(v) : null; nvArq = r && r.ok ? r.dados : null; })
    .catch(() => { nvArq = null; });
  return nvArqLido;
}
async function nvImportar(arquivo) {
  if (arquivo.size > NOVUS_MAX) { nvArqMsg = 'O arquivo é grande demais (o limite é de 6 MB).'; return; }
  const r = novusValidarArquivo(await arquivo.text().catch(() => ''));
  if (!r.ok) { nvArqMsg = r.erro + (nvArq ? ' O arquivo anterior continua guardado.' : ''); return; }
  try {
    await nvBanco('readwrite', s => s.put(JSON.stringify(r.dados), 'atual'));
    nvArqMsg = 'Arquivo guardado neste aparelho.';
  } catch (e) { nvArqMsg = 'O aparelho não deixou guardar o arquivo; ele vale só enquanto o app estiver aberto.'; }
  nvArq = r.dados; nvArqLido = Promise.resolve();
}
async function nvApagar() {
  try { await nvBanco('readwrite', s => s.delete('atual')); nvArq = null; nvArqMsg = 'Arquivo apagado deste aparelho.'; }
  catch (e) { nvArqMsg = 'Não foi possível apagar. Tente de novo.'; }
}

/* ---------- Partes que o app já tem e que são iguais no Missal atual ---------- */
/* [bloco de ordinario.json, começo do latim, marca]. Só o que tem o mesmo texto latino no rito atual;
   o que mudou em 1969 (Confiteor, ofertório, Cânon, embolismo, orações da comunhão) fica de fora.
   A grafia latina é a do restante do app. tools/testes/novus-arquivo.js confere cada linha. */
const NOVUS_PARTES = {
  sinal: [['pe', 'In nómine Patris', 'S']],
  saudacao: [['coleta', 'Dóminus vobíscum', 'V'], ['coleta', 'Et cum spíritu', 'R']],
  /* no rito atual cada invocação se diz, em regra, duas vezes */
  kyrie: [['kyrie', 'Kýrie', 'V'], ['kyrie', 'Kýrie', 'R'], ['kyrie', 'Christe', 'V'], ['kyrie', 'Christe', 'R'], ['kyrie', 'Kýrie', 'V'], ['kyrie', 'Kýrie', 'R']],
  gloria: [['gloria', 'Glória in excélsis', 't']],
  oremos: [['coleta', 'Orémus', 'V']],
  graças: [['epistola', 'Deo grátias', 'R']],
  evangelho: [['evangelho', 'Dóminus vobíscum', 'V'], ['evangelho', 'Et cum spíritu', 'R'], ['evangelho', 'Glória tibi', 'R']],
  louvor: [['evangelho', 'Laus tibi', 'R']],
  credo: [['credo', 'Credo in unum', 't']],
  orate: [['ofertorio', 'Oráte, fratres', 'V'], ['ofertorio', 'Suscípiat', 'R']],
  dialogo: [['prefacio', 'Dóminus vobíscum', 'V'], ['prefacio', 'Et cum spíritu', 'R'], ['prefacio', 'Sursum corda', 'V'], ['prefacio', 'Habémus ad', 'R'], ['prefacio', 'Grátias agámus', 'V'], ['prefacio', 'Dignum et justum', 'R']],
  sanctus: [['prefacio', 'Sanctus, Sanctus', 't']],
  pater: [['pater', 'Orémus: Præcéptis', 'V'], ['pater', 'Pater noster', 't'], ['pater', 'Sed líbera', 't']],
  pax: [['pater', 'Pax ', 'V'], ['pater', 'Et cum spíritu', 'R']],
  agnus: [['agnus', 'Agnus Dei, qui tollis peccáta mundi: miserére', 't'], ['agnus', 'Agnus Dei, qui tollis peccáta mundi: miserére', 't'], ['agnus', 'Agnus Dei, qui tollis peccáta mundi: dona nobis', 't']],
  ecce: [['comunhao', 'Ecce Agnus Dei', 'V'], ['comunhao', 'Dómine, non sum dignus', 'R']],
  bencao: [['conclusao', 'Dóminus vobíscum', 'V'], ['conclusao', 'Et cum spíritu', 'R'], ['conclusao', 'Benedícat vos', 'V'], ['conclusao', 'Amen', 'R']],
  ite: [['conclusao', 'Ite, Missa est.', 'V'], ['conclusao', 'Deo grátias.', 'R']]
};
/* Devolve [{w, la, pt}] de uma parte; o sinal ✠ só fica onde o gesto continua (sinal da cruz e bênção) */
function novusLinhas(ordo, nome) {
  return NOVUS_PARTES[nome].map(([b, ini, w]) => {
    const bloco = ordo.blocos.find(x => x.id === b);
    let it = bloco && bloco.itens.find(x => x.la && x.la.startsWith(ini));
    if (!it) return null;
    /* o Missal atual começa o convite ao Pai-Nosso em "Præcéptis", sem "Orémus" (o ordinario.json é o de 1962 e fica como está) */
    if (nome === 'pater' && ini.startsWith('Orémus')) it = { la: it.la.replace(/^Orémus: /, ''), pt: it.pt.replace(/^Oremos\. /, '') };
    const limpo = s => nome === 'sinal' || nome === 'bencao' ? s : s.replace('vobís ✠ cum', 'vobíscum').replace('con ✠ vosco', 'convosco').replace(/✠ ?/g, '');
    return { w, la: limpo(it.la), pt: limpo(it.pt) };
  }).filter(Boolean);
}

/* ---------- Tela ---------- */
let nvOrdo = null, nvOrdoErro = false, nvOrdoLendo = null;
function nvCarregar() {
  if (!nvOrdoLendo) nvOrdoLendo = fetch('data/missal/ordinario.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(o => { nvOrdo = o; nvOrdoErro = false; }).catch(() => { nvOrdoErro = true; nvOrdoLendo = null; });
  return Promise.all([nvOrdoLendo, nvLer()]);
}
const novusEscolhido = () => store.get('missaRito', '1962') === 'nova';
/* Seletor no topo da Missa, nas duas telas */
const ritoHTML = () => `<div class="seg mrito" role="group" aria-label="Qual Missa" id="mRito">${[['1962', 'Missal de 1962'], ['nova', 'Missa nova']].map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${(v === 'nova') === (novusEscolhido() && !mSo1962)}">${l}</button>`).join('')}</div>`;
function ligarRito() {
  const s = document.getElementById('mRito'); if (!s) return;
  s.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    mSo1962 = false; store.set('missaRito', b.dataset.v);
    try { localStorage.removeItem('stp:missaLugar'); } catch (err) {}
    renderMissa(); window.scrollTo(0, 0);
    const novo = document.querySelector('#mRito [aria-pressed="true"]'); if (novo) novo.focus({ preventScroll: true });
  });
}

const NV_COR = { v: 'v', w: 'w', g: 'g', r: 'r', p: 'p', n: 'n', violeta: 'v', roxo: 'v', branco: 'w', verde: 'g', vermelho: 'r', rosa: 'p', preto: 'n' };
const NV_LEITURA = { primeira: 'Primeira leitura', leitura1: 'Primeira leitura', salmo: 'Salmo responsorial', segunda: 'Segunda leitura', leitura2: 'Segunda leitura', sequencia: 'Sequência', aclamacao: 'Aclamação ao Evangelho', evangelho: 'Evangelho' };
const nvNorm = s => String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const nvTipo = t => { const n = nvNorm(t).replace(/[^a-z0-9]/g, ''); return { '1aleitura': 'leitura1', primeiraleitura: 'leitura1', primeira: 'leitura1', leitura: 'leitura1', salmoresponsorial: 'salmo', '2aleitura': 'leitura2', segundaleitura: 'leitura2', segunda: 'leitura2' }[n] || n; };

/* Texto do arquivo da pessoa para uma parte: só texto, escapado; a data vale mais que "fixos" */
function nvMeu(dia, campo) {
  if (!nvArq) return '';
  const p = (nvArq.dias[dia] || {})[campo] || nvArq.fixos[campo]; if (!p) return '';
  const paragrafos = s => s.split('\n').filter(x => x.trim()).map(x => `<p>${esc(x)}</p>`).join('');
  const L = p.la && (MLANG !== 'pt' || !p.pt) ? `<div class="ml" lang="la">${paragrafos(p.la)}</div>` : '';
  const P = p.pt && (MLANG !== 'la' || !p.la) ? `<div class="mp">${paragrafos(p.pt)}</div>` : '';
  return `<div class="nv-meu"><p class="nv-de">Do seu arquivo</p><div class="mlin${L && P ? ' par' : ''}">${L}${P}</div></div>`;
}

function novusCorpo(dt, d, c) {
  const dia = iso(dt);
  const L = nome => novusLinhas(nvOrdo, nome).map(x => linha(x.w, x.la, x.pt)).join('');
  const R = s => `<p class="mrub">${esc(s)}</p>`;
  const meu = k => nvMeu(dia, k);
  const h = s => `<h3 class="mparte">${esc(s)}</h3>`;
  const refs = d.leituras;
  const ler = (tipo, rotulo, depois = '') => {
    const l = refs.filter(x => nvTipo(x.tipo) === tipo), m = meu(tipo);
    if (!l.length && !m && (tipo === 'leitura2' || tipo === 'sequencia')) return '';
    return h(rotulo) + l.map(x => `<p class="nv-ref">${esc(x.ref)}</p>`).join('') + m + depois;
  };
  /* parte dita só em certos dias: nos outros fica recolhida, sem sumir */
  const talvez = (titulo, vale, corpo) => vale ? h(titulo) + corpo : `<details class="det nv-talvez"><summary>${esc(titulo)}: hoje, em regra, não se diz</summary><div class="det-corpo">${corpo}</div></details>`;
  const bloco = (id, titulo, latim, corpo) => `<section class="folio mbloco" id="m-n-${id}"><div class="mcab"><h2>${titulo}</h2><span class="mla">${latim}</span></div>${corpo}</section>`;
  return bloco('iniciais', 'Ritos iniciais', 'Ritus initiales',
      h('Entrada') + R('De pé. Enquanto o sacerdote vai ao altar, canta-se ou lê-se o canto de entrada.') + meu('entrada') +
      L('sinal') + L('saudacao') + R('O sacerdote saúda o povo; há outras fórmulas além desta.') +
      h('Ato penitencial') + R('Convite e um breve silêncio para o exame. A fórmula é escolhida pelo sacerdote; aos domingos pode dar lugar à aspersão da água benta.') + meu('atoPenitencial') +
      R('Segue o Kyrie, quando não faz parte da fórmula escolhida.') + L('kyrie') +
      talvez('Glória', c.gloria, R('Aos domingos fora do Advento e da Quaresma, nas solenidades e nas festas.') + L('gloria')) +
      h('Oração do dia') + L('oremos') + R('Um momento de silêncio e a oração própria do dia (Coleta). O povo responde Amém.') + meu('coleta')) +
    bloco('palavra', 'Liturgia da Palavra', 'Liturgia verbi',
      ler('leitura1', 'Primeira leitura', R('Sentados. No fim, o povo responde:') + L('graças')) +
      ler('salmo', 'Salmo responsorial') +
      ler('leitura2', 'Segunda leitura', L('graças')) +
      ler('sequencia', 'Sequência') +
      ler('aclamacao', 'Aclamação ao Evangelho', R('De pé. Aleluia; na Quaresma, outra aclamação.')) +
      ler('evangelho', 'Evangelho', L('evangelho') + R('Depois da proclamação:') + L('louvor')) +
      h('Homilia') + R('Sentados.') +
      talvez('Profissão de fé', c.credo, R('De pé, aos domingos e nas solenidades. Inclina-se às palavras da Encarnação (no Natal e na Anunciação, de joelhos).') + L('credo') +
        `<details class="det"><summary>Símbolo dos Apóstolos (pode ser usado no lugar)</summary><div class="det-corpo">${linha('t', ORACOES.credo.la, ORACOES.credo.pt)}</div></details>`) +
      h('Oração dos fiéis') + R('De pé. Intenções pela Igreja, pelo mundo, pelos que sofrem e pela comunidade.')) +
    bloco('eucaristia', 'Liturgia Eucarística', 'Liturgia eucharistica',
      h('Preparação das oferendas') + R('Sentados. Pão e vinho são levados ao altar; o sacerdote os apresenta a Deus. Depois convida à oração:') + L('orate') +
      h('Oração sobre as oferendas') + meu('oferendas') + R('O povo responde Amém.') +
      h('Oração Eucarística') + L('dialogo') +
      h(d.prefacio ? 'Prefácio: ' + d.prefacio : 'Prefácio') + R('O prefácio muda conforme o dia e a Oração Eucarística.') + meu('prefacio') +
      L('sanctus') +
      R('De joelhos para a consagração. O sacerdote reza a Oração Eucarística; o Cânon Romano é a primeira delas. Nas elevações, adora-se em silêncio; depois da consagração, o povo diz uma aclamação. A oração termina com a doxologia, e o povo responde Amém.') +
      meu('oracaoEucaristica')) +
    bloco('comunhao', 'Rito da Comunhão', 'Ritus communionis',
      h('Pai-Nosso') + R('De pé. O povo reza junto com o sacerdote.') + L('pater') + R('O sacerdote continua com uma oração, e o povo a conclui com uma aclamação.') +
      h('Rito da paz') + R('O sacerdote reza pela paz e a anuncia; pode seguir o sinal da paz.') + L('pax') +
      h('Fração do pão') + L('agnus') + R('Pode repetir-se enquanto dura a fração; a última vez termina sempre pedindo a paz.') +
      h('Comunhão') + R('O sacerdote mostra a Hóstia e acrescenta um convite à ceia do Cordeiro:') + L('ecce') + R('Diz-se uma só vez, o sacerdote e o povo juntos.') + meu('antifonaComunhao') +
      R('Quem não puder comungar pode fazer a comunhão espiritual:') + `<div class="mesp"><p class="mp">${esc(ORACOES.comunhao.pt)}</p></div>` +
      h('Oração depois da Comunhão') + L('oremos') + meu('posComunhao')) +
    bloco('finais', 'Ritos finais', 'Ritus conclusionis',
      R('Avisos, se houver.') + L('bencao') + meu('bencao') + L('ite') +
      R('Há outras fórmulas de despedida; na Oitava da Páscoa e em Pentecostes acrescentam-se dois aleluias.'));
}

const NOVUS_GRAU_ROTULO = { memoria: 'memória', feria: 'féria' };

/* Glória e Credo: só decide se a parte aparece aberta ou recolhida */
function novusContexto(dt, d) {
  const k = datas(dt.getFullYear()), ep = diff(k.pascoa, dt), grau = nvNorm(d.grau), tempo = nvNorm(d.tempo), dom = dt.getDay() === 0;
  const sole = grau.includes('solenidade'), penit = /advento|quaresma/.test(tempo);
  const oitava = (ep >= 0 && ep <= 7) || (dt.getMonth() === 11 && dt.getDate() >= 25);
  const finados = dt.getMonth() === 10 && dt.getDate() === 2;   /* o Missal não traz Glória nem Credo nesse dia */
  return {
    gloria: !finados && (ep === -3 || sole || oitava || grau.includes('festa') || (dom && !penit)),   /* ep -3: Quinta-feira Santa */
    credo: !finados && ep !== -3 && (dom || (sole && !(ep > 0 && ep < 7))),   /* os dias da Oitava da Páscoa têm grau de solenidade, mas não Credo */
    semMissa: ep === -2 ? 'Sexta-feira Santa: não se celebra a Missa. A Igreja faz a celebração da Paixão do Senhor.' :
      ep === -1 ? 'Sábado Santo: durante o dia não se celebra a Missa. À noite, a Vigília Pascal, com rito próprio.' : ''
  };
}
/* o que vem de novusDoDia, sem confiar no formato */
function nvDia(dt) {
  let d = null;
  try { d = typeof novusDoDia === 'function' ? novusDoDia(dt) : null; } catch (e) { d = null; }
  if (!d || typeof d !== 'object') return null;
  const t = v => typeof v === 'string' || typeof v === 'number' ? String(v) : v && typeof v.nome === 'string' ? v.nome : '';
  const lista = v => Array.isArray(v) ? v : v ? [v] : [];
  return {
    nome: t(d.nome), nomeLa: t(d.nomeLa), grau: t(d.grau), cor: NV_COR[nvNorm(d.cor)] || 'g', tempo: t(d.tempo), semana: t(d.semana),
    cicloDominical: t(d.cicloDominical), cicloFerial: t(d.cicloFerial), prefacio: t(d.prefacio),
    facultativas: lista(d.facultativas).map(t).filter(Boolean),
    leituras: lista(d.leituras).filter(x => x && x.ref).map(x => ({ tipo: t(x.tipo), ref: t(x.ref) })),
    fontes: lista(d.fontes).map(x => typeof x === 'string' ? x : x && (x.titulo || x.nome || x.url)).filter(x => typeof x === 'string')
  };
}

function nvArquivoHTML(dia) {
  const n = nvArq ? Object.keys(nvArq.dias).length : 0;
  return `<section class="secao stack nv-arquivo" id="m-n-arquivo" aria-labelledby="nvArqT">
    <h2 id="nvArqT">Meu arquivo de textos</h2>
    ${nvArq ? `<p class="small">${nvArq.titulo ? `<strong>${esc(nvArq.titulo)}</strong>. ` : ''}${n === 1 ? '1 data' : n + ' datas'}${Object.keys(nvArq.fixos).length ? ' e partes fixas' : ''}, guardado só neste aparelho.${nvArq.dias[dia] ? '' : ' Não traz textos próprios para este dia.'}</p>`
    : '<p class="small muted">Se você tiver as orações e leituras num arquivo seu, pode mostrá-las aqui. Ele fica só neste aparelho.</p>'}
    <div class="row">
      <button class="btn" type="button" id="nvUsar">${nvArq ? 'Trocar arquivo' : 'Usar meu arquivo'}</button>
      ${nvArq ? '<button class="btn" type="button" id="nvApagar">Apagar arquivo</button>' : ''}
      <input type="file" id="nvFile" accept=".json,application/json" hidden>
    </div>
    <p class="small" id="nvMsg" role="status">${esc(nvArqMsg)}</p>
  </section>`;
}

function renderNovus() {
  const el = $('#v-missa');
  if (!nvOrdo) {
    el.innerHTML = `<div class="stack-lg"><div class="stack">${ritoHTML()}<h1>Missa nova</h1>
      ${nvOrdoErro ? '<p class="muted">Não foi possível carregar. Abra o app uma vez com internet para guardá-lo no aparelho.</p><div><button class="btn" type="button" id="mRetry">Tentar de novo</button></div>' : esqueletoHTML(5)}</div></div>`;
    ligarRito();
    const volta = () => { if (!el.hidden && novusEscolhido()) renderMissa(); };
    if (nvOrdoErro) $('#mRetry').addEventListener('click', () => { nvOrdoErro = false; renderMissa(); });
    else nvCarregar().then(volta);
    return;
  }
  const lugar = mVoltar ? mLugar() : null;
  if (lugar && !missaDia && lugar.d !== iso(HOJE()) && isoOk(lugar.d)) missaDia = fromIso(lugar.d);
  const dt = missaDia || HOJE(), hoje = HOJE(), proxDom = add(hoje, (7 - hoje.getDay()) % 7);
  const d = nvDia(dt);
  const cor = d ? d.cor : diaLiturgico(dt).cor, nome = (d && d.nome || 'Missa nova').replace(/^[^,]+-feira, \d+º? de dezembro, |^Sábado, \d+º? de dezembro, /, '');   /* 17 a 24/12: a data já está no botão */
  const c = d ? novusContexto(dt, d) : null;
  const dataLonga = DIAS[dt.getDay()].toLowerCase() + ', ' + (dt.getDate() === 1 ? '1º' : dt.getDate()) + ' de ' + MESES[dt.getMonth()] + (dt.getFullYear() !== hoje.getFullYear() ? ' de ' + dt.getFullYear() : '');
  const ciclo = d && [d.cicloDominical && 'Ano ' + d.cicloDominical, d.cicloFerial && dt.getDay() !== 0 && 'ferial ' + d.cicloFerial].filter(Boolean).join(', ');
  const corpo = !d ? '' : c.semMissa ? '' : novusCorpo(dt, d, c);
  const indice = [['m-n-leituras', 'Leituras do dia'], ['m-n-iniciais', 'Ritos iniciais'], ['m-n-palavra', 'Liturgia da Palavra'], ['m-n-eucaristia', 'Liturgia Eucarística'], ['m-n-comunhao', 'Rito da Comunhão'], ['m-n-finais', 'Ritos finais'], ['m-n-arquivo', 'Meu arquivo de textos']]
    .filter(([id]) => id === 'm-n-arquivo' || (id === 'm-n-leituras' ? d && d.leituras.length : corpo));
  el.innerHTML = `
  <div class="stack-lg nv">
    ${heroHTML(cor, '', `
      <div class="mcabeca">
        ${h1HTML(nome)}
        ${d && d.nomeLa ? `<p class="mlatim"><i lang="la">${esc(d.nomeLa)}</i></p>` : ''}
        ${d ? `<p class="mmeta">${[CORES[cor], esc(NOVUS_GRAU_ROTULO[d.grau] || d.grau), ciclo && esc(ciclo)].filter(Boolean).join(' · ')}</p>` : ''}
        <div class="mnav">
          <button class="btn" type="button" id="mPrev" aria-label="Dia anterior"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
          <label class="mdata"><span class="mdata-txt" aria-hidden="true" data-d="${iso(dt)}">${esc(dataLonga)}</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5"/></svg>
            <input type="date" id="mData" value="${iso(dt)}" aria-label="Escolher o dia. Dia atual: ${esc(dataLonga)}"></label>
          <button class="btn" type="button" id="mNext" aria-label="Dia seguinte"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
        </div>
        ${same(dt, hoje) && same(dt, proxDom) ? '' : `<div class="mir">${same(dt, hoje) ? '' : '<button type="button" id="mHoje">Voltar a hoje</button>'}${same(dt, proxDom) ? '' : `<button type="button" id="mDom">${hoje.getDay() === 0 ? 'Ir ao domingo' : 'Ir ao próximo domingo'}</button>`}</div>`}
        ${ritoHTML()}
      </div>`)}
    ${!d ? '<div class="aviso"><p>O calendário da Missa nova não está disponível para este dia.</p></div>' : ''}
    ${d && d.facultativas.length ? `<p class="small muted">Memórias facultativas neste dia: ${d.facultativas.map(esc).join('; ')}.</p>` : ''}
    ${c && c.semMissa ? `<div class="aviso"><p>${esc(c.semMissa)}</p></div>` : ''}
    ${d && d.leituras.length ? `<section class="folio" id="m-n-leituras"><span class="rubrica">Leituras do dia</span><dl class="nv-leituras">${d.leituras.map(l => `<div><dt>${esc(NV_LEITURA[nvTipo(l.tipo)] || l.tipo)}</dt><dd>${esc(l.ref)}</dd></div>`).join('')}</dl></section>` : ''}
    ${c && c.semMissa ? ['leitura1', 'salmo', 'leitura2', 'evangelho'].map(k => nvMeu(iso(dt), k)).join('') : ''}
    ${corpo}
    ${nvArquivoHTML(iso(dt))}
    <section class="secao stack">
      <p class="small muted">Aqui estão a ordem da Missa, explicada com palavras do app, e as orações cujo latim é o mesmo que o app já traz (conferido com o Missal Romano de 2008). O português é tradução de apoio do app, não a oficial: na paróquia, siga a assembleia.</p>
      ${d && d.fontes.length ? `<details class="det"><summary>Fontes do calendário</summary><div class="det-corpo">${d.fontes.map(f => `<p class="small muted nv-fonte">${esc(f)}</p>`).join('')}</div></details>` : ''}
    </section>
  </div>

  <div class="mslim" id="mSlim" aria-hidden="true" data-cor="${cor}"><span>${esc(nome)}</span></div>
  <div class="thumbbar" id="mThumb"><div class="thumb-in">
    <div class="seg" role="group" aria-label="Idioma" id="mLang">${[['la', 'Latim'], ['pt', 'Português'], ['ambos', 'Ambos']].map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${MLANG === v}">${l}</button>`).join('')}</div>
    <button class="btn" type="button" id="mIndiceBtn" aria-haspopup="dialog">Índice</button>
  </div></div>
  <dialog class="sheet" id="mIndice" aria-label="Partes da Missa">
    <div class="sheet-head"><span class="titsec">Partes da Missa</span><button type="button" class="linkbtn" data-fechar>Fechar</button></div>
    <ul>${indice.map(([id, t]) => `<li><a href="#missa" data-alvo="${id}">${t}</a></li>`).join('')}</ul>
  </dialog>`;

  const ir = (x, foco) => {
    missaDia = x; renderMissa(); window.scrollTo(0, 0);
    const alvo = document.getElementById(foco) || document.querySelector('#v-missa h1');
    if (alvo) { if (!alvo.matches('button, input')) alvo.setAttribute('tabindex', '-1'); alvo.focus({ preventScroll: true }); }
    const n = nvDia(x); anunciarDia(n && n.nome || 'Missa nova', x);
  };
  $('#mPrev').addEventListener('click', () => ir(add(dt, -1), 'mPrev'));
  $('#mNext').addEventListener('click', () => ir(add(dt, 1), 'mNext'));
  const bH = $('#mHoje'), bD = $('#mDom');
  if (bH) bH.addEventListener('click', () => ir(hoje));
  if (bD) bD.addEventListener('click', () => ir(proxDom));
  const campo = $('#mData');
  campo.addEventListener('click', () => { try { campo.showPicker(); } catch (e) {} });
  campo.addEventListener('change', e => { if (e.target.value) ir(fromIso(e.target.value), 'mData'); });
  ligarRito();
  ligarLinhaFina();
  ajustarData(dt, hoje);
  const topo = document.querySelector('.top'); if (topo) topo.dataset.cor = cor;
  $('#mLang').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { MLANG = b.dataset.v; store.set('missaLang', MLANG); renderMissa(); } });
  const fIndice = $('#mIndice');
  $('#mIndiceBtn').addEventListener('click', () => fIndice.showModal());
  fIndice.addEventListener('click', e => {
    const r = fIndice.getBoundingClientRect();
    const a = e.target.closest('a[data-alvo]');
    if (a) e.preventDefault();
    if (a || e.clientY < r.top || e.target.closest('[data-fechar]')) fIndice.close();
    const alvo = a && document.getElementById(a.dataset.alvo);
    if (alvo) alvo.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  });
  const file = $('#nvFile'), redesenhar = () => {
    if (el.hidden || !novusEscolhido()) return;
    const y = window.scrollY; renderMissa(); window.scrollTo(0, y);
    const b = $('#nvUsar'); if (b) b.focus({ preventScroll: true });
  };
  $('#nvUsar').addEventListener('click', () => file.click());
  file.addEventListener('change', () => { if (file.files[0]) nvImportar(file.files[0]).then(redesenhar); });
  const ap = $('#nvApagar');   /* dois toques: o primeiro só avisa */
  if (ap) ap.addEventListener('click', () => {
    if (!ap.dataset.certeza) { ap.dataset.certeza = '1'; ap.textContent = 'Tocar de novo para apagar'; return; }
    nvApagar().then(redesenhar);
  });
  nvArqMsg = '';
  if (mVoltar) {
    mVoltar = false;
    if (lugar && lugar.d === iso(dt)) irNaMissa(() => {
      const x = document.getElementById(lugar.id); if (!x) return null;
      const r = x.getBoundingClientRect();
      return r.top + window.scrollY + lugar.r * r.height;
    });
  }
}

if (typeof module !== 'undefined' && module.exports) module.exports = { novusValidarArquivo, novusLinhas, NOVUS_PARTES, NOVUS_CAMPOS, NOVUS_MAX, NOVUS_MAX_TEXTO, NOVUS_MAX_DIAS };
