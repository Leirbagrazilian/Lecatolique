/* Textos de vida sacramental (data/vida.json, sob demanda e no precache): Confessar bem e defeito dominante (Consciência);
   dia cristão, doentes e morte (Orações). Só leitura: nada é gravado nem contado.
   A tela põe <div data-vida="seção"> dentro de um bloco fechado; Vida.preencher(raiz) desenha o que houver. */
window.Vida = (function () {
  let dados = null, carga = null;
  function carregar() {
    if (dados) return Promise.resolve(dados);
    if (!carga) carga = fetch('data/vida.json').then(r => { if (!r.ok) throw new Error('vida: ' + r.status); return r.json(); })
      .then(d => (dados = d)).catch(e => { carga = null; throw e; });
    return carga;
  }
  const ps = l => [].concat(l).map(x => `<p>${rubricas(x)}</p>`).join('');
  const fonte = f => f ? `<p class="small muted">${esc(f)}</p>` : '';
  const parte = (titulo, corpo) => `<div class="prayer"><h3>${esc(titulo)}</h3>${corpo}</div>`;
  const lista = l => `<ul class="vida-lista">${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const reza = o => parte(o.titulo, `<div class="ptext">${esc(o.texto)}</div>${fonte(o.fonte)}`);
  const bloco = b => `<div class="stack">${ps(b.texto)}${fonte(b.fonte)}${b.oracao ? reza(b.oracao) : ''}</div>`;
  const solto = (b, emLista) => parte(b.titulo, (b.instrucao ? `<p class="par-r">${esc(b.instrucao)}</p>` : '') +
    (emLista ? lista(b.texto) : ps(b.texto)) + (b.nota ? `<p class="par-r">${esc(b.nota)}</p>` : '') + fonte(b.fonte) +
    (b.extra ? ps(b.extra.texto) + fonte(b.extra.fonte) : ''));

  const SECOES = {
    antes: d => bloco(d.confessar.antes),
    durante: d => bloco(d.confessar.durante),
    depois: d => bloco(d.confessar.depois),
    escrupulos: d => bloco(d.confessar.escrupulos),
    perguntas: d => `<div class="stack-lg">${d.confessar.perguntas.itens.map(q => parte(q.p, ps(q.r) + fonte(q.fonte))).join('')}</div>`,
    defeito: ({ defeito: v }) => `<div class="stack">${ps(v.intro)}${lista(v.perguntas)}${ps(v.fecho)}
      <div>${v.vicios.map((x, i) => detHTML('vicio-' + i, x.vicio, `<div class="stack"><p><b>Virtude oposta:</b> ${esc(x.virtude)}.</p><p><b>Sinais:</b> ${esc(x.sinais)}</p><p><b>Um ato:</b> ${esc(x.ato)}</p><p><b>Uma frase:</b> <i>${esc(x.jaculatoria)}</i></p></div>`)).join('')}</div>${fonte(v.fonte)}</div>`,
    doentes: ({ doentes: d }) => `<div class="stack-lg">${Object.keys(d).map(k => solto(d[k], k === 'preparar' || k === 'visitar' || k === 'jaculatorias')).join('')}</div>`,
    morte: ({ morte: m }) => `<div class="stack-lg">${ps(m.intro)}<ol class="passos">${m.passos.map(p => `<li><b>${esc(p.t)}.</b> ${esc(p.d)}</li>`).join('')}</ol>${fonte(m.fonte)}${reza(m.oracao)}</div>`,
    dia: ({ dia: t }) => `<div class="stack-lg">${t.partes.map(p => parte(p.hora, ps(p.texto) + fonte(p.fonte))).join('')}<p>${esc(t.estudo)}</p>${parte(t.ansiedade.titulo, ps(t.ansiedade.texto) + fonte(t.ansiedade.fonte))}${parte(t.regra.titulo, ps(t.regra.texto) + fonte(t.regra.fonte))}</div>`
  };
  const vazio = sec => `<div data-vida="${sec}"><p class="small muted">Carregando…</p></div>`;
  const det = (sec, titulo) => detHTML('vida-' + sec, titulo, vazio(sec));

  function preencher(raiz) {
    const alvos = [...raiz.querySelectorAll('[data-vida]')];
    if (!alvos.length) return;
    carregar().then(d => alvos.forEach(a => { a.innerHTML = SECOES[a.dataset.vida](d); }))
      .catch(() => alvos.forEach(a => { a.innerHTML = '<p class="small muted">Não foi possível carregar. Abra o app uma vez com internet para guardar este texto no aparelho.</p>'; }));
  }
  return { carregar, preencher, det };
})();
