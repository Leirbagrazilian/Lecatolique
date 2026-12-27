#!/usr/bin/env python3
"""Monta data/caminhos.json a partir de tools/caminhos/fonte/*.txt.
- Confere que cada chave existe nos dados do Missal (data/missal/la-tempora.json, ou la-sancti.json para v24).
- Copia do Missal as referências da Epístola e do Evangelho da féria (campo c|), para que o app mostre de onde parte cada texto.
- Confere o tamanho das meditações (40 a 80 palavras).
Uso: python3 -I tools/caminhos/montar_caminhos.py"""
import json, os, re, sys
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def ler(p): return json.load(open(os.path.join(RAIZ, p), encoding='utf-8'))
LA_T, LA_S = ler('data/missal/la-tempora.json'), ler('data/missal/la-sancti.json')
ABREV = {'Matt': 'Mt', 'Marc': 'Mc', 'Luc': 'Lc', 'Joann': 'Jo', 'Joh': 'Jo', 'Rom': 'Rm', '1 Cor': '1 Cor', '2 Cor': '2 Cor', 'Philipp': 'Fl',
  '1 Thess': '1 Ts', '2 Thess': '2 Ts', 'Gal': 'Gl', 'Ephes': 'Ef', 'Hebr': 'Hb', 'Is': 'Is', 'Isa': 'Is', 'Ezech': 'Ez', 'Joël': 'Jl', 'Jer': 'Jr',
  'Dan': 'Dn', 'Gen': 'Gn', 'Exod': 'Ex', 'Num': 'Nm', 'Lev': 'Lv', '3 Reg': '3 Reis', '4 Reg': '4 Reis', 'Esth': 'Est', 'Jonæ': 'Jn', 'Osee': 'Os', 'Phil': 'Fl'}
def ref(c):
    c = c.strip().rstrip('.')
    m = re.match(r'^(\d? ?[A-Za-zëæ]+)\s+(.*)$', c)
    if not m: return c
    livro, resto = m.groups()
    if livro not in ABREV: sys.exit('livro sem abreviatura: ' + livro + ' em ' + c)
    return ABREV[livro] + ' ' + resto.replace(':', ',')
def citacao(m, parte):
    for l in m.get('p', {}).get(parte, []):
        if l.startswith('c|'): return ref(l[2:])
    return ''
# Sexta-feira da Paixão e Sábado Santo: as leituras ficam em 'Prelude', sem c| de Epístola/Evangelho; referências conferidas nas citações do Prelude.
ESPECIAIS = {'Quad6-5': ('Os 6,1-6; Ex 12,1-11', 'Jo 18,1-40; 19,1-42'), 'Quad6-6': ('Cl 3,1-4', 'Mt 28,1-7')}
def resolver(k):
    m = LA_T[k]
    while m.get('ref'): m = LA_T[m['ref']]
    return m
def ler_fonte(nome):
    dias, atual = {}, None
    for linha in open(os.path.join(RAIZ, 'tools/caminhos/fonte', nome), encoding='utf-8'):
        linha = linha.rstrip('\n')
        if not linha.strip() or linha.startswith('#'): continue
        if linha.startswith('=== '): atual = linha[4:].strip(); assert atual not in dias, 'repetida: ' + atual; dias[atual] = {}
        elif re.match(r'^[TMP]: ', linha): dias[atual][linha[0]] = linha[3:].strip()
        else: sys.exit('linha estranha: ' + linha)
    return dias
CAMINHOS = [
  ('quaresma', 'quaresma.txt', 'Da Septuagésima à Páscoa', 'Septuagésima e Quaresma',
   'Um passo por dia, da Septuagésima ao Sábado Santo: o Evangelho ou a Epístola da féria, uma meditação curta e uma prática moderada.'),
  ('advento', 'advento.txt', 'Do 1º Domingo do Advento ao Natal', 'Advento',
   'Um passo por dia, do primeiro Domingo do Advento à Vigília do Natal.'),
]
saida = {'formato': 1, 'caminhos': {}}
erros = 0
for cid, arq, nome, curto, intro in CAMINHOS:
    dias = ler_fonte(arq); out = {}
    for k, d in dias.items():
        if set(d) != {'T', 'M', 'P'}: print('faltam campos em', k, set(d)); erros += 1; continue
        n = len(d['M'].split())
        if not 40 <= n <= 80: print('meditação fora de 40-80 palavras:', k, n); erros += 1
        if k == 'v24':
            m = LA_S['12-24']; ep, ev = citacao(m, 'Lectio'), citacao(m, 'Evangelium')
        else:
            if k not in LA_T: print('chave inexistente no Missal:', k); erros += 1; continue
            m = resolver(k); ep, ev = citacao(m, 'Lectio'), citacao(m, 'Evangelium')
            if k in ESPECIAIS: ep, ev = ESPECIAIS[k]
        out[k] = {'t': d['T'], 'm': d['M'], 'p': d['P'], 'ep': ep, 'ev': ev}
    saida['caminhos'][cid] = {'nome': nome, 'curto': curto, 'intro': intro, 'dias': out}
    print(cid, len(out), 'passos')
if erros: sys.exit('%d erro(s)' % erros)
json.dump(saida, open(os.path.join(RAIZ, 'data', 'caminhos.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('ok', os.path.getsize(os.path.join(RAIZ, 'data', 'caminhos.json')), 'bytes')
