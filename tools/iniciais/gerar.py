#!/usr/bin/env python3
"""Desenha as iniciais filigranadas (iniciais.js, blocos entre "gerado:" e "fim gerado").

Uso: python3 -I tools/iniciais/gerar.py            (precisa de fontTools; escreve em iniciais.js)

O campo de pena (volutas, botões e pérolas) é desenho original do app, calculado aqui; os contornos das letras
saem da Cormorant Garamond hospedada (fonts/cormorant-garamond-latin.woff2, licença OFL), no peso 600.
Tudo num quadro de 100 x 100.
"""
import math
import os
import re

from fontTools.misc.transform import Transform
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.basePen import decomposeQuadraticSegment
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
LETRAS = 'ABCDEFGHIJLMNOPQRSTUVXZÀÁÉÊÍÓÔÚ'


def n(v):
    s = ('%.1f' % v).rstrip('0').rstrip('.')
    return '0' if s in ('-0', '') else s


def curva(pts):
    """Catmull-Rom -> cúbicas, em coordenadas relativas (mais curtas)."""
    d = 'M%s %s' % (n(pts[0][0]), n(pts[0][1]))
    x0, y0 = round(pts[0][0], 1), round(pts[0][1], 1)
    for i in range(len(pts) - 1):
        a = pts[i - 1] if i else pts[0]
        b, c = pts[i], pts[i + 1]
        e = pts[i + 2] if i + 2 < len(pts) else c
        c1 = (b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6)
        c2 = (c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6)
        r = [c1[0] - x0, c1[1] - y0, c2[0] - x0, c2[1] - y0, c[0] - x0, c[1] - y0]
        d += 'c' + ' '.join(n(v) for v in r).replace(' -', '-')
        x0, y0 = round(x0 + round(r[4], 1), 1), round(y0 + round(r[5], 1), 1)
    return d


def bola(x, y, r):
    return 'M%s %sa%s %s 0 1 0 %s 0a%s %s 0 1 0-%s 0' % (n(x - r), n(y), n(r), n(r), n(2 * r), n(r), n(r), n(2 * r))


def voluta(cx, cy, r0, ang0, voltas, sent, r1=2.2, passo=36):
    """Do lado de fora (raio r0, ângulo ang0 em graus) para dentro."""
    tot = voltas * 360
    k = max(2, int(tot / passo))
    out = []
    for i in range(k + 1):
        f = i / k
        r = r0 + (r1 - r0) * (f ** .92)
        a = math.radians(ang0 + sent * tot * f)
        out.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return out


def folha(x, y, dir_, comp, abre=.34):
    """Folhinha de pena: gota fechada que sai de (x, y) na direção dir_ (radianos)."""
    c, s = math.cos(dir_), math.sin(dir_)

    def em(a, b):
        return x + a * c - b * s, y + a * s + b * c
    return curva([em(0, 0), em(comp * .55, comp * abre), em(comp, comp * .06), em(comp * .5, -comp * abre * .55), em(0, 0)])


def campo():
    """Um quarto do campo de pena; a tela o repete girado de 90 em 90 graus (cata-vento).
    A haste nasce na palmeta do meio do lado de cima e enrola no canto esquerdo."""
    d = []
    c0, r0, r1, voltas = 27.2, 19.7, 2.6, 2.45
    vol = voluta(c0, c0, r0, -90, voltas, -1, r1, 30)
    d.append(curva([(50, 7.5), (38.5, 7.5)] + vol))
    d.append(bola(c0, c0, 1.6))
    for f in (.13, .235, .335, .44, .545, .65):      # folhas que saem da voluta para dentro, no sentido do enrolar
        i = f * (len(vol) - 1)
        k, t = int(i), i - int(i)
        x = vol[k][0] + (vol[k + 1][0] - vol[k][0]) * t
        y = vol[k][1] + (vol[k + 1][1] - vol[k][1]) * t
        tang = math.atan2(vol[k + 1][1] - vol[k][1], vol[k + 1][0] - vol[k][0])
        d.append(folha(x, y, tang - .62, 5.4 - 3.2 * f))
    for x, y, r in ((9.3, 9.3, 2), (15, 7.3, 1.2), (7.3, 15, 1.2)):      # três pérolas no canto
        d.append(bola(x, y, r))
    for a, comp in ((90, 11), (90 - 54, 8), (90 + 54, 8)):               # palmeta de três folhas no meio do lado
        d.append(folha(50, 8, math.radians(a), comp, .26))
    return ''.join(d)


