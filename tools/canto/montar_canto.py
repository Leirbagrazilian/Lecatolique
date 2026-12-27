#!/usr/bin/env python3 -I
"""Monta data/canto.json a partir de duas fontes, lidas em disco:
  1) uma cópia do Divinum Officium (licença MIT);
  2) uma pasta com entradas do GregoBase (transcrições em domínio público, CC0), no formato
     <pasta>/g<id>.gabc (resposta de https://gregobase.net/api/chants/<id>/gabc) e <pasta>/c/<id>.json (https://gregobase.net/api/chants/<id>).
Uso: python3 -I tools/canto/montar_canto.py <pasta do Divinum Officium> <commit> <pasta do GregoBase>
O GABC é copiado SEM alterações (arquivo inteiro, cabeçalho incluído). Nunca escrever nem corrigir GABC à mão:
para trocar ou acrescentar uma peça, aponte para o arquivo de origem em PECAS. Só entram entradas do GregoBase com copyrighted=false."""
import json, os, re, sys

DO_BASE = 'web/www/horas/Latin-gabc/chants/'
DO_URL = 'https://github.com/DivinumOfficium/divinum-officium/blob/%s/' + DO_BASE
LIC_DO = ('MIT (repositório Divinum Officium, © 2026 Divinum Officium; partituras transcritas por Andrew Hinkley '
          'a partir do Liber Usualis / Liber Antiphonarius, 1960–1961; o projeto as dá como domínio público)')
LIC_GB = ('CC0, domínio público. GregoBase (gregobase.net/about): "All transcriptions are in the public domain (CC0): they can be copied, '
          'modified, printed and published freely, without asking anyone." Entrada não marcada como copyrighted (API, consultada em 27/12/2026)')

# id, título, título em latim, quando se canta, referência do texto para a conferência (tools/testes/canto.js), origem
PECAS = [
    ('asperges', 'Asperges me', 'Asperges me, Dómine', 'Antes da Missa principal do domingo, fora do Tempo Pascal', 'ordo:or:Asperges me', ('gb', 497)),
    ('vidi-aquam', 'Vidi aquam', 'Vidi aquam egrediéntem', 'Antes da Missa principal do domingo, no Tempo Pascal', 'ordo:or:Vidi aquam', ('gb', 958)),
    ('kyrie-viii', 'Kyrie VIII (De angelis)', 'Kýrie, eléison', 'Ordinário da Missa', 'kyrie', ('gb', 1184)),
    ('alma', 'Alma Redemptoris Mater', 'Alma Redemptóris Mater', 'Antífona mariana das Completas: do Advento às Vésperas de 2 de fevereiro', 'mariana:alma-adv',
     ('do', 'Psalterium/Mariaant/an--alma_redemptoris_simple_tone--solesmes_1961.1.gabc')),
    ('ave', 'Ave, Regina caelorum', 'Ave, Regína cælórum', 'Antífona mariana das Completas: de 2 de fevereiro até a Quarta-feira Santa', 'mariana:ave',
     ('do', 'Psalterium/Mariaant/an--ave_regina_caelorum_simple_tone--solesmes.1.gabc')),
    ('regina', 'Regina caeli', 'Regína cæli', 'Antífona mariana das Completas: Tempo Pascal', 'mariana:regina',
     ('do', 'Psalterium/Mariaant/an--regina_caeli_simple_tone--solesmes.1.gabc')),
    ('salve', 'Salve, Regina', 'Salve, Regína', 'Antífona mariana das Completas: da Santíssima Trindade ao Advento', 'mariana:salve',
     ('do', 'Psalterium/Mariaant/an--salve_regina_simple_tone--solesmes.1.gabc')),
    ('te-lucis', 'Te lucis ante terminum', 'Te lucis ante términum', 'Hino das Completas dos domingos durante o ano', 'completas:te-lucis',
     ('do', 'Psalterium/Dominica/hy--te_lucis_ante_terminum_in_dominicis_per_annum--solesmes_1961.1.gabc')),
    ('veni-creator', 'Veni, Creator Spiritus', 'Veni, Creátor Spíritus', 'Hino do Espírito Santo, cantado em Pentecostes', None,
     ('do', 'Tempora/Pascha/hy--veni_creator_spiritus--solesmes.1.gabc')),
    ('veni-sancte', 'Veni, Sancte Spiritus (Sequência de Pentecostes)', 'Veni, Sancte Spíritus', 'Sequência da Missa de Pentecostes', 'sequencia:Pasc7-0', ('gb', 1402)),
    ('tantum-ergo', 'Tantum ergo', 'Tantum ergo Sacraméntum', 'Hino eucarístico: as duas últimas estrofes do Pange lingua', None, ('gb', 2176)),
    ('adoro-te', 'Adoro te devote', 'Adóro te devóte', 'Hino eucarístico de São Tomás de Aquino', 'acao:adoro', ('gb', 3020)),
]

def cab(gabc):
    h = {}
    for l in gabc.split('%%')[0].splitlines():
        m = re.match(r'\s*([\w-]+):\s*(.*?);?\s*$', l)
        if m and m.group(1) not in h: h[m.group(1)] = m.group(2).strip()
    return h

def main(raiz_do, commit, raiz_gb):
    saida = []
    for pid, tit, lat, quando, ref, (tipo, o) in PECAS:
        if tipo == 'do':
            with open(os.path.join(raiz_do, DO_BASE, o), encoding='utf-8', newline='') as f: gabc = f.read()
            h = cab(gabc)
            livro, trans = h.get('book', ''), h.get('transcriber', '')
            fonte = 'Divinum Officium, ' + DO_BASE + o; url = (DO_URL % commit) + o.replace(' ', '%20'); lic = LIC_DO
        else:
            with open(os.path.join(raiz_gb, 'g%d.gabc' % o), encoding='utf-8', newline='') as f: gabc = f.read()
            with open(os.path.join(raiz_gb, 'c', '%d.json' % o), encoding='utf-8') as f: meta = json.load(f)
            if meta.get('copyrighted') is not False or meta.get('duplicate_of'): raise SystemExit('GregoBase %d: copyrighted/duplicata; fora' % o)
            h = cab(gabc)
            livro = '; '.join('%s, %s, p. %s' % (s['title'], s['year'], s['page']) for s in meta['sources'])
            trans = meta.get('transcriber') or ''
            fonte = 'GregoBase, chant %d (%s)' % (o, meta['version']); url = meta['url']; lic = LIC_GB
        saida.append({'id': pid, 'titulo': tit, 'latim': lat, 'quando': quando, 'modo': h.get('mode', ''), 'livro': livro,
                      'transcritor': trans, 'fonte': fonte, 'url': url, 'licenca': lic, 'texto': ref, 'gabc': gabc})
    with open('data/canto.json', 'w', encoding='utf-8') as f:
        json.dump({'v': 2, 'pecas': saida}, f, ensure_ascii=False, indent=1); f.write('\n')
    print(len(saida), 'peças')

if __name__ == '__main__': main(sys.argv[1], sys.argv[2], sys.argv[3])
