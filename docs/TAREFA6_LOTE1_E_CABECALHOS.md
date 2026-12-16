# Tarefa 6 · Lote 1 · fase L1-E — cabeçalhos fixos ao rolar e limites das células (somente Web)

Branch `feature/parity-audit`. Entrada do backlog: **B05** (item da matriz **A11.05**). O motor elétrico, o CLP, o Ladder, a HMI e o 3D não foram alterados. O formato do projeto não mudou. `android/` não foi tocado.

## 1. O que o usuário ganha
Duas opções novas no menu **Exibir**, ambas desligadas por padrão. Também aparecem no menu de contexto da folha (botão direito numa área vazia).

| Opção | Efeito | Como no QElectroTech |
|---|---|---|
| **Manter cabeçalhos visíveis** | Quando a régua da folha sai da área de desenho (folha ampliada ou rolada), uma faixa na borda de cima repete os números das colunas e uma na esquerda repete as letras das linhas. Números e letras ficam alinhados às colunas e linhas reais e acompanham o zoom e a rolagem. | `cell_rulers` (Keep headers visible) |
| **Mostrar limites das células** | Linhas tracejadas suaves em cada divisão de coluna e de linha da moldura, por cima do desenho, sem capturar o mouse. | `cell_lines` (Show cell boundaries) |

- **Só na tela.** Não entram no arquivo do projeto, no histórico de desfazer, no SVG, no PDF, na imagem PNG/JPEG nem na impressão. As referências folha.coluna+linha não mudam.
- **Preferência local.** Gravada na preferência de exibição deste navegador (`va.ws.prefs`, campos `cellRul` e `cellLines`), vale para todas as folhas e continua após recarregar.
- **Régua oculta.** Se a folha tiver a régua de um eixo oculta (T4-A), a faixa fixa daquele eixo também não aparece.

## 2. Código
- `viewPref`, `cellLinesSVG` e `stickyRulSVG`, antes de `renderWorld`.
- `renderWorld` acrescenta as linhas dentro da transformação da folha e as faixas fixas em coordenadas de tela, depois dela.
- A exportação usa `sheetStandaloneSVG`, que não passa por `renderWorld`. Por isso nada vaza para arquivos.
- `WsPrefs` ganhou os padrões `cellRul: false` e `cellLines: false`.
- Itens no menu Exibir.
- Duas ações novas no registro, sem tecla:
  - `view.cellrul` (id QET `diagrameditor.cell_rulers`);
  - `view.celllines` (id QET `diagrameditor.cell_lines`).

  O inventário `docs/paridade/` foi regenerado: 49 ações, com 26 ids QET distintos cobertos.
- CSS com classes próprias (`.cellln`, `.stkrul`) e `pointer-events: none`.

## 3. Testes
`tests/tarefa6-l1e-cabecalhos.test.mjs` (`npm run test:cabecalhos`, 8/8, também em `npm test`). Usa menu, roda do mouse e arrastar com o botão do meio reais do navegador:

| Teste | Confere |
|---|---|
| E1 | Itens no menu Exibir, desligados por padrão; nada desenhado |
| E2 | Uma linha em cada divisão de coluna (11) e de linha (5), nas posições da moldura; `pointer-events: none`; preferência gravada |
| E3 | Com a régua visível, nenhuma faixa. Ampliado com a roda do mouse, aparecem as faixas de colunas e de linhas, com rótulos dentro das colunas/linhas reais, incluindo a do centro da tela |
| E4 | Ao rolar, as faixas continuam na borda e os números acompanham |
| E5 | Projeto, histórico e referências iguais; SVG idêntico; PDF e impressão sem linhas/faixas; imagem gerada |
| E6 | Ações no registro com os ids QET; preferências persistem após recarregar; o menu de contexto da folha alterna os limites |
| E7 | Régua horizontal oculta → só a faixa de linhas; desligar pelo menu remove as faixas |
| E8 | Sem erros de página |

O teste de paridade continua 13/13. O da Etapa 7 continua 17/17 (as ações novas não têm tecla).

## 4. Fora desta fase
- A mira (crosshair) continua ausente.
- O passo da grade fica para a entrada própria (A11.03).
