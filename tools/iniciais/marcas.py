#!/usr/bin/env python3
"""Recorta da EB Garamond completa (OFL) só as marcas ℣ ℟ ❦ ❧, que o recorte hospedado não tem.

Uso: python3 -I tools/iniciais/marcas.py <EBGaramond[wght].ttf>   ->  fonts/eb-garamond-marcas.woff2
Fonte: https://github.com/google/fonts/tree/main/ofl/ebgaramond (Copyright 2017 The EB Garamond Project Authors, sem nome reservado).

Na fonte, ℣ e ℟ têm a altura do versalete; aqui crescem até perto da maiúscula, como nos missais, para acompanhar o texto.
"""
import os
import sys

from fontTools import subset
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

SAIDA = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', 'fonts', 'eb-garamond-marcas.woff2'))
ESCALA = 1.28   # a letra da marca passa de 453 para 580 unidades (a maiúscula tem 650); mais que isso engorda o traço

f = instantiateVariableFont(TTFont(sys.argv[1]), {'wght': 400})
o = subset.Options()
o.flavor, o.layout_features, o.hinting = 'woff2', [], False
s = subset.Subsetter(o)
s.populate(unicodes=[0x2123, 0x211F, 0x2766, 0x2767])
s.subset(f)
gs, cmap = f.getGlyphSet(), f.getBestCmap()
for cod in (0x2123, 0x211F):
    nome = cmap[cod]
    e = ESCALA
    rec, novo = DecomposingRecordingPen(gs), TTGlyphPen(None)
    gs[nome].draw(rec)
    rec.replay(TransformPen(novo, (e, 0, 0, e, 0, 0)))
    g = novo.glyph()
    g.recalcBounds(f['glyf'])
    f['glyf'][nome] = g
    f['hmtx'][nome] = (round(f['hmtx'][nome][0] * e), g.xMin)
f.flavor = 'woff2'
f.save(SAIDA)
print(os.path.getsize(SAIDA), 'bytes')
