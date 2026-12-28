/* === Dados da Missa nova: calendário e referências das leituras ===
   Rito romano atual (Calendário Romano Geral) com o próprio do Brasil. Nada aqui se mistura com o calendário de 1962.
   Só fatos: nomes, graus, cores, datas e referências bíblicas. Nenhum texto litúrgico, oração, refrão ou tradução.
   novusDoDia(data) → { iso, nome, nomeLa, grau, cor, tempo, semana, cicloDominical, cicloFerial, facultativas: [nome],
     leituras: [{ tipo: 'primeira|salmo|segunda|evangelho', ref, rotulo? }], fontes: [texto],
     missas?: [{ nome, leituras }] (dias de várias Missas; `leituras` é a do dia), nota? }
   `ref` é null quando a referência não pôde ser conferida. " ou " separa opções (forma breve inclusive).
   Salmos: número da Vulgata, como no lecionário, com o hebraico entre parênteses: Sl 121(122).
   Só declarações, sem DOM. ARQUIVO GERADO por tools/novus/montar.js: mude tools/novus/motor.js ou santos.txt e gere de novo. */
const NV_FONTES = ['Calendário Romano Geral: normas do Ano Litúrgico e decretos até novembro de 2025, conferidos com romcal (MIT) e Liturgical Calendar API (Apache 2.0)',
  'Próprio do Brasil: romcal, que cita o Diretório Litúrgico de 2025; graus conferidos em parte',
  'Referências das leituras: Ordo Lectionum Missae (1981), pela Liturgical Calendar API (Apache 2.0). O Lecionário da CNBB pode trazer versículos ligeiramente diferentes'];
