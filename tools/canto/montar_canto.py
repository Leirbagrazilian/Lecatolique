#!/usr/bin/env python3 -I
"""Monta data/canto.json a partir de uma cópia do Divinum Officium (licença MIT).
Uso: python3 -I tools/canto/montar_canto.py <pasta do repositório Divinum Officium> <commit>
O GABC é copiado SEM alterações (arquivo inteiro, cabeçalho incluído). Nunca escrever nem corrigir GABC à mão:
para trocar ou acrescentar uma peça, aponte para o arquivo de origem na lista PECAS."""
import json, os, re, sys

BASE = 'web/www/horas/Latin-gabc/chants/'
URL = 'https://github.com/DivinumOfficium/divinum-officium/blob/%s/' + BASE
LICENCA = ('MIT (repositório Divinum Officium, © 2026 Divinum Officium; partituras transcritas por Andrew Hinkley '
           'a partir do Liber Usualis / Liber Antiphonarius, 1960–1961; o projeto as dá como domínio público)')
# id, título, título em latim, arquivo, parte do texto do app para a conferência (ver tools/testes/canto.js), quando se reza
PECAS = [
    ('alma', 'Alma Redemptoris Mater', 'Alma Redemptóris Mater', 'Psalterium/Mariaant/an--alma_redemptoris_simple_tone--solesmes_1961.1.gabc', 'mariana:alma-adv', 'Antífona mariana das Completas: do Advento às Vésperas de 2 de fevereiro'),
    ('ave', 'Ave, Regina caelorum', 'Ave, Regína cælórum', 'Psalterium/Mariaant/an--ave_regina_caelorum_simple_tone--solesmes.1.gabc', 'mariana:ave', 'Antífona mariana das Completas: de 2 de fevereiro até a Quarta-feira Santa'),
    ('regina', 'Regina caeli', 'Regína cæli', 'Psalterium/Mariaant/an--regina_caeli_simple_tone--solesmes.1.gabc', 'mariana:regina', 'Antífona mariana das Completas: Tempo Pascal'),
    ('salve', 'Salve, Regina', 'Salve, Regína', 'Psalterium/Mariaant/an--salve_regina_simple_tone--solesmes.1.gabc', 'mariana:salve', 'Antífona mariana das Completas: da Santíssima Trindade ao Advento'),
    ('te-lucis', 'Te lucis ante terminum', 'Te lucis ante términum', 'Psalterium/Dominica/hy--te_lucis_ante_terminum_in_dominicis_per_annum--solesmes_1961.1.gabc', 'completas:te-lucis', 'Hino das Completas dos domingos do tempo comum'),
    ('veni-creator', 'Veni, Creator Spiritus', 'Veni, Creátor Spíritus', 'Tempora/Pascha/hy--veni_creator_spiritus--solesmes.1.gabc', None, 'Hino de Pentecostes e das invocações do Espírito Santo'),
    # Fora: Pange lingua/Tantum ergo (DO, Tempora/CorpusChristi): o GABC traz uma rubrica longa sem notas que não quebra em telas estreitas.
]

def cab(gabc):
    h = {}
    for l in gabc.split('%%')[0].splitlines():
        m = re.match(r'([\w-]+):(.*?);?\s*$', l)
        if m: h[m.group(1)] = m.group(2).strip()
    return h

def main(raiz, commit):
    saida = []
    for pid, tit, lat, arq, ref, quando in PECAS:
        caminho = os.path.join(raiz, BASE, arq)
        with open(caminho, encoding='utf-8', newline='') as f: gabc = f.read()
        h = cab(gabc)
        saida.append({'id': pid, 'titulo': tit, 'latim': lat, 'quando': quando, 'modo': h.get('mode', ''), 'livro': h.get('book', ''),
                      'transcritor': h.get('transcriber', ''), 'fonte': 'Divinum Officium, ' + BASE + arq,
                      'url': (URL % commit) + arq.replace(' ', '%20'), 'licenca': LICENCA, 'texto': ref, 'gabc': gabc})
    with open('data/canto.json', 'w', encoding='utf-8') as f:
        json.dump({'v': 1, 'pecas': saida}, f, ensure_ascii=False, indent=1); f.write('\n')
    print(len(saida), 'peças')

if __name__ == '__main__': main(sys.argv[1], sys.argv[2])
