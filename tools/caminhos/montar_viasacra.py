#!/usr/bin/env python3
"""Monta data/viasacra.json.
O latim NÃO é escrito aqui: é copiado, sem alterações, de data/missal/ (que vem do Divinum Officium, licença MIT).
As meditações, os frutos, as orações de abertura e fecho e as notas são textos originais do app, em português.
Uso: python3 -I tools/caminhos/montar_viasacra.py"""
import json, os, re, sys
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def ler(p): return json.load(open(os.path.join(RAIZ, p), encoding='utf-8'))

LA_SANCTI, PT_SANCTI = ler('data/missal/la-sancti.json'), ler('data/missal/pt-sancti.json')
LA_TEMP, ORDO = ler('data/missal/la-tempora.json'), ler('data/missal/la-ordo.json')
ORD = ler('data/missal/ordinario.json')

DO = 'https://raw.githubusercontent.com/DivinumOfficium/divinum-officium/master/web/www/missa/Latin/'
FONTES = {
  'seq-09-15': {'titulo': 'Sequência Stabat Mater (Missa de Nossa Senhora das Dores, 15 de setembro)',
    'url': DO + 'Sancti/09-15.txt', 'no_app': 'data/missal/la-sancti.json, chave 09-15, parte Sequentia',
    'traducao': 'data/missal/pt-sancti.json, chave 09-15, parte Sequentia (tradução de apoio do app)'},
  'adoramus': {'titulo': 'Versículo Adorámus te, Christe (ação litúrgica da Sexta-feira da Paixão)',
    'url': DO + 'Tempora/Quad6-5r.txt', 'no_app': 'data/missal/la-tempora.json, chave Quad6-5, parte Prelude',
    'traducao': 'tradução de apoio redigida para o app'},
  'super-populum': {'titulo': 'Oração sobre o povo da Quarta-feira Santa (Réspice, quǽsumus, Dómine)',
    'url': DO + 'Tempora/Quad6-3.txt', 'no_app': 'data/missal/la-tempora.json, chave Quad6-3, parte Super populum',
    'traducao': 'data/missal/pt-tempora.json, chave Quad6-3, parte Super populum (tradução de apoio do app)'},
  'qui-tecum': {'titulo': 'Conclusão Qui tecum',
    'url': 'https://github.com/DivinumOfficium/divinum-officium/tree/master/web/www/missa/Latin/Ordo', 'no_app': 'data/missal/la-ordo.json, chave or:Qui tecum; português em data/missal/ordinario.json, chave or:Qui tecum',
    'traducao': 'data/missal/ordinario.json (tradução de apoio do app)'},
  'oracoes-app': {'titulo': 'Sinal da Cruz, Pai-Nosso, Ave-Maria e Glória ao Pai: texto de ORACOES no index.html',
    'url': '', 'no_app': 'index.html, constante ORACOES (já existente; reaproveitado em tempo de execução, não copiado aqui)', 'traducao': ''}
}

# ---- Latim copiado dos dados do app, sem alterações ----
def linhas(lista): return [x[2:] for x in lista if x[:2] == 't|']
seq = [x for x in LA_SANCTI['09-15']['p']['Sequentia']]
ptseq = PT_SANCTI['09-15']['Sequentia']
# tercetos: grupos de linhas t| separados por s|
tercetos, atual = [], []
for x in seq:
    if x.startswith('s|'):
        if atual: tercetos.append(atual); atual = []
    elif x.startswith('t|'): atual.append(x[2:])
if atual: tercetos.append(atual)
assert len(tercetos) == 20 and all(len(t) == 3 for t in tercetos[:-1]), len(tercetos)
pt_t = [ptseq[i*3:i*3+3] for i in range(20)]
# o último terceto leva "Amém. Aleluia." na linha 4: não usado (estrofe 20 fica fora)

