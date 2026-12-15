# Etapa 6 — Integração da simulação elétrica (símbolos QElectroTech)

Ponto de reversão: `c4d85f8` (fim da Etapa 5). Para reverter só o comportamento, sem tirar código:
`localStorage['va.features'] = '{"qetE6":false}'` faz a inserção voltar à regra V9.9.

## O que foi feito

**Motor elétrico:** não foi criado nenhum motor novo.
- O símbolo QET é ligado a um tipo nativo e simula com o motor legado (`c.type` nativo + `c.sym`/`c.smap`, como na V9.5/V9.9).
- O que esta etapa muda é **quais** símbolos são ligados, e a **qual** tipo.

**O problema:** o registro V9.9 (`dist/qet-lib/behavior.js`) liga o símbolo pelo nome ou pelo metadado e só confere os bornes. Ele não confere a função do símbolo. Casos encontrados:
- capacitores, LDR, tubo de gás e cilindros pneumáticos ligados a "sensor";
- contato de força **NF** ligado a contator **NA**;
- disjuntor magnetotérmico ligado a relé térmico;
- buzina e sirene ligadas a lâmpada;
- fusível ligado a disjuntor.

**A solução:** curadoria símbolo a símbolo, em `scripts/qet-e6-profiles.mjs`.
- Cada símbolo é escolhido pela pasta de origem da coleção e pelo nome do arquivo.
- Cada um recebe o tipo nativo da sua função real, inclusive quando é preciso trocar o tipo. Exemplos:
  - fim de curso vira `fim_curso_na`/`fim_curso_nf`;
  - sensor capacitivo vira `sensor_cap_*`;
  - célula óptica vira `fotocelula_na`;
  - contato auxiliar do térmico vira `ft_na`/`ft_nf`;
  - fusível vira `fusivel`/`fusiveis_3`;
  - buzina, buzzer e sirene ficam com o próprio tipo.
- O mapa de bornes é calculado pelo próprio app (`qbMap`), por número do borne, por simetria de 2 bornes ou por colunas de polos. Mapa "por posição" é recusado.
- A tabela gerada fica embutida no HTML (`E6_SYM`, entre os marcadores `/*E6:BEGIN*/…/*E6:END*/`).
- `npm run qet:e6` confere se a tabela embutida bate com a curadoria. `node scripts/qet-e6-profiles.mjs --write` regrava a tabela.

## Famílias (101 símbolos)

| Família | Símbolos | Tipos nativos |
|---|---|---|
| Alimentação, condutores e conexões | 12 | `cabo_in`/`cabo_out` (renvoi de folha), `borne`, `juncao` |
| Botoeiras, chaves e seletores | 7 | `botao_na`/`botao_nf` (inclui pedal), `pulsador_na_nf`, `emergencia`, `seletora` |
| Disjuntores, fusíveis e relés de proteção | 33 | `disjuntor`, `disjuntor_bi`, `disjuntor_tm3`, `disjuntor_motor`, `fusivel`, `fusiveis_3`, `rele_termico`, `ft_na`, `ft_nf` |
| Bobinas de contatores/relés e contatos | 11 | `bobina`, `contato_na`, `contato_nf`, `contator_forca` |
| Lâmpadas e sinalizadores | 10 | `sinaleiro`, `buzina`, `buzzer`, `sirene` |
| Motores | 1 | `motor_6p` |
| Sensores elétricos/industriais | 18 | `sensor`, `sensor_ind_nf`, `sensor_cap_na`/`_nf`, `fotocelula_na`, `fim_curso_na`/`_nf` |
| Temporizadores | 9 | `temporizador`, `temporizador_off`, `temp_na`, `temp_nf` |
| Transformadores e demais | 0 | Sem modelo adequado: tensões e potência não vêm do símbolo. Continuam somente gráficos. |

**Excluídos, com o motivo (continuam como desenho):**
- **Bobinas sem modelo:** remanência/biestável, telerruptor, pisca, polarizada, térmica, só CC, travamento mecânico.
- **Contatos fora do padrão:** contatos de relógio, de motor e centrífugos; contatos escravos de fusível, de GV e de relé; contato de força NF.
- **Temporizador com retardo duplo** (energização e desenergização).
- **Proteção sem modelo:** DR/RCBO e magnetotérmico 4P.
- **Lâmpada pisca e botão luminoso.**
- **Sensores sem tipo nativo:** magnéticos, ultrassônicos, de nível e de temperatura; também o emissor óptico.
- **Pastas inteiras fora da curadoria:**
  - Eletrônica (`395_electronics`), Pneumática, Hidráulica, Energia, Lógica;
  - artigos de fabricantes (`20_manufacturers_articles`);
  - `98_graphics`;
  - norma americana;
  - os demais da EN 60617, que pedem revisão código a código. Exemplo: 07-21 é fusível e estava ligado a disjuntor.
