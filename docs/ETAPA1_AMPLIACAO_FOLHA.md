# Etapa 1 — Motor de folhas expansíveis e paginação profissional

- **Commit de referência do prompt:** `66c1ea1`.
- **Branch:** `feature/sheet-expansion-engine`.
- **Escopo:** somente Web.
- **Teste de aceite:** `tests/etapa1-ampliacao-folha.test.mjs` (41 verificações). Roda em `npm test` e em `npm run test:ampliacao`.

> **Histórico.** A primeira versão (commit `c298fd8`) foi feita a partir do arquivo de critérios de aceite, antes de o prompt completo chegar, e foi publicada direto em `main`. O prompt completo pede uma branch própria e proíbe merge em `main` sem aprovação. Por isso a continuação (modelo geométrico único, limites e testes por formato) está em `feature/sheet-expansion-engine`, e o merge em `main` aguarda aprovação.

## 1. Diagnóstico confirmado no commit `66c1ea1`

Todos os pontos da auditoria se confirmaram:

| Ponto da auditoria | Situação encontrada |
|---|---|
| `sheetZones(dc, dr)` | Só alterava `s.cols`/`s.rows`. |
| `sheetDims(sh)` | Calculava a dimensão física só a partir do formato (`SIZES[size]` ou `w×h`). |
| `frameSVG()` | Dividia a área útil fixa por `cols`/`rows`, então as células encolhiam (A3 com 12 → 13 colunas: 33,75 → 31,15 mm). |
| Limites | Divergentes: `SHEET_MAXC = 60` / `SHEET_MAXR = 52` contra 40/26 em `sheetZones` e nas ações. A importação `.qet` usava 60/40 e mínimo 1; o formato personalizado usava 100–2000 mm em três lugares. |
| Fórmulas duplicadas | `(W − 60) / cols` aparecia em `frameSVG`, `colOf`, `gridLoc` e na exportação `.qet`. As margens 40/20 se repetiam em `sheetGeom` e `frameSVG`. |

**Causa raiz:** a dimensão física e a divisão da grade eram calculadas em lugares diferentes, e nenhum dado persistido dizia que a folha tinha crescido.

## 2. Decisão de arquitetura: modelo geométrico único

`sheetModel(sh)` é a única fonte de geometria da folha.

**Persistido** (opcional, compatível com `version: 6`):
- `xc` = colunas acrescentadas;
- `xr` = linhas acrescentadas;
- quando ausentes, valem 0.

**Derivado de forma determinística** (nunca do DOM):

| Campo | Significado / fórmula |
|---|---|
| `W0`, `H0` | Dimensões de referência: o formato-base (`size`/`orient` ou `w×h` personalizado). |
| `cols0 = cols − xc`, `rows0 = rows − xr` | Grade inicial. |
| `cw = (W0 − 60) / cols0`, `rh = (H0 − 60) / rows0` | Célula física (as margens são 40 à esquerda/topo e 20 à direita/base). |
| `W = W0 + xc·cw`, `H = H0 + xr·rh` | Dimensões resultantes. |
| `mm`, `cellMM`, `baseMM` | Os mesmos valores em milímetros (4 px = 1 mm). |
| `x0`, `y0`, `x1`, `y1` | Área útil. |
| `stamp` | Carimbo (680 × 84) no canto inferior direito. |
| `colAt(x)`, `rowAt(y)` | Referência folha.coluna+linha. |

Os parâmetros de referência não são gravados porque derivá-los evita inconsistência entre campos redundantes. Projetos antigos recebem os mesmos parâmetros sempre (`xc = xr = 0` → folha = formato).

**Consumidores ligados ao modelo:**
- `sheetDims`, `sheetCell` e `sheetGeom` (wrappers de compatibilidade);
- `frameSVG` (moldura, régua, carimbo);
- `colOf`/`refOf` e `gridLoc` (referências e referências cruzadas);
- `sheetOverflow` (área imprimível);
- `sheetPagePlan`/`sheetPage` (PDF);
- `sheetStandaloneSVG` (SVG);
- exportação `.qet`: `colsize`/`rowsize` passam a ser lidos da célula do modelo. É uma troca equivalente, porque `(W − 60)/cols` é igual a `cw` em toda folha, com ou sem ampliação. A prova é o `qet-validate`: 69/69 projetos com ida e volta idêntica.
- `sheetIssues` e `sheetResizeCheck` (remoção segura).

