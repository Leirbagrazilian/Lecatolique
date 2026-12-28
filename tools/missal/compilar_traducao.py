"""Compila a tradução de apoio dos Próprios (data/missal/traducao/*.txt) para o app.

Formato dos arquivos de tradução:

    === T:Pent24-0              (T: Próprio do Tempo · S: Próprio dos Santos)
    # Introitus
    Diz o Senhor: Eu tenho pensamentos de paz...
    Abençoastes, Senhor, a vossa terra...
    =1                          (repete a 1ª linha traduzida desta parte)
    =Graduale:1                 (repete a 1ª linha traduzida de outra parte da mesma Missa)
    # Oratio
    @T:Epi3-0                   (copia esta parte já traduzida de outra Missa)
    ...

Cada linha traduz, na ordem, uma linha latina de texto (títulos de leitura, texto, ℣ e ℟).
Citações bíblicas, rubricas e conclusões ("Per Dominum...") não se traduzem aqui: o app cuida delas.

Uso:
    python3 -I tools/missal/compilar_traducao.py               compila e valida
    python3 -I tools/missal/compilar_traducao.py T:Pent24-0    mostra o latim numerado, para traduzir
    python3 -I tools/missal/compilar_traducao.py --faltam      lista as linhas latinas sem tradução (sem repetição)

Missas fora dos .txt são preenchidas pela memória de tradução (ver completar()).
"""
import glob
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nomes import ler_nomes, nome_pt, sem_nome  # noqa: E402

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DADOS = os.path.join(RAIZ, 'data', 'missal')
TRADUZIVEIS = ('h', 't', 'V', 'R')


def carregar_latim():
    with open(os.path.join(DADOS, 'la-tempora.json'), encoding='utf-8') as f:
        t = json.load(f)
    with open(os.path.join(DADOS, 'la-sancti.json'), encoding='utf-8') as f:
        s = json.load(f)
    return {'T': t, 'S': s}


def linhas_latinas(missa, parte):
    if parte.startswith('P:'):
        src = (missa.get('pP') or {}).get(parte[2:], [])
    else:
        src = missa.get('p', {}).get(parte, [])
    nm = (missa.get('nm') or {}).get(parte)  # o texto do Comum, com "N.": é ele que está na memória de tradução
    return [sem_nome(ln[2:], nm) for ln in src if ln[0] in TRADUZIVEIS]


def modelo(chave, latim):
    fonte, k = chave.split(':', 1)
    m = latim[fonte][k]
    if 'ref' in m:
        print('(%s repete a Missa %s)' % (chave, m['ref']))
        return
    print('=== ' + chave + '   ' + m['t'])
    for parte in m['ord'] + ['P:' + x for x in (m.get('pP') or {})]:
        print('# ' + parte)
        for i, ln in enumerate(linhas_latinas(m, parte), 1):
            print('  %d) %s' % (i, ln))


def compilar(latim):
    saida = {'T': {}, 'S': {}}
    erros = []
    pendentes = []  # partes copiadas de outra Missa (@T:Chave), resolvidas no fim
    for arq in sorted(glob.glob(os.path.join(DADOS, 'traducao', '*.txt'))):
        chave = parte = None
        buf = {}
        nome = os.path.basename(arq)

        def fechar():
            if chave is None:
                return
            fonte, k = chave.split(':', 1)
            m = latim.get(fonte, {}).get(k)
            if m is None:
                erros.append('%s: Missa desconhecida %s' % (nome, chave))
                return
            res = {}
            for p, linhas in buf.items():
                lat = linhas_latinas(m, p)
                if len(linhas) == 1 and linhas[0].startswith('@'):
                    pendentes.append((fonte, k, p, linhas[0][1:].strip(), len(lat), nome))
                    continue
                final = []
                for ln in linhas:
                    mm = re.match(r'^=(?:([^:]+):)?(\d+)$', ln)
                    if mm:
                        outra, idx = mm.group(1), int(mm.group(2)) - 1
                        base = buf.get(outra, []) if outra else final
                        txt = base[idx] if 0 <= idx < len(base) else ''
                        if not txt or txt.startswith('='):
                            erros.append('%s: %s [%s] referência inválida %s' % (nome, chave, p, ln))
                        final.append(txt)
                    else:
                        final.append(ln)
                if len(final) != len(lat):
                    erros.append('%s: %s [%s] tem %d linhas, o latim tem %d' % (nome, chave, p, len(final), len(lat)))
                    continue
                res[p] = final
            saida[fonte][k] = res

        with open(arq, encoding='utf-8') as f:
            for ln in f:
                ln = ln.rstrip('\n').strip()
                if not ln or ln.startswith('//'):
                    continue
                if ln.startswith('==='):
                    fechar()
                    resto = ln[3:].split()
                    if not resto:
                        erros.append('%s: cabeçalho "===" sem chave (esperado === T:Chave ou === S:MM-DD)' % nome)
                        chave = None
                    elif ':' not in resto[0]:
                        erros.append('%s: cabeçalho "%s" sem prefixo T: ou S:' % (nome, resto[0]))
                        chave = None
                    else:
                        chave = resto[0]
                    parte, buf = None, {}
                elif ln.startswith('# '):
                    parte = ln[2:].strip()
                    buf[parte] = []
                elif parte is not None:
                    buf[parte].append(ln)
            fechar()
    # Cópias @ podem encadear (A copia B, que copia C): repete até estabilizar
    restantes = list(pendentes)
    while restantes:
        proximas = []
        for item in restantes:
            fonte, k, p, ref, n, nome = item
            rf, _, rk = ref.partition(':')
            txt = saida.get(rf, {}).get(rk, {}).get(p)
            if txt is None:
                proximas.append(item)
            elif len(txt) != n:
                erros.append('%s: %s:%s [%s] copia %s com %d linhas, o latim tem %d' % (nome, fonte, k, p, ref, len(txt), n))
            else:
                saida[fonte].setdefault(k, {})[p] = txt
        if len(proximas) == len(restantes):
            for fonte, k, p, ref, n, nome in proximas:
                erros.append('%s: %s:%s [%s] copia %s, que não tem essa parte traduzida (ou a cópia é circular)' % (nome, fonte, k, p, ref))
            break
        restantes = proximas
    return saida, erros


