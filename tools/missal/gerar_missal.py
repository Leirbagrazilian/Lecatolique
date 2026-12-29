"""Gera os Próprios em latim do Missal de 1962 para o app, a partir dos dados do Divinum Officium.

Uso (com o repositório divinum-officium já baixado em <raiz_do>):
    python3 -I tools/missal/gerar_missal.py <raiz_do>

Saída:
    data/missal/la-tempora.json   Próprio do Tempo (domingos, férias, oitavas, Têmporas)
    data/missal/la-sancti.json    Próprio dos Santos (calendário de 1962) e Missas múltiplas
    data/missal/kalendarium.json  MM-DD -> arquivo do santo e nome latino

Formato de cada Missa:
    t   título latino            c   classe (1-4)
    g   Gloria (bool)            cr  Credo (bool)
    pf  prefácio próprio (nome da seção em Ordo/Prefationes) ou null
    pfs texto que substitui *...* no prefácio (ex.: Conceptióne immaculáta)
    cm  Comum de onde vieram as partes que faltavam (ex.: C11)
    bmv festa de Nossa Senhora (bool)
    ord ordem das partes
    p   partes: nome -> lista de linhas "x|texto", onde x é:
          h título da leitura · c citação bíblica · r rubrica · t texto
          V versículo · R resposta · k conclusão (chave de Ordo/Prayers) · s separador
    pP  partes que mudam no Tempo Pascal (só no Próprio dos Santos)
    nm  partes em que o "N." do Comum deu lugar ao nome do santo: parte -> [modelo, nome] (ver nomes.py)
"""
import html
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from divinum import Contexto, Divinum  # noqa: E402
from nomes import por_nome  # noqa: E402

RAIZ_APP = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SAIDA = os.path.join(RAIZ_APP, 'data', 'missal')

ORDEM = ['Prelude', 'Introitus', 'Oratio',
         'LectioL1', 'GradualeL1', 'OratioL1', 'LectioL2', 'GradualeL2', 'OratioL2',
         'LectioL3', 'GradualeL3', 'OratioL3', 'LectioL4', 'GradualeL4', 'OratioL4',
         'LectioL5', 'GradualeL5', 'OratioL5',
         'Lectio', 'Graduale', 'GradualeP', 'GradualeF', 'Tractus', 'Sequentia', 'Evangelium', 'Maundi',
         'Offertorium', 'Secreta', 'Communio', 'Postcommunio', 'Super populum', 'Post Missam']
PARTES = set(ORDEM)

# Os 15 prefácios do Missal de 1962. Não entram os acrescentados depois (Advento, Santos, Dedicação etc.).
PREFACIOS_1962 = ['Nat', 'Epi', 'Quad', 'Quad5', 'Pasch', 'Asc', 'Cord', 'Regis', 'Spiritu', 'Trinitate',
                  'Maria', 'Joseph', 'Apostolis', 'Communis', 'Defunctorum']

# Prefácios posteriores (ou "pro aliquibus locis") que o Divinum Officium usa nas rubricas de 1960,
# trocados pelo que manda o Missal típico de 1962. None = regra do tempo (domingo: Trindade; féria: Comum).
PREFACIO_TROCA = {'Sacramento': 'Communis', 'Baptista': 'Communis', 'Dedicatio': 'Communis',
                  'Sanctis': 'Communis', 'Adv': None, 'Chrismatis': None}

TEMPORA_RE = re.compile(r'^(Adv[1-4]-[0-6]|Epi[1-6]-[0-6]|Quadp[1-3]-[0-6]|Quad[1-6]-[0-6]|Pasc[0-7]-[0-6]'
                        r'|Pent[0-2][0-9]-[0-6]|PentEpi[3-6]-[0-6]|Nat1-0|Nat2-0|Nat0[2-5]|Nat29|Nat3[01]|093-[356]|10-DUP)$')

CITACAO = re.compile(r'^(?:[1-4]\s*)?[A-ZÆ][A-Za-zæëé]*\.?\s*:?\s*\d[\d\s:,.;\-–&a-zA-Zæë]*$')


def tempus_de(chave):
    """Porte simplificado de get_tempus_id para a chave do Tempo."""
    n = chave.split('/')[-1]
    if n.startswith('Adv'):
        return 'Adventus'
    if n.startswith('Nat'):
        return 'Nativitatis'
    if n.startswith('Epi'):
        return 'post Epiphaniam'
    if n.startswith('Quadp'):
        return 'Septuagesimæ'
    m = re.match(r'Quad(\d)', n)
    if m:
        return 'Quadragesimæ' if int(m.group(1)) < 5 else 'Passionis'
    if n.startswith('Pasc0'):
        return 'Octava Paschæ'
    m = re.match(r'Pasc(\d)-(\d)', n)
    if m:
        w, d = int(m.group(1)), int(m.group(2))
        if w < 5 or (w == 5 and d < 4):
            return 'post Octavam Paschæ'
        if w < 7:
            return 'Octava Ascensionis'
        return 'Octava Pentecostes'
    if n.startswith('PentEpi'):
        return 'post Pentecosten in hieme'
    return 'post Pentecosten'