/* data|grau|cor|chave|nome; b = próprio do Brasil */
const NV_SANTOS = `01-02|M|w|StsBasilGreg|São Basílio Magno e São Gregório Nazianzeno, bispos e doutores da Igreja
01-03|m|w|NameJesus|Santíssimo Nome de Jesus
01-07|m|w|StRayPenyafort|São Raimundo de Penyafort, presbítero
01-13|m|w|StHilaryPoitiers|Santo Hilário, bispo e doutor da Igreja
01-17|M|w|StAnthonyEgypt|Santo Antão, abade
01-20|m|r|StFabianPope|São Fabiano, papa e mártir
01-20|m|r|StSebastian|São Sebastião, mártir
01-21|M|r|StAgnes|Santa Inês, virgem e mártir
01-22|m|r|StVincentDeacon|São Vicente, diácono e mártir
01-24|M|w|StFrancisDeSales|São Francisco de Sales, bispo e doutor da Igreja
01-25|f|w|ConversionStPaul|Conversão de São Paulo, Apóstolo
01-26|M|w|StsTimothyTitus|São Timóteo e São Tito, bispos
01-27|m|w|StAngelaMerici|Santa Ângela Mérici, virgem
01-28|M|w|StThomasAquinas|Santo Tomás de Aquino, presbítero e doutor da Igreja
01-31|M|w|StJohnBosco|São João Bosco, presbítero
02-02|F|w|Presentation|Apresentação do Senhor
02-03|m|r|StBlase|São Brás, bispo e mártir
02-03|m|w|StAnsgar|Santo Oscar, bispo
02-05|M|r|StAgatha|Santa Águeda, virgem e mártir
02-06|M|r|StsPaulMiki|São Paulo Miki e companheiros, mártires
02-08|m|w|StJeromeEmiliani|São Jerônimo Emiliani
02-08|m|w|StJosephineBakhita|Santa Josefina Bakhita, virgem
02-10|M|w|StScholastica|Santa Escolástica, virgem
02-11|m|w|OurLadyOfLourdes|Nossa Senhora de Lourdes
02-14|M|w|StsCyrilMethodius|São Cirilo, monge, e São Metódio, bispo
02-17|m|w|SevenHolyFounders|Sete Santos Fundadores dos Servitas
02-21|m|w|StPeterDamian|São Pedro Damião, bispo e doutor da Igreja
02-22|f|w|ChairStPeter|Cátedra de São Pedro, Apóstolo
02-23|M|r|StPolycarp|São Policarpo, bispo e mártir
02-27|m|w|StGregoryNarek|São Gregório de Narek, abade e doutor da Igreja
03-04|m|w|StCasimir|São Casimiro
03-07|M|r|StsPerpetuaFelicity|Santas Perpétua e Felicidade, mártires
03-08|m|w|StJohnGod|São João de Deus, religioso
03-09|m|w|StFrancesRome|Santa Francisca Romana, religiosa
03-17|m|w|StPatrick|São Patrício, bispo
03-18|m|w|StCyrilJerusalem|São Cirilo de Jerusalém, bispo e doutor da Igreja
03-23|m|w|StTuribius|São Turíbio de Mogrovejo, bispo
04-02|m|w|StFrancisPaola|São Francisco de Paula, eremita
04-04|m|w|StIsidore|Santo Isidoro, bispo e doutor da Igreja
04-05|m|w|StVincentFerrer|São Vicente Ferrer, presbítero
04-07|M|w|StJohnBaptistDeLaSalle|São João Batista de La Salle, presbítero
04-11|M|r|StStanislaus|Santo Estanislau, bispo e mártir
04-13|m|r|StMartinPope|São Martinho I, papa e mártir
04-21|m|w|StAnselm|Santo Anselmo, bispo e doutor da Igreja
04-23|m|r|StGeorge|São Jorge, mártir
04-23|m|r|StAdalbert|Santo Adalberto, bispo e mártir
04-24|m|r|StFidelisSigmaringen|São Fidélis de Sigmaringa, presbítero e mártir
04-25|f|r|StMarkEvangelist|São Marcos, Evangelista
04-28|m|r|StPeterChanel|São Pedro Chanel, presbítero e mártir
04-28|m|w|StLouisGrignionMontfort|São Luís Maria Grignion de Montfort, presbítero
04-29|M|w|StCatherineSiena|Santa Catarina de Sena, virgem e doutora da Igreja
04-30|m|w|StPiusV|São Pio V, papa
05-01|m|w|StJosephWorker|São José Operário
05-02|M|w|StAthanasius|Santo Atanásio, bispo e doutor da Igreja
05-03|f|r|StsPhilipJames|São Filipe e São Tiago, Apóstolos
05-10|m|w|StJohnAvila|São João de Ávila, presbítero e doutor da Igreja
05-12|m|r|StsNereusAchilleus|São Nereu e Santo Aquiles, mártires
05-12|m|r|StPancras|São Pancrácio, mártir
05-13|m|w|OurLadyOfFatima|Nossa Senhora de Fátima
05-14|f|r|StMatthiasAp|São Matias, Apóstolo
05-18|m|r|StJohnIPope|São João I, papa e mártir
05-20|m|w|StBernardineSiena|São Bernardino de Sena, presbítero
05-21|m|r|StChristopherMagallanes|São Cristóvão Magallanes, presbítero, e companheiros, mártires
05-22|m|w|StRitaCascia|Santa Rita de Cássia, religiosa
05-25|m|w|StBedeVenerable|São Beda, o Venerável, presbítero e doutor da Igreja
05-25|m|w|StGregoryVII|São Gregório VII, papa
05-25|m|w|StMaryMagdalenePazzi|Santa Maria Madalena de Pazzi, virgem
05-26|M|w|StPhilipNeri|São Filipe Néri, presbítero
05-27|m|w|StAugustineCanterbury|Santo Agostinho de Cantuária, bispo
05-29|m|w|StPaulVI|São Paulo VI, papa
05-31|f|w|Visitation|Visitação de Nossa Senhora
06-01|M|r|StJustinMartyr|São Justino, mártir
06-02|m|r|StsMarcellinusPeter|São Marcelino e São Pedro, mártires
06-03|M|r|StsCharlesLwanga|São Carlos Lwanga e companheiros, mártires
06-05|M|r|StBoniface|São Bonifácio, bispo e mártir
06-06|m|w|StNorbert|São Norberto, bispo
06-08|bm|w|StEphrem|Santo Efrém, diácono e doutor da Igreja
06-09|bM|w|-|São José de Anchieta, presbítero
06-11|M|r|StBarnabasAp|São Barnabé, Apóstolo
06-13|M|w|StAnthonyPadua|Santo Antônio de Pádua (de Lisboa), presbítero e doutor da Igreja
06-19|m|w|StRomuald|São Romualdo, abade
06-21|M|w|StAloysiusGonzaga|São Luís Gonzaga, religioso
06-22|m|w|StPaulinusNola|São Paulino de Nola, bispo
06-22|m|r|StsJohnFisherThomasMore|São João Fisher, bispo, e São Tomás More, mártires
06-27|m|w|StCyrilAlexandria|São Cirilo de Alexandria, bispo e doutor da Igreja
06-28|M|r|StIrenaeus|Santo Irineu, bispo, mártir e doutor da Igreja
06-30|m|r|FirstMartyrsRome|Santos Protomártires da Igreja de Roma
07-03|f|r|StThomasAp|São Tomé, Apóstolo
07-04|m|w|StElizabethPortugal|Santa Isabel de Portugal
07-05|m|w|StAnthonyZaccaria|Santo Antônio Maria Zaccaria, presbítero
07-06|m|r|StMariaGoretti|Santa Maria Goretti, virgem e mártir
07-08|bm|r|StAugustineZhaoRong|Santo Agostinho Zhao Rong, presbítero, e companheiros, mártires
07-09|bM|w|-|Santa Paulina do Coração Agonizante de Jesus, virgem
07-11|M|w|StBenedict|São Bento, abade
07-13|m|w|StHenry|Santo Henrique
07-14|m|w|StCamillusDeLellis|São Camilo de Lellis, presbítero
07-15|M|w|StBonaventure|São Boaventura, bispo e doutor da Igreja
07-16|bf|w|OurLadyOfMountCarmel|Nossa Senhora do Carmo
07-17|bM|r|-|Bem-aventurado Inácio de Azevedo, presbítero, e companheiros, mártires
07-20|m|r|StApollinaris|Santo Apolinário, bispo e mártir
07-21|m|w|StLawrenceBrindisi|São Lourenço de Bríndisi, presbítero e doutor da Igreja
07-22|f|w|StMaryMagdalene|Santa Maria Madalena
07-23|m|w|StBridget|Santa Brígida, religiosa
07-24|m|w|StSharbelMakhluf|São Charbel Makhluf, presbítero
07-25|f|r|StJamesAp|São Tiago, Apóstolo
07-26|M|w|StsJoachimAnne|São Joaquim e Sant’Ana, pais de Nossa Senhora
07-29|M|w|StMartha|Santos Marta, Maria e Lázaro
07-30|m|w|StPeterChrysologus|São Pedro Crisólogo, bispo e doutor da Igreja
07-31|M|w|StIgnatiusLoyola|Santo Inácio de Loyola, presbítero
08-01|M|w|StAlphonsusMariaDeLiguori|Santo Afonso Maria de Ligório, bispo e doutor da Igreja
08-02|m|w|StEusebius|Santo Eusébio de Vercelli, bispo
08-02|m|w|StPeterJulianEymard|São Pedro Julião Eymard, presbítero
08-04|M|w|StJeanVianney|São João Maria Vianney, presbítero
08-05|m|w|DedicationStMaryMajor|Dedicação da Basílica de Santa Maria Maior
08-06|F|w|Transfiguration|Transfiguração do Senhor
08-07|m|r|StSixtusIIPope|São Sisto II, papa, e companheiros, mártires
08-07|m|w|StCajetan|São Caetano, presbítero
08-08|M|w|StDominic|São Domingos, presbítero
08-09|m|r|StEdithStein|Santa Teresa Benedita da Cruz, virgem e mártir
08-10|f|r|StLawrenceDeacon|São Lourenço, diácono e mártir
08-11|M|w|StClare|Santa Clara, virgem
08-12|m|w|StJaneFrancesDeChantal|Santa Joana Francisca de Chantal, religiosa
08-12|bm|r|StsPontianHippolytus|São Ponciano, papa, e Santo Hipólito, presbítero, mártires
08-13|bM|w|-|Santa Dulce Lopes Pontes, virgem
08-14|M|r|StMaximilianKolbe|São Maximiliano Maria Kolbe, presbítero e mártir
08-16|m|w|StStephenHungary|Santo Estêvão da Hungria
08-19|m|w|StJohnEudes|São João Eudes, presbítero
08-20|M|w|StBernardClairvaux|São Bernardo, abade e doutor da Igreja
08-21|M|w|StPiusX|São Pio X, papa
08-22|M|w|QueenshipMary|Nossa Senhora Rainha
08-23|bf|w|StRoseLima|Santa Rosa de Lima, virgem, padroeira da América Latina
08-24|f|r|StBartholomewAp|São Bartolomeu, Apóstolo
08-25|m|w|StLouis|São Luís de França
08-25|m|w|StJosephCalasanz|São José de Calasanz, presbítero
08-27|M|w|StMonica|Santa Mônica
08-28|M|w|StAugustineHippo|Santo Agostinho, bispo e doutor da Igreja
08-29|M|r|BeheadingJohnBaptist|Martírio de São João Batista
09-03|M|w|StGregoryGreat|São Gregório Magno, papa e doutor da Igreja
09-05|m|w|StMotherTeresa|Santa Teresa de Calcutá, virgem
09-08|f|w|NativityVirginMary|Natividade de Nossa Senhora
09-09|m|w|StPeterClaver|São Pedro Claver, presbítero
09-12|m|w|HolyNameMary|Santíssimo Nome de Maria
09-13|M|w|StJohnChrysostom|São João Crisóstomo, bispo e doutor da Igreja
09-14|F|r|ExaltationCross|Exaltação da Santa Cruz
09-15|M|w|OurLadyOfSorrows|Nossa Senhora das Dores
09-16|M|r|StsCorneliusCyprian|São Cornélio, papa, e São Cipriano, bispo, mártires
09-17|m|w|StRobertBellarmine|São Roberto Belarmino, bispo e doutor da Igreja
09-17|m|w|StHildegardBingen|Santa Hildegarda de Bingen, virgem e doutora da Igreja
09-19|m|r|StJanuarius|São Januário, bispo e mártir
09-20|M|r|StAndrewKimTaegon|Santo André Kim Taegon, presbítero, São Paulo Chong Hasang e companheiros, mártires
09-21|f|r|StMatthewEvangelist|São Mateus, Apóstolo e Evangelista
09-23|M|w|StPioPietrelcina|São Pio de Pietrelcina, presbítero
09-26|m|r|StsCosmasDamian|São Cosme e São Damião, mártires
09-27|M|w|StVincentDePaul|São Vicente de Paulo, presbítero
09-28|m|r|StWenceslaus|São Venceslau, mártir
09-28|m|r|StsLawrenceRuiz|São Lourenço Ruiz e companheiros, mártires
09-29|f|w|StsArchangels|São Miguel, São Gabriel e São Rafael, Arcanjos
09-30|M|w|StJerome|São Jerônimo, presbítero e doutor da Igreja
10-01|M|w|StThereseChildJesus|Santa Teresa do Menino Jesus, virgem e doutora da Igreja
10-02|M|w|GuardianAngels|Santos Anjos da Guarda
10-03|bM|r|-|Santos André de Soveral e Ambrósio Francisco Ferro, presbíteros, e companheiros, mártires
10-04|M|w|StFrancisAssisi|São Francisco de Assis
10-05|bm|w|-|São Benedito, o Negro, religioso
10-06|m|w|StBruno|São Bruno, presbítero
10-06|bm|w|StFaustinaKowalska|Santa Faustina Kowalska, virgem
10-07|M|w|OurLadyOfTheRosary|Nossa Senhora do Rosário
10-09|m|r|StDenis|São Dionísio, bispo, e companheiros, mártires
10-09|m|w|StJohnLeonardi|São João Leonardi, presbítero
10-09|m|w|StJohnNewman|São João Henrique Newman, presbítero e doutor da Igreja
10-11|m|w|StJohnXXIII|São João XXIII, papa
10-14|m|r|StCallistusIPope|São Calisto I, papa e mártir
10-15|M|w|StTeresaJesus|Santa Teresa de Jesus, virgem e doutora da Igreja
10-16|m|w|StHedwig|Santa Edwiges, religiosa
10-16|m|w|StMargaretAlacoque|Santa Margarida Maria Alacoque, virgem
10-17|M|r|StIgnatiusAntioch|Santo Inácio de Antioquia, bispo e mártir
10-18|f|r|StLukeEvangelist|São Lucas, Evangelista
10-19|bm|w|-|São Pedro de Alcântara, presbítero
10-19|m|r|StsJeanBrebeuf|São João de Brébeuf e Santo Isaac Jogues, presbíteros, e companheiros, mártires
10-19|m|w|StPaulCross|São Paulo da Cruz, presbítero
10-22|m|w|StJohnPaulII|São João Paulo II, papa
10-23|m|w|StJohnCapistrano|São João de Capistrano, presbítero
10-24|m|w|StAnthonyMaryClaret|Santo Antônio Maria Claret, bispo
10-25|bM|w|-|Santo Antônio de Sant’Ana Galvão, presbítero
10-28|f|r|StSimonStJudeAp|São Simão e São Judas Tadeu, Apóstolos
11-03|m|w|StMartinPorres|São Martinho de Lima (de Porres), religioso
11-04|M|w|StCharlesBorromeo|São Carlos Borromeu, bispo
11-09|F|w|DedicationLateran|Dedicação da Basílica do Latrão
11-10|M|w|StLeoGreat|São Leão Magno, papa e doutor da Igreja
11-11|M|w|StMartinTours|São Martinho de Tours, bispo
11-12|M|r|StJosaphat|São Josafá, bispo e mártir
11-15|m|w|StAlbertGreat|Santo Alberto Magno, bispo e doutor da Igreja
11-16|m|w|StMargaretScotland|Santa Margarida da Escócia
11-16|m|w|StGertrudeGreat|Santa Gertrudes, virgem
11-17|M|w|StElizabethHungary|Santa Isabel da Hungria, religiosa
11-18|m|w|DedicationStsPeterPaul|Dedicação das Basílicas de São Pedro e São Paulo, Apóstolos
11-19|bM|r|-|São Roque González, Santo Afonso Rodríguez e São João del Castillo, presbíteros e mártires
11-21|M|w|PresentationMary|Apresentação de Nossa Senhora
11-22|M|r|StCecilia|Santa Cecília, virgem e mártir
11-23|m|r|StClementIPope|São Clemente I, papa e mártir
11-23|m|w|StColumban|São Columbano, abade
11-24|M|r|StAndrewDungLac|Santo André Dung-Lac, presbítero, e companheiros, mártires
11-25|m|r|StCatherineAlexandria|Santa Catarina de Alexandria, virgem e mártir
11-30|f|r|StAndrewAp|Santo André, Apóstolo
12-03|M|w|StFrancisXavier|São Francisco Xavier, presbítero
12-04|m|w|StJohnDamascene|São João Damasceno, presbítero e doutor da Igreja
12-06|m|w|StNicholas|São Nicolau, bispo
12-07|M|w|StAmbrose|Santo Ambrósio, bispo e doutor da Igreja
12-09|m|w|JuanDiego|São João Diego Cuauhtlatoatzin
12-10|m|w|OurLadyOfLoreto|Nossa Senhora de Loreto
12-11|m|w|StDamasusIPope|São Dâmaso I, papa
12-12|bf|w|OurLadyOfGuadalupe|Nossa Senhora de Guadalupe, padroeira da América Latina
12-13|M|r|StLucySyracuse|Santa Luzia, virgem e mártir
12-14|M|w|StJohnCross|São João da Cruz, presbítero e doutor da Igreja
12-21|m|w|StPeterCanisius|São Pedro Canísio, presbítero e doutor da Igreja
12-23|m|w|StJohnKanty|São João Câncio, presbítero
12-26|f|r|StStephenProtomartyr|Santo Estêvão, primeiro mártir
12-27|f|w|StJohnEvangelist|São João, Apóstolo e Evangelista
12-28|f|r|HolyInnocents|Santos Inocentes, mártires
12-29|m|r|StThomasBecket|São Tomás Becket, bispo e mártir
12-31|m|w|StSylvesterIPope|São Silvestre I, papa`;
const NV_LATIM = {"Advent1":"Dominica I Adventus",
"Advent2":"Dominica II Adventus",
"Advent3":"Dominica III Adventus",
"Advent4":"Dominica IV Adventus",
"Christmas":"In Nativitate Domini",
"HolyFamily":"Sanctæ Familiæ Iesu, Mariæ et Ioseph",
"MaryMotherOfGod":"Sollemnitas Sanctæ Dei Genetricis Mariæ",
"Christmas2":"Dominica II post Nativitatem",
"Epiphany":"In Epiphania Domini",
"BaptismLord":"In Baptismate Domini",
"OrdSunday2":"Dominica II “per annum”",
"OrdSunday3":"Dominica III “per annum”",
"OrdSunday4":"Dominica IV “per annum”",
"OrdSunday5":"Dominica V “per annum”",
"OrdSunday6":"Dominica VI “per annum”",
"OrdSunday7":"Dominica VII “per annum”",
"OrdSunday8":"Dominica VIII “per annum”",
"OrdSunday9":"Dominica IX “per annum”",
"OrdSunday10":"Dominica X “per annum”",
"OrdSunday11":"Dominica XI “per annum”",
"OrdSunday12":"Dominica XII “per annum”",
"OrdSunday13":"Dominica XIII “per annum”",
"OrdSunday14":"Dominica XIV “per annum”",
"OrdSunday15":"Dominica XV “per annum”",
"OrdSunday16":"Dominica XVI “per annum”",
"OrdSunday17":"Dominica XVII “per annum”",
"OrdSunday18":"Dominica XVIII “per annum”",
"OrdSunday19":"Dominica XIX “per annum”",
"OrdSunday20":"Dominica XX “per annum”",
"OrdSunday21":"Dominica XXI “per annum”",
"OrdSunday22":"Dominica XXII “per annum”",
"OrdSunday23":"Dominica XXIII “per annum”",
"OrdSunday24":"Dominica XXIV “per annum”",
"OrdSunday25":"Dominica XXV “per annum”",
"OrdSunday26":"Dominica XXVI “per annum”",
"OrdSunday27":"Dominica XXVII “per annum”",
"OrdSunday28":"Dominica XXVIII “per annum”",
"OrdSunday29":"Dominica XXIX “per annum”",
"OrdSunday30":"Dominica XXX “per annum”",
"OrdSunday31":"Dominica XXXI “per annum”",
"OrdSunday32":"Dominica XXXII “per annum”",
"OrdSunday33":"Dominica XXXIII “per annum”",
"AshWednesday":"Feria IV Cinerum",
"Lent1":"Dominica I in Quadragesima",
"Lent2":"Dominica II in Quadragesima",
"Lent3":"Dominica III in Quadragesima",
"Lent4":"Dominica IV in Quadragesima",
"Lent5":"Dominica V in Quadragesima",
"PalmSun":"Dominica in Palmis de Passione Domini",
"MonHolyWeek":"Feria II Hebdomadæ Sanctæ",
"TueHolyWeek":"Feria III Hebdomadæ Sanctæ",
"WedHolyWeek":"Feria IV Hebdomadæ Sanctæ",
"HolyThurs":"Feria V in Cena Domini",
"GoodFri":"Feria VI in Passione Domini",
"EasterVigil":"Vigilia paschalis in nocte sancta",
"Easter":"Dominica Paschæ in Resurrectione Domini",
"MonOctaveEaster":"Feria II infra Octavam Paschæ",
"TueOctaveEaster":"Feria III infra Octavam Paschæ",
"WedOctaveEaster":"Feria IV infra Octavam Paschæ",
"ThuOctaveEaster":"Feria V infra Octavam Paschæ",
"FriOctaveEaster":"Feria VI infra Octavam Paschæ",
"SatOctaveEaster":"Sabbato infra Octavam Paschæ",
"Easter2":"Dominica II Paschæ",
"Easter3":"Dominica III Paschæ",
"Easter4":"Dominica IV Paschæ",
"Easter5":"Dominica V Paschæ",
"Easter6":"Dominica VI Paschæ",
"Easter7":"Dominica VII Paschæ",
"Ascension":"In Ascensione Domini",
"Pentecost":"Dominica Pentecostes",
"Trinity":"Sanctissimæ Trinitatis",
"CorpusChristi":"Ss.mi Corporis et Sanguinis Christi",
"SacredHeart":"Sacratissimi Cordis Iesu",
"ImmaculateHeart":"Immaculati Cordis beatæ Mariæ Virginis",
"ChristKing":"Domini nostri Iesu Christi universorum Regis",
"StsBasilGreg":"Sancti Basilii Magni et Gregorii Nazianzeni, episcoporum et Ecclesiæ doctorum",
"StRayPenyafort":"Sancti Raimundi de Penyafort, presbyteri",
"StHilaryPoitiers":"Sancti Hilarii, episcopi et Ecclesiæ doctoris",
"StAnthonyEgypt":"Sancti Antonii, abbatis",
"StFabianPope":"Sancti Fabiani, papæ et martyris",
"StSebastian":"Sancti Sebastiani, martyris",
"StAgnes":"Sanctæ Agnetis, virginis et martyris",
"StVincentDeacon":"Sancti Vincentii, diaconi et martyris",
"StFrancisDeSales":"Sancti Francisci de Sales, episcopi et Ecclesiæ doctoris",
"ConversionStPaul":"In Conversione Sancti Pauli, apostoli",
"StsTimothyTitus":"Sanctorum Timothei et Titi, episcoporum",
"StAngelaMerici":"Sanctæ Angelæ Merici, virginis",
"StThomasAquinas":"Sancti Thomæ de Aquino, presbyteri et Ecclesiæ doctoris",
"StJohnBosco":"Sancti Ioannis Bosco, presbyteri",
"Presentation":"In Præsentatione Domini",
"StBlase":"Sancti Blasii, episcopi et martyris",
"StAnsgar":"Sancti Ansgarii, episcopi",
"StAgatha":"Sanctæ Agathæ, virginis et martyris",
"StsPaulMiki":"Sanctorum Pauli Miki et sociorum, martyrum",
"StJeromeEmiliani":"Sancti Hieronymi Emiliani",
"StScholastica":"Sanctæ Scholasticæ, virginis",
"OurLadyOfLourdes":"Beatæ Mariæ Virginis de Lourdes",
"StsCyrilMethodius":"Sancti Cyrilli, monachi, et Methodii, episcopi",
"SevenHolyFounders":"Sanctorum septem Fundatorum Ordinis Servorum beatæ Mariæ Virginis",
"StPeterDamian":"Sancti Petri Damiani, episcopi et Ecclesiæ doctoris",
"ChairStPeter":"Cathedræ Sancti Petri, apostoli",
"StPolycarp":"Sancti Polycarpi, episcopi et martyris",
"StCasimir":"Sancti Casimiri",
"StsPerpetuaFelicity":"Sanctarum Perpetuæ et Felicitatis, martyrum",
"StJohnGod":"Sancti Ioannis a Deo, religiosi",
"StFrancesRome":"Sanctæ Franciscæ Romanæ, religiosæ",
"StPatrick":"Sancti Patricii, episcopi",
"StCyrilJerusalem":"Sancti Cyrilli Hierosolymitani, episcopi et Ecclesiæ doctoris",
"StJoseph":"Sancti Ioseph, sponsi beatæ Mariæ Virginis",
"StTuribius":"Sancti Turibii de Mogrovejo, episcopi",
"Annunciation":"In Annuntiatione Domini",
"StFrancisPaola":"Sancti Francisci de Paola, eremitæ",
"StIsidore":"Sancti Isidori, episcopi et Ecclesiæ doctoris",
"StVincentFerrer":"Sancti Vincentii Ferrer, presbyteri",
"StJohnBaptistDeLaSalle":"Sancti Ioannis Baptistæ de la Salle, presbyteri",
"StStanislaus":"Sancti Stanislai, episcopi et martyris",
"StMartinPope":"Sancti Martini I, papæ et martyris",
"StAnselm":"Sancti Anselmi, episcopi et Ecclesiæ doctoris",
"StGeorge":"Sancti Georgii, martyris",
"StFidelisSigmaringen":"Sancti Fidelis de Sigmaringen, presbyteri et martyris",
"StMarkEvangelist":"Sancti Marci, evangelistæ",
"StPeterChanel":"Sancti Petri Chanel, presbyteri et martyris",
"StCatherineSiena":"Sanctæ Catharinæ Senensis, virginis et Ecclesiæ doctoris",
"StPiusV":"Sancti Pii V, papæ",
"StJosephWorker":"Sancti Ioseph opificis",
"StAthanasius":"Sancti Athanasii, episcopi et Ecclesiæ doctoris",
"StsPhilipJames":"Sanctorum Philippi et Iacobi, apostolorum",
"StsNereusAchilleus":"Sanctorum Nerei et Achillei, martyrum",
"StPancras":"Sancti Pancratii, martyris",
"StMatthiasAp":"Sancti Matthiæ, apostoli",
"StJohnIPope":"Sancti Ioannis I, papæ et martyris",
"StBernardineSiena":"Sancti Bernardini Senensis, presbyteri",
"StBedeVenerable":"Sancti Bedæ Venerabilis, presbyteri et Ecclesiæ doctoris",
"StGregoryVII":"Sancti Gregorii VII, papæ",
"StMaryMagdalenePazzi":"Sanctæ Mariæ Magdalenæ de' Pazzi, virginis",
"StPhilipNeri":"Sancti Philippi Neri, presbyteri",
"StAugustineCanterbury":"Sancti Augustini Cantuariensis, episcopi",
"Visitation":"In Visitatione Beatæ Mariæ Virginis",
"StJustinMartyr":"Sancti Iustini, martyris",
"StsMarcellinusPeter":"Sanctorum Marcellini et Petri, martyrum",
"StsCharlesLwanga":"Sanctorum Caroli Lwanga et sociorum, martyrum",
"StBoniface":"Sancti Bonifatii, episcopi et martyris",
"StNorbert":"Sancti Norberti, episcopi",
"StEphrem":"Sancti Ephræm, diaconi et Ecclesiæ doctoris",
"StBarnabasAp":"Sancti Barnabæ, apostoli",
"StAnthonyPadua":"Sancti Antonii de Padova, presbyteri et Ecclesiæ doctoris",
"StRomuald":"Sancti Romualdi, abbatis",
"StAloysiusGonzaga":"Sancti Aloisii Gonzaga, religiosi",
"StPaulinusNola":"Sancti Paulini Nolani, episcopi",
"StsJohnFisherThomasMore":"Sanctorum Ioannis Fisher, episcopi, et Thomæ More, martyrum",
"NativityJohnBaptist":"In Nativitate Sancti Ioannis Baptistæ",
"StCyrilAlexandria":"Sancti Cyrilli Alexandrini, episcopi et Ecclesiæ doctoris",
"StIrenaeus":"Sancti Irenæi, episcopi et martyris et Ecclesiæ doctoris",
"StsPeterPaulAp":"Sanctorum Petri et Pauli, apostolorum",
"FirstMartyrsRome":"Sanctorum Protomartyrum sanctæ Romanæ Ecclesiæ",
"StThomasAp":"Sancti Thomæ, apostoli",
"StElizabethPortugal":"Sanctæ Elisabeth Lusitaniæ",
"StAnthonyZaccaria":"Sancti Antonii Mariæ Zaccaria, presbyteri",
"StMariaGoretti":"Sanctæ Mariæ Goretti, virginis et martyris",
"StBenedict":"Sancti Benedicti, abbatis",
"StHenry":"Sancti Henrici",
"StCamillusDeLellis":"Sancti Camilli de Lellis, presbyteri",
"StBonaventure":"Sancti Bonaventuræ, episcopi et Ecclesiæ doctoris",
"OurLadyOfMountCarmel":"Beatæ Mariæ Virginis de Monte Carmelo",
"StLawrenceBrindisi":"Sancti Laurentii de Brindisi, presbyteri et Ecclesiæ doctoris",
"StMaryMagdalene":"Sanctæ Mariæ Magdalenæ",
"StBridget":"Sanctæ Birgittæ, religiosæ",
"StJamesAp":"Sancti Iacobi, apostoli",
"StsJoachimAnne":"Sanctorum Ioachim et Annæ, parentum beatæ Mariæ Virginis",
"StMartha":"Sanctorum Marthæ, Mariæ et Lazari",
"StPeterChrysologus":"Sancti Petri Chrysologi, episcopi et Ecclesiæ doctoris",
"StIgnatiusLoyola":"Sancti Ignatii de Loyola, presbyteri",
"StAlphonsusMariaDeLiguori":"Sancti Alfonsi Mariæ de' Liguori, episcopi et Ecclesiæ doctoris",
"StEusebius":"Sancti Eusebii Vercellensis, episcopi",
"StJeanVianney":"Sancti Ioannis Mariæ Vianney, presbyteri",
"DedicationStMaryMajor":"In Dedicatione basilicæ Sanctæ Mariæ",
"Transfiguration":"In Transfiguratione Domini",
"StSixtusIIPope":"Sanctorum Xysti II, papæ, et sociorum, martyrum",
"StCajetan":"Sancti Caietani, presbyteri",
"StDominic":"Sancti Dominici, presbyteri",
"StLawrenceDeacon":"Sancti Laurentii, diaconi et martyris",
"StClare":"Sanctæ Claræ, virginis",
"StJaneFrancesDeChantal":"Sanctæ Ioannæ Franciscæ de Chantal, religiosæ",
"StsPontianHippolytus":"Sanctorum Pontiani, papæ, et Hippolyti, presbyteri, martyrum",
"Assumption":"In Assumptione Beatæ Mariæ Virginis",
"StStephenHungary":"Sancti Stephani Hungariæ",
"StJohnEudes":"Sancti Ioannis Eudes, presbyteri",
"StBernardClairvaux":"Sancti Bernardi, abbatis et Ecclesiæ doctoris",
"StPiusX":"Sancti Pii X, papæ",
"QueenshipMary":"Beatæ Mariæ Virginis Reginæ",
"StRoseLima":"Sanctæ Rosæ de Lima, virginis",
"StBartholomewAp":"Sancti Bartholomæi, apostoli",
"StLouis":"Sancti Ludovici",
"StJosephCalasanz":"Sancti Iosephi de Calasanz, presbyteri",
"StMonica":"Sanctæ Monicæ",
"StAugustineHippo":"Sancti Augustini, episcopi et Ecclesiæ doctoris",
"BeheadingJohnBaptist":"In Passione Sancti Ioannis Baptistæ",
"StGregoryGreat":"Sancti Gregorii Magni, papæ et Ecclesiæ doctoris",
"NativityVirginMary":"In Nativitate Beatæ Mariæ Virginis",
"StJohnChrysostom":"Sancti Ioannis Chrysostomi, episcopi et Ecclesiæ doctoris",
"ExaltationCross":"In Exaltatione sanctæ Crucis",
"OurLadyOfSorrows":"Beatæ Mariæ Virginis Perdolentis",
"StsCorneliusCyprian":"Sanctorum Cornelii, papæ, et Cypriani, episcopi, martyrum",
"StRobertBellarmine":"Sancti Roberti Bellarmino, episcopi et Ecclesiæ doctoris",
"StJanuarius":"Sancti Ianuarii, episcopi et martyris",
"StMatthewEvangelist":"Sancti Matthæi, apostoli et evangelistæ",
"StsCosmasDamian":"Sanctorum Cosmæ et Damiani, martyrum",
"StVincentDePaul":"Sancti Vincentii de Paul, presbyteri",
"StWenceslaus":"Sancti Venceslai, martyris",
"StsArchangels":"Sanctorum Michælis, Gabrielis et Raphælis, archangelorum",
"StJerome":"Sancti Hieronymi, presbyteri et Ecclesiæ doctoris",
"StThereseChildJesus":"Sanctæ Teresiæ a Iesu Infante, virginis et Ecclesiæ doctoris",
"GuardianAngels":"Sanctorum Angelorum Custodum",
"StFrancisAssisi":"Sancti Francisci Assisiensis",
"StBruno":"Sancti Brunonis, presbyteri",
"OurLadyOfTheRosary":"Beatæ Mariæ Virginis a Rosario",
"StDenis":"Sanctorum Dionysii, episcopi, et sociorum, martyrum",
"StJohnLeonardi":"Sancti Ioannis Leonardi, presbyteri",
"StCallistusIPope":"Sancti Callisti I, papæ et martyris",
"StTeresaJesus":"Sanctæ Teresiæ a Iesu, virginis et Ecclesiæ doctoris",
"StHedwig":"Sanctæ Hedvigis, religiosæ",
"StMargaretAlacoque":"Sanctæ Margaritæ Mariæ Alacoque, virginis",
"StIgnatiusAntioch":"Sancti Ignatii Antiocheni, episcopi et martyris",
"StLukeEvangelist":"Sancti Lucæ, evangelistæ",
"StsJeanBrebeuf":"Sanctorum Ioannis de Brébeuf et Isaac Jogues, presbyterorum, et sociorum, martyrum",
"StPaulCross":"Sancti Pauli a Cruce, presbyteri",
"StJohnCapistrano":"Sancti Ioannis de Capestrano, presbyteri",
"StAnthonyMaryClaret":"Sancti Antonii Mariæ Claret, episcopi",
"StSimonStJudeAp":"Sanctorum Simonis et Iudæ, apostolorum",
"AllSaints":"Omnium Sanctorum",
"AllSouls":"In Commemoratione omnium fidelium defunctorum",
"StMartinPorres":"Sancti Martini de Porres, religiosi",
"StCharlesBorromeo":"Sancti Caroli Borromeo, episcopi",
"DedicationLateran":"In Dedicatione basilicæ Lateranensis",
"StLeoGreat":"Sancti Leonis Magni, papæ et Ecclesiæ doctoris",
"StMartinTours":"Sancti Martini Turonensis, episcopi",
"StJosaphat":"Sancti Iosaphat, episcopi et martyris",
"StAlbertGreat":"Sancti Alberti Magni, episcopi et Ecclesiæ doctoris",
"StMargaretScotland":"Sanctæ Margaritæ Scotiæ",
"StGertrudeGreat":"Sanctæ Gertrudis, virginis",
"StElizabethHungary":"Sanctæ Elisabeth Hungariæ",
"DedicationStsPeterPaul":"In Dedicatione basilicarum Sanctorum Petri et Pauli, apostolorum",
"PresentationMary":"In Præsentatione Beatæ Mariæ Virginis",
"StCecilia":"Sanctæ Cæciliæ, virginis et martyris",
"StClementIPope":"Sancti Clementis I, papæ et martyris",
"StColumban":"Sancti Columbani, abbatis",
"StAndrewAp":"Sancti Andreæ, apostoli",
"StFrancisXavier":"Sancti Francisci Xavier, presbyteri",
"StJohnDamascene":"Sancti Ioannis Damasceni, presbyteri et Ecclesiæ doctoris",
"StNicholas":"Sancti Nicolai, episcopi",
"StAmbrose":"Sancti Ambrosii, episcopi et Ecclesiæ doctoris",
"ImmaculateConception":"In Conceptione Immaculata Beatæ Mariæ Virginis",
"StDamasusIPope":"Sancti Damasi I, papæ",
"StLucySyracuse":"Sanctæ Luciæ, virginis et martyris",
"StJohnCross":"Sancti Ioannis a Cruce, presbyteri et Ecclesiæ doctoris",
"StPeterCanisius":"Sancti Petri Canisii, presbyteri et Ecclesiæ doctoris",
"StJohnKanty":"Sancti Ioannis de Kęty, presbyteri",
"StStephenProtomartyr":"Sancti Stephani, protomartyris",
"StJohnEvangelist":"Sancti Ioannis, apostoli et evangelistæ",
"HolyInnocents":"Sanctorum Innocentium, martyrum",
"StThomasBecket":"Sancti Thomæ Becket, episcopi et martyris",
"StSylvesterIPope":"Sancti Silvestri I, papæ",
"NameJesus":"Sanctissimi Nominis Iesu",
"StJosephineBakhita":"Sanctæ Iosephinæ Bakhita, virginis",
"StAdalbert":"Sancti Adalberti, episcopi et martyris",
"StLouisGrignionMontfort":"Sancti Ludovici Mariæ Grignion de Montfort, presbyteri",
"OurLadyOfFatima":"Beatæ Mariæ Virginis de Fatima",
"StChristopherMagallanes":"Sanctorum Christophori Magallanes, presbyteri, et sociorum, martyrum",
"StRitaCascia":"Sanctæ Ritæ de Cascia, religiosæ",
"StAugustineZhaoRong":"Sanctorum Augustini Zhao Rong, presbyteri, et sociorum, martyrum",
"StApollinaris":"Sancti Apollinaris, episcopi et martyris",
"StSharbelMakhluf":"Sancti Sarbelii Makhlūf, presbyteri",
"StPeterJulianEymard":"Sancti Petri Iuliani Eymard, presbyteri",
"StEdithStein":"Sanctæ Teresiæ Benedictæ a Cruce, virginis et martyris",
"StMaximilianKolbe":"Sancti Maximiliani Mariæ Kolbe, presbyteri et martyris",
"StPeterClaver":"Sancti Petri Claver, presbyteri",
"HolyNameMary":"Sanctissimi Nominis Mariæ",
"StAndrewKimTaegon":"Sanctorum Andreæ Kim Tae-gŏn, presbyteri, et Pauli Chŏng Ha-sang, et sociorum, martyrum",
"StsLawrenceRuiz":"Sanctorum Laurentii Ruiz et sociorum, martyrum",
"StAndrewDungLac":"Sanctorum Andreæ Dũng-Lạc, presbyteri, et sociorum, martyrum",
"StCatherineAlexandria":"Sanctæ Catharinæ Alexandrinæ, virginis et martyris",
"StPioPietrelcina":"Sancti Pii de Pietrelcina, presbyteri",
"OurLadyOfGuadalupe":"Beatæ Mariæ Virginis de Guadalupe",
"JuanDiego":"Sancti Ioannis Didaci Cuauhtlatoatzin",
"MaryMotherChurch":"Beatæ Mariæ Virginis, Ecclesiæ Matris",
"OurLadyOfLoreto":"Beatæ Mariæ Virginis de Loreto",
"StFaustinaKowalska":"Sanctæ Faustinæ Kowalska, virginis",
"StGregoryNarek":"Sancti Gregorii Narecensis, abbatis et Ecclesiæ doctoris",
"StHildegardBingen":"Sanctæ Hildegardis Bingensis, virginis et Ecclesiæ doctoris",
"StJohnAvila":"Sancti Ioannis De Avila, presbyteri et Ecclesiæ doctoris",
"StJohnNewman":"Sancti Ioannis Henrici Newman, presbyteri et Ecclesiæ doctoris",
"StJohnPaulII":"Sancti Ioannis Pauli II, papæ",
"StJohnXXIII":"Sancti Ioannis XXIII, papæ",
"StMotherTeresa":"Sanctæ Teresiæ de Calcutta, virginis",
"StPaulVI":"Sancti Pauli VI, papæ"};
/* chave[.ciclo]=tipo[rótulo]:referência~… (p primeira, s salmo, g segunda, e evangelho) */
const NV_LEITURAS = `Advent1.A=p:Is 2,1-5~s:Sl 121(122),1-2.3-4.4-5.6-7.8-9~g:Rm 13,11-14a~e:Mt 24,37-44
Advent2.A=p:Is 11,1-10~s:Sl 71(72),1-2.7-8.12-13.17~g:Rm 15,4-9~e:Mt 3,1-12
Advent3.A=p:Is 35,1-6a.10~s:Sl 145(146),6-7.8-9.9-10~g:Tg 5,7-10~e:Mt 11,2-11
Advent4.A=p:Is 7,10-14~s:Sl 23(24),1-2.3-4.5-6~g:Rm 1,1-7~e:Mt 1,18-24
Christmas_vigil.A=p:Is 62,1-5~s:Sl 88(89),4-5.16-17.27.29~g:At 13,16-17.22-25~e:Mt 1,1-25 ou Mt 1,18-25
Christmas_night.A=p:Is 9,1-6~s:Sl 95(96),1-2.2-3.11-12.13~g:Tt 2,11-14~e:Lc 2,1-14
Christmas_dawn.A=p:Is 62,11-12~s:Sl 96(97),1.6.11-12~g:Tt 3,4-7~e:Lc 2,15-20
Christmas.A=p:Is 52,7-10~s:Sl 97(98),1.2-3.3-4.5-6~g:Hb 1,1-6~e:Jo 1,1-18 ou Jo 1,1-5.9-14
HolyFamily.A=p:Eclo 3,3-7.14-17a~s:Sl 127(128),1-2.3.4-5~g:Cl 3,12-21~e:Mt 2,13-15.19-23
MaryMotherOfGod.A=p:Nm 6,22-27~s:Sl 66(67),2-3.5.6.8~g:Gl 4,4-7~e:Lc 2,16-21
Christmas2.A=p:Eclo 24,1-4.12-16~s:Sl 147,12-13.14-15.19-20~g:Ef 1,3-6.15-18~e:Jo 1,1-18 ou Jo 1,1-5.9-14
Epiphany.A=p:Is 60,1-6~s:Sl 71(72),1-2.7-8.10-11.12-13~g:Ef 3,2-3a.5-6~e:Mt 2,1-12
BaptismLord.A=p:Is 42,1-4.6-7~s:Sl 28(29),1-2.3-4.3.9-10~g:At 10,34-38~e:Mt 3,13-17
OrdSunday2.A=p:Is 49,3.5-6~s:Sl 39(40),2.4.7-8.8-9.10~g:1Cor 1,1-3~e:Jo 1,29-34
OrdSunday3.A=p:Is 8,23b–9,3~s:Sl 26(27),1.4.13-14~g:1Cor 1,10-13.17~e:Mt 4,12-23 ou Mt 4,12-17
OrdSunday4.A=p:Sf 2,3; 3,12-13~s:Sl 145(146),6-7.8-9.9-10~g:1Cor 1,26-31~e:Mt 5,1-12a
OrdSunday5.A=p:Is 58,7-10~s:Sl 111(112),4-5.6-7.8-9~g:1Cor 2,1-5~e:Mt 5,13-16
OrdSunday6.A=p:Eclo 15,16-21~s:Sl 118(119),1-2.4-5.17-18.33-34~g:1Cor 2,6-10~e:Mt 5,17-37 ou Mt 5,20-22a.27-28.33-34a.37
OrdSunday7.A=p:Lv 19,1-2.17-18~s:Sl 102(103),1-2.3-4.8.10.12-13~g:1Cor 3,16-23~e:Mt 5,38-48
OrdSunday8.A=p:Is 49,14-15~s:Sl 61(62),2-3.6-7.8-9~g:1Cor 4,1-5~e:Mt 6,24-34
OrdSunday9.A=p:Dt 11,18.26-28.32~s:Sl 30(31),2-3.3-4.17.25~g:Rm 3,21-25a.28~e:Mt 7,21-27
OrdSunday10.A=p:Os 6,3-6~s:Sl 49(50),1.8.12-13.14-15~g:Rm 4,18-25~e:Mt 9,9-13
OrdSunday11.A=p:Ex 19,2-6a~s:Sl 99(100),1-2.3.5~g:Rm 5,6-11~e:Mt 9,36–10,8
OrdSunday12.A=p:Jr 20,10-13~s:Sl 68(69),8-10.14.17.33-35~g:Rm 5,12-15~e:Mt 10,26-33
OrdSunday13.A=p:2Rs 4,8-11.14-16a~s:Sl 88(89),2-3.16-17.18-19~g:Rm 6,3-4.8-11~e:Mt 10,37-42
OrdSunday14.A=p:Zc 9,9-10~s:Sl 144(145),1-2.8-9.10-11.13-14~g:Rm 8,9.11-13~e:Mt 11,25-30
OrdSunday15.A=p:Is 55,10-11~s:Sl 64(65),10.11.12-13.14~g:Rm 8,18-23~e:Mt 13,1-23 ou Mt 13,1-9
OrdSunday16.A=p:Sb 12,13.16-19~s:Sl 85(86),5-6.9-10.15-16~g:Rm 8,26-27~e:Mt 13,24-43 ou Mt 13,24-30
OrdSunday17.A=p:1Rs 3,5.7-12~s:Sl 118(119),57.72.76-77.127-128.129-130~g:Rm 8,28-30~e:Mt 13,44-52 ou Mt 13,44-46
OrdSunday18.A=p:Is 55,1-3~s:Sl 144(145),8-9.15-16.17-18~g:Rm 8,35.37-39~e:Mt 14,13-21
OrdSunday19.A=p:1Rs 19,9a.11-13a~s:Sl 84(85),9.10.11-12.13-14~g:Rm 9,1-5~e:Mt 14,22-33
OrdSunday20.A=p:Is 56,1.6-7~s:Sl 66(67),2-3.5.6.8~g:Rm 11,13-15.29-32~e:Mt 15,21-28
OrdSunday21.A=p:Is 22,19-23~s:Sl 137(138),1-2.2-3.6.8~g:Rm 11,33-36~e:Mt 16,13-20
OrdSunday22.A=p:Jr 20,7-9~s:Sl 62(63),2.3-4.5-6.8-9~g:Rm 12,1-2~e:Mt 16,21-27
OrdSunday23.A=p:Ez 33,7-9~s:Sl 94(95),1-2.6-7.8-9~g:Rm 13,8-10~e:Mt 18,15-20
OrdSunday24.A=p:Eclo 27,33–28,9~s:Sl 102(103),1-2.3-4.9-10.11-12~g:Rm 14,7-9~e:Mt 18,21-35
OrdSunday25.A=p:Is 55,6-9~s:Sl 144(145),2-3.8-9.17-18~g:Fl 1,20c-24.27a~e:Mt 20,1-16a
OrdSunday26.A=p:Ez 18,25-28~s:Sl 24(25),4-5.6-7.8-9~g:Fl 2,1-11 ou Fl 2,1-5~e:Mt 21,28-32
OrdSunday27.A=p:Is 5,1-7~s:Sl 79(80),9.12.13-14.15-16.19-20~g:Fl 4,6-9~e:Mt 21,33-43
OrdSunday28.A=p:Is 25,6-10a~s:Sl 22(23),1-3a.3b-4.5.6~g:Fl 4,12-14.19-20~e:Mt 22,1-14 ou Mt 22,1-10
OrdSunday29.A=p:Is 45,1.4-6~s:Sl 95(96),1.3.4-5.7-8.9-10~g:1Ts 1,1-5b~e:Mt 22,15-21
OrdSunday30.A=p:Ex 22,20-26~s:Sl 17(18),2-3.3-4.47.51~g:1Ts 1,5c-10~e:Mt 22,34-40
OrdSunday31.A=p:Ml 1,14b–2,2b.8-10~s:Sl 130(131),1.2.3~g:1Ts 2,7b-9.13~e:Mt 23,1-12
OrdSunday32.A=p:Sb 6,12-16~s:Sl 62(63),2.3-4.5-6.7-8~g:1Ts 4,13-18 ou 1Ts 4,13-14~e:Mt 25,1-13
OrdSunday33.A=p:Pr 31,10-13.19-20.30-31~s:Sl 127(128),1-2.3.4-5~g:1Ts 5,1-6~e:Mt 25,14-30 ou Mt 25,14-15.19-21
Lent1.A=p:Gn 2,7-9; 3,1-7~s:Sl 50(51),3-4.5-6.12-13.17~g:Rm 5,12-19 ou Rm 5,12.17-19~e:Mt 4,1-11
Lent2.A=p:Gn 12,1-4a~s:Sl 32(33),4-5.18-19.20.22~g:2Tm 1,8b-10~e:Mt 17,1-9
Lent3.A=p:Ex 17,3-7~s:Sl 94(95),1-2.6-7.8-9~g:Rm 5,1-2.5-8~e:Jo 4,5-42 ou Jo 4,5-15.19b-26.39a.40-42
Lent4.A=p:1Sm 16,1b.6-7.10-13a~s:Sl 22(23),1-3a.3b-4.5.6~g:Ef 5,8-14~e:Jo 9,1-41 ou Jo 9,1.6-9.13-17.34-38
Lent5.A=p:Ez 37,12-14~s:Sl 129(130),1-2.3-4.5-6.7-8~g:Rm 8,8-11~e:Jo 11,1-45 ou Jo 11,3-7.17.20-27.33b-45
PalmSun.A=e[Evangelho da bênção dos ramos]:Mt 21,1-11~p:Is 50,4-7~s:Sl 21(22),8-9.17-18.19-20.23-24~g:Fl 2,6-11~e:Mt 26,14–27,66 ou Mt 27,11-54
HolyThurs_chrism.A=p:Is 61,1-3a.6a.8b-9~s:Sl 88(89),21-22.25.27~g:Ap 1,5-8~e:Lc 4,16-21
HolyThurs.A=p:Ex 12,1-8.11-14~s:Sl 115(116),12-13.15-16bc.17-18~g:1Cor 11,23-26~e:Jo 13,1-15
GoodFri.A=p:Is 52,13–53,12~s:Sl 30(31),2.6.12-13.15-16.17.25~g:Hb 4,14-16; 5,7-9~e:Jo 18,1–19,42
EasterVigil.A=p[1ª leitura]:Gn 1,1–2,2 ou Gn 1,1.26-31a~s[Salmo da 1ª leitura]:Sl 103(104),1-2.5-6.10.12.13-14.24.35 ou Sl 32(33),4-5.6-7.12-13.20.22~p[2ª leitura]:Gn 22,1-18 ou Gn 22,1-2.9a.10-13.15-18~s[Salmo da 2ª leitura]:Sl 15(16),5.8.9-10.11~p[3ª leitura]:Ex 14,15–15,1~s[Salmo da 3ª leitura]:Ex 15,1-2.3-4.5-6.17-18~p[4ª leitura]:Is 54,5-14~s[Salmo da 4ª leitura]:Sl 29(30),2.4.5-6.11-12.13~p[5ª leitura]:Is 55,1-11~s[Salmo da 5ª leitura]:Is 12,2-3.4.5-6~p[6ª leitura]:Br 3,9-15.32–4,4~s[Salmo da 6ª leitura]:Sl 18(19),8.9.10.11~p[7ª leitura]:Ez 36,16-17a.18-28~s[Salmo da 7ª leitura]:Sl 41(42),3.5; 42(43),3.4 ou Is 12,2-3.4.5-6 ou Sl 50(51),12-13.14-15.18-19~g[Epístola]:Rm 6,3-11~s[Salmo antes do Evangelho]:Sl 117(118),1-2.16-17.22-23~e:Mt 28,1-10
Easter.A=p:At 10,34a.37-43~s:Sl 117(118),1-2.16-17.22-23~g:Cl 3,1-4 ou 1Cor 5,6b-8~e:Jo 20,1-9 ou Mt 28,1-10
Easter_evening.A=p:At 10,34a.37-43~s:Sl 117(118),1-2.16-17.22-23~g:Cl 3,1-4 ou 1Cor 5,6b-8~e:Lc 24,13-35
Easter2.A=p:At 2,42-47~s:Sl 117(118),2-4.13-15.22-24~g:1Pd 1,3-9~e:Jo 20,19-31
Easter3.A=p:At 2,14.22-33~s:Sl 15(16),1-2.5.7-8.9-10.11~g:1Pd 1,17-21~e:Lc 24,13-35
Easter4.A=p:At 2,14a.36-41~s:Sl 22(23),1-3a.3b-4.5.6~g:1Pd 2,20b-25~e:Jo 10,1-10
Easter5.A=p:At 6,1-7~s:Sl 32(33),1-2.4-5.18-19~g:1Pd 2,4-9~e:Jo 14,1-12
Easter6.A=p:At 8,5-8.14-17~s:Sl 65(66),1-3.4-5.6-7.16.20~g:1Pd 3,15-18~e:Jo 14,15-21
Easter7.A=p:At 1,12-14~s:Sl 26(27),1.4.7-8~g:1Pd 4,13-16~e:Jo 17,1-11a
Ascension.A=p:At 1,1-11~s:Sl 46(47),2-3.6-7.8-9~g:Ef 1,17-23~e:Mt 28,16-20
Pentecost_vigil.A=p:Gn 11,1-9 ou Ex 19,3-8a.16-20b ou Ez 37,1-14 ou Jl 3,1-5~s:Sl 103(104),1-2.24.35.27-28.29.30~g:Rm 8,22-27~e:Jo 7,37-39
Pentecost.A=p:At 2,1-11~s:Sl 103(104),1.24.29-30.31.34~g:1Cor 12,3b-7.12-13~e:Jo 20,19-23
Trinity.A=p:Ex 34,4b-6.8-9~s:Dn 3,52-56~g:2Cor 13,11-13~e:Jo 3,16-18
JesusChristEternalHighPriest.A=p:Gn 22,9-18~s:Sl 39(40),7-8a.8b-9.10-11ab.17~g:Hb 10,4-10~e:Mt 26,36-42
CorpusChristi.A=p:Dt 8,2-3.14b-16a~s:Sl 147,12-13.14-15.19-20~g:1Cor 10,16-17~e:Jo 6,51-58
SacredHeart.A=p:Dt 7,6-11~s:Sl 102(103),1-2.3-4.6-7.8.10~g:1Jo 4,7-16~e:Mt 11,25-30
ChristKing.A=p:Ez 34,11-12.15-17~s:Sl 22(23),1-2.2-3.5-6~g:1Cor 15,20-26.28~e:Mt 25,31-46
Advent1.B=p:Is 63,16b-17.19b; 64,2b-7~s:Sl 79(80),2-3.15-16.18-19~g:1Cor 1,3-9~e:Mc 13,33-37
Advent2.B=p:Is 40,1-5.9-11~s:Sl 84(85),9-10.11-12.13-14~g:2Pd 3,8-14~e:Mc 1,1-8
Advent3.B=p:Is 61,1-2a.10-11~s:Lc 1,46-50.53-54~g:1Ts 5,16-24~e:Jo 1,6-8.19-28
Advent4.B=p:2Sm 7,1-5.8b-12.14a.16~s:Sl 88(89),2-3.4-5.27.29~g:Rm 16,25-27~e:Lc 1,26-38
Christmas_vigil.B=p:Is 62,1-5~s:Sl 88(89),4-5.16-17.27.29~g:At 13,16-17.22-25~e:Mt 1,1-25 ou Mt 1,18-25
Christmas_night.B=p:Is 9,1-6~s:Sl 95(96),1-2.2-3.11-12.13~g:Tt 2,11-14~e:Lc 2,1-14
Christmas_dawn.B=p:Is 62,11-12~s:Sl 96(97),1.6.11-12~g:Tt 3,4-7~e:Lc 2,15-20
Christmas.B=p:Is 52,7-10~s:Sl 97(98),1.2-3.3-4.5-6~g:Hb 1,1-6~e:Jo 1,1-18 ou Jo 1,1-5.9-14
HolyFamily.B=p:Eclo 3,3-7.14-17a ou Gn 15,1-6; 21,1-3~s:Sl 127(128),1-2.3.4-5 ou Sl 104(105),1b-2.3-4.5-6.8-9~g:Cl 3,12-21 ou Hb 11,8.11-12.17-19~e:Lc 2,22-40 ou Lc 2,22.39-40
MaryMotherOfGod.B=p:Nm 6,22-27~s:Sl 66(67),2-3.5.6.8~g:Gl 4,4-7~e:Lc 2,16-21
Christmas2.B=p:Eclo 24,1-4.12-16~s:Sl 147,12-13.14-15.19-20~g:Ef 1,3-6.15-18~e:Jo 1,1-18 ou Jo 1,1-5.9-14
Epiphany.B=p:Is 60,1-6~s:Sl 71(72),1-2.7-8.10-11.12-13~g:Ef 3,2-3a.5-6~e:Mt 2,1-12
BaptismLord.B=p:Is 42,1-4.6-7 ou Is 55,1-11~s:Sl 28(29),1-2.3-4.3.9-10 ou Is 12,2-3.4bcd.5-6~g:At 10,34-38 ou 1Jo 5,1-9~e:Mc 1,7-11
OrdSunday2.B=p:1Sm 3,3b-10.19~s:Sl 39(40),2.4.7-8.8-9.10~g:1Cor 6,13c-15a.17-20~e:Jo 1,35-42
OrdSunday3.B=p:Jn 3,1-5.10~s:Sl 24(25),4-5.6-7.8-9~g:1Cor 7,29-31~e:Mc 1,14-20
OrdSunday4.B=p:Dt 18,15-20~s:Sl 94(95),1-2.6-7.7-9~g:1Cor 7,32-35~e:Mc 1,21-28
OrdSunday5.B=p:Jó 7,1-4.6-7~s:Sl 146(147),1-2.3-4.5-6~g:1Cor 9,16-19.22-23~e:Mc 1,29-39
OrdSunday6.B=p:Lv 13,1-2.44-46~s:Sl 31(32),1-2.5.11~g:1Cor 10,31–11,1~e:Mc 1,40-45
OrdSunday7.B=p:Is 43,18-19.21-22.24b-25~s:Sl 40(41),2-3.4-5.13-14~g:2Cor 1,18-22~e:Mc 2,1-12
OrdSunday8.B=p:Os 2,16b.17b.21-22~s:Sl 102(103),1-2.3-4.8.10.12-13~g:2Cor 3,1b-6~e:Mc 2,18-22
OrdSunday9.B=p:Dt 5,12-15~s:Sl 80(81),3-4.5-6ab.6c-8a.10-11b~g:2Cor 4,6-11~e:Mc 2,23–3,6 ou Mc 2,23-28
OrdSunday10.B=p:Gn 3,9-15~s:Sl 129(130),1-2.3-4.5-6.7-8~g:2Cor 4,13–5,1~e:Mc 3,20-35
OrdSunday11.B=p:Ez 17,22-24~s:Sl 91(92),2-3.13-14.15-16~g:2Cor 5,6-10~e:Mc 4,26-34
OrdSunday12.B=p:Jó 38,1.8-11~s:Sl 106(107),23-24.25-26.28-29.30-31~g:2Cor 5,14-17~e:Mc 4,35-41
OrdSunday13.B=p:Sb 1,13-15; 2,23-24~s:Sl 29(30),2.4.5-6.11.12.13~g:2Cor 8,7.9.13-15~e:Mc 5,21-43 ou Mc 5,21-24.35b-43
OrdSunday14.B=p:Ez 2,2-5~s:Sl 122(123),1-2.2.3-4~g:2Cor 12,7-10~e:Mc 6,1-6
OrdSunday15.B=p:Am 7,12-15~s:Sl 84(85),9-10.11-12.13-14~g:Ef 1,3-14 ou Ef 1,3-10~e:Mc 6,7-13
OrdSunday16.B=p:Jr 23,1-6~s:Sl 22(23),1-3.3-4.5.6~g:Ef 2,13-18~e:Mc 6,30-34
OrdSunday17.B=p:2Rs 4,42-44~s:Sl 144(145),10-11.15-16.17-18~g:Ef 4,1-6~e:Jo 6,1-15
OrdSunday18.B=p:Ex 16,2-4.12-15~s:Sl 77(78),3-4.23-24.25.54~g:Ef 4,17.20-24~e:Jo 6,24-35
OrdSunday19.B=p:1Rs 19,4-8~s:Sl 33(34),2-3.4-5.6-7.8-9~g:Ef 4,30–5,2~e:Jo 6,41-51
OrdSunday20.B=p:Pr 9,1-6~s:Sl 33(34),2-3.4-5.6-7~g:Ef 5,15-20~e:Jo 6,51-58
OrdSunday21.B=p:Js 24,1-2a.15-17.18b~s:Sl 33(34),2-3.16-17.18-19.20-21~g:Ef 5,21-32~e:Jo 6,60-69
OrdSunday22.B=p:Dt 4,1-2.6-8~s:Sl 14(15),2-3.3-4.4-5~g:Tg 1,17-18.21b-22.27~e:Mc 7,1-8.14-15.21-23
OrdSunday23.B=p:Is 35,4-7a~s:Sl 145(146),6-7.8-9.9-10~g:Tg 2,1-5~e:Mc 7,31-37
OrdSunday24.B=p:Is 50,5-9a~s:Sl 114(116),1-2.3-4.5-6.8-9~g:Tg 2,14-18~e:Mc 8,27-35
OrdSunday25.B=p:Sb 2,12.17-20~s:Sl 53(54),3-4.5.6.8~g:Tg 3,16–4,3~e:Mc 9,30-37
OrdSunday26.B=p:Nm 11,25-29~s:Sl 18(19),8.10.12-13.14~g:Tg 5,1-6~e:Mc 9,38-43.45.47-48
OrdSunday27.B=p:Gn 2,18-24~s:Sl 127(128),1-2.3.4-5.6~g:Hb 2,9-11~e:Mc 10,2-16 ou Mc 10,2-12
OrdSunday28.B=p:Sb 7,7-11~s:Sl 89(90),12-13.14-15.16-17~g:Hb 4,12-13~e:Mc 10,17-30 ou Mc 10,17-27
OrdSunday29.B=p:Is 53,10-11~s:Sl 32(33),4-5.18-19.20.22~g:Hb 4,14-16~e:Mc 10,35-45 ou Mc 10,42-45
OrdSunday30.B=p:Jr 31,7-9~s:Sl 125(126),1-2.2-3.4-5.6~g:Hb 5,1-6~e:Mc 10,46-52
OrdSunday31.B=p:Dt 6,2-6~s:Sl 17(18),2-3.3-4.47.51~g:Hb 7,23-28~e:Mc 12,28b-34
OrdSunday32.B=p:1Rs 17,10-16~s:Sl 145(146),7.8-9.9-10~g:Hb 9,24-28~e:Mc 12,38-44 ou Mc 12,41-44
OrdSunday33.B=p:Dn 12,1-3~s:Sl 15(16),5.8.9-10.11~g:Hb 10,11-14.18~e:Mc 13,24-32
Lent1.B=p:Gn 9,8-15~s:Sl 24(25),4-5.6-7.8-9~g:1Pd 3,18-22~e:Mc 1,12-15
Lent2.B=p:Gn 22,1-2.9a.10-13.15-18~s:Sl 115(116),10.15.16-17.18-19~g:Rm 8,31b-34~e:Mc 9,2-10
Lent3.B=p:Ex 20,1-17 ou Ex 20,1-3.7-8.12-17~s:Sl 18(19),8.9.10.11~g:1Cor 1,22-25~e:Jo 2,13-25
Lent4.B=p:2Cr 36,14-16.19-23~s:Sl 136(137),1.2.3.4-5.6~g:Ef 2,4-10~e:Jo 3,14-21
Lent5.B=p:Jr 31,31-34~s:Sl 50(51),3-4.12-13.14-15~g:Hb 5,7-9~e:Jo 12,20-33
PalmSun.B=e[Evangelho da bênção dos ramos]:Mc 11,1-10 ou Jo 12,12-16~p:Is 50,4-7~s:Sl 21(22),8-9.17-18.19-20.23-24~g:Fl 2,6-11~e:Mc 14,1–15,47 ou Mc 15,1-39
HolyThurs_chrism.B=p:Is 61,1-3a.6a.8b-9~s:Sl 88(89),21-22.25.27~g:Ap 1,5-8~e:Lc 4,16-21
HolyThurs.B=p:Ex 12,1-8.11-14~s:Sl 115(116),12-13.15-16bc.17-18~g:1Cor 11,23-26~e:Jo 13,1-15
GoodFri.B=p:Is 52,13–53,12~s:Sl 30(31),2.6.12-13.15-16.17.25~g:Hb 4,14-16; 5,7-9~e:Jo 18,1–19,42
EasterVigil.B=p[1ª leitura]:Gn 1,1–2,2 ou Gn 1,1.26-31a~s[Salmo da 1ª leitura]:Sl 103(104),1-2.5-6.10.12.13-14.24.35 ou Sl 32(33),4-5.6-7.12-13.20.22~p[2ª leitura]:Gn 22,1-18 ou Gn 22,1-2.9a.10-13.15-18~s[Salmo da 2ª leitura]:Sl 15(16),5.8.9-10.11~p[3ª leitura]:Ex 14,15–15,1~s[Salmo da 3ª leitura]:Ex 15,1-2.3-4.5-6.17-18~p[4ª leitura]:Is 54,5-14~s[Salmo da 4ª leitura]:Sl 29(30),2.4.5-6.11-12.13~p[5ª leitura]:Is 55,1-11~s[Salmo da 5ª leitura]:Is 12,2-3.4.5-6~p[6ª leitura]:Br 3,9-15.32–4,4~s[Salmo da 6ª leitura]:Sl 18(19),8.9.10.11~p[7ª leitura]:Ez 36,16-17a.18-28~s[Salmo da 7ª leitura]:Sl 41(42),3.5; 42(43),3.4 ou Is 12,2-3.4.5-6 ou Sl 50(51),12-13.14-15.18-19~g[Epístola]:Rm 6,3-11~s[Salmo antes do Evangelho]:Sl 117(118),1-2.16-17.22-23~e:Mc 16,1-7
Easter.B=p:At 10,34a.37-43~s:Sl 117(118),1-2.16-17.22-23~g:Cl 3,1-4 ou 1Cor 5,6b-8~e:Jo 20,1-9 ou Mc 16,1-7
Easter_evening.B=p:At 10,34a.37-43~s:Sl 117(118),1-2.16-17.22-23~g:Cl 3,1-4 ou 1Cor 5,6b-8~e:Lc 24,13-35
Easter2.B=p:At 4,32-35~s:Sl 117(118),2-4.13-15.22-24~g:1Jo 5,1-6~e:Jo 20,19-31
Easter3.B=p:At 3,13-15.17-19~s:Sl 4,2.4.7-8.9~g:1Jo 2,1-5a~e:Lc 24,35-48
Easter4.B=p:At 4,8-12~s:Sl 117(118),1.8-9.21-23.26.28.29~g:1Jo 3,1-2~e:Jo 10,11-18
Easter5.B=p:At 9,26-31~s:Sl 21(22),26-27.28.30.31-32~g:1Jo 3,18-24~e:Jo 15,1-8
Easter6.B=p:At 10,25-26.34-35.44-48~s:Sl 97(98),1.2-3.3-4~g:1Jo 4,7-10~e:Jo 15,9-17
Easter7.B=p:At 1,15-17.20a.20c-26~s:Sl 102(103),1-2.11-12.19-20ab~g:1Jo 4,11-16~e:Jo 17,11b-19
Ascension.B=p:At 1,1-11~s:Sl 46(47),2-3.6-7.8-9~g:Ef 1,17-23 ou Ef 4,1-13 ou Ef 4,1-7.11-13~e:Mc 16,15-20
Pentecost_vigil.B=p:Gn 11,1-9 ou Ex 19,3-8a.16-20b ou Ez 37,1-14 ou Jl 3,1-5~s:Sl 103(104),1-2.24.35.27-28.29.30~g:Rm 8,22-27~e:Jo 7,37-39
Pentecost.B=p:At 2,1-11~s:Sl 103(104),1.24.29-30.31.34~g:1Cor 12,3b-7.12-13 ou Gl 5,16-25~e:Jo 20,19-23 ou Jo 15,26-27; 16,12-15
Trinity.B=p:Dt 4,32-34.39-40~s:Sl 32(33),4-5.6.9.18-19.20.22~g:Rm 8,14-17~e:Mt 28,16-20
JesusChristEternalHighPriest.B=p:Jr 31,31-34~s:Sl 109(110),1b-e.2.3~g:Hb 10,11-18~e:Mc 14,22-25
CorpusChristi.B=p:Ex 24,3-8~s:Sl 115(116),12-13.15-16.17-18~g:Hb 9,11-15~e:Mc 14,12-16.22-26
SacredHeart.B=p:Os 11,1.3-4.8c-9~s:Is 12,2-3.4bcd.5-6~g:Ef 3,8-12.14-19~e:Jo 19,31-37
ChristKing.B=p:Dn 7,13-14~s:Sl 92(93),1.1-2.5~g:Ap 1,5-8~e:Jo 18,33b-37
Advent1.C=p:Jr 33,14-16~s:Sl 24(25),4-5.8-9.10.14~g:1Ts 3,12–4,2~e:Lc 21,25-28.34-36
Advent2.C=p:Br 5,1-9~s:Sl 125(126),1-2.2-3.4-5.6~g:Fl 1,4-6.8-11~e:Lc 3,1-6
Advent3.C=p:Sf 3,14-18a~s:Is 12,2-3.4bcd.5-6~g:Fl 4,4-7~e:Lc 3,10-18
Advent4.C=p:Mq 5,1-4a~s:Sl 79(80),2-3.15-16.18-19~g:Hb 10,5-10~e:Lc 1,39-45
Christmas_vigil.C=p:Is 62,1-5~s:Sl 88(89),4-5.16-17.27.29~g:At 13,16-17.22-25~e:Mt 1,1-25 ou Mt 1,18-25
Christmas_night.C=p:Is 9,1-6~s:Sl 95(96),1-2.2-3.11-12.13~g:Tt 2,11-14~e:Lc 2,1-14
Christmas_dawn.C=p:Is 62,11-12~s:Sl 96(97),1.6.11-12~g:Tt 3,4-7~e:Lc 2,15-20
Christmas.C=p:Is 52,7-10~s:Sl 97(98),1.2-3.3-4.5-6~g:Hb 1,1-6~e:Jo 1,1-18 ou Jo 1,1-5.9-14
HolyFamily.C=p:Eclo 3,3-7.14-17a ou 1Sm 1,20-22.24-28~s:Sl 127(128),1-2.3.4-5 ou Sl 83(84),2-3.5-6.9-10~g:Cl 3,12-21 ou 1Jo 3,1-2.21-24~e:Lc 2,41-52
MaryMotherOfGod.C=p:Nm 6,22-27~s:Sl 66(67),2-3.5.6.8~g:Gl 4,4-7~e:Lc 2,16-21
Christmas2.C=p:Eclo 24,1-4.12-16~s:Sl 147,12-13.14-15.19-20~g:Ef 1,3-6.15-18~e:Jo 1,1-18 ou Jo 1,1-5.9-14
Epiphany.C=p:Is 60,1-6~s:Sl 71(72),1-2.7-8.10-11.12-13~g:Ef 3,2-3a.5-6~e:Mt 2,1-12
BaptismLord.C=p:Is 42,1-4.6-7 ou Is 40,1-5.9-11~s:Sl 28(29),1-2.3-4.3.9-10 ou Sl 103(104),1b-2.3-4.24-25.27-28.29-30~g:At 10,34-38 ou Tt 2,11-14; 3,4-7~e:Lc 3,15-16.21-22
OrdSunday2.C=p:Is 62,1-5~s:Sl 95(96),1-2.2-3.7-8.9-10~g:1Cor 12,4-11~e:Jo 2,1-11
OrdSunday3.C=p:Ne 8,2-4a.5-6.8-10~s:Sl 18(19),8.9.10.15~g:1Cor 12,12-30 ou 1Cor 12,12-14.27~e:Lc 1,1-4; 4,14-21
OrdSunday4.C=p:Jr 1,4-5.17-19~s:Sl 70(71),1-2.3-4.5-6.15-17~g:1Cor 12,31–13,13 ou 1Cor 13,4-13~e:Lc 4,21-30
OrdSunday5.C=p:Is 6,1-2a.3-8~s:Sl 137(138),1-2.2-3.4-5.7-8~g:1Cor 15,1-11 ou 1Cor 15,3-8.11~e:Lc 5,1-11
OrdSunday6.C=p:Jr 17,5-8~s:Sl 1,1-2.3.4.6~g:1Cor 15,12.16-20~e:Lc 6,17.20-26
OrdSunday7.C=p:1Sm 26,2.7-9.12-13.22-23~s:Sl 102(103),1-2.3-4.8.10.12-13~g:1Cor 15,45-49~e:Lc 6,27-38
OrdSunday8.C=p:Eclo 27,5-8~s:Sl 91(92),2-3.13-14.15-16~g:1Cor 15,54-58~e:Lc 6,39-45
OrdSunday9.C=p:1Rs 8,41-43~s:Sl 116(117),1.2~g:Gl 1,1-2.6-10~e:Lc 7,1-10
OrdSunday10.C=p:1Rs 17,17-24~s:Sl 29(30),2.4.5-6.11.12a.13b~g:Gl 1,11-19~e:Lc 7,11-17
OrdSunday11.C=p:2Sm 12,7-10.13~s:Sl 31(32),1-2.5.7.11~g:Gl 2,16.19-21~e:Lc 7,36–8,3 ou Lc 7,36-50
OrdSunday12.C=p:Zc 12,10-11; 13,1~s:Sl 62(63),2bcd.2e-4.5-6.8-9~g:Gl 3,26-29~e:Lc 9,18-24
OrdSunday13.C=p:1Rs 19,16b.19-21~s:Sl 15(16),1-2.5.7-8.9-10.11~g:Gl 5,1.13-18~e:Lc 9,51-62
OrdSunday14.C=p:Is 66,10-14c~s:Sl 65(66),1-3.4-5.6-7.16.20~g:Gl 6,14-18~e:Lc 10,1-12.17-20 ou Lc 10,1-9
OrdSunday15.C=p:Dt 30,10-14~s:Sl 68(69),14.17.30-31.33-34.36.37 ou Sl 18(19),8.9.10.11~g:Cl 1,15-20~e:Lc 10,25-37
OrdSunday16.C=p:Gn 18,1-10a~s:Sl 14(15),2-3.3-4.5~g:Cl 1,24-28~e:Lc 10,38-42
OrdSunday17.C=p:Gn 18,20-32~s:Sl 137(138),1-2.2-3.6-7.7-8~g:Cl 2,12-14~e:Lc 11,1-13
OrdSunday18.C=p:Ecl 1,2; 2,21-23~s:Sl 89(90),3-4.5-6.12-13.14.17~g:Cl 3,1-5.9-11~e:Lc 12,13-21
OrdSunday19.C=p:Sb 18,6-9~s:Sl 32(33),1.12.18-19.20-22~g:Hb 11,1-2.8-19 ou Hb 11,1-2.8-12~e:Lc 12,32-48 ou Lc 12,35-40
OrdSunday20.C=p:Jr 38,4-6.8-10~s:Sl 39(40),2.3.4.18~g:Hb 12,1-4~e:Lc 12,49-53
OrdSunday21.C=p:Is 66,18-21~s:Sl 116(117),1.2~g:Hb 12,5-7.11-13~e:Lc 13,22-30
OrdSunday22.C=p:Eclo 3,19-21.30-31~s:Sl 67(68),4-5.6-7.10-11~g:Hb 12,18-19.22-24a~e:Lc 14,1.7-14
OrdSunday23.C=p:Sb 9,13-18~s:Sl 89(90),3-4.5-6.12-13.14.17~g:Fm 9b-10.12-17~e:Lc 14,25-33
OrdSunday24.C=p:Ex 32,7-11.13-14~s:Sl 50(51),3-4.12-13.17.19~g:1Tm 1,12-17~e:Lc 15,1-32 ou Lc 15,1-10
OrdSunday25.C=p:Am 8,4-7~s:Sl 112(113),1-2.4-6.7-8~g:1Tm 2,1-8~e:Lc 16,1-13 ou Lc 16,10-13
OrdSunday26.C=p:Am 6,1a.4-7~s:Sl 145(146),7.8-9.9-10~g:1Tm 6,11-16~e:Lc 16,19-31
OrdSunday27.C=p:Hab 1,2-3; 2,2-4~s:Sl 94(95),1-2.6-7.8-9~g:2Tm 1,6-8.13-14~e:Lc 17,5-10
OrdSunday28.C=p:2Rs 5,14-17~s:Sl 97(98),1.2-3.3-4~g:2Tm 2,8-13~e:Lc 17,11-19
OrdSunday29.C=p:Ex 17,8-13~s:Sl 120(121),1-2.3-4.5-6.7-8~g:2Tm 3,14–4,2~e:Lc 18,1-8
OrdSunday30.C=p:Eclo 35,15b-17.20-22a~s:Sl 33(34),2-3.17-18.19.23~g:2Tm 4,6-8.16-18~e:Lc 18,9-14
OrdSunday31.C=p:Sb 11,22–12,2~s:Sl 144(145),1-2.8-9.10-11.13.14~g:2Ts 1,11–2,2~e:Lc 19,1-10
OrdSunday32.C=p:2Mc 7,1-2.9-14~s:Sl 16(17),1.5-6.8.15~g:2Ts 2,16–3,5~e:Lc 20,27-38 ou Lc 20,27.34-38
OrdSunday33.C=p:Ml 3,19-20a~s:Sl 97(98),5-6.7-8.9~g:2Ts 3,7-12~e:Lc 21,5-19
Lent1.C=p:Dt 26,4-10~s:Sl 90(91),1-2.10-11.12-13.14-15~g:Rm 10,8-13~e:Lc 4,1-13
Lent2.C=p:Gn 15,5-12.17-18~s:Sl 26(27),1.7-8.8-9.13-14~g:Fl 3,17–4,1 ou Fl 3,20–4,1~e:Lc 9,28b-36
Lent3.C=p:Ex 3,1-8a.13-15~s:Sl 102(103),1-2.3-4.6-7.8.11~g:1Cor 10,1-6.10-12~e:Lc 13,1-9
Lent4.C=p:Js 5,9a.10-12~s:Sl 33(34),2-3.4-5.6-7~g:2Cor 5,17-21~e:Lc 15,1-3.11-32
Lent5.C=p:Is 43,16-21~s:Sl 125(126),1-2ab.2cd-3.4-5.6~g:Fl 3,8-14~e:Jo 8,1-11
PalmSun.C=e[Evangelho da bênção dos ramos]:Lc 19,28-40~p:Is 50,4-7~s:Sl 21(22),8-9.17-18.19-20.23-24~g:Fl 2,6-11~e:Lc 22,14–23,56 ou Lc 23,1-49
HolyThurs_chrism.C=p:Is 61,1-3a.6a.8b-9~s:Sl 88(89),21-22.25.27~g:Ap 1,5-8~e:Lc 4,16-21
HolyThurs.C=p:Ex 12,1-8.11-14~s:Sl 115(116),12-13.15-16bc.17-18~g:1Cor 11,23-26~e:Jo 13,1-15
GoodFri.C=p:Is 52,13–53,12~s:Sl 30(31),2.6.12-13.15-16.17.25~g:Hb 4,14-16; 5,7-9~e:Jo 18,1–19,42
EasterVigil.C=p[1ª leitura]:Gn 1,1–2,2 ou Gn 1,1.26-31a~s[Salmo da 1ª leitura]:Sl 103(104),1-2.5-6.10.12.13-14.24.35 ou Sl 32(33),4-5.6-7.12-13.20.22~p[2ª leitura]:Gn 22,1-18 ou Gn 22,1-2.9a.10-13.15-18~s[Salmo da 2ª leitura]:Sl 15(16),5.8.9-10.11~p[3ª leitura]:Ex 14,15–15,1~s[Salmo da 3ª leitura]:Ex 15,1-2.3-4.5-6.17-18~p[4ª leitura]:Is 54,5-14~s[Salmo da 4ª leitura]:Sl 29(30),2.4.5-6.11-12.13~p[5ª leitura]:Is 55,1-11~s[Salmo da 5ª leitura]:Is 12,2-3.4.5-6~p[6ª leitura]:Br 3,9-15.32–4,4~s[Salmo da 6ª leitura]:Sl 18(19),8.9.10.11~p[7ª leitura]:Ez 36,16-17a.18-28~s[Salmo da 7ª leitura]:Sl 41(42),3.5; 42(43),3.4 ou Is 12,2-3.4.5-6 ou Sl 50(51),12-13.14-15.18-19~g[Epístola]:Rm 6,3-11~s[Salmo antes do Evangelho]:Sl 117(118),1-2.16-17.22-23~e:Lc 24,1-12
Easter.C=p:At 10,34a.37-43~s:Sl 117(118),1-2.16-17.22-23~g:Cl 3,1-4 ou 1Cor 5,6b-8~e:Jo 20,1-9 ou Lc 24,1-12
Easter_evening.C=p:At 10,34a.37-43~s:Sl 117(118),1-2.16-17.22-23~g:Cl 3,1-4 ou 1Cor 5,6b-8~e:Lc 24,13-35
Easter2.C=p:At 5,12-16~s:Sl 117(118),2-4.13-15.22-24~g:Ap 1,9-11a.12-13.17-19~e:Jo 20,19-31
Easter3.C=p:At 5,27b-32.40b-41~s:Sl 29(30),2.4.5-6.11-12.13~g:Ap 5,11-14~e:Jo 21,1-19 ou Jo 21,1-14
Easter4.C=p:At 13,14.43-52~s:Sl 99(100),1-2.3.5~g:Ap 7,9.14b-17~e:Jo 10,27-30
Easter5.C=p:At 14,21b-27~s:Sl 144(145),8-9.10-11.12-13~g:Ap 21,1-5a~e:Jo 13,31-33a.34-35
Easter6.C=p:At 15,1-2.22-29~s:Sl 66(67),2-3.5.6.8~g:Ap 21,10-14.22-23~e:Jo 14,23-29
Easter7.C=p:At 7,55-60~s:Sl 96(97),1.2b.6.7c.9~g:Ap 22,12-14.16-17.20~e:Jo 17,20-26
Ascension.C=p:At 1,1-11~s:Sl 46(47),2-3.6-7.8-9~g:Ef 1,17-23 ou Hb 9,24-28; 10,19-23~e:Lc 24,46-53
Pentecost_vigil.C=p:Gn 11,1-9 ou Ex 19,3-8a.16-20b ou Ez 37,1-14 ou Jl 3,1-5~s:Sl 103(104),1-2.24.35.27-28.29.30~g:Rm 8,22-27~e:Jo 7,37-39
Pentecost.C=p:At 2,1-11~s:Sl 103(104),1.24.29-30.31.34~g:1Cor 12,3b-7.12-13 ou Rm 8,8-17~e:Jo 20,19-23 ou Jo 14,15-16.23b-26
Trinity.C=p:Pr 8,22-31~s:Sl 8,4-5.6-7.8-9~g:Rm 5,1-5~e:Jo 16,12-15
JesusChristEternalHighPriest.C=p:Is 6,1-4.8~s:Sl 22(23),2-3.5.6~g:Hb 2,10-18~e:Jo 17,1-2.9.14-26
CorpusChristi.C=p:Gn 14,18-20~s:Sl 109(110),1.2.3.4~g:1Cor 11,23-26~e:Lc 9,11b-17
SacredHeart.C=p:Ez 34,11-16~s:Sl 22(23),1-3a.3b-4.5.6~g:Rm 5,5b-11~e:Lc 15,3-7
ChristKing.C=p:2Sm 5,1-3~s:Sl 121(122),1-3.3-4.4-5~g:Cl 1,12-20~e:Lc 23,35-43
OrdWeekday1Monday.I=p:Hb 1,1-6~s:Sl 96(97),1.2b.6.7c.9~e:Mc 1,14-20
OrdWeekday1Tuesday.I=p:Hb 2,5-12~s:Sl 8,2ab.5.6-7.8-9~e:Mc 1,21b-28
OrdWeekday1Wednesday.I=p:Hb 2,14-18~s:Sl 104(105),1-2.3-4.6-7.8-9~e:Mc 1,29-39
OrdWeekday1Thursday.I=p:Hb 3,7-14~s:Sl 94(95),6-7c.8-9.10-11~e:Mc 1,40-45
OrdWeekday1Friday.I=p:Hb 4,1-5.11~s:Sl 77(78),3.4bc.6c-7.8~e:Mc 2,1-12
OrdWeekday1Saturday.I=p:Hb 4,12-16~s:Sl 18(19),8.9.10.15~e:Mc 2,13-17
OrdWeekday2Monday.I=p:Hb 5,1-10~s:Sl 109(110),1.2.3.4~e:Mc 2,18-22
OrdWeekday2Tuesday.I=p:Hb 6,10-20~s:Sl 110(111),1-2.4-5.9.10c~e:Mc 2,23-28
OrdWeekday2Wednesday.I=p:Hb 7,1-3.15-17~s:Sl 109(110),1.2.3.4~e:Mc 3,1-6
OrdWeekday2Thursday.I=p:Hb 7,25–8,6~s:Sl 39(40),7-8a.8b-9.10.17~e:Mc 3,7-12
OrdWeekday2Friday.I=p:Hb 8,6-13~s:Sl 84(85),8.10.11-12.13-14~e:Mc 3,13-19
OrdWeekday2Saturday.I=p:Hb 9,2-3.11-14~s:Sl 46(47),2-3.6-7.8-9~e:Mc 3,20-21
OrdWeekday3Monday.I=p:Hb 9,15.24-28~s:Sl 97(98),1.2-3ab.3cd-4.5-6~e:Mc 3,22-30
OrdWeekday3Tuesday.I=p:Hb 10,1-10~s:Sl 39(40),2.4ab.7-8a.10.11~e:Mc 3,31-35
OrdWeekday3Wednesday.I=p:Hb 10,11-18~s:Sl 109(110),1.2.3.4~e:Mc 4,1-20
OrdWeekday3Thursday.I=p:Hb 10,19-25~s:Sl 23(24),1-2.3-4ab.5-6~e:Mc 4,21-25
OrdWeekday3Friday.I=p:Hb 10,32-39~s:Sl 36(37),3-4.5-6.23-24.39-40~e:Mc 4,26-34
OrdWeekday3Saturday.I=p:Hb 11,1-2.8-19~s:Lc 1,69-75~e:Mc 4,35-41
OrdWeekday4Monday.I=p:Hb 11,32-40~s:Sl 30(31),20.21.22.23.24~e:Mc 5,1-20
OrdWeekday4Tuesday.I=p:Hb 12,1-4~s:Sl 21(22),26b-27.28.30.31-32~e:Mc 5,21-43
OrdWeekday4Wednesday.I=p:Hb 12,4-7.11-15~s:Sl 102(103),1-2.13-14.17-18a~e:Mc 6,1-6
OrdWeekday4Thursday.I=p:Hb 12,18-19.21-24~s:Sl 47(48),2-3ab.3cd-4.9.10-11~e:Mc 6,7-13
OrdWeekday4Friday.I=p:Hb 13,1-8~s:Sl 26(27),1.3.5.8b-9abc~e:Mc 6,14-29
OrdWeekday4Saturday.I=p:Hb 13,15-17.20-21~s:Sl 22(23),1-3a.3b-4.5.6~e:Mc 6,30-34
OrdWeekday5Monday.I=p:Gn 1,1-19~s:Sl 103(104),1-2a.5-6.10.12.24.35c~e:Mc 6,53-56
OrdWeekday5Tuesday.I=p:Gn 1,20–2,4a~s:Sl 8,4-5.6-7.8-9~e:Mc 7,1-13
OrdWeekday5Wednesday.I=p:Gn 2,4b-9.15-17~s:Sl 103(104),1-2a.27-28.29bc-30~e:Mc 7,14-23
OrdWeekday5Thursday.I=p:Gn 2,18-25~s:Sl 127(128),1-2.3.4-5~e:Mc 7,24-30
OrdWeekday5Friday.I=p:Gn 3,1-8~s:Sl 31(32),1-2.5.6.7~e:Mc 7,31-37
OrdWeekday5Saturday.I=p:Gn 3,9-24~s:Sl 89(90),2.3-4abc.5-6.12-13~e:Mc 8,1-10
OrdWeekday6Monday.I=p:Gn 4,1-15.25~s:Sl 49(50),1.8.16bc-17.20-21~e:Mc 8,11-13
OrdWeekday6Tuesday.I=p:Gn 6,5-8; 7,1-5.10~s:Sl 28(29),1a.2.3ac-4.3b.9c-10~e:Mc 8,14-21
OrdWeekday6Wednesday.I=p:Gn 8,6-13.20-22~s:Sl 115(116),12-13.14-15.18-19~e:Mc 8,22-26
OrdWeekday6Thursday.I=p:Gn 9,1-13~s:Sl 101(102),16-18.19-21.29.22-23~e:Mc 8,27-33
OrdWeekday6Friday.I=p:Gn 11,1-9~s:Sl 32(33),10-11.12-13.14-15~e:Mc 8,34–9,1
OrdWeekday6Saturday.I=p:Hb 11,1-7~s:Sl 144(145),2-3.4-5.10-11~e:Mc 9,2-13
OrdWeekday7Monday.I=p:Eclo 1,1-10~s:Sl 92(93),1ab.1cd-2.5~e:Mc 9,14-29
OrdWeekday7Tuesday.I=p:Eclo 2,1-13~s:Sl 36(37),3-4.18-19.27-28.39-40~e:Mc 9,30-37
OrdWeekday7Wednesday.I=p:Eclo 4,12-22~s:Sl 118(119),165.168.171.172.174.175~e:Mc 9,38-40
OrdWeekday7Thursday.I=p:Eclo 5,1-10~s:Sl 1,1-4.6~e:Mc 9,41-50
OrdWeekday7Friday.I=p:Eclo 6,5-17~s:Sl 118(119),12.16.18.27.34.35~e:Mc 10,1-12
OrdWeekday7Saturday.I=p:Eclo 17,1-13~s:Sl 102(103),13-14.15-16.17-18~e:Mc 10,13-16
OrdWeekday8Monday.I=p:Eclo 17,20-28~s:Sl 31(32),1-2.5.6.7~e:Mc 10,17-27
OrdWeekday8Tuesday.I=p:Eclo 35,1-15~s:Sl 49(50),5-6.7-8.14.23~e:Mc 10,28-31
OrdWeekday8Wednesday.I=p:Eclo 36,1-2a.5-6.13-19~s:Sl 78(79),8.9.11.13~e:Mc 10,32-45
OrdWeekday8Thursday.I=p:Eclo 42,15-26~s:Sl 32(33),2-3.4-5.6-7.8-9~e:Mc 10,46-52
OrdWeekday8Friday.I=p:Eclo 44,1.9-13~s:Sl 149,1b-2.3-4.5-6a.9b~e:Mc 11,11-26
OrdWeekday8Saturday.I=p:Eclo 51,17-27~s:Sl 18(19),8.9.10.11~e:Mc 11,27-33
OrdWeekday9Monday.I=p:Tb 1,3; 2,1b-8~s:Sl 111(112),1-2.3-4.5-6~e:Mc 12,1-12
OrdWeekday9Tuesday.I=p:Tb 2,9-14~s:Sl 111(112),1-2.7-8.9~e:Mc 12,13-17
OrdWeekday9Wednesday.I=p:Tb 3,1-11a.16-17a~s:Sl 24(25),2-3.4-5ab.6.7bc.8-9~e:Mc 12,18-27
OrdWeekday9Thursday.I=p:Tb 6,10-11; 7,1.9-17; 8,4-9a~s:Sl 127(128),1-2.3.4-5~e:Mc 12,28b-34
OrdWeekday9Friday.I=p:Tb 11,5-17~s:Sl 145(146),1b-2.6c-7.8-9a.9bc-10~e:Mc 12,35-37
OrdWeekday9Saturday.I=p:Tb 12,1.5-15.20~s:Tb 13,2.6-8~e:Mc 12,38-44
OrdWeekday10Monday.I=p:2Cor 1,1-7~s:Sl 33(34),2-3.4-5.6-7.8-9~e:Mt 5,1-12a
OrdWeekday10Tuesday.I=p:2Cor 1,18-22~s:Sl 118(119),129.130.131.132.133.135~e:Mt 5,13-16
OrdWeekday10Wednesday.I=p:2Cor 3,4-11~s:Sl 98(99),5.6.7.8.9~e:Mt 5,17-19
OrdWeekday10Thursday.I=p:2Cor 3,15–4,1.3-6~s:Sl 84(85),9ab.10.11-12.13-14~e:Mt 5,20-26
OrdWeekday10Friday.I=p:2Cor 4,7-15~s:Sl 115(116),10-11.15-16.17-18~e:Mt 5,27-32
OrdWeekday10Saturday.I=p:2Cor 5,14-21~s:Sl 102(103),1-2.3-4.9-10.11-12~e:Mt 5,33-37
OrdWeekday11Monday.I=p:2Cor 6,1-10~s:Sl 97(98),1.2b.3ab.3cd-4~e:Mt 5,38-42
OrdWeekday11Tuesday.I=p:2Cor 8,1-9~s:Sl 145(146),2.5-6ab.6c-7.8-9a~e:Mt 5,43-48
OrdWeekday11Wednesday.I=p:2Cor 9,6-11~s:Sl 111(112),1bc-2.3-4.9~e:Mt 6,1-6.16-18
OrdWeekday11Thursday.I=p:2Cor 11,1-11~s:Sl 110(111),1b-2.3-4.7-8~e:Mt 6,7-15
OrdWeekday11Friday.I=p:2Cor 11,18.21b-30~s:Sl 33(34),2-3.4-5.6-7~e:Mt 6,19-23
OrdWeekday11Saturday.I=p:2Cor 12,1-10~s:Sl 33(34),8-9.10-11.12-13~e:Mt 6,24-34
OrdWeekday12Monday.I=p:Gn 12,1-9~s:Sl 32(33),12-13.18-19.20.22~e:Mt 7,1-5
OrdWeekday12Tuesday.I=p:Gn 13,2.5-18~s:Sl 14(15),2-3a.3bc-4ab.5~e:Mt 7,6.12-14
OrdWeekday12Wednesday.I=p:Gn 15,1-12.17-18~s:Sl 104(105),1-2.3-4.6-7.8-9~e:Mt 7,15-20
OrdWeekday12Thursday.I=p:Gn 16,1-12.15-16 ou Gn 16,6b-12.15-16~s:Sl 105(106),1b-2.3-4a.4b-5~e:Mt 7,21-29
OrdWeekday12Friday.I=p:Gn 17,1.9-10.15-22~s:Sl 127(128),1-2.3.4-5~e:Mt 8,1-4
OrdWeekday12Saturday.I=p:Gn 18,1-15~s:Lc 1,46-50.53-55~e:Mt 8,5-17
OrdWeekday13Monday.I=p:Gn 18,16-33~s:Sl 102(103),1b-2.3-4.8-9.10-11~e:Mt 8,18-22
OrdWeekday13Tuesday.I=p:Gn 19,15-29~s:Sl 25(26),2-3.9-10.11-12~e:Mt 8,23-27
OrdWeekday13Wednesday.I=p:Gn 21,5.8-20~s:Sl 33(34),7-8.10-11.12-13~e:Mt 8,28-34
OrdWeekday13Thursday.I=p:Gn 22,1-19~s:Sl 114(116),1-2.3-4.5-6.8-9~e:Mt 9,1-8
OrdWeekday13Friday.I=p:Gn 23,1-4.19; 24,1-8.62-67~s:Sl 105(106),1b-2.3-4a.4b-5~e:Mt 9,9-13
OrdWeekday13Saturday.I=p:Gn 27,1-5.15-29~s:Sl 134(135),1b-2.3-4.5-6~e:Mt 9,14-17
OrdWeekday14Monday.I=p:Gn 28,10-22a~s:Sl 90(91),1-2.3-4.14-15ab~e:Mt 9,18-26
OrdWeekday14Tuesday.I=p:Gn 32,23-33~s:Sl 16(17),1b.2-3.6-7ab.8b.15~e:Mt 9,32-38
OrdWeekday14Wednesday.I=p:Gn 41,55-57; 42,5-7a.17-24a~s:Sl 32(33),2-3.10-11.18-19~e:Mt 10,1-7
OrdWeekday14Thursday.I=p:Gn 44,18-21.23b-29; 45,1-5~s:Sl 104(105),16-17.18-19.20-21~e:Mt 10,7-15
OrdWeekday14Friday.I=p:Gn 46,1-7.28-30~s:Sl 36(37),3-4.18-19.27-28.39-40~e:Mt 10,16-23
OrdWeekday14Saturday.I=p:Gn 49,29-32; 50,15-26a~s:Sl 104(105),1-2.3-4.6-7~e:Mt 10,24-33
OrdWeekday15Monday.I=p:Ex 1,8-14.22~s:Sl 123(124),1b-3.4-6.7-8~e:Mt 10,34–11,1
OrdWeekday15Tuesday.I=p:Ex 2,1-15a~s:Sl 68(69),3.14.30-31.33-34~e:Mt 11,20-24
OrdWeekday15Wednesday.I=p:Ex 3,1-6.9-12~s:Sl 102(103),1b-2.3-4.6-7~e:Mt 11,25-27
OrdWeekday15Thursday.I=p:Ex 3,13-20~s:Sl 104(105),1.5.8-9.24-25.26-27~e:Mt 11,28-30
OrdWeekday15Friday.I=p:Ex 11,10–12,14~s:Sl 115(116),12-13.15.16bc.17-18~e:Mt 12,1-8
OrdWeekday15Saturday.I=p:Ex 12,37-42~s:Sl 135(136),1.23-24.10-12.13-15~e:Mt 12,14-21
OrdWeekday16Monday.I=p:Ex 14,5-18~s:Ex 15,1-6~e:Mt 12,38-42
OrdWeekday16Tuesday.I=p:Ex 14,21–15,1~s:Ex 15,8-10.12.17~e:Mt 12,46-50
OrdWeekday16Wednesday.I=p:Ex 16,1-5.9-15~s:Sl 77(78),18-19.23-24.25-26.27-28~e:Mt 13,1-9
OrdWeekday16Thursday.I=p:Ex 19,1-2.9-11.16-20b~s:Dn 3,52-56~e:Mt 13,10-17
OrdWeekday16Friday.I=p:Ex 20,1-17~s:Sl 18(19),8.9.10.11~e:Mt 13,18-23
OrdWeekday16Saturday.I=p:Ex 24,3-8~s:Sl 49(50),1b-2.5-6.14-15~e:Mt 13,24-30
OrdWeekday17Monday.I=p:Ex 32,15-24.30-34~s:Sl 105(106),19-20.21-22.23~e:Mt 13,31-35
OrdWeekday17Tuesday.I=p:Ex 33,7-11; 34,5b-9.28~s:Sl 102(103),6-7.8-9.10-11.12-13~e:Mt 13,36-43
OrdWeekday17Wednesday.I=p:Ex 34,29-35~s:Sl 98(99),5.6.7.9~e:Mt 13,44-46
OrdWeekday17Thursday.I=p:Ex 40,16-21.34-38~s:Sl 83(84),3.4.5-6a.8a.11~e:Mt 13,47-53
OrdWeekday17Friday.I=p:Lv 23,1.4-11.15-16.27.34b-37~s:Sl 80(81),3-4.5-6.10-11ab~e:Mt 13,54-58
OrdWeekday17Saturday.I=p:Lv 25,1.8-17~s:Sl 66(67),2-3.5.7-8~e:Mt 14,1-12
OrdWeekday18Monday.IA=p:Nm 11,4b-15~s:Sl 80(81),12-13.14-15.16-17~e:Mt 14,22-36
OrdWeekday18Monday.IB=p:Nm 11,4b-15~s:Sl 80(81),12-13.14-15.16-17~e:Mt 14,13-21
OrdWeekday18Monday.IC=p:Nm 11,4b-15~s:Sl 80(81),12-13.14-15.16-17~e:Mt 14,13-21
OrdWeekday18Tuesday.IA=p:Nm 12,1-13~s:Sl 50(51),3-4.5-6ab.6cd-7.12-13~e:Mt 15,1-2.10-14
OrdWeekday18Tuesday.IB=p:Nm 12,1-13~s:Sl 50(51),3-4.5-6ab.6cd-7.12-13~e:Mt 14,22-36
OrdWeekday18Tuesday.IC=p:Nm 12,1-13~s:Sl 50(51),3-4.5-6ab.6cd-7.12-13~e:Mt 14,22-36
OrdWeekday18Wednesday.I=p:Nm 13,1-2.25–14,1.26-29.34-35~s:Sl 105(106),6-7ab.13-14.21-22.23~e:Mt 15,21-28
OrdWeekday18Thursday.I=p:Nm 20,1-13~s:Sl 94(95),1-2.6-7.8-9~e:Mt 16,13-23
OrdWeekday18Friday.I=p:Dt 4,32-40~s:Sl 76(77),12-13.14-15.16.21~e:Mt 16,24-28
OrdWeekday18Saturday.I=p:Dt 6,4-13~s:Sl 17(18),2-3a.3bc-4.47.51~e:Mt 17,14-20
OrdWeekday19Monday.I=p:Dt 10,12-22~s:Sl 147,12-13.14-15.19-20~e:Mt 17,22-27
OrdWeekday19Tuesday.I=p:Dt 31,1-8~s:Dt 32,3-4a.7-9.12~e:Mt 18,1-5.10.12-14
OrdWeekday19Wednesday.I=p:Dt 34,1-12~s:Sl 65(66),1-3a.5.8.16-17~e:Mt 18,15-20
OrdWeekday19Thursday.I=p:Js 3,7-10a.11.13-17~s:Sl 113A(114),1-2.3-4.5-6~e:Mt 18,21–19,1
OrdWeekday19Friday.I=p:Js 24,1-13~s:Sl 135(136),1-3.16-18.21-22.24~e:Mt 19,3-12
OrdWeekday19Saturday.I=p:Js 24,14-29~s:Sl 15(16),1-2a.5.7-8.11~e:Mt 19,13-15
OrdWeekday20Monday.I=p:Jz 2,11-19~s:Sl 105(106),34-35.36-37.39-40.43ab.44~e:Mt 19,16-22
OrdWeekday20Tuesday.I=p:Jz 6,11-24a~s:Sl 84(85),9.11-12.13-14~e:Mt 19,23-30
OrdWeekday20Wednesday.I=p:Jz 9,6-15~s:Sl 20(21),2-3.4-5.6-7~e:Mt 20,1-16a
OrdWeekday20Thursday.I=p:Jz 11,29-39a~s:Sl 39(40),5.7-8a.8b-9.10~e:Mt 22,1-14
OrdWeekday20Friday.I=p:Rt 1,1.3-6.14b-16.22~s:Sl 145(146),5-6ab.6c-7.8-9a.9bc-10~e:Mt 22,34-40
OrdWeekday20Saturday.I=p:Rt 2,1-3.8-11; 4,13-17~s:Sl 127(128),1b-2.3.4.5~e:Mt 23,1-12
OrdWeekday21Monday.I=p:1Ts 1,1-5.8b-10~s:Sl 149,1b-2.3-4.5-6a.9b~e:Mt 23,13-22
OrdWeekday21Tuesday.I=p:1Ts 2,1-8~s:Sl 138(139),1-3.4-6~e:Mt 23,23-26
OrdWeekday21Wednesday.I=p:1Ts 2,9-13~s:Sl 138(139),7-8.9-10.11-12ab~e:Mt 23,27-32
OrdWeekday21Thursday.I=p:1Ts 3,7-13~s:Sl 89(90),3-5a.12-13.14.17~e:Mt 24,42-51
OrdWeekday21Friday.I=p:1Ts 4,1-8~s:Sl 96(97),1.2b.5-6.10.11-12~e:Mt 25,1-13
OrdWeekday21Saturday.I=p:1Ts 4,9-11~s:Sl 97(98),1.7-8.9~e:Mt 25,14-30
OrdWeekday22Monday.I=p:1Ts 4,13-18~s:Sl 95(96),1.3.4-5.11-12.13~e:Lc 4,16-30
OrdWeekday22Tuesday.I=p:1Ts 5,1-6.9-11~s:Sl 26(27),1.4.13-14~e:Lc 4,31-37
OrdWeekday22Wednesday.I=p:Cl 1,1-8~s:Sl 51(52),10.11~e:Lc 4,38-44
OrdWeekday22Thursday.I=p:Cl 1,9-14~s:Sl 97(98),2-3ab.3cd-4.5-6~e:Lc 5,1-11
OrdWeekday22Friday.I=p:Cl 1,15-20~s:Sl 99(100),1b-2.3.4.5~e:Lc 5,33-39
OrdWeekday22Saturday.I=p:Cl 1,21-23~s:Sl 53(54),3-4.6.8~e:Lc 6,1-5
OrdWeekday23Monday.I=p:Cl 1,24–2,3~s:Sl 61(62),6-7.9~e:Lc 6,6-11
OrdWeekday23Tuesday.I=p:Cl 2,6-15~s:Sl 144(145),1b-2.8-9.10-11~e:Lc 6,12-19
OrdWeekday23Wednesday.I=p:Cl 3,1-11~s:Sl 144(145),2-3.10-11.12-13ab~e:Lc 6,20-26
OrdWeekday23Thursday.I=p:Cl 3,12-17~s:Sl 150,1b-2.3-4.5-6~e:Lc 6,27-38
OrdWeekday23Friday.I=p:1Tm 1,1-2.12-14~s:Sl 15(16),1b-2a.5.7-8.11~e:Lc 6,39-42
OrdWeekday23Saturday.I=p:1Tm 1,15-17~s:Sl 112(113),1b-2.3-4.5.6-7~e:Lc 6,43-49
OrdWeekday24Monday.I=p:1Tm 2,1-8~s:Sl 27(28),2.7.8-9~e:Lc 7,1-10
OrdWeekday24Tuesday.I=p:1Tm 3,1-13~s:Sl 100(101),1b-2ab.2cd-3ab.5.6~e:Lc 7,11-17
OrdWeekday24Wednesday.I=p:1Tm 3,14-16~s:Sl 110(111),1-2.3-4.5-6~e:Lc 7,31-35
OrdWeekday24Thursday.I=p:1Tm 4,12-16~s:Sl 110(111),7-8.9.10~e:Lc 7,36-50
OrdWeekday24Friday.I=p:1Tm 6,2c-12~s:Sl 48(49),6-7.8-10.17-18.19-20~e:Lc 8,1-3
OrdWeekday24Saturday.I=p:1Tm 6,13-16~s:Sl 99(100),1b-2.3.4.5~e:Lc 8,4-15
OrdWeekday25Monday.I=p:Esd 1,1-6~s:Sl 125(126),1b-2ab.2cd-3.4-5.6~e:Lc 8,16-18
OrdWeekday25Tuesday.I=p:Esd 6,7-8.12b.14-20~s:Sl 121(122),1-2.3-4ab.4cd-5~e:Lc 8,19-21
OrdWeekday25Wednesday.I=p:Esd 9,5-9~s:Tb 13,2-5.8~e:Lc 9,1-6
OrdWeekday25Thursday.I=p:Ag 1,1-8~s:Sl 149,1b-2.3-4.5-6a.9b~e:Lc 9,7-9
OrdWeekday25Friday.I=p:Ag 1,15b–2,9~s:Sl 42(43),1.2.3.4~e:Lc 9,18-22
OrdWeekday25Saturday.I=p:Zc 2,5-9.14-15a~s:Jr 31,10-12b.13~e:Lc 9,43b-45
OrdWeekday26Monday.I=p:Zc 8,1-8~s:Sl 101(102),16-18.19-21.29.22-23~e:Lc 9,46-50
OrdWeekday26Tuesday.I=p:Zc 8,20-23~s:Sl 86(87),1b-3.4-5.6-7~e:Lc 9,51-56
OrdWeekday26Wednesday.I=p:Ne 2,1-8~s:Sl 136(137),1-2.3.4-5.6~e:Lc 9,57-62
OrdWeekday26Thursday.I=p:Ne 8,1-4a.5-6.7b-12~s:Sl 18(19),8.9.10.11~e:Lc 10,1-12
OrdWeekday26Friday.I=p:Br 1,15-22~s:Sl 78(79),1b-2.3-5.8.9~e:Lc 10,13-16
OrdWeekday26Saturday.I=p:Br 4,5-12.27-29~s:Sl 68(69),33-35.36-37~e:Lc 10,17-24
OrdWeekday27Monday.I=p:Jn 1,1–2,1.11~s:Jn 2,2-5.8~e:Lc 10,25-37
OrdWeekday27Tuesday.I=p:Jn 3,1-10~s:Sl 129(130),1b-2.3-4ab.7-8~e:Lc 10,38-42
OrdWeekday27Wednesday.I=p:Jn 4,1-11~s:Sl 85(86),3-4.5-6.9-10~e:Lc 11,1-4
OrdWeekday27Thursday.I=p:Ml 3,13-20a~s:Sl 1,1-2.3.4.6~e:Lc 11,5-13
OrdWeekday27Friday.I=p:Jl 1,13-15; 2,1-2~s:Sl 9,2-3.6.16.8-9~e:Lc 11,15-26
OrdWeekday27Saturday.I=p:Jl 4,12-21~s:Sl 96(97),1-2.5-6.11-12~e:Lc 11,27-28
OrdWeekday28Monday.I=p:Rm 1,1-7~s:Sl 97(98),1bcde.2-3ab.3cd-4~e:Lc 11,29-32
OrdWeekday28Tuesday.I=p:Rm 1,16-25~s:Sl 18(19),2-3.4-5~e:Lc 11,37-41
OrdWeekday28Wednesday.I=p:Rm 2,1-11~s:Sl 61(62),2-3.6-7.9~e:Lc 11,42-46
OrdWeekday28Thursday.I=p:Rm 3,21-30~s:Sl 129(130),1b-2.3-4.5-6ab~e:Lc 11,47-54
OrdWeekday28Friday.I=p:Rm 4,1-8~s:Sl 31(32),1b-2.5.11~e:Lc 12,1-7
OrdWeekday28Saturday.I=p:Rm 4,13.16-18~s:Sl 104(105),6-7.8-9.42-43~e:Lc 12,8-12
OrdWeekday29Monday.I=p:Rm 4,20-25~s:Lc 1,69-75~e:Lc 12,13-21
OrdWeekday29Tuesday.I=p:Rm 5,12.15b.17-19.20b-21~s:Sl 39(40),7-8a.8b-9.10.17~e:Lc 12,35-38
OrdWeekday29Wednesday.I=p:Rm 6,12-18~s:Sl 123(124),1b-3.4-6.7-8~e:Lc 12,39-48
OrdWeekday29Thursday.I=p:Rm 6,19-23~s:Sl 1,1-2.3.4.6~e:Lc 12,49-53
OrdWeekday29Friday.I=p:Rm 7,18-25a~s:Sl 118(119),66.68.76.77.93.94~e:Lc 12,54-59
OrdWeekday29Saturday.I=p:Rm 8,1-11~s:Sl 23(24),1b-2.3-4ab.5-6~e:Lc 13,1-9
OrdWeekday30Monday.I=p:Rm 8,12-17~s:Sl 67(68),2.4.6-7ab.20-21~e:Lc 13,10-17
OrdWeekday30Tuesday.I=p:Rm 8,18-25~s:Sl 125(126),1b-2ab.2cd-3.4-5.6~e:Lc 13,18-21
OrdWeekday30Wednesday.I=p:Rm 8,26-30~s:Sl 12(13),4-5.6~e:Lc 13,22-30
OrdWeekday30Thursday.I=p:Rm 8,31b-39~s:Sl 108(109),21-22.26-27.30-31~e:Lc 13,31-35
OrdWeekday30Friday.I=p:Rm 9,1-5~s:Sl 147,12-13.14-15.19-20~e:Lc 14,1-6
OrdWeekday30Saturday.I=p:Rm 11,1-2a.11-12.25-29~s:Sl 93(94),12-13a.14-15.17-18~e:Lc 14,1.7-11
OrdWeekday31Monday.I=p:Rm 11,29-36~s:Sl 68(69),30-31.33-34.36~e:Lc 14,12-14
OrdWeekday31Tuesday.I=p:Rm 12,5-16a~s:Sl 130(131),1bcde.2.3~e:Lc 14,15-24
OrdWeekday31Wednesday.I=p:Rm 13,8-10~s:Sl 111(112),1b-2.4-5.9~e:Lc 14,25-33
OrdWeekday31Thursday.I=p:Rm 14,7-12~s:Sl 26(27),1bcde.4.13-14~e:Lc 15,1-10
OrdWeekday31Friday.I=p:Rm 15,14-21~s:Sl 97(98),1.2-3ab.3cd-4~e:Lc 16,1-8
OrdWeekday31Saturday.I=p:Rm 16,3-9.16.22-27~s:Sl 144(145),2-3.4-5.10-11~e:Lc 16,9-15
OrdWeekday32Monday.I=p:Sb 1,1-7~s:Sl 138(139),1b-3.4-6.7-8.9-10~e:Lc 17,1-6
OrdWeekday32Tuesday.I=p:Sb 2,23–3,9~s:Sl 33(34),2-3.16-17.18-19~e:Lc 17,7-10
OrdWeekday32Wednesday.I=p:Sb 6,1-11~s:Sl 81(82),3-4.6-7~e:Lc 17,11-19
OrdWeekday32Thursday.I=p:Sb 7,22–8,1~s:Sl 118(119),89.90.91.130.135.175~e:Lc 17,20-25
OrdWeekday32Friday.I=p:Sb 13,1-9~s:Sl 18(19),2-3.4-5ab~e:Lc 17,26-37
OrdWeekday32Saturday.I=p:Sb 18,14-16; 19,6-9~s:Sl 104(105),2-3.36-37.42-43~e:Lc 18,1-8
OrdWeekday33Monday.I=p:1Mc 1,10-15.41-43.54-57.62-64~s:Sl 118(119),53.61.134.150.155.158~e:Lc 18,35-43
OrdWeekday33Tuesday.I=p:2Mc 6,18-31~s:Sl 3,2-3.4-5.6-7~e:Lc 19,1-10
OrdWeekday33Wednesday.I=p:2Mc 7,1.20-31~s:Sl 16(17),1bcd.5-6.8b.15~e:Lc 19,11-28
OrdWeekday33Thursday.I=p:1Mc 2,15-29~s:Sl 49(50),1b-2.5-6.14-15~e:Lc 19,41-44
OrdWeekday33Friday.I=p:1Mc 4,36-37.52-59~s:1Cr 29,10-12~e:Lc 19,45-48
OrdWeekday33Saturday.I=p:1Mc 6,1-13~s:Sl 9,2-3.4.6.16.19~e:Lc 20,27-40
OrdWeekday34Monday.I=p:Dn 1,1-6.8-20~s:Dn 3,52-56~e:Lc 21,1-4
OrdWeekday34Tuesday.I=p:Dn 2,31-45~s:Dn 3,57-61~e:Lc 21,5-11
OrdWeekday34Wednesday.I=p:Dn 5,1-6.13-14.16-17.23-28~s:Dn 3,62-67~e:Lc 21,12-19
OrdWeekday34Thursday.I=p:Dn 6,12-28~s:Dn 3,68-74~e:Lc 21,20-28
OrdWeekday34Friday.I=p:Dn 7,2-14~s:Dn 3,75-81~e:Lc 21,29-33
OrdWeekday34Saturday.I=p:Dn 7,15-27~s:Dn 3,82-87~e:Lc 21,34-36
OrdWeekday1Monday.II=p:1Sm 1,1-8~s:Sl 115(116),12-13.14-17.18-19~e:Mc 1,14-20
OrdWeekday1Tuesday.II=p:1Sm 1,9-20~s:1Sm 2,1.4-7.8abcd~e:Mc 1,21b-28
OrdWeekday1Wednesday.II=p:1Sm 3,1-10.19-20~s:Sl 39(40),2.5.7-8a.8b-9.10~e:Mc 1,29-39
OrdWeekday1Thursday.II=p:1Sm 4,1-11~s:Sl 43(44),10-11.14-15.24-25~e:Mc 1,40-45
OrdWeekday1Friday.II=p:1Sm 8,4-7.10-22a~s:Sl 88(89),16-17.18-19~e:Mc 2,1-12
OrdWeekday1Saturday.II=p:1Sm 9,1-4.17-19; 10,1a~s:Sl 20(21),2-3.4-5.6-7~e:Mc 2,13-17
OrdWeekday2Monday.II=p:1Sm 15,16-23~s:Sl 49(50),8-9.16bc-17.21.23~e:Mc 2,18-22
OrdWeekday2Tuesday.II=p:1Sm 16,1-13~s:Sl 88(89),20.21-22.27-28~e:Mc 2,23-28
OrdWeekday2Wednesday.II=p:1Sm 17,32-33.37.40-51~s:Sl 143(144),1b.2.9-10~e:Mc 3,1-6
OrdWeekday2Thursday.II=p:1Sm 18,6-9; 19,1-7~s:Sl 55(56),2-3.9-10a.10b-11.12-13~e:Mc 3,7-12
OrdWeekday2Friday.II=p:1Sm 24,3-21~s:Sl 56(57),2.3-4.6.11~e:Mc 3,13-19
OrdWeekday2Saturday.II=p:2Sm 1,1-4.11-12.19.23-27~s:Sl 79(80),2-3.5-7~e:Mc 3,20-21
OrdWeekday3Monday.II=p:2Sm 5,1-7.10~s:Sl 88(89),20.21-22.25-26~e:Mc 3,22-30
OrdWeekday3Tuesday.II=p:2Sm 6,12b-15.17-19~s:Sl 23(24),7.8.9.10~e:Mc 3,31-35
OrdWeekday3Wednesday.II=p:2Sm 7,4-17~s:Sl 88(89),4-5.27-28.29-30~e:Mc 4,1-20
OrdWeekday3Thursday.II=p:2Sm 7,18-19.24-29~s:Sl 131(132),1-2.3-5.11.12.13-14~e:Mc 4,21-25
OrdWeekday3Friday.II=p:2Sm 11,1-4a.5-10a.13-17~s:Sl 50(51),3-4.5-6a.6bcd-7.10-11~e:Mc 4,26-34
OrdWeekday3Saturday.II=p:2Sm 12,1-7a.10-17~s:Sl 50(51),12-13.14-15.16-17~e:Mc 4,35-41
OrdWeekday4Monday.II=p:2Sm 15,13-14.30; 16,5-13a~s:Sl 3,2-3.4-5.6-7~e:Mc 5,1-20
OrdWeekday4Tuesday.II=p:2Sm 18,9-10.14b.24-25a.30–19,3~s:Sl 85(86),1-2.3-4.5-6~e:Mc 5,21-43
OrdWeekday4Wednesday.II=p:2Sm 24,2.9-17~s:Sl 31(32),1-2.5.6.7~e:Mc 6,1-6
OrdWeekday4Thursday.II=p:1Rs 2,1-4.10-12~s:1Cr 29,10.11ab.11d-12~e:Mc 6,7-13
OrdWeekday4Friday.II=p:Eclo 47,2-13~s:Sl 17(18),31.47.50.51~e:Mc 6,14-29
OrdWeekday4Saturday.II=p:1Rs 3,4-13~s:Sl 118(119),9.10.11.12.13.14~e:Mc 6,30-34
OrdWeekday5Monday.II=p:1Rs 8,1-7.9-13~s:Sl 131(132),6-7.8-10~e:Mc 6,53-56
OrdWeekday5Tuesday.II=p:1Rs 8,22-23.27-30~s:Sl 83(84),3.4.5.10.11~e:Mc 7,1-13
OrdWeekday5Wednesday.II=p:1Rs 10,1-10~s:Sl 36(37),5-6.30-31.39-40~e:Mc 7,14-23
OrdWeekday5Thursday.II=p:1Rs 11,4-13~s:Sl 105(106),3-4.35-36.37.40~e:Mc 7,24-30
OrdWeekday5Friday.II=p:1Rs 11,29-32; 12,19~s:Sl 80(81),10-11ab.12-13.14-15~e:Mc 7,31-37
OrdWeekday5Saturday.II=p:1Rs 12,26-32; 13,33-34~s:Sl 105(106),6-7ab.19-20.21-22~e:Mc 8,1-10
OrdWeekday6Monday.II=p:Tg 1,1-11~s:Sl 118(119),67.68.71.72.75.76~e:Mc 8,11-13
OrdWeekday6Tuesday.II=p:Tg 1,12-18~s:Sl 93(94),12-13a.14-15.18-19~e:Mc 8,14-21
OrdWeekday6Wednesday.II=p:Tg 1,19-27~s:Sl 14(15),2-3a.3bc-4ab.5~e:Mc 8,22-26
OrdWeekday6Thursday.II=p:Tg 2,1-9~s:Sl 33(34),2-3.4-5.6-7~e:Mc 8,27-33
OrdWeekday6Friday.II=p:Tg 2,14-24.26~s:Sl 111(112),1-2.3-4.5-6~e:Mc 8,34–9,1
OrdWeekday6Saturday.II=p:Tg 3,1-10~s:Sl 11(12),2-3.4-5.7-8~e:Mc 9,2-13
OrdWeekday7Monday.II=p:Tg 3,13-18~s:Sl 18(19),8.9.10.15~e:Mc 9,14-29
OrdWeekday7Tuesday.II=p:Tg 4,1-10~s:Sl 54(55),7-8.9-10a.10b-11a.23~e:Mc 9,30-37
OrdWeekday7Wednesday.II=p:Tg 4,13-17~s:Sl 48(49),2-3.6-7.8-10.11~e:Mc 9,38-40
OrdWeekday7Thursday.II=p:Tg 5,1-6~s:Sl 48(49),14-15ab.15cd-16.17-18.19-20~e:Mc 9,41-50
OrdWeekday7Friday.II=p:Tg 5,9-12~s:Sl 102(103),1-2.3-4.8-9.11-12~e:Mc 10,1-12
OrdWeekday7Saturday.II=p:Tg 5,13-20~s:Sl 140(141),1-2.3.8~e:Mc 10,13-16
OrdWeekday8Monday.II=p:1Pd 1,3-9~s:Sl 110(111),1-2.5-6.9.10c~e:Mc 10,17-27
OrdWeekday8Tuesday.II=p:1Pd 1,10-16~s:Sl 97(98),1.2-3ab.3cd-4~e:Mc 10,28-31
OrdWeekday8Wednesday.II=p:1Pd 1,18-25~s:Sl 147,12-13.14-15.19-20~e:Mc 10,32-45
OrdWeekday8Thursday.II=p:1Pd 2,2-5.9-12~s:Sl 99(100),2.3.4.5~e:Mc 10,46-52
OrdWeekday8Friday.II=p:1Pd 4,7-13~s:Sl 95(96),10.11-12.13~e:Mc 11,11-26
OrdWeekday8Saturday.II=p:Jd 17.20b-25~s:Sl 62(63),2.3-4.5-6~e:Mc 11,27-33
OrdWeekday9Monday.II=p:2Pd 1,2-7~s:Sl 90(91),1-2.14-15ab.15c-16~e:Mc 12,1-12
OrdWeekday9Tuesday.II=p:2Pd 3,12-15a.17-18~s:Sl 89(90),2.3-4.10.14.16~e:Mc 12,13-17
OrdWeekday9Wednesday.II=p:2Tm 1,1-3.6-12~s:Sl 122(123),1-2a.2bcd~e:Mc 12,18-27
OrdWeekday9Thursday.II=p:2Tm 2,8-15~s:Sl 24(25),4-5ab.8-9.10.14~e:Mc 12,28b-34
OrdWeekday9Friday.II=p:2Tm 3,10-17~s:Sl 118(119),157.160.161.165.166.168~e:Mc 12,35-37
OrdWeekday9Saturday.II=p:2Tm 4,1-8~s:Sl 70(71),8-9.14-15ab.16-17.22~e:Mc 12,38-44
OrdWeekday10Monday.II=p:1Rs 17,1-6~s:Sl 120(121),1bc-2.3-4.5-6.7-8~e:Mt 5,1-12a
OrdWeekday10Tuesday.II=p:1Rs 17,7-16~s:Sl 4,2-3.4-5.7b-8~e:Mt 5,13-16
OrdWeekday10Wednesday.II=p:1Rs 18,20-39~s:Sl 15(16),1b-2ab.4.5ab.8.11~e:Mt 5,17-19
OrdWeekday10Thursday.II=p:1Rs 18,41-46~s:Sl 64(65),10.11.12-13~e:Mt 5,20-26
OrdWeekday10Friday.II=p:1Rs 19,9a.11-16~s:Sl 26(27),7-8a.8b-9abc.13-14~e:Mt 5,27-32
OrdWeekday10Saturday.II=p:1Rs 19,19-21~s:Sl 15(16),1b-2a.5.7-8.9-10~e:Mt 5,33-37
OrdWeekday11Monday.II=p:1Rs 21,1-16~s:Sl 5,2-3ab.4b-6a.6b-7~e:Mt 5,38-42
OrdWeekday11Tuesday.II=p:1Rs 21,17-29~s:Sl 50(51),3-4.5-6ab.11.16~e:Mt 5,43-48
OrdWeekday11Wednesday.II=p:2Rs 2,1.6-14~s:Sl 30(31),20.21.24~e:Mt 6,1-6.16-18
OrdWeekday11Thursday.II=p:Eclo 48,1-14~s:Sl 96(97),1-2.3-4.5-6.7~e:Mt 6,7-15
OrdWeekday11Friday.II=p:2Rs 11,1-4.9-18.20~s:Sl 131(132),11.12.13-14.17-18~e:Mt 6,19-23
OrdWeekday11Saturday.II=p:2Cr 24,17-25~s:Sl 88(89),4-5.29-30.31-32.33-34~e:Mt 6,24-34
OrdWeekday12Monday.II=p:2Rs 17,5-8.13-15a.18~s:Sl 59(60),3.4-5.12-13~e:Mt 7,1-5
OrdWeekday12Tuesday.II=p:2Rs 19,9b-11.14-21.31-35a.36~s:Sl 47(48),2-3ab.3cd-4.10-11~e:Mt 7,6.12-14
OrdWeekday12Wednesday.II=p:2Rs 22,8-13; 23,1-3~s:Sl 118(119),33.34.35.36.37.40~e:Mt 7,15-20
OrdWeekday12Thursday.II=p:2Rs 24,8-17~s:Sl 78(79),1b-2.3-5.8.9~e:Mt 7,21-29
OrdWeekday12Friday.II=p:2Rs 25,1-12~s:Sl 136(137),1-2.3.4-5.6~e:Mt 8,1-4
OrdWeekday12Saturday.II=p:Lm 2,2.10-14.18-19~s:Sl 73(74),1b-2.3-5.6-7.20-21~e:Mt 8,5-17
OrdWeekday13Monday.II=p:Am 2,6-10.13-16~s:Sl 49(50),16bc-17.18-19.20-21.22-23~e:Mt 8,18-22
OrdWeekday13Tuesday.II=p:Am 3,1-8; 4,11-12~s:Sl 5,4b-6a.6b-7.8~e:Mt 8,23-27
OrdWeekday13Wednesday.II=p:Am 5,14-15.21-24~s:Sl 49(50),7.8-9.10-11.12-13.16bc-17~e:Mt 8,28-34
OrdWeekday13Thursday.II=p:Am 7,10-17~s:Sl 18(19),8.9.10.11~e:Mt 9,1-8
OrdWeekday13Friday.II=p:Am 8,4-6.9-12~s:Sl 118(119),2.10.20.30.40.131~e:Mt 9,9-13
OrdWeekday13Saturday.II=p:Am 9,11-15~s:Sl 84(85),9.10.11-12.13-14~e:Mt 9,14-17
OrdWeekday14Monday.II=p:Os 2,16.17b-18.21-22~s:Sl 144(145),2-3.4-5.6-7.8-9~e:Mt 9,18-26
OrdWeekday14Tuesday.II=p:Os 8,4-7.11-13~s:Sl 113B(115),3-4.5-6.7ab-8.9-10~e:Mt 9,32-38
OrdWeekday14Wednesday.II=p:Os 10,1-3.7-8.12~s:Sl 104(105),2-3.4-5.6-7~e:Mt 10,1-7
OrdWeekday14Thursday.II=p:Os 11,1-4.8c-9~s:Sl 79(80),2ac.3b.15-16~e:Mt 10,7-15
OrdWeekday14Friday.II=p:Os 14,2-10~s:Sl 50(51),3-4.8-9.12-13.14.17~e:Mt 10,16-23
OrdWeekday14Saturday.II=p:Is 6,1-8~s:Sl 92(93),1ab.1cd-2.5~e:Mt 10,24-33
OrdWeekday15Monday.II=p:Is 1,10-17~s:Sl 49(50),8-9.16bc-17.21.23~e:Mt 10,34–11,1
OrdWeekday15Tuesday.II=p:Is 7,1-9~s:Sl 47(48),2-3a.3b-4.5-6.7-8~e:Mt 11,20-24
OrdWeekday15Wednesday.II=p:Is 10,5-7.13-16~s:Sl 93(94),5-6.7-8.9-10.14-15~e:Mt 11,25-27
OrdWeekday15Thursday.II=p:Is 26,7-9.12.16-19~s:Sl 101(102),13-14ab.15.16-18.19-21~e:Mt 11,28-30
OrdWeekday15Friday.II=p:Is 38,1-6.21-22.7-8~s:Is 38,10-11.12abcd.16~e:Mt 12,1-8
OrdWeekday15Saturday.II=p:Mq 2,1-5~s:Sl 9(10),1-2.3-4.7-8.14~e:Mt 12,14-21
OrdWeekday16Monday.II=p:Mq 6,1-4.6-8~s:Sl 49(50),5-6.8-9.16bc-17.21.23~e:Mt 12,38-42
OrdWeekday16Tuesday.II=p:Mq 7,14-15.18-20~s:Sl 84(85),2-4.5-6.7-8~e:Mt 12,46-50
OrdWeekday16Wednesday.II=p:Jr 1,1.4-10~s:Sl 70(71),1-2.3-4a.5-6ab.15.17~e:Mt 13,1-9
OrdWeekday16Thursday.II=p:Jr 2,1-3.7-8.12-13~s:Sl 35(36),6-7ab.8-9.10-11~e:Mt 13,10-17
OrdWeekday16Friday.II=p:Jr 3,14-17~s:Jr 31,10-11.12ab.13~e:Mt 13,18-23
OrdWeekday16Saturday.II=p:Jr 7,1-11~s:Sl 83(84),3.4.5-6a.8a.11~e:Mt 13,24-30
OrdWeekday17Monday.II=p:Jr 13,1-11~s:Dt 32,18-21~e:Mt 13,31-35
OrdWeekday17Tuesday.II=p:Jr 14,17-22~s:Sl 78(79),8.9.11.13~e:Mt 13,36-43
OrdWeekday17Wednesday.II=p:Jr 15,10.16-21~s:Sl 58(59),2-3.4.10-11.17.18~e:Mt 13,44-46
OrdWeekday17Thursday.II=p:Jr 18,1-6~s:Sl 145(146),1b-2.3-4.5-6ab~e:Mt 13,47-53
OrdWeekday17Friday.II=p:Jr 26,1-9~s:Sl 68(69),5.8-10.14~e:Mt 13,54-58
OrdWeekday17Saturday.II=p:Jr 26,11-16.24~s:Sl 68(69),15-16.30-31.33-34~e:Mt 14,1-12
OrdWeekday18Monday.IIA=p:Jr 28,1-17~s:Sl 118(119),29.43.79.80.95.102~e:Mt 14,22-36
OrdWeekday18Monday.IIB=p:Jr 28,1-17~s:Sl 118(119),29.43.79.80.95.102~e:Mt 14,13-21
OrdWeekday18Monday.IIC=p:Jr 28,1-17~s:Sl 118(119),29.43.79.80.95.102~e:Mt 14,13-21
OrdWeekday18Tuesday.IIA=p:Jr 30,1-2.12-15.18-22~s:Sl 101(102),16-18.19-21.29.22-23~e:Mt 15,1-2.10-14
OrdWeekday18Tuesday.IIB=p:Jr 30,1-2.12-15.18-22~s:Sl 101(102),16-18.19-21.29.22-23~e:Mt 14,22-36
OrdWeekday18Tuesday.IIC=p:Jr 30,1-2.12-15.18-22~s:Sl 101(102),16-18.19-21.29.22-23~e:Mt 14,22-36
OrdWeekday18Wednesday.II=p:Jr 31,1-7~s:Jr 31,10-11.12ab.13~e:Mt 15,21-28
OrdWeekday18Thursday.II=p:Jr 31,31-34~s:Sl 50(51),12-13.14-15.18-19~e:Mt 16,13-23
OrdWeekday18Friday.II=p:Na 2,1.3; 3,1-3.6-7~s:Dt 32,35cd-36ab.39abcd.41~e:Mt 16,24-28
OrdWeekday18Saturday.II=p:Hab 1,12–2,4~s:Sl 9,8-9.10-11.12-13~e:Mt 17,14-20
OrdWeekday19Monday.II=p:Ez 1,2-5.24-28c~s:Sl 148,1-2.11-12.13.14~e:Mt 17,22-27
OrdWeekday19Tuesday.II=p:Ez 2,8–3,4~s:Sl 118(119),14.24.72.103.111.131~e:Mt 18,1-5.10.12-14
OrdWeekday19Wednesday.II=p:Ez 9,1-7; 10,18-22~s:Sl 112(113),1-2.3-4.5-6~e:Mt 18,15-20
OrdWeekday19Thursday.II=p:Ez 12,1-12~s:Sl 77(78),56-57.58-59.61-62~e:Mt 18,21–19,1
OrdWeekday19Friday.II=p:Ez 16,1-15.60.63 ou Ez 16,59-63~s:Is 12,2-3.4bcd.5-6~e:Mt 19,3-12
OrdWeekday19Saturday.II=p:Ez 18,1-10.13b.30-32~s:Sl 50(51),12-13.14-15.18-19~e:Mt 19,13-15
OrdWeekday20Monday.II=p:Ez 24,15-24~s:Dt 32,18-21~e:Mt 19,16-22
OrdWeekday20Tuesday.II=p:Ez 28,1-10~s:Dt 32,26-28.30.35cd-36ab~e:Mt 19,23-30
OrdWeekday20Wednesday.II=p:Ez 34,1-11~s:Sl 22(23),1-3a.3b-4.5.6~e:Mt 20,1-16a
OrdWeekday20Thursday.II=p:Ez 36,23-28~s:Sl 50(51),12-13.14-15.18-19~e:Mt 22,1-14
OrdWeekday20Friday.II=p:Ez 37,1-14~s:Sl 106(107),2-3.4-5.6-7.8-9~e:Mt 22,34-40
OrdWeekday20Saturday.II=p:Ez 43,1-7a~s:Sl 84(85),9ab-10.11-12.13-14~e:Mt 23,1-12
OrdWeekday21Monday.II=p:2Ts 1,1-5.11b-12~s:Sl 95(96),1-2a.2b-3.4-5~e:Mt 23,13-22
OrdWeekday21Tuesday.II=p:2Ts 2,1-3a.14-17~s:Sl 95(96),10.11-12.13~e:Mt 23,23-26
OrdWeekday21Wednesday.II=p:2Ts 3,6-10.16-18~s:Sl 127(128),1-2.4-5~e:Mt 23,27-32
OrdWeekday21Thursday.II=p:1Cor 1,1-9~s:Sl 144(145),2-3.4-5.6-7~e:Mt 24,42-51
OrdWeekday21Friday.II=p:1Cor 1,17-25~s:Sl 32(33),1-2.4-5.10-11~e:Mt 25,1-13
OrdWeekday21Saturday.II=p:1Cor 1,26-31~s:Sl 32(33),12-13.18-19.20-21~e:Mt 25,14-30
OrdWeekday22Monday.II=p:1Cor 2,1-5~s:Sl 118(119),97.98.99.100.101.102~e:Lc 4,16-30
OrdWeekday22Tuesday.II=p:1Cor 2,10b-16~s:Sl 144(145),8-9.10-11.12-13ab.13cd-14~e:Lc 4,31-37
OrdWeekday22Wednesday.II=p:1Cor 3,1-9~s:Sl 32(33),12-13.14-15.20-21~e:Lc 4,38-44
OrdWeekday22Thursday.II=p:1Cor 3,18-23~s:Sl 23(24),1bc-2.3-4ab.5-6~e:Lc 5,1-11
OrdWeekday22Friday.II=p:1Cor 4,1-5~s:Sl 36(37),3-4.5-6.27-28.39-40~e:Lc 5,33-39
OrdWeekday22Saturday.II=p:1Cor 4,6b-15~s:Sl 144(145),17-18.19-20.21~e:Lc 6,1-5
OrdWeekday23Monday.II=p:1Cor 5,1-8~s:Sl 5,5-6.7.12~e:Lc 6,6-11
OrdWeekday23Tuesday.II=p:1Cor 6,1-11~s:Sl 149,1b-2.3-4.5-6a.9b~e:Lc 6,12-19
OrdWeekday23Wednesday.II=p:1Cor 7,25-31~s:Sl 44(45),11-12.14-15.16-17~e:Lc 6,20-26
OrdWeekday23Thursday.II=p:1Cor 8,1b-7.11-13~s:Sl 138(139),1b-3.13-14ab.23-24~e:Lc 6,27-38
OrdWeekday23Friday.II=p:1Cor 9,16-19.22b-27~s:Sl 83(84),3.4.5-6.12~e:Lc 6,39-42
OrdWeekday23Saturday.II=p:1Cor 10,14-22~s:Sl 115(116),12-13.17-18~e:Lc 6,43-49
OrdWeekday24Monday.II=p:1Cor 11,17-26.33~s:Sl 39(40),7-8a.8b-9.10.17~e:Lc 7,1-10
OrdWeekday24Tuesday.II=p:1Cor 12,12-14.27-31a~s:Sl 99(100),1b-2.3.4.5~e:Lc 7,11-17
OrdWeekday24Wednesday.II=p:1Cor 12,31–13,13~s:Sl 32(33),2-3.4-5.12.22~e:Lc 7,31-35
OrdWeekday24Thursday.II=p:1Cor 15,1-11~s:Sl 117(118),1b-2.16ab-17.28~e:Lc 7,36-50
OrdWeekday24Friday.II=p:1Cor 15,12-20~s:Sl 16(17),1bcd.6-7.8b.15~e:Lc 8,1-3
OrdWeekday24Saturday.II=p:1Cor 15,35-37.42-49~s:Sl 55(56),10c-12.13-14~e:Lc 8,4-15
OrdWeekday25Monday.II=p:Pr 3,27-34~s:Sl 14(15),2-3a.3bc-4ab.5~e:Lc 8,16-18
OrdWeekday25Tuesday.II=p:Pr 21,1-6.10-13~s:Sl 118(119),1.27.30.34.35.44~e:Lc 8,19-21
OrdWeekday25Wednesday.II=p:Pr 30,5-9~s:Sl 118(119),29.72.89.101.104.163~e:Lc 9,1-6
OrdWeekday25Thursday.II=p:Ecl 1,2-11~s:Sl 89(90),3-4.5-6.12-13.14.17bc~e:Lc 9,7-9
OrdWeekday25Friday.II=p:Ecl 3,1-11~s:Sl 143(144),1b.2abc.3-4~e:Lc 9,18-22
OrdWeekday25Saturday.II=p:Ecl 11,9–12,8~s:Sl 89(90),3-4.5-6.12-13.14.17~e:Lc 9,43b-45
OrdWeekday26Monday.II=p:Jó 1,6-22~s:Sl 16(17),1bcd.2-3.6-7~e:Lc 9,46-50
OrdWeekday26Tuesday.II=p:Jó 3,1-3.11-17.20-23~s:Sl 87(88),2-3.4-5.6.7-8~e:Lc 9,51-56
OrdWeekday26Wednesday.II=p:Jó 9,1-12.14-16~s:Sl 87(88),10bc-11.12-13.14-15~e:Lc 9,57-62
OrdWeekday26Thursday.II=p:Jó 19,21-27~s:Sl 26(27),7-8a.8b-9abc.13-14~e:Lc 10,1-12
OrdWeekday26Friday.II=p:Jó 38,1.12-21; 40,3-5~s:Sl 138(139),1-3.7-8.9-10.13-14ab~e:Lc 10,13-16
OrdWeekday26Saturday.II=p:Jó 42,1-3.5-6.12-16~s:Sl 118(119),66.71.75.91.125.130~e:Lc 10,17-24
OrdWeekday27Monday.II=p:Gl 1,6-12~s:Sl 110(111),1b-2.7-8.9.10c~e:Lc 10,25-37
OrdWeekday27Tuesday.II=p:Gl 1,13-24~s:Sl 138(139),1b-3.13-14ab.14c-15~e:Lc 10,38-42
OrdWeekday27Wednesday.II=p:Gl 2,1-2.7-14~s:Sl 116(117),1bc.2~e:Lc 11,1-4
OrdWeekday27Thursday.II=p:Gl 3,1-5~s:Lc 1,69-75~e:Lc 11,5-13
OrdWeekday27Friday.II=p:Gl 3,7-14~s:Sl 110(111),1b-2.3-4.5-6~e:Lc 11,15-26
OrdWeekday27Saturday.II=p:Gl 3,22-29~s:Sl 104(105),2-3.4-5.6-7~e:Lc 11,27-28
OrdWeekday28Monday.II=p:Gl 4,22-24.26-27.31–5,1~s:Sl 112(113),1b-2.3-4.5a.6-7~e:Lc 11,29-32
OrdWeekday28Tuesday.II=p:Gl 5,1-6~s:Sl 118(119),41.43.44.45.47.48~e:Lc 11,37-41
OrdWeekday28Wednesday.II=p:Gl 5,18-25~s:Sl 1,1-2.3.4.6~e:Lc 11,42-46
OrdWeekday28Thursday.II=p:Ef 1,1-10~s:Sl 97(98),1.2-3ab.3cd-4.5-6~e:Lc 11,47-54
OrdWeekday28Friday.II=p:Ef 1,11-14~s:Sl 32(33),1-2.4-5.12-13~e:Lc 12,1-7
OrdWeekday28Saturday.II=p:Ef 1,15-23~s:Sl 8,2-3a.4-5.6-7~e:Lc 12,8-12
OrdWeekday29Monday.II=p:Ef 2,1-10~s:Sl 99(100),1b-2.3.4ab.4c-5~e:Lc 12,13-21
OrdWeekday29Tuesday.II=p:Ef 2,12-22~s:Sl 84(85),9ab-10.11-12.13-14~e:Lc 12,35-38
OrdWeekday29Wednesday.II=p:Ef 3,2-12~s:Is 12,2-3.4bcd.5-6~e:Lc 12,39-48
OrdWeekday29Thursday.II=p:Ef 3,14-21~s:Sl 32(33),1-2.4-5.11-12.18-19~e:Lc 12,49-53
OrdWeekday29Friday.II=p:Ef 4,1-6~s:Sl 23(24),1-2.3-4ab.5-6~e:Lc 12,54-59
OrdWeekday29Saturday.II=p:Ef 4,7-16~s:Sl 121(122),1-2.3-4ab.4cd-5~e:Lc 13,1-9
OrdWeekday30Monday.II=p:Ef 4,32–5,8~s:Sl 1,1-2.3.4.6~e:Lc 13,10-17
OrdWeekday30Tuesday.II=p:Ef 5,21-33~s:Sl 127(128),1-2.3.4-5~e:Lc 13,18-21
OrdWeekday30Wednesday.II=p:Ef 6,1-9~s:Sl 144(145),10-11.12-13ab.13cd-14~e:Lc 13,22-30
OrdWeekday30Thursday.II=p:Ef 6,10-20~s:Sl 143(144),1b.2.9-10~e:Lc 13,31-35
OrdWeekday30Friday.II=p:Fl 1,1-11~s:Sl 110(111),1-2.3-4.5-6~e:Lc 14,1-6
OrdWeekday30Saturday.II=p:Fl 1,18b-26~s:Sl 41(42),2.3.5cdef~e:Lc 14,1.7-11
OrdWeekday31Monday.II=p:Fl 2,1-4~s:Sl 130(131),1bcde.2.3~e:Lc 14,12-14
OrdWeekday31Tuesday.II=p:Fl 2,5-11~s:Sl 21(22),26b-27.28-30ab.30e.31-32~e:Lc 14,15-24
OrdWeekday31Wednesday.II=p:Fl 2,12-18~s:Sl 26(27),1.4.13-14~e:Lc 14,25-33
OrdWeekday31Thursday.II=p:Fl 3,3-8a~s:Sl 104(105),2-3.4-5.6-7~e:Lc 15,1-10
OrdWeekday31Friday.II=p:Fl 3,17–4,1~s:Sl 121(122),1-2.3-4ab.4cd-5~e:Lc 16,1-8
OrdWeekday31Saturday.II=p:Fl 4,10-19~s:Sl 111(112),1b-2.5-6.8a.9~e:Lc 16,9-15
OrdWeekday32Monday.II=p:Tt 1,1-9~s:Sl 23(24),1b-2.3-4ab.5-6~e:Lc 17,1-6
OrdWeekday32Tuesday.II=p:Tt 2,1-8.11-14~s:Sl 36(37),3-4.18.23.27.29~e:Lc 17,7-10
OrdWeekday32Wednesday.II=p:Tt 3,1-7~s:Sl 22(23),1-3a.3b-4.5.6~e:Lc 17,11-19
OrdWeekday32Thursday.II=p:Fm 7-20~s:Sl 145(146),7.8-9a.9bc-10~e:Lc 17,20-25
OrdWeekday32Friday.II=p:2Jo 4-9~s:Sl 118(119),1.2.10.11.17.18~e:Lc 17,26-37
OrdWeekday32Saturday.II=p:3Jo 5-8~s:Sl 111(112),1-2.3-4.5-6~e:Lc 18,1-8
OrdWeekday33Monday.II=p:Ap 1,1-4; 2,1-5a~s:Sl 1,1-2.3.4.6~e:Lc 18,35-43
OrdWeekday33Tuesday.II=p:Ap 3,1-6.14-22~s:Sl 14(15),2-3a.3bc-4ab.5~e:Lc 19,1-10
OrdWeekday33Wednesday.II=p:Ap 4,1-11~s:Sl 150,1b-2.3-4.5-6~e:Lc 19,11-28
OrdWeekday33Thursday.II=p:Ap 5,1-10~s:Sl 149,1b-2.3-4.5-6b.9b~e:Lc 19,41-44
OrdWeekday33Friday.II=p:Ap 10,8-11~s:Sl 118(119),14.24.72.103.111.131~e:Lc 19,45-48
OrdWeekday33Saturday.II=p:Ap 11,4-12~s:Sl 143(144),1.2.9-10~e:Lc 20,27-40
OrdWeekday34Monday.II=p:Ap 14,1-3.4b-5~s:Sl 23(24),1bc-2.3-4ab.5-6~e:Lc 21,1-4
OrdWeekday34Tuesday.II=p:Ap 14,14-19~s:Sl 95(96),10.11-12.13~e:Lc 21,5-11
OrdWeekday34Wednesday.II=p:Ap 15,1-4~s:Sl 97(98),1.2-3ab.7-8.9~e:Lc 21,12-19
OrdWeekday34Thursday.II=p:Ap 18,1-2.21-23; 19,1-3.9a~s:Sl 99(100),2.3.4.5~e:Lc 21,20-28
OrdWeekday34Friday.II=p:Ap 20,1-4.11–21,2~s:Sl 83(84),3.4.5-6a.8a~e:Lc 21,29-33
OrdWeekday34Saturday.II=p:Ap 22,1-7~s:Sl 94(95),1-2.3-5.6-7ab~e:Lc 21,34-36
AdventWeekday1Monday.A=p:Is 4,2-6~s:Sl 121(122),1-2.3-4b.4cd-5.6-7.8-9~e:Mt 8,5-11
AdventWeekday1Monday.B=p:Is 2,1-5~s:Sl 121(122),1-2.3-4b.4cd-5.6-7.8-9~e:Mt 8,5-11
AdventWeekday1Monday.C=p:Is 2,1-5~s:Sl 121(122),1-2.3-4b.4cd-5.6-7.8-9~e:Mt 8,5-11
AdventWeekday1Tuesday=p:Is 11,1-10~s:Sl 71(72),1-2.7-8.12-13.17~e:Lc 10,21-24
AdventWeekday1Wednesday=p:Is 25,6-10a~s:Sl 22(23),1-3a.3b-4.5.6~e:Mt 15,29-37
AdventWeekday1Thursday=p:Is 26,1-6~s:Sl 117(118),1.8-9.19-21.25-27a~e:Mt 7,21.24-27
AdventWeekday1Friday=p:Is 29,17-24~s:Sl 26(27),1.4.13-14~e:Mt 9,27-31
AdventWeekday1Saturday=p:Is 30,19-21.23-26~s:Sl 146(147),1-2.3-4.5-6~e:Mt 9,35–10,1.6-8
AdventWeekday2Monday=p:Is 35,1-10~s:Sl 84(85),9ab.10.11-12.13-14~e:Lc 5,17-26
AdventWeekday2Tuesday=p:Is 40,1-11~s:Sl 95(96),1-2.3.10ac.11-12.13~e:Mt 18,12-14
AdventWeekday2Wednesday=p:Is 40,25-31~s:Sl 102(103),1-2.3-4.8.10~e:Mt 11,28-30
AdventWeekday2Thursday=p:Is 41,13-20~s:Sl 144(145),1.9.10-11.12-13ab~e:Mt 11,11-15
AdventWeekday2Friday=p:Is 48,17-19~s:Sl 1,1-2.3.4.6~e:Mt 11,16-19
AdventWeekday2Saturday=p:Eclo 48,1-4.9-11~s:Sl 79(80),2ac.3b.15-16.18-19~e:Mt 17,10-13
AdventWeekday3Monday=p:Nm 24,2-7.15-17a~s:Sl 24(25),4-5ab.6.7bc.8-9~e:Mt 21,23-27
AdventWeekday3Tuesday=p:Sf 3,1-2.9-13~s:Sl 33(34),2-3.6-7.17-18.19.23~e:Mt 21,28-32
AdventWeekday3Wednesday=p:Is 45,6b-8.18.21b-25~s:Sl 84(85),9ab.10.11-12.13-14~e:Lc 7,19-23
AdventWeekday3Thursday=p:Is 54,1-10~s:Sl 29(30),2.4.5-6.11-12a.13b~e:Lc 7,24-30
AdventWeekday3Friday=p:Is 56,1-3a.6-8~s:Sl 66(67),2-3.5.7-8~e:Jo 5,33-36
AdventWeekdayDec17=p:Gn 49,2.8-10~s:Sl 71(72),1-2.3-4ab.7-8.17~e:Mt 1,1-17
AdventWeekdayDec18=p:Jr 23,5-8~s:Sl 71(72),1-2.12-13.18-19~e:Mt 1,18-24
AdventWeekdayDec19=p:Jz 13,2-7.24-25a~s:Sl 70(71),3-4a.5-6ab.16-17~e:Lc 1,5-25
AdventWeekdayDec20=p:Is 7,10-14~s:Sl 23(24),1-2.3-4ab.5-6~e:Lc 1,26-38
AdventWeekdayDec21=p:Ct 2,8-14 ou Sf 3,14-18a~s:Sl 32(33),2-3.11-12.20-21~e:Lc 1,39-45
AdventWeekdayDec22=p:1Sm 1,24-28~s:1Sm 2,1.4-7.8abcd~e:Lc 1,46-56
AdventWeekdayDec23=p:Ml 3,1-4.23-24~s:Sl 24(25),4-5ab.8-9.10.14~e:Lc 1,57-66
AdventWeekdayDec24=p:2Sm 7,1-5.8b-12.14a.16~s:Sl 88(89),2-3.4-5.27.29~e:Lc 1,67-79
ChristmasWeekdayDec29=p:1Jo 2,3-11~s:Sl 95(96),1-2a.2b-3.5b-6~e:Lc 2,22-35
ChristmasWeekdayDec30=p:1Jo 2,12-17~s:Sl 95(96),7-8a.8b-9.10~e:Lc 2,36-40
ChristmasWeekdayDec31=p:1Jo 2,18-21~s:Sl 95(96),1-2.11-12.13~e:Jo 1,1-18
ChristmasWeekdayJan2=p:1Jo 2,22-28~s:Sl 97(98),1.2-3ab.3cd-4~e:Jo 1,19-28
ChristmasWeekdayJan3=p:1Jo 2,29–3,6~s:Sl 97(98),1.3cd-4.5-6~e:Jo 1,29-34
ChristmasWeekdayJan4=p:1Jo 3,7-10~s:Sl 97(98),1.7-8.9~e:Jo 1,35-42
ChristmasWeekdayJan5=p:1Jo 3,11-21~s:Sl 99(100),1b-2.3.4.5~e:Jo 1,43-51
ChristmasWeekdayJan6=p:1Jo 5,5-13~s:Sl 147,12-13.14-15.19-20~e:Mc 1,7-11 ou Lc 3,23-38
ChristmasWeekdayJan7=p:1Jo 5,14-21~s:Sl 149~e:Jo 2,1-11
DayAfterEpiphanyJan7=p:1Jo 3,22–4,6~s:Sl 2~e:Mt 4,12-17.23-25
DayAfterEpiphanyJan8=p:1Jo 4,7-10~s:Sl 71(72)~e:Mc 6,34-44
DayAfterEpiphanyJan9=p:1Jo 4,11-18~s:Sl 71(72)~e:Mc 6,45-52
DayAfterEpiphanyJan10=p:1Jo 4,19–5,4~s:Sl 71(72)~e:Lc 4,14-22a
DayAfterEpiphanyJan11=p:1Jo 5,5-13~s:Sl 147,12-13.14-15.19-20~e:Lc 5,12-16
DayAfterEpiphanyJan12=p:1Jo 5,14-21~s:Sl 149~e:Jo 3,22-30
DayAfterEpiphanyMonday=p:1Jo 3,22–4,6~s:Sl 2~e:Mt 4,12-17.23-25
DayAfterEpiphanyTuesday=p:1Jo 4,7-10~s:Sl 71(72),1-2.3-4.7-8~e:Mc 6,34-44
DayAfterEpiphanyWednesday=p:1Jo 4,11-18~s:Sl 71(72),1-2.10.12-13~e:Mc 6,45-52
DayAfterEpiphanyThursday=p:1Jo 4,19–5,4~s:Sl 71(72),1-2.14.15bc.17~e:Lc 4,14-22a
DayAfterEpiphanyFriday=p:1Jo 5,5-13~s:Sl 147,12-13.14-15.19-20~e:Lc 5,12-16
DayAfterEpiphanySaturday=p:1Jo 5,14-21~s:Sl 149,1-2.3-4.5-6a.9b~e:Jo 3,22-30
AshWednesday=p:Jl 2,12-18~s:Sl 50(51),3-4.5-6ab.12-13.14.17~g:2Cor 5,20–6,2~e:Mt 6,1-6.16-18
ThursdayAfterAshWednesday=p:Dt 30,15-20~s:Sl 1,1-2.3.4.6~e:Lc 9,22-25
FridayAfterAshWednesday=p:Is 58,1-9a~s:Sl 50(51),3-4.5-6ab.18-19~e:Mt 9,14-15
SaturdayAfterAshWednesday=p:Is 58,9b-14~s:Sl 85(86),1-2.3-4.5-6~e:Lc 5,27-32
LentWeekday1Monday=p:Lv 19,1-2.11-18~s:Sl 18(19),8.9.10.15~e:Mt 25,31-46
LentWeekday1Tuesday=p:Is 55,10-11~s:Sl 33(34),4-5.6-7.16-17.18-19~e:Mt 6,7-15
LentWeekday1Wednesday=p:Jn 3,1-10~s:Sl 50(51),3-4.12-13.18-19~e:Lc 11,29-32
LentWeekday1Thursday=p:Est 4,17n.p-r.aa-bb.gg-hh~s:Sl 137(138),1-2ab.2cde-3.7c-8~e:Mt 7,7-12
LentWeekday1Friday=p:Ez 18,21-28~s:Sl 129(130),1-2.3-4.5-7a.7bc-8~e:Mt 5,20-26
LentWeekday1Saturday=p:Dt 26,16-19~s:Sl 118(119),1-2.4-5.7-8~e:Mt 5,43-48
LentWeekday2Monday=p:Dn 9,4b-10~s:Sl 78(79),8.9.11.13~e:Lc 6,36-38
LentWeekday2Tuesday=p:Is 1,10.16-20~s:Sl 49(50),8-9.16bc-17.21.23~e:Mt 23,1-12
LentWeekday2Wednesday=p:Jr 18,18-20~s:Sl 30(31),5-6.14.15-16~e:Mt 20,17-28
LentWeekday2Thursday=p:Jr 17,5-10~s:Sl 1,1-2.3.4.6~e:Lc 16,19-31
LentWeekday2Friday=p:Gn 37,3-4.12-13a.17b-28~s:Sl 104(105),16-17.18-19.20-21~e:Mt 21,33-43.45-46
LentWeekday2Saturday=p:Mq 7,14-15.18-20~s:Sl 102(103),1-2.3-4.9-10.11-12~e:Lc 15,1-3.11-32
LentWeekday3Monday=p:2Rs 5,1-15a~s:Sl 41(42); 42(43)~e:Lc 4,24-30
LentWeekday3Tuesday=p:Dn 3,25.34-43~s:Sl 24(25),4-5ab.6.7bc.8-9~e:Mt 18,21-35
LentWeekday3Wednesday=p:Dt 4,1.5-9~s:Sl 147,12-13.15-16.19-20~e:Mt 5,17-19
LentWeekday3Thursday=p:Jr 7,23-28~s:Sl 94(95),1-2.6-7.8-9~e:Lc 11,14-23
LentWeekday3Friday=p:Os 14,2-10~s:Sl 80(81),6c-8a.8bc-9.10-11ab.14.17~e:Mc 12,28b-34
LentWeekday3Saturday=p:Os 6,1-6~s:Sl 50(51),3-4.18-19.20-21ab~e:Lc 18,9-14
LentWeekday4Monday=p:Is 65,17-21~s:Sl 29(30),2.4.5-6.11-12a.13b~e:Jo 4,43-54
LentWeekday4Tuesday=p:Ez 47,1-9.12~s:Sl 45(46),2-3.5-6.8-9~e:Jo 5,1-16
LentWeekday4Wednesday=p:Is 49,8-15~s:Sl 144(145),8-9.13cd-14.17-18~e:Jo 5,17-30
LentWeekday4Thursday=p:Ex 32,7-14~s:Sl 105(106),19-20.21-22.23~e:Jo 5,31-47
LentWeekday4Friday=p:Sb 2,1a.12-22~s:Sl 33(34),17-18.19-20.21.23~e:Jo 7,1-2.10.25-30
LentWeekday4Saturday=p:Jr 11,18-20~s:Sl 7,2-3.9bc-10.11-12~e:Jo 7,40-53
LentWeekday5Monday.A=p:Dn 13,1-9.15-17.19-30.33-62 ou Dn 13,41c-62~s:Sl 22(23),1-3a.3b-4.5.6~e:Jo 8,1-11
LentWeekday5Monday.B=p:Dn 13,1-9.15-17.19-30.33-62 ou Dn 13,41c-62~s:Sl 22(23),1-3a.3b-4.5.6~e:Jo 8,1-11
LentWeekday5Monday.C=p:Dn 13,1-9.15-17.19-30.33-62 ou Dn 13,41c-62~s:Sl 22(23),1-3a.3b-4.5.6~e:Jo 8,12-20
LentWeekday5Tuesday=p:Nm 21,4-9~s:Sl 101(102),2-3.16-18.19-21~e:Jo 8,21-30
LentWeekday5Wednesday=p:Dn 3,14-20.91-92.95~s:Dn 3,52-56~e:Jo 8,31-42
LentWeekday5Thursday=p:Gn 17,3-9~s:Sl 104(105),4-5.6-7.8-9~e:Jo 8,51-59
LentWeekday5Friday=p:Jr 20,10-13~s:Sl 17(18),2-3a.3bc-4.5-6.7~e:Jo 10,31-42
LentWeekday5Saturday=p:Ez 37,21-28~s:Jr 31,10-12b.13~e:Jo 11,45-56
MonHolyWeek=p:Is 42,1-7~s:Sl 26(27),1.2.3.13-14~e:Jo 12,1-11
TueHolyWeek=p:Is 49,1-6~s:Sl 70(71),1-2.3-4a.5ab-6ab.15.17~e:Jo 13,21-33.36-38
WedHolyWeek=p:Is 50,4-9a~s:Sl 68(69),8-10.21-22.31.33-34~e:Mt 26,14-25
MonOctaveEaster=p:At 2,14.22-33~s:Sl 15(16),1-2a.5.7-8.9-10.11~e:Mt 28,8-15
TueOctaveEaster=p:At 2,36-41~s:Sl 32(33),4-5.18-19.20.22~e:Jo 20,11-18
WedOctaveEaster=p:At 3,1-10~s:Sl 104(105),1-2.3-4.6-7.8-9~e:Lc 24,13-35
ThuOctaveEaster=p:At 3,11-26~s:Sl 8,2ab.5.6-7.8-9~e:Lc 24,35-48
FriOctaveEaster=p:At 4,1-12~s:Sl 117(118),1-2.4.22-24.25-27a~e:Jo 21,1-14
SatOctaveEaster=p:At 4,13-21~s:Sl 117(118),1.14-15ab.16-18.19-21~e:Mc 16,9-15
EasterWeekday2Monday=p:At 4,23-31~s:Sl 2,1-3.4-7a.7b-9~e:Jo 3,1-8
EasterWeekday2Tuesday=p:At 4,32-37~s:Sl 92(93),1ab.1cd-2.5~e:Jo 3,7b-15
EasterWeekday2Wednesday=p:At 5,17-26~s:Sl 33(34),2-3.4-5.6-7.8-9~e:Jo 3,16-21
EasterWeekday2Thursday=p:At 5,27-33~s:Sl 33(34),2.9.17-18.19-20~e:Jo 3,31-36
EasterWeekday2Friday=p:At 5,34-42~s:Sl 26(27),1.4.13-14~e:Jo 6,1-15
EasterWeekday2Saturday=p:At 6,1-7~s:Sl 32(33),1-2.4-5.18-19~e:Jo 6,16-21
EasterWeekday3Monday=p:At 6,8-15~s:Sl 118(119),23-24.26-27.29-30~e:Jo 6,22-29
EasterWeekday3Tuesday=p:At 7,51–8,1a~s:Sl 30(31),3cd-4.6.7b.8a.17.21ab~e:Jo 6,30-35
EasterWeekday3Wednesday=p:At 8,1b-8~s:Sl 65(66),1-3a.4-5.6-7a~e:Jo 6,35-40
EasterWeekday3Thursday=p:At 8,26-40~s:Sl 65(66),8-9.16-17.20~e:Jo 6,44-51
EasterWeekday3Friday=p:At 9,1-20~s:Sl 116(117),1bc.2~e:Jo 6,52-59
EasterWeekday3Saturday=p:At 9,31-42~s:Sl 115(116),12-13.14-15.16-17~e:Jo 6,60-69
EasterWeekday4Monday.A=p:At 11,1-18~s:Sl 41(42),2-3; 42(43),3.4~e:Jo 10,11-18
EasterWeekday4Monday.B=p:At 11,1-18~s:Sl 41(42),2-3; 42(43),3.4~e:Jo 10,1-10
EasterWeekday4Monday.C=p:At 11,1-18~s:Sl 41(42),2-3; 42(43),3.4~e:Jo 10,1-10
EasterWeekday4Tuesday=p:At 11,19-26~s:Sl 86(87),1b-3.4-5.6-7~e:Jo 10,22-30
EasterWeekday4Wednesday=p:At 12,24–13,5a~s:Sl 66(67),2-3.5.6.8~e:Jo 12,44-50
EasterWeekday4Thursday=p:At 13,13-25~s:Sl 88(89),2-3.21-22.25.27~e:Jo 13,16-20
EasterWeekday4Friday=p:At 13,26-33~s:Sl 2,6-7.8-9.10-11ab~e:Jo 14,1-6
EasterWeekday4Saturday=p:At 13,44-52~s:Sl 97(98),1.2-3ab.3cd-4~e:Jo 14,7-14
EasterWeekday5Monday=p:At 14,5-18~s:Sl 113B(115),1-2.3-4.15-16~e:Jo 14,21-26
EasterWeekday5Tuesday=p:At 14,19-28~s:Sl 144(145),10-11.12-13ab.21~e:Jo 14,27-31a
EasterWeekday5Wednesday=p:At 15,1-6~s:Sl 121(122),1-2.3-4ab.4cd-5~e:Jo 15,1-8
EasterWeekday5Thursday=p:At 15,7-21~s:Sl 95(96),1-2a.2b-3.10~e:Jo 15,9-11
EasterWeekday5Friday=p:At 15,22-31~s:Sl 56(57),8-9.10.12~e:Jo 15,12-17
EasterWeekday5Saturday=p:At 16,1-10~s:Sl 99(100),1b-2.3.5~e:Jo 15,18-21
EasterWeekday6Monday=p:At 16,11-15~s:Sl 149,1b-2.3-4.5-6a.9b~e:Jo 15,26–16,4a
EasterWeekday6Tuesday=p:At 16,22-34~s:Sl 137(138),1-2ab.2cde-3.7c-8~e:Jo 16,5-11
EasterWeekday6Wednesday=p:At 17,15.22–18,1~s:Sl 148,1-2.11-12.13.14~e:Jo 16,12-15
EasterWeekday6Thursday=p:At 18,1-8~s:Sl 97(98),1.2-3ab.3cd-4~e:Jo 16,16-20
EasterWeekday6Friday=p:At 18,9-18~s:Sl 46(47),2-3.4-5.6-7~e:Jo 16,20-23a
EasterWeekday6Saturday=p:At 18,23-28~s:Sl 46(47),2-3.8-9.10~e:Jo 16,23b-28
EasterWeekday7Monday=p:At 19,1-8~s:Sl 67(68),2-3ab.4-5acd.6-7ab~e:Jo 16,29-33
EasterWeekday7Tuesday=p:At 20,17-27~s:Sl 67(68),10-11.20-21~e:Jo 17,1-11a
EasterWeekday7Wednesday=p:At 20,28-38~s:Sl 67(68),29-30.33-35a.35bc-36ab~e:Jo 17,11b-19
EasterWeekday7Thursday=p:At 22,30; 23,6-11~s:Sl 15(16),1-2a.5.7-8.9-10.11~e:Jo 17,20-26
EasterWeekday7Friday=p:At 25,13b-21~s:Sl 102(103),1-2.11-12.19-20ab~e:Jo 21,15-19
EasterWeekday7Saturday=p:At 28,16-20.30-31~s:Sl 10(11),4.5.7~e:Jo 21,20-25
Presentation=p:Ml 3,1-4~s:Sl 23(24),7.8.9.10~g:Hb 2,14-18~e:Lc 2,22-40 ou Lc 2,22-32
NativityJohnBaptist_vigil=p:Jr 1,4-10~s:Sl 70(71)~g:1Pd 1,8-12~e:Lc 1,5-17
NativityJohnBaptist=p:Is 49,1-6~s:Sl 138(139)~g:At 13,22-26~e:Lc 1,57-66.80
StsPeterPaulAp_vigil=p:At 3,1-10~s:Sl 18(19),2-3.4-5~g:Gl 1,11-20~e:Jo 21,15-19
StsPeterPaulAp=p:At 12,1-11~s:Sl 33(34),2-3.4-5.6-7.8-9~g:2Tm 4,6-8.17-18~e:Mt 16,13-19
Transfiguration.A=p:Dn 7,9-10.13-14~s:Sl 96(97),1-2.5-6.9~g:2Pd 1,16-19~e:Mt 17,1-9
Transfiguration.B=p:Dn 7,9-10.13-14~s:Sl 96(97),1-2.5-6.9~g:2Pd 1,16-19~e:Mc 9,2-10
Transfiguration.C=p:Dn 7,9-10.13-14~s:Sl 96(97),1-2.5-6.9~g:2Pd 1,16-19~e:Lc 9,28b-36
Assumption_vigil=p:1Cr 15,3-4.15-16; 16,1-2~s:Sl 131(132),6-7.9-10.13-14~g:1Cor 15,54b-57~e:Lc 11,27-28
Assumption=p:Ap 11,19a; 12,1-6a.10ab~s:Sl 44(45),10.11.12.16~g:1Cor 15,20-27~e:Lc 1,39-56
ExaltationCross=p:Nm 21,4b-9~s:Sl 77(78),1bc-2.34-35.36-37.38~g:Fl 2,6-11~e:Jo 3,13-17
AllSaints=p:Ap 7,2-4.9-14~s:Sl 23(24),1bc-2.3-4ab.5-6~g:1Jo 3,1-3~e:Mt 5,1-12a
AllSouls=p:Jó 19,1.23-27a~s:Sl 26(27),1.4.7.8b.9a.13-14~g:Rm 5,5-11~e:Jo 6,37-40
AllSouls_2=p:Is 25,6a.7-9~s:Sl 24(25),6-7bc.17-18.20-21~g:Rm 8,14-23~e:Mt 25,31-46
AllSouls_3=p:Sb 3,1-9~s:Sl 41(42),2.3.5bcd; 42(43),3.4.5~g:Ap 21,1-5a.6b-7~e:Mt 5,1-12a
DedicationLateran=p:Ez 47,1-2.8-9.12~s:Sl 45(46),2-3.5-6.8-9~g:1Cor 3,9c-11.16-17~e:Jo 2,13-22
ImmaculateConception=p:Gn 3,9-15.20~s:Sl 97(98),1.2-3ab.3cd-4~g:Ef 1,3-6.11-12~e:Lc 1,26-38
ImmaculateHeart=p:Is 61,9-11~s:1Sm 2,1.4-7.8abcd~e:Lc 2,41-51
ConversionStPaul=p:At 22,3-16 ou At 9,1-22~s:Sl 116(117)~e:Mc 16,15-18
StsTimothyTitus=p:2Tm 1,1-8 ou Tt 1,1-5~s:Sl 95(96),1-2a.2b-3.7-8a.10~e:Lc 10,1-9
ChairStPeter=p:1Pd 5,1-4~s:Sl 22(23)~e:Mt 16,13-19
StJoseph=p:2Sm 7,4-5a.12-14a.16~s:Sl 88(89),2-3.4-5.27.29~g:Rm 4,13.16-18.22~e:Mt 1,16.18-21.24a ou Lc 2,41-51a
Annunciation=p:Is 7,10-14; 8,10~s:Sl 39(40)~g:Hb 10,4-10~e:Lc 1,26-38
StMarkEvangelist=p:1Pd 5,5b-14~s:Sl 88(89)~e:Mc 16,15-20
StsPhilipJames=p:1Cor 15,1-8~s:Sl 18(19)~e:Jo 14,6-14
StMatthiasAp=p:At 1,15-17.20-26~s:Sl 112(113)~e:Jo 15,9-17
Visitation=p:Sf 3,14-18 ou Rm 12,9-16b~s:Is 12,2-3.4bcd.5-6~e:Lc 1,39-56
StBarnabasAp=p:At 11,21b-26; 13,1-3~s:Sl 97(98),1.2-3ab.3cd-4.5-6~e:Mt 10,7-13
StThomasAp=p:Ef 2,19-22~s:Sl 116(117)~e:Jo 20,24-29
OurLadyOfMountCarmel=p:Zc 2,14-17~s:Lc 1,46-55~e:Mt 12,46-50
StMaryMagdalene=p:Ct 3,1-4a ou 2Cor 5,14-17~s:Sl 62(63),2.3-4.5-6.8-9~e:Jo 20,1-2.11-18
StJamesAp=p:2Cor 4,7-15~s:Sl 125(126),1bc-2ab.2cd-3.4-5.6~e:Mt 20,20-28
StMartha=p:1Jo 4,7-16~s:Sl 33(34),2-3.4-5.6-7.8-9.10-11~e:Jo 11,19-27 ou Lc 10,38-42
StLawrenceDeacon=p:2Cor 9,6-10~s:Sl 111(112),1-2.5-6.7-8.9~e:Jo 12,24-26
StRoseLima=p:2Cor 10,17–11,2~s:Sl 148,1-2.11-13a.13b-14~e:Mt 13,44-46
StBartholomewAp=p:Ap 21,9b-14~s:Sl 144(145),10-11.12-13.17-18~e:Jo 1,45-51
BeheadingJohnBaptist=p:Jr 1,17-19~s:Sl 70(71),1-2.3-4a.5-6ab.15ab.17~e:Mc 6,17-29
NativityVirginMary=p:Mq 5,1-4a ou Rm 8,28-30~s:Sl 12(13),6ab.6c~e:Mt 1,1-16.18-23 ou Mt 1,18-23
OurLadyOfSorrows=p:Hb 5,7-9~s:Sl 30(31),2.3b.3cd-4.5-6.15-16.20~e:Jo 19,25-27 ou Lc 2,33-35
StMatthewEvangelist=p:Ef 4,1-7.11-13~s:Sl 18(19),2-3.4-5~e:Mt 9,9-13
StsArchangels=p:Dn 7,9-10.13-14 ou Ap 12,7-12a~s:Sl 137(138),1-2ab.2cde-3.4-5~e:Jo 1,47-51
GuardianAngels=p:Ex 23,20-23~s:Sl 90(91),1-2.3-4ab.4c-6.10-11~e:Mt 18,1-5.10
StLukeEvangelist=p:2Tm 4,10-17b~s:Sl 144(145),10-11.12-13.17-18~e:Lc 10,1-9
StSimonStJudeAp=p:Ef 2,19-22~s:Sl 18(19),2-3.4-5~e:Lc 6,12-19
StAndrewAp=p:Rm 10,9-18~s:Sl 18(19),8.9.10.11~e:Mt 4,18-22
StStephenProtomartyr=p:At 6,8-10; 7,54-59~s:Sl 30(31),3cd-4.6.8ab.16bc.17~e:Mt 10,17-22
StJohnEvangelist=p:1Jo 1,1-4~s:Sl 96(97),1-2.5-6.11-12~e:Jo 20,2-8
HolyInnocents=p:1Jo 1,5–2,2~s:Sl 123(124),2-3.4-5.7cd-8~e:Mt 2,13-18
Aparecida=p:Est 5,1b-2; 7,2b-3~s:Sl 44(45)~g:Ap 12,1.5.13a.15-16a~e:Jo 2,1-11
OurLadyOfGuadalupe=p:Gl 4,4-7~s:~e:Lc 1,39-47
MaryMotherChurch=p:Gn 3,9-15.20 ou At 1,12-14~s:Sl 86(87),1-2.3.5.6-7~e:Jo 19,25-34`;