Outros consumidores leem as dimensões por `sheetDims`/`curDims`, que delegam ao modelo:
- render e `viewBox`, enquadramento e zoom (`fit`), origem do zoom 3D;
- limites de arrasto, colar e clique (hit-test);
- miniaturas do laboratório;
- aviso de componentes fora da folha no diálogo;
- duplicar folha (copia `xc`/`xr`);
- salvar/abrir e desfazer/refazer (o snapshot do documento inclui `xc`/`xr`).

Seleção e hit-test de objetos usam coordenadas absolutas, que não mudam. A busca por fórmulas antigas (`W − 60`, `x0 = 40`) não encontrou outro consumidor de geometria; os restantes são limites de interação em px a partir das bordas, que já seguem `curDims`.

## 3. Comportamento

- **Adicionar coluna:** soma `cw` à largura, à direita. **Adicionar linha:** soma `rh` à altura, embaixo.
  - Funciona com adições sucessivas, alternadas e simultâneas (`sheetZones(1, 1)`).
  - Origem, coordenadas, símbolos, bornes, condutores, TAGs e referências ficam como estavam.
  - O carimbo vai para o novo canto e mostra "FORMATO AMPLIADO" com o tamanho real.
- **Remover:** só retira faixas acrescentadas, sempre a última.
  - Bloqueia se algum componente ou condutor ficaria fora da moldura ou sob o carimbo. A mensagem cita os itens; nada é apagado, desconectado ou movido, e o histórico não muda.
  - No formato-base, recusa com o motivo "tamanho mínimo do formato".
- **Limites (fonte única):**
  - `SHEET_MIN = 2`, `SHEET_MAXC = 60`, `SHEET_MAXR = 52`;
  - `SHEET_MAXMM = 5000` mm por lado da folha ampliada;
  - `SHEET_CUSTOM = [100, 2000]` mm para o formato personalizado.
  - São usados nas ações, no painel, no diálogo e na carga do projeto. A importação `.qet` não foi alterada (área protegida, ver seção 10.1).
- **Onde usar:**
  - painel "Folha atual": **+ Coluna**, **− Coluna**, **+ Linha**, **− Linha** (com a mensagem de bloqueio);
  - menu de contexto da folha;
  - Propriedades da folha, que mostram a ampliação, a folha e a célula.
- **Propriedades da folha:**
  - trocar o formato mantém `xc`/`xr`, e a célula passa a ser a do novo formato;
  - "Colunas/Linhas" continua definindo a grade-base dentro do formato. É uma escolha explícita de formato; `xc`/`xr` são ajustados para nunca passar de `cols − 2`.
- **Sanitização ao abrir:**
  - `xc`/`xr` inteiros com `0 ≤ xc ≤ cols − 2` (o mesmo para `xr`);
  - zero, negativo ou inválido → o campo é removido.

## 4. PDF, SVG e impressão

O sistema existente foi reaproveitado, sem substituição. Como `sheetPagePlan` consome `sheetDims` e `sheetOverflow`, os três modos passam a ver a folha ampliada:

| Modo | Comportamento com a folha ampliada |
|---|---|
| Ajustar (padrão) | Escala uniforme, centralizada, sem corte. A nota da página traz a escala. |
| 1:1 | Escala 1. Avisa "ATENÇÃO … pode ficar cortado". |
| Formato da folha ou maior | Escala 1. A página tem o tamanho da folha ampliada (ou o ISO maior que contenha o conteúdo). |

- Todas as páginas usam `preserveAspectRatio="xMidYMid meet"`, então nenhum símbolo é esticado.
- Continua uma página por folha.
- O SVG exportado tem largura, altura e `viewBox` iguais aos da folha ampliada.

