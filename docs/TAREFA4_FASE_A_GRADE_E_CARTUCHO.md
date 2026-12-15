# Tarefa 4 · Fase T4-A — Propriedades de folha e grade

Branch `feature/sheet-grid-props`, criada a partir de `feature/workspace-paper` (T3-1). Somente Web; sem APK.

## O que mudou

| Item | Antes | Depois | Onde |
|---|---|---|---|
| Réguas | uma opção "Quadro de referência" (as duas juntas) | **Régua horizontal** (colunas) e **régua vertical** (linhas) independentes | Propriedades da folha |
| Moldura | sempre visível | opção **Moldura** (oculta = contorno sem traço; grade e régua continuam) | Propriedades da folha |
| Cartucho | 170×21 mm fixo no canto inferior direito | **Posição**: canto inferior direito, faixa inferior (largura toda) ou faixa lateral direita (altura toda). **Dimensão**: largura 40–400 mm, altura 12–60 mm | Propriedades da folha |
| Margens | 10/10/5/5 mm fixas | esquerda/superior 5–50 mm, direita/inferior 0–50 mm, com prévia de referências | Área de trabalho… (folhas com área) |
| Grade de desenho | — | já era independente das réguas; sem mudança | — |

Detalhes de comportamento:
- **Cartucho lateral:** campos empilhados (projeto, título da folha, autor, data, folha nº, área · revisão), com o logotipo acima. Nas faixas inferior e lateral, o campo da dimensão que não se aplica fica desativado.
- **Altura do cartucho padrão:** as posições internas acompanham a altura escolhida. Com a altura padrão, o desenho é igual ao de antes.
- **Bloqueio:** se o novo cartucho cobrir componentes ou fios, nada é alterado e o diálogo explica o motivo.
- **Desfazer:** cada "Salvar" é um passo de desfazer.
- **Referências:** ocultar réguas ou moldura não muda nenhuma referência. Mudar margens pode mudar: a prévia mostra quantas e bloqueia itens que ficariam fora.

## Formato e compatibilidade

- **Campos opcionais novos** (`version: 6` mantida):
  - `noRulH`, `noRulV`, `noFrame` (booleanos);
  - `tbBox = { pos, w, h }` (mm);
  - `area.m = { l, t, r, b }` (mm).
- **Gravação mínima:**
  - as duas réguas ocultas gravam `noRul`, que as versões anteriores já entendem;
  - o cartucho padrão (canto, 170×21 mm) não grava `tbBox`;
  - margens padrão não gravam `area.m`.
- **Versões anteriores** ignoram os campos novos e mostram o cartucho e as réguas padrão, sem perder dados.
- **Projetos sem os campos novos:** desenho idêntico, byte a byte, ao build `268abf5` (teste A1 da T3-1, 27 exemplos + 25 formatos).
- **Sanitização:**
  - posição desconhecida é descartada;
  - largura ou altura fora da faixa vira o valor padrão;
  - margens fora da faixa são descartadas;
  - flags que não são booleanas são descartadas.
- **`.qet`:**
  - régua oculta exporta `displaycols`/`displayrows="false"`; nos outros casos vale o valor preservado da importação;
  - a importação (área protegida) não foi alterada;
  - os 69 projetos de referência continuam com ida e volta e preservação 69/69.

## Testes executados (todos com exit 0)

| Comando | Resultado |
|---|---|
| `npm test` | 709/709 · Etapa 6 17/17 · Etapa 7 17/17 · Etapa 8 13/13 · Ampliação 41/41 · Área 20/20 · **Grade e cartucho 16/16** |
| `test:baseline` · `test:eletrica` · `test:qet` | 141/141 · 32/32 e 15/15 · 9/9 |
| `test:web`, `lint`, `qet:e6` | OK |
| `qet-validate` (69 projetos) | 69/69 importados, ida e volta e preservação |

O novo `tests/tarefa4a-grade-cartucho.test.mjs` cobre:
- réguas pelo diálogo (H, V, as duas);
- moldura;
- `.qet` `displaycols`;
- cartucho bloqueado, lateral, inferior, volta ao padrão e desfazer;
- margens com prévia;
- sanitização e persistência;
- 3 posições de cartucho × A4/A3/A0 sem corte nem distorção.

Ajuste em teste existente: `simulacao.test.mjs` desmarcava a caixa única "Quadro de referência". Agora desmarca as duas réguas e verifica o mesmo `noRul`.

Não testados: Firefox, Safari, leitor de tela, celular e impressão física. Evidências: `docs/evidencias/tarefa4a-grade/`.

## Limitações

- Larguras individuais de coluna não foram implementadas (decisão 4 da Tarefa 4: o `.qet` só tem grade uniforme).
- O conteúdo do cartucho continua fixo nesta fase. Modelos, galeria, variáveis e editor vêm nas fases T4-B a T4-D.

## Reversão

`git revert` do commit desta fase. Arquivos salvos com os campos novos continuam abrindo e mostram o cartucho padrão.
