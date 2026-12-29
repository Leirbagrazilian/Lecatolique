"""Comemorações (2ª e 3ª oração) que não têm Missa própria nos dados do app.

Uso:  python3 -I tools/missal/gerar_comemoracoes.py <raiz_do>

Lê o Divinum Officium só como dados (mesmo leitor de gerar_missal.py) e as traduções de apoio de data/missal/traducao/.
Saída: data/missal/comemoracoes.json
    dia    MM-DD -> chaves dos santos comemorados além do principal (calendário de 1960)
    la     chave -> {Oratio, Secreta, Postcommunio}: linhas "x|texto", latim do DO, só com CORRECOES
    pt     chave -> o mesmo, só as linhas h/t/V/R traduzidas (tradução de apoio, não oficial)
    nm     chave -> {parte: [modelo, nome]}: onde o "N." do Comum deu lugar ao nome (nomes.py)
    nome   chave ou MM-DD -> nome em português (traducao/comemoracoes-nomes.tsv)
Os santos principais de cada dia já estão em la-sancti.json; as férias e os domingos, em la-tempora.json.
"""
import json
import os
import sys
import unicodedata

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from compilar_traducao import TRADUZIVEIS, carregar_latim, compilar, linhas_latinas  # noqa: E402
from divinum import Contexto, Divinum  # noqa: E402
from gerar_missal import SAIDA, commune_de, converter, corrigir_tabela  # noqa: E402
from nomes import ler_nomes, nome_pt, por_nome  # noqa: E402
import glob  # noqa: E402

PARTES = ('Oratio', 'Secreta', 'Postcommunio')
# Seções [Commemoratio ...] da própria festa: Oitava do Natal (26 a 28/12) e Ladainhas Maiores (25/4).
# A de 7/12 (Vigília da Imaculada) não entra: essa vigília foi suprimida em 1955 (Rubricas gerais de 1960, n. 30 a 32).
SECOES = {'oitava-natal': 'Sancti/12-26', 'ladainhas': 'Sancti/04-25'}

# erros de digitação do DO, corrigidos com a grafia do próprio DO (Coleta do mesmo dia; versão mais nova do arquivo)
CORRECOES = {'Martyris tu iet Episcopi Donati': 'Martyris tui et Epíscopi Donáti', 'sanetórum': 'sanctórum', 'annis cœléstibus': 'armis cœléstibus'}

# Santa Sabina, mártir e não virgem: o DO (Sancti/08-29cc) manda tirar "Vírginis et" também da Pós-comunhão, onde o Comum
# diz "Vírgine et"; em Commune/C7 a mesma troca está escrita certa ("s/Vírgine et //").
CORRECOES_DE = {'08-29cc': {'beáta N. Vírgine et Mártyre tua': 'beáta N. Mártyre tua'}}


def corrigir(linhas, chave):
    for a, b in {**CORRECOES, **CORRECOES_DE.get(chave, {})}.items():
        linhas = [ln.replace(a, b) for ln in linhas]
    return linhas


def chave_mem(texto):
    """A tradução é achada sem olhar os acentos: a tabela de correções acentua o latim do Próprio, e aqui o texto ainda vem cru do DO."""
    return ''.join(c for c in unicodedata.normalize('NFD', texto) if not unicodedata.combining(c))


def memoria():
    latim = carregar_latim()
    saida, erros = compilar(latim)
    if erros:
        sys.exit('\n'.join(erros))
    mem = {}
    for fonte in saida:
        for k, partes in saida[fonte].items():
            for p, txt in partes.items():
                for la, pt in zip(linhas_latinas(latim[fonte][k], p), txt):
                    mem.setdefault(la, pt)
    for arq in sorted(glob.glob(os.path.join(SAIDA, 'traducao', 'linhas', '*.tsv'))):
        with open(arq, encoding='utf-8') as f:
            for ln in f:
                la, _, pt = ln.rstrip('\n').partition('\t')
                if pt:
                    mem.setdefault(la, pt.strip())
    return {chave_mem(k): v for k, v in reversed(list(mem.items()))}


def main(raiz):
    d, ctx = Divinum(raiz), Contexto(tempus='post Pentecosten')
    dia, la, secoes = {}, {}, {}
    for mmdd, v in sorted(d.kalendarium().items()):
        for arq in v['comem']:
            secs = d.secoes(arq, ctx)
            cm = commune_de(secs)
            com = (d.secoes(cm, ctx) if cm and d.existe(cm) else None) or {}
            chave = arq.split('/', 1)[1]
            la[chave] = {p: corrigir(converter(secs.get(p) or com[p]), chave) for p in PARTES}
            secoes[chave] = secs
            dia.setdefault(mmdd, []).append(chave)
    for chave, arq in SECOES.items():
        secs = d.secoes(arq, ctx)
        la[chave] = {p: [ln for ln in converter(secs['Commemoratio ' + p]) if ln[0] != 'r'] for p in PARTES}
    mem, falta, nomes = memoria(), [], ler_nomes(SAIDA)
    pt, trocas = {}, {}
    for chave, partes in la.items():
        pt[chave] = {}
        for p, linhas in partes.items():
            txt = [ln[2:] for ln in linhas if ln[0] in TRADUZIVEIS]
            falta += [t for t in txt if chave_mem(t) not in mem and t not in falta]
            pt[chave][p] = [mem.get(chave_mem(t), '') for t in txt]
        # o nome do santo no lugar do "N.", nas duas línguas (nomes.py), depois de achada a tradução do Comum
        nm = por_nome(d, chave, secoes[chave], partes) if chave in secoes else {}
        if nm:
            trocas[chave] = nm
        for p in nm:
            pt[chave][p] = [nome_pt(t, chave, nomes) if ' N.' in t else t for t in pt[chave][p]]
    corrigir_tabela('comemoracoes', {k: {'p': v} for k, v in la.items()})
    with open(os.path.join(SAIDA, 'traducao', 'comemoracoes-nomes.tsv'), encoding='utf-8') as f:
        nome = dict(ln.rstrip('\n').split('\t') for ln in f if ln.strip())
    falta += ['nome: ' + k for k in la if k not in nome]
    if falta:
        sys.exit('Sem tradução:\n' + '\n'.join(falta))
    with open(os.path.join(SAIDA, 'comemoracoes.json'), 'w', encoding='utf-8') as f:
        json.dump({'dia': dia, 'la': la, 'nm': trocas, 'nome': nome, 'pt': pt}, f, ensure_ascii=False, separators=(',', ':'), sort_keys=True)
    print('comemoracoes.json: %d comemorações, %.0f KB' % (len(la), os.path.getsize(os.path.join(SAIDA, 'comemoracoes.json')) / 1024))


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