**.qet:**
- Exportação: `colsize`/`rowsize` = célula. O resultado é numericamente igual ao de antes.
- Importação: **não foi alterada** (área protegida). Uma folha QET acima de 2000 mm continua limitada ao formato personalizado máximo, como em `66c1ea1`. Uma proposta de melhoria está na seção 10.1.

## 5. Valores medidos (A3 paisagem 12×6 → +6 colunas e +4 linhas; `docs/evidencias/etapa1-ampliacao/valores.json`)

| | Antes | Depois |
|---|---|---|
| Folha | 420 × 297 mm (1680 × 1188 px) | 622,5 × 485 mm (2490 × 1940 px) |
| Célula | 33,75 × 47 mm (135 × 188 px) | 33,75 × 47 mm (135 × 188 px) |
| Grade | 12 × 6 | 18 × 10 |
| Área útil | x 40…1660, y 40…1168 | x 40…2470, y 40…1920 |
| Carimbo | 980,1084 → 1660,1168 | 1790,1836 → 2470,1920 (mesmo 680 × 84) |
| Passo da régua | 135 / 188 px | 135 / 188 px em todas as faixas |

## 6. Testes do prompt §9 × verificações

| Prompt §9 | Verificações |
|---|---|
| 1–2 | A1, A2 |
| 3–4 (10 colunas e 10 linhas) | F1, F2: em A5, A4, A3, A2, A1, A0 × retrato/paisagem e 2 personalizados, passo a passo |
| 5 | A5, F4 (alternadas e simultâneas) |
| 6–9 | B1–B7 |
| 10 | C2 (inclusive recarregando a página) |
| 11 | C3/C4 |
| 12 | C5 |
| 13 | D1, F5 |
| 14 | D2–D5 |
| 15–16 | F1–F6 |
| 17 | A7 |
| 18 | E1, E7 |
| 19–20 | E2–E6 |
| 21 | Regressão completa (seção 7) |

Extras:
- C1 e C6: projetos antigos e formato;
- E8 e F7: `.qet` (F7 confirma que a importação de folhas acima de 2000 mm se comporta como antes);
- F3: régua renderizada;
- F6: fonte única;
- G1–G3 (roadmap pós-V9.9, Etapa 1): o enquadramento e o zoom usam a folha ampliada; um ponto vazio na faixa nova conta como área da folha, e o arraste com o mouse leva o componente para a coluna nova; a impressão usa a mesma geometria (viewBox da folha ampliada, proporção preservada).

## 7. Regressão

Comandos de `package.json` e `tests/`:
- `npm test`;
- `node tests/baseline-eletrica.test.mjs`, `node tests/baseline-v8.test.mjs`, `node tests/qet-library.test.mjs`;
- `npm run test:web`;
- `npm run lint`;
- `npm run qet:e6`;
- `node scripts/qet-validate.mjs --src <clone QET> --json …`.

Resultados reais (2026-12-15, branch `feature/sheet-expansion-engine`):

| Comando | Resultado |
|---|---|
| `npm test` | 709/709 · Etapa 6 17/17 · Etapa 7 17/17 · Etapa 8 13/13 · **ampliação 41/41** |
| `baseline-eletrica` | 32/32 cenários e 15/15 exemplos idênticos |
| `baseline-v8` | 141/141 |
| `qet-library` | 9/9 |
| `test:web` | 6/6 |
| lint | OK |
| `qet:e6` | OK |
| `qet-validate` | 69/69 importados, ida e volta, preservação e XML válido; 0 erros de página |

Os logs estão em `docs/evidencias/etapa1-ampliacao/logs/`. Motor de simulação, CLP, Ladder e HMI não foram tocados. Android não foi tocado.

## 8. Evidências (`docs/evidencias/etapa1-ampliacao/`)

| Arquivo | Conteúdo |
|---|---|
| `folha-antes.png`, `folha-depois.png` | A mesma folha antes e depois da ampliação. |
| `folha-ampliada-fit.pdf`, `folha-ampliada-keep.pdf`, `folha-ampliada-large.pdf` | Os três modos de PDF. |
| `valores.json` | Valores físicos. |
| `logs/` | Saída de cada comando de teste. |

