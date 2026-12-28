# Sub Tuum Praesidium — guia para o Claude Code

App pessoal do Gabriel para viver a fé católica segundo a Tradição.
Nome tirado da oração mariana mais antiga: *Sub tuum praesidium* ("À vossa proteção recorremos").

Este arquivo é a fonte da verdade para qualquer sessão do Claude Code que continue o projeto.
Leia tudo antes de mexer no código.

---

## 1. Princípios (não quebrar)

1. **Uso pessoal.** Um único usuário. Não há login, nem multiusuário, nem loja.
   **Só celular e tablet** (retrato e paisagem). Não há versão para computador: não criar abas no topo
   nem layouts pensados para desktop.
2. **Calendário tradicional.** A referência é o Missal Romano de 1962 (rubricas de 1960).
3. **Respeito pela situação do usuário.** O Gabriel frequenta a Missa nova com um pároco
   que ele considera muito bem formado e piedoso, porque não há Missa tradicional perto de casa.
   O app **nunca** deve pressioná-lo ou culpá-lo por isso. Ele complementa: Próprio tradicional
   do domingo em casa, comunhão espiritual, terço em família e idas ocasionais à Missa tradicional.
4. **Penitências moderadas e discretas.** Penitências maiores só com o confessor. O app sempre diz isso.
5. **Jejum só pela disciplina tradicional** (Código de 1917, com o jejum eucarístico de Pio XII, 1957). O texto do app diz que *segue* essa disciplina; nunca que ela "vale hoje".
   Decisão do Gabriel: **nenhuma regra da CNBB nem coluna de "lei atual"** (CIC 1983). Não reintroduzir.
6. **Não inventar citações** de pessoas reais (Dom Lefebvre, Pe. Paulo Ricardo, Pe. Leonardo Wagner).
   Para conteúdo deles, usar links de busca no YouTube ou textos verificados com fonte.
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

8. **Modo de trabalho (pedido do Gabriel): agilizar com subagentes.** Em trabalho grande, dividir desde o começo o que for independente entre subagentes
   em modelos mais baratos, cada um numa cópia própria e sem mexer nos mesmos arquivos, com um revisor em paralelo; quem coordena confere, junta, testa e publica.
   Não dividir tarefa pequena nem tarefa já no meio: custa mais e atrasa.
9. **Senha "salve Regina" (pedido do Gabriel).** Mensagem que seja só essa expressão, com ou sem aspas = executar a skill `salve-regina` (`.claude/skills/salve-regina/SKILL.md`): liga o enxame de agentes. A memória entre execuções fica em `docs/enxame/ESTADO.md`.

---

## 2. Tudo o que foi levantado na conversa

### 2.1 Pedidos e contexto do Gabriel

- Quer um app para se guiar na fé católica, com valores tradicionais.
- Contexto pesquisado: FSSPX, IBP (Instituto do Bom Pastor), Instituto Cristo Rei, FSSP e demais
  institutos Ecclesia Dei. Diferença central: a FSSPX tem posição crítica ao Concílio e à Missa nova;
  os institutos Ecclesia Dei estão em comunhão regular com a Santa Sé e reconhecem a validade da Missa nova.
  **Em 2026:** depois das consagrações de bispos sem mandato pontifício (1º de julho), a Santa Sé declarou a FSSPX em cisma;
  a declaração *Gravis vulneris* (dezembro) reafirma que os seus padres não absolvem nem celebram matrimônios validamente. A FSSPX não aceita.
  Fatos lidos na imprensa e na nota da FSSPX, não no documento integral. Pedido do usuário: "FSSPX com aviso": só a parte espiritual,
  sem polêmica, com o aviso de `pregAvisoHTML()`, em tom neutro.
- Escolha de modelo de IA: pensa em **Opus com esforço alto**. Recomendação feita: modelo híbrido.
  - `claude-opus-5-5` com esforço alto para direção espiritual e dúvidas doutrinárias complexas.
  - `claude-sonnet-5-5` ou `claude-haiku-5-5` para tarefas do dia a dia (liturgia do dia, orações, calendário).
  - Ancorar as respostas em fontes: Catecismo de São Pio X, Catecismo Romano (Trento), Suma Teológica.
- Referência de mercado: o app **Mapa do Católico** (Liturgia Diária, Terço guiado, Novenas, Bíblia em 365 dias).
- O app é **só para ele**.
- **Não há Missa tradicional perto de casa.** Continua frequentando a Missa nova; o pároco é muito bom.
- Quer **todos os tempos litúrgicos de sempre**.
- Quer **aviso quando a Quaresma se aproxima**.
- Quer saber **quando é dia de jejum, de abstinência de carne e de penitência**, com **sugestões de penitência**.
- Quer que o app **tire as dúvidas** sobre jejum e abstinência.
- Quer ser **guiado no que fazer a cada dia**.
- Quer uma **aba do terço em latim e em português**, com os **mistérios de cada dia**.
- No **rosário**, quer os mistérios com **explicação de cada meditação**.
- Quer **estética tradicional**, com **imagens de Maria** e **fundo com Nossa Senhora**.
- Quer **nomes de referência**: Dom Marcel Lefebvre, Pe. Leonardo Wagner (Administração Apostólica
  Pessoal São João Maria Vianney), Pe. Paulo Ricardo.
- Quer, **a cada dia, um tema de doutrina para meditar**, com **recomendações de vídeos no YouTube**.

### 2.2 O que "Dom Lefebvre" (interpretação) acrescentou

- O coração do app é a **Missa de sempre**: calendário de 1962 e o **Próprio de cada dia em latim e português**.
- **Doutrina clara**: Catecismo de São Pio X e Catecismo Romano de Trento, em perguntas e respostas.
- **Vida interior**: Santo Rosário, **exame de consciência** antes da confissão, **meditações de Santo Inácio**.
- **Localizar a Missa tradicional**: como não há perto, guardar a mais próxima e lembrar de ir de tempos em tempos.
- **Não ficar muito tempo sem confissão.**
- **Domingo em casa**: ler o Próprio do dia, fazer **comunhão espiritual**, **terço em família**.
- **Espaço para anotar dúvidas** e o que vive na oração, para levar ao confessor ou diretor espiritual.
- **Septuagésima**: três domingos antes da Quaresma, a Igreja já avisa (paramentos roxos).
- Marcar **Quatro Têmporas** e **vigílias**.
- Jejum: ~~lei atual e tradicional lado a lado~~ → depois o Gabriel decidiu: **só a disciplina tradicional**.
- Penitências **moderadas e discretas**; as maiores, **com o confessor**.
- **Quinze mistérios**: gozosos (segunda e quinta), dolorosos (terça e sexta), gloriosos (quarta, sábado e domingo).
- O que faltava:
  - **Ritmo do dia**: oração da manhã e da noite; **Angelus às 6h, 12h e 18h** com aviso discreto.
  - **Santo do dia** segundo o calendário tradicional.
  - **Leitura espiritual**: um capítulo da *Imitação de Cristo*.
  - **Consagração total a Nossa Senhora** (São Luís de Montfort), com os **33 dias de preparação**.
  - Acompanhar **primeiras sextas-feiras** e **primeiros sábados**.
  - **Reinado Social de Nosso Senhor Jesus Cristo**: a fé na família, no trabalho e na sociedade.
  - **Rezar todos os dias pelos sacerdotes**, a começar pelo pároco.

---

## 3. O que o protótipo (`index.html`) já faz

HTML + CSS + JavaScript puro, sem bibliotecas, já como **PWA** instalável:

- `index.html` — o app inteiro.
- `manifest.json` — nome, cores e ícones para instalar no celular.
- `service-worker.js` — cache para funcionar sem internet. **Ao mudar qualquer arquivo, aumente `VERSAO`.**
- `data/oracoes.json` — orações maiores, carregadas sob demanda (`carregarOracoes()`) e no precache do service worker: preparação e ação de graças, ladainhas, Completas do domingo (com as quatro antífonas marianas) e bênção da mesa. Linhas `[tipo, latim, português, resposta latim, resposta português, condição]`. **Latim copiado sem alterações** do Divinum Officium (MIT) e da Wikisource latina (domínio público); português = tradução de apoio do app. Nunca escrever latim de memória: o que não tem fonte fica de fora; o mesmo vale para `ORACOES` no `index.html`: a oração de Fátima vem da Wikisource latina (*Oratio Fatimae*, copiada sem alterações), e o ato de contrição e *São José, guarda das virgens* ficam **só em português** (o latim antigo não tinha fonte). O ato de contrição da aba Consciência > Confissão usa o mesmo texto de `ORACOES.contricao`. Salve-Rainha e Pai Nosso têm um só texto em português, igual em `ORACOES` e nas Completas (*Oratio S. Thomæ ante Missam* e *Oratio S. Ambrosii* não entraram).
- `biblia.js` + `biblia.css` + `data/biblia.json` — **Bíblia em um ano** (`#biblia`, em "Mais"; atalho discreto no Hoje quando há plano em andamento, `bibHoje`). O app não traz texto bíblico. Três planos, progresso em `biblia:<id>` = `{ini, lido, ult?}` (o plano segue quem lê, não o calendário: dia N = próximo não lido; nada de atraso, dias perdidos ou sequência): `historia` (365 dias, três leituras por dia: *História da salvação* em ordem de acontecimentos, *Novo Testamento* com os Evangelhos espaçados, *Salmos e Sabedoria* com os Salmos duas vezes), `ano` (**Ordem da Bíblia**, o plano canônico antigo de `bibPlano('ano')`, mantido para quem já começou; sem escolha, `bibPlanoAtual()` abre o plano que a pessoa já tem) e `evangelhos` (90 dias). Os capítulos longos do NT são lidos em partes que começam numa cena, parábola ou discurso (`CORTES_NT` no gerador), nunca por contagem de palavras. Sem plano começado, o Hoje convida só de 26/12 a 10/1. `data/biblia.json` é gerado por `node tools/biblia/gerar_plano.js <DRC.json>` (palavras e versículos por capítulo da Bíblia Douay-Rheims/Challoner, domínio público, de `scrollmapper/bible_databases`, MIT; só números, nunca o texto) e traz as faixas em unidades (capítulo, v1, v2, palavras) e os 365 cortes, equilibrados em palavras (recozimento com semente fixa); capítulos do NT e o Salmo 118 podem ser lidos em partes por versículo. Páginas = palavras do dia ÷ palavras da Bíblia × páginas da edição (`bibEd`/`bibPag`; valores iniciais de livrarias: Ave-Maria 1632, Matos Soares 2096, Jerusalém 2208, editáveis); minutos a 200 palavras por minuto, sempre "estimativa". Em Formação > Leituras ficou só uma entrada que leva a `#biblia`; "Minha Bíblia" (`minhaBiblia`) agora se escolhe lá. Testes em `tools/testes/biblia.js`.
- `formacao.js` — Formação e Preferências (carregado antes do script principal; só declarações). Tabela de capítulos da Bíblia, catálogo de livros, trilhas, fichas, Catecismo, cópia de segurança.
- `pregacoes.js` — Pregações (`pregacoesHTML`, `pregDoDia(d)`, `pregConvite(el, d, minimo)` usado no Hoje e na Missa) e lembretes `.ics` (`lembretesICS(quais, hoje)`, `entregarArquivo`, também usado pela cópia de segurança).
- `data/pregacoes.json` — 85 **resumos redigidos para o app** (48 publicados pela FSSPX no Brasil, muitos deles de santos e papas; 37 da FSSP), com autor, data e link. Nunca copiar o texto das páginas: o repositório é público. Campos e chaves de data no cabeçalho de `pregacoes.js`. Fato, nome ou data nova só depois de conferir na página.
- `data/catecismo.json` — Catecismo Maior de São Pio X: `{n, parte, capitolo, sezione, domanda, risposta}` (italiano) e, quando traduzido, `{parte_pt, capitulo_pt, secao_pt, pergunta, resposta}`. Cabe no pré-cache do service worker (menos de 1,5 MB).
- `cartao.js` + `cartao.css` — carregados **depois** do script principal. (1) **Cartão do dia** (botão "Cartão do dia" no pé do Hoje, antes do crédito da gravura; e "Cartão para compartilhar" em cada mistério da lista do Rosário): figura 1080x1350 em canvas, santinho de missal (pano da cor litúrgica com trama, folha de papel com moldura de rubrica e ouro, painel de pano com raios, gravura em tom único sobre passe-partout, título em Cormorant, crédito, "Sub tuum praesidium" no pé; sem gravura, o emblema da Imaculada). `desenhar(spec)` espera as fontes hospedadas (`document.fonts.load` com o texto) antes de desenhar; `cartaoDesenhar(dt)` e `cartaoMisterioDesenhar(set, m)` ficam em `window` para testes. **Nada pessoal entra no cartão**: o trecho do cartão não lê `store` (tools/testes/letra.js confere). Prévia em `<dialog class="sheet">`, depois `entregarArquivo` (navigator.share com arquivo se `canShare`, senão download). (2) **Tamanho do texto**: `store` `letra` (0 a 3, padrão 0), controle A−/A+ em Preferências e na folha Opções da Missa; `data-letra` no `<html>` vem do `<head>` antes da primeira pintura; o CSS multiplica `--t-xs…--t-xl` por `--ls` só em Missa, Orações, Novenas, Rosário, Formação e no modo Rezar (os controles, barras e folhas repõem os valores de `:root`, literais que o teste confere; nenhum passo diminui o texto). (3) **Armazenamento**: `navigator.storage.persist()` pedido uma vez (`persistPedido`, só do aparelho, em `COPIA_LOCAIS`) depois da primeira gravação de algo do usuário (`store.set` embrulhado; ver `GRAVA_ALGO`); em Preferências, uma frase com o estado, ao lado da cópia de segurança. Os blocos entram nas telas por um `MutationObserver` em `<main>` (`injetar`, idempotente): **não há ganchos em `index.html` além do `<link>`, do script do `<head>` e do `<script>`**.
- `fonts/` — fontes **hospedadas** (nada de Google Fonts): EB Garamond (normal 400–500 e itálico 400) e Cormorant Garamond (500–600), fontes variáveis em woff2, só latim e latim estendido (`unicode-range`), `font-display: swap`; licenças SIL OFL em `OFL-*.txt`. Os `@font-face` ficam no começo do `<style>` do `index.html` e os 6 arquivos (~300 KB) estão no precache. Não voltar a usar CDN de fontes.
- `icons/` — `icon.svg` (fonte) e PNGs 180/192/512 + maskable 512, gerados a partir do SVG.
  `icons/atalho-*.svg|png` (missa, rosario, oracoes, calendario): ícones de traço dos `shortcuts` do `manifest.json` (Missa de hoje `#missa`, Rezar o terço `#rosario/rezar`, Orações, Calendário; abrem direto de uma partida a frio). `img/instalar/*.jpg`: capturas do `screenshots` do manifesto (estreitas 780x1688 e largas 1180x820; fora do precache de propósito).
- `img/` — opcional: `imaculada.jpg` (pintura em domínio público) para o frontispício.
- `img/misterios/` — gravuras dos mistérios do Rosário, só em **domínio público**: `<id>.jpg` com ids `gozoso-1`…`gozoso-5`, `doloroso-1`…`doloroso-5`, `glorioso-1`…`glorioso-5` (mesma ordem de `MISTERIOS`).
  `img/misterios/creditos.json` é a lista das gravuras disponíveis (hoje as 15: Dürer, *Vida da Virgem* e *Pequena Paixão*; Wierix, Assunção; todas do Wikimedia Commons, em domínio público), um item por arquivo: `{ "id": "gozoso-1", "artista", "titulo", "data", "licenca", "url" }` (url = página de origem, ex. Wikimedia Commons).
  Só os mistérios listados mostram imagem e linha de crédito; os demais mostram o emblema gravado. As imagens não entram no precache: o service worker as guarda em `stp-gravuras`. Ao adicionar uma gravura, liste-a no `creditos.json` com todos os créditos, rode `node tools/gravuras/montar.js` e aumente `VERSAO`.
  Na lista "Os cinco mistérios" do Rosário, cada mistério com gravura mostra uma miniatura quadrada de 64px (`pintarMiniaturas`).