/* ---------- datas (sempre ao meio-dia local, para o horário de verão não mudar o dia) ---------- */
const nvData = (a, m, d) => new Date(a, m - 1, d, 12);
const nvMais = (dt, n) => nvData(dt.getFullYear(), dt.getMonth() + 1, dt.getDate() + n);
const nvDif = (a, b) => Math.round((a - b) / 864e5);
const nvISO = dt => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
const nvDomingo = dt => nvMais(dt, (7 - dt.getDay()) % 7); // domingo no próprio dia ou depois
function nvPascoa(a) {
  const g = a % 19, c = Math.floor(a / 100), h = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30,
    i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11)),
    j = (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7, l = i - j, m = 3 + Math.floor((l + 40) / 44);
  return nvData(a, m, l + 28 - 31 * Math.floor(m / 4));
}
const nvAdvento = a => nvDomingo(nvData(a, 11, 27));
/* datas móveis do ano civil, já com as transferências do Brasil */
let nvAnoGuardado = null;
function nvAno(a) {
  if (nvAnoGuardado && nvAnoGuardado.a === a) return nvAnoGuardado;
  const P = nvPascoa(a), ep = nvDomingo(nvData(a, 1, 2)), natal = nvData(a, 12, 25), ramos = nvMais(P, -7), sc = nvMais(P, 68);
  const impedida = (dt, ate, para) => dt >= ramos && dt <= ate ? para : dt.getDay() ? dt : nvMais(dt, 1);
  const jb = nvData(a, 6, 24), finados = nvData(a, 11, 2);
  return nvAnoGuardado = {
    a, P, ep, natal, ramos, cinzas: nvMais(P, -46),
    batismo: nvMais(ep, ep.getDate() >= 7 ? 1 : 7),
    pent: nvMais(P, 49), cristoRei: nvMais(nvAdvento(a), -7), advento: nvAdvento(a),
    familia: natal.getDay() ? nvDomingo(nvData(a, 12, 26)) : nvData(a, 12, 30),
    jose: impedida(nvData(a, 3, 19), P, nvMais(ramos, -1)),
    anunciacao: impedida(nvData(a, 3, 25), nvMais(P, 7), nvMais(P, 8)),
    joao: nvDif(jb, sc) ? jb : nvMais(jb, -1),
    pedro: nvDomingo(nvData(a, 6, 28)), assuncao: nvDomingo(nvData(a, 8, 15)),
    santos: finados.getDay() ? nvDomingo(nvData(a, 11, 1)) : nvData(a, 11, 1), finados
  };
}