def classe_de(rank):
    try:
        num = float(rank.split(';;')[2])
    except (IndexError, ValueError):
        return 4
    return 1 if num >= 6 else 2 if num >= 5 else 3 if num >= 2 else 4


# Erros de digitação e pontuação do Divinum Officium, corrigidos em todo o latim com a grafia do próprio DO em outro lugar
# (provas em docs/guia/missal.md, 3.5); avisos e variantes impressas que não se rezam ("(commemoratióne)") saem do texto.
CORRECOES_TEXTO = [
    # São Carlos, 4/11: aqui e não na tabela, porque o nome é achado antes dela
    ('Carólo', 'Cárolo'),
    # São Gabriel, 24/3, cai sempre na Quaresma: é sempre comemoração
    ('festum (commemoratiónem) ejus', 'commemoratiónem ejus'),
    ('suávis estDóminus', 'suávis est Dóminus'),
    ('in cœlis ei in terra', 'in cœlis et in terra'),
    ('in foramínibus petra,', 'in foramínibus petræ,'),
    ('ex hoc nunc, ei usque', 'ex hoc nunc, et usque'),
    ('per heec mystéria', 'per hæc mystéria'),
    ('dispósuii mihi', 'dispósuit mihi'),
    ('glória Dómini cólligete.', 'glória Dómini cólliget te.'),
    ('nostra devotiónis offérimus', 'nostræ devotiónis offérimus'),
    ('ipsi misericórdiam consequántur', 'ipsi misericórdiam consequéntur'),
    ('quǽsumus. Dómine', 'quǽsumus, Dómine'),
    ('hóstias tibi. Dómine', 'hóstias tibi, Dómine'),
    ('Díligam te. Dómine', 'Díligam te, Dómine'),
    ('Sana me. Dómine', 'Sana me, Dómine'),
    ('clamávi ad te. Dómine', 'clamávi ad te, Dómine'),
    ('ab infántia sacras; lítteras', 'ab infántia sacras lítteras'),
    ('notum vobisfacio', 'notum vobis fácio'),
    ('Joannes 21:15-10', 'Joannes 21:15-19'),
    ('magnum deI córem ímpones', 'magnum decórem impónes'),
    ('et dat dimídiam partem uni', 'et date dimídiam partem uni'),
    ('per beátos Confessóris tuos', 'per beátos Confessóres tuos'),
    ('festivitáte (commemoratióne) gloriámur', 'festivitáte gloriámur'),
    ('festivitáte commemoratione Sanctórum', 'festivitáte Sanctórum'),
    ('festivitáte (memória) perégimus', 'festivitáte perégimus'),
    (' Non dicitur Glória in excélsis.', ''),
    ('Ne quæro dicant Ægýptii', 'Ne quæso dicant Ægýptii'),
    ('regnum Dei non consequántur', 'regnum Dei non consequéntur'),
    ('((', '('),
    ('))', ')'),
]


def converter(texto):
    """Seção bruta -> lista de linhas 'x|texto'."""
    out = []
    for antes, depois in CORRECOES_TEXTO:
        texto = texto.replace(antes, depois)
    texto = re.sub(r'^1\. Tim 4:8-16\.$', '1 Tim 4:8-16', re.sub(r'^!1\. Tim 4:8-16\.$', '!1 Tim 4:8-16', texto, flags=re.M), flags=re.M)
    texto = html.unescape(re.sub(r'~\s*\n\s*', ' ', texto))  # "~": continua na próxima; &#509; -> ǽ
    for ln in texto.split('\n'):
        # Vidi aquam: o DO deixa um "_" (separador de parágrafo) no fim da própria antífona, depois de uma tabulação
        ln = re.sub(r'\s*\t_$', '', ln.rstrip())
        if not ln.strip():
            continue
        s = ln.strip()
        if s == '_' or re.fullmatch(r'_\s*`', s):
            out.append('s|')
            continue
        if s.startswith('#'):
            continue  # título interno do arquivo
        if s.startswith('$'):
            out.append('k|' + s[1:].strip().rstrip('.'))
            continue
        if s.startswith('&'):
            nome = s[1:].strip()
            if nome.lower().startswith('gloria'):
                out.append('k|Gloria')
            else:
                out.append('k|' + nome)
            continue
        if s.startswith('!!!'):
            out.append('t|' + s[3:].strip())  # palavras da Consagração (em versais no Missal)
            continue
        if s.startswith('!'):
            corpo = s.lstrip('!').strip()
            if not corpo:
                continue
            out.append(('c|' if CITACAO.match(corpo) else 'r|') + corpo)
            continue
        # Marcas internas do Divinum Officium: pausas ("wait10"), N.p / N.b (nome do Papa / Bispo)
        s = re.sub(r'\s*\bwait\d+\b', '', s)
        s = re.sub(r'\bN\.[pb]\b', 'N.', s).strip()
        if not s:
            continue
        if s.startswith('{') and s.endswith('}'):
            continue  # devoção opcional acrescentada pelo DO (ex.: Anima Christi), não está no Missal
        if re.fullmatch(r'\([^()]*\)', s):
            out.append('r|' + s[1:-1].strip())
            continue
        tipo = 't'
        m = re.match(r'^(v|V|R|r|S|M|D|O)\.\s*(.*)$', s)
        if m:
            tipo = {'V': 'V', 'R': 'R'}.get(m.group(1), 't')
            s = m.group(2)
        s = s.replace('++', '✠').replace(' + ', ' ✠ ')
        out.append(tipo + '|' + s)
    # título da leitura: primeira linha de texto antes da citação
    return out