- `img/tempos/` — gravuras dos tempos e festas, para o frontispício do Hoje, **só em domínio público** (Wikimedia Commons; conferir a licença na página do arquivo antes de usar). `<id>.jpg` de ~800px (< 150 KB) e `img/tempos/creditos.json` no mesmo esquema do dos mistérios (`{ id, artista, titulo, data, licenca, url }`, títulos em português). **Só as gravuras novas ficam aqui:** onde já havia gravura de mistério que serve, `gravuraDoDia` aponta para `img/misterios/` (Advento e Anunciação → `gozoso-1`, Natal → `gozoso-3`, Purificação → `gozoso-4`, Paixão e Semana Santa → `doloroso-5`, Páscoa → `glorioso-1`, Ascensão → `glorioso-2`, Pentecostes → `glorioso-3`, Assunção e demais festas de Nossa Senhora → `glorioso-4`). Ids próprios: `epifania`, `tentacao` (Septuagésima e Quaresma), `sermao-montanha` (depois de Pentecostes), `cristo-rei`, `todos-santos`, `defuntos` (hoje as 7 do `creditos.json`, com a `imaculada`: Dürer, Schnorr von Carolsfeld e Doré, todas do Wikimedia Commons). `imaculada` é a prancha *Mater inviolata* dos irmãos Klauber (ver 3.4). Só as gravuras que constam no `creditos.json` aparecem; sem crédito listado, o Hoje mostra o emblema.
  `gravuraDoDia(d)` (em `index.html`, logo depois de `diaLiturgico`) devolve `{ src, cred, id }` ou `null`: olha primeiro a festa (Cristo Rei, Ascensão, Pentecostes, santoral por data e festas de Nossa Senhora) e depois o tempo (`tempo(d).id`). Os créditos vêm de `CRED` (mistérios) e `CRED_T` (tempos), carregados por `carregarCreditos` e `carregarCredTempos`. As imagens não entram no precache; o service worker as guarda em tempo de execução, como as dos mistérios.

Para testar localmente: `python3 -m http.server` na pasta e abrir `http://localhost:8000`
(o service worker não funciona abrindo o arquivo direto com `file://`).
**Publicado** no GitHub Pages a partir da branch padrão: https://leirbagrazilian.github.io/Lecatolique/ (cada push publica sozinho, em um ou dois minutos).

**Armazenamento (`store`):** `store.get(k, d, validador)`, `store.arr`, `store.obj`, `store.iso` (data ISO real ou `''`, nunca "NaN dias") e `store.notas()` (Caderno: valor corrompido não quebra a tela; a cópia crua fica em `stp:notas:corrompido`, que nunca é apagada). Use sempre estes leitores quando esperar lista, objeto ou data. **Chave nova = linha nova em `COPIA_CHAVES` ou `COPIA_FAMILIAS` (`formacao.js`)**, com validador: é a tabela da cópia de segurança, e o arquivo restaurado é entrada não confiável. Fora da cópia: `imgImaculada` e `ultimaCopia` (`COPIA_LOCAIS`).
**Poda de chaves por dia** (`podarChavesDiarias()`, ao abrir o app; sem histórico): ficam só hoje e ontem de `roteiro:<ISO>`, `pureza:<ISO>`, `medRes:<ISO>` e `exPartDia:<ISO>`; `domingo:<ISO>` guarda a data do domingo da semana, então fica de ontem em diante. Notas, estante, trilhas, preferências e tudo que não tem data **não** são podados. Ao criar outra chave por dia, inclua a família na poda e nesta lista.
**Service worker:** o app é servido só do cache da versão em uso (sem revalidar: arquivo novo nunca entra no cache antigo; **sem aumentar `VERSAO` a mudança não chega a ninguém**). A versão nova não faz `skipWaiting` sozinha; o app mostra a linha "Nova versão disponível — tocar para atualizar" (`#swNovo`) e o toque manda `ATIVAR` (ou `ATUALIZAR`, se o service worker novo já ativou porque o app foi fechado) e recarrega; até o toque vale a versão anotada no cache `stp-estado`.
**Gravuras:** cache `stp-gravuras`, sem versão. `data/gravuras.json` (gerado por `node tools/gravuras/montar.js`; rode ao mexer em `img/`; `tools/testes/gravuras.js` confere) traz caminho, tamanho e impressão: gravura que mudou é baixada de novo (a antiga serve sem internet até lá), a que saiu é apagada. Preferências → "Sem internet" (`gravuras.js`) guarda todas; a escolha fica em `gravurasGuardar` e o que faltar continua na próxima abertura. `VERSAO` (service-worker.js) e `APP_VERSAO` (index.html) devem ser iguais; `imgImaculada` no `store` guarda o resultado da sonda de `img/imaculada.jpg` por versão (sem 404 a cada carregamento).

**Com o app aberto:** `atualizarHora()` (a cada 30s e na volta ao app) mantém o Hoje em dia: na virada da hora `horaDoHoje()` troca só o texto do bloco `.agora`, o "Próximo" do Angelus e o atalho do terço (escondido quando a oração do momento já é o terço), sem redesenhar nem rolar; na virada do dia o Hoje é redesenhado (as outras telas, só na volta ao app). O rascunho do Caderno fica em `sessionStorage` (`stp:rascunho`) até guardar. Créditos de gravura que falham não são memorizados (`lerCreditos` devolve `null`). `rota()` fecha qualquer `<dialog>` aberto. No Hoje, "Próximas datas" mostra uma e recolhe as outras, e os vídeos do tema ficam recolhidos.

**Navegação:** só a **barra inferior**, em qualquer tamanho de tela (o cabeçalho rola junto com a página, não é fixo; o modo Rezar empurra uma entrada no histórico, então o Voltar do Android o fecha e o ✕ volta uma entrada): Hoje, Missa, Rosário, Orações
e **Mais** (abre uma lista com Calendário, Jejum, Devoções, Consciência, Caderno e Mestres).
Ao trocar de seção, a página volta ao topo; **exceção:** a Missa volta ao trecho e ao modo em que se lia por 3h no mesmo dia (`missaLugar`), sem valer para "Ler o Próprio" (Hoje de domingo), que é de uma só visita.

