# Tarefa 6 · Lote 2 · fase L2-C — numeração automática de bornes (somente Web)

Branch `feature/parity-audit`. Entrada do backlog: **B09** (item da matriz **A13.05**). O motor elétrico, o CLP, o Ladder, a HMI e o 3D não foram alterados. O formato do projeto continua `kind:'comandos-eletricos'`, `version: 6`; o único campo novo é opcional. `android/` não foi tocado.

O comportamento segue a "Numeração automática de bornes" do QElectroTech (b4ee2fb), lida só como referência; nenhum código GPL foi copiado.

## 1. O que o usuário ganha
**Onde fica:** Projeto › **Numerar bornes…**, também no menu de contexto da folha.

**Formato da TAG:** o borne precisa ter TAG `régua:número`, por exemplo `X1:3`. A parte antes de ":" é o nome da régua e pode ser qualquer texto; a parte depois é o número, que pode estar vazio (`X1:`). Isso é o mesmo que o QElectroTech exige.

**Opções:**
- **Prioridade dos eixos:** eixo X (da esquerda para a direita) ou eixo Y (de cima para baixo). A ordem é sempre folha → eixo escolhido → o outro eixo.
- **Tipo de numeração:**
  - só números (1, 2, 3…);
  - alfanumérica: bornes com letras ficam com letras e os demais recebem números. Com "Numerar também as letras", as letras são refeitas (A, B, C…).
- **Aplicar a:** todos os bornes, ou só os sem número (ex. `X1:`).
- **Réguas:** lista com a quantidade de bornes de cada uma; desmarcar exclui a régua.

**Prévia:** tabela antes → depois por folha, com a lista do que foi mantido e por quê. Nada muda sem aplicar. Aplicar é um passo de desfazer e grava as opções no projeto.

**O que fica como está:**
- bornes congelados (o número deles não se repete na régua);
- TAGs sem ":";
- réguas desmarcadas;
- com "só os sem número", os bornes que já têm número (o número deles também não se repete).

**Mesmo borne em várias folhas:** a mesma TAG em duas folhas é um borne só e recebe um número só.

**Bloqueios:** projeto de exemplo/exercício (motivo mostrado no diálogo) e simulação em andamento.

## 2. Mudança no campo TAG
Antes, toda TAG digitada à mão congelava o componente (decisão da T5-D). Agora, um **borne** que recebe uma TAG `régua:número` digitada **não** é congelado. Sem isso, preparar `X1:` em cada borne congelaria todos e a numeração não teria o que fazer. Os demais componentes, e bornes com TAG sem ":", congelam como antes.

## 3. Formato e `.qet`
- **Campo do projeto:** `doc.autonum.term`, opcional: `{ axis: 'y', mode: 'alnum', letters: true, scope: 'new', off: [réguas] }`. Com as opções padrão nada é gravado, então projetos antigos ficam idênticos. Valores inválidos são descartados na sanitização (`tnSan`, chamado por `anSan`).
- **`.qet`:** o número sai no texto do borne (a TAG vira o rótulo do elemento) e volta igual na importação.

## 4. Código
- **Opções:** `TN_DEF` e `tnSan`, junto de `AN_KINDS`.
- **Motor e diálogo:** `tnOpts`, `tnSplit`, `tnAlpha`, `tnPlan`, `tnApply`, `tnDialog` e `tnRender`, depois da renumeração de TAGs (`anRenumberTags`), no mesmo estilo de diálogo.
- **Ação nova:** `sheet.termnum` (id QET `diagrameditor.terminal_numbering`), item no menu Projeto. Inventário regenerado (55 ações).
- **Bornes reconhecidos:** os de `isTermBlock`, ou seja, `link_type="terminal"` nos símbolos QET e os bornes nativos.

## 5. Testes
`tests/tarefa6-l2c-bornes.test.mjs` (`npm run test:bornes`, 11/11, também em `npm test`).

| Teste | Confere |
|---|---|
| N1 | Comando no menu Projeto; sem bornes `régua:número` o diálogo explica o formato e não aplica |
| N2 | Prévia pela interface; nada muda antes de aplicar; numeração por posição, régua a régua, entre folhas, pulando o congelado; um passo de desfazer |
| N3 | Ctrl+Z desfaz tudo de uma vez |
| N4 | Prioridade ao eixo Y; opção gravada no projeto |
| N5 | "Só os sem número" mantém e reserva os números existentes |
| N6 | Alfanumérica, com e sem "numerar também as letras" |
| N7 | Régua desmarcada intacta; opções mantidas ao reabrir; opções padrão não gravam campo; sanitização |
| N8 | A mesma TAG em duas folhas recebe o mesmo número |
| N9 | `.qet` com o número no texto do borne; importação igual |
| N10 | Exemplo/exercício e simulação bloqueiam; digitar `X3:` num borne não congela, outra TAG digitada congela como antes |
| N11 | Sem erros de página |

## 6. Fora desta fase
- Bornes de vários níveis numerados nível a nível: hoje cada borne conta como um.
- Criar a régua automaticamente para bornes sem ":".
