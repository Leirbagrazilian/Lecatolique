"""O nome do santo no lugar do "N." das orações do Comum (gerar_missal.py, compilar_traducao.py e gerar_comemoracoes.py).

Latim: o Divinum Officium guarda o nome já declinado na seção [Name] de cada santo (uma forma para a Coleta e, quando muda
o caso, "Secreta=" e "Postcommunio="). Algumas formas de lá estão no caso errado ou faltam: EXCECOES diz qual usar e em que
arquivo do próprio DO ela está escrita (o gerador confere). Sem fonte no caso certo (forma None), fica o "N.".
Cada Missa leva em "nm" o que se trocou, {parte: [modelo, nome]}: o compilador da tradução desfaz a troca com ele, porque a
memória de tradução trabalha com o texto do Comum.
Português: data/missal/traducao/nomes.tsv, "chave<TAB>São|Santo|Santa|Santos|Santas<TAB>nome".
"""
import os
import re

MODELO = re.compile(r'\bN\.(?: et N\.)?')
PARTES_NOME = ('Oratio', 'Secreta', 'Postcommunio')
H = 'horas/Latin/'

# (santo, parte): (forma no caso pedido pela oração, arquivo do DO onde está escrita)
EXCECOES = {
    ('01-17', 'Secreta'): ('Antónius', H + 'Martyrologium/01-10'),          # [Name] só tem o genitivo Antónii
    ('01-17', 'Postcommunio'): ('Antónius', H + 'Martyrologium/01-10'),
    ('01-24', 'Oratio'): ('Timóthei', H + 'Sancti/01-24'),                  # na Missa, sem acento: Timothei, Timotheo
    ('01-24', 'Secreta'): ('Timóthei', H + 'Sancti/01-24'),
    ('01-24', 'Postcommunio'): ('Timótheo', H + 'Sancti/08-22cc'),
    ('01-26', 'Secreta'): ('Polycárpi', H + 'Sancti/01-26'),                # [Name] dá o ablativo, a oração pede o genitivo
    ('02-03', 'Secreta'): ('Blásii', H + 'Sancti/02-03'),                   # idem
    ('03-21', 'Secreta'): ('Benedíctus', 'missa/Latin/Sancti/03-21'),       # "Secrata=" (sic) na Missa
    ('05-07', 'Secreta'): ('Stanislái', H + 'Martyrologium/05-08'),         # [Name] dá o ablativo
    ('06-25', 'Secreta'): ('Guliélmus', H + 'Sancti/06-25'),                # "Guliélmius" (sic) na Missa
    ('06-25', 'Postcommunio'): ('Guliélmus', H + 'Sancti/06-25'),
    ('07-24r', 'Oratio'): ('Christínæ', H + 'Sancti/07-24r'),               # a oração do Comum mudou para o genitivo
    ('07-27', 'Oratio'): ('Pantaleónis', H + 'Martyrologium/07-27'),
    ('10-21', 'Secreta'): (None, 'nominativo de Hilariónis só sem acento no DO'),
    ('10-21', 'Postcommunio'): (None, 'nominativo de Hilariónis só sem acento no DO'),
    ('10-23r', 'Postcommunio'): (None, 'o DO não traz o ablativo de Antónius María'),
    ('12-05', 'Oratio'): ('Sabbæ', H + 'Sancti/12-05'),
    ('12-16', 'Secreta'): ('Eusébii', H + 'Sancti/12-16'),                  # o ablativo, como em 26/1
    ('12-16', 'Postcommunio'): ('Eusébio', H + 'Sancti/06-14'),             # outro Eusébio, o mesmo nome
    ('12-29r', 'Secreta'): ('Thomæ', H + 'Martyrologium/12-29'),
    ('01-11', 'Oratio'): (None, 'o dia 11/1 não tem nome no DO; o app usa a Missa da féria'),
    ('08-18r', 'Secreta'): (None, 'erro do DO: a Secreta é a de uma virgem mártir, e o santo é Agapito'),
    ('01-23o', 'Oratio'): ('Emerentiánæ', H + 'Sancti/01-23o'),
    ('02-06o', 'Oratio'): ('Dorótheæ', H + 'Sancti/02-06o'),
    ('07-20o', 'Oratio'): ('Margarítæ', H + 'Sancti/07-20o'),
    ('08-06cc', 'Oratio'): ('Xysti, Felicíssimi et Agapíti', H + 'Sancti/08-06cc'),   # na Missa falta a vírgula
    ('08-09cc', 'Oratio'): ('Románi', H + 'Martyrologium/08-09'),
    ('10-07t', 'Oratio'): ('Marcum', H + 'Sancti/10-07t'),                  # sem [Name] na Missa
}


