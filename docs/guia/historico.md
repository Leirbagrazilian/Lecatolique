# Histórico: o que o Gabriel pediu

Parte do guia do projeto. Os princípios da seção 1 do `CLAUDE.md` mandam aqui também. Os números de seção são os do guia antigo.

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
