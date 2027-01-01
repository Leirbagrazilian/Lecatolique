/* Bíblia em um ano (#biblia). Carregado depois de formacao.js e antes do script principal: aqui só há declarações.
   `store`, `esc`, `iso`, `HOJE`, `detHTML` etc. vêm do script principal e só são usados quando a tela é desenhada.

   O app não traz texto bíblico: indica só o trecho; o texto está na Bíblia de quem lê.
   Três planos, cada um com o seu progresso em `biblia:<id>` = { ini, lido, ult? }:
   - historia: "História da salvação", 365 dias, três leituras por dia (data/biblia.json, gerado por tools/biblia/gerar_plano.js);
   - ano: "Ordem da Bíblia", os 1334 capítulos em ordem canônica (bibPlano('ano') em formacao.js; o plano antigo, que continua);
   - evangelhos: "Evangelhos em 90 dias".
   O plano segue quem lê, não o calendário: o dia N é o próximo não lido. Nada aqui mede atraso, dias perdidos ou sequência.
   Chaves: fmPlano (plano à vista), bibEd (edição), bibPag (páginas digitadas; 0 = usar a da edição), bibFim (data de término desejada). */

const BIB_FAIXAS = [['hist', 'História da salvação'], ['nt', 'Novo Testamento'], ['sab', 'Salmos e Sabedoria']];
const BIB_N = { historia: 365, ano: 365, evangelhos: 90 };
const BIB_PAL_MIN = 200;   /* palavras por minuto: só uma estimativa */
/* Páginas de edições (valores de anúncios de livrarias, aproximados; a Ave-Maria varia conforme a edição). A de Jerusalém só entra como valor inicial. */
const BIB_PAG = { 'b-avemaria': 1632, 'b-matos': 2096, jerusalem: 2208 };
/* Um período por trecho da linha da história da salvação; frases escritas para o app, sem citações. */
const BIB_PERIODOS = {
  origens: ['Origens e patriarcas', 'Deus cria o mundo e o homem cai, mas não é abandonado: chama Abraão e faz dele pai de um povo. O livro de Jó, o justo provado, fecha esta primeira parte.'],
  exodo: ['Êxodo e Aliança', 'Deus liberta o povo da escravidão, dá-lhe a Lei no Sinai e o conduz pelo deserto. Levítico, Números e Deuteronômio são o tempo da formação: culto, leis e a renovação da aliança antes da terra prometida.'],
  terra: ['A terra prometida e os Juízes', 'Sob Josué o povo entra na terra. Nos tempos dos Juízes o povo se afasta e volta, e Deus suscita libertadores. Rute, uma estrangeira fiel, prepara a linhagem de Davi.'],
  reino: ['Davi e Salomão', 'Israel pede um rei. Samuel unge Davi, de cuja linhagem virá o Messias, e Salomão constrói o Templo. É o tempo do reino unido, do culto e dos salmos.'],
  dividido: ['O reino dividido e os profetas', 'O reino se parte em dois. Elias, Eliseu e os profetas chamam reis e povo de volta à fidelidade e anunciam o Messias. O reino do norte cai diante da Assíria; Tobias vive entre os deportados.'],
  exilio: ['Judá, o exílio e a esperança', 'Jerusalém é advertida por Jeremias e Ezequiel, o Templo é destruído e o povo vai para a Babilônia. No exílio Deus consola: Daniel, Baruc e a segunda parte de Isaías falam de esperança e de uma aliança nova.'],
  retorno: ['O retorno e a restauração', 'Ciro permite a volta. Esdras e Neemias reconstroem o Templo e os muros, Ageu e Zacarias animam o povo, e Malaquias fecha o Antigo Testamento voltado para o dia do Senhor.'],
  macabeus: ['Os Macabeus', 'Sob perseguição estrangeira, os fiéis resistem por amor à Lei e ao Templo. Os livros dos Macabeus mostram o martírio e a esperança da ressurreição, às portas do Novo Testamento.']
};
const BIB_INI = (() => { const a = []; let n = 0; BIB_LIVROS.forEach(l => { a.push(n); n += l[2]; }); return a; })();   /* índice global do capítulo 1 de cada livro */
const bibLivroDe = g => { let i = BIB_INI.length - 1; while (BIB_INI[i] > g) i--; return i; };