# Glória nas férias do Tempo (rubricas de 1960): diz-se quando o Ofício do dia tem Te Deum (Missal, n. 431a), e o
# Te Deum se diz no Ofício ferial do Tempo do Natal, que vai até 13/1 (Rubricas gerais, n. 72), e do Tempo Pascal
# (Breviário, n. 237e). O Divinum Officium deixa sem Glória as férias de 7 a 12/1 (Epi1-1..6) e a segunda e a terça
# das Rogações (Pasc5-1r e Pasc5-2 dizem "no Gloria", mas o Ofício delas, horas/.../Pasc5-1r e Pasc5-2, tem
# "Feria Te Deum"). A Missa das Rogações, votiva de 2ª classe e roxa, é outra coisa (Missal, n. 346 e 432b).
GLORIA_1960 = re.compile(r'^(Epi1-[1-6]|Pasc5-1r|Pasc5-2)$')

# Férias de 2ª classe (Rubricas gerais, n. 24): Têmporas do Advento, da Quaresma e de Setembro, e as férias do
# Advento de 17 a 23/12. O Divinum Officium lhes dá o posto 2,1 ou 4,9, que classe_de() leria como 3ª classe.
# As férias da 4ª semana do Advento caem sempre entre 19 e 23/12; as da 3ª semana (fora as Têmporas) dependem
# da data, e o app as classifica pelo motor litúrgico (nomeFeria).
FERIA_2A_CLASSE = re.compile(r'^(Adv3-[356]|Quad1-[356]|093-[356]|Adv4-[1-6])$')

# Erros de digitação do Divinum Officium corrigidos com a grafia do próprio Divinum Officium para o mesmo texto.
# Quad5-0, Intróito: "ipsa me de duxérunt" (Tempora/Quad5-0.txt, linha 17); o mesmo versículo (Sl 42,3) está
# escrito "me deduxérunt" em Tempora/Quad5-2.txt (linha 36) e no Ordinário (Ordo/Ordo.txt, linha 18).
CORRECOES = {('Quad5-0', 'Introitus'): [('ipsa me de duxérunt', 'ipsa me deduxérunt')],
             # ponto a mais no meio da estrofe; o mesmo hino em horas/Latin/Tempora/Pent01-4.txt (linha 36) não o tem
             ('Quad6-4', 'Post Missam'): [('Sui moras incolátus.', 'Sui moras incolátus')],
             # São Agapito: o DO remete à Secreta de uma virgem mártir. Texto de Sancti/12-27.txt; o começo confere com as folhas da Missa de 18/8 (extraordinaryform.org)
             ('08-18r', 'Secreta'): [('in beátæ N. Vírginis et Mártyris tuæ sollemnitáte deférimus:', 'in ejus tibi sollemnitáte deférimus,')],
             # quebra de verso do DO; divisão conferida na Via crucis de San Polo (archive.org, viacrucisnovella00leon), estação VIII
             # o DO escreve "fácies vestræ non" em Tempora/Quad4-3 e Pent07-0, e "cujus précibus" em horas/Latin/Sancti/09-08
             ('05-26', 'Graduale'): [('fácies vestra? non', 'fácies vestræ non')],
             ('05-31', 'Offertorium'): [('præscibus', 'précibus')],
             # Santa Marta: o arquivo do DO vem sem acentos; acentos e pontuação da Vulgata do próprio DO (horas/Help/vulgate.txt, Lc 10, 38-42)
             ('07-29', 'Evangelium'): [('In illo témpore: Intravit Jesus in quoddam castellum: et mulier quaedam, Martha nomine, excepit illum in domum suam et huic erat soror nomine Maria quae etiam sedens secus pedes Domini audiebat verbum illius. ¶ Martha autem satagebat circa frequens ministerium quae stetit, et ait: Domine non est tibi curae quod soror mea reliquit me solam ministrare dic ergo illi ut me adiuvet et respondens dixit illi Dominus: “Martha, Martha, sollicita es, et turbaris erga plurima: porro unum est necessarium. Maria optimam partem elegit, quae non auferetur ab ea.”',
              'In illo témpore: Intrávit Jesus in quoddam castéllum: et múlier quædam, Martha nómine, excépit illum in domum suam, et huic erat soror nómine María, quæ étiam sedens secus pedes Dómini, audiébat verbum illíus. ¶ Martha autem satagébat circa frequens ministérium: quæ stetit, et ait: Dómine, non est tibi curæ quod soror mea relíquit me solam ministráre? dic ergo illi ut me ádjuvet. Et respóndens dixit illi Dóminus: Martha, Martha, sollícita es, et turbáris erga plúrima, porro unum est necessárium. María óptimam partem elégit, quæ non auferétur ab ea.')],
             ('02-24', 'Oratio'): [('Déus', 'Deus'), ('sémper', 'semper')],
             ('09-15', 'Sequentia'): [('Vidit suum dulcem', 'Vidit suum dulcem Natum'), ('Natum Moriéndo', 'Moriéndo')]}


