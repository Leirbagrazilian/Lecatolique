# Visual: temas, componentes, tipografia, movimento

Parte do guia do projeto. Os princípios da seção 1 do `CLAUDE.md` mandam aqui também. Os números de seção são os do guia antigo.

Detalhe do princípio 7, na íntegra. Onde a seção 3.4 disser outra coisa, vale a 3.4.

7. **Estética de missal, em dois temas** (Fase 1; substitui a decisão anterior de tema escuro único).
   **Dia** (claro, pergaminho `#F4EEE1`) e **Vigília** (escuro, ébano sépia `#12100E`). A escolha fica em
   **Automático / Dia / Vigília** (`store` chave `tema`, valores `auto`, `dia`, `vigilia`); um script no `<head>`
   aplica `data-theme` antes da primeira pintura. Tudo usa os **tokens** de `:root` (`--bg`, `--surface`, `--ink`,
   `--rubric`, `--gold`, `--line`, `--lit-*`, escala de texto `--t-*`, espaços `--s*`); **não escrever cor solta**.
   Vermelho das rubricas (℣ ℟ ✠ em `.vr`, rubricas em itálico `.rub`) e nos títulos de seção; ouro só em ornamentos
   (texto em ouro usa `--gold-text`), texto em tinta. **Fase 3 (missal vivo):** cantos de **8px** (controles) e **16px** (folhas), sombra leve
   só nas folhas do tema Dia (`--sombra`), **folhas sem contorno**; texto de oração e da Missa fica **sem caixa**, só título e filete.
   Gradiente só no pé da gravura do topo (`.hero-fig::after`). Sem emoji nem ícones preenchidos (traço, ponta quadrada). Texto nunca abaixo de 13px; alvos de toque de 44px.
   **Cor litúrgica do dia:** `rota()` põe `data-cor` no `<html>`; dele vêm `--dia-fundo` (pano do cabeçalho e do topo), `--dia-tinta` (texto sobre ele),
   `--dia-papel` (papel sob a gravura, que entra em `multiply`) e `--dia-marca` (aba ativa, ícones). Um bloco com `data-cor` próprio (Missa de outro dia) muda só ali.
   `COR_BARRA` no script repete `--dia-fundo` para a barra do sistema: mude os dois juntos.
   **Topo das telas:** `heroHTML()` + `pintarHero()` (`.hero`) em Hoje e Rosário (gravura sangrada; recorte em `FOCO`/`FOCO_ZOOM`) e em faixa, sem gravura, na Missa.
   **Hoje:** abaixo do topo, `.agora` traz a oração do momento (`oracaoDoMomento`: manhã 3h às 11h, Angelus ou Regina Caeli 11h às 14h e 17h30 às 19h,
   terço nas outras horas da tarde e da noite, Completas a partir das 21h) e `.atalhos` leva à Missa e ao Terço. Rotas: `#oracoes/<parte>` e `#rosario/rezar`.
   Versaletes só dentro do texto da Missa e em poucos rótulos; botões, abas e barra em caixa normal.
   Tipos: **EB Garamond** (texto) e **Cormorant Garamond** (títulos e capitulares
   vermelhas). Cinzel e Fraktur saíram. Componentes: `.hero`, `.agora`, `.atalho`, `.folio`, `.fio`, `.btn`, `.seg`, losango marcável.
   **Botão principal em vermelho de rubrica** (`.btn.primario`: fundo `--acao`, texto `--sobre-acao`, toque `--acao-toque`; texto claro nos dois temas, ≥ 4,5:1).
   **Arte sacra grande:** no modo Rezar as gravuras ficam sobre um **passe-partout** (`--mat`, claro nos dois temas; no Vigília um pergaminho
   apagado) e, no Vigília, ganham `filter: var(--img-filter)` (`brightness(.85)`); nunca `invert`.
   A Imaculada (Ap 12,1) aparece como **emblema gravado**: arco gótico, raios, coroa de doze estrelas, monograma
   mariano (M + barra + cruz) e lua sob os pés; é o frontispício do Hoje quando não há gravura do dia, e fica em tamanho grande.
   Se existir `img/imaculada.jpg` (pintura em **domínio público**), ela substitui o emblema.
   **Contraste e cores (Vigília):** `--rubric` `#DA6268` (≥ 4,99:1 sobre `--bg`/`--surface`, 4,57:1 sobre `--surface-2`),
   `--rubric-orn` `#C23C43` (✠ decorativos ≥ 3,1:1 em qualquer fundo). Texto de rubrica sempre usa `--rubric`, nunca `--rubric-orn`.
   Os `--lit-*` têm valores próprios nos dois temas (rosa `#E8B4C4`, bem mais claro que o vermelho); no Calendário a marca da cor
   litúrgica tem 22x6px e filete `--border-strong` (o branco litúrgico não some na folha).
   **Alvos de toque** ≥ 44px também em paisagem (`.brand`, `.alvo` para links soltos, células do calendário `minmax(var(--tap),1fr)`).
   Rótulos da barra inferior em 15px, caixa normal; ícone de Hoje = horizonte com meio sol (o sol inteiro é só do botão de tema); "Mais" = três quadradinhos de traço.
   `html` tem `scroll-padding-top/bottom` iguais às barras fixas (inclui a barra do polegar da Missa, `--thumb`).
   **Tokens semânticos (Fase 2):** o CSS usa só os nomes semânticos de `:root`, que apontam para a paleta por tema: `--text`, `--text-muted`, `--text-accent` (vermelho de rubrica em texto), `--text-link`; `--surface-page`, `--surface-panel`, `--surface-raised`, `--surface-pressed` (toque, mais escuro que o `raised`); `--border` (filetes) e `--border-strong` (contorno de controles: ≥ 3:1 sobre as superfícies nos dois temas, WCAG 1.4.11); `--radius-control` (8px), `--radius-panel` (16px); `--ease`. Os papéis tipográficos de `--t-*` estão num comentário em `:root`. Paleta crua (`--ink`, `--bg`, `--line`…) só dentro de `:root`; não usá-la nas regras.
   **Hierarquia:** nível 1 = topo e ação do momento; nível 2 = `.folio`, a folha com o que se marca ou escolhe; nível 3 = `.secao`, `.aberto` e os folios de leitura, sem caixa. Conteúdo secundário longo fica recolhido (`detHTML`), nunca antes da ação principal. O texto do dia não vem depois de aviso ou explicação.
   **Estados vazios e carregamento:** `vazioHTML(titulo, frase, acao, mini)` → `.vazio` (ornamento ❦ de ouro `aria-hidden`, título em Cormorant, uma frase, no máximo um botão; tom gentil, nunca cobrança; `.mini` é a variante em linha; campos de formulário vazios não levam `.vazio`, o próprio campo já é o estado vazio). `esqueletoHTML(n)` → `.esqueleto` (`role="status"`, `aria-busy`, `.sr` "Carregando…"; barras `--surface-pressed` com a altura da linha, pulso de opacidade 1→.55 em 1,2s, sem gradiente; sem animação em `prefers-reduced-motion`). Os dois helpers ficam em `formacao.js`.
   **Interação:** `:hover` só dentro de `@media (hover:hover) and (pointer:fine)`; `:active` troca o fundo para `--surface-pressed` (sem transform; `-webkit-tap-highlight-color: transparent`); transições de 150ms só em cor, fundo e borda; `:focus-visible` com anel de 2px `--focus` (≥ 6:1) em tudo, com `outline-offset` negativo dentro de barras, folhas, `.seg` e calendário. Em 320px a folha do Rosário alarga 14px para caber sete alvos de 44px.
   **Fase 4 (stp-v28):** **Abertura da Missa** (`.mcabeca` dentro de `heroHTML` em faixa): o nome do dia primeiro (`h1` de 27 a 40px), latim em itálico, uma linha de dados (cor · classe · santo)
   e a data escrita por extenso ("domingo, 27 de dezembro"), que é um `<label class="mdata">` com o `<input type="date">` real por cima, transparente (toque abre o seletor; teclado e leitor de tela usam o input,
   com `aria-label` de data completa). `ajustarData()` abrevia ("seg., 28 de dezembro") só se não couber. "Voltar a hoje" e "Ir ao domingo" (`.mir`) só existem quando levam a algum lugar. Depois de mudar o dia o foco
   volta ao botão usado e `anunciarDia()` avisa o leitor de tela. A faixa do app (`.top`) toma a cor da Missa mostrada (`data-cor` no próprio `.top`, tirado em `rota()`). `.mslim` é a linha fina fixa com o nome do dia (aparece quando o topo sai da tela;
   `scroll-padding-top` já conta com ela). **Tipografia de livro:** as fontes hospedadas **não têm** `smcp`, `c2sc`, `onum` nem `lnum` (GSUB só com liga, locl, kern, frac, tnum, pnum…); os algarismos já saem em estilo antigo
   por padrão e os versaletes (`font-variant-caps: all-small-caps`) são os sintetizados pelo navegador (~0,7 do corpo): por isso as regras com versaletes usam corpo de 18,5px, para a maiúscula ficar com 13px ou mais. Não prometer "versalete verdadeiro".
   Latim com `lang="la"` **precisa** de `font-feature-settings:"locl" 0` (a EB Garamond troca u por v em latim: "Dvm"). **Capitulares** (`.capitular`, `initial-letter` com float de reserva, cor `--text-accent`) abrem Intróito, Coleta, Epístola, Evangelho, Ofertório,
   Prefácio e Comunhão (latim e português; Intróito e Evangelho em 3 linhas), só se o texto começar por letra, não por marca (℣ ℟ S. M.). `text-wrap: pretty` no texto; sem justificado (as colunas são estreitas).
   **Rosário:** gravura do topo mais baixa em retrato (`25svh`), **galeria** `.galeria` (gravuras sobre passe-partout em fila com `scroll-snap`; em tablet, cinco colunas) antes do texto de cada mistério. **Visor de gravuras** (`abrirVisor`/`fecharVisor`, `.visor`):
   toque na gravura do topo (`.ver-cobre`, botão transparente sobre a figura), na galeria ou no Rezar abre a imagem em tela cheia sobre `--mat`, com crédito, pinça, toque duplo, arrastar, roda, botões de ampliar e reduzir, teclado (+ − 0 e setas) e Esc;
   empurra uma entrada no histórico como o Rezar (`popIgnorar` evita que o `history.back()` do próprio visor feche o Rezar) e devolve o foco a quem abriu. **Página final do Rezar** (`pintarFimRezar`): depois do último passo, ❦, Sub tuum praesidium (texto de `ORACOES.subtuum`) e um só botão
   "Voltar ao Hoje"; sem contagem nem elogio. **Transições** (`movimento.js`, `movimento.css`): `rota()` chama `MOV.tela(mudou, trocar)`. Abas vizinhas passam de lado, na ordem da barra; subtela aprofunda e Voltar desfaz ao contrário;
   o texto que sai chega a zero (110ms) antes de o outro entrar (260ms), nunca dois textos sobrepostos; o pano da cor dissolve no lugar e a mesma gravura vai de uma tela à outra. Seletores `.seg`, dias, meses e saltos de Orações são reconhecidos no clique, sem gancho.
   Os nomes `mov-*` entram por JavaScript só durante a passagem (nunca pôr `view-transition-name` fixo no CSS, nem na vista inteira: vira bloco contenedor de `position:fixed`). Medir tudo antes de nomear. Com movimento reduzido, troca direta; sem View Transitions, só a tela nova entra. **Formação:** título numa linha, seletor de idioma do Catecismo dentro da folha "Pergunta do dia" (`.cab-idioma`), "Sobre esta edição" no fim da parte.
   **Tablet (≥ 768px):** Hoje (`.duas`/`.col`), Orações e Formação em duas colunas por CSS grid (folios `.larga` ocupam a linha toda); novenas e Missa ficam numa coluna. Sem abas no topo.

