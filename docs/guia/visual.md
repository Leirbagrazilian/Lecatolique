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
   "Voltar ao Hoje"; sem contagem nem elogio. **Transições:** `rota()` usa `document.startViewTransition` só ao trocar de aba (140ms saindo, 240ms entrando, opacidade e deslocamento de 10px; de Hoje para a Missa, de lado); só o primeiro filho da vista leva
   `view-transition-name` (o nome faz do elemento um bloco contenedor de `position:fixed`, então nunca pode ficar na vista inteira); sem suporte ou com `prefers-reduced-motion`, troca direta. **Formação:** título numa linha, seletor de idioma do Catecismo dentro da folha "Pergunta do dia" (`.cab-idioma`), "Sobre esta edição" no fim da parte.
   **Tablet (≥ 768px):** Hoje (`.duas`/`.col`), Orações e Formação em duas colunas por CSS grid (folios `.larga` ocupam a linha toda); novenas e Missa ficam numa coluna. Sem abas no topo.

### 3.4 Visual da stp-v35 (vale sobre o que a seção 1 diz do topo do Hoje)

- **Topo do Hoje:** a gravura inteira em **moldura** sobre o pano do dia, sem `multiply`, degradê nem texto sobre o desenho (`TOPO_HOJE`: `'moldura'` ou `'sangrada'`). `ajustarTopo()` encolhe a gravura nos dias de nome longo, para o botão da oração caber em 390x844. O topo do Rosário e o do Jejum também são em moldura.
- **Rezar** abre com a Coroação (`glorioso-5`); sem gravura, o emblema, com `--gold-mat`. **Missa:** a Crucifixão de Dürer (`doloroso-5`) antes do Cânon.
- **Aberturas** (`aberturaHTML`): vinhetas de traço originais em Orações, Formação, Bíblia e Devoções. **Via Sacra:** folha de estampas. **Riscado** só em tarefa feita. Em Devoções, a Via Sacra vem primeiro.
- **Rezar a ladainha** (`ladainha.js`, `ladainha.css`, `img/ladainha/00..56.jpg`): as 56 gravuras dos irmãos Klauber (1758, domínio público, https://archive.org/details/wotb_8129823), uma por invocação (`LAD_MAPA`); cinco invocações que o livro não traz usam o frontispício. `img/tempos/imaculada.jpg` é a prancha *Mater inviolata* da mesma série; a legenda diz o título real.
- Gravura nova ou trocada: `node tools/gravuras/montar.js` (refaz `data/gravuras.json`) e aumentar `VERSAO`.