/* ---------- tempo ---------- */
const NV_DIAS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
const NV_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const NV_MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
/* p = precedência (tabela dos dias litúrgicos: 1 Tríduo … 13 férias comuns); k = chave das leituras */
function nvTempo(dt) {
  const A = nvAno(dt.getFullYear()), s = dt.getDay(), m = dt.getMonth() + 1, dia = dt.getDate(), x = nvDif(dt, A.P);
  const r = (nome, tempo, semana, cor, grau, p, k) => ({ nome, tempo, semana, cor, grau, p, k });
  const naSemana = (n, de) => `${NV_DIAS[s]} da ${n}ª semana ${de}`;
  if (dt >= A.natal || dt <= A.batismo) {
    const N = (nome, grau, p, k) => r(nome, 'Natal', null, 'w', grau, p, k);
    if (m === 12) {
      if (dia === 25) return N('Natal do Senhor', 'solenidade', 2, 'Christmas');
      if (!nvDif(dt, A.familia)) return N('Sagrada Família de Jesus, Maria e José', 'festa', 5, 'HolyFamily');
      return N(`${dia - 24}º dia na Oitava do Natal`, 'feria', 9, 'ChristmasWeekdayDec' + dia);
    }
    if (dia === 1) return N('Santa Maria, Mãe de Deus', 'solenidade', 3, 'MaryMotherOfGod');
    if (!nvDif(dt, A.ep)) return N('Epifania do Senhor', 'solenidade', 2, 'Epiphany');
    if (!nvDif(dt, A.batismo)) return N('Batismo do Senhor', 'festa', 5, 'BaptismLord');
    if (dt < A.ep) return N(`${NV_DIAS[s]} do Tempo do Natal, antes da Epifania`, 'feria', 13, 'ChristmasWeekdayJan' + dia);
    return N(`${NV_DIAS[s]} depois da Epifania`, 'feria', 13, 'DayAfterEpiphany' + NV_EN[s]);
  }
  if (dt >= A.advento) {
    const n = Math.floor(nvDif(dt, A.advento) / 7) + 1;
    if (!s) return r(`${n}º Domingo do Advento`, 'Advento', n, n === 3 ? 'p' : 'v', 'domingo', 2, 'Advent' + n);
    if (dia >= 17 && m === 12) return r(`${NV_DIAS[s]}, ${dia} de dezembro, ${n}ª semana do Advento`, 'Advento', n, 'v', 'feria', 9, 'AdventWeekdayDec' + dia);
    return r(naSemana(n, 'do Advento'), 'Advento', n, 'v', 'feria', 13, `AdventWeekday${n}${NV_EN[s]}`);
  }
  if (x >= -46 && x < 0) {
    const Q = (nome, semana, cor, grau, p, k) => r(nome, x >= -3 ? 'Tríduo Pascal' : 'Quaresma', semana, cor, grau, p, k);
    if (x === -46) return Q('Quarta-feira de Cinzas', null, 'v', 'feria', 2, 'AshWednesday');
    if (x < -42) return Q(`${NV_DIAS[s]} depois das Cinzas`, null, 'v', 'feria', 9, NV_EN[s] + 'AfterAshWednesday');
    if (x === -3) return Q('Quinta-feira Santa, Ceia do Senhor', 6, 'w', 'feria', 1, 'HolyThurs');
    if (x === -2) return Q('Sexta-feira da Paixão do Senhor', 6, 'r', 'feria', 1, 'GoodFri');
    if (x === -1) return Q('Sábado Santo e Vigília Pascal', 6, 'w', 'feria', 1, 'EasterVigil');
    if (x === -7) return Q('Domingo de Ramos e da Paixão do Senhor', 6, 'r', 'domingo', 2, 'PalmSun');
    if (x > -7) return Q(`${NV_DIAS[s]} da Semana Santa`, 6, 'v', 'feria', 2, ['', 'Mon', 'Tue', 'Wed'][s] + 'HolyWeek');
    const n = Math.floor((x + 42) / 7) + 1;
    if (!s) return Q(`${n}º Domingo da Quaresma`, n, n === 4 ? 'p' : 'v', 'domingo', 2, 'Lent' + n);
    return Q(naSemana(n, 'da Quaresma'), n, 'v', 'feria', 9, `LentWeekday${n}${NV_EN[s]}`);
  }
  if (x >= 0 && x <= 49) {
    const n = Math.floor(x / 7) + 1, T = (nome, grau, p, k, cor = 'w') => r(nome, 'Páscoa', x === 49 ? null : n, cor, grau, p, k);
    if (!x) return T('Domingo da Páscoa na Ressurreição do Senhor', 'solenidade', 1, 'Easter');
    if (x < 7) return T(`${NV_DIAS[s]} na Oitava da Páscoa`, 'solenidade', 2, NV_EN[s].slice(0, 3) + 'OctaveEaster');
    if (x === 42) return T('Ascensão do Senhor', 'solenidade', 2, 'Ascension');
    if (x === 49) return T('Domingo de Pentecostes', 'solenidade', 2, 'Pentecost', 'r');
    if (!s) return T(`${n}º Domingo da Páscoa`, 'domingo', 2, 'Easter' + n);
    return T(naSemana(n, 'da Páscoa'), 'feria', 13, `EasterWeekday${n}${NV_EN[s]}`);
  }
  const TC = 'Tempo Comum', dom = nvMais(dt, -s);
  /* antes da Quaresma conta-se do Batismo; depois de Pentecostes, para trás, de Cristo Rei = 34ª */
  const n = dt < A.cinzas ? Math.floor(nvDif(dt, nvMais(A.batismo, -A.batismo.getDay())) / 7) + 1 : 34 - nvDif(A.cristoRei, dom) / 7;
  if (x === 56) return r('Santíssima Trindade', TC, n, 'w', 'solenidade', 3, 'Trinity');
  if (x === 60) return r('Santíssimo Corpo e Sangue de Cristo', TC, n, 'w', 'solenidade', 3, 'CorpusChristi');
  if (x === 68) return r('Sagrado Coração de Jesus', TC, n, 'w', 'solenidade', 3, 'SacredHeart');
  if (n === 34 && !s) return r('Nosso Senhor Jesus Cristo, Rei do Universo', TC, n, 'w', 'solenidade', 3, 'ChristKing');
  if (!s) return r(`${n}º Domingo do Tempo Comum`, TC, n, 'g', 'domingo', 6, 'OrdSunday' + n);
  return r(naSemana(n, 'do Tempo Comum'), TC, n, 'g', 'feria', 13, `OrdWeekday${n}${NV_EN[s]}`);
}