def _forma(d, chave, parte, secs):
    if (chave, parte) in EXCECOES:
        forma, onde = EXCECOES[(chave, parte)]
        if forma is None:
            return None
        with open(os.path.join(d.www, onde + '.txt'), encoding='utf-8') as f:
            if not re.search(r'(?<!\w)' + re.escape(forma) + r'(?!\w)', f.read()):
                raise SystemExit('Nome "%s" (%s %s) não encontrado em %s' % (forma, chave, parte, onde))
        return forma
    linhas = [ln.strip() for ln in secs.get('Name', '').split('\n') if ln.strip()]
    da_parte = [ln.split('=', 1)[1].strip() for ln in linhas if ln.startswith(parte + '=')]
    geral = [ln for ln in linhas if '=' not in ln]
    if not da_parte and not geral:
        raise SystemExit('Sem nome no Divinum Officium: %s %s' % (chave, parte))
    return (da_parte or geral)[0]


def por_nome(d, chave, secs, partes):
    """Troca o "N." nas partes (no lugar) e devolve {parte: [modelo, nome]}."""
    nm = {}
    for parte in PARTES_NOME:
        for i, ln in enumerate(partes.get(parte, [])):
            m = MODELO.search(ln)
            if ln[0] != 't' or not m:
                continue
            forma = _forma(d, chave, parte, secs)
            if forma is None:
                continue
            nova = ln[:m.start()] + forma + ln[m.end():]
            nm[parte] = [m.group(), forma]
            if sem_nome(nova, nm[parte]) != ln:
                raise SystemExit('Troca de nome não reversível: %s %s' % (chave, parte))
            partes[parte][i] = nova
    return nm


def sem_nome(ln, troca):
    """Desfaz a troca: devolve a linha do Comum, com "N."."""
    return ln.replace(troca[1], troca[0], 1) if troca else ln


def ler_nomes(pasta):
    out = {}
    with open(os.path.join(pasta, 'traducao', 'nomes.tsv'), encoding='utf-8') as f:
        for n, ln in enumerate(f, 1):
            ln = ln.rstrip('\n')
            if not ln or ln.startswith('#'):
                continue
            c = ln.split('\t')
            if len(c) != 3 or c[1] not in ('São', 'Santo', 'Santa', 'Santos', 'Santas') or c[0] in out:
                raise SystemExit('nomes.tsv:%d: esperado chave, tratamento e nome' % n)
            out[c[0]] = (c[1], c[2])
    return out


# O texto antes do "N." tem de concordar com o tratamento; "de São N." toma o tratamento da lista.
ANTES = {'São': r'(São|bem-aventurado(?: Abade)?|santo Abade) $', 'Santa': r'bem-aventurada $',
         'Santos': r'(vossos santos Mártires|Mártires e também Pontífices|dos bem-aventurados) $',
         'Santas': r'vossas santas (Virgens e )?Mártires $'}
ANTES['Santo'] = ANTES['São']


def nome_pt(texto, chave, nomes):
    """A linha portuguesa com o nome; erro se o gênero ou o número não concordar."""
    trato, nome = nomes[chave]
    m = re.search(r'\bN\.(?: e N\.)?', texto)
    if not m:
        raise SystemExit('nomes: "N." não está na tradução de %s: %s' % (chave, texto))
    antes = texto[:m.start()]
    if not re.search(ANTES[trato], antes) or (' e N.' in m.group()) != (trato in ('Santos', 'Santas')):
        raise SystemExit('nomes: %s (%s) não concorda com "…%s"' % (chave, trato, antes[-40:]))
    if antes.endswith('São '):
        antes = antes[:-4] + trato + ' '
    return antes + nome + texto[m.end():]
