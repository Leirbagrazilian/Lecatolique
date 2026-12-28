/* Coroa das Sete Dores (Devoções), no modo Rezar do terço (index.html: abrirRezar, pintarRezar, lugarVale, folhaContinuar).
   Texto em data/coroa.json (Lisboa, 1858). Só declarações. */
let COROA = null, coroaVia = null;
function carregarCoroa() {
  if (COROA) return Promise.resolve(COROA);
  return fetch('data/coroa.json').then(r => { if (!r.ok) throw new Error('coroa: ' + r.status); return r.json(); }).then(d => (COROA = d));
}
/* Mesmo formato dos passos do terço: [tipo, dor, i, total] */
function passosCoroa() {
  const p = [['contricao'], ['inicio']];
  for (let m = 0; m < 7; m++) {
    p.push(['dor', m], ['pai', m]);
    for (let i = 1; i <= 7; i++) p.push(['ave', m, i, 7]);
    p.push(['gloria', m], ['orDor', m]);
  }
  for (let i = 1; i <= 3; i++) p.push(['ave', null, i, 3]);
  p.push(['orLagrimas'], ['orFinal']);
  return p;
}
const COROA_ROT = { contricao: 'Ato de contrição', inicio: 'Invocação', dor: 'Contemplação', orDor: 'Oração', orLagrimas: 'Oração', orFinal: 'Oração final' };
function coroaTitulo(m, tipo, i) {
  if (m != null) return COROA.dores[m].titulo;
  if (tipo === 'contricao' || tipo === 'inicio') return 'Orações iniciais';
  return tipo === 'orFinal' ? 'Oração final' : COROA.lagrimas;
}
function coroaTexto(tipo, m) {
  if (tipo === 'dor') return esc(COROA.dores[m].contemplacao);
  if (tipo === 'orDor') return esc(COROA.dores[m].oracao);
  if (tipo === 'contricao') return esc(COROA.contricao);
  if (tipo === 'inicio') return '<span class="rz-la" lang="la">' + esc(COROA.inicio_la) + '</span>' + textoPasso('gloria', null);
  if (tipo === 'orLagrimas') return esc(COROA.oracao_lagrimas) + '<span class="rz-vr">' + rubricas(COROA.versiculo) + '</span>';
  if (tipo === 'orFinal') return esc(COROA.oracao_final);
  return textoPasso(tipo, null);
}
/* Só as gravuras que mostram a própria cena; o resto (fuga, Soledade, começo e fim) fica com o emblema */
function coroaFigura(m) {
  const g = m != null ? COROA.dores[m].gravura : '';
  const via = /^via-(\d+)$/.exec(g);
  if (via) return { id: g, src: 'img/viasacra/' + via[1] + '.jpg', cred: coroaVia && coroaVia[via[1]] };
  return g ? { id: g, src: 'img/misterios/' + g + '.jpg', cred: CRED && CRED[g] } : {};
}
function pintarCoroa() {
  const box = $('#rezar'), [tipo, m, i, tot] = rez.passos[rez.i];
  const titulo = coroaTitulo(m, tipo), f = coroaFigura(m);
  box.querySelector('#rzMist').textContent = m != null ? ROM[m + 1] + ' dor' : COROA.titulo;
  box.querySelector('#rzTit').textContent = titulo;
  box.querySelector('#rzRef').textContent = '';
  figRezar(f.id, f.src, titulo, f.cred);
  const n = tipo === 'ave' ? i : (tipo === 'gloria' || tipo === 'orDor' ? 7 : 0);
  const cont = m != null ? 7 : (tipo === 'ave' ? 3 : 0);
  box.querySelector('#rzContas').innerHTML = Array.from({ length: cont }, (_, k) => `<span class="bead ${tipo === 'ave' ? (k + 1 < n ? 'done' : k + 1 === n ? 'cur' : '') : (k < n ? 'done' : '')}"></span>`).join('');
  const rot = tipo === 'ave' ? ROM[i] + ' de ' + ROM[tot] : COROA_ROT[tipo] || ORACOES[tipo].t;
  box.querySelector('#rzPasso').textContent = rot;
  box.querySelector('#rzTxt').innerHTML = coroaTexto(tipo, m);
  box.querySelector('#rzDica').textContent = store.get('rosDica', false) ? '' : 'Toque para avançar · deslize para a direita para voltar';
  box.querySelector('#rzLive').textContent = (tipo === 'ave' ? 'Ave-Maria ' + i + ' de ' + tot : rot) + (m != null ? ', ' + ROM[m + 1] + ' dor' : '') + ' (passo ' + (rez.i + 1) + ' de ' + rez.passos.length + ')';
  ajustarRezar();
}
/* Lugar próprio: não mexe no do terço */
function lembrarCoroa() {
  if (rez.i > 0) store.set('coroaLugar', { d: rez.dia, i: rez.i, t: Date.now() });
  else try { localStorage.removeItem('stp:coroaLugar'); } catch (e) {}
}
function oferecerCoroa() {
  const l = store.get('coroaLugar', null, ehObj), box = $('#rezar');
  if (!lugarVale(l) || !(Number.isInteger(l.i) && l.i > 0 && l.i < rez.passos.length)) return;
  const [tipo, m, i] = rez.passos[l.i];
  const onde = m != null ? ROM[m + 1] + ' dor' : coroaTitulo(m, tipo);
  const pronto = () => { rez.oferta = false; box.querySelector('#rzZona').focus({ preventScroll: true }); };
  rez.oferta = true;
  folhaContinuar(box, COROA.titulo + ' · ' + onde + (tipo === 'ave' ? ' · Ave-Maria ' + i : ''), m != null ? 'Continuar na ' + ROM[m + 1] + ' dor' : 'Continuar', 'Do começo',
    () => { rez.i = l.i; rez.dia = l.d; pintarRezar(); pronto(); },
    () => { lembrarCoroa(); pronto(); },
    () => fecharRezar());
}
function abrirCoroa() {
  Promise.all([carregarCoroa(), carregarCreditos(), lerCreditos('img/viasacra/creditos.json')]).then(([, , via]) => {
    coroaVia = via;
    if (vistaAtual === 'devocoes') abrirRezar('dores');
  });
}
/* A entrada recolhida nas Devoções: origem, ordem e o botão */
function ligarCoroa(el) {
  const falha = () => { el.innerHTML = '<p class="small muted">Não foi possível carregar o texto. Abra o app uma vez com internet.</p>'; };
  carregarCoroa().then(d => {
    if (!el.isConnected) return;
    el.innerHTML = `<div class="stack">
      <p class="small">Nesta edição, a 7ª dor é a Soledade de Nossa Senhora, depois da sepultura.</p>
      <p class="small">Ato de contrição e invocação. Em cada dor: contemplação, um Pai-Nosso, sete Ave-Marias, Glória e oração. No fim, três Ave-Marias em memória das lágrimas, versículo e oração.</p>
      <ol class="coroa-lista">${d.dores.map(x => `<li>${esc(x.titulo)}</li>`).join('')}</ol>
      <div><button type="button" class="btn primario" id="coroaRezar">Rezar</button></div>
      <p class="small muted">${esc(d.fonte)} As indulgências citadas no ato de contrição são as daquela época. <a class="alvo" href="${esc(d.url)}" target="_blank" rel="noopener">Ver a fonte</a></p>
    </div>`;
    el.querySelector('#coroaRezar').addEventListener('click', abrirCoroa);
  }).catch(falha);
}
/* 15 de setembro e sexta-feira da semana da Paixão */
const diaDaCoroa = dt => (dt.getMonth() === 8 && dt.getDate() === 15) || diff(datas(dt.getFullYear()).paixao, dt) === 5;