/* ---------- Dados: funções puras (testadas em tools/testes/biblia.js) ---------- */
function bibDadosOk(D) {
  const lista = a => Array.isArray(a) && a.every(x => Number.isInteger(x) && x >= 0);
  return !!D && lista(D.palavras) && D.palavras.length === 1334 && lista(D.versos) && D.versos.length === 1334 && Array.isArray(D.periodos) &&
    BIB_FAIXAS.every(([f]) => Array.isArray(D.un && D.un[f]) && lista(D.corte && D.corte[f]) && D.corte[f].length === 365 &&
      D.un[f].every(u => Array.isArray(u) && u.length === 4 && u.every(Number.isInteger)));
}
/* unidades da faixa f no dia n (1 a 365): [capítulo global, 1º versículo, último versículo, palavras] */
const bibUni = (D, f, n) => D.un[f].slice(n === 1 ? 0 : D.corte[f][n - 2], D.corte[f][n - 1]);
/* "Mateus 5,27–6,34", "Gênesis 41–43", "Salmos 118 (119),1–88": junta o que é contíguo dentro do mesmo livro */
function bibRefUnidades(D, us) {
  const gs = [];
  us.forEach(([g, v1, v2]) => {
    const i = bibLivroDe(g), c = g - BIB_INI[i] + 1, ult = gs[gs.length - 1];
    if (ult && ult.i === i && ((ult.c2 === c && ult.v2 + 1 === v1) || (ult.c2 + 1 === c && ult.v2 === D.versos[BIB_INI[i] + ult.c2 - 1] && v1 === 1))) { ult.c2 = c; ult.v2 = v2; }
    else gs.push({ i, c1: c, v1, c2: c, v2 });
  });
  return gs.map(x => {
    const rot = c => bibRot(x.i, c), ate = D.versos[BIB_INI[x.i] + x.c2 - 1], ini = x.v1 === 1, fim = x.v2 === ate;
    let t;
    if (x.c1 === x.c2) t = ini && fim ? rot(x.c1) : rot(x.c1) + ',' + x.v1 + (x.v2 > x.v1 ? '–' + x.v2 : '');
    else t = (ini ? rot(x.c1) : rot(x.c1) + ',' + x.v1) + '–' + (fim ? rot(x.c2) : rot(x.c2) + ',' + x.v2);
    return BIB_LIVROS[x.i][1] + ' ' + t;
  }).join('; ');
}
const bibPalavrasUnidades = us => us.reduce((s, u) => s + u[3], 0);
/* dias do plano: [{ linhas: [{ id, nome, ref, palavras }], palavras, nota? }], com cache em D._planos */
function bibDias(D, plano) {
  D._planos = D._planos || {};
  if (D._planos[plano]) return D._planos[plano];
  let dias;
  if (plano === 'historia') {
    dias = Array.from({ length: 365 }, (_, k) => {
      const linhas = BIB_FAIXAS.map(([f, nome]) => { const us = bibUni(D, f, k + 1); return { id: f, nome, ref: bibRefUnidades(D, us), palavras: bibPalavrasUnidades(us) }; });
      return { linhas, palavras: linhas.reduce((s, l) => s + l.palavras, 0) };
    });
  } else {
    const nome = plano === 'ano' ? 'Ordem da Bíblia' : 'Evangelhos';
    dias = bibPlano(plano).map(d => {
      const palavras = d.caps.reduce((s, [i, c]) => s + D.palavras[BIB_INI[i] + c - 1], 0);
      return d.ref ? { linhas: [{ id: plano, nome, ref: d.ref, palavras }], palavras } : { linhas: [], palavras: 0, nota: d.nota };
    });
  }
  return (D._planos[plano] = dias);
}
const bibTotalBiblia = D => D._total || (D._total = D.palavras.reduce((s, x) => s + x, 0));
const bibMinutos = palavras => Math.max(1, Math.round(palavras / BIB_PAL_MIN));
/* páginas de uma leitura, a partir das páginas da edição (pag > 0): proporcional ao número de palavras */
const bibPaginas = (D, palavras, pag) => pag > 0 ? palavras / bibTotalBiblia(D) * pag : 0;
/* período da história da salvação em que o dia n começa */
function bibPeriodoDoDia(D, n) {
  const u = n === 1 ? 0 : D.corte.hist[n - 2]; let id = D.periodos[0][0];
  D.periodos.forEach(([p, de]) => { if (de <= u) id = p; });
  return id;
}
const bibNum = x => String(Math.round(x * 10) / 10).replace('.', ',');
const bibFmtPag = x => { const n = Math.max(1, Math.round(x)); return 'cerca de ' + n + (n === 1 ? ' página' : ' páginas'); };
const bibFmtMin = p => bibMinutos(p) + ' min';

