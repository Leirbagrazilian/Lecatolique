/* Visita ao Santíssimo (Devoções), De profundis (Orações) e atos da Comunhão (Missa, "Preparação e ação de graças").
   Textos em data/visitas.json e data/comunhao.json (Santo Afonso, Lisboa, 1858) e data/deprofundis.json (Divinum Officium, MIT).
   Nada aqui guarda, marca ou conta. Uma só função; o que o app usa é o que ela devolve. */
const Devocionario = (() => {
  const guardado = {};
  const ler = url => guardado[url] || (guardado[url] = fetch(url)
    .then(r => { if (!r.ok) throw new Error(url + ': ' + r.status); return r.json(); })
    .catch(e => { delete guardado[url]; throw e; }));
  const FALHA = '<p class="small muted">Não foi possível carregar o texto. Abra o app uma vez com internet.</p>';
  const paragrafos = a => a.map(p => `<p>${esc(p)}</p>`).join('');
  const fonte = d => `<p class="small muted">${esc(d.fonte)} <a class="alvo" href="${esc(d.url)}" target="_blank" rel="noopener">Ver a fonte</a></p>`;

  /* ---------- Visita ao Santíssimo: abre no dia do mês; ‹ › só enquanto o app está aberto ---------- */
  let dia = 0, diaBase = 0;
  const hojeN = () => HOJE().getDate();
  const seta = (v, rot, d) => `<button class="btn seta" type="button" data-v="${v}" aria-label="${rot}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></button>`;
  const textoVisita = (d, n) => {
    const x = d.dias[n - 1];
    return `<h3 class="par-h">Ato inicial</h3>${paragrafos(d.ato)}
      <h3 class="par-h">Visita ao Santíssimo Sacramento</h3>${paragrafos(x.santissimo)}
      ${oracaoHTML('comunhao', 'pt')}
      <h3 class="par-h" id="visMaria">Visita a Nossa Senhora</h3>${paragrafos(x.maria)}
      <h3 class="par-h">Súplica a Nossa Senhora, para todos os dias</h3>${paragrafos(d.suplica)}`;
  };
  const folio = () => `<div class="folio" id="visitaFolio">${detHTML('visita', 'Visita ao Santíssimo Sacramento', '<div id="visitaCorpo"></div>')}</div>`;
  /* #devocoes/visita abre a de hoje; #devocoes/visita/maria vai direto à parte de Nossa Senhora */
  function ligar() {
    const el = $('#visitaCorpo'); if (!el) return;
    let alvo = null;
    if (novArg[0] === 'visita') {
      alvo = novArg[1] === 'maria' ? 'visMaria' : 'visitaFolio';
      novArg = []; dia = 0; DET_ABERTOS.add('visita'); el.closest('details').open = true;
      history.replaceState(null, '', '#devocoes');
    }
    ler('data/visitas.json').then(d => {
      if (!el.isConnected) return;
      if (!dia || diaBase !== hojeN()) dia = diaBase = hojeN();
      el.innerHTML = `<div class="stack">
        <p class="small muted">Santo Afonso de Ligório: uma visita para cada dia do mês.</p>
        <div class="cal-mes">${seta(-1, 'Visita anterior', 'M15 5l-7 7 7 7')}<div><h3 id="visDia" aria-live="polite"></h3></div>${seta(1, 'Próxima visita', 'M9 5l7 7-7 7')}</div>
        <div id="visHoje" hidden><button type="button" class="linkbtn">Voltar à de hoje</button></div>
        <div class="stack" id="visTexto"></div>
        ${fonte(d)}
      </div>`;
      const pintar = () => {
        el.querySelector('#visDia').textContent = 'Dia ' + dia + ' de ' + d.dias.length;
        el.querySelector('#visTexto').innerHTML = textoVisita(d, dia);
        el.querySelector('#visHoje').hidden = dia === hojeN();
      };
      pintar();
      el.querySelector('.cal-mes').addEventListener('click', e => {
        const b = e.target.closest('button[data-v]'); if (!b) return;
        dia = (dia - 1 + +b.dataset.v + d.dias.length) % d.dias.length + 1; pintar();
      });
      el.querySelector('#visHoje').addEventListener('click', () => { dia = hojeN(); pintar(); el.querySelector('.cal-mes button').focus(); });
      if (alvo) requestAnimationFrame(() => irPara(alvo));
    }).catch(() => { if (el.isConnected) el.innerHTML = FALHA; });
  }

  /* ---------- ligações do Hoje e do Jejum ---------- */
  const mesLinks = dt => {
    const m = dt.getMonth();
    if (m === 4 || m === 9) return '. <a class="alvo" href="#devocoes/visita/maria">Visita a Nossa Senhora de hoje</a>';
    return m === 10 ? '. <a class="alvo" href="#oracoes/deprofundis">De profundis</a>' : '';
  };
  const penitencia = p => /visita ao Santíssimo/i.test(p) ? ' <a class="alvo" href="#devocoes/visita">Abrir a visita</a>' : '';

  /* ---------- Orações: De profundis (junto de "Pelos defuntos") e a comunhão espiritual ---------- */
  const deprofundis = () => `<div id="orDeprofundis">${detHTML('deprofundis', 'De profundis (Salmo 129)', '<div id="dpCorpo"></div>')}</div>`;
  const comunhaoFolio = () => `<div class="folio stack-lg" id="or-comunhao"><span class="rubrica">A qualquer hora</span>${oracaoHTML('comunhao')}</div>`;
  function oracoes(alvo) {
    const el = $('#dpCorpo'); if (!el) return;
    const vai = alvo === 'deprofundis' ? 'orDeprofundis' : alvo === 'comunhao' ? 'or-comunhao' : '';
    if (alvo === 'deprofundis') { DET_ABERTOS.add('deprofundis'); el.closest('details').open = true; }
    const pronto = ler('data/deprofundis.json').then(d => {
      if (el.isConnected) el.innerHTML = parHTML(d.rows, LANG) + `<p class="small muted">${esc(d.fonte)}</p>`;
    }).catch(() => { if (el.isConnected) el.innerHTML = FALHA; });
    /* só depois das orações maiores: o que chega acima mudaria o lugar */
    if (vai) Promise.all([pronto, carregarOracoes().catch(() => {})]).then(() => requestAnimationFrame(() => { if (el.isConnected) irPara(vai); }));
  }

  /* ---------- Missa: atos antes e depois da Comunhão, em blocos fechados ---------- */
  function comunhao(corpo) {
    ligarDetalhes(corpo);
    ler('data/comunhao.json').then(d => {
      if (!corpo.isConnected) return;
      for (const [lado, titulo] of [['antes', 'Atos antes da Comunhão'], ['depois', 'Atos depois da Comunhão']]) {
        const el = corpo.querySelector(`[data-atos="${lado}"]`); if (!el) continue;
        el.innerHTML = detHTML('com-' + lado, titulo, `<div class="stack">${lado === 'antes' ? `<p class="par-r">${esc(d.rubrica)}</p>` : ''}
          ${d[lado].map(b => `<h3 class="par-h">${esc(b.t)}</h3>${paragrafos(b.ps)}`).join('')}${fonte(d)}</div>`);
      }
    }).catch(() => { const el = corpo.isConnected && corpo.querySelector('[data-atos="antes"]'); if (el) el.innerHTML = FALHA; });
  }

  return { folio, ligar, mesLinks, penitencia, deprofundis, comunhaoFolio, oracoes, comunhao };
})();
