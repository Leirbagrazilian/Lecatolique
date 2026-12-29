# Testes

Parte do guia do projeto. Os princípios da seção 1 do `CLAUDE.md` mandam aqui também. Os números de seção são os do guia antigo.

## 6. Testes mínimos do motor litúrgico

`node tools/testes/santoral.js` compara o `SANTORAL` do app com `data/missal/kalendarium.json` (data e classe de 1962) e deve sair limpo.
Exceções deliberadas ficam numa lista dentro do script (hoje: Aparecida, 10-12).

`node tools/testes/novenas.js` confere as datas das novenas (Espírito Santo 2027 começa na sexta depois da Ascensão; Imaculada 2026 de 29/11 a 7/12; Sagrado Coração 2027 = Pentecostes + 19 dias), os dias santos de guarda (25/12/2026, sexta, sem abstinência; 15/08 é dia santo) e a prioridade da linha de aviso do Hoje.

`node tools/testes/precedencia.js` confere (contra o Divinum Officium) as transferências: Anunciação 2024→8/4, 2027→5/4, 2029→9/4; São José 2028→20/3; Finados em domingo (2025, 2031) → 3/11; a Quinta-feira Santa (Cânon próprio, sem bênção, Último Evangelho e leoninas); 29–31/12 (cabeçalho = Missa); dias sem "Comemoração" (Quarta-feira Santa, Sábado Santo, oitavas, Corpus Christi); Têmporas × apóstolos; Matias/Gabriel em ano bissexto; vigília em domingo (14/8/2022, 31/10/2027, 24/12/2028 sem jejum antecipado); 19/3/2027 com jejum e abstinência; nota da meia-noite no Sábado Santo (decreto de 1955). Também os itens conferidos com as rubricas de 1960: 2ª classe nas Têmporas (Advento 2025 e 2026, Quaresma 2027, Setembro 2026) e em 17/12/2026 e 21/12/2026, 3ª em 14/12/2026 e 23/2/2027, classe 2 nos dados do Missal; Rogações de 4ª classe com a Missa do domingo, Glória e sem Credo (3/5/2027, 22 e 23/5/2028, 8/5/2029); domingos retomados da Epifania em 2025–2030 (chave da Missa, nome e Cristo Rei em 31/10/2027); Glória/Credo por tipo de féria e vigília (e o texto da Missa em 8/1/2027, 3/1/2029 e 23/9/2026); antífona mariana das Completas em 1 e 2/2 (2026, 2027) e 3/2/2030; festa transferida (20/3/2028 comemora a féria da Quaresma; 5/4/2027, 9/4/2029 e 3/11/2025 sem comemoração); "ipsa me deduxérunt" no Intróito de 14/3/2027.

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

`node tools/testes/busca.js` confere a busca: fora do carregamento inicial, no precache, sem Caderno/Consciência/rol/penitência, sem gravar nada, texto escapado, sem acento.
- `latim-u.js`: a regra que impede a fonte de desenhar "v" no lugar de "u" em `lang="la"` (erro que saiu em stp-v37).
- `ids.js`: nenhum `id` repetido entre arquivos (as abas ficam no mesmo documento).

`node tools/testes/ornamentos.js` confere os desenhos de `ornamentos.js` (sem número quebrado, `aria-hidden`), que todo dia de 2025 a 2032 tem motivo, e o motivo e o grau da moldura em 22 dias conhecidos.

`node tools/testes/temas.js` confere a meditação do dia: os temas presos nas suas datas de 2026 a 2030, e em nenhum outro dia.
