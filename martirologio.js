/* Martirológio Romano do dia (Hoje e Calendário), em bloco fechado, carregado só quando se abre.
   Textos gerados em data/martirologio/ (um arquivo por mês e movel.json, das festas móveis): não editar à mão.
   Fonte: Divinum Officium, licença MIT (aviso em data/martirologio/LICENCA-DivinumOfficium.txt, o mesmo de data/missal). */
const Martirologio = (() => {
  const NOTA = 'Martirológio Romano, texto anterior a 1962. Tradução do projeto Divinum Officium (licença MIT). O texto conta fatos e tradições antigas; nada nele se deve atribuir ao povo judeu. Retirados dois elogios: um do dia 24 de março, de culto suprimido pela Igreja em 1965, e o da imagem de Beirute, de 9 de novembro.';
  const FECHO = 'E noutros lugares, muitos outros santos Mártires e Confessores, e santas Virgens. ℟. Graças a Deus.';
  const PRIMEIROS = 6;
  const guardado = {};
  const ler = url => guardado[url] || (guardado[url] = fetch(url)
    .then(r => { if (!r.ok) throw new Error(url + ': ' + r.status); return r.json(); })
    .catch(e => { delete guardado[url]; throw e; }));
  const dois = n => String(n).padStart(2, '0');
  /* Chave do livro (regra do Divinum Officium): em ano bissexto, 24/2 não tem elogios próprios (null)
     e 25 a 29/2 leem os de 24 a 28. */
  function chaveDe(dt) {
    const y = dt.getFullYear(), m = dt.getMonth() + 1;
    let d = dt.getDate();
    if (m === 2 && new Date(y, 1, 29).getMonth() === 1) { if (d === 24) return null; if (d > 24) d--; }
    return dois(m) + '-' + dois(d);
  }
  /* festas móveis: entram antes dos elogios do dia */
  function moveis(mov, dt) {
    const k = datas(dt.getFullYear());
    return Object.values(mov).filter(x => same(x.p != null ? add(k.pascoa, x.p) : k[x.k], dt)).flatMap(x => x.textos);
  }
  function lista(dt) {
    const c = chaveDe(dt);
    return Promise.all([ler('data/martirologio/' + c.slice(0, 2) + '.json'), ler('data/martirologio/movel.json')])
      .then(([mes, mov]) => moveis(mov, dt).concat(mes[c] || []));
  }
  const ps = a => a.map(t => `<p>${esc(t)}</p>`).join('');
  function corpoHTML(l) {
    const fecho = `<p>${esc(FECHO)}</p>`, resto = l.slice(PRIMEIROS);
    return `<div class="stack">${ps(l.slice(0, PRIMEIROS))}${resto.length
      ? `<div data-resto hidden><div class="stack">${ps(resto)}${fecho}</div></div><div><button type="button" class="btn" data-todos>Ver todos</button></div>`
      : fecho}<p class="small muted">${esc(NOTA)}</p></div>`;
  }
  const html = (dt, id, titulo) => chaveDe(dt) ? detHTML(id, titulo, '<div data-mart></div>') : '';
  function ligar(raiz, id, dt) {
    const det = raiz.querySelector(`details[data-det="${id}"]`); if (!det) return;
    const el = det.querySelector('[data-mart]');
    let feito = false;
    const encher = () => {
      if (feito || !det.open) return;
      feito = true; el.innerHTML = esqueletoHTML(3);
      lista(dt).then(l => { if (el.isConnected) el.innerHTML = corpoHTML(l); })
        .catch(() => { feito = false; if (el.isConnected) el.innerHTML = '<p class="small muted">Não foi possível carregar o texto. Abra o app uma vez com internet.</p>'; });
    };
    det.addEventListener('toggle', () => { if (det.open) DET_ABERTOS.add(id); else DET_ABERTOS.delete(id); encher(); });
    el.addEventListener('click', e => {
      const b = e.target.closest('button[data-todos]'); if (!b) return;
      const resto = el.querySelector('[data-resto]'), p = resto.querySelector('p');
      resto.hidden = false; b.parentElement.remove();
      p.setAttribute('tabindex', '-1'); p.focus();
    });
    encher();
  }
  return { html, ligar, lista, chaveDe };
})();