| Aba (`#hash`) | Conteúdo |
|---|---|
| `#hoje` | **Frontispício** no topo: folio com a gravura do dia (`gravuraDoDia(d)`, ver `img/tempos/`) em largura total sobre passe-partout, filete de ouro, legenda em versaletes com o crédito (artista, título); sem gravura, o emblema da Imaculada, em tamanho grande; em paisagem a gravura fica à esquerda e o dia litúrgico à direita. Depois, dia litúrgico (1962), cor, classe, santo, tempo; avisos (Advento, Septuagésima, Quaresma, Têmporas); uma linha de aviso (`avisoDoDia`: véspera de jejum, dia santo de guarda amanhã, início de novena amanhã, Septuagésima em 7 dias, última confissão há mais de 30 dias; no máximo uma, sem a palavra "pecado"); "Dia santo de guarda" no cabeçalho do dia; jejum de hoje (disciplina de 1917); roteiro do dia com marcação, **agrupado em Manhã / Dia / Noite** em `<details>` (abre o período da hora atual; contagem "n de m"; `PERIODO_ITEM`; mesmas chaves `roteiro:<ISO>`) (inclui a novena em curso, com link); Angelus seguinte; tema de meditação + links do YouTube; capítulo da *Imitação*; penitência sugerida; intenção; próximas datas |
| `#missa` | **Missal de 1962** (ver seção 3.1): Missa do dia ou de qualquer data, latim / português / lado a lado, "Missa inteira" ou "Só o Próprio", rubricas; barra do polegar fixa (Latim / Português / Ambos, Índice, Opções em folhas de baixo; esconde ao rolar para baixo); Tríduo com o rito próprio. Antes de "Domingo em casa", bloco recolhível **"Preparação e ação de graças"** (atos de fé, esperança e caridade; *Gratias tibi ago*, *Transfige*, *Adoro te devote*, *Anima Christi*, *En ego*; sem notas de indulgência). Abaixo, "Domingo em casa": comunhão espiritual, Missa tradicional mais próxima (anotação), última confissão |
| `#rosario` | 15 mistérios com passagem bíblica, meditação e fruto; escolha do dia; latim / português / lado a lado; **modo "Rezar"** (tela cheia; em telas de até 700px de altura, retrato, a gravura encolhe para 34vh e o texto para 17px; só o Credo e a Salve-Rainha ainda rolam dentro da zona de toque; uma mão: toque na metade inferior avança, deslize para a direita volta; teclado; Wake Lock; gravura ou emblema do mistério ocupando a metade de cima (≈44vh, `object-fit: contain`, em paisagem à esquerda; título, passagem e fruto ficam no começo da metade de baixo, que é a zona de toque); losangos da dezena; dica na 1ª vez em `rosDica`); terço guiado passo a passo na página (78 passos, `passosTerco`, reaproveitado pelo modo Rezar); Preferências (`vibrar`, `clausulas` de Montfort, só em português, ambas desligadas por padrão); bloco "Como rezar o terço"; bloco "Meditação de 15 minutos" (método da Filoteia, temporizador silencioso de 10/15/20 min e resolução do dia em `medRes:<ISO>`, mostrada no Hoje como "Resolução de hoje"). Sem som, sem contadores. Depois do último passo há uma página final (ver Fase 4) |
| `#calendario` | Mês com cor litúrgica de cada dia e marcas de jejum (J), Têmporas (T), vigílias (V), dia santo de guarda (G) e novena (N); detalhe do dia, com "Missa obrigatória" nos dias santos de guarda e a novena em curso; lista dos dias santos de 1917 (cân. 1247) com a nota sobre transferências no Brasil |
| `#novena` | Lista das 8 novenas (`#novena`) e o texto de cada uma (`#novena/<id>[/<dia>]`): meditação do dia (texto do app, sem citações) e orações reaproveitadas de `ORACOES`; a do Espírito Santo traz a Sequência *Veni, Sancte Spiritus* lida do Missal (`Pasc7-0`) |
| `#jejum` | Disciplina tradicional (1917): dias, como jejuar, idades, jejum eucarístico, próximos dias de jejum, penitências |
| `#oracoes` | Manhã, Angelus/Regina Caeli (troca sozinho do domingo da Páscoa até o sábado depois de Pentecostes), noite com exame de consciência, marianas, defuntos, sacerdotes; **jaculatórias**; em blocos recolhíveis (de `data/oracoes.json`): **ladainhas** (Todos os Santos, Lauretana sem as invocações posteriores a 1962, Sagrado Coração, São José), **Completas de cada dia** (`completas.js`, ver 3.3; estrutura do Breviário de 1962: leitura breve, Confiteor, salmos 4, 90 e 133, *Te lucis*, *In manus tuas*, *Nunc dimittis*, *Visita*, bênção; a antífona mariana final troca por `tempo(d)`: Alma Redemptoris até 1/2, Ave Regina das Completas de 2/2 até a Quarta-feira Santa, Regina cæli no Tempo Pascal, Salve Regina no resto) e **bênção da mesa**. Nota única sobre indulgências (sem contagem de dias) |
| `#devocoes` | Consagração de Montfort (33 dias, com fases), primeiras sextas (9) e primeiros sábados (5), Reinado Social |
| `#consciencia` | Item "Consciência" (subtítulo "exame e pureza") do menu "Mais", com **véu de discrição** ligado por padrão (toque longo de 600ms abre; fecha ao sair da aba ou ao ir para segundo plano; preferência `veu`). Três partes em `.seg` (última escolha em `consParte`): **Exame** (redigido em português neutro quanto ao gênero, para servir também a mulheres; evitar flexões masculinas e só usar "(a)" quando inevitável; Geral, Namoro, Trabalho e estudos, Exame particular; marcas só em memória, "Levar ao Caderno" só quando o usuário toca; exame particular guarda só `exPart` e `exPartDia:<ISO>`, hoje e ontem), **Pureza** (todo o conteúdo antigo de `#pureza`, mesmas chaves, mais a Novena a São José em `novJose`) e **Confissão** (como se confessar, ato de contrição só em português, o mesmo de `ORACOES.contricao`, última confissão com a chave `ultimaConfissao` da aba Missa, preferência do véu). O título do navegador (`document.title`) nunca revela o tema. |
| `#pureza` | Rota antiga: redireciona para `#consciencia` com a parte Pureza aberta. Conteúdo da parte Pureza: seção discreta (nunca usar a palavra "pecado" no menu): abertura misericordiosa, botão "Em momento de tentação" (`.folio.alerta`, passos numerados + oração a São José), propósitos de hoje (checklist em `store` por data ISO, sem contador de dias nem registro de quedas), o que fazer após uma queda (doutrina precisa e sem alimentar escrúpulos: tentação não é pecado; pecado mortal exige matéria grave, plena advertência e pleno consentimento; na dúvida, perguntar ao confessor; contrição perfeita já e confissão em breve; Comunhão só depois de confessar quando há certeza de pecado grave; nota de que a seção não substitui o confessor), meios espirituais e práticos, penitência moderada, ajuda profissional, links de busca no YouTube e indicações de leitura (sem transcrever textos) |
| `#caderno` | Notas para o confessor / diretor espiritual |
| `#formacao` | Quatro partes em `.seg`: **Catecismo** (Catecismo Maior de São Pio X, 1905; `data/catecismo.json` carregado sob demanda; italiano + tradução de apoio; "Pergunta do dia" a partir de `catIni`, também item opcional do roteiro do Hoje; navegação por parte e capítulo; busca nos dois idiomas; o nº é do app, não o oficial; as perguntas de disciplina de 1905 que diferem do Código de 1917 — lista `CAT_DISC_1905` em `formacao.js` — trazem a nota "Disciplina de 1905; o app segue a do Código de 1917 (aba Jejum)", também como pergunta do dia no Hoje e na Formação); **Leituras** (estante que começa vazia e é editável, catálogo "Tenho este livro", livros próprios escapados, trilhas que só sugerem livros da estante, plano bíblico de 73 livros: Evangelhos em 90 dias e Bíblia em um ano); **Mestres** (21 fichas redigidas pelo app, sem citações); **Pregações** (85 resumos com sugestão do dia, trilhas, temas, origem e busca; `#formacao/pregacoes/<id>` abre um texto e fica no endereço, para o Voltar do telefone; "Para levar" pode virar a resolução do dia, `medRes:`; aviso nos textos da FSSPX; no fim, os links de busca no YouTube; nada da RCC). `#mestres` redireciona para cá |
| `#preferencias` | Estado de vida (`estado`: solteiro, namorando, casado, discernimento), tema, véu da Consciência, vibração no terço e **Cópia de segurança** (guardar e restaurar um arquivo `sub-tuum-AAAA-MM-DD.json`). Dados só no aparelho |

### 3.0 Via Sacra e Caminhos (`caminhos.js`, `caminhos.css`)

