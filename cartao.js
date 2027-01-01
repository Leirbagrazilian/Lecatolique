/* Sub Tuum Praesidium — cartão do dia, tamanho do texto e armazenamento persistente.
   Carregado DEPOIS do script principal (usa store, diaLiturgico, gravuraDoDia, HOJE…). Nada daqui altera outros arquivos:
   as telas Hoje, Preferências, Rosário e a folha "Opções" da Missa recebem seus blocos por um observador (injetar), que é idempotente.

   1. Cartão do dia: figura 1080x1350 desenhada em canvas, como um santinho de missal antigo. NADA PESSOAL entra nele:
      só o dia litúrgico, a gravura e o crédito; não lê o `store` (nem notas, nem resoluções, nem estado de vida).
   2. Tamanho do texto: store `letra` (0 a 3). O CSS (cartao.css) escala só o texto de leitura, pelos tokens --t-*.
   3. navigator.storage.persist(): pedido uma vez, em silêncio, depois da primeira gravação de algo do usuário. */
(function () {
  'use strict';
  const LARG = 1080, ALT = 1350;

  /* ============ 1. CARTÃO ============ */
  /* Pano de cada cor litúrgica (os valores de --dia-fundo / --dia-tinta no tema Dia) e o ouro que combina com ele.
     O cartão não muda com o tema do app: é sempre o mesmo objeto, claro por dentro. */
  const PANO = {
    v: { fundo: '#432A5E', tinta: '#F6F0FA', ouro: ['#A9822F', '#E8CE8A', '#A9822F'], luz: false },
    w: { fundo: '#E9D9AE', tinta: '#2B2112', ouro: ['#7E5C1F', '#B58B3C', '#7E5C1F'], luz: true },
    g: { fundo: '#2C4729', tinta: '#F1F5EA', ouro: ['#A9822F', '#E8CE8A', '#A9822F'], luz: false },
    r: { fundo: '#74171D', tinta: '#FBEFEA', ouro: ['#B38A35', '#EAD08C', '#B38A35'], luz: false },
    p: { fundo: '#E5AFC0', tinta: '#3A1420', ouro: ['#7E5C1F', '#A57A30', '#7E5C1F'], luz: true },
    n: { fundo: '#1F1B18', tinta: '#F2ECDF', ouro: ['#A9822F', '#E8CE8A', '#A9822F'], luz: false }
  };
  const PAPEL = '#F3EBD7', PAPEL_BORDA = '#E3D6B8', PASSE = '#FBF7EC', TINTA = '#231C15', TINTA_SUAVE = '#5A4F42', RUBRICA = '#8B1E24';
  const OURO_PAPEL = ['#8C6420', '#C79A47', '#8C6420'];

  const semente = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const aleatorio = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  function carregarImagem(src) {
    return new Promise((ok, falha) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => falha(new Error('imagem')); im.src = src; });
  }
  /* as fontes do app são hospedadas e só baixam quando algo as usa: pedir cada uma com o texto que será desenhado */
  async function esperarFontes(texto) {
    const t = texto || 'Aa';
    const pedidos = ['600 80px "Cormorant Garamond"', '500 40px "Cormorant Garamond"', '400 30px "EB Garamond"', 'italic 400 30px "EB Garamond"', '500 30px "EB Garamond"'];
    try { await Promise.all(pedidos.map(f => document.fonts.load(f, t))); await document.fonts.ready; } catch (e) { /* desenha com a fonte de reserva */ }
  }

  /* texto com espaçamento entre letras (ctx.letterSpacing não existe em todo navegador) */
  function trilhado(ctx, texto, x, y, esp, alinha) {
    const letras = [...texto], larg = letras.reduce((s, c) => s + ctx.measureText(c).width, 0) + esp * (letras.length - 1);
    let cx = alinha === 'center' ? x - larg / 2 : x; const antes = ctx.textAlign; ctx.textAlign = 'left';
    letras.forEach(c => { ctx.fillText(c, cx, y); cx += ctx.measureText(c).width + esp; });
    ctx.textAlign = antes; return larg;
  }
  const larguraTrilhada = (ctx, texto, esp) => [...texto].reduce((s, c) => s + ctx.measureText(c).width, 0) + esp * (Math.max([...texto].length, 1) - 1);

  /* quebra em linhas até a largura máxima; depois equilibra para as linhas não ficarem uma comprida e uma curta */
  function quebrar(ctx, texto, max) {
    const palavras = texto.split(/\s+/).filter(Boolean), gulosa = larg => {
      const ls = []; let l = '';
      palavras.forEach(p => { const t = l ? l + ' ' + p : p; if (l && ctx.measureText(t).width > larg) { ls.push(l); l = p; } else l = t; });
      if (l) ls.push(l); return ls;
    };
    let ls = gulosa(max);
    if (ls.length > 1) { let lo = max * 0.5, hi = max; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (gulosa(m).length === ls.length) hi = m; else lo = m; } ls = gulosa(hi + 1); }
    return ls;
  }
  /* ajusta o tamanho para caber em n linhas */
  function ajustar(ctx, texto, fonte, tamanhos, max, maxLinhas) {
    for (const t of tamanhos) { ctx.font = fonte(t); const ls = quebrar(ctx, texto, max); if (ls.length <= maxLinhas || t === tamanhos[tamanhos.length - 1]) return { t, ls }; }
  }

  /* cruz pátea (braços que se alargam nas pontas), desenhada em traço: sem emoji nem glifo de fonte */
  function cruz(ctx, x, y, s) {
    const a = s * 0.12, f = s * 0.27, b = s * 0.5;
    ctx.beginPath();
    [[-f, -b], [f, -b], [a, -a], [b, -f], [b, f], [a, a], [f, b], [-f, b], [-a, a], [-b, f], [-b, -f], [-a, -a]].forEach(([dx, dy], i) => ctx[i ? 'lineTo' : 'moveTo'](x + dx, y + dy));
    ctx.closePath(); ctx.fill();
  }
  function losango(ctx, x, y, r) { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath(); ctx.fill(); }
  const gradOuro = (ctx, x0, x1, cores) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, cores[0]); g.addColorStop(.5, cores[1]); g.addColorStop(1, cores[2]); return g; };
  /* fio ornamental: linha de ouro com losango e duas pontas ao centro */
  function fio(ctx, cx, y, meia, ouro) {
    ctx.save(); ctx.strokeStyle = gradOuro(ctx, cx - meia, cx + meia, ouro); ctx.fillStyle = ouro[1]; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(cx - meia, y); ctx.lineTo(cx - 22, y); ctx.moveTo(cx + 22, y); ctx.lineTo(cx + meia, y); ctx.stroke();
    losango(ctx, cx, y, 7); losango(ctx, cx - 16, y, 2.6); losango(ctx, cx + 16, y, 2.6); ctx.restore();
  }

  /* gravura impressa em tom único sobre o passe-partout: estica os níveis (o papel da estampa vira o papel do cartão) e mistura tinta e papel */
  function impressao(im, w, h) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const c = cv.getContext('2d', { willReadFrequently: true }); c.imageSmoothingQuality = 'high'; c.drawImage(im, 0, 0, w, h);
    const d = c.getImageData(0, 0, w, h), px = d.data, lum = new Float32Array(w * h), hist = new Uint32Array(256);
    for (let i = 0, j = 0; i < px.length; i += 4, j++) { const l = .299 * px[i] + .587 * px[i + 1] + .114 * px[i + 2]; lum[j] = l; hist[l | 0]++; }
    const quantil = q => { let s = 0; for (let i = 0; i < 256; i++) { s += hist[i]; if (s >= q * lum.length) return i; } return 255; };
    const lo = quantil(.015), hi = Math.max(quantil(.9), lo + 40), tinta = [43, 31, 22], papel = [251, 247, 236];
    for (let i = 0, j = 0; i < px.length; i += 4, j++) {
      let t = (lum[j] - lo) / (hi - lo); t = t < 0 ? 0 : t > 1 ? 1 : t; t = t * t * (3 - 2 * t) * .35 + t * .65;
      px[i] = tinta[0] + (papel[0] - tinta[0]) * t; px[i + 1] = tinta[1] + (papel[1] - tinta[1]) * t; px[i + 2] = tinta[2] + (papel[2] - tinta[2]) * t; px[i + 3] = 255;
    }
    c.putImageData(d, 0, 0); return cv;
  }

  /* emblema da Imaculada do app, como imagem solta (sem a inscrição, que o cartão repete no pé) */
  async function emblema(ouro) {
    const g = id => document.getElementById(id), sim = g('immaculata'), mono = g('monogram'), arco = g('arch-clip');
    if (!sim || !mono || !arco) return null;
    const miolo = sim.innerHTML.replace(/<text[\s\S]*?<\/text>/, '').replace(/<path d="M60 4[04]0 H240"[^>]*>(<\/path>)?/g, '')
      .replace(/var\(--gold\)/g, ouro).replace(/var\(--surface-page\)/g, PASSE);
    const rep = s => s.replace(/var\(--gold\)/g, ouro);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 470" width="600" height="940"><defs>${arco.outerHTML}${rep(mono.outerHTML)}</defs>${miolo}</svg>`;
    try { return await carregarImagem('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)); } catch (e) { return null; }
  }

  /* o pano: cor litúrgica com trama e sombra nas bordas, no retângulo dado */
  function panoDe(ctx, pano, x, y, w, h) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = pano.fundo; ctx.fillRect(x, y, w, h); ctx.lineWidth = 1;
    ctx.strokeStyle = pano.luz ? 'rgba(80,55,20,.07)' : 'rgba(255,255,255,.035)';
    ctx.beginPath(); for (let i = Math.floor(x / 3) * 3; i < x + w; i += 3) { ctx.moveTo(i + .5, y); ctx.lineTo(i + .5, y + h); } ctx.stroke();
    ctx.strokeStyle = pano.luz ? 'rgba(255,255,255,.2)' : 'rgba(0,0,0,.09)';
    ctx.beginPath(); for (let j = Math.floor(y / 3) * 3; j < y + h; j += 3) { ctx.moveTo(x, j + .5); ctx.lineTo(x + w, j + .5); } ctx.stroke();
    const cx = x + w / 2, cy = y + h / 2, vg = ctx.createRadialGradient(cx, cy, Math.min(w, h) * .2, cx, cy, Math.max(w, h) * .75);
    vg.addColorStop(0, 'rgba(255,255,255,' + (pano.luz ? '.16' : '.07') + ')'); vg.addColorStop(1, 'rgba(' + (pano.luz ? '120,85,20,.12' : '0,0,0,.4') + ')');
    ctx.fillStyle = vg; ctx.fillRect(x, y, w, h); ctx.restore();
  }

  /* spec: { cor, topo, regra, titulo, sec, notas: [texto], gravura: { src, cred }|null, credito, semente } */
  async function desenhar(spec) {
    const pano = PANO[spec.cor] || PANO.v;
    const cred = spec.gravura && spec.gravura.cred, credito = spec.credito || (cred ? 'Gravura: ' + [cred.artista, cred.titulo].filter(Boolean).join(', ') + (cred.data ? ', ' + cred.data : '') : '');
    await esperarFontes([spec.topo, spec.regra, spec.titulo, spec.sec, credito, ...(spec.notas || []), 'SUB TUUM PRAESIDIUM'].join(' '));
    let im = null;
    if (spec.gravura) { try { im = await carregarImagem(spec.gravura.src); } catch (e) { im = null; } }
    const emb = im ? null : await emblema(OURO_PAPEL[1]);

    const cv = document.createElement('canvas'); cv.width = LARG; cv.height = ALT;
    const ctx = cv.getContext('2d'), rnd = aleatorio(semente(spec.semente || spec.titulo));
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'center'; ctx.lineJoin = 'miter';
    const CX = LARG / 2;

    /* ---- o pano da cor do dia, em toda a folha ---- */
    panoDe(ctx, pano, 0, 0, LARG, ALT);
    /* filete de ouro no pano, com losangos nos cantos */
    ctx.strokeStyle = gradOuro(ctx, 0, LARG, pano.ouro); ctx.lineWidth = 2; ctx.strokeRect(22, 22, LARG - 44, ALT - 44);
    ctx.fillStyle = pano.ouro[1]; [[22, 22], [LARG - 22, 22], [22, ALT - 22], [LARG - 22, ALT - 22]].forEach(([x, y]) => losango(ctx, x, y, 9));

    /* ---- a folha de papel ---- */
    const PX = 58, PY = 58, PW = LARG - 2 * PX, PH = ALT - 2 * PY;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 7; ctx.fillStyle = PAPEL; ctx.fillRect(PX, PY, PW, PH); ctx.restore();
    const pg = ctx.createRadialGradient(CX, ALT * .46, 260, CX, ALT * .5, 880);
    pg.addColorStop(0, 'rgba(255,252,243,.65)'); pg.addColorStop(.7, 'rgba(255,252,243,0)'); pg.addColorStop(1, 'rgba(150,115,55,.16)');
    ctx.fillStyle = pg; ctx.fillRect(PX, PY, PW, PH);
    for (let i = 0; i < 5200; i++) { const a = rnd() * .05; ctx.fillStyle = rnd() < .5 ? 'rgba(90,65,30,' + a + ')' : 'rgba(255,255,255,' + a * 1.4 + ')'; ctx.fillRect(PX + rnd() * PW, PY + rnd() * PH, 1 + rnd() * 1.6, 1 + rnd() * 1.6); }
    /* moldura dupla de rubrica e ouro, dentro da folha */
    ctx.strokeStyle = RUBRICA; ctx.lineWidth = 2.4; ctx.strokeRect(PX + 24, PY + 24, PW - 48, PH - 48);
    ctx.strokeStyle = gradOuro(ctx, PX, PX + PW, OURO_PAPEL); ctx.lineWidth = 1.2; ctx.strokeRect(PX + 32, PY + 32, PW - 64, PH - 64);
    ctx.fillStyle = RUBRICA; [[PX + 24, PY + 24], [PX + PW - 24, PY + 24], [PX + 24, PY + PH - 24], [PX + PW - 24, PY + PH - 24]].forEach(([x, y]) => losango(ctx, x, y, 8));

    /* ---- cabeçalho: a data, entre duas cruzes ---- */
    ctx.fillStyle = TINTA_SUAVE; ctx.font = '500 25px "EB Garamond", Garamond, serif';
    const topo = String(spec.topo || '').toLocaleUpperCase('pt-BR'), tw = larguraTrilhada(ctx, topo, 4.2);
    trilhado(ctx, topo, CX, 152, 4.2, 'center');
    ctx.fillStyle = RUBRICA; cruz(ctx, CX - tw / 2 - 30, 144, 16); cruz(ctx, CX + tw / 2 + 30, 144, 16);

    /* ---- o painel de pano, com a gravura sobre o passe-partout (ou o emblema) ---- */
    const ZONA_Y = 186, ZONA_H = 640, PAD = 30, PNX = 122, PNW = LARG - 2 * PNX;
    panoDe(ctx, pano, PNX, ZONA_Y, PNW, ZONA_H);
    ctx.strokeStyle = gradOuro(ctx, PNX, PNX + PNW, pano.ouro); ctx.lineWidth = 2.4; ctx.strokeRect(PNX + .5, ZONA_Y + .5, PNW - 1, ZONA_H - 1);
    ctx.lineWidth = 1; ctx.strokeRect(PNX + 11.5, ZONA_Y + 11.5, PNW - 23, ZONA_H - 23);
    ctx.fillStyle = pano.ouro[1]; [[PNX, ZONA_Y], [PNX + PNW, ZONA_Y], [PNX, ZONA_Y + ZONA_H], [PNX + PNW, ZONA_Y + ZONA_H]].forEach(([x, yy]) => losango(ctx, x, yy, 8));
    /* raios de glória atrás da gravura, em ouro bem leve */
    ctx.save(); ctx.beginPath(); ctx.rect(PNX + 13, ZONA_Y + 13, PNW - 26, ZONA_H - 26); ctx.clip();
    const rcx = CX, rcy = ZONA_Y + ZONA_H / 2, N = 72;
    for (let i = 0; i < N; i++) {
      const a0 = i / N * Math.PI * 2, a1 = a0 + Math.PI / N * .9;
      ctx.beginPath(); ctx.moveTo(rcx, rcy); ctx.arc(rcx, rcy, 900, a0, a1); ctx.closePath();
      const rg = ctx.createRadialGradient(rcx, rcy, 120, rcx, rcy, 560); rg.addColorStop(0, pano.luz ? 'rgba(255,252,235,.34)' : 'rgba(232,206,138,.12)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = rg; ctx.fill();
    }
    ctx.restore();
    let iw, ih, fonte;
    if (im) fonte = im; else if (emb) fonte = emb;
    if (fonte) {
      const ar = fonte.width / fonte.height, areaH = ZONA_H - 2 * 38 - 2 * PAD, areaW = PNW - 2 * 38 - 2 * PAD;
      ih = areaH; iw = ih * ar; if (iw > areaW) { iw = areaW; ih = iw / ar; }
      iw = Math.round(iw); ih = Math.round(ih);
      const mw = iw + 2 * PAD, mh = ih + 2 * PAD, mx = Math.round(CX - mw / 2), my = Math.round(ZONA_Y + (ZONA_H - mh) / 2);
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 6; ctx.fillStyle = PASSE; ctx.fillRect(mx, my, mw, mh); ctx.restore();
      ctx.strokeStyle = gradOuro(ctx, mx, mx + mw, OURO_PAPEL); ctx.lineWidth = 2.4; ctx.strokeRect(mx + .5, my + .5, mw - 1, mh - 1);
      ctx.lineWidth = 1; ctx.strokeRect(mx + 9.5, my + 9.5, mw - 19, mh - 19);
      if (im) {
        ctx.drawImage(impressao(im, iw * 2, ih * 2), mx + PAD, my + PAD, iw, ih);
        ctx.strokeStyle = 'rgba(43,31,22,.55)'; ctx.lineWidth = 1; ctx.strokeRect(mx + PAD - .5, my + PAD - .5, iw + 1, ih + 1);
      } else ctx.drawImage(emb, mx + PAD, my + PAD, iw, ih);
    }
    let y;

    /* ---- título e linhas ---- */
    const larg = 800, base0 = ZONA_Y + ZONA_H + 18, FIM = 1150, GAP = 20, DISP = FIM - base0;
    /* o bloco de texto tem altura fixa: reduz o título e as linhas até caber; sem espaço, a nota sai */
    const montar = (tamTit, tamsSec, comNotas) => {
      const bl = [];
      if (spec.regra) bl.push({ tipo: 'regra', texto: String(spec.regra).toLocaleUpperCase('pt-BR'), h: 36 });
      const tit = ajustar(ctx, spec.titulo, t => '600 ' + t + 'px "Cormorant Garamond", "EB Garamond", serif', tamTit, larg, 3);
      bl.push({ tipo: 'titulo', t: tit.t, ls: tit.ls, h: tit.ls.length * tit.t * 1.04 + 8 });
      if (spec.sec) { const s2 = ajustar(ctx, spec.sec, t => 'italic 400 ' + t + 'px "EB Garamond", serif', tamsSec, larg, 2); bl.push({ tipo: 'sec', t: s2.t, ls: s2.ls, h: s2.ls.length * s2.t * 1.2 + 6 }); }
      if (comNotas) (spec.notas || []).forEach(n => { const s2 = ajustar(ctx, n, t => 'italic 400 ' + t + 'px "EB Garamond", serif', [30, 28, 26], larg, 2); bl.push({ tipo: 'nota', t: s2.t, ls: s2.ls, h: s2.ls.length * s2.t * 1.2 + 6 }); });
      return bl;
    };
    const altura = bl => bl.reduce((s, b) => s + b.h, 0) + GAP * (bl.length - 1);
    let blocos = null;
    for (const comNotas of [true, false]) {
      for (const tam of [80, 72, 64, 58, 52, 48, 44]) {
        const bl = montar([tam], [34, 30, 27], comNotas);
        if (altura(bl) <= DISP) { blocos = bl; break; }
      }
      if (blocos) break;
    }
    if (!blocos) blocos = montar([44], [27], false);
    const total = altura(blocos);
    y = base0 + Math.max(0, (DISP - total) / 2) + 8;
    blocos.forEach((b, i) => {
      if (b.tipo === 'regra') { ctx.fillStyle = RUBRICA; ctx.font = '500 24px "EB Garamond", serif'; trilhado(ctx, b.texto, CX, y + 20, 3.6, 'center'); y += b.h; }
      else if (b.tipo === 'titulo') { ctx.fillStyle = TINTA; ctx.font = '600 ' + b.t + 'px "Cormorant Garamond", "EB Garamond", serif'; b.ls.forEach((l, k) => ctx.fillText(l, CX, y + b.t * (.82 + k * 1.04))); y += b.h; }
      else { ctx.fillStyle = b.tipo === 'nota' ? TINTA_SUAVE : TINTA; ctx.font = 'italic 400 ' + b.t + 'px "EB Garamond", serif'; b.ls.forEach((l, k) => ctx.fillText(l, CX, y + b.t * (.88 + k * 1.2))); y += b.h; }
      y += GAP;
    });
    fio(ctx, CX, 1168, 150, OURO_PAPEL);

    /* ---- pé: crédito e o nome do app ---- */
    if (credito) {
      const c = ajustar(ctx, credito, t => 'italic 400 ' + t + 'px "EB Garamond", serif', [22, 20], 820, 1);
      ctx.fillStyle = TINTA_SUAVE; ctx.font = 'italic 400 ' + c.t + 'px "EB Garamond", serif'; ctx.fillText(c.ls[0], CX, 1208);
    }
    ctx.fillStyle = RUBRICA; ctx.font = '500 21px "EB Garamond", serif';
    const nome = 'SUB TUUM PRAESIDIUM', lw = larguraTrilhada(ctx, nome, 5);
    trilhado(ctx, nome, CX, 1242, 5, 'center');
    cruz(ctx, CX - lw / 2 - 26, 1236, 12); cruz(ctx, CX + lw / 2 + 26, 1236, 12);
    return cv;
  }

  /* cartão do dia litúrgico: usa só diaLiturgico e gravuraDoDia */
  async function cartaoDoDia(dt) {
    dt = dt || HOJE();
    await Promise.all([carregarCreditos(), carregarCredTempos()]);
    const L = diaLiturgico(dt), g = gravuraDoDia(dt);
    const topo = DIAS[dt.getDay()] + ' · ' + dt.getDate() + ' de ' + MESES[dt.getMonth()] + ' de ' + dt.getFullYear();
    return desenhar({
      cor: L.cor, topo, regra: CLASSES[L.classe] + ' · ' + L.tempo.nome, titulo: L.titulo, sec: L.secundario || '',
      notas: L.santo ? [L.santo] : [], gravura: g ? { src: g.src, cred: g.cred } : null, semente: iso(dt)
    });
  }
  /* variante: um mistério do Rosário (set = 'gozosos' | 'dolorosos' | 'gloriosos', m = 0..4) */
  const COR_MISTERIO = { gozosos: 'w', dolorosos: 'r', gloriosos: 'w' };
  async function cartaoDoMisterio(setId, m) {
    await carregarCreditos();
    const set = MISTERIOS[setId], [t, ref, , fruto] = set.itens[m], id = idGravura(setId, m), cred = CRED && CRED[id];
    return desenhar({
      cor: COR_MISTERIO[setId], topo: 'Santo Rosário', regra: set.nome + ' · ' + ord(m + 1) + ' mistério', titulo: t, sec: ref,
      notas: ['Fruto: ' + fruto], gravura: cred ? { src: 'img/misterios/' + id + '.jpg', cred } : null, semente: id
    });
  }

  /* ---- prévia e entrega ---- */
  const CARTAO_ICONE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.500 3.500h13v17h-13zM8.500 15.500h7M8.500 18h4M9 6.500h6v6H9z"/></svg>';
  let dlg = null, urlAtual = null, blobAtual = null, nomeAtual = '', origemFoco = null;
  function dialogo() {
    if (dlg) return dlg;
    dlg = document.createElement('dialog'); dlg.className = 'sheet cartao-dlg'; dlg.id = 'cartaoDlg'; dlg.setAttribute('aria-label', 'Cartão do dia');
    dlg.innerHTML = `<div class="sheet-head"><span class="titsec">Cartão do dia</span><button type="button" class="linkbtn" data-fechar>Fechar</button></div>
      <div class="cartao-previa" id="cartaoPrevia" aria-live="polite"></div>
      <p class="small muted" id="cartaoMsg" role="status"></p>
      <div class="row"><button type="button" class="btn primario" id="cartaoDar" disabled>Compartilhar</button></div>`;
    document.body.appendChild(dlg);
    dlg.querySelector('[data-fechar]').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => { if (urlAtual) { URL.revokeObjectURL(urlAtual); urlAtual = null; } blobAtual = null; if (origemFoco && origemFoco.isConnected) origemFoco.focus(); });
    dlg.querySelector('#cartaoDar').addEventListener('click', entregar);
    return dlg;
  }
  async function entregar() {
    if (!blobAtual) return;
    const msg = dlg.querySelector('#cartaoMsg');
    const r = await entregarArquivo(nomeAtual, blobAtual, 'image/jpeg');
    if (r) msg.textContent = r === 'partilhado' ? 'Cartão entregue.' : 'A imagem foi para os downloads.';
  }
  /* fazer: função async que devolve o canvas; nome: arquivo; alt: texto alternativo da imagem */
  async function mostrar(fazer, nome, alt, origem) {
    const d = dialogo(), previa = d.querySelector('#cartaoPrevia'), msg = d.querySelector('#cartaoMsg'), dar = d.querySelector('#cartaoDar');
    origemFoco = origem || null; nomeAtual = nome; blobAtual = null; dar.disabled = true; msg.textContent = '';
    const podeCompartilhar = (() => { try { return !!(navigator.share && navigator.canShare && navigator.canShare({ files: [new File([''], 'a.jpg', { type: 'image/jpeg' })] })); } catch (e) { return false; } })();
    dar.textContent = podeCompartilhar ? 'Compartilhar' : 'Guardar a imagem';
    previa.innerHTML = typeof esqueletoHTML === 'function' ? esqueletoHTML(4) : '<p class="muted">Preparando o cartão…</p>';
    if (!d.open) d.showModal();
    try {
      const cv = await fazer();
      const blob = await new Promise((ok, falha) => cv.toBlob(b => b ? ok(b) : falha(new Error('toBlob')), 'image/jpeg', .93));
      if (!d.open) return;   /* fechou enquanto desenhava */
      blobAtual = blob; if (urlAtual) URL.revokeObjectURL(urlAtual); urlAtual = URL.createObjectURL(blob);
      previa.innerHTML = '<img alt="" width="1080" height="1350">'; const im = previa.firstChild; im.alt = alt; im.src = urlAtual;
      dar.disabled = false;
    } catch (e) { previa.innerHTML = ''; msg.textContent = 'Não foi possível preparar o cartão neste aparelho.'; }
  }
  window.cartaoDesenhar = cartaoDoDia; window.cartaoMisterioDesenhar = cartaoDoMisterio;   /* também para testes */

  /* ============ 2. TAMANHO DO TEXTO ============ */
  const LETRA_NOMES = ['Padrão', 'Um pouco maior', 'Maior', 'O maior'];
  const letraAtual = () => store.get('letra', 0, v => Number.isInteger(v) && v >= 0 && v <= 3);
  function aplicarLetra(n) {
    const r = document.documentElement; if (n > 0) r.setAttribute('data-letra', String(n)); else r.removeAttribute('data-letra');
  }
  function letraHTML(id) {
    const n = letraAtual();
    return `<div class="letra" id="${id}" role="group" aria-label="Tamanho do texto de leitura">
      <button type="button" class="btn" data-letra="-1" aria-label="Diminuir o texto"${n === 0 ? ' disabled' : ''}><span aria-hidden="true">A−</span></button>
      <p class="letra-nome" role="status"><b>${LETRA_NOMES[n]}</b><span class="small muted">Passo ${n + 1} de 4</span></p>
      <button type="button" class="btn" data-letra="1" aria-label="Aumentar o texto"${n === 3 ? ' disabled' : ''}><span aria-hidden="true">A+</span></button>
    </div>`;
  }
  function ligarLetra(el) {
    if (el.dataset.ligado) return; el.dataset.ligado = '1';
    el.addEventListener('click', e => {
      const b = e.target.closest('button[data-letra]'); if (!b || b.disabled) return;
      const n = Math.max(0, Math.min(3, letraAtual() + (+b.dataset.letra)));
      store.set('letra', n); aplicarLetra(n);
      document.querySelectorAll('.letra').forEach(x => {
        x.querySelector('b').textContent = LETRA_NOMES[n]; x.querySelector('.small').textContent = 'Passo ' + (n + 1) + ' de 4';
        x.querySelector('[data-letra="-1"]').disabled = n === 0; x.querySelector('[data-letra="1"]').disabled = n === 3;
      });
    });
  }

  /* ============ 3. ARMAZENAMENTO PERSISTENTE ============ */
  const GRAVA_ALGO = /^(notas|estante|exPart|ultimaConfissao|montfortInicio|novJose|rosInt|primeirasSextas|primeirosSabados|medRes:|trilha:|biblia:|tlm)/;
  async function pedirPersistencia() {
    try {
      if (!navigator.storage || !navigator.storage.persist || store.get('persistPedido', false)) return;
      if (navigator.storage.persisted && await navigator.storage.persisted()) { store.set('persistPedido', true); return; }
      store.set('persistPedido', true);   /* uma vez só: o navegador decide em silêncio, sem janela */
      await navigator.storage.persist();
      const el = document.getElementById('persistFrase'); if (el) el.textContent = await frasePersistencia();
    } catch (e) { /* sem suporte: nada a fazer */ }
  }
  async function frasePersistencia() {
    try {
      if (!navigator.storage || !navigator.storage.persisted) return 'Este navegador não informa se os dados estão protegidos contra a limpeza automática de espaço.';
      return await navigator.storage.persisted()
        ? 'O navegador marcou os dados deste aparelho como protegidos contra a limpeza automática de espaço (limpar os dados do navegador ainda os apaga).'
        : 'O navegador ainda não marcou os dados deste aparelho como protegidos contra a limpeza automática de espaço.';
    } catch (e) { return ''; }
  }
  const setOriginal = store.set.bind(store);
  store.set = function (k, v) { const ok = setOriginal(k, v); if (ok && GRAVA_ALGO.test(k)) setTimeout(pedirPersistencia, 0); return ok; };

  /* ============ 4. BLOCOS NAS TELAS (observador) ============ */
  function injetar() {
    const hoje = document.getElementById('v-hoje');
    if (hoje && !hoje.hidden && hoje.querySelector('.cred') && !document.getElementById('cartaoBtn')) {
      hoje.querySelector('.cred').insertAdjacentHTML('beforebegin', `<div class="cartao-linha"><button type="button" class="btn" id="cartaoBtn">${CARTAO_ICONE}<span>Cartão do dia<small>Uma imagem para compartilhar</small></span></button></div>`);
      const b = document.getElementById('cartaoBtn');
      b.addEventListener('click', () => { const dt = HOJE(); mostrar(() => cartaoDoDia(dt), 'sub-tuum-' + iso(dt) + '.jpg', 'Cartão do dia: ' + diaLiturgico(dt).titulo + ', ' + dataLonga(dt), b); });
    }
    const pref = document.getElementById('v-preferencias');
    if (pref && !pref.hidden && pref.querySelector('#prefTema') && !pref.querySelector('#prefLetra')) {
      const folioTema = pref.querySelector('#prefTema').closest('.folio');
      folioTema.insertAdjacentHTML('afterend', `<div class="folio stack"><span class="rubrica">Tamanho do texto</span>
        <p class="muted">Vale para a Missa, as orações, o terço e o Catecismo. Os menus e as barras também crescem, um pouco menos.</p>
        ${letraHTML('prefLetra')}
        <p class="letra-amostra">À vossa proteção recorremos, santa Mãe de Deus; não desprezeis as nossas súplicas em nossas necessidades.</p></div>`);
      ligarLetra(pref.querySelector('#prefLetra'));
    }
    const copia = pref && pref.querySelector('#prefCopia');
    if (copia && !pref.querySelector('#persistFrase')) {
      copia.insertAdjacentHTML('beforebegin', '<p class="small" id="persistFrase"></p>');
      frasePersistencia().then(t => { const el = document.getElementById('persistFrase'); if (el) el.textContent = t; });
    }
    document.querySelectorAll('#v-rosario .myst .stack').forEach((st, i) => {
      if (st.querySelector('.cartao-m')) return;
      st.insertAdjacentHTML('beforeend', `<div><button type="button" class="linkbtn cartao-m" data-m="${i}" aria-label="Cartão deste mistério para compartilhar">${CARTAO_ICONE}Cartão para compartilhar</button></div>`);
    });
    const op = document.getElementById('mOpts');
    if (op && !op.querySelector('#mLetra')) {
      const linha = op.querySelector('.opt-row');
      if (linha) { linha.insertAdjacentHTML('afterbegin', `<div class="stack"><span class="small muted" id="mLetraRot">Tamanho do texto</span>${letraHTML('mLetra')}</div>`); ligarLetra(op.querySelector('#mLetra')); }
    }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.cartao-m'); if (!b) return;
    const setId = MISTERIO_DO_DIA[rosDia], m = +b.dataset.m, nome = MISTERIOS[setId].itens[m][0];
    mostrar(() => cartaoDoMisterio(setId, m), 'sub-tuum-' + idGravura(setId, m) + '.jpg', 'Cartão do mistério: ' + nome, b);
  });
  let agenda = 0;
  const obs = new MutationObserver(() => { cancelAnimationFrame(agenda); agenda = requestAnimationFrame(injetar); });
  obs.observe(document.querySelector('main'), { childList: true, subtree: true });
  ['hashchange', 'arrasto'].forEach(t => window.addEventListener(t, () => setTimeout(injetar, 0)));
  injetar();
})();