- **CPU, E/S e módulos de CLP:** continuam só desenho (CLP congelado).

## Comportamento e estado

**Comportamento:** é o do tipo nativo.
- O contator energiza e comuta os contatos que têm a mesma TAG, em qualquer folha.
- O motor só gira com as três fases, comandado pelo contator.
- A lâmpada acende com tensão nos dois bornes.
- A proteção abre o circuito (relé térmico, disjuntor).
- O sensor muda a saída quando é atuado.
- O temporizador conta o tempo real.

**Condutores:** potencial e corrente de cada condutor saem do cálculo da rede (`netInfo`: `wglow`/`wflow`), igual ao componente nativo.

**Desenho:**
- Bobina e contator já tinham realce pelo estado (V9.9).
- Nesta etapa, lâmpada ou sinalizador QET aceso ganha realce na cor configurada, e motor QET girando ganha realce azul.
- O realce só aparece com o estado calculado. Nada aparece com a simulação parada, nem no SVG ou no PDF.

**Indicadores (Etapa 5):**
- Símbolo de família revisada cujo tipo nativo é validado aparece como "Simulação validada", com a evidência da Etapa 6.
- Se o tipo nativo ainda está em desenvolvimento, o símbolo também fica em desenvolvimento: `borne`, `disjuntor_bi`, `disjuntor_tm3`, `fusiveis_3`, `pulsador_na_nf`, `sensor_cap_nf`, `buzzer`, `sirene`.
- Os demais perfis V9.9 ficam "em desenvolvimento", com a nota "fora das famílias revisadas; inserido só como desenho".

**Inserção e abertura:**
- Só os símbolos da tabela são ligados automaticamente, ao inserir ou ao abrir um projeto ou `.qet`.
- Um componente já salvo com ligação V9.9 (dados legados) abre, simula e salva idêntico, e aparece como "em desenvolvimento".
- A atribuição manual pelo painel continua disponível.

## Testes (`tests/etapa6-simulacao-qet.test.mjs`, 17 verificações; entra em `npm test`)

1. **Mapa de bornes:** recalculado igual à tabela. Os nomes dos bornes conferem com a numeração normativa quando o mapa é "por número". Só pastas elétricas revisadas entram.
2. **Equivalência:** cada um dos 101 símbolos é testado em até 4 circuitos de referência (o circuito mínimo do tipo e os exemplos elétricos sem CLP). Em cada um, o componente nativo é trocado pelo símbolo, ligado pelos **bornes físicos** do símbolo.
   - A mesma sequência de acionamentos tem de dar o mesmo estado em: bobinas, lâmpadas, temporizadores, motores, falhas, potencial/corrente de cada condutor e estado de cada componente.
   - Resultado: 249 execuções em 52 circuitos, sem diferença.
   - O teste também confere que cada referência muda de estado, para a comparação não ser trivial.
3. **Partida direta feita só com símbolos da biblioteca:** disjuntor 3P, contator, relé térmico, motor, disjuntor de comando, contato do térmico, S0, S1, selo, bobina, lâmpada, fim de curso, TON, contato temporizado e lâmpada. Asserções:
   - partida, selo e parada;
   - desarme do térmico, sem religar sozinho;
   - disjuntor aberto impede o motor;
   - TON acionado pelo sensor.
4. **Condutores e desenho seguem o estado calculado.**
5. **Inserção e abertura:** família revisada liga com o tipo e a TAG da função; símbolo fora das famílias fica desenho e aparece no aviso.
6. **Indicadores coerentes:** nenhum símbolo QET validado fora do desenho principal ou das famílias.
7. **Reversão e dados:** `qetE6=false` restaura a regra V9.9, e o componente legado é preservado.

## Validação manual (pendente com o proprietário)

Abra `docs/etapa6-validacao-manual.json` (Projeto → Abrir) e use o modo Simulação.

1. **S1:** K1 liga e fica selado, H1 acende, o motor M1 gira e os condutores do motor mostram corrente.
2. **S0:** tudo desliga.
3. **Desarme do FT1:** desarmar o FT1 pelo componente desliga K1.
4. **Abertura do Q1:** abrir o Q1 (força) impede o motor.
5. **FC1 atuado:** KT1 conta 2 s e só depois H3 acende.

O aviso lista Q1 como "em desenvolvimento" porque o disjuntor tripolar nativo ainda não tem cenário na baseline elétrica.