- **Via Sacra** (`#devocoes/viasacra`, link em Devoções; no Hoje só nas sextas da Quaresma e na Sexta-feira Santa): `data/viasacra.json` (gerado por `tools/caminhos/montar_viasacra.py`) com oração inicial, 14 estações, oração final. Cada estação: meditação original (50–90 palavras), fruto, versículo *Adorámus te* e **uma estrofe do *Stabat Mater*** (latim copiado sem alterações de `data/missal/`, que vem do Divinum Officium; a estação N leva a estrofe N, como na *Via crucis* de San Polo, a mesma fonte das gravuras; não trocar). As estações que não vêm do Evangelho (III, IV, VI, VII, IX) levam a nota "da tradição piedosa". Pai-Nosso, Ave e Glória vêm de `ORACOES`. Modo Rezar próprio (`abrirViaSacra`/`fecharViaSacra`, padrão do Rosário: uma estação por tela, toque avança, deslize volta, Voltar do Android fecha, Wake Lock). Gravuras: `img/viasacra/<1..14>.jpg` **só se listadas** em `img/viasacra/creditos.json` (mesmo esquema de `img/misterios`); hoje as 14, todas da mesma série: Jacopo Leonardis segundo Giovanni Domenico Tiepolo, *Via crucis* da igreja de San Polo, Veneza, século XVIII (o livro não traz data), domínio público, exemplar do Getty Research Institute em archive.org (`viacrucisnovella00leon`), recortadas sem a legenda. Se uma imagem não carregar, aparece a placa desenhada (arco, cruz e numeral romano). Chaves: `vsDica`.
- **Caminhos** (`#caminho`, `#caminho/<id>[/<AAAA-MM-DD>]`): `quaresma` (Septuagésima ao Sábado Santo, 63 passos) e `advento` (1º Domingo até 24/12, 28 passos; `v24` = Vigília do Natal quando 24/12 não é domingo). **Páscoa a Pentecostes não foi escrito.** `data/caminhos.json` é gerado por `tools/caminhos/montar_caminhos.py` a partir de `tools/caminhos/fonte/*.txt` (título, meditação de 40–80 palavras, prática) e das leituras do Missal; as chaves são as de `chaveTempora`, valem para qualquer ano. Nunca ligado por padrão: o usuário marca "Mostrar no Hoje" (chave `caminhos`, lista de ids) e o Hoje mostra o passo do dia (`caminhoConvite`, seção `#hojeCaminho`). Sem contagem de dias perdidos, sem cobrança. Quando a Missa do dia é de um santo, o passo avisa e segue o Evangelho da féria. Tira de losangos = só marca hoje.
- Ganchos em arquivos existentes (pequenos): `index.html` (link do CSS e do script, `#v-caminho`, `VIEWS.caminho`, `fecharViaSacra` em `rota()`, sub-rota em `renderDevocoes`, folio em Devoções, `#hojeCaminho`), `formacao.js` (`COPIA_CHAVES`: `caminhos`, `vsDica`), `service-worker.js` (precache), `tools/testes/backup.js`. Teste: `node tools/testes/caminhos.js` (14 estações, cada dia de 2026–2030 com passo e sem repetição, limites de palavras, todo latim com fonte nos dados do Missal, `creditos.json`).
- Fontes do latim (Divinum Officium, MIT): `Sancti/09-15.txt` (Stabat Mater), `Tempora/Quad6-5r.txt` (Adorámus te), `Tempora/Quad6-3.txt` (Réspice, quǽsumus), conclusão *Qui tecum* de `Ordo`. Wikisource não foi usada (429).

### Estrutura do script (procure pelos cabeçalhos `/* === ... === */`)

1. `DADOS` — `SANTORAL` (texto `MM-DD|nome|classe|cor|L`), `MISTERIOS`, `ORACOES`, `TEMAS`, `PENITENCIAS`. (As perguntas do exame ficam só em Consciência.)
2. `DATAS` — `pascoa(ano)`, `advento1(ano)`, `datas(ano)` (todas as datas móveis, Têmporas, vigílias).
3. `MOTOR LITÚRGICO` — `tempo(d)`, `nomeDomingo`, `nomeFeria`, `diaLiturgico(d)` com precedência simplificada.
4. `JEJUM` — `jejumTradicional(d)` (a única regra; `jejumAtual` foi removida).
4b. `DIAS SANTOS DE GUARDA E NOVENAS` — `diaSantoDeGuarda(d)` (também usada pelo jejum), `NOVENAS` (regra de início, intenção, orações, 9 meditações), `novenasEm(d)`, `periodoNovena`, `avisoDoDia(d, ultimaConfissao)`. Os dados das novenas ficam no próprio script (não há `novenas.json`).
5. `ARMAZENAMENTO` — `store.get/set` com `localStorage` (prefixo `stp:`), sempre em `try/catch`.
6. `UTILIDADES`.
7. `TELAS` — uma função `render<Aba>()` por aba.
8. `ROTEADOR` — pelo `location.hash`; depois dele: desenho do emblema, imagem opcional e registro do service worker.

Classes: 1 a 3 = classes de 1962; 4 = comemoração ou féria simples.
Cores: `v` violeta, `w` branco, `g` verde, `r` vermelho, `p` rosa, `n` preto.

### 3.1 Missal (`missal.js` + `data/missal/`)

**Decisão do Gabriel: o missal que a FSSPX usa** = *Missale Romanum* de 1962 (rubricas de 1960),
**sem nada posterior**: só os 15 prefácios de 1962; Communicantes com São José; oração pelos judeus
da Sexta-feira Santa no texto de 1959/1962 (não a de 2008); orações leoninas depois da Missa rezada;
o terceiro Confiteor aparece marcado como costume. Latim + **tradução de apoio** (não oficial,
feita para o app, que é público). Não trocar por tradução de terceiros sem verificar a licença.

**Origem do latim:** dados do Divinum Officium (licença MIT, ver `data/missal/LICENCA-DivinumOfficium.txt`),
lidos **só como dados** por um porte próprio em Python (não rodar o Perl deles).

| Arquivo | O que é |
|---|---|
| `missal.js` | Tela e regras: `carregarMissal`, `chaveTempora(d)`, `missasDoDia(d)`, `obterMissa`, `contexto`, `nomePrefacio`, `nomeCommunicantes`, `renderMissa`. Carregado antes do script principal; as preferências são lidas tarde (`lerPreferenciasMissa`) porque `store` vem depois. |
| `data/missal/ordinario.json` | Ordinário da Missa rezada, escrito à mão (latim + português), com condições (`gloria`, `credo`, `pascal`, `defuntos`…) e textos fixos (prefácios, Communicantes, Asperges, Último Evangelho). |
| `la-tempora.json`, `la-sancti.json`, `la-ordo.json`, `kalendarium.json` | Gerados por `tools/missal/gerar_missal.py`. |
| `pt-tempora.json`, `pt-sancti.json` | Gerados por `tools/missal/compilar_traducao.py` a partir de `data/missal/traducao/*.txt`. |

**Formato das linhas** (`"x|texto"`): `h` título da leitura, `c` citação, `r` rubrica, `t` texto,
`V`/`R` ℣ ℟, `k` chave de texto fixo, `s` separador. Férias que repetem o domingo têm `ref`.

**Formato da tradução** (`traducao/*.txt`): `=== T:Chave` (Tempo) ou `=== S:MM-DD` (Santos), `# Parte`,
uma linha portuguesa para cada linha latina `h/t/V/R`, na mesma ordem. Atalhos: `=n` repete a n-ésima
linha da mesma parte; `=Parte:n` repete a linha de outra parte da mesma Missa; `@T:Chave` sozinho numa
parte copia a parte inteira de outra Missa. O compilador recusa contagens diferentes do latim.

Comandos:

```
python3 -I tools/missal/gerar_missal.py <pasta do Divinum Officium>   # regenera o latim
python3 -I tools/missal/compilar_traducao.py                          # compila e valida o português
python3 -I tools/missal/compilar_traducao.py T:Pent24-0 S:12-08       # mostra o latim numerado para traduzir
```

Regras de 1962 aplicadas no gerador/app (não as do DO onde divergem): troca de prefácios posteriores
(Advento → Trindade no domingo / Comum na féria; Santos, Dedicação, Batista → Comum; Sacramento → Natal);
Gradual × Trato (Septuagésima a Semana Santa) × Gradual pascal; Sequência só quando a regra pede
(sem Lauda Sion no 2º domingo depois de Pentecostes); Quinta-feira Santa = Missa *in Cena Domini*;
Sexta-feira e Sábado Santo mostram só o rito próprio (`Prelude`), sem Ordinário; marcas internas do DO
(`wait10`, `{…}`, `N.p`) são limpas; `!!!` (palavras da Consagração) é texto, não rubrica.
A regra do Comum (Glória/Credo) só vale com `;;ex` no `[Rank]`, como no DO (com `vide`, só os textos); Glória nas
férias de 7 a 12/1 e na segunda e terça das Rogações (`GLORIA_1960`); Têmporas e férias da 4ª semana do Advento
com classe 2 (`FERIA_2A_CLASSE`); erros de digitação do DO só se corrigem com a grafia do próprio DO (`CORRECOES`).
O cabeçalho da Missa mostra a classe do dia (`diaLiturgico`), não a do arquivo.

**Tradução já feita:** todas as Missas do Tempo e dos Santos. As de 1ª e 2ª classe e as férias da Septuagésima e da Quaresma
estão em `traducao/*.txt`; as demais vêm da **memória de tradução** (`traducao/linhas/*.tsv`, `latim<TAB>português`): cada linha
latina se traduz uma só vez e o compilador completa todas as Missas que a repetem. `compilar_traducao.py --faltam` lista o que não tem
tradução. Se o latim for regenerado, rode-o de novo: linha latina alterada deixa a Missa sem tradução até ser traduzida.

