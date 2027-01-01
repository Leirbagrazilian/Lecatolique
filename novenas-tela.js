/* Novenas: o que é comum a Hoje, #novena e ao texto de uma novena. O index.html só encaixa.
   Carregado antes do script principal: só usa os nomes dele (D, add, datas, store...) na hora da chamada. */
const NovenasTela = (() => {
  /* inicio em dados ({mes,dia} ou {festa,desloca}) → função do ano, como nas novenas do index.html */
  const inicioDe = i => i.festa ? y => add(datas(y)[i.festa], i.desloca) : y => D(y, i.mes, i.dia);
  const novas = () => (window.NOVENAS_NOVAS || []).map(n => Object.assign({}, n, { inicio: inicioDe(n.inicio), nova: true }));

  const GRUPOS = [['Nosso Senhor e o Espírito Santo', ['espirito', 'natal', 'coracao', 'cristorei']],
    ['Nossa Senhora', ['imaculada', 'assuncao', 'aparecida', 'carmo', 'dores', 'rosario', 'natividade']],
    ['Santos e almas', ['saojose', 'almas', 'miguel', 'antonio', 'teresinha']]];

  /* Quando duas ou mais caem juntas, o Hoje mostra uma (a que a pessoa vem marcando) e cita as outras numa linha. */
  function principal(novs, dt) {
    const marcas = ({ n, dia }) => { let s = 0; for (let i = 0; i < dia; i++) if (store.obj('roteiro:' + iso(add(dt, -i)))['nov-' + n.id]) s++; return s; };
    return novs.map(x => [x, marcas(x)]).sort((a, b) => b[1] - a[1] || !!a[0].n.nova - !!b[0].n.nova || b[0].dia - a[0].dia).map(p => p[0]);
  }
  function outrasHTML(resto, primeira) {
    /* fora da manhã, a novena da lista está num grupo fechado: entra também na linha */
    if (primeira) resto = [primeira, ...resto];
    if (!resto.length) return '';
    return `<p class="small muted" id="hojeNovOutras">${primeira ? 'Em curso' : 'Também em curso'}: ${resto.map(({ n, dia }) => `<a class="alvo" href="#novena/${n.id}/${dia}">novena ${esc(n.curto)}, dia ${dia}</a>`).join('; ')}.</p>`;
  }
  const juntas = nvs => nvs.length === 1 ? 'Amanhã começa a novena ' + nvs[0].curto + '.'
    : 'Amanhã começam as novenas ' + nvs.slice(0, -1).map(n => n.curto).join(', ') + ' e ' + nvs[nvs.length - 1].curto + '.';

  /* Lista de #novena: no alto o que está em curso (ou a que vem); depois por assunto, cada uma com as datas. */
  function listaHTML(hoje, estampa) {
    const emCurso = novenasEm(hoje), prox = n => proximoPeriodoNovena(n, hoje), ordem = (a, b) => prox(a).ini - prox(b).ini;
    const topo = emCurso.length ? emCurso.map(x => x.n) : NOVENAS.slice().sort(ordem).slice(0, 1);
    const linha = n => {
      const p = prox(n), em = emCurso.find(x => x.n === n);
      return `<a href="#novena/${n.id}">${estampa(n)}<span><b>${esc(n.nome)}</b><br><span class="small muted">${em ? 'Em curso: dia ' + em.dia + ' de 9 · ' : ''}${periodoTxt(p)}</span></span><span aria-hidden="true">›</span></a>`;
    };
    const grupos = GRUPOS.map(([nome, ids], i) => {
      const sabidas = GRUPOS.flatMap(g => g[1]);
      const ns = NOVENAS.filter(n => (ids.includes(n.id) || (i === 2 && !sabidas.includes(n.id))) && !topo.includes(n)).sort(ordem);
      return ns.length ? `<section class="stack nov-grupo"><h2 class="rubrica">${nome}</h2><div class="folio novlista">${ns.map(linha).join('')}</div></section>` : '';
    }).join('');
    return `<div class="folio novlista nov-topo">${topo.map(linha).join('')}</div>${grupos}`;
  }

  /* Oração própria da novena (do dia e final): português, latim ou os dois, com a fonte em letra pequena. */
  function proprioHTML(o, lang) {
    if (!o || !o.t || !(o.pt || o.la)) return '';
    const la = o.la ? `<div class="la ptext">${rubricas(o.la)}</div>` : '', pt = o.pt ? `<div class="ptext">${rubricas(o.pt)}</div>` : '';
    const corpo = la && pt ? (lang === 'la' ? la : lang === 'pt' ? pt : `<div class="pcols two">${la}${pt}</div>`) : la || pt;
    const url = /^https:\/\//.test(o.url || '') ? ` <a class="alvo" href="${esc(o.url)}" target="_blank" rel="noopener">Ver a fonte</a>` : '';
    return `<div class="prayer"><h3>${esc(o.t)}</h3>${corpo}<p class="cred nov-fonte">${esc(o.fonte || '')}${url}</p></div>`;
  }
  /* As orações que todos sabem de cor ficam recolhidas, no lugar delas, para não esconder a oração da novena. */
  const DE_COR = { pai: 'Pai-Nosso', ave: 'Ave-Maria', gloria: 'Glória' };
  function oracoesHTML(ids, uma) {
    const cor = ids.filter(o => DE_COR[o]), nomes = cor.map(o => DE_COR[o]);
    const titulo = nomes.length > 1 ? nomes.slice(0, -1).join(', ') + ' e ' + nomes[nomes.length - 1] : nomes[0];
    return ids.map(o => !DE_COR[o] ? uma(o) : o === cor[0] ? detHTML('nov-cor', titulo, cor.map(uma).join('')) : '').join('');
  }
  return { novas, oracoesHTML, principal, outrasHTML, juntas, listaHTML, proprioHTML };
})();
