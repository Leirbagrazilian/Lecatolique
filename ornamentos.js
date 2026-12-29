/* Sub Tuum Praesidium: ornamentos (vinhetas de abertura, motivo do tempo litúrgico, moldura do topo, florão de fecho).
   Tudo desenhado para o app, em traço fino, sem preenchimento; as cores vêm dos tokens (ornamentos.css).
   Não muda o texto nem a ordem das telas: um observador veste o que as telas já desenharam, antes da pintura.
   Os significados estão em docs/guia/visual.md. Carregar ANTES do script principal do index.html. Expõe só ORNA. */
const ORNA = (() => {
  /* ---------- ferramentas de traço ---------- */
  const R = Math.PI / 180, n = v => +v.toFixed(1), q = (x, y) => n(x) + ' ' + n(y);
  const pd = (c, d, x) => `<path class="${c}" d="${d}"${x || ''}/>`;
  /* o mesmo traço e o seu espelho no eixo vertical x = m */
  const par = (c, d, m) => pd(c, d) + pd(c, d, ` transform="matrix(-1 0 0 1 ${2 * m} 0)"`);
  /* ponto e direção (graus) numa curva cúbica [x0,y0,x1,y1,x2,y2,x3,y3] */
  const ponto = (c, t) => {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, d = 3 * u * t * t, e = t * t * t;
    const A = 3 * u * u, B = 6 * u * t, C = 3 * t * t;
    const dx = A * (c[2] - c[0]) + B * (c[4] - c[2]) + C * (c[6] - c[4]), dy = A * (c[3] - c[1]) + B * (c[5] - c[3]) + C * (c[7] - c[5]);
    return [a * c[0] + b * c[2] + d * c[4] + e * c[6], a * c[1] + b * c[3] + d * c[5] + e * c[7], Math.atan2(dy, dx) / R];
  };
  const curva = c => `M${q(c[0], c[1])}C${q(c[2], c[3])} ${q(c[4], c[5])} ${q(c[6], c[7])}`;
  const polar = (x, y, a, r) => [x + Math.cos(a * R) * r, y + Math.sin(a * R) * r];
  /* folha: da base (x,y), direção a, comprimento l, meia largura w; v = curvatura da ponta */
  const folha = (x, y, a, l, w, v = 0) => {
    const p = (f, s) => { const [px, py] = polar(x, y, a, l * f); return q(px + Math.cos((a + 90) * R) * s, py + Math.sin((a + 90) * R) * s); };
    return `M${q(x, y)}C${p(.25, w)} ${p(.62, w + v * .5)} ${p(1, v)}C${p(.62, -w + v * .5)} ${p(.25, -w)} ${q(x, y)}`;
  };
  const circ = (x, y, r) => `M${q(x + r, y)}A${r} ${r} 0 1 1 ${q(x - r, y)}A${r} ${r} 0 1 1 ${q(x + r, y)}`;
  const losango = (x, y, r) => `M${q(x, y - r)}L${q(x + r, y)}L${q(x, y + r)}L${q(x - r, y)}Z`;
  const raios = (x, y, r1, r2, a0, a1, k, r3) => Array.from({ length: k }, (_, i) => { const a = k === 1 ? a0 : a0 + (a1 - a0) * i / (k - 1); return `M${polar(x, y, a, r1).map(n).join(' ')}L${polar(x, y, a, r3 && i % 2 ? r3 : r2).map(n).join(' ')}`; }).join('');
  const estrela = (x, y, r, r2, k) => 'M' + Array.from({ length: k * 2 }, (_, i) => polar(x, y, -90 + i * 180 / k, i % 2 ? r2 : r).map(n).join(' ')).join('L') + 'Z';
  const chama = (x, y, h, w) => `M${q(x, y - h)}C${q(x + w * .35, y - h * .66)} ${q(x + w, y - h * .5)} ${q(x + w, y - h * .27)}A${n(w)} ${n(h * .27)} 0 0 1 ${q(x - w, y - h * .27)}C${q(x - w, y - h * .5)} ${q(x - w * .2, y - h * .6)} ${q(x, y - h)}Z`;
  /* cruz latina vazada: meia espessura e */
  const cruz = (x, y0, y1, yb, br, e) => `M${q(x - e, y0)}H${n(x + e)}V${n(yb - e)}H${n(x + br)}V${n(yb + e)}H${n(x + e)}V${n(y1)}H${n(x - e)}V${n(yb + e)}H${n(x - br)}V${n(yb - e)}H${n(x - e)}Z`;
  /* palma: nervura e folíolos dos dois lados, que diminuem para a ponta */
  const palma = (c, k, l) => { let d = curva(c); for (let i = 0; i < k; i++) { const t = .2 + .8 * i / k, [x, y, a] = ponto(c, t), f = Math.sin((.18 + .74 * (1 - i / k)) * Math.PI) * .45 + .55 * (1 - i / k) + .12; for (const s of [-1, 1]) { const [mx, my] = polar(x, y, a + s * 44, l * f * .6), [ex, ey] = polar(x, y, a + s * 27, l * f); d += `M${q(x, y)}Q${q(mx, my)} ${q(ex, ey)}`; } } return d; };
  /* espiga: grãos aos pares e praganas */
  const espiga = (c, k, l, w, t0 = .42) => { let d = curva(c); for (let i = 0; i < k; i++) { const [x, y, a] = ponto(c, t0 + (1 - t0) * i / k); for (const s of [-1, 1]) d += folha(x, y, a + s * 32, l, w, -s * w * .4); } const [x, y, a] = ponto(c, 1); return d + folha(x, y, a, l, w) + `M${polar(x, y, a, l).map(n).join(' ')}L${polar(x, y, a, l * 1.9).map(n).join(' ')}`; };
  /* ramo de espinhos: haste e acúleos alternados */
  const espinhos = (c, k, l) => { let d = curva(c); for (let i = 0; i < k; i++) { const [x, y, a] = ponto(c, .08 + .86 * i / k), s = i % 2 ? 1 : -1, [ex, ey] = polar(x, y, a + s * 58, l), [bx, by] = ponto(c, .08 + .86 * i / k + .055); d += `M${q(x, y)}L${q(ex, ey)}L${q(bx, by)}`; } return d; };
  /* coroa de espinhos: três vergas trançadas numa elipse, com pontas */
  const coroaEsp = (cx, cy, rx, ry, amp, vol, pontas, lp) => {
    let d = '';
    for (let f = 0; f < 3; f++) d += 'M' + Array.from({ length: 73 }, (_, i) => { const a = i * 5, o = Math.sin((a * vol + f * 120) * R) * amp; return q(cx + Math.cos(a * R) * (rx + o), cy + Math.sin(a * R) * (ry + o)); }).join('L') + 'Z';
    for (let i = 0; i < pontas; i++) { const a = i * 360 / pontas + 8, s = i % 3 === 1 ? -1 : 1, x = cx + Math.cos(a * R) * (rx + s * amp * .6), y = cy + Math.sin(a * R) * (ry + s * amp * .6), g = a + (s > 0 ? 24 : 150); d += `M${q(x, y)}L${polar(x, y, g, lp).map(n).join(' ')}`; }
    return d;
  };

  /* ---------- vinhetas de abertura (240 x 72, eixo 120, miolo de 82 a 158) ---------- */
  const espada = (a, cx, cy, r1, r2) => { const [x1, y1] = polar(cx, cy, a, r1), [x2, y2] = polar(cx, cy, a, r2), [gx, gy] = polar(cx, cy, a, r2 - 5.5); const g = s => polar(gx, gy, a + s * 90, 3.2); return `M${q(x1, y1)}L${q(x2, y2)}M${g(1).map(n).join(' ')}L${g(-1).map(n).join(' ')}` + circ(...polar(cx, cy, a, r2 + 1.6), 1.6); };
  const VIN = {
    /* a roda do ano: doze casas, o Sol de justiça (Ml 4,2) no meio; sol e lua (Gn 1,14) aos lados */
    calendario: () => pd('v-t', circ(120, 36, 31) + circ(120, 36, 27.5) + circ(120, 36, 14.5) + raios(120, 36, 14.5, 27.5, 0, 330, 12))
      + pd('v-r', circ(120, 36, 4.6) + raios(120, 36, 7.4, 11.6, 0, 330, 12)) + pd('v-o', circ(76, 20, 3) + raios(76, 20, 5, 8, 0, 315, 8) + 'M168 13.500a7 7 0 1 0 0 13a5.600 5.600 0 0 1 0 -13z'),
    /* a primeira novena: os Apóstolos em oração até a vinda do Espírito Santo (At 1,14); nove raios */
    novena: () => par('v-t', 'M116.500 24C108 14 97 9 84 8C87 13 90 16 94 18.500C91.500 18.800 90 18.700 88 18.400C91 22.500 95 25.500 99.500 27C97.500 27.600 96 27.700 94.500 27.700C98.500 31.500 105 33.500 112 32.500C113.500 36 116 39.500 118.700 42M99 17.500C104 19 109 22.500 113 27.500M116.500 24C116 20 117 17 118 14.500L112.500 6Q114.500 3.800 116.500 3.600', 120)
      + pd('v-t', 'M118 14.500H122M120 14.500V2.800M116.500 3.600L118.800 12M116.500 3.600Q120 1.800 123.500 3.600L121.200 12M118.700 42Q118 46 120 49.500Q122 46 121.300 42')
      + pd('v-r', circ(120, 43.500, 7.500)) + pd('v-o', raios(120, 43.500, 11, 25, 22, 158, 9, 20)),
    /* a Cruz no Calvário, com a lança e a cana da esponja (Jo 19,29.34) */
    viasacra: () => pd('v-t', 'M94 64L139 9M141.500 6L134.600 9.800L138.800 13.400ZM146 64L103 12M103 12C98 12 96.500 8.500 99 6.500C100.500 3.500 105.500 4 106 7C107.500 9.500 106 12 103 12M84 66C96 63 104 58.500 112 57.500M128 57.500C136 58.500 144 63 156 66')
      + pd('v-m', cruz(120, 5, 58, 22, 17, 3)) + pd('v-r', cruz(120, 5, 58, 22, 17, 3)) + pd('v-o', 'M112 61H128M108 65H132'),
    /* as chaves (Mt 16,19): o poder de perdoar os pecados */
    chaves: () => { const k = 'M107.500 55.500L141.500 16.500M104.200 52.600L138.200 13.600M141.500 16.500L138.200 13.600M138 20.500L144.500 26.200L140.800 30.400L138.600 28.500L140 26.900L137.200 24.500L135.800 26.100L133.900 24.400', bow = circ(101, 58, 6.200) + circ(101, 58, 2.600); return pd('v-t', k + bow) + `<g transform="matrix(-1 0 0 1 240 0)">${pd('v-m', 'M107.500 55.500L141.500 16.500L138.200 13.600L104.200 52.600Z') + pd('v-t', k + bow)}</g>` + pd('v-r', 'M120 4V16M115 8.500H125') + pd('v-o', 'M108 66.500H132M113 70H127'); },
    /* oratório de casa, com as portas abertas */
    preferencias: () => pd('v-t', 'M105 63V27C105 15 112 8 120 5C128 8 135 15 135 27V63ZM108.500 63V28C108.500 18 113.500 12 120 9.200C126.500 12 131.500 18 131.500 28V63') + par('v-t', 'M105 27C101 19 94 17 88 19.500V66L105 63M92 60.500V25C96 23 100 25.500 101.500 30V59Z', 120)
      + pd('v-r', 'M120 22V54M112.500 31H127.500M115.500 57.500H124.500M117.500 54H122.500') + pd('v-o', 'M92.500 42.500L101 42M147.500 42.500L139 42M101 67.500H139'),
    /* a vieira e os bordões do peregrino, sob a estrela */
    caminhos: () => { let r = ''; for (let i = 0; i < 9; i++) { const a = -168 + i * 19.500, [x, y] = polar(120, 60, a, 34 - Math.abs(4 - i) * 1.300); r += `M${q(120 + Math.cos(a * R) * 5, 60 + Math.sin(a * R) * 4)}L${q(x, y)}`; }
      let b = 'M112 61.500'; const e = i => polar(120, 60, -177.700 + i * 19.500, 34 - Math.abs(4.500 - i) * 1.300); b = 'M' + e(0).map(n).join(' '); for (let i = 1; i < 10; i++) { const [x, y] = e(i); b += `A6.200 6.200 0 0 1 ${q(x, y)}`; }
      const contorno = b + 'L128 62L126 67H114L112 62Z';
      return par('v-t', 'M92 68L147 8M147 8a2.400 2.400 0 1 0 -.1 -.1M137.500 14.500L141.500 18.200', 120) + pd('v-m', contorno) + pd('v-r', contorno + r) + pd('v-o', estrela(120, 11, 6.500, 2.300, 4)); },
    /* a candeia da mulher que procura a dracma (Lc 15,8) */
    busca: () => pd('v-t', circ(120, 6, 3) + 'M120 9V12M116 12H124L133 23H107ZM105 23H135V26.500H105ZM108 26.500V58M132 26.500V58M105 58H135V62H105ZM102 66H138M117.800 58V45H122.200V58M114.500 58H125.500M120 45V43') + pd('v-r', chama(120, 42.500, 13, 3.400)) + pd('v-o', raios(120, 37, 18, 28, -32, 32, 5, 24) + raios(120, 37, 18, 28, 148, 212, 5, 24)),
    /* o Coração de Maria e as sete espadas (Lc 2,35) */
    dores: () => pd('v-t', [-90, -127, -161, -195, -53, -19, 15].map(a => espada(a, 120, 40, a === -90 ? 5 : 13, a === -90 ? 32 : 37)).join(''))
      + pd('v-r', 'M120 64C108 53 100 45 100 36.500C100 29.500 105 25.500 110.300 25.500C115 25.500 118.500 28 120 32C121.500 28 125 25.500 129.700 25.500C135 25.500 140 29.500 140 36.500C140 45 132 53 120 64Z'),
    /* pauta de quatro linhas, clave de dó e neumas */
    partituras: () => pd('v-r', 'M84 18H156M84 28H156M84 38H156M84 48H156') + pd('v-t', 'M91 13.500H88V22.500H91M88 18V33M91 33.500H88V24M99 35.500H104V40.500H99ZM109 25.500H114V30.500H109ZM114 28V38M114 35.500H119V40.500H114ZM126 20.500L129 18L132 20.500L129 23ZM133 25.500L136 23L139 25.500L136 28ZM140 30.500L143 28L146 30.500L143 33ZM126 20.500V34M151 43V53') + pd('v-o', 'M100 60H140M108 64H132')
  };
  /* fecho do terço (200 x 104, eixo 100): o monograma de Maria sob as doze estrelas (Ap 12,1), entre dois ramos de lírio */
  const lis = (x, y, a, f) => { const k = `M0 0C-3.700 -8 -4 -17 0 -25C4 -17 3.700 -8 0 0M0 0C-6.500 -2.500 -10 -10 -10.700 -15.500C-11.200 -19.200 -14.500 -20.400 -17.500 -18.400C-15.500 -22.600 -9.500 -23.200 -6.500 -19C-4.800 -16.600 -3.700 -14.500 -3 -12M0 0C6.500 -2.500 10 -10 10.700 -15.500C11.200 -19.200 14.500 -20.400 17.500 -18.400C15.500 -22.600 9.500 -23.200 6.500 -19C4.800 -16.600 3.700 -14.500 3 -12`; return `<g transform="translate(${q(x, y)}) rotate(${n(a)}) scale(${f})" style="stroke-width:${n(1.2 / f)}">${pd('v-o', k) + pd('v-r', 'M0 -4V-14.500M-1.400 -5.500L-3 -12.500M1.400 -5.500L3 -12.500')}</g>`; };
  const mariano = () => {
    const c = [97, 95, 70, 97, 45, 88, 39, 62], c2 = [66, 92.500, 48, 97, 32, 95, 22, 85]; let f = curva(c) + curva(c2);
    for (const [t, s, l] of [[.16, 1, 15], [.3, -1, 13], [.46, 1, 14], [.62, -1, 13], [.78, 1, 11]]) { const [x, y, a] = ponto(c, t); f += folha(x, y, a + s * 34, l, 2.700, -s * 2); }
    f += folha(22, 85, -122, 13, 2.800, 1);
    const [ex, ey] = ponto(c, 1), ramo = pd('v-o', f) + lis(ex, ey, -8, .95);
    let e = ''; for (let i = 0; i < 12; i++) e += estrela(...polar(100, 51, -166 + i * 152 / 11, 41), 3, 1.250, 5);
    return `<svg class="orna-fim" viewBox="0 0 200 104" aria-hidden="true" focusable="false">${ramo}<g transform="matrix(-1 0 0 1 200 0)">${ramo}</g>${pd('v-r', 'M79 80V47L100 72L121 47V80M74.500 80H83.500M116.500 80H125.500M75 47H79M121 47H125M86.500 60H113.500M100 60V30M92.500 37.500H107.500')}${pd('v-o', e + losango(100, 95, 2.600))}</svg>`;
  };
  const LADOS = '<path class="v-o" d="M6 52l5-5 5 5-5 5zM234 52l-5-5-5 5 5 5zM20 50h54M20 54h54M220 50h-54M220 54h-54"/>';
  const vinheta = id => `<svg class="orna-vin" viewBox="0 0 240 72" aria-hidden="true" focusable="false">${LADOS}${VIN[id]()}</svg>`;

  /* ---------- motivos (96 x 48, eixo 48) ---------- */
  const MOT = {
    /* Advento: a vara de Jessé, com a flor por abrir (Is 11,1) */
    advento: () => pd('v-o', 'M48 34V17M40.500 33.500A7.500 2.400 0 1 0 55.500 33.500A7.500 2.400 0 1 0 40.500 33.500') + par('v-o', 'M40.500 33.500C40.500 39 38 42 31 44.500M45 38.500C44.500 41.500 43 43.500 40.500 45M20 44.500H8M16 41H11' + folha(48, 28, -150, 15, 3.400, 2) + folha(48, 22.500, -138, 11, 2.600, 1.500), 48) + pd('v-r', 'M48 3C51.600 7 52.400 12.500 48 17C43.600 12.500 44.400 7 48 3ZM45.300 13C46.800 11.500 47.600 9.800 48 7.500C48.400 9.800 49.200 11.500 50.700 13'),
    /* Natal: o presépio e a luz */
    natal: () => par('v-o', 'M48 28H31M33.500 28L36.500 36.500H48M35 44.500L41.500 36.500M36.300 28L33 24M40 28L37.500 23.500M43 28L42 25.500M24 44.500H10M20 41H13', 48) + pd('v-r', circ(48, 19, 6.200) + 'M48 12.800V25.200M41.800 19H54.200') + pd('v-o', raios(48, 19, 9.500, 17.500, -168, -12, 9, 13)),
    /* Epifania: a estrela dos Magos (Mt 2,2) */
    epifania: () => pd('v-o', estrela(48, 17, 15, 3.400, 4) + raios(48, 17, 5.500, 9.500, 45, 315, 4) + 'M47 33L45.500 45M49 33L50.500 45M48 36V46') + pd('v-r', circ(48, 17, 1.600)) + par('v-o', 'M38 24H12M36 28H20', 48),
    /* Septuagésima e Quaresma: espinhos e abrolhos (Gn 3,18), com a Cruz */
    quaresma: () => { const c = [50, 32, 38, 38, 26, 14, 9, 22]; return par('v-o', espinhos(c, 7, 7), 48) + pd('v-m', cruz(48, 7, 43, 17, 9, 1.800)) + pd('v-r', cruz(48, 7, 43, 17, 9, 1.500)); },
    /* Paixão: a coroa de espinhos e os três cravos */
    paixao: () => { const cravo = a => { const x = 48, y = 38, [tx, ty] = polar(x, y, a, 34), g = (d, w) => polar(tx, ty, a + d, w); return `M${g(90, 3.400).map(n).join(' ')}L${g(-90, 3.400).map(n).join(' ')}M${g(90, 1.300).map(n).join(' ')}L${q(x, y)}L${g(-90, 1.300).map(n).join(' ')}`; }; return pd('v-r', cravo(-126) + cravo(-54)) + pd('v-m', 'M46 5L48 38L50 5Z') + pd('v-r', cravo(-90)) + pd('v-k', `M66 26A18 14 0 1 1 30 26A18 14 0 1 1 66 26`) + pd('v-o', coroaEsp(48, 26, 18, 14, 1.900, 8, 15, 5)); },
    /* Ramos */
    ramos: () => par('v-o', palma([53, 46, 36, 44, 20, 34, 15, 12], 11, 13), 48) + pd('v-r', cruz(48, 5, 36, 14, 7.500, 1.400)),
    /* Tempo Pascal: o círio, com a cruz e os cinco grãos de incenso, entre louros */
    pascoa: () => { const c = [48, 44, 38, 45, 24, 40, 17, 24]; let f = curva(c); for (let i = 0; i < 6; i++) { const [x, y, a] = ponto(c, .3 + .7 * i / 6); f += folha(x, y, a - 40, 8.500, 1.900) + folha(x, y, a + 40, 8.500, 1.900); } const [x, y, a] = ponto(c, 1); f += folha(x, y, a, 8.500, 1.900); return par('v-o', f, 48) + pd('v-m', 'M44 15H52V46H44Z') + pd('v-o', 'M44 15H52V44H44ZM40 44H56M42 47H54M48 15V13') + pd('v-r', chama(48, 12.500, 11, 2.900) + 'M48 21V33M45.700 26H50.300' + circ(48, 18.800, .7) + circ(48, 35.300, .7) + circ(48, 40.500, .7)); },
    /* Pentecostes: sete línguas de fogo (At 2,3; Is 11,2) */
    pentecostes: () => pd('v-r', chama(48, 40, 34, 7) + chama(48, 39, 17, 3.200)) + par('v-r', chama(34, 40, 25, 5) + chama(34, 39.300, 12, 2.200) + chama(22.500, 40, 18, 3.800) + chama(13, 40, 12, 2.700), 48) + pd('v-o', 'M10 44.500H86'),
    /* Tempo depois de Pentecostes: a videira e as espigas (Jo 15,5; Jo 12,24) */
    tempo: () => { let u = ''; [[4, 0], [3, 1], [4, 2], [3, 3], [2, 4], [1, 5]].slice(1).forEach(([k, l], r) => { for (let i = 0; i < k; i++) u += circ(48 + (i - (k - 1) / 2) * 6.300, 17 + r * 5.450, 2.850); }); return par('v-o', espiga([48, 9, 38, 3, 22, 10, 15, 30], 6, 7, 1.900), 48) + pd('v-r', u) + pd('v-o', 'M48 13.500V5.500C48 2.500 51 1.500 53 3') + par('v-o', 'M47 10.500C43 7.500 40 8.500 38.500 11C37 10.500 35 11.200 34 13C36 13.200 36.500 14 36.300 16C39 16.800 41 15.500 41.500 14C44 14.500 46 13.500 47 10.500M47 10.500L39.500 13', 48); },
    /* Nossa Senhora: o lírio */
    maria: () => pd('v-o', 'M48 46.500V28M48 28C44.300 20 44 11 48 3C52 11 51.700 20 48 28Z') + par('v-o', 'M48 28C41.500 25.500 38 18 37.300 12.500C36.800 8.800 33.500 7.600 30.500 9.600C32.500 5.400 38.500 4.800 41.500 9C43.200 11.400 44.300 13.500 45 16M48 38C41 37 36.500 33 34 28.500' + folha(34, 28.500, -122, 12, 2.700, 1) + folha(48, 45.500, -166, 27, 3.400, 5) + 'M24 45.500H9M20 42H13', 48) + pd('v-r', 'M48 24V13.500M46.600 22.500L45 15.500M49.400 22.500L51 15.500'),
    /* mártires: as palmas e a coroa (Ap 7,9; Ap 2,10) */
    martires: () => par('v-o', palma([53, 46, 36, 44, 20, 34, 15, 12], 11, 13), 48) + pd('v-r', 'M39.500 23L37 10L42.800 15.500L48 6L53.200 15.500L59 10L56.500 23ZM39.500 26H56.500' + circ(48, 3.600, 1.200) + circ(36.600, 7.800, 1.200) + circ(59.400, 7.800, 1.200)),
    /* defuntos: o monograma de Cristo entre o alfa e o ômega, como nas catacumbas (Ap 22,13) */
    defuntos: () => pd('v-r', 'M48 4V44M48 5C58 3.500 58 19 48 17.500M36 14L60 38M60 14L36 38') + pd('v-o', 'M14 34L20.500 16L27 34M16.500 28L20.500 31L24.500 28M69 34H74C69 30.500 67.500 27 67.500 23.500C67.500 19 70.500 16 75.500 16C80.500 16 83.500 19 83.500 23.500C83.500 27 82 30.500 77 34H82'),
    /* Cristo Rei */
    rei: () => pd('v-o', 'M31 33.500H65V39.500H31ZM48 13V33.500' + losango(48, 36.500, 1.800) + losango(39, 36.500, 1.500) + losango(57, 36.500, 1.500)) + par('v-o', 'M31 33.500C22 24 27 12.500 48 13M39.500 33.500C34 25 37 15 48 13' + circ(27.300, 24.500, 1.300) + circ(29.600, 18.600, 1.300) + circ(34.800, 14.400, 1.300) + 'M31 43H65M22 39.500H8M18 36H12', 48) + pd('v-r', circ(48, 9.800, 2.800) + 'M48 7V1M45.200 3.200H50.800'),
    /* o Sagrado Coração: chamas, Cruz, coroa de espinhos e a chaga */
    coracao: () => pd('v-r', 'M48 46C39.500 37.500 34 31.500 34 25C34 20 37 17 40.800 17C44.200 17 46.800 19 48 22C49.200 19 51.800 17 55.200 17C59 17 62 20 62 25C62 31.500 56.500 37.500 48 46ZM51.500 37L55.500 33.500M48 1V12.500M44.800 4.200H51.200') + par('v-o', 'M48 18.500C43.500 16 42.500 11.500 45.500 7.500M44 16.500C39.500 14 39.500 10 41.500 7.500', 48) + pd('v-o', espinhos([34.500, 27, 41, 32, 55, 32, 61.500, 27], 7, 4.200) + raios(48, 28, 20, 34, -22, 22, 5, 27) + raios(48, 28, 20, 34, 158, 202, 5, 27)),
    /* florão de fecho, sem tempo: cruz florida entre volutas */
    florao: () => pd('v-r', cruz(48, 5, 33, 13.500, 7.500, 1.500)) + par('v-o', 'M48 36.500C40 36.500 34 29.500 25 29.500C17.500 29.500 13 33.500 13 38C13 42.500 20 44 21.500 40C22.500 37 18.500 35.500 17.500 38.300M48 36.500C44 41 40 43 36.500 42C33 41 33.500 37 36.300 37.800M37.500 32.600C36 27.500 32 24 27 23.500C28 28 31 31 35 31.400M25 29.500C22.500 26 18.500 24.500 14 25.500C16 28.500 19 30 22 29.800', 48) + pd('v-o', 'M48 36.500L45.500 41.500L48 47L50.500 41.500Z')
  };
  const motivo = (id, c) => `<svg class="orna-mot${c ? ' ' + c : ''}" viewBox="0 0 96 48" aria-hidden="true" focusable="false">${MOT[id]()}</svg>`;

  /* ---------- o dia: motivo do tempo e grau da festa ---------- */
  const MARIA = '02-02 02-11 03-25 05-31 07-02 08-05 08-15 08-22 09-08 09-12 09-15 10-07 10-11 10-12 11-21 12-08'.split(' ');
  const TEMPO = { advento: 'advento', natal: 'natal', epifania: 'epifania', septuagesima: 'quaresma', quaresma: 'quaresma', paixao: 'paixao', semanasanta: 'paixao', pascoa: 'pascoa', pentecostes: 'pentecostes', posPentecostes: 'tempo' };
  /* a festa que dá nome ao dia vem antes do tempo; o resto é o tempo que o motor litúrgico calcula */
  function motivoDe(L) {
    const k = L.k, s = L.santoChave, e = x => same(L.dt, x);
    if (L.cor === 'n' && s === '11-02') return 'defuntos';
    if (e(k.cristoRei)) return 'rei';
    if (e(k.sagradoCoracao)) return 'coracao';
    if (e(k.ramos)) return 'ramos';
    if (e(k.vigPentecostes)) return 'pentecostes';
    if (L.mariaSabado || MARIA.includes(s)) return 'maria';
    if (s === '07-01' || s === '09-14') return 'paixao';   /* Preciosíssimo Sangue; Exaltação da Santa Cruz */
    if (s && L.cor === 'r') return 'martires';
    if (L.tempo.id === 'natal' && L.dt.getMonth() === 0 && L.dt.getDate() >= 6) return 'epifania';
    return TEMPO[L.tempo.id] || 'florao';
  }
  /* grau da moldura. O altar não leva flores no roxo nem no preto: ali a flor-de-lis não entra, e o preto fica no mais simples */
  const grauDe = L => L.cor === 'n' ? 3 : L.classe === 1 && L.cor !== 'v' ? 1 : L.classe <= 2 ? 2 : 3;
  let memo = { d: '' };
  function hoje() {
    const dt = HOJE(), d = iso(dt);
    if (memo.d !== d) { const L = diaLiturgico(dt); memo = { d, id: motivoDe(L), grau: grauDe(L) }; }
    return memo;
  }

  /* ---------- moldura da gravura do topo ----------
     A gravura e o seu passe-partout ficam como estão; só o filete de fora passa a ser desenhado aqui, com a cantoneira do grau:
     3ª e 4ª classe, filetes cruzados; 2ª classe e domingos, losango; 1ª classe, flor-de-lis e a cruz no alto. */
  const CANTO = {   /* canto de cima, à esquerda: (0,0) é o encontro dos filetes */
    3: 'M-5.500 0H16M0 -5.500V16',
    2: 'M8 0H16M0 8V16M-4.600 0L0 -4.600L4.600 0L0 4.600ZM8 -2.200V2.200M-2.200 8H2.200',
    1: 'M10 0H20M0 10V20M10 0C7.500 -4.500 2.500 -4 3 -1.200C3.300 .3 5 .2 5 -1M0 10C-4.500 7.500 -4 2.500 -1.200 3C.3 3.300 .2 5 -1 5M10 0C6 1 3.500 1.500 1.800 1.800C1.500 3.500 1 6 0 10M1.800 1.800C-3.500 1 -6.500 -2.500 -8 -8C-2.500 -6.500 1 -3.500 1.800 1.800ZM-1.200 -1.200L-4.500 -4.500'
  };
  const RECUO = { 1: 20, 2: 16, 3: 16 };
  function moldura(w, h, grau) {
    const m = RECUO[grau], cx = w / 2;
    const giro = (a, x, y) => `<path d="${CANTO[grau]}" transform="matrix(${a} ${n(x)} ${n(y)})"/>`;
    const alto = grau === 1 ? `M${m} 0H${n(cx - 11)}M${n(cx + 11)} 0H${n(w - m)}M${n(cx - 11)} -2V2M${n(cx + 11)} -2V2` + cruz(cx, -6.5, 3.500, -2.600, 3.700, .9) + losango(cx - 6.500, 0, 1.300) + losango(cx + 6.500, 0, 1.300) : `M${m} 0H${n(w - m)}`;
    return giro('1 0 0 1', 0, 0) + giro('-1 0 0 1', w, 0) + giro('1 0 0 -1', 0, h) + giro('-1 0 0 -1', w, h) + `<path d="${alto}M${m} ${n(h)}H${n(w - m)}M0 ${m}V${n(h - m)}M${n(w)} ${m}V${n(h - m)}"/>`;
  }
  /* capa do véu da Consciência: a mesma moldura, por dentro da folha */
  function capa(veu) {
    const w = veu.clientWidth - 32, h = veu.clientHeight - 32; let svg = veu.querySelector(':scope > .orna-capa'); if (w < 90 || h < 90) return;
    if (!svg) { svg = no('<svg class="orna-capa" aria-hidden="true" focusable="false"></svg>'); veu.append(svg); medir(veu, () => capa(veu)); }
    svg.innerHTML = moldura(w, h, 2) + `<path d="M5 5H${w - 5}V${h - 5}H5Z"/>`;
  }
  const FOLGA = 5;   /* do filete de dentro ao de fora */
  function emoldurar(fig) {
    if (fig.closest('[hidden]:not(.arr-folha)')) return;   /* tela guardada: medir refaria a página à toa */
    const img = fig.querySelector(':scope > img'); let svg = fig.querySelector(':scope > .orna-moldura');
    const serve = img && !fig.classList.contains('emblema') && fig.parentElement.dataset.topo === 'moldura' && img.naturalWidth && img.offsetWidth > 90 && img.offsetHeight > 90;
    fig.classList.toggle('orna-fig', !!serve);
    if (!serve) { if (svg) svg.remove(); return; }
    const a = fig.getBoundingClientRect(), b = img.getBoundingClientRect(), w = b.width + 2 * FOLGA, h = b.height + 2 * FOLGA, g = hoje().grau;
    const chave = [n(w), n(h), n(b.left - a.left), n(b.top - a.top), g].join();
    if (svg && svg.dataset.k === chave) return;
    if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'orna-moldura'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false'); img.after(svg); }
    svg.dataset.k = chave; svg.dataset.g = g;
    svg.style.cssText = `left:${n(b.left - a.left - FOLGA)}px;top:${n(b.top - a.top - FOLGA)}px;width:${n(w)}px;height:${n(h)}px`;
    svg.innerHTML = moldura(w, h, g);
  }
  /* a gravura chega depois, encolhe em ajustarTopo() e muda com a tela: a moldura acompanha antes da pintura */
  const medidos = new WeakMap(), medidor = typeof ResizeObserver === 'function' ? new ResizeObserver(es => es.forEach(e => { const f = medidos.get(e.target); if (f && e.target.isConnected) f(); })) : null;
  const medir = (el, f) => { if (medidos.has(el)) return; medidos.set(el, f); if (medidor) medidor.observe(el); };

  /* ---------- vestir as telas ---------- */
  const no = html => { const t = document.createElement('template'); t.innerHTML = html; return t.content.firstChild; };
  /* tela → vinheta; a Via Sacra e as Partituras moram dentro de outras telas */
  const ABRE = [['v-novena', 'novena'], ['v-consciencia', 'chaves'], ['v-preferencias', 'preferencias'], ['v-caminho', 'caminhos'], ['v-busca', 'busca'], ['v-devocoes', 'viasacra'], ['v-oracoes', 'partituras']];
  function abrir(sec, id) {
    const bloco = sec.querySelector(':scope > .stack-lg > .stack:first-child, :scope > .stack:first-child');
    if (!bloco || bloco.querySelector('.abertura, .nov-cabeca, .orna-vin')) return;   /* a novena aberta já tem a sua estampa */
    const antes = bloco.querySelector(':scope > .rubrica, :scope > h1'); if (!antes) return;
    if (id === 'busca' && novArg[0] === 'ler') return;
    antes.before(no(vinheta(id)));
    bloco.classList.add('orna-abre');
    const p = bloco.querySelector(':scope > h1 + p'); if (p && p.textContent.length < 130) p.classList.add('orna-curto');
  }
  function vestir() {
    const H = hoje();
    for (const [v, id] of ABRE) { const s = document.getElementById(v); if (s && !s.hidden) abrir(s, id); }
    const mes = document.querySelector('#v-calendario > .stack-lg > .cal-mes');
    if (mes && !mes.previousElementSibling) mes.before(no(vinheta('calendario')));
    const dores = document.querySelector('#coroaCorpo > .stack');
    if (dores && !dores.querySelector('.orna-vin')) dores.prepend(no(vinheta('dores')));
    /* Hoje: um divisor com o motivo do tempo, entre a oração do momento e o resto do dia */
    const at = document.querySelector('#v-hoje .atalhos');
    if (at && !(at.nextElementSibling && at.nextElementSibling.matches('.orna-tempo'))) at.after(no(`<div class="fio orna-tempo" aria-hidden="true"><span>${motivo(H.id)}</span></div>`));
    /* divisores e fechos que eram o ❦ da fonte */
    document.querySelectorAll('.fio > span, .orn').forEach(e => {
      if (e.textContent.trim() !== '❦') return;
      const div = e.parentElement.matches('.fio');
      if (div) e.parentElement.classList.add('orna-tempo');
      e.innerHTML = e.closest('#rzFim') ? mariano() : motivo(div ? H.id : 'florao');
    });
    const veu = document.getElementById('veu');
    if (veu && !veu.querySelector('.orna-capa')) { veu.querySelector('.cruz').innerHTML = motivo('florao'); capa(veu); }
    /* Orações: o índice de um livro. As Partituras entram na oitava linha, com o mesmo destino */
    const ind = document.getElementById('orSaltos'), canto = ind && ind.parentElement.querySelector(':scope > a[href="#oracoes/canto"]');
    if (canto) { canto.setAttribute('aria-label', canto.textContent.replace(/\s*›$/, '')); canto.textContent = 'Partituras'; canto.className = ''; ind.append(canto); }
    /* Via Sacra, abertura e fim: a vinheta em lugar da placa grande (as estações têm as suas gravuras) */
    const vs = document.getElementById('vsFig');
    if (vs) { const p0 = vs.dataset.k === 'placa0'; vs.parentElement.classList.toggle('orna-vs', p0); if (p0 && !vs.querySelector('.orna-vin')) vs.innerHTML = vinheta('viasacra'); }
    const pe = document.querySelector('.wrap > footer > .cross');
    if (pe && pe.dataset.orna !== H.id) { pe.dataset.orna = H.id; pe.innerHTML = motivo(H.id); pe.parentElement.classList.add('orna-pe'); }
    document.querySelectorAll('.hero[data-topo="moldura"] > .hero-fig').forEach(fig => {
      /* medir obriga o navegador a refazer a página: só na primeira vez ou se o grau do dia mudou; o tamanho quem avisa é o medidor, antes da pintura */
      const img = fig.querySelector(':scope > img'), svg = fig.querySelector(':scope > .orna-moldura');
      if (img && !medidos.has(img)) { const f = () => emoldurar(fig); medir(img, f); medir(fig, f); img.addEventListener('load', f); if (!medidor) f(); }
      else if (!img || !medidor || (svg && svg.dataset.g !== String(H.grau))) emoldurar(fig);
    });
  }
  /* Os ornamentos nunca podem derrubar uma tela: se algo faltar, ela fica como era */
  const seguro = () => { if (!document.documentElement.dataset.cor) return;   /* a página ainda está chegando: rota() não correu */
    try { vestir(); } catch (e) { console.warn('ornamentos:', e); } };
  if (typeof MutationObserver === 'function' && document.body) {
    const meu = x => x.nodeType !== 1 || /(^| )orna-/.test(x.getAttribute('class') || '');
    new MutationObserver(ms => { if (ms.some(m => [...m.addedNodes].some(x => !meu(x)))) seguro(); }).observe(document.body, { childList: true, subtree: true });
  }
  return { vinheta, motivo, mariano, moldura, motivoDe, grauDe, hoje, VIN: Object.keys(VIN), MOT: Object.keys(MOT) };
})();