adoramus = [x[2:] for x in LA_TEMP['Quad6-5']['p']['Prelude'] if x.startswith('V|Adorámus te, Christe')]
assert len(adoramus) == 1
respice = [x[2:] for x in LA_TEMP['Quad6-3']['p']['Super populum'] if x.startswith('t|Réspice')]
assert len(respice) == 1
qui = [x[2:] for x in ORDO['or:Qui tecum'] if x.startswith('t|')]
assert len(qui) == 1
qui_pt = ORD['fixos']['or:Qui tecum'][0]
resp_pt = PT_TEMP = ler('data/missal/pt-tempora.json')['Quad6-3']['Super populum'][2]

# ---- Estações ----
# (n, título, origem, referência, nota, meditação, fruto, nº do terceto do Stabat Mater: estação N = estrofe N,
# como na Via crucis de San Polo, Veneza, séc. XVIII, archive.org/details/viacrucisnovella00leon)
E = [
(1, 'Jesus é condenado à morte', 'evangelho', 'Mt 27,22-26; Jo 19,13-16', '',
 'Pilatos reconhece que não encontra culpa em Jesus e, por medo da multidão, entrega o inocente para ser crucificado. O Senhor não se defende com palavras de poder: cala-se e aceita. Diante do tribunal dos homens, quem é justo parece vencido; diante de Deus, é o contrário. Quantas vezes cedemos ao que dizem os outros, quando a consciência pede firmeza? Peçamos a graça de preferir a verdade ao aplauso, ainda que custe.',
 'Preferir a verdade ao aplauso.', 1),
(2, 'Jesus toma a Cruz sobre os ombros', 'evangelho', 'Jo 19,16-17', '',
 'Os soldados levam Jesus, e Ele, carregando a própria Cruz, sai para o lugar chamado Calvário. Não a leva à força: toma sobre si, por amor, o castigo que era nosso, porque os devedores éramos nós (Is 53,5). Cada um de nós tem a sua cruz de cada dia: a doença, o cansaço, a convivência difícil, o dever a cumprir. Que a recebamos em união com o Senhor, sem acrescentar peso e sem pressa de largá-la.',
 'Aceitar a cruz de cada dia.', 2),
(3, 'Jesus cai pela primeira vez', 'tradicao', '', 'A queda sob a Cruz vem da tradição piedosa; o Evangelho não a narra.',
 'A tradição piedosa recorda que Jesus, enfraquecido pelos açoites, caiu sob o peso do madeiro. O Evangelho não conta a queda, mas o Senhor, verdadeiro homem, conheceu o esgotamento do corpo. Ele se levanta e segue. Quando caímos nas mesmas fraquezas, não nos cabe o desânimo, e sim o recomeço: pedir perdão, procurar o confessor se for preciso, e pôr-se de pé com a ajuda da graça.',
 'Recomeçar sem desanimar.', 3),
(4, 'Jesus encontra sua Mãe', 'tradicao', '', 'O encontro no caminho vem da tradição piedosa; o Evangelho mostra Maria junto à Cruz (Jo 19,25).',
 'A tradição recorda o encontro de Jesus com a sua Mãe no caminho. O Evangelho a mostra junto à Cruz, e ali se cumpre o que Simeão anunciara: uma espada atravessaria a sua alma (Lc 2,35). Maria não impede nada nem se afasta: caminha com o Filho em silêncio. Aprendamos dela a fidelidade que permanece quando já não há o que dizer, e a oferecer a Deus as dores de quem amamos.',
 'Permanecer fiel junto a quem sofre.', 4),
(5, 'Simão de Cirene ajuda Jesus a levar a Cruz', 'evangelho', 'Mt 27,32; Mc 15,21; Lc 23,26', '',
 'Os soldados obrigam um homem que voltava do campo, Simão de Cirene, a levar a Cruz atrás de Jesus. Ele não se ofereceu: foi requisitado. Muitas vezes a cruz chega assim, sem ser escolhida, pela mão dos outros. Ao carregá-la atrás do Senhor, fez o que Ele pede a quem quer segui-lo. Aceitemos com boa vontade os encargos que não pedimos e ajudemos quem anda curvado pelo peso.',
 'Ajudar sem esperar agradecimento.', 5),
(6, 'Verônica enxuga o rosto de Jesus', 'tradicao', '', 'O gesto de Verônica vem da tradição piedosa; o Evangelho não o narra.',
 'Uma antiga tradição fala de uma mulher que, abrindo caminho entre a multidão, enxugou o rosto ferido de Jesus. O Evangelho não a nomeia, e a Igreja guarda o gesto como sinal: um ato pequeno de compaixão, feito sem medo do que dirão. O Senhor se deixa tocar pela nossa ternura. Cada gesto de caridade a quem sofre chega até Ele. Peçamos olhos atentos para quem precisa de consolo ao nosso lado.',
 'Consolar com gestos simples.', 6),
(7, 'Jesus cai pela segunda vez', 'tradicao', '', 'A segunda queda vem da tradição piedosa; o Evangelho não a narra.',
 'Segundo a tradição, Jesus cai outra vez. O caminho é longo, a Cruz pesa, e Ele já está sem forças. Nada disso o faz largar a obra que o Pai lhe deu. Há quedas que parecem se repetir, e a vontade fraqueja. Lembremo-nos de que o Senhor, que caiu sob o peso da Cruz e nunca em culpa, conhece a nossa fraqueza e nos ajuda a levantar. Perseverar não é nunca falhar, mas nunca deixar de recomeçar, com confiança e com a ajuda dos sacramentos.',
 'Perseverar apesar das quedas.', 7),
(8, 'Jesus consola as mulheres de Jerusalém', 'evangelho', 'Lc 23,27-31', '',
 'Uma grande multidão seguia Jesus, e mulheres choravam por Ele. O Senhor se volta e as exorta a chorar por si mesmas e por seus filhos. Mesmo a caminho da morte, pensa nelas e na salvação delas. A compaixão é boa, mas Ele a conduz mais fundo, até a conversão. Peçamos lágrimas sinceras pelas nossas faltas e pelas almas que se afastam de Deus, mais do que emoções passageiras.',
 'Converter-se de coração.', 8),
(9, 'Jesus cai pela terceira vez', 'tradicao', '', 'A terceira queda vem da tradição piedosa; o Evangelho não a narra.',
 'A tradição recorda uma terceira queda, já perto do Calvário. É a mais dura: o corpo quase não obedece. E, no entanto, Jesus se levanta e chega ao fim. Há momentos em que o cansaço é tanto que parece impossível continuar. Ele conhece esse ponto e sustenta quem o chama. Quando faltarem as forças, pedir ajuda já é um passo: uma Ave-Maria, o nome de Jesus, e recomeçar.',
 'Pedir ajuda a Deus quando faltam as forças.', 9),
(10, 'Jesus é despojado das vestes', 'evangelho', 'Mt 27,33-35; Jo 19,23-24', '',
 'Chegados ao Calvário, os soldados despojam Jesus das vestes e as repartem, lançando sortes sobre a túnica sem costura. O Senhor é privado de tudo, até da honra aos olhos dos homens. Aceita a humilhação para nos revestir de graça. Peçamos o desapego dos bens, da fama e do juízo alheio, e o pudor que guarda o corpo e a alma como coisas sagradas, templo de Deus.',
 'Desapegar-se do que passa.', 10),
(11, 'Jesus é pregado na Cruz', 'evangelho', 'Lc 23,33-34; Jo 19,18', '',
 'Jesus é estendido sobre a Cruz e pregado, entre dois malfeitores. Do alto, em vez de maldição, pede ao Pai que perdoe os que o crucificam, porque não sabem o que fazem. É o ápice da obediência e do amor. Ao pé da Cruz aprende-se o que é perdoar de verdade. Peçamos a graça de perdoar a quem nos ofendeu, sem esperar que nos peça perdão, e de rezar por essa pessoa.',
 'Perdoar de coração.', 11),
(12, 'Jesus morre na Cruz', 'evangelho', 'Lc 23,44-46; Jo 19,28-30', 'Neste ponto costuma-se ajoelhar e fazer um momento de silêncio.',
 'Do meio-dia às três da tarde, as trevas cobrem a terra. Jesus entrega o espírito ao Pai e morre; o centurião, ao ver como Ele expirou, reconhece nele um justo. Naquele madeiro foi paga a nossa dívida. De joelhos, agradeçamos. Peçamos a graça de uma boa morte e de viver cada dia como quem pertence a Cristo, que nos amou e se entregou por nós.',
 'Agradecer e viver para Cristo.', 12),
(13, 'Jesus é descido da Cruz e entregue à sua Mãe', 'evangelho', 'Mt 27,57-59; Jo 19,38-40', 'Que Maria tenha recebido o corpo do Filho nos braços é imagem da tradição piedosa.',
 'José de Arimateia pede o corpo a Pilatos e, com Nicodemos, o desce da Cruz. A tradição piedosa imagina Maria a receber nos braços o Filho morto. A espada anunciada por Simeão chegou ao fim. Ela não se revolta: guarda em silêncio a esperança. Peçamos a Nossa Senhora que nos ensine a acolher Jesus com reverência, na Comunhão e nos que sofrem, e a confiar nele até na hora mais escura.',
 'Acolher Jesus com reverência.', 13),
(14, 'Jesus é sepultado', 'evangelho', 'Mt 27,59-60; Jo 19,41-42', '',
 'O corpo de Jesus é envolto em panos, com aromas, e posto num sepulcro novo, onde ninguém ainda fora sepultado; uma grande pedra o fecha. Parece o fim, mas a semente lançada à terra dará fruto. O Sábado Santo é a vigília da esperança. Ao terminar, peçamos a graça de morrer para o pecado a fim de ressuscitar com Cristo, e guardemos o coração em silêncio, à espera.',
 'Esperar em silêncio a Ressurreição.', 14),
]