/* ---------- santos ---------- */
const NV_GRAU = { s: ['solenidade', 3], F: ['festa', 5], f: ['festa', 7], M: ['memoria', 10], m: ['memoria-facultativa', 12] };
function nvSantos(dt) {
  const A = nvAno(dt.getFullYear()), md = nvISO(dt).slice(5), v = [];
  for (const l of NV_SANTOS.split('\n')) if (l.startsWith(md)) {
    const [, g, cor, k, nome] = l.split('|'), br = g.length > 1, [grau, p] = NV_GRAU[g.slice(-1)];
    v.push({ nome, cor, k, grau, p: p + (br && p < 12 ? 1 : 0) });
  }
  const s = (quando, nome, k, cor = 'w', p = 3) => { if (!nvDif(dt, quando)) v.push({ nome, cor, k, grau: 'solenidade', p }); };
  s(A.jose, 'São José, esposo de Nossa Senhora, padroeiro da Igreja', 'StJoseph');
  s(A.anunciacao, 'Anunciação do Senhor', 'Annunciation');
  s(A.joao, 'Natividade de São João Batista', 'NativityJohnBaptist');
  s(A.pedro, 'São Pedro e São Paulo, Apóstolos', 'StsPeterPaulAp', 'r');
  s(A.assuncao, 'Assunção de Nossa Senhora', 'Assumption');
  s(nvData(A.a, 10, 12), 'Nossa Senhora da Conceição Aparecida, padroeira do Brasil', 'Aparecida', 'w', 4);
  s(A.santos, 'Todos os Santos', 'AllSaints');
  s(A.finados, 'Comemoração de Todos os Fiéis Defuntos', 'AllSouls', 'v');
  s(nvData(A.a, 12, 8), 'Imaculada Conceição de Nossa Senhora', 'ImmaculateConception', 'w', 1.5); // no Brasil fica em 8/12 mesmo em domingo do Advento
  if (nvDif(dt, A.P) === 50) v.push({ nome: 'Nossa Senhora, Mãe da Igreja', cor: 'w', k: 'MaryMotherChurch', grau: 'memoria', p: 9.5 });
  if (nvDif(dt, A.P) === 69) v.push({ nome: 'Imaculado Coração de Maria', cor: 'w', k: 'ImmaculateHeart', grau: 'memoria', p: 10 });
  return v;
}