def florao():
    """Quatro folhas em cruz, no vão das letras redondas."""
    return bola(50, 50, 1.6) + ''.join(
        folha(50 + 2.4 * math.cos(math.radians(a)), 50 + 2.4 * math.sin(math.radians(a)), math.radians(a), 7.5, .3) for a in (0, 90, 180, 270))


def cauda():
    """Traços de pena que descem pela margem, a partir do canto do quadro."""
    fio = [(1, 88), (-3, 92), (-5, 99), (-5.4, 110), (-5.2, 124), (-6.2, 137), (-9.4, 146), (-13.2, 146.5), (-14, 142.6), (-11, 141.2), (-9.6, 143.4)]
    eco = [(1, 96), (-1.6, 101), (-2.4, 110), (-2.4, 121), (-3.2, 130)]
    return ''.join([curva(fio), curva(eco), bola(-3.3, 132.4, 1.5), folha(-5.3, 113, math.radians(125), 6), folha(-5.2, 122, math.radians(125), 5), folha(-5.8, 131, math.radians(125), 4)])


def relativo(ops):
    """Contornos da fonte -> caminho SVG relativo, com uma casa decimal."""
    d, x, y = '', 0, 0

    def junta(v):
        return ' '.join(n(k) for k in v).replace(' -', '-')
    for op, a in ops:
        if op == 'moveTo':
            x, y = round(a[0][0], 1), round(a[0][1], 1)
            d += 'M' + junta((x, y))
        elif op == 'closePath':
            d += 'z'
        else:
            for seg in (decomposeQuadraticSegment(a) if op == 'qCurveTo' else [a]):
                r = [round(v - (x, y)[i % 2], 1) for i, v in enumerate(k for p in seg for k in p)]
                d += {'lineTo': 'l', 'qCurveTo': 'q', 'curveTo': 'c'}[op] + junta(r)
                x, y = round(x + r[-2], 1), round(y + r[-1], 1)
    return d


def letras():
    f = instantiateVariableFont(TTFont(os.path.join(RAIZ, 'fonts', 'cormorant-garamond-latin.woff2')), {'wght': 600})
    gs, cmap = f.getGlyphSet(), f.getBestCmap()
    out = {}
    for ch in LETRAS:
        g = gs[cmap[ord(ch)]]
        bp = BoundsPen(gs)
        g.draw(bp)
        x0, y0, x1, y1 = bp.bounds
        base = gs[cmap[ord({'À': 'A', 'Á': 'A', 'Â': 'A', 'Ã': 'A', 'Ç': 'C', 'É': 'E', 'Ê': 'E', 'Í': 'I', 'Ó': 'O', 'Ô': 'O', 'Õ': 'O', 'Ú': 'U', 'Q': 'O', 'J': 'I'}.get(ch, ch))]]
        bb = BoundsPen(gs)
        base.draw(bb)
        alt, larg = bb.bounds[3] - bb.bounds[1], x1 - x0
        esc = min(68 / alt, 76 / larg)
        acima = (y1 - bb.bounds[3]) * esc     # acento
        abaixo = (bb.bounds[1] - y0) * esc    # cauda do Q, cedilha, J
        cy = 50 + (acima - abaixo) * .42
        t = Transform(esc, 0, 0, -esc, 50 - esc * (x0 + x1) / 2, cy + esc * (bb.bounds[1] + bb.bounds[3]) / 2)
        rp = DecomposingRecordingPen(gs)
        g.draw(TransformPen(rp, t))
        out[ch] = relativo(rp.value)
    return out


if __name__ == '__main__':
    c, ls = campo(), letras()
    arq = os.path.join(RAIZ, 'iniciais.js')
    s = open(arq, encoding='utf-8').read()
    novo = "/* gerado: tools/iniciais/gerar.py */\n  const CAMPO = '%s';\n  const FLORAO = '%s';\n  const CAUDA = '%s';\n  const LETRA = {\n%s\n  };\n  /* fim gerado */" % (
        c, florao(), cauda(), ',\n'.join("    %s: '%s'" % (k, v) for k, v in ls.items()))
    s, q = re.subn(r"/\* gerado: .*?/\* fim gerado \*/", lambda m: novo, s, flags=re.S)
    assert q == 1
    open(arq, 'w', encoding='utf-8').write(s)
    print('campo %d, letras %d bytes' % (len(c), sum(map(len, ls.values()))))
