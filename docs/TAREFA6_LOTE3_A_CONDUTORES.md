# Tarefa 6 · Lote 3 · L3-A — condutores bicolores e estilo de traço (B12, A08.02)

Somente Web, branch `feature/parity-audit`. O formato do projeto não muda: os dados já existiam nos atributos QET do condutor (`w.qx.a`).

## Comportamento de referência (QElectroTech, só o comportamento)
- `bicolor="true"`: a segunda cor (`color2`) é desenhada por cima do condutor, com traço de `dash-size` e intervalo `2 × dash-size`. Esses valores multiplicam a espessura da linha.
- `style="line-style: dashed;"`: tracejado; `line-style: dashdotted`: traço-ponto. Nada (ou `normal`): linha contínua. São os únicos estilos de condutor do QET.

## Implementação
- `wireStyleOf(w)` devolve `{ dash, kind, c2, d2 }` a partir de `w.qx.a`:
  - `color2` só é aceito como `#rrggbb`;
  - `dash-size` é limitado a 1–50;
  - `style` é lido par a par (`nome: valor;`).
- Espessura do condutor: 2,6. Tracejado `10.4 5.2`, traço-ponto `10.4 5.2 2.6 5.2`, bicolor com `dash-size` = 2 → `5.2 10.4`.
- No desenho da folha (`sheetSVG`):
  - o caminho `.w` recebe `stroke-dasharray` e `data-wdash`;
  - o bicolor ganha um caminho `.w2` logo depois, com a segunda cor, extremidades retas e sem captura do mouse.
  - os atributos visuais do `.w2` ficam no próprio caminho, sem regra CSS nova, para que o SVG exportado de projetos sem bicolor continue idêntico ao anterior (teste A1 da Tarefa 3).
  - O brilho de tensão (`.wglow`, por baixo) e a corrente (`.wflow`, por cima) continuam como antes.
- O SVG exportado, a imagem e o PDF usam a mesma folha (`sheetStandaloneSVG`).
- A edição continua no editor avançado do condutor (aba Atributos QElectroTech). Não há controle visual dedicado; isso fica registrado nas limitações da matriz.

## Teste — `tests/tarefa6-l3a-condutores.test.mjs` (10/10)
| Caso | O que verifica |
|---|---|
| C1 | Condutores sem os atributos ficam idênticos. |
| C2 | Bicolor: cor, padrão e mesmo traçado. |
| C3 | Tracejado e traço-ponto. |
| C4 | O SVG exportado e a folha do PDF/imagem saem iguais à tela. |
| C5 | Imagem rasterizada: as duas cores aparecem ao longo do fio. |
| C6 | Ida e volta `.qet` sem perda. |
| C7 | Simulação: o brilho continua; mesmo resultado elétrico. |
| C8 | Valores inválidos são ignorados e há limites. |
| C9 | Um passo de desfazer. |
| C10 | Sem erros de página. |

## Verificação
`npm test` completo com código 0 (29 arquivos), `test:qet` 9/9, `test:baseline` 141/141, lint OK.
