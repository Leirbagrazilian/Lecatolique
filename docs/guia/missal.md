# Missal de 1962, comemorações e Missa nova

Parte do guia do projeto. Os princípios da seção 1 do `CLAUDE.md` mandam aqui também. Os números de seção são os do guia antigo.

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

**O nome do santo no lugar do "N."** (`tools/missal/nomes.py`): latim da seção `[Name]` do DO, já declinado; onde ela erra o caso ou falta, `EXCECOES`
diz a forma e o arquivo do próprio DO em que está escrita (o gerador confere). Português em `traducao/nomes.tsv` (chave, São/Santo/Santa/Santos/Santas, nome), com
erro de compilação se o gênero não concordar com a frase. Cada Missa guarda em `nm` o que se trocou, porque a memória de tradução trabalha com o texto do Comum
(com "N."). Continuam com "N.", por falta de fonte segura: 11/1 (Missa que o app não mostra), Santo Hilarião (Secreta e Pós-comunhão) e Santo Antônio Maria Claret (Pós-comunhão).
São Agapito (18/8): o DO remetia à Secreta de uma virgem mártir; corrigida em `CORRECOES` (`gerar_missal.py`).

**Quinta-feira Santa:** partes `Maundi` (Lava-pés, entre o Evangelho e o Ofertório) e `Post Missam` (trasladação do Santíssimo e desnudação dos altares, depois da
Conclusão), mostradas por `ritoQuintaHTML` nos dois modos e no Índice; rubricas traduzidas em `ordinario.json`, `rubricas`.

**Para entender** (`missal.js`): bloco fechado depois do cabeçalho (resumo da Missa do dia, legenda e partes) e, no fim do Evangelho, "O que dizem os Padres" quando há homilia. Fontes em `tools/entender/`; `node tools/entender/montar.js` gera `data/entender.json`, `data/homilias.json` e `data/homilias-indice.json`. Textos lidos só ao abrir o bloco. Chave: `f:k` da Missa mostrada (ou `f:kp`).

### 3.5 Bênção das velas e comemorações

- **Ritos antes da Missa** (`Prelude`; `RITO_ANTES` em `missal.js`): velas (2/2), cinzas e ramos, com título, Índice e tradução de apoio. Uma rubrica avisa que as orações ao pé do altar se omitem; não se escondem, porque a Missa sem a bênção as conserva.
- **Comemorações** (2ª e 3ª oração): `comemoracoes()` em `missal.js` e `data/missal/comemoracoes.json` (no precache), pelas rubricas de 1960 (RG 106 a 114, RM 442). Gerado por `tools/missal/gerar_comemoracoes.py`, depois de `gerar_missal.py` e `compilar_traducao.py`; português em `traducao/linhas/comemoracoes.tsv`, nomes em `traducao/comemoracoes-nomes.tsv`. Em 25/4 em domingo, as Ladainhas Maiores tomam o lugar de São Marcos.
- **Santa Maria no sábado** (RG 78): `diaLiturgico` marca `mariaSabado` em todo sábado de 4ª classe; `missaMariaSabado` escolhe a Missa (`S:C10b` até 1º/2, `C10c` até a Quaresma, `C10Pasc` no Tempo Pascal, `C10` no resto). Latim do Divinum Officium (`SABADO_MARIA` no gerador).
- **7 a 12/1**: antes da Sagrada Família, Missa da Epifania (`S:01-07` a `S:01-12`); depois dela, *In excélso throno* (`T:Epi1-1` a `Epi1-6`).
- **25/1**: o DO remete a Lc 12, 32-34; o app usa Mt 19, 27-29 (`EVANGELHO_DE` no gerador), que é o que o próprio DO lê nas Matinas e o que trazem folhas de Próprios publicadas. Falta conferir num Missal impresso.
- **Condições do Ordinário** (`condOK`): `naoPassio` e `jube` (Paixão em Ramos, terça e quarta-feira Santa, RM 472), `umaLeitura` (com várias leituras, o *Dóminus vobíscum* só antes da última oração); o Aspérges perde o Glória Patri na Paixão.
- **Prefácios que o DO não dá para 1962**: Apóstolos em 11/5 (RM 497), Comum em Corpus Christi (RM 482, 484, 498). Férias depois da Trindade: Missa `Pent01-0a`.
- **Tabela de correções** (`tools/missal/correcoes.tsv`): por arquivo (`la-tempora`, `la-sancti`, `la-ordo`, `comemoracoes`), Missa e parte, com as palavras em volta e a fonte. As linhas valem na ordem. `gerar_comemoracoes.py` acha a tradução sem olhar os acentos. Linha que não acha o seu texto para o gerador: se a fonte mudar, rever a linha. Acento novo de leitura entra aqui, nunca por troca geral ("loquéris" e "lóqueris" existem os dois).
- **Correções gerais do latim do DO** (`CORRECOES_TEXTO` em `gerar_missal.py`, valem também para as comemorações): cada uma tem a grafia certa no próprio DO ou na Vulgata dele (`horas/Help/vulgate.txt`, acentuada; é a segunda fonte para dúvida de leitura). Mudou o latim: mudar a chave em `traducao/linhas/*.tsv`.
- **Tu e vós:** a Deus, na oração, sempre "vós"; quem fala com Jesus na narração do Evangelho, "tu". O Salmo 44 à virgem e a saudação do Anjo na narração também vão em "tu" (a oração Ave, Maria mantém "convosco").  
- **Férias da semana de Corpus Christi** (`Pent02-1` a `-4`): Missa do 2º domingo (RM 299). **São Lourenço:** sem Credo (RM 476 b). **Vigílias** com texto do Comum dos Apóstolos ou de papas: prefácio comum.
- Não feito: RM 438b (trocar a oração quando as duas são quase iguais).
- Testes: `velas.js`, `comemoracoes.js`, `quinta-santa.js`, `nomes.js` (o latim, com `DO_REPO=<pasta do DO>`).

