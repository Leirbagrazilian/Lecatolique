# Sub Tuum Praesidium — guia para o Claude Code

App pessoal do Gabriel para viver a fé católica segundo a Tradição.
Nome tirado da oração mariana mais antiga: *Sub tuum praesidium* ("À vossa proteção recorremos").

Este arquivo é a fonte da verdade e vale para toda sessão e todo agente. Ele já vem no contexto: não o abra de novo.
O detalhe fica em `docs/guia/`. **Antes de mexer numa área, leia o arquivo dela** (tabela na seção 2); não leia os outros.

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
   (texto em ouro usa `--gold-text`), texto em tinta. Folhas sem contorno; texto de oração e da Missa **sem caixa**, só título e filete.
   Sem emoji nem ícones preenchidos. Texto nunca abaixo de 13px; alvos de toque de 44px; contraste de texto ≥ 4,5:1.
   EB Garamond no texto e Cormorant Garamond nos títulos. Botão principal em vermelho de rubrica. Gravuras grandes, em domínio público, nunca com `invert`.
   Regras completas, com valores e componentes: `docs/guia/visual.md` (ler antes de mudar qualquer tela).
8. **Modo de trabalho (pedido do Gabriel): agilizar com subagentes.** Em trabalho grande, dividir desde o começo o que for independente entre subagentes
   em modelos mais baratos, cada um numa cópia própria e sem mexer nos mesmos arquivos, com um revisor em paralelo; quem coordena confere, junta, testa e publica.
   Não dividir tarefa pequena nem tarefa já no meio: custa mais e atrasa.
9. **Senha "salve Regina" (pedido do Gabriel).** Mensagem que seja só essa expressão, com ou sem aspas = executar a skill `salve-regina` (`.claude/skills/salve-regina/SKILL.md`): liga o enxame de agentes. A memória entre execuções fica em `docs/enxame/ESTADO.md`.

---

## 2. Onde está o quê

App estático (HTML, CSS e JavaScript puro, sem bibliotecas nem compilação), PWA, publicado pelo GitHub Pages a partir da branch padrão: https://leirbagrazilian.github.io/Lecatolique/

| Vai mexer em | Leia |
|---|---|
| Aparência, componentes, tipografia, movimento | `docs/guia/visual.md` |
| Telas, arquivos, `store`, service worker, cópia de segurança, Rosário, Orações, Completas, Via Sacra, Bíblia, Formação | `docs/guia/app.md` |
| Missal de 1962, traduções, comemorações, Missa nova | `docs/guia/missal.md` |
| Partituras | `docs/guia/canto.md` |
| O que cada teste confere e os casos de calendário | `docs/guia/testes.md` |
| Limitações e próximos passos | `docs/guia/pendencias.md` |
| O que o Gabriel pediu, desde o começo | `docs/guia/historico.md` |
| O que o enxame já fez, recusou ou deixou pendente | `docs/enxame/ESTADO.md` |

`index.html` tem o app principal (CSS, telas, motor litúrgico, roteador); os outros `.js` da raiz são por área (`missal.js`, `novus.js`, `completas.js`, `formacao.js`, `biblia.js`, `caminhos.js`, `ladainha.js`, `vida.js`, `devocionario.js`, `martirologio.js`, `festas.js`, `momentos.js`, `novenas-dados.js`, `novenas-tela.js`, `caridade.js`, `sermoes.js`, `imitacao.js`, `canto.js`, `cartao.js`, `pregacoes.js`, `gravuras.js`) e de aparência (`movimento.js`, `arrasto.js`, `toque.js`, `icones.js`, `ornamentos.js`, `iniciais.js`, `acesso.js`, `luz.js`, `leitor.js`).
As linhas do `index.html` são longas: procure com `grep -n` e corte a saída (`| cut -c1-200`).

---

## 3. Regras que quebram o app se forem esquecidas

1. **Mudou qualquer arquivo publicado:** aumentar `VERSAO` (`service-worker.js`) e `APP_VERSAO` (`index.html`), iguais. Sem isso a mudança não chega ao telefone. Arquivo novo que precisa funcionar sem internet entra no precache.
2. **Chave nova no `store`:** linha com validador em `COPIA_CHAVES` ou `COPIA_FAMILIAS` (`formacao.js`) e exemplo em `tools/testes/backup.js`; se for só do aparelho, `COPIA_LOCAIS`. Ler sempre com `store.arr`, `store.obj`, `store.iso` ou validador. Chave por dia entra na poda.
3. **Latim nunca de memória:** só copiado de fonte com licença conferida (Divinum Officium, Wikisource, GregoBase). O português é tradução de apoio do app.
4. **Arquivos gerados não se editam à mão** (`data/missal/*.json`, `novus-dados.js`, `data/gravuras.json`, `data/caminhos.json`…): mude a fonte em `tools/` ou `traducao/` e rode o gerador. Gravura nova ou trocada: crédito no `creditos.json` e `node tools/gravuras/montar.js`.
5. **Textos com direitos reservados** (Missal e Lecionário atuais, CNBB, Paulus) nunca no repositório, que é público: só por arquivo importado no aparelho.
6. **Nada pessoal fixo no código**, nem no cartão para compartilhar. Texto vindo do usuário sempre por `esc()`.
7. **Os scripts dividem o mesmo escopo:** nome declarado em dois arquivos desliga o segundo inteiro, sem aviso. `[hidden]` perde para `display:flex`.
8. **Antes de publicar:** `for t in tools/testes/*.js; do node "$t" >/dev/null || echo "FALHOU $t"; done`, varredura no navegador (320, 390, 820 e deitado; Dia e Vigília) e olhar as telas com os próprios olhos.

Para rodar aqui: `python3 -m http.server` na pasta (o service worker não funciona com `file://`).

---

## 4. Manter este guia curto

Detalhe novo vai para o arquivo da área em `docs/guia/`; aqui só entra princípio do Gabriel ou regra que vale para o app inteiro.
