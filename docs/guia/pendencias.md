# Limitações conhecidas e próximos passos

Parte do guia do projeto. Os princípios da seção 1 do `CLAUDE.md` mandam aqui também. Os números de seção são os do guia antigo.

## 4. Limitações conhecidas (corrigir no app real)

- **Precedência litúrgica:** corrigida e conferida com o Divinum Officium (rubricas de 1960): transferência das festas de 1ª classe impedidas (São José, Anunciação, etc.; Finados em domingo → 3/11), Têmporas × festas de 2ª classe, ano bissexto (Matias e Gabriel), 29 a 31/12 na oitava do Natal, "Comemoração" só onde as rubricas de 1960 a admitem, vigília em domingo (sem antecipar o jejum). **Conferido com as rubricas de 1960** (textos do DO em `horas/Help/Rubrics/`: `General Rubrics.html` = RG, `Missal1960 rubrics.html` = RM, `Breviary 1960.html` = RB): férias de 17 a 23/12 e Têmporas do Advento, Quaresma e Setembro são de 2ª classe (RG 24; corrigidos os dados do Missal e o cabeçalho da Missa); segunda e terça das Rogações são férias de 4ª classe (RG 26; a Missa roxa das Rogações é votiva de 2ª classe, só com procissão, RM 346); domingos retomados da Epifania (RG 18: com 25 a 28 domingos, o 24º em diante é o 6º, 5º… que sobrou; o 24º fica por último), agora com o nome de qual domingo é; Glória e Credo nas férias (RM 431–432, 475–476, RB 237–238: sem Glória nas férias per annum, do Advento, da Septuagésima, da Quaresma, nas Têmporas roxas e nas vigílias roxas; com Glória nas do Tempo do Natal até 13/1 e do Tempo Pascal, Rogações inclusive; Credo só nas oitavas de Natal, Páscoa e Pentecostes; corrigidos 2–5/1, 7–12/1, Rogações, férias depois da Ascensão e da antiga oitava de Corpus Christi); antífona mariana: Ave Regina já nas Completas de 2/2 (DO, `cgi-bin/horas/specials.pl`); festa transferida: 1ª classe, só comemoração privilegiada (RG 99, 108, 111a), então comemora a féria do Advento ou da Quaresma e não o santo deslocado; "me de duxérunt" era erro do próprio DO (`Tempora/Quad5-0.txt`, linha 17), corrigido no gerador com a grafia do DO para o mesmo versículo. **Ainda a conferir:** nas Têmporas de Pentecostes o DO põe o Glória depois da leitura (no `GradualeL`), não no lugar de sempre; o app segue o DO.
- **Santoral** cobre as festas principais de cada mês, não todas as comemorações (todas as de 1ª a 3ª classe do kalendarium estão presentes; a 4ª é parcial).
- **Nossa Senhora Aparecida (10-12, 1ª classe, próprio do Brasil)** está no santoral, mas não há Missa própria nos dados: a aba Missa avisa e mostra a Missa do dia. Não inventar o texto.
- **Missal:** a tradução de apoio cobre todas as Missas, mas não passou por revisor humano; o texto que vale é o latino.
  A Quinta-feira Santa já tem Cânon próprio (Communicantes, Hanc igitur, Qui pridie), sem bênção final nem Último Evangelho, com o Lava-pés e a trasladação do Santíssimo (`missal.md`, 3.1).
  A Secreta de São Agapito (18/8) é, no DO, a de uma virgem mártir: falta fonte para o texto certo.
- **Imitação de Cristo**: o app indica livro e capítulo, mas não traz o texto. Usar tradução em domínio público.
- **Notificações com o app fechado** exigem um servidor de push, que não existe. Saída atual: Preferências cria um `.ics` (Angelus, jejum, festas, primeiras sextas e sábados) para o calendário do telefone.
- **Dados ficam no navegador** (`localStorage`). Se limpar os dados do navegador, as anotações somem, a não ser que haja uma cópia guardada (Preferências → Cópia de segurança). A cópia é manual e o arquivo não é cifrado.

---

## 5. Próximos passos sugeridos (em ordem)

1. **PWA** — feito e publicado (GitHub Pages). Lembretes: feitos por arquivo `.ics` (Preferências), sem servidor; falta conferir num telefone real.
2. **Separar dados em arquivos JSON** (`data/santoral.json`, `data/oracoes.json`, `data/temas.json`)
   para facilitar revisão.
3. **Santoral completo de 1962** e precedência exata, com testes (ver seção 6).
4. **Missal** — feito para domingos e festas de 1ª/2ª classe. Comemorações e bênção das velas feitas (3.5). Lava-pés e trasladação feitos.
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