Para regerar: `EVID_DIR=docs/evidencias/etapa1-ampliacao node tests/etapa1-ampliacao-folha.test.mjs`.

## 9. Compatibilidade

- Projetos antigos abrem sem migração, com geometria idêntica. Isso foi testado em todos os exemplos (C1).
- Nenhum campo é gravado enquanto a folha não é ampliada.
- `version: 6` mantida: `xc`/`xr` são opcionais e versões anteriores os ignoram.
- `.qet`:
  - os 69 projetos reais continuam com ida e volta e preservação iguais;
  - folhas ampliadas exportam o tamanho físico (cols × colsize);
  - ao reimportar, viram formato personalizado; a importação é a mesma de `66c1ea1`.

## 10. Limitações e riscos

- **Arredondamento no .qet:** o QElectroTech guarda colsize/rowsize como inteiros e soma o cartucho à altura. Uma folha ampliada reimportada fica alguns mm maior (menos de 3 % na largura e menos de 6 % na altura no teste), sem corte e com as mesmas coordenadas.
- **Ampliação só à direita e para baixo:** inserir no meio deslocaria o desenho (prompt §6).
- **Propriedades da folha redistribuem:** alterar "Colunas/Linhas" ali muda a célula de propósito. É a definição do formato, não ampliação.
- **Folhas muito grandes** (até 5000 mm) geram SVG e PDF maiores. No modo "Formato maior", a página passa de A0 ("A0+").

## 10.1 Áreas protegidas (registro da auditoria, §7) e itens que precisam de aprovação

| Área | O que esta etapa fez |
|---|---|
| Motor de simulação elétrica, CLP, Ladder, HMI | Não alterados. Baseline elétrica 32/32 cenários e 15/15 exemplos idênticos; baseline V8 141/141. |
| Biblioteca de símbolos e processo de importação | Não alterados (`qet-library` 9/9). |
| Formato do projeto | `version: 6` mantida. Só os campos opcionais `xc`/`xr`, previstos no prompt da Etapa 1 (§4, "campos opcionais compatíveis"). Projetos antigos são gravados sem eles. |
| Exportação `.qet` | Mudança só de origem do dado: `colsize`/`rowsize` lidos de `sheetModel`, numericamente idênticos. `qet-validate` 69/69 com ida e volta e preservação iguais. |
| Importação `.qet` | **Não alterada.** Uma mudança feita durante a etapa (folhas QET acima de 2000 mm importadas como formato + ampliação, limites 52/2 em vez de 40/1) foi desfeita para respeitar o §7. |
| Identidade e créditos (§5) | Não alterados. O carimbo continua com a marca VoltAcademy. Créditos CC-BY e NOTICE intactos. |

**Proposta para aprovação:** importar folhas QET acima de 2000 mm como formato + ampliação (`xc`/`xr`), sem comprimir colunas, e unificar com `SHEET_MAXR`/`SHEET_MIN` os limites da importação (hoje 60 colunas, 40 linhas, mínimo 1). Fica fora desta etapa até a sua aprovação.

## 10.2 Ambiente e testes não executados
- Ambiente: contêiner Linux na nuvem, Node.js 22.23.5, Playwright 1.63.0 com Chromium headless e viewport 1440×900.
- Não executados:
  - navegadores Firefox e Safari, porque a suíte do projeto é só Chromium;
  - impressão física em papel;
  - aparelho real e APK, fora do escopo (só Web).
- Os PDFs foram gerados pelo exportador do próprio VoltAcademy e conferidos por MediaBox e notas de página. Conferência visual humana: pendente com o proprietário.

## 11. Reversão

- Ponto de reversão: `66c1ea1`, ou `git revert` dos commits desta etapa.
- Projetos com folha ampliada abertos numa versão anterior: `xc`/`xr` são ignorados e a folha volta ao formato com a grade redistribuída. O que ficar fora da área aparece com o aviso existente. Não há perda de dados.