# Conversão de São Paulo: o DO remete ao Evangelho de um Comum de confessor (Lc 12, 32-34). O Evangelho do dia é Mt 19, 27-29:
# é o que o próprio DO lê nas Matinas (horas/Latin/Sancti/01-25.txt) e o que trazem os próprios publicados (newliturgicalmovement.org,
# "Liturgical notes on the Conversion of St Paul"; churchmusicassociation.org). O texto vem de outra Missa que já o tem.
EVANGELHO_DE = {'01-25r': '02-07'}

# Prefácio dos Apóstolos nas festas de Apóstolos (Rubricas do Missal, n. 497): o DO não o declara em 11/5 e cairia no da Ascensão
PREFACIO_APOSTOLOS = {'05-11r'}

# Santa Maria no sábado (Rubricas gerais de 1960, n. 78): uma Missa por tempo do ano; o Advento só tem férias de 3ª classe ou mais.
SABADO_MARIA = ('Commune/C10', 'Commune/C10b', 'Commune/C10c', 'Commune/C10Pasc')


def corrigir(base, missa):
    for (chave, parte), trocas in CORRECOES.items():
        if chave != base:
            continue
        linhas = missa['p'].get(parte, [])
        for antes, depois in trocas:
            achou = [i for i, ln in enumerate(linhas) if antes in ln]
            if not achou:
                raise SystemExit('Correção não encontrada em %s/%s: %s' % (base, parte, antes))
            for i in achou:
                linhas[i] = linhas[i].replace(antes, depois)


def regra(secs, com_rule='', nome='', domingo=False):
    """Glória, Credo e Prefácio. Porte de gloriflag() e Credo() de propers.pl (Divinum Officium)."""
    r = secs.get('Rule', '')
    rank = secs.get('Rank', '')
    try:
        num = float(rank.split(';;')[2])
    except (IndexError, ValueError):
        num = 0
    sancti = nome.startswith('Sancti/')
    dia = nome.split('/')[-1]
    defunct = bool(re.search(r'C9\b|Defunct', r + com_rule, re.I))
    # A regra do Comum só vale quando o [Rank] diz "ex ..." (horascommon.pl, "$winner{Rank} =~ /;;ex\s/"); com
    # "vide ..." o Comum empresta só os textos. Ex.: 2 a 5/1 ("vide Sancti/01-01") não herdam o Credo da Oitava
    # do Natal, nem as férias depois da Ascensão ("vide Tempora/Pasc5-4") o da Ascensão (Missal, n. 475-476).
    if not re.search(r';;ex\s', rank):
        com_rule = ''
    # Glória (True = diz-se)
    if re.search(r'no Gloria', r, re.I) or (re.search(r'no Gloria', com_rule, re.I) and not re.search(r'Gloria', r, re.I)):
        g = False
    elif re.search(r'Gloria', r) or re.search(r'Gloria', com_rule, re.I):
        g = True
    elif defunct:
        g = False
    elif sancti:
        g = True
    elif re.match(r'(Adv|Quad)', dia):
        g = False
    elif dia.startswith('Pasc'):
        g = True
    else:
        g = domingo
    if not sancti and GLORIA_1960.match(dia):
        g = True
    # Credo
    cr = domingo or (num >= 5 and sancti and not re.search(r'Vigil', rank, re.I)) \
        or (re.search(r'Octav', rank, re.I) and not re.search(r'post Octavam|Simplex', rank, re.I))
    if re.search(r'no Credo', r, re.I) or (re.search(r'no Credo', com_rule, re.I) and not re.search(r'Credo', r, re.I)):
        cr = False
    elif re.search(r'Credo', r, re.I) or re.search(r'Credo', com_rule, re.I):
        cr = True
    if re.search(r'CredoDA', r, re.I):
        cr = False
    pf = pfs = None
    m = re.search(r'Prefatio1960=([A-Za-z0-9]+)', r) or re.search(r'Prefatio=([A-Za-z0-9]+)(?:=([^;\n]*);?)?', r)
    if m:
        pf = m.group(1)
        if m.lastindex and m.lastindex >= 2 and m.group(2):
            pfs = m.group(2).strip()
        if pf in PREFACIO_TROCA:
            pf, pfs = PREFACIO_TROCA[pf], None
    return bool(g), bool(cr), pf, pfs, r