estacoes = []
for n, titulo, origem, ref, nota, med, fruto, ter in E:
    estacoes.append({
        'n': n, 'titulo': titulo, 'origem': origem, 'ref': ref, 'nota': nota, 'med': med, 'fruto': fruto,
        'estrofe': {'n': ter, 'la': tercetos[ter-1], 'pt': pt_t[ter-1], 'fonte': 'seq-09-15'}
    })
usadas = [e['estrofe']['n'] for e in estacoes]
assert usadas == list(range(1, 15))

dados = {
  'formato': 1,
  'fontes': FONTES,
  'sinal': 'oracoes-app',
  'versiculo': {'la': adoramus[0], 'pt': 'Nós vos adoramos, ó Cristo, e vos bendizemos, porque pela vossa Cruz remistes o mundo.', 'fonte': 'adoramus'},
  'abertura': [
    'Senhor Jesus Cristo, vamos percorrer convosco o caminho que fizestes por amor de nós. Dai-nos olhos para ver o que sofrestes e um coração que responda a tanto amor.',
    'Pela intercessão da vossa Mãe, que esteve junto à Cruz, concedei-nos o fruto desta devoção: arrependimento sincero, amor a vós e vontade de recomeçar.'
  ],
  'fecho': {
    'pt': [
      'Senhor Jesus, que a vossa Paixão não seja para nós apenas uma lembrança. Fazei que ela nos ensine a amar, a perdoar e a perseverar. Nossa Senhora das Dores, rogai por nós.'
    ],
    'colecta': {
      'la': [respice[0], qui[0]],
      'pt': [resp_pt, qui_pt],
      'fonte': ['super-populum', 'qui-tecum']
    }
  },
  'estacoes': estacoes
}
saida = os.path.join(RAIZ, 'data', 'viasacra.json')
json.dump(dados, open(saida, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for e in estacoes:
    n = len(e['med'].split())
    print(e['n'], n, '' if 50 <= n <= 90 else '  <<< FORA')
print('ok', saida, os.path.getsize(saida), 'bytes')