/* ---------- Estado no aparelho ---------- */
const BIB = { D: null, erro: false, prom: null, ligado: false, conf: false, msg: '' };
function bibCarregar() {
  if (BIB.D) return Promise.resolve(BIB.D);
  if (!BIB.prom) BIB.prom = fetch('data/biblia.json').then(r => { if (!r.ok) throw new Error('biblia.json'); return r.json(); })
    .then(d => { if (!bibDadosOk(d)) throw new Error('biblia.json inválido'); BIB.D = d; return d; })
    .catch(e => { BIB.prom = null; throw e; });
  return BIB.prom;
}
function bibEstado(id) {
  const s = store.get('biblia:' + id, null, ehObj);
  if (!s || !isoOk(s.ini)) return null;
  return { ini: s.ini, lido: Math.max(0, Math.min(BIB_N[id], Math.floor(+s.lido) || 0)), ult: isoOk(s.ult) ? s.ult : '' };
}
/* Plano à vista: o último escolhido; sem escolha, o que a pessoa já começou (nada se perde em silêncio), senão a história da salvação. */
function bibPlanoAtual() {
  const p = store.get('fmPlano', '');
  if (BIB_PLANOS.some(x => x[0] === p)) return p;
  const com = ['evangelhos', 'ano', 'historia'].find(id => bibEstado(id));
  return com || 'historia';
}
function bibEdAtual() {
  const e = store.get('bibEd', '');
  return e === 'jerusalem' || e === 'outra' || (fmCat(e) && fmCat(e).biblia) ? e : fmMinhaBiblia();
}
function bibPagLeitor() {
  const p = store.get('bibPag', 0);
  return Number.isInteger(p) && p > 0 ? p : (BIB_PAG[bibEdAtual()] || 0);
}
const bibIniTxt = s => { const d = fromIso(s); return (d.getDate() === 1 ? '1º' : d.getDate()) + ' de ' + MESES[d.getMonth()] + (d.getFullYear() !== HOJE().getFullYear() ? ' de ' + d.getFullYear() : ''); };
/* 1º de janeiro natural: o deste ano se ainda não passou (ou é hoje), senão o do próximo, só se estiver perto */
function bibJaneiro() {
  const h = HOJE(), j = D(h.getFullYear() + (h.getMonth() === 0 && h.getDate() === 1 ? 0 : 1), 1, 1);
  return diff(h, j) <= 120 && diff(h, j) > 0 ? iso(j) : '';
}

