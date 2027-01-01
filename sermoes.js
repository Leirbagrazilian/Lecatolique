/* Sermões e leituras antigas: trechos de Vieira e de Bernardes em domínio público, de data/sermoes.json (carregado sob demanda e no precache).
   Campos: id, t, autor, obra (o sermão de onde saiu o trecho), edicao, fonte, url, temas[] (ids de PREG_TEMAS), minutos,
   ps[]. Aparecem em Formação > Pregações, na Busca e, quando o sermão é do tempo litúrgico, em "Para ler hoje".
   A leitura usa a folha das pregações. */
const Sermoes = (() => {
  const PRE = 'ler-';   /* #formacao/pregacoes/ler-<id> */
  let lista = null, promessa = null, erro = false;
  function carregar() {
    if (lista) return Promise.resolve(lista);
    return promessa || (promessa = fetch('data/sermoes.json').then(r => { if (!r.ok) throw new Error('sermoes: ' + r.status); return r.json(); })
      .then(d => { erro = false; return (lista = (Array.isArray(d) ? d : []).filter(s => s && /^[a-z0-9-]+$/.test(s.id || '') && s.t && Array.isArray(s.ps) && s.ps.length)); })
      .catch(e => { promessa = null; erro = true; throw e; }));
  }
  const rota = s => '#formacao/pregacoes/' + PRE + s.id;
  const eh = id => String(id || '').startsWith(PRE);
  const achar = id => (lista || []).find(s => PRE + s.id === id);
  const assunto = s => { const t = String((s.temas || [])[0] || 'Outros'), p = typeof PREG_TEMAS !== 'undefined' && PREG_TEMAS.find(x => x[0] === t); return p ? p[1] : t.charAt(0).toUpperCase() + t.slice(1); };
  const trecho = s => !s.obra ? 'Trecho de sermão' : /^Sermão /.test(s.obra) ? 'Trecho do ' + s.obra : 'Trecho de “' + s.obra + '”';
  /* parágrafos muito longos (textos de 1655): quebra só em fim de frase, sem mudar palavra; "S. João" não é fim */
  function partir(p, alvo = 450) {
    const out = []; let ini = 0;
    const fim = /(\p{L}{2,}[”"»]?[.!?][”"»]?)\s+(?=[“"«]?\p{Lu})/gu;
    for (let m; (m = fim.exec(p));) {
      const corte = m.index + m[1].length;
      if (corte - ini >= alvo && p.length - corte > alvo / 3) { out.push(p.slice(ini, corte)); ini = m.index + m[0].length; }
    }
    out.push(p.slice(ini));
    return out;
  }
  const minutos = s => s.minutos > 0 ? Math.round(s.minutos) + ' min' : '';
  const quem = s => [s.autor, minutos(s)].filter(Boolean).join(' · ');
  const linha = s => `<a href="${rota(s)}"><span><b>${esc(s.t)}</b><br><span class="small muted">${esc(quem(s))}<br>${esc(trecho(s))}</span></span><span aria-hidden="true">›</span></a>`;

  /* bloco da parte Pregações; vazio enquanto não há textos */
  function blocoHTML() {
    if (!lista || !lista.length) return '';
    const grupos = new Map();
    lista.forEach(s => { const a = assunto(s); if (!grupos.has(a)) grupos.set(a, []); grupos.get(a).push(s); });
    const blocos = [...grupos.keys()].sort((a, b) => a.localeCompare(b, 'pt-BR')).map((a, i) =>
      detHTML('serm-' + i, a + ' (' + grupos.get(a).length + ')', `<div class="novlista">${grupos.get(a).map(linha).join('')}</div>`)).join('');
    return `<div class="folio stack larga" id="sermoesBloco"><span class="rubrica">Sermões e leituras antigas</span>
      <p class="muted">Trechos do Pe. Antônio Vieira e do Pe. Manuel Bernardes, para ler aqui mesmo.</p><div>${blocos}</div></div>`;
  }

  function leituraHTML(id) {
    const volta = '<div><button type="button" class="linkbtn" style="margin-left:-6px" data-act="pregvolta">‹ Todos os textos</button></div>';
    if (!lista) return `<div class="folio stack">${volta}${erro ? '<p class="muted" role="status">Não foi possível carregar o texto agora. Abra o app uma vez com internet.</p>' : esqueletoHTML(6)}</div>`;
    const s = achar(id); if (!s) return '';
    const url = /^https:\/\//.test(s.url || '') ? `<div><a class="btn" href="${esc(s.url)}" target="_blank" rel="noopener">Ver a fonte</a></div>` : '';
    /* sem edição indicada na página, a fonte é só o Wikisource */
    const ref = [/não indica/.test(s.edicao || '') ? '' : s.edicao, s.fonte].filter(Boolean).map(x => `<p class="small muted">${esc(x)}</p>`).join('');
    return `<article class="stack-lg sermao" aria-labelledby="sermTit">
      <div class="stack">${volta}<span class="rubrica">${esc(assunto(s))}</span><h2 id="sermTit" tabindex="-1">${esc(s.t)}</h2><p class="muted">${esc(quem(s))}</p><p class="rub">${esc(trecho(s))}.</p></div>
      <div class="stack">${s.ps.flatMap(p => partir(p)).map((p, i) => `<p class="${i ? '' : capClasse(p).trim()}">${esc(p)}</p>`).join('')}</div>
      <div class="fio" aria-hidden="true"><span>❦</span></div>
      <div class="stack">${ref}${url}</div></article>`;
  }

  /* o sermão do tempo litúrgico de hoje, reconhecido pelo nome da obra; havendo vários, gira com o dia do ano */
  const TEMPOS = { advento: ['advento'], natal: ['natal'], epifania: ['epifania'], septuagesima: ['septuagesima', 'sexagesima', 'quinquagesima'], quaresma: ['quaresma'],
    paixao: ['paixao', 'do mandato'], semanasanta: ['do mandato', 'paixao'], pascoa: ['pascoa'], pentecostes: ['dominga de pentecostes'] };
  const plano = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function doTempo(dt) {
    const alvos = TEMPOS[diaLiturgico(dt).tempo.id] || [];
    /* "Dominga XIX depois do Pentecostes": só na semana desse domingo */
    const n = diff(datas(dt.getFullYear()).pentecostes, dt), xix = n >= 133 && n < 140 ? ['dominga xix depois'] : [];
    const c = (lista || []).filter(s => alvos.concat(xix).some(a => plano(s.obra).includes(a)));
    return c.length ? c[diaDoAno(dt) % c.length] : null;
  }
  /* Hoje: dentro de "Para ler hoje", depois do convite da pregação; sem cartão novo */
  function convite(alvo, dt) {
    if (!alvo) return;
    carregar().then(() => {
      const s = doTempo(dt);
      if (!alvo.isConnected || !s || alvo.querySelector('#hojeSermao')) return;
      const rubrica = alvo.hidden ? '<span class="rubrica">Para ler hoje</span>' : '';
      alvo.insertAdjacentHTML('beforeend', `${rubrica}<p class="small" id="hojeSermao">Sermão do tempo: <a class="alvo" href="${rota(s)}">${esc(s.t)}</a> <span class="muted">(${esc(trecho(s))}; ${esc(quem(s))})</span></p>`);
      alvo.hidden = false;
    }).catch(() => { /* sem conexão na primeira vez: fica escondido */ });
  }
  return { carregar, partir, rota, eh, achar, blocoHTML, leituraHTML, doTempo, convite, assunto, quem, pronto: () => !!lista, falhou: () => erro };
})();