### 3.4 Visual da stp-v35 (vale sobre o que a seção 1 diz do topo do Hoje)

- **Topo do Hoje:** a gravura inteira em **moldura** sobre o pano do dia, sem `multiply`, degradê nem texto sobre o desenho (`TOPO_HOJE`: `'moldura'` ou `'sangrada'`). `ajustarTopo()` encolhe a gravura nos dias de nome longo, para o botão da oração caber em 390x844. O topo do Rosário e o do Jejum também são em moldura.
- **Rezar** abre com a Coroação (`glorioso-5`); sem gravura, o emblema, com `--gold-mat`. **Missa:** a Crucifixão de Dürer (`doloroso-5`) antes do Cânon.
- **Aberturas** (`aberturaHTML`): vinhetas de traço originais em Orações, Formação, Bíblia e Devoções. **Via Sacra:** folha de estampas. **Riscado** só em tarefa feita. Em Devoções, a Via Sacra vem primeiro.
- **Rezar a ladainha** (`ladainha.js`, `ladainha.css`, `img/ladainha/00..56.jpg`): as 56 gravuras dos irmãos Klauber (1758, domínio público, https://archive.org/details/wotb_8129823), uma por invocação (`LAD_MAPA`); cinco invocações que o livro não traz usam o frontispício. `img/tempos/imaculada.jpg` é a prancha *Mater inviolata* da mesma série; a legenda diz o título real.
- Gravura nova ou trocada: `node tools/gravuras/montar.js` (refaz `data/gravuras.json`) e aumentar `VERSAO`.

### 3.5 Ícones (`icones.js`, `icones.css`)

- **Uma só família**, original: grade 24x24, traço 1,5 (1,3 a 28px), ponta quadrada, sem preenchimento; cada ícone tem traço e um **realce** (a chama, a cruz, a hóstia) em `--ic-a`. Vale sobre o que a seção 1 diz dos ícones da barra ("Mais" agora são quatro losangos em cruz; o terço é um laço de contas em gota, para não parecer ♀; o cálice tem a hóstia radiante, para não parecer um boneco).
- `ICONE('nome')` devolve o SVG; `ICONE.sinal('J')` os sinais miúdos do Calendário (grade 12, 13px: escudela = jejum, espiga = Têmporas, vela = vigília, cruz = guarda, chama = novena). O nome por extenso continua no `aria-label` do dia; a legenda curta sob a grade mostra só os sinais do mês.
- Os ícones entram por um `MutationObserver` em `main` (função `telas()`), antes da pintura: para pôr um ícone novo, acrescentar a linha lá, sem mexer nos modelos das telas. Sempre ao lado do texto e com `aria-hidden`; nunca dentro do texto de oração.

### 3.6 Iniciais filigranadas e grafia (`iniciais.js`, `iniciais.css`)

- **Inicial iluminada** (`.ini` dentro de `.ini-on`): letra Cormorant em `--text-accent` sobre volutas de pena em `--gold`, num quadro. O resto da palavra fica em letra comum (em versaletes, "M" + "EU Deus" se lia como erro). Só em Intróito, Evangelho, Prefácio e Cânon, na primeira oração de cada parte de Orações, na meditação e na página final do Rezar. Nas outras partes fica a `.capitular` simples: não espalhar a inicial, ou a hierarquia some.
- O desenho é um `<i aria-hidden>` **sem texto**; a primeira letra verdadeira continua no texto com corpo zero (`::first-letter`). Leitor de tela, cópia e busca recebem a palavra inteira. Desenho gerado: `python3 -I tools/iniciais/gerar.py` (não editar à mão o bloco `gerado:`).
- `iniciais.js` observa as telas (`MutationObserver`) e age antes da pintura; quem redesenha por `innerHTML` não precisa chamar nada.
- **℣ ℟ ❦** vêm de `fonts/eb-garamond-marcas.woff2` (`tools/iniciais/marcas.py`). Linha que abre com ℣ ou ℟ leva `.ln-vr` (recuo pendente).
- **Orações:** filete duplo de ouro e título de 36px só no começo de cada parte; entre as orações, espaço e capitular, sem ✠. **Catecismo:** número na margem, sem caixa.

### 3.7 Ornamentos (`ornamentos.js`, `ornamentos.css`; nome exposto `ORNA`)

- Um observador veste as telas depois de desenhadas e antes da pintura: não muda texto, ordem nem foco. Carrega **antes** do script principal. Se falhar, a tela fica como era. Tudo `aria-hidden`.
- **Aberturas** (`VIN`, 240x72): Calendário (roda do ano, sol e lua), Novenas (Espírito Santo com nove raios, At 1,14), Via Sacra (Cruz, lança e cana da esponja), Consciência (chaves, Mt 16,19; só depois do véu), Preferências (oratório de casa), Caminhos (vieira e bordões), Busca (candeia, Lc 15,8), Coroa das Sete Dores (Lc 2,35), Partituras. As antigas continuam em `VINHETA`/`aberturaHTML`.
- **Motivo do tempo** (`MOT`, 96x48; `motivoDe(L)`): no divisor do Hoje, no fim da Manhã e da Noite e no fecho de página. Advento, vara de Jessé; Natal, presépio; Epifania, estrela; Septuagésima e Quaresma, espinhos (Gn 3,18); Paixão, coroa de espinhos e cravos; Ramos, palmas; Páscoa, círio; Pentecostes, sete línguas de fogo; depois de Pentecostes, videira e espigas. A festa que dá nome ao dia vem antes: Nossa Senhora, lírio; mártires, palmas e coroa; defuntos, monograma de Cristo com alfa e ômega; Cristo Rei; Sagrado Coração. No máximo dois por tela.
- **Moldura do topo** (`moldura(w,h,grau)`): 3ª e 4ª classe, filetes cruzados; 2ª classe e domingos, losango; 1ª classe, flor-de-lis e cruz. No roxo não há flor-de-lis e no preto fica a mais simples (`grauDe`). Fica fora do passe-partout e acompanha `ajustarTopo()`.
- **Fechos:** ❦ da fonte virou florão desenhado; o fim do terço e da Coroa traz o monograma de Maria entre lírios. Entre duas orações, só um filete curto (sem ✠). O véu da Consciência é a capa de um livro, sem nada que diga o que há dentro.
- **Índice de Orações** (`#orSaltos`): duas colunas com filetes (quatro a partir de 600px), linhas de 44px; as Partituras são a oitava linha.
- Cor de fundo que uma peça precisa cobrir: `--orna-papel` (folha, estado vazio).

### 3.8 Acessibilidade e navegação (`acesso.js`, `acesso.css`)

- **Voltar ao topo:** na Missa, botão na barra do polegar (`.ac-mtopo`) e a linha fina `#mSlim`, que é botão com nome. Nas outras telas, flutuante um quadrado só com o ícone (alvo 44px, desenho 36px), só em página de 4 alturas ou mais, depois de ~2 telas, ao subir, e some em 2,5 s. Tocar na aba ativa ou na faixa do alto também sobe.
- **Índice das páginas longas:** link "Índice desta página", à esquerda no começo (Preferências, Devoções, Jejum, Formação); folha como a da Missa; as partes são as `.folio`/`.secao` com título.
- **Menos movimento:** `html[data-calmo="1"]`. O CSS zera animações e view transitions; `matchMedia('(prefers-reduced-motion: …)')` passa a responder pela preferência. Código novo só precisa consultar o `matchMedia` como sempre.
- **Preferências > Leitura e acessibilidade:** `calmo`, `contraste` (`data-contraste`), `entrelinha` (`data-entre`), `topoBotao` (`d`, `e`, `nao`), mais letra e tema.
- **Deitado (altura ≤ 500px):** ao descer saem as abas e a linha fina (`html.ac-descendo`).

### 3.9 Luz, gravuras e dias fortes (`luz.js`, `luz.css`; folha e script por último)

- `data-grau` no `<html>`: **solene** (1ª classe em branco ou vermelho: gravura maior e galão, filete duplo no pé do pano), **luto** (paramento preto: moldura sem ouro) e **despojado** (Sexta-feira Santa e Sábado Santo até as 18h: nenhum ouro no app inteiro).
- **Recusado:** pano de ouro como fundo nas festas (princípio 7: ouro só em ornamento) e "luz da hora" no pano (falseava a cor litúrgica).
- Gravuras surgem por opacidade só quando demoram mais de 90 ms; se falham, nada fica preso. A entrada do terço e da Via Sacra é em ordem: papel, gravura, texto; o primeiro toque termina a entrada.
- Gravura do dia: *A Última Ceia* (`ceia`) na Quinta-feira Santa e em Corpus Christi; a XIV estação (`sepulcro`) no Sábado Santo. Via Sacra em tela cheia abre com "Cristo carrega a Cruz" e fecha com a Crucifixão (Dürer); a vinheta só aparece se a gravura faltar.
- **Calendário:** cor do dia em losango; domingo e dia de guarda em vermelho. **Jejum:** "Sem jejum" no lugar de "Dia comum".
- **Texto que continua abaixo** no Rezar e na Via Sacra esmaece (`toque.css`): é a única exceção à regra de gradiente só no pé da gravura.

### 3.10 Arrastar para trocar de seção (`arrasto.js`, `arrasto.css`)

- A ordem é a da barra: Hoje, Missa, Rosário, Orações, Mais. Fica de fora onde o dedo já faz outra coisa: tela cheia, folhas, campos, listas que correm para o lado, telas de dentro e os 22px de cada beirada (gesto de voltar do telefone).
- **A página que se lê não se mexe.** A vizinha entra por cima (`.arr-folha`, a própria `section.view`, ainda `hidden`), do tamanho da janela, presa ao dedo, já no ponto da rolagem em que vai ficar e com uma cópia da faixa do topo. Assentada, ela é igual à tela que fica: a troca não se vê. Não voltar a deslocar a página inteira (stp-v51): numa página de dezenas de telas o telefone engasga e sobra um vazio ao lado.
- A rota só muda quando a folha assenta (`trocar`: `pushState`, `MOV.arrastar`, `rota()`, evento `arrasto` no lugar do `hashchange`). Outro toque apressa a chegada, para arrastos emendados; o Voltar do telefone desiste dela.
- Passa de seção quem anda 26% da largura (até 110px) ou dá um peteleco; voltar o dedo desiste. "Mais" abre a folha de sempre, com aviso na beirada. Com menos movimento, nada desliza: a troca é direta ao soltar.
- `touch-action: pan-y` no `.wrap` deixa a rolagem com o navegador. Caixa com `overflow:auto` que não corre de verdade precisa repetir a regra (foi o caso de `.cal-scroll`). Área nova pode sair com `data-sem-arrasto`.
- Regra `::view-transition-*` sempre presa a `html`: sozinha, o navegador a testa em cada elemento da página.
- Classe nova no `<html>` durante o gesto refaz o estilo da página inteira: pôr na barra. O espaço sob a faixa do topo é `--folga-top`.

### 3.11 Menus (`menus.css`)

- **Folha "Mais":** grade de ícones de traço com nome, em grupos curtos ("O ano da Igreja", "Rezar", "Vida interior", "Estudo"); Buscar em largura inteira no alto, Preferências embaixo. Tudo à vista em 390x844; a partir de 600px os grupos vão em duas colunas; em 320 e deitado pode rolar. Item novo: `li` no `index.html` e o ícone no mapa `MAIS` de `icones.js` (chave = o hash inteiro, ex.: `devocoes/viasacra`).
- **Letra grande nos menus** (`menus.css`): o passo de "Tamanho da letra" também aumenta barra de baixo, folha "Mais", faixa do topo e barra da Missa, por `--lm` (1,07 / 1,14 / 1,2) com teto em vw. Na barra da Missa em 320px fica em 14px (não há largura para crescer).
- **Aviso falso do axe na Missa em Vigília** (`.vr` e capitular sobre `#cbc2ae`): o fundo é o passe-partout (`--mat`) da prancha `.prancha-ver.m-leve`; com `content-visibility:auto` o axe mede o texto fora da tela como se a prancha estivesse por baixo. Rolado até a vista, ou sem o `content-visibility`, não há aviso. Não mudar cor por isso.
- **Ajustes de tablet** (`tablet.css`): numa grade de duas colunas, folha sozinha entre duas `.larga` também ocupa a linha toda (Catecismo: "Pergunta do dia" e "Buscar").

### Leitor de tela (`leitor.js`)

- Um `MutationObserver` acerta todas as telas antes da pintura: `lang="la"` em `.la`, `.mla`, `.canto-txt`; ℣ ℟ ✠ S. M. em `.vr` são ditos por extenso (o sinal fica `aria-hidden`), aos poucos, com o aparelho folgado, para não pesar na abertura da Missa; `span.rubrica` que abre seção vira título de nível 2; foco volta ao botão usado quando a tela se redesenha. Tela nova não precisa chamar nada.
- Área de texto que se toca para avançar nunca é `role="button"`: o botão engole o texto. Use `role="region"` com nome, e botões de verdade para avançar e voltar.