/* ---------- HTML ---------- */
const BIB_ICONE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3.5h12.5A1.5 1.5 0 0 1 19 5v15H6.5A1.5 1.5 0 0 1 5 18.5zM5 18.5A1.5 1.5 0 0 1 6.5 17H19M12 6.5v6M9.5 9h5"/></svg>';
const bibLinhasHTML = dia => dia.linhas.length
  ? dia.linhas.map(l => `<div class="bib-linha"><span class="bib-faixa">${esc(l.nome)}</span><p class="bib-ref">${esc(l.ref)}</p></div>`).join('')
  : `<div class="bib-linha"><p>${esc(dia.nota || '')}</p></div>`;
function bibMetaHTML(D, dia, pag) {
  if (!dia.palavras) return '';
  const pg = pag ? bibFmtPag(bibPaginas(D, dia.palavras, pag)) + ' · ' : '';
  return `<p class="small muted bib-meta">${pg}${bibFmtMin(dia.palavras)} <span class="bib-est">(estimativa)</span></p>${pag ? '' : '<div><button type="button" class="linkbtn" data-act="bibpag">Informe a sua Bíblia para ver as páginas</button></div>'}`;
}
function bibCartaoHTML(D, plano, st, dias, pag) {
  const N = BIB_N[plano], hoje = iso(HOJE());
  const nomePlano = BIB_PLANOS.find(p => p[0] === plano)[1];
  if (!st || st.ini > hoje) {   /* ainda não começou (ou começa numa data marcada) */
    const jan = bibJaneiro(), futuro = st && st.ini > hoje;
    return `<div class="folio stack" id="bibCartao" tabindex="-1"><span class="rubrica">${futuro ? 'Começa em ' + esc(bibIniTxt(st.ini)) : 'Comece quando quiser'}</span>
      <p class="muted">${plano === 'historia' ? 'Três leituras por dia, em ordem de acontecimentos, com páginas e minutos.' : plano === 'ano' ? 'Os 73 livros na ordem em que estão na Bíblia.' : 'Um capítulo por dia dos quatro Evangelhos.'} O plano segue você, não o calendário: o dia seguinte é sempre o próximo que você ainda não leu.</p>
      <p class="small muted">Como será o primeiro dia:</p>${bibLinhasHTML(dias[0])}${bibMetaHTML(D, dias[0], pag)}
      <div class="row"><button type="button" class="btn primario" data-act="bibini" data-v="hoje">${futuro ? 'Começar hoje mesmo' : 'Começar hoje'}</button>${jan && !(st && st.ini === jan) ? `<button type="button" class="btn" data-act="bibini" data-v="${jan}">Começar em ${esc(bibIniTxt(jan))}</button>` : ''}</div></div>`;
  }
  if (st.lido >= N) {
    return `<div class="folio stack" id="bibCartao" tabindex="-1"><span class="rubrica">Plano concluído</span><p>${esc(nomePlano)}: todas as leituras feitas. Deo gratias.</p>
      <div class="row">${st.ult === hoje && !BIB.conf ? '<button type="button" class="linkbtn" data-act="bibvolta">Desfazer a de hoje</button>' : ''}${BIB.conf ? '<span class="small">Recomeçar do início?</span><button type="button" class="linkbtn" data-act="bibreset">Sim, recomeçar</button><button type="button" class="linkbtn" data-act="bibcancela">Cancelar</button>' : '<button type="button" class="linkbtn" data-act="bibconf">Recomeçar o plano</button>'}</div></div>`;
  }
  const n = st.lido + 1, dia = dias[st.lido], feito = st.ult === hoje;
  const barra = `<div class="bar-prog" aria-hidden="true"><i style="width:${Math.round(st.lido / N * 100)}%"></i></div>`;
  const rodape = `<p class="small muted">${feito ? `Dia ${st.lido} de ${N} · começou` : 'Começou'} em ${esc(bibIniTxt(st.ini))}</p>`;
  if (feito) {
    return `<div class="folio stack" id="bibCartao" tabindex="-1"><span class="rubrica">Leitura de hoje feita</span><p>Deo gratias. A próxima leitura, o dia ${n}, espera por você, sem hora marcada.</p>
      ${barra}${rodape}<div class="row"><button type="button" class="btn" data-act="bibmais">Ler também a próxima</button><button type="button" class="linkbtn" data-act="bibvolta">Desfazer</button></div></div>`;
  }
  return `<div class="folio stack" id="bibCartao" tabindex="-1">
    <div class="bib-cab"><span class="bib-num">${n}</span><span class="small muted">dia de ${N}</span></div>
    ${bibLinhasHTML(dia)}${bibMetaHTML(D, dia, pag)}
    <button type="button" class="btn primario grande" data-act="bibli">${dia.linhas.length ? 'Li hoje' : 'Feito'}</button>
    ${barra}<div class="row bib-pe">${rodape}${st.lido > 0 ? '<button type="button" class="linkbtn" data-act="bibvolta">Voltar um dia</button>' : ''}</div>
    <p class="small muted">O app indica só o trecho: o texto está na sua Bíblia.</p></div>`;
}
function bibGrupos(D, plano, dias) {
  const g = [], idx = {};
  dias.forEach((d, k) => {
    let id, nome;
    if (plano === 'historia') { id = bibPeriodoDoDia(D, k + 1); nome = BIB_PERIODOS[id][0]; }
    else if (plano === 'ano') { id = BIB_LIVROS[bibPlano('ano')[k].caps[0][0]][3]; nome = BIB_SECOES[id]; }
    else { const c = bibPlano('evangelhos')[k].caps[0], i = c ? c[0] : BIB_LIVROS.findIndex(l => l[0] === 'Jo'); id = String(i); nome = BIB_LIVROS[i][1]; }
    if (!idx[id]) { idx[id] = { id, nome, dias: [] }; g.push(idx[id]); }
    idx[id].dias.push(k);
  });
  return g;
}
function bibAnoHTML(D, plano, st, dias) {
  const lido = st ? st.lido : 0;
  return bibGrupos(D, plano, dias).map(g => {
    const li = g.dias.map(k => `<li${k < lido ? ' class="lido"' : k === lido && st ? ' class="agora-dia"' : ''}><span class="bib-d">${k + 1}</span><span class="bib-rs">${dias[k].linhas.length ? dias[k].linhas.map(l => `<span>${esc(l.ref)}</span>`).join('') : `<span>${esc(dias[k].nota || '')}</span>`}</span>${k < lido ? '<span class="bib-est-l">lido</span>' : ''}</li>`).join('');
    const de = g.dias[0] + 1, ate = g.dias[g.dias.length - 1] + 1;
    return detHTML('bibg-' + plano + '-' + g.id, g.nome, `<p class="small muted">Dias ${de} a ${ate}</p><ol class="bib-lista">${li}</ol>`);
  }).join('');
}
function bibMinhaHTML(D, plano, dias) {
  const ed = bibEdAtual(), pag = bibPagLeitor();
  const opcoes = [['', '(não escolhida)'], ...FM_CATALOGO.filter(c => c.biblia).map(c => [c.id, c.t]), ['jerusalem', 'Bíblia de Jerusalém'], ['outra', 'Outra edição']];
  const total = dias.reduce((s, d) => s + d.palavras, 0), media = total / dias.length;
  const dica = BIB_PAG[ed] ? 'Valor inicial de anúncios de livrarias; ' + (ed === 'b-avemaria' ? 'varia conforme a edição. ' : '') + 'Pode corrigir.' : 'Digite o número de páginas da sua edição.';
  const nota = fmCat(ed) && fmCat(ed).biblia && FM_NOTA_BIBLIA[ed] ? `<p class="small muted">${esc(FM_NOTA_BIBLIA[ed])}</p>` : '';
  return `<div class="stack">
    <label class="field" for="bibEd"><span>Minha Bíblia</span><select id="bibEd" data-ch="bibed">${opcoes.map(([v, t]) => `<option value="${v}"${v === ed ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
    <label class="field" for="bibPag"><span>Páginas da edição</span><input type="text" inputmode="numeric" autocomplete="off" id="bibPag" value="${pag || ''}" aria-describedby="bibPagDica"></label>
    <p class="small muted" id="bibPagDica">${dica}</p>
    <p class="small">Em média, ${pag ? bibFmtPag(bibPaginas(D, media, pag)) + ' e ' : ''}${bibFmtMin(media)} por dia <span class="bib-est">(estimativa, a ${BIB_PAL_MIN} palavras por minuto)</span>.</p>${nota}</div>`;
}
function bibRitmoTexto(D, dias, st, pag, fim) {
  if (!isoOk(fim)) return '';
  const n = diff(HOJE(), fromIso(fim)) + 1;
  if (n < 1) return 'Escolha uma data a partir de hoje.';
  const resta = dias.slice(st ? st.lido : 0).reduce((s, d) => s + d.palavras, 0);
  if (!resta) return '';
  const p = resta / n;
  return `Para terminar até ${bibIniTxt(fim)}, seriam ${pag ? bibFmtPag(bibPaginas(D, p, pag)) + ' e ' : ''}${bibFmtMin(p)} por dia. O plano continua o mesmo: isto só mostra o ritmo.`;
}
function bibFimHTML(D, dias, st, pag) {
  const fim = store.get('bibFim', '', isoOk);
  return `<div class="stack"><p class="small muted">Se você quiser terminar numa data, veja quanto seria por dia. É só uma conta: o plano não muda.</p>
    <label class="field" for="bibFim"><span>Terminar até</span><input type="date" id="bibFim" min="${iso(HOJE())}" value="${fim}"></label>
    <p class="small" id="bibRitmo" role="status">${esc(bibRitmoTexto(D, dias, st, pag, fim))}</p></div>`;
}
function bibProximosHTML(dias, de, n) {
  const li = [];
  for (let k = de; k < Math.min(dias.length, de + n); k++) li.push(`<li><span class="bib-d">${k + 1}</span><span class="bib-rs">${dias[k].linhas.length ? dias[k].linhas.map(l => `<span>${esc(l.ref)}</span>`).join('') : `<span>${esc(dias[k].nota || '')}</span>`}</span></li>`);
  return li.length ? `<section class="secao stack" aria-labelledby="hBibProx"><span class="rubrica" id="hBibProx">Os próximos dias</span><ol class="bib-lista">${li.join('')}</ol></section>` : '';
}

function renderBiblia() {
  const el = document.getElementById('v-biblia');
  const plano = bibPlanoAtual();
  const cab = `<div class="stack">${aberturaHTML('biblia', 'Leitura', 'Bíblia em um ano')}
    <div class="seg" role="group" aria-label="Plano" id="bibSeg">${BIB_PLANOS.map(([v, l]) => `<button type="button" data-act="bibplano" data-v="${v}" aria-pressed="${plano === v}">${l}</button>`).join('')}</div></div>`;
  if (!BIB.D) {
    el.innerHTML = `<div class="stack-lg">${cab}${BIB.erro ? vazioHTML('Não foi possível abrir o plano', 'O arquivo do plano ainda não chegou. Verifique a conexão e tente de novo.', '<button type="button" class="btn" data-act="bibretry">Tentar de novo</button>') : esqueletoHTML(5)}</div>`;
    if (!BIB.ligado) { BIB.ligado = true; bibLigar(el); ligarDetalhes(el); }
    if (!BIB.erro) bibCarregar().then(() => { if (vistaAtual === 'biblia') renderBiblia(); }, () => { BIB.erro = true; if (vistaAtual === 'biblia') renderBiblia(); });
    return;
  }
  const D = BIB.D, dias = bibDias(D, plano), st = bibEstado(plano), pag = bibPagLeitor(), hoje = iso(HOJE());
  const ativo = st && st.ini <= hoje;
  const cur = ativo ? Math.min(st.lido, dias.length - 1) : 0;   /* índice do dia à vista */
  const per = plano === 'historia' ? BIB_PERIODOS[bibPeriodoDoDia(D, cur + 1)] : null;
  el.innerHTML = `<div class="stack-lg">${cab}
    ${bibCartaoHTML(D, plano, st, dias, pag)}
    <p class="sr" role="status" id="bibMsg">${esc(BIB.msg)}</p>
    ${per && !(ativo && st.lido >= dias.length) ? `<section class="secao stack" aria-labelledby="hBibPer"><span class="rubrica" id="hBibPer">Na história da salvação</span><h2>${esc(per[0])}</h2><p>${esc(per[1])}</p></section>` : ''}
    ${ativo && st.lido < dias.length ? bibProximosHTML(dias, st.lido + (st.ult === hoje ? 0 : 1), 4) : ativo ? '' : bibProximosHTML(dias, 1, 3)}
    <div class="stack">${detHTML('bib-minha', 'Minha Bíblia: páginas e minutos', bibMinhaHTML(D, plano, dias))}${detHTML('bib-fim', 'Terminar numa data', bibFimHTML(D, dias, st, pag))}</div>
    <section class="secao stack" aria-labelledby="hBibAno"><span class="rubrica" id="hBibAno">O ano inteiro</span>
      <p class="small muted">${plano === 'historia' ? 'Agrupado pelos períodos da história da salvação.' : plano === 'ano' ? 'Agrupado pelas seções da Bíblia.' : 'Agrupado por Evangelho.'} Toque num grupo para abrir.</p>${bibAnoHTML(D, plano, st, dias)}</section>
    <p class="small muted">Cânon católico de 73 livros; Salmos pela numeração da Vulgata, com a hebraica entre parênteses. Os comprimentos vêm de uma Bíblia Douay-Rheims em domínio público (só os números, não o texto): a referência é exata, as páginas e os minutos são estimativas.</p>
    ${st && ativo && st.lido < dias.length ? `<div>${BIB.conf ? '<p class="small">Recomeçar este plano do início? <button type="button" class="linkbtn" data-act="bibreset">Sim, recomeçar</button> · <button type="button" class="linkbtn" data-act="bibcancela">Cancelar</button></p>' : '<button type="button" class="linkbtn" data-act="bibconf">Recomeçar o plano</button>'}</div>` : ''}
  </div>`;
  if (!BIB.ligado) { BIB.ligado = true; bibLigar(el); ligarDetalhes(el); }
}
function bibRedesenhar(foco) {
  const y = window.scrollY; renderBiblia();
  const f = foco && document.querySelector(foco); if (f) f.focus({ preventScroll: foco !== '#bibCartao' });
  if (foco !== '#bibCartao') window.scrollTo(0, y);
}
function bibLigar(el) {
  const grava = (id, st) => store.set('biblia:' + id, st);
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const act = b.dataset.act, plano = bibPlanoAtual(), N = BIB_N[plano];
    if (act === 'bibplano') { store.set('fmPlano', b.dataset.v); BIB.conf = false; return bibRedesenhar(); }
    if (act === 'bibretry') { BIB.erro = false; return renderBiblia(); }
    if (act === 'bibpag') { e.preventDefault(); DET_ABERTOS.add('bib-minha'); bibRedesenhar('#bibPag'); return; }
    if (act === 'bibini') {
      const v = b.dataset.v, ini = v === 'hoje' ? iso(HOJE()) : v;
      if (isoOk(ini)) { grava(plano, { ini, lido: 0 }); store.set('fmPlano', plano); BIB.msg = ''; }
      return bibRedesenhar('#bibCartao');
    }
    const st = bibEstado(plano);
    if (act === 'bibli' || act === 'bibmais') {
      if (!st) return;
      if (act === 'bibli') { const lido = Math.min(N, st.lido + 1); grava(plano, { ini: st.ini, lido, ult: iso(HOJE()) }); BIB.msg = lido >= N ? 'Plano concluído.' : 'Leitura de hoje feita.'; }
      else grava(plano, { ini: st.ini, lido: st.lido });
      return bibRedesenhar('#bibCartao');
    }
    if (act === 'bibvolta') { if (st) grava(plano, { ini: st.ini, lido: Math.max(0, st.lido - 1) }); BIB.msg = ''; return bibRedesenhar('#bibCartao'); }
    if (act === 'bibconf') { BIB.conf = true; return bibRedesenhar(); }
    if (act === 'bibcancela') { BIB.conf = false; return bibRedesenhar(); }
    if (act === 'bibreset') { try { localStorage.removeItem('stp:biblia:' + plano); } catch (x) { /* sem armazenamento */ } BIB.conf = false; BIB.msg = ''; return bibRedesenhar('#bibCartao'); }
  });
  el.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'bibEd') {
      store.set('bibEd', t.value); store.set('bibPag', 0);
      if (fmCat(t.value) && fmCat(t.value).biblia) store.set('minhaBiblia', t.value);   /* mantém a "Minha Bíblia" de sempre */
      DET_ABERTOS.add('bib-minha'); bibRedesenhar('#bibEd');
    } else if (t.id === 'bibPag') {
      const n = parseInt(String(t.value).replace(/\D/g, ''), 10);
      store.set('bibPag', Number.isInteger(n) && n >= 100 && n <= 5000 ? n : 0);
      DET_ABERTOS.add('bib-minha'); bibRedesenhar('#bibPag');
    } else if (t.id === 'bibFim') {
      store.set('bibFim', isoOk(t.value) ? t.value : '');
      const r = document.getElementById('bibRitmo'), plano = bibPlanoAtual();
      if (r && BIB.D) r.textContent = bibRitmoTexto(BIB.D, bibDias(BIB.D, plano), bibEstado(plano), bibPagLeitor(), store.get('bibFim', '', isoOk));
    }
  });
}

/* Hoje: um atalho discreto quando há um plano em andamento; sem plano, um convite só na virada do ano (26/12 a 10/1) */
function bibHoje(raiz) {
  const plano = bibPlanoAtual(), st = bibEstado(plano), hoje = iso(HOJE());
  const alvo = raiz && raiz.querySelector('.atalhos'); if (!alvo) return;
  const atalho = (nome, linha) => alvo.insertAdjacentHTML('beforeend', `<a class="atalho larga" id="bibAtalho" href="#biblia">${BIB_ICONE}<span><b>${nome}</b><span>${linha}</span></span></a>`);
  if (!st) { const md = hoje.slice(5); if (md >= '12-26' || md <= '01-10') atalho('Bíblia em um ano', 'Três leituras curtas por dia'); return; }
  if (st.ini > hoje) return atalho('Bíblia em um ano', 'Começa em ' + esc(bibIniTxt(st.ini)));
  if (st.lido >= BIB_N[plano]) return;
  bibCarregar().then(D => {
    if (!alvo.isConnected) return;
    const dia = bibDias(D, plano)[st.lido], feito = st.ult === hoje;
    const nome = plano === 'evangelhos' ? 'Evangelhos em 90 dias' : 'Bíblia em um ano';
    atalho(nome, feito ? 'Leitura de hoje feita. Deo gratias.' : 'Dia ' + (st.lido + 1) + ': ' + esc(dia.linhas.length ? dia.linhas.map(l => l.ref).join('; ') : dia.nota));
  }, () => { /* sem o arquivo do plano, o atalho simplesmente não aparece */ });
}
