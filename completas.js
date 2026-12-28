/* Completas de cada dia (Breviário Romano de 1962, rubricas de 1960). Funções puras: não leem relógio, DOM nem store.
   m = { diaLiturgico, datas, marianaDe, diff, add }  (todas já existem em index.html).  J = completas.json.
   RG = Rubricas gerais de 1960; RB = rubricas do Breviário de 1960. */
const COMPL_SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];

/* O que é um dia, para a escolha das Completas. */
function complInfo(d, m) {
  const L = m.diaLiturgico(d), k = m.datas(L.dt.getFullYear()), ep = m.diff(k.pascoa, L.dt), wd = L.dt.getDay(),
    mes = L.dt.getMonth(), dia = L.dt.getDate(), igual = x => m.diff(x, L.dt) === 0;
  const santo = L.santoChave, vigilia = /^Vigília/.test(L.titulo);
  const i = { L, ep, wd, mes, dia };
  i.triduo = ep >= -3 && ep <= -1;
  i.defuntos = santo === '11-02';
  i.oitavaPascoa = ep >= 0 && ep <= 6;
  i.oitava = i.oitavaPascoa || (ep >= 49 && ep <= 55);
  i.natalOitava = (mes === 11 && dia >= 25) || (mes === 0 && dia === 1);
  i.domingo = wd === 0;
  /* festa de 1ª ou 2ª classe (do santoral ou do Tempo). Féria e vigília não são festa, mesmo de 1ª classe (RB 170-171). */
  i.festa = !i.triduo && !i.defuntos && !vigilia && !!(
    (santo && L.classe <= 2) || ep === 39 || ep === 49 || ep === 56 || ep === 60 || ep === 68 ||
    igual(k.santoNome) || igual(k.sagradaFamilia) || igual(k.cristoRei));
  i.ferial = !i.domingo && !i.festa && !i.oitava && !i.natalOitava && !i.triduo && !i.defuntos;
  return i;
}

function completasDoDia(data, m) {
  const h = complInfo(data, m), a = complInfo(m.add(h.L.dt, 1), m);
  /* I Vésperas: só domingos e festas de 1ª classe (mais as festas do Senhor que tomam o domingo). Nunca Finados nem a Páscoa. */
  const temI = !a.triduo && !a.defuntos && a.ep !== 0 && (a.domingo || (a.festa && a.L.classe === 1));
  /* O dia de hoje não tem II Vésperas: féria ou vigília ao sábado (RG 27), vigília, sábado das Têmporas de Pentecostes,
     Finados ao sábado. Nos outros casos, o de classe mais alta vence; empate fica com hoje (RG 104-105). */
  const semII = (h.wd === 6 && (h.ferial || h.defuntos || h.ep === 55)) || /^Vigília/.test(h.L.titulo);
  const vespera = !h.triduo && temI && (semII || a.L.classe < h.L.classe);
  const o = vespera ? a : h;                                   /* o "dia do ofício" desta noite */
  const r = { tipo: 'normal', salmodia: 'dom', antifona: null, vespera, oficio: o.L.dt, titulo: o.L.titulo, motivo: '' };
  r.pascal = o.ep >= 0 && o.ep < 56;                            /* RG 76: até a Noa do sábado de Pentecostes */
  r.laus = o.ep >= -63 && o.ep < 0;                             /* da Septuagésima (I Vésperas) até a Páscoa */

  if (o.triduo) {
    r.tipo = 'triduo'; r.dia = ['quinta', 'sexta', 'sabado'][o.ep + 3]; r.motivo = 'Completas próprias do Tríduo';
  } else if (o.defuntos) {
    r.tipo = 'defuntos'; r.motivo = 'Completas dos Defuntos';
  } else {
    if (o.oitavaPascoa) r.tipo = 'oitava';
    if (vespera) {
      if (a.domingo && !a.festa && !a.natalOitava) { r.salmodia = 'sab'; r.motivo = 'Sábado, depois das I Vésperas do domingo (RB 166b)'; }
      else { r.motivo = 'Véspera de festa: salmos do domingo (RB 167b)'; }
    } else if (h.ferial) { r.salmodia = COMPL_SEMANA[h.wd]; r.motivo = 'Salmos do dia da semana (RB 169e, 171e)'; }
    else r.motivo = 'Salmos do domingo (RB 166h, 167h, 168d, 175e)';
    if (r.tipo !== 'oitava') r.antifona = r.pascal ? 'pascal' : r.salmodia;
  }

  /* Antífona mariana: nenhuma no Tríduo e nos Defuntos (RB 181). Muda com o dia do ofício; a exceção é 1/2 à noite,
     que ainda é Alma Redemptoris mesmo que o dia seguinte já seja 2/2. */
  if (r.tipo === 'triduo' || r.tipo === 'defuntos') r.mariana = null;
  else if (vespera && o.mes === 1 && o.dia === 2 && h.mes === 1) r.mariana = 'alma-nat';
  else r.mariana = m.marianaDe(o.L.dt);
  return r;
}

/* Linhas no formato de parHTML: [tipo, latim, português, resp. latim, resp. português, condição 'a'|'q']. A antífona
   mariana fica de fora: o app a acrescenta a partir de data/oracoes.json com r.mariana. Chamar parHTML(rows, lang, {laus: r.laus}). */
function montarCompletas(r, J) {
  const B = J.blocos, rows = [], p = (...x) => rows.push(...x), tit = t => ['h', '', t];
  const salmo = (k, gloria) => { p(...J.salmos[k]); gloria.forEach(g => p(g)); };
  if (r.tipo === 'triduo') {
    const T = J.triduo;
    p(['r', '', T.rubrica]); if (r.dia === 'sabado') p(['r', '', T.rubricaSabado]);
    p(...B.penitencial);
    p(tit('Salmos')); T.salmos.forEach(k => salmo(k, []));
    p(B.cantico.titulo, ...B.cantico.versos);
    if (T[r.dia]) p(T[r.dia]);
    p(...T.fim);
    return rows;
  }
  if (r.tipo === 'defuntos') {
    const F = J.defuntos;
    p(['r', '', F.rubrica], ...B.penitencial, tit('Salmos'));
    F.salmos.forEach(k => salmo(k, F.requiem));
    p(B.cantico.titulo, ...B.cantico.versos, ...F.requiem, ...F.fim);
    return rows;
  }
  p(...B.inicio);
  p(tit('Salmos'));
  const oit = r.tipo === 'oitava';
  if (!oit) p(J.antifonas[r.antifona]);
  J.salmodia[r.salmodia].forEach(k => salmo(k, [B.gloria]));
  if (!oit) {
    p(J.antifonas[r.antifona]);
    p(...B.hinoCapitulo, ...(r.pascal ? B.responsorioPascal : B.responsorio));
  }
  const C = B.cantico, antes = oit ? J.oitava.antes : r.pascal ? C.antifonaPascal : C.antifona,
    depois = oit ? J.oitava.depois : antes;
  p(C.titulo, antes, ...C.versos, C.gloria, depois, ...B.oracao);
  return rows;
}
if (typeof module !== 'undefined') module.exports = { complInfo, completasDoDia, montarCompletas };