### 3.6 Missa nova (`novus.js`, `novus.css`, `novus-dados.js`)

- Seletor "Missal de 1962 | Missa nova" no topo da Missa; chave `missaRito` (padrão `1962`). "Ler o Próprio" e "Domingo em casa" abrem sempre o de 1962.
- `novusDoDia(data)` dá nome, grau, cor, ciclos, memórias facultativas e **só as referências** das leituras (*Ordo Lectionum Missae* de 1981), com as transferências do Brasil. `novus-dados.js` é **gerado** por `node tools/novus/montar.js` (regras em `motor.js`, santos em `santos.txt`); não editar à mão. Licenças em `data/novus/`. São Carlo Acutis fica fora até haver confirmação da Santa Sé; graus de alguns santos do Brasil vêm só do romcal.
- Ordem da Missa: rubricas com palavras do app; o latim é só o que `ordinario.json` já traz e que não mudou em 1969, conferido parte por parte com o *Missale Romanum* de 2008 (fonte **só de conferência**: não copiar). O convite ao Pai-Nosso sai sem "Orémus". Cânon, Confiteor, ofertório, prefácios e orações próprias ficam fora.
- **Textos com direitos reservados** só entram por "Usar meu arquivo" (formato em `tools/novus/FORMATO.txt`, modelo com textos falsos): validador estrito, guardado só em IndexedDB (`stp-novus`). Nunca no repositório, na cópia de segurança, no precache nem no cartão.
- Testes: `novus.js`, `novus-arquivo.js`. `scripts.js` acusa nome declarado em dois arquivos (desliga o segundo inteiro, sem aviso).

**Abrir depressa** (`aliviarMissa`, `missal.js`): ao abrir, só as partes à vista são dispostas; as outras ficam com `content-visibility:auto` (`.m-leve`) e a altura guardada em memória na última visita, e são soltas uma a uma com a tela parada. Sem altura guardada, só quem abre no começo da página ganha isso, para o lugar da leitura cair na linha certa. O Índice solta tudo antes de saltar. O missal é lido do aparelho 1 s depois de o app abrir.
**Pronta de antemão** (`PRONTA`, `index.html`): lido o missal e com o app parado, a Missa e as outras três seções da barra são desenhadas escondidas; abrir uma delas só a mostra (`PRONTA.usar`, e `mRetomar` na Missa). Vale dez minutos e só se nada foi gravado no `store`, o dia não virou e a letra é a mesma. A tela de onde se sai também é aproveitada, com as partes leves de novo (`realiviarMissa`). Quem redesenha uma tela não pode depender de ela estar à vista: medir só depois de aberta.