### 3.2 Canto gregoriano (`canto.js` + `data/canto.json` + `vendor/`)

Partituras em notação quadrada, só para os olhos (**sem áudio**). Fica em arquivos novos; ganchos em `index.html`: `<script src="canto.js">`, em `completasHTML` (`canto('te-lucis')` e a antífona mariana do dia, blocos "Partitura" recolhíveis) e em `renderOracoes` (rota `#oracoes/canto` + link "Partituras do canto gregoriano").

- `vendor/exsurge.min.js` — **exsurge-ts 2.8.7** (npm, integridade sha512 conferida; MIT; licença em `vendor/exsurge-LICENSE-MIT.txt`). Só o bundle principal: as fontes NABC (OFL) **não** entram. Auditado: sem `fetch`, XHR, `eval`, `Function`, cookie nem storage; as únicas URLs são os namespaces do SVG. Carregado por `<script>` **só quando a primeira partitura aparece na tela**. API de 2.8.7: `ChantContext`, `Gabc.createMappingsFromSource`, `new ChantScore(ctxt, mapas, true)`, `performLayout(ctxt)` (síncrono), `layoutChantLines(ctxt, largura, cb)`, `createSvg(ctxt)` (o README fala em `createDrawable`, que não existe mais). Ganchos extras em `missal.js` (`blocoHTML`, uma linha): Asperges me / Vidi aquam (`c.pascal`) no bloco `asperges` e Kyrie VIII no bloco `kyrie`. Para trocar de versão, baixe o tarball, confira a integridade e refaça a auditoria.
- `data/canto.json` — `{v, pecas:[{id, titulo, latim, quando, modo, livro, transcritor, fonte, url, licenca, texto, gabc}]}`. O **GABC é o arquivo de origem inteiro, sem alterações**, de duas fontes: **Divinum Officium** (`web/www/horas/Latin-gabc/chants/`, licença MIT; `url` para o commit fixo; as 4 antífonas marianas em tom simples, *Te lucis*, *Veni Creator*) e **GregoBase** (gregobase.net, resposta de `/api/chants/<id>/gabc`; transcrições em domínio público, CC0, "All transcriptions are in the public domain (CC0)…" em gregobase.net/about; só entradas com `copyrighted: false`; `url` = página da entrada, `livro` = os livros de origem da entrada: Asperges me 497, Vidi aquam 958 e Kyrie VIII 1184 do Graduale/Liber Usualis de 1961, Veni Sancte Spiritus 1402 do Graduale de 1908 (sem versão de 1961 na base; a 7360 é "ajustada ao Graduale de 1974", não usar), Tantum ergo 2176, Adoro te devote 3020). Gerado por `python3 -I tools/canto/montar_canto.py <pasta do DO> <commit> <pasta do GregoBase>` (a pasta do GregoBase tem `g<id>.gabc` e `c/<id>.json` baixados da API). **Nunca escrever GABC ou latim de memória, nem "corrigir" o GABC**; peça com fonte ou licença incertas fica de fora. *Pange lingua* do DO ficou de fora: o GABC traz uma rubrica longa sem notas que não quebra em telas estreitas (o *Tantum ergo* vem do GregoBase). Legendas (`quando`) em termos de 1962 (ex.: "domingos durante o ano", não "tempo comum").
- `canto.js` — só declarações. `cantoDet(id)`, `cantoPagina(el)`, `cantoTexto(gabc)`. Um `MutationObserver` acha os `.canto-box`, um `IntersectionObserver` só desenha os visíveis (bloco fechado não é desenhado), um `ResizeObserver` refaz na mudança de largura e o tema (`data-theme`) refaz as cores. Cores lidas dos tokens (`--text`, `--text-accent`): pauta e clave em vermelho de rubrica, notas e letra em tinta (as notas pelo CSS `svg use{fill}`), capitular vermelha; letra em EB Garamond (≥ 16px). Rótulo acessível = título + texto latino (`role="img"`). Em `fontStyleDictionary.sc` a versalete (`<sc>`) sai em maiúscula do tamanho da letra (o padrão a encolhe, como o "L-" da Alma). Se o desenhador falhar, fica o texto latino extraído do GABC e uma nota gentil.
- **Service worker:** `canto.js`, `data/canto.json` e `vendor/exsurge.min.js` (310 KB, 95 KB comprimido) estão no **precache**: as Completas se rezam à noite, muitas vezes sem sinal, e um cache "no primeiro uso" falharia justamente quando o desenhador ainda não foi guardado. O resto do precache já passa de vários MB.
- `node tools/testes/canto.js` — fonte, licença e estrutura do GABC; com `DO_REPO=<pasta do DO>` e `GB_DIR=<pasta do GregoBase>` confere que o GABC é idêntico ao arquivo de origem; compara as palavras latinas da partitura com o texto do app (Completas, Ordinário, Sequência, Adoro te; diferença por LCS, impressa por inteiro; só falha a não listada em `DIFERENCAS_CONHECIDAS`, hoje só o *solácium*/*solátium* do Veni Sancte) e, só como informação, as diferenças de grafia.

### 3.3 Completas de cada dia, orações do Catecismo e lugar guardado

- **Completas** (`completas.js` + `data/completas.json`): `completasDoDia(data, motor)` é pura (motor = `diaLiturgico, datas, marianaDe, diff, add`) e devolve tipo (`normal`, `oitava`, `triduo`, `defuntos`),
  salmodia, antífona, `mariana`, `laus` e `motivo`; `montarCompletas(r, J)` dá as linhas de `parHTML`. Regras de 1960: salmos de domingo nas **festas** de 1ª e 2ª classe e nas oitavas; do dia da semana nas férias (também as de 1ª classe,
  como Cinzas e as Têmporas), vigílias e 3ª classe; sábado à noite antes de domingo comum, salmos de sábado; I Vésperas mudam a antífona mariana e o *Laus tibi*. Até as 3h valem as da noite anterior (`noiteDe`).
  Latim copiado por script do Divinum Officium; 202 versos e as antífonas têm tradução de apoio do app, sem revisor humano. Sem o arquivo, o app mostra as de domingo e o diz. Teste: `tools/testes/completas.js` (datas difíceis e todas as noites de 2026 a 2030).
- **Manhã e noite** seguem os n. 974, 984 e 985 do Catecismo de São Pio X (`tools/testes/oracoes.js` confere o texto). Santo Anjo: latim da Wikisource, português da fórmula tradicional no Brasil.
- **Consagração de Montfort:** fases e ato conferidos no *Tratado da Verdadeira Devoção* (edições de 1896, `cihm_06362`, e 1904, `treatiseontruede00grig`, archive.org, domínio público); ato em `oracoes.json` > `montfort`, só em português, aberto no dia da consagração.
  O Tratado não fixa orações para os doze primeiros dias. As ladainhas do Espírito Santo e do Nome de Jesus não estão no app.
- **Lugar guardado:** `tercoLugar`, `vsLugar` e `missaLugar` (na cópia de segurança; vencidos somem na poda). O terço e a Via Sacra oferecem continuar no mesmo dia, ou até 6h depois se passou a meia-noite; a virada do dia espera a oração fechar (`conferirDia`).
- **Tela acesa** também na Missa e nas Completas; solta ao sair e após 20 min sem toque. **Penitência sugerida:** nenhuma em domingo, festa de 1ª classe e oitavas.

### 3.4 Visual da stp-v35 (vale sobre o que a seção 1 diz do topo do Hoje)

- **Topo do Hoje:** a gravura inteira em **moldura** sobre o pano do dia, sem `multiply`, degradê nem texto sobre o desenho (`TOPO_HOJE`: `'moldura'` ou `'sangrada'`). `ajustarTopo()` encolhe a gravura nos dias de nome longo, para o botão da oração caber em 390x844. O topo do Rosário e o do Jejum também são em moldura.
- **Rezar** abre com a Coroação (`glorioso-5`); sem gravura, o emblema, com `--gold-mat`. **Missa:** a Crucifixão de Dürer (`doloroso-5`) antes do Cânon.
- **Aberturas** (`aberturaHTML`): vinhetas de traço originais em Orações, Formação, Bíblia e Devoções. **Via Sacra:** folha de estampas. **Riscado** só em tarefa feita. Em Devoções, a Via Sacra vem primeiro.
- **Rezar a ladainha** (`ladainha.js`, `ladainha.css`, `img/ladainha/00..56.jpg`): as 56 gravuras dos irmãos Klauber (1758, domínio público, https://archive.org/details/wotb_8129823), uma por invocação (`LAD_MAPA`); cinco invocações que o livro não traz usam o frontispício. `img/tempos/imaculada.jpg` é a prancha *Mater inviolata* da mesma série; a legenda diz o título real.
- Gravura nova ou trocada: `node tools/gravuras/montar.js` (refaz `data/gravuras.json`) e aumentar `VERSAO`.

### 3.5 Bênção das velas e comemorações

- **Ritos antes da Missa** (`Prelude`; `RITO_ANTES` em `missal.js`): velas (2/2), cinzas e ramos, com título, Índice e tradução de apoio. Uma rubrica avisa que as orações ao pé do altar se omitem; não se escondem, porque a Missa sem a bênção as conserva.
- **Comemorações** (2ª e 3ª oração): `comemoracoes()` em `missal.js` e `data/missal/comemoracoes.json` (no precache), pelas rubricas de 1960 (RG 106 a 114, RM 442). Gerado por `tools/missal/gerar_comemoracoes.py`, depois de `gerar_missal.py` e `compilar_traducao.py`; português em `traducao/linhas/comemoracoes.tsv`, nomes em `traducao/comemoracoes-nomes.tsv`. Em 25/4 em domingo, as Ladainhas Maiores tomam o lugar de São Marcos.
- Não feito: RM 438b (trocar a oração quando as duas são quase iguais) e o "N." no lugar do nome do santo em 89 Missas do Comum.
- Testes: `velas.js`, `comemoracoes.js`.

### 3.6 Missa nova (`novus.js`, `novus.css`, `novus-dados.js`)

- Seletor "Missal de 1962 | Missa nova" no topo da Missa; chave `missaRito` (padrão `1962`). "Ler o Próprio" e "Domingo em casa" abrem sempre o de 1962.
- `novusDoDia(data)` dá nome, grau, cor, ciclos, memórias facultativas e **só as referências** das leituras (*Ordo Lectionum Missae* de 1981), com as transferências do Brasil. `novus-dados.js` é **gerado** por `node tools/novus/montar.js` (regras em `motor.js`, santos em `santos.txt`); não editar à mão. Licenças em `data/novus/`. São Carlo Acutis fica fora até haver confirmação da Santa Sé; graus de alguns santos do Brasil vêm só do romcal.
- Ordem da Missa: rubricas com palavras do app; o latim é só o que `ordinario.json` já traz e que não mudou em 1969, conferido parte por parte com o *Missale Romanum* de 2008 (fonte **só de conferência**: não copiar). O convite ao Pai-Nosso sai sem "Orémus". Cânon, Confiteor, ofertório, prefácios e orações próprias ficam fora.
- **Textos com direitos reservados** só entram por "Usar meu arquivo" (formato em `tools/novus/FORMATO.txt`, modelo com textos falsos): validador estrito, guardado só em IndexedDB (`stp-novus`). Nunca no repositório, na cópia de segurança, no precache nem no cartão.
- Testes: `novus.js`, `novus-arquivo.js`. `scripts.js` acusa nome declarado em dois arquivos (desliga o segundo inteiro, sem aviso).

### 3.7 Vida diária (stp-v36)

- **Imitação de Cristo:** `imitacao` = `{n, d}` segue quem lê, não o calendário; ponto de partida em Formação > Leituras. Teste `imitacao.js`.
- **Confissão:** "Confessei-me hoje" oferece apagar as notas "Para a confissão" (nunca automático). "Penitência a cumprir" em `penitConf`, **só do aparelho** (`COPIA_LOCAIS`); no Hoje aparece só "Há um propósito a cumprir".
- **Por quem rezo** (Orações, defuntos): `rol` (até 60) e `rolHoje`; um vivo e um falecido por dia dentro da "Intenção do dia"; aviso nos 7 dias antes do aniversário da morte. Sem contagem.
- **Roteiro:** `roteiroOculto` esconde itens (Preferências); a contagem vale só para os visíveis.

---

## 4. Limitações conhecidas (corrigir no app real)

- **Precedência litúrgica:** corrigida e conferida com o Divinum Officium (rubricas de 1960): transferência das festas de 1ª classe impedidas (São José, Anunciação, etc.; Finados em domingo → 3/11), Têmporas × festas de 2ª classe, ano bissexto (Matias e Gabriel), 29 a 31/12 na oitava do Natal, "Comemoração" só onde as rubricas de 1960 a admitem, vigília em domingo (sem antecipar o jejum). **Conferido com as rubricas de 1960** (textos do DO em `horas/Help/Rubrics/`: `General Rubrics.html` = RG, `Missal1960 rubrics.html` = RM, `Breviary 1960.html` = RB): férias de 17 a 23/12 e Têmporas do Advento, Quaresma e Setembro são de 2ª classe (RG 24; corrigidos os dados do Missal e o cabeçalho da Missa); segunda e terça das Rogações são férias de 4ª classe (RG 26; a Missa roxa das Rogações é votiva de 2ª classe, só com procissão, RM 346); domingos retomados da Epifania (RG 18: com 25 a 28 domingos, o 24º em diante é o 6º, 5º… que sobrou; o 24º fica por último), agora com o nome de qual domingo é; Glória e Credo nas férias (RM 431–432, 475–476, RB 237–238: sem Glória nas férias per annum, do Advento, da Septuagésima, da Quaresma, nas Têmporas roxas e nas vigílias roxas; com Glória nas do Tempo do Natal até 13/1 e do Tempo Pascal, Rogações inclusive; Credo só nas oitavas de Natal, Páscoa e Pentecostes; corrigidos 2–5/1, 7–12/1, Rogações, férias depois da Ascensão e da antiga oitava de Corpus Christi); antífona mariana: Ave Regina já nas Completas de 2/2 (DO, `cgi-bin/horas/specials.pl`); festa transferida: 1ª classe, só comemoração privilegiada (RG 99, 108, 111a), então comemora a féria do Advento ou da Quaresma e não o santo deslocado; "me de duxérunt" era erro do próprio DO (`Tempora/Quad5-0.txt`, linha 17), corrigido no gerador com a grafia do DO para o mesmo versículo. **Ainda a conferir:** nas Têmporas de Pentecostes o DO põe o Glória depois da leitura (no `GradualeL`), não no lugar de sempre; o app segue o DO.
- **Santoral** cobre as festas principais de cada mês, não todas as comemorações (todas as de 1ª a 3ª classe do kalendarium estão presentes; a 4ª é parcial).
- **Nossa Senhora Aparecida (10-12, 1ª classe, próprio do Brasil)** está no santoral, mas não há Missa própria nos dados: a aba Missa avisa e mostra a Missa do dia. Não inventar o texto.
- **Missal:** a tradução de apoio cobre todas as Missas, mas não passou por revisor humano; o texto que vale é o latino.
  A Quinta-feira Santa já tem Cânon próprio (Communicantes, Hanc igitur, Qui pridie), sem bênção final nem Último Evangelho, mas não traz o Lava-pés nem a trasladação do Santíssimo (seções `Maundi` e
  `Post Missam` do DO).
- **Imitação de Cristo**: o app indica livro e capítulo, mas não traz o texto. Usar tradução em domínio público.
- **Notificações com o app fechado** exigem um servidor de push, que não existe. Saída atual: Preferências cria um `.ics` (Angelus, jejum, festas, primeiras sextas e sábados) para o calendário do telefone.
- **Dados ficam no navegador** (`localStorage`). Se limpar os dados do navegador, as anotações somem, a não ser que haja uma cópia guardada (Preferências → Cópia de segurança). A cópia é manual e o arquivo não é cifrado.

---

## 5. Próximos passos sugeridos (em ordem)

1. **PWA** — feito e publicado (GitHub Pages). Lembretes: feitos por arquivo `.ics` (Preferências), sem servidor; falta conferir num telefone real.
2. **Separar dados em arquivos JSON** (`data/santoral.json`, `data/oracoes.json`, `data/temas.json`)
   para facilitar revisão.
3. **Santoral completo de 1962** e precedência exata, com testes (ver seção 6).
4. **Missal** — feito para domingos e festas de 1ª/2ª classe. Comemorações e bênção das velas feitas (3.5). Falta: Lava-pés e trasladação.
5. **Catecismos em perguntas e respostas** (São Pio X; Romano de Trento), com busca.
6. **Exercícios Espirituais de Santo Inácio**: roteiro de meditação (preparação, pontos, colóquio).
7. **Novenas** e plano de leitura bíblica (como no Mapa do Católico), na tradução que o usuário escolher.
8. **Assistente de IA** (opcional), com a API da Anthropic:
   - doutrina e direção espiritual → `claude-opus-5-5`, esforço alto;
   - perguntas rápidas do dia → `claude-sonnet-5-5` ou `claude-haiku-5-5`;
   - prompt de sistema que obriga a citar catecismo ou fonte, responde sobre jejum pela
     disciplina tradicional (1917) e manda questões de consciência ao confessor;
   - conferir parâmetros e preços atuais em https://docs.claude.com antes de implementar.
   - A chave da API **nunca** vai no front-end: usar um pequeno servidor ou função serverless.
9. **Missa nova (Novus Ordo, rito romano)** — feita na stp-v36 (ver 3.6): uma aba **dentro do Missal**, ao lado da de 1962.
   Separar bem os dois (calendário, leituras e textos próprios; nada de misturar com os dados de 1962) e manter o tom do princípio 3.
   O Gabriel quer latim com português ao lado e prefere a edição da **Paulus**. Pesquisa de 27/12/2026 (só resultados de busca; as páginas do Vaticano e da Paulus não abriram daqui, conferir antes de usar):
   - *Missal Dominical* e *Missal Cotidiano — Missal da Assembleia Cristã* (Paulus) são em português. A *Liturgia Dominical* (Paulus, 2025, `deg.paulus.com.br/7609.pdf`) substitui o Dominical **sem os textos do Missal Romano**, que ficaram exclusivos das Edições CNBB, e com leituras da Nova Bíblia Pastoral.
   - Direitos: a Santa Sé detém os da edição típica latina, com licença também para publicar na internet (decreto de 22/10/2021 sobre o cân. 838); a tradução oficial é da CNBB (3ª edição, obrigatória desde o Advento de 2023). **Não copiar nenhum dos dois para o repositório público.**
   - Dá para fazer sem licença: calendário (biblioteca `romcal`, MIT, com pacote `@romcal/calendar.brazil`, ainda em versão alfa), referências das leituras, estrutura da Missa e as partes anteriores a 1969 que o app já tem em latim e português (Kyrie, Glória, Credo, Sanctus, Pater, Agnus e o Cânon Romano, atento ao que mudou em 1969).
   - Precisa de autorização: Orações Eucarísticas II a IV, orações próprias novas e a tradução oficial. Pedir às Edições CNBB e à Libreria Editrice Vaticana.
   - **Decisão do Gabriel (27/12/2026): só para uso pessoal.** O app publicado traz a estrutura, o calendário, as referências e as partes livres; os textos com direitos reservados entram por um **arquivo importado no próprio aparelho** (guardado só ali, em IndexedDB). Nunca no repositório, no site, no precache nem no cartão para compartilhar. Sem o arquivo, a aba funciona só com as referências.

---

## 6. Testes mínimos do motor litúrgico

`node tools/testes/santoral.js` compara o `SANTORAL` do app com `data/missal/kalendarium.json` (data e classe de 1962) e deve sair limpo.
Exceções deliberadas ficam numa lista dentro do script (hoje: Aparecida, 10-12).

`node tools/testes/novenas.js` confere as datas das novenas (Espírito Santo 2027 começa na sexta depois da Ascensão; Imaculada 2026 de 29/11 a 7/12; Sagrado Coração 2027 = Pentecostes + 19 dias), os dias santos de guarda (25/12/2026, sexta, sem abstinência; 15/08 é dia santo) e a prioridade da linha de aviso do Hoje.

`node tools/testes/precedencia.js` confere (contra o Divinum Officium) as transferências: Anunciação 2024→8/4, 2027→5/4, 2029→9/4; São José 2028→20/3; Finados em domingo (2025, 2031) → 3/11; a Quinta-feira Santa (Cânon próprio, sem bênção, Último Evangelho e leoninas); 29–31/12 (cabeçalho = Missa); dias sem "Comemoração" (Quarta-feira Santa, Sábado Santo, oitavas, Corpus Christi); Têmporas × apóstolos; Matias/Gabriel em ano bissexto; vigília em domingo (14/8/2022, 31/10/2027, 24/12/2028 sem jejum antecipado); 19/3/2027 com jejum e abstinência; nota do meio-dia no Sábado Santo. Também os itens conferidos com as rubricas de 1960: 2ª classe nas Têmporas (Advento 2025 e 2026, Quaresma 2027, Setembro 2026) e em 17/12/2026 e 21/12/2026, 3ª em 14/12/2026 e 23/2/2027, classe 2 nos dados do Missal; Rogações de 4ª classe com a Missa do domingo, Glória e sem Credo (3/5/2027, 22 e 23/5/2028, 8/5/2029); domingos retomados da Epifania em 2025–2030 (chave da Missa, nome e Cristo Rei em 31/10/2027); Glória/Credo por tipo de féria e vigília (e o texto da Missa em 8/1/2027, 3/1/2029 e 23/9/2026); antífona mariana das Completas em 1 e 2/2 (2026, 2027) e 3/2/2030; festa transferida (20/3/2028 comemora a féria da Quaresma; 5/4/2027, 9/4/2029 e 3/11/2025 sem comemoração); "ipsa me deduxérunt" no Intróito de 14/3/2027.

`node tools/testes/completas.js` e `node tools/testes/oracoes.js`: ver 3.3.

`node tools/testes/precache.js` confere que todo caminho do precache do service worker existe, sem duplicatas, que as fontes estão nele e que `VERSAO` = `APP_VERSAO`.

`node tools/testes/backup.js` confere a cópia de segurança: ida e volta, recusas, HTML e `__proto__`, desfazer em falha de cota, e falha se o código gravar uma chave que não esteja na tabela.

`node tools/testes/pregacoes.js` confere os dados das pregações, a sugestão do dia (todo dia de 2026 a 2028 tem uma; as parábolas caem no domingo certo) e o arquivo de lembretes.

`node tools/testes/letra.js` confere o tamanho do texto (literais de reposição = `:root`, passos crescentes, nada abaixo de 13px) e que o cartão não lê o `store`.

`node tools/testes/canto.js` confere as partituras (ver 3.2).

`node tools/testes/gravuras.js` confere que `data/gravuras.json` bate com os arquivos de `img/` e que o precache leva os créditos.

`node tools/testes/biblia.js` confere a tabela de capítulos do cânon católico (73 livros, 1334 capítulos, Salmos = 150, Evangelhos 28+16+24+21 = 89) e os planos de leitura. `node tools/testes/novenas.js` confere novenas, dias de guarda e avisos.

**Estado de vida e Consciência:** o seletor do exame é Geral · exame do estado escolhido (Solteiro, Namoro, Casado, Discernimento) · Trabalho e estudos · Exame particular. Sem estado, aparece só um convite para as Preferências. Nada do dono do aparelho vai fixo no código: estado, estante e trilhas vêm do `store`.

Casos que devem passar (ano → resultado esperado):

- `pascoa(2026)` = 5 de abril; `pascoa(2027)` = 28 de março.
- `advento1(2026)` = 29 de novembro de 2026.
- Septuagésima de 2027 = 24 de janeiro de 2027; Cinzas de 2027 = 10 de fevereiro de 2027.
- Têmporas do Advento de 2026 = 16, 18 e 19 de dezembro.
- 19/11/2026 → Santa Isabel da Hungria (3ª classe, branco), Tempo depois de Pentecostes.
- 22/11/2026 → Último Domingo depois de Pentecostes (verde).
- 08/12/2026 → Imaculada Conceição (1ª classe, branco).
- Sexta-feira Santa → jejum e abstinência.
- Qualquer segunda-feira da Quaresma → jejum (sem abstinência).
- Sexta-feira comum fora da Quaresma → abstinência; se for dia santo de guarda (ex.: 25/12) → nada.