def commune_de(secs):
    r = secs.get('Rule', '') + '\n' + secs.get('Rank', '')
    m = re.search(r'(?:ex|vide)\s+((?:Commune/)?C\d+[a-z]*|Sancti/[\w-]+|Tempora/[\w-]+|Epi1-0a)', r)
    if not m:
        return None
    c = m.group(1)
    if re.match(r'^Epi1-0a', c):       # férias depois da Sagrada Família: Missa "In excélso throno" ("vide Epi1-0a", sem a pasta)
        c = 'Tempora/' + c
    if re.match(r'^C\d', c):
        c = 'Commune/' + c
    return c


def rito_quinta_santa(linhas):
    """Lava-pés e trasladação: tira o número dos versículos do salmo ("(21:2) "), passa "Antiphona n" a rubrica e
    deixa um só filete onde o Divinum Officium põe dois seguidos."""
    out = []
    for ln in linhas:
        ln = re.sub(r'^t\|\(\d+:\d+\)\s*', 't|', re.sub(r'^c\|(?=Antiphona)', 'r|', ln))
        if ln != 's|' or (out and out[-1] != 's|'):
            out.append(ln)
    return out


def montar(d, nome, ctx, domingo_fallback=None):
    secs = d.secoes(nome, ctx)
    if secs is None:
        return None
    cm = commune_de(secs)
    com = d.secoes(cm, ctx) if cm and d.existe(cm) else {}
    domingo = bool(re.search(r'-0$', nome)) or nome.startswith('Tempora/Nat1-0') or nome.startswith('Tempora/Nat2-0')
    g, cr, pf, pfs, rr = regra(secs, (com or {}).get('Rule', ''), nome, domingo)
    dom = {}
    if domingo_fallback and d.existe(domingo_fallback) and domingo_fallback != nome:
        dom = d.secoes(domingo_fallback, ctx) or {}
    partes = {}
    for k in ORDEM:
        txt = secs.get(k)
        if not txt or not txt.strip():
            txt = (com or {}).get(k)
        if (not txt or not txt.strip()) and k in ('Introitus', 'Oratio', 'Lectio', 'Graduale', 'Evangelium',
                                                  'Offertorium', 'Secreta', 'Communio', 'Postcommunio'):
            txt = dom.get(k)
        if txt and txt.strip() and 'is missing!' not in txt:
            linhas = converter(txt)
            # primeira linha das leituras = título (Léctio..., Sequéntia..., Inítium...)
            if (k.startswith('Lectio') or k == 'Evangelium') and linhas and linhas[0].startswith('t|') \
                    and re.match(r'^(L[ée]ctio|Sequ[ée]ntia|In[íi]tium|P[áa]ssio)', linhas[0][2:]):
                linhas[0] = 'h|' + linhas[0][2:]
            partes[k] = rito_quinta_santa(linhas) if k in ('Maundi', 'Post Missam') else linhas
    # A Sequência só se diz quando a regra da Missa a pede (ex.: Páscoa, Pentecostes, Corpus Christi).
    # Exceção: o Divinum Officium herda o Lauda Sion no 2º domingo depois de Pentecostes (Comum = Corpus
    # Christi), sobra da oitava de Corpus Christi, abolida em 1955. No Missal de 1962 não se diz.
    if 'Sequentia' in partes and not re.search(r'Sequentia', rr + '\n' + (com or {}).get('Rule', '')):
        partes.pop('Sequentia')
    if 'Sequentia' in partes and 'Sequentia' not in secs and cm == 'Tempora/Pent01-4':
        partes.pop('Sequentia')
    # As leituras extras das Têmporas só valem se a regra pede (LectioLn)
    mL = re.search(r'LectioL(\d)', rr)
    nL = int(mL.group(1)) if mL else 0
    for i in range(1, 6):
        if i > nL:
            for k in ('LectioL%d' % i, 'GradualeL%d' % i, 'OratioL%d' % i):
                partes.pop(k, None)
    rank = secs.get('Rank', '').strip().split('\n')[0]
    titulo = (secs.get('Officium') or rank.split(';;')[0]).strip().split('\n')[0]
    if not titulo and cm:
        titulo = ''
    return {
        't': titulo,
        'c': classe_de(rank),
        'g': g, 'cr': cr, 'pf': pf, 'pfs': pfs,
        'cm': (cm or '').replace('Commune/', '') or None,
        'bmv': bool(re.search(r'Beat\w*.*?Mari\w*.*?Virg', rank, re.I)),
        'ord': [k for k in ORDEM if k in partes],
        'p': partes,
    }