/* ---------- leituras ---------- */
/* memórias em que só algumas leituras são próprias: as outras são as da féria */
const NV_PARCIAL = { StsTimothyTitus: 'ps', StBarnabasAp: 'ps', StMartha: 'e', BeheadingJohnBaptist: 'e', OurLadyOfSorrows: 'e', GuardianAngels: 'e', ImmaculateHeart: 'e', MaryMotherChurch: 'pse' };
const NV_TIPO = { p: 'primeira', s: 'salmo', g: 'segunda', e: 'evangelho' };
let nvMapa = null;
function nvRefs(k, dominical, ferial) {
  if (!nvMapa) nvMapa = new Map(NV_LEITURAS.split('\n').map(l => { const i = l.indexOf('='); return [l.slice(0, i), l.slice(i + 1)]; }));
  const t = [k + '.' + dominical, k + '.' + ferial, k + '.' + ferial + dominical, k].map(x => nvMapa.get(x)).find(x => x !== undefined);
  if (t === undefined) return [];
  return t.split('~').map(x => {
    const [, tipo, rotulo, ref] = /^([psge])(?:\[(.*?)\])?:(.*)$/.exec(x);
    return { tipo: NV_TIPO[tipo], ref: ref || null, ...(rotulo ? { rotulo } : {}) };
  });
}
const NV_MISSAS = {
  Christmas: [['vigil', 'Missa da vigília'], ['night', 'Missa da noite'], ['dawn', 'Missa da aurora'], ['', 'Missa do dia']],
  HolyThurs: [['chrism', 'Missa do Crisma'], ['', 'Missa da Ceia do Senhor']],
  Easter: [['', 'Missa do dia'], ['evening', 'Missa da tarde']],
  Pentecost: [['vigil', 'Missa da vigília'], ['', 'Missa do dia']],
  NativityJohnBaptist: [['vigil', 'Missa da vigília'], ['', 'Missa do dia']],
  StsPeterPaulAp: [['vigil', 'Missa da vigília'], ['', 'Missa do dia']],
  Assumption: [['vigil', 'Missa da vigília'], ['', 'Missa do dia']],
  AllSouls: [['', 'Primeira Missa'], ['2', 'Segunda Missa'], ['3', 'Terceira Missa']]
};
const NV_NOTA = {
  EasterVigil: 'Durante o dia não se celebra a Missa. As leituras são as da Vigília Pascal, na noite do sábado para o domingo.',
  GoodFri: 'Hoje não se celebra a Missa. As leituras são as da celebração da Paixão do Senhor.',
  AllSouls: 'As leituras de Finados podem ser escolhidas entre várias; aqui estão as três séries do Ordo Lectionum Missae.',
  OurLadyOfGuadalupe: 'A referência do salmo próprio do Brasil não foi conferida e por isso não aparece.'
};

