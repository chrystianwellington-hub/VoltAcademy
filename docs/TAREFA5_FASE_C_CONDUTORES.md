# Tarefa 5 · fase T5-C — condutores por potencial

Somente Web. Branch `feature/autonum-wires`, criado a partir de `feature/autonum-panel` (fase T5-B).

Referência de comportamento: QElectroTech `b4ee2fb` (renumerar condutores, com um número por potencial, congelados mantidos e prévia por folha). Só o comportamento foi usado como referência; o código é próprio (sala limpa) e não copia nada do QET (GPL).

![Renumerar condutores](evidencias/tarefa5c-condutores/t5c-renumerar.png)

---

## 1. Pontos novos: regra e política
O número continua sendo **do ponto elétrico (potencial)**, calculado por `wireNets`. Fios ligados por bornes, pontos de conexão ou segmento de cabo com a mesma TAG (inclusive em outra folha) recebem o mesmo número.

| Situação | Comportamento |
|---|---|
| Sem regra escolhida e política "Ambos" (todo projeto antigo) | **Igual a antes:** ponto novo = maior número + 1 (`normalizeWireNumbers`, mesmo código) |
| Regra escolhida | o ponto novo recebe o próximo rótulo da regra, pulando números já usados; o contador da regra avança |
| Ponto ligado a um ponto que já tem número | herda o número; ao juntar dois pontos, fica um número só (o menor) |
| Política **Só existentes** ou **Desabilitado** | o ponto novo fica sem número (sem etiqueta no desenho); Renumerar numera depois |
| Política **Só novos** | numera ao criar; Renumerar fica desligado |
| **Congelar novos** | o ponto novo já nasce congelado (`w.nf`) |
| Conflito (cópia com número repetido em outro ponto) | sempre recebe um número novo, pela regra ou pelo maior + 1 |

**Contexto da regra:** a folha usada é a do primeiro fio do ponto, em ordem de folha e posição. Assim, `%id`, `%F` e os contadores por folha seguem essa folha, e um ponto que atravessa folhas tem um número só.

## 2. Números congelados
- **No diálogo do fio:**
  - o campo de número aceita até 12 caracteres;
  - a nova caixa **"Número congelado (não muda ao renumerar)"** marca-se sozinha quando o número é alterado (decisão 2);
  - desmarcando, o ponto deixa de estar congelado.
- **Congela o ponto inteiro:** todos os fios do ponto recebem `nf: true`, inclusive em outra folha.
- **Na renumeração:** pontos congelados são **mantidos**, e os outros não repetem o número deles.

## 3. Renumerar condutores (prévia)
**Onde abrir:**
- botão **Renumerar…** no painel Numeração;
- menu Projeto → **Renumerar condutores…**;
- botão "Renumerar fios" da aba Listas.

O antigo renumerar direto, sem prévia, não é mais usado.

**Opções do diálogo:**
- **Regra:** Padrão (1, 2, 3…) ou uma das regras do projeto. Abre na regra atual.
- **Aplicar a:**
  - **Locais selecionados:** pontos que contêm um fio selecionado ou ligado a um componente selecionado. É o escopo padrão quando há seleção.
  - **Folhas De/Até:** pela folha do primeiro fio do ponto.
  - **Projeto inteiro.**
- **Substituir também números congelados:** exige marcar a confirmação "Confirmo: os números digitados/congelados serão trocados".

**Prévia:**
- resumo: "N ponto(s) mudam · já estão certos · mantido(s) · fora do escopo";
- tabela Folha | Antes → Depois | Fios, mostrando até 300 linhas;
- lista **Mantidos**, com o número, a folha e o motivo (congelado).

**Ao confirmar:**
- **Cancelar** não muda nada.
- **Aplicar** muda tudo num **único passo de desfazer**, e o contador da regra avança.
- Com o escopo "projeto inteiro" e a regra Padrão, o resultado é **idêntico** ao do antigo "Renumerar fios" (1..N na mesma ordem). Isso é verificado no teste C1.

**Bloqueios:** com política Só novos ou Desabilitado, em exemplo/exercício (decisão 4) ou durante a simulação, o botão Aplicar fica desativado e o diálogo explica o motivo.

## 4. Compatibilidade
- **Arquivo:** sem campos novos além dos da fase T5-A (`w.nf`), e `version: 6`. Projeto sem regra salva igual a antes.
- **`.qet`:** o `freezeLabel` dos condutores será lido e gravado na fase T5-F. Hoje, a ida e volta segue idêntica: 69/69.
- **Simulação, CLP, Ladder e IHM:** não mudam. O número do fio é só identificação; as linhas de base elétricas passaram.

---

## 5. Testes
`tests/tarefa5c-autonum-condutores.test.mjs` (incluído em `npm run test:autonum` e `npm test`): **11/11**.

O teste usa um projeto sintético de 2 folhas, com um ponto que atravessa as folhas pelo cabo W1 OUT/IN.

| # | Verifica |
|---|---|
| C1 | sem regra: novo = maior + 1, ponto ligado herda o número; Renumerar (projeto) = resultado antigo; desfazer |
| C2 | regra `W%id-%seqt_1`: ponto novo na folha 2 = W2-01; contador avança; fusão de pontos mantém um número só |
| C3 | contador por folha: 1.1, 1.2, 1.3; o ponto que segue pelo cabo até a folha 2 mantém 1.3; a folha 2 recomeça em 2.1 |
| C4 | digitar 77 congela sozinho o ponto inteiro (2 fios, 2 folhas); Renumerar mantém 77 e não o repete |
| C5 | escopo projeto/folhas/selecionados; prévia antes→depois; Cancelar não muda nada; Aplicar = 1 passo; desfazer |
| C6 | congelado em "Mantidos"; substituir exige confirmação |
| C7 | políticas Só existentes, Só novos, Desabilitado e Congelar novos |
| C8 | número de texto e congelado sobrevivem a salvar e abrir; exemplo/exercício bloqueado |
| C9 | painel e menu abrem a prévia; celular 390 px em uma coluna, sem rolagem horizontal |
| C10 | rótulos acessíveis |
| — | nenhum erro de página |

### Regressão desta fase
| Teste | Resultado |
|---|---|
| T5-A / T5-B | 12/12 · 14/14 |
| `test:baseline` | 141/141 |
| `test:eletrica` | 32/32 · 15/15 |
| `lint` | OK |
| `qet-validate` (69 projetos de referência) | 69/69 importados, ida e volta e preservação idênticas, 0 erros |
| `simulacao.test.mjs` (suíte principal) | 709/709 |

### Não executado
- **Regressão completa:** a cadeia `npm test` inteira não foi rodada.
- **Outros ambientes:** Firefox, Safari, leitor de tela e aparelho real não foram testados.

## 6. Próxima fase (aguarda aprovação)
**T5-D — elementos (TAGs):**
- aplicar a regra aos selecionados;
- renumerar por folha e posição, com prévia;
- bobina, contatos e segmentos de cabo renomeados juntos;
- TAGs congeladas, ou que seguem outra regra, mantidas, a menos que você confirme substituí-las;
- CLP e E/S nunca renumerados.