# Sexta-feira Santa: o Divinum Officium põe, sob as rubricas de 1960, a oração pelos judeus
# reescrita em 2008. O Missal de 1962 (o que a FSSPX usa) traz o texto de João XXIII (1959).
JUDEUS_1962 = [
    ('Orémus et pro Iudǽis. Ut Deus',
     'Orémus et pro Judǽis: ut Deus et Dóminus noster áuferat velámen de córdibus eórum; '
     'ut et ipsi agnóscant Jesum Christum, Dóminum nostrum.'),
    ('Omnípotens sempitérne Deus, qui vis ut omnes hómines salvi fiant et ad agnitiónem',
     'Omnípotens sempitérne Deus, qui Judǽos étiam a tua misericórdia non repéllis: exáudi preces '
     'nostras, quas pro illíus pópuli obcæcatióne deférimus; ut, ágnita veritátis tuæ luce, quæ '
     'Christus est, a suis ténebris eruántur. Per eúndem Dóminum nostrum Jesum Christum, Fílium tuum: '
     'qui tecum vivit et regnat in unitáte Spíritus Sancti Deus, per ómnia sǽcula sæculórum.'),
]


def oracao_judeus_1962(missa):
    trocas = 0
    for parte, linhas in missa['p'].items():
        for i, ln in enumerate(linhas):
            for inicio, texto in JUDEUS_1962:
                if ln[2:].startswith(inicio):
                    linhas[i] = ln[:2] + texto
                    trocas += 1
    if trocas != len(JUDEUS_1962):
        raise SystemExit('Sexta-feira Santa: oração pelos judeus não encontrada (%d trocas)' % trocas)

def sem_acento(palavra):
    """Expressão que casa a palavra com ou sem acento (a vizinha pode já ter sido corrigida)."""
    grupos = ['aá', 'eé', 'ií', 'oó', 'uú', 'yý', 'æǽ']
    return ''.join(next(('[%s]' % (g + g.upper()) for g in grupos if c.lower() in g), re.escape(c)) for c in palavra)