function novusDoDia(data) {
  if (typeof data === 'string') { const [a, m, d] = data.slice(0, 10).split('-').map(Number); data = nvData(a, m, d); }
  const dt = nvData(data.getFullYear(), data.getMonth() + 1, data.getDate()), A = nvAno(dt.getFullYear());
  const t = nvTempo(dt), anoLit = dt >= A.advento ? A.a + 1 : A.a;
  const dominical = 'CAB'[anoLit % 3], ferial = anoLit % 2 ? 'I' : 'II';
  let santos = nvSantos(dt).sort((a, b) => a.p - b.p);
  const memorias = santos.filter(s => s.grau === 'memoria');
  /* duas memórias obrigatórias no mesmo dia: as duas ficam facultativas (Mãe da Igreja prevalece) */
  if (memorias.length > 1 && memorias[0].p >= 10) memorias.forEach(s => { s.p = 12; s.grau = 'memoria-facultativa'; });
  santos.sort((a, b) => a.p - b.p);
  const vence = santos[0] && santos[0].p < t.p && santos[0].grau !== 'memoria-facultativa' ? santos[0] : null;
  const dia = vence || t;
  /* memórias só cabem em féria: comuns (13) ou, como facultativas, as da Quaresma, de 17 a 24/12 e da Oitava do Natal (9) */
  const cabem = !vence && (t.p === 13 || t.p === 9) && t.grau === 'feria';
  const facultativas = cabem ? santos.filter(s => /^memoria/.test(s.grau)).map(s => s.nome) : [];
  if (cabem && dt.getDay() === 6 && t.tempo === 'Tempo Comum') facultativas.push('Nossa Senhora no sábado');
  const daFeria = nvRefs(t.k, dominical, ferial);
  let leituras, missas;
  if (vence && vence.grau === 'memoria') {
    const partes = NV_PARCIAL[vence.k] || '', prop = partes ? nvRefs(vence.k, dominical, ferial) : [];
    const tem = l => partes.includes(l.tipo[0] === 's' && l.tipo !== 'salmo' ? 'g' : l.tipo[0]);
    leituras = daFeria.map(l => tem(l) && prop.find(x => x.tipo === l.tipo) || l);
  } else {
    leituras = vence ? nvRefs(vence.k, dominical, ferial) : daFeria;
    /* festa do Senhor fora de domingo: uma só leitura antes do Evangelho, à escolha */
    if (dia.grau === 'festa' && dt.getDay()) {
      const a = leituras.find(l => l.tipo === 'primeira'), b = leituras.find(l => l.tipo === 'segunda');
      if (a && b) leituras = leituras.filter(l => l !== b).map(l => l === a ? { ...a, ref: `${a.ref} ou ${b.ref}` } : l);
    }
    if (NV_MISSAS[dia.k]) missas = NV_MISSAS[dia.k].map(([x, nome]) => ({ nome, leituras: nvRefs(dia.k + (x && '_' + x), dominical, ferial) }));
  }
  return {
    iso: nvISO(dt), nome: dia.nome, nomeLa: NV_LATIM[dia.k] || null, grau: dia.grau, cor: dia.cor, tempo: t.tempo, semana: t.semana,
    cicloDominical: dominical, cicloFerial: ferial, facultativas, leituras, ...(missas ? { missas } : {}),
    ...(NV_NOTA[dia.k] ? { nota: NV_NOTA[dia.k] } : {}), fontes: NV_FONTES
  };
}