def completar(latim, saida):
    """Memória de tradução: a mesma linha latina recebe sempre a mesma tradução.

    Fontes: as Missas traduzidas nos .txt e data/missal/traducao/linhas/*.tsv (latim<TAB>português).
    Preenche as Missas que não estão nos .txt; só entra Missa com todas as linhas traduzidas.
    Devolve as linhas que faltam, sem repetição, na ordem do Missal."""
    memoria, erros = {}, []
    for fonte in saida:
        for k, partes in saida[fonte].items():
            for p, txt in partes.items():
                for la, pt in zip(linhas_latinas(latim[fonte][k], p), txt):
                    memoria.setdefault(la, pt)
    for arq in sorted(glob.glob(os.path.join(DADOS, 'traducao', 'linhas', '*.tsv'))):
        with open(arq, encoding='utf-8') as f:
            for n, ln in enumerate(f, 1):
                ln = ln.rstrip('\n')
                if not ln:
                    continue
                la, sep, pt = ln.partition('\t')
                if not sep or not pt.strip() or '\t' in pt:
                    erros.append('%s:%d: esperado latim<TAB>português' % (os.path.basename(arq), n))
                    continue
                memoria.setdefault(la, pt.strip())
    faltam = {}
    for fonte in ('T', 'S'):
        for k, m in latim[fonte].items():
            if 'ref' in m or k in saida[fonte]:
                continue
            res, ok = {}, True
            for p in list(m['p']) + ['P:' + x for x in (m.get('pP') or {})]:
                lat = linhas_latinas(m, p)
                for la in lat:
                    if la not in memoria:
                        ok = False
                        faltam.setdefault(la, '%s:%s %s' % (fonte, k, p))
                if lat:
                    res[p] = [memoria.get(la, '') for la in lat]
            if ok and res:
                saida[fonte][k] = res
    return faltam, erros


def main():
    latim = carregar_latim()
    if sys.argv[1:] == ['--faltam']:
        faltam, _ = completar(latim, compilar(latim)[0])
        for la, onde in faltam.items():
            print(onde + '\t' + la)
        return
    if len(sys.argv) > 1:
        for chave in sys.argv[1:]:
            modelo(chave, latim)
        return
    saida, erros = compilar(latim)
    faltam, erros2 = completar(latim, saida)
    erros += erros2
    for e in erros:
        print('ERRO', e)
    if erros:
        print('Há erros: os arquivos pt-*.json NÃO foram alterados.')
        sys.exit(1)
    nomes = ler_nomes(DADOS)
    for k, m in latim['S'].items():
        for p in m.get('nm', {}) if k in saida['S'] else ():
            lat = linhas_latinas(m, p)
            saida['S'][k][p] = [nome_pt(t, k, nomes) if re.search(r'\bN\.', la) else t for la, t in zip(lat, saida['S'][k][p])]
    for fonte, nome in (('T', 'pt-tempora.json'), ('S', 'pt-sancti.json')):
        with open(os.path.join(DADOS, nome), 'w', encoding='utf-8') as f:
            json.dump(saida[fonte], f, ensure_ascii=False, separators=(',', ':'), sort_keys=True)
        print('%-16s %3d Missas traduzidas' % (nome, len(saida[fonte])))
    if faltam:
        print('Faltam %d linhas latinas (veja com --faltam)' % len(faltam))


if __name__ == '__main__':
    main()