def corrigir_tabela(arquivo, missas):
    """Aplica tools/missal/correcoes.tsv. Linha que não acha o seu texto para tudo: a fonte mudou e a tabela precisa ser revista."""
    nao = []
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'correcoes.tsv'), encoding='utf-8') as f:
        for ln in f:
            if ln.startswith('#'):
                continue
            arq, chave, parte, contexto, esta, deve = ln.rstrip('\n').split('\t')[:6]
            if arq != arquivo:
                continue
            if contexto:  # palavras em volta, separadas por qualquer pontuação
                pal = contexto.split(' ')
                alvo = min((i for i, w in enumerate(pal) if w == esta), key=lambda i: abs(i - len(pal) // 2))
                rx = re.compile(r'\b(%s)%s(%s)(?!\w)' % (''.join(sem_acento(w) + r'\W+' for w in pal[:alvo]), re.escape(esta),
                                                       ''.join(r'\W+' + sem_acento(w) for w in pal[alvo + 1:])))
            else:
                rx = re.compile(r'(?<!\w)()%s()(?!\w)' % re.escape(esta))
            n = 0
            for grupo in ('p', 'pP'):
                partes = missas[chave].get(grupo) or {}
                if parte in partes:
                    novas = [rx.subn(lambda m: m.group(1) + deve + m.group(2), x) for x in partes[parte]]
                    n += sum(q for _, q in novas)
                    partes[parte] = [x for x, _ in novas]  # lista nova: a Missa do lado pode dividir a antiga
            if not n:
                nao.append(ln.strip())
    if nao:
        raise SystemExit('correcoes.tsv: sem efeito em %s:\n%s' % (arquivo, '\n'.join(nao)))


def gerar(raiz_do):
    d = Divinum(raiz_do)
    os.makedirs(SAIDA, exist_ok=True)
    pasta_tempora = os.path.join(d.missa, 'Tempora')

    # ---- Próprio do Tempo
    tempora = {}
    for f in sorted(os.listdir(pasta_tempora)):
        base = f[:-4]
        if not TEMPORA_RE.match(base):
            continue
        chave = 'Tempora/' + base
        arq = d.arquivo_versao(chave)
        if arq == 'Tempora/Quad6-4r':
            arq = 'Tempora/Quad6-4rm2'  # Quinta-feira Santa: Missa in Cena Domini (não a do Crisma)
        if arq.startswith('XXXXX') or not d.existe(arq):
            continue
        m = re.match(r'^(.*)-(\d)$', base)
        feria = str(int(m.group(2)) + 1) if m else ''
        dom = None
        # Sexta-feira e Sábado Santo: o rito inteiro está no [Prelude]; nada se herda do domingo.
        if m and m.group(2) != '0' and base not in ('Quad6-5', 'Quad6-6'):
            dom = d.arquivo_versao('Tempora/' + m.group(1) + '-0')
        # Férias depois da Trindade: a Missa é a do 1º domingo depois de Pentecostes, que cede à Trindade (propers.pl: Pent01 -> Pent01-0a)
        if m and m.group(1) == 'Pent01' and m.group(2) != '0':
            dom = 'Tempora/Pent01-0a'
        ctx = Contexto(tempus=tempus_de(chave), feria=feria)
        missa = montar(d, arq, ctx, dom)
        if base == 'Quad6-5' and missa:
            oracao_judeus_1962(missa)
        if missa:
            corrigir(base, missa)
            if re.match(r'Pasc6-[45]$', base):  # o círio pascal só se apaga na Ascensão (o DO tira a rubrica em Pasc5-5)
                missa['p']['Evangelium'] = [ln for ln in missa['p']['Evangelium'] if not ln.startswith('r|Dicto Evangelio')]
            if re.match(r'Pent01-[1-6]$', base):  # erros de digitação do DO em Pent01-0a
                missa['p']['Lectio'] = [ln.replace('Joánni Apóstoli', 'Joánnis Apóstoli').replace('1 Joannnes', '1 Joann') for ln in missa['p']['Lectio']]
            if FERIA_2A_CLASSE.match(base):
                missa['c'] = 2
        if missa and missa['p']:
            missa['arq'] = arq
            tempora[base] = missa
    # Férias da semana do 2º domingo depois de Pentecostes: o DO ainda as remete a Corpus Christi (oitava abolida); a Missa é a do domingo (n. 299)
    for n in '1234':
        tempora['Pent02-' + n].update(p=tempora['Pent02-0']['p'], ord=tempora['Pent02-0']['ord'], cm=None, pf=None)
    # Férias sem Missa própria repetem o domingo: guardar só a referência
    for base, missa in list(tempora.items()):
        m = re.match(r'^(.*)-([1-6])$', base)
        if not m:
            continue
        dom = tempora.get(m.group(1) + '-0')
        if dom and missa['p'] == dom['p']:
            tempora[base] = {k: v for k, v in missa.items() if k not in ('p', 'ord')}
            tempora[base]['ref'] = m.group(1) + '-0'

    # ---- Próprio dos Santos (calendário de 1962)
    kal = d.kalendarium()
    sancti = {}
    alvos = {v['arquivo'] for v in kal.values()}
    for extra in ('Sancti/12-25m1', 'Sancti/12-25m2', 'Sancti/12-25m3',
                  'Sancti/11-02m1', 'Sancti/11-02m2', 'Sancti/11-02m3', 'Sancti/10-DUr'):
        if d.existe(extra):
            alvos.add(extra)
    alvos.update(SABADO_MARIA)
    for arq in sorted(alvos):
        if not d.existe(arq):
            continue
        normal = montar(d, arq, Contexto(tempus='post Pentecosten'))
        if not normal or not normal['p']:
            continue
        pasc = montar(d, arq, Contexto(tempus='post Octavam Paschæ'))
        if pasc:
            dif = {k: v for k, v in pasc['p'].items() if normal['p'].get(k) != v}
            if dif:
                normal['pP'] = dif
        chave = arq.split('/', 1)[1]
        corrigir(chave, normal)
        if any(re.search(r'\bN\.', ln) for ls in (normal.get('pP') or {}).values() for ln in ls):
            raise SystemExit('"N." numa parte do Tempo Pascal: ' + chave)
        nm = por_nome(d, chave, d.secoes(arq, Contexto(tempus='post Pentecosten')), normal['p'])
        if nm:
            normal['nm'] = nm
        normal['arq'] = arq
        if re.match(r'Sancti/11-02m\d', arq):
            normal['c'] = 1  # as três Missas de Finados são de 1ª classe
        if chave in PREFACIO_APOSTOLOS:
            normal['pf'] = 'Apostolis'
        if chave == '08-10':
            normal['cr'] = False  # São Lourenço, mártir de 2ª classe: sem Credo (Rubricas do Missal, n. 476 b)
        if arq in SABADO_MARIA:
            # C10b junta dois Tractos com "_" e "!" que a substituição do DO deixa colados na linha
            if chave == 'C10b':
                novas = []
                for ln in normal['p']['Tractus']:
                    novas += [ln[:-1], 's|'] if ln.endswith('_') else ['r|Tractus'] if ln == 't|Tractus' else [ln]
                normal['p']['Tractus'] = novas
            normal.update(t='Sanctæ Mariæ Sabbato', c=4, g=True, cr=False, pf='Maria', pfs='veneratióne', bmv=True)
        sancti[chave] = normal
    for chave, de in EVANGELHO_DE.items():
        novo = sancti[de]['p']['Evangelium']
        if not any('19:27-29' in ln for ln in novo):
            raise SystemExit('Evangelho de %s: esperado Mt 19, 27-29 em %s' % (chave, de))
        sancti[chave]['p']['Evangelium'] = novo

    kal_saida = {dia: {'a': v['arquivo'].split('/', 1)[1], 'n': v['nome']} for dia, v in sorted(kal.items())}

    def gravar(nome, obj):
        with open(os.path.join(SAIDA, nome), 'w', encoding='utf-8') as f:
            json.dump(obj, f, ensure_ascii=False, separators=(',', ':'), sort_keys=True)
        print('%-20s %4d itens  %7.0f KB' % (nome, len(obj), os.path.getsize(os.path.join(SAIDA, nome)) / 1024))

    # ---- Textos fixos: os 15 prefácios do Missal de 1962, Communicantes (com S. José), conclusões
    ordo = {}
    pref = d.secoes('Ordo/Prefationes', Contexto())
    pref_pasc = d.secoes('Ordo/Prefationes', Contexto(tempus='Octava Paschæ'))
    for nome in PREFACIOS_1962:
        ordo['pf:' + nome] = converter(pref[nome])
    ordo['pf:PaschDie'] = converter(pref_pasc['Pasch'])
    for nome in ('C-common1962', 'C-Nat1962', 'C-Epi1962', 'C-Pasc1962', 'C-Asc1962', 'C-Pent1962', 'H-Pent'):
        ordo[nome] = converter(pref[nome])
    # Quinta-feira Santa: a seção [Communicantes] da Missa in Cena Domini (Divinum Officium) traz o trecho
    # próprio do Cânon (Communicantes, Hanc igitur, Quam oblationem e Qui pridie "hoc est hodie"), que
    # substitui o do Ordinário até as palavras da Consagração. Inclui a linha de São José das rubricas de 1960.
    quinta = d.secoes('Tempora/Quad6-4rm2', Contexto(tempus='Quadragesimæ', feria='5'))
    if not quinta or not quinta.get('Communicantes'):
        raise SystemExit('Quinta-feira Santa: seção [Communicantes] não encontrada')
    linhas_q = []
    for ln in converter(quinta['Communicantes']):
        if ln == 's|' and (not linhas_q or linhas_q[-1] == 's|'):
            continue  # o Divinum Officium separa os parágrafos com duas linhas "_"; basta um filete
        linhas_q.append(ln)
    ordo['C-Quad6-4'] = linhas_q
    oracoes = d.secoes('Ordo/Prayers', Contexto())
    for nome in ('Per Dominum', 'Per Dominum eiusdem', 'Per eundem', 'Per eumdem', 'Qui vivis', 'Qui tecum',
                 'Qui tecum eiusdem', 'Qui cum Patre', 'Gloria', 'Deo gratias', 'Dominus vobiscum',
                 'Asperges me', 'Vidi aquam', 'Ultima Evangelium', 'Benedicamus Domino', 'Pater noster'):
        ordo['or:' + nome] = converter(oracoes[nome])
    embrulho = {k: {'p': {'-': v}} for k, v in ordo.items()}
    corrigir_tabela('la-ordo', embrulho)
    ordo = {k: v['p']['-'] for k, v in embrulho.items()}
    gravar('la-ordo.json', ordo)

    corrigir_tabela('la-tempora', tempora)
    # 20º domingo depois de Pentecostes: o DO deixa o versículo do Gradual na mesma linha da antífona
    grad = tempora['Pent20-0']['p']['Graduale']
    i = next(i for i, ln in enumerate(grad) if ' V. Aperis' in ln)
    antes, depois = grad[i].split(' V. ')
    grad[i:i + 1] = [antes, 'V|' + depois]
    corrigir_tabela('la-sancti', sancti)
    gravar('la-tempora.json', tempora)
    gravar('la-sancti.json', sancti)
    gravar('kalendarium.json', kal_saida)


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    gerar(sys.argv[1])
