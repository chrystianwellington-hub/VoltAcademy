# V5 — Ajuste automático da folha ao diagrama (SHEET_AUTO_FIT_REPORT)

- **Branch:** `feature/v5-autofit-ihm` (base `9146b56`, `feature/parity-audit`). Somente Web.
- **Teste de aceite:** `tests/v5-ajuste-folha.test.mjs` (17 verificações). Roda em `npm test` e em `npm run test:ajuste`.
- **Evidências:** `docs/evidencias/v5/` (gerar com `node tests/v5-capturas.mjs`).

## 1. Diagnóstico

A imagem do escopo mostrava o semáforo de cruzamento com o aviso "21 item(ns) fora da área imprimível". A varredura de todos os registros confirmou o problema e sua extensão:

| Conjunto | Registros | Folhas | Caixas verificadas | Fora da moldura / sob o carimbo |
|---|---|---|---|---|
| Exemplos (`EXAMPLES`) | 27 | — | — | 1 (Semáforo de cruzamento) |
| Aplicações (`ApplicationRegistry`) | 23 | — | — | 1 (semáforo, mesmo projeto) |
| Exercícios (`ExerciseLibraryRegistry`) | 23 | — | — | 1 (exercício do semáforo, mesmo projeto) |
| **Total** | **73** | **113** | **9 762** | **1 projeto** |

**Causa raiz:** o motor de folhas (Etapa 1 / Tarefa 3) sabia ampliar a folha, mas só por ação do usuário (`sheet.addcol`/`sheet.addrow`) ou pelas propriedades. Nada verificava o conteúdo depois de inserir, colar, mover ou abrir. O desenho do semáforo (KT4, KT5, H2 e H5 do modo manual) foi posicionado à direita da coluna 12 e ficou fora da A3.

## 2. O que já existia

- `sheetModel(sh)`: fonte única da geometria (cols/rows + `xc`/`xr`, células constantes; folhas por área `sh.area`).
- `sheetOverflow` / `sheetIssues`: só *avisavam* (moldura vermelha e mensagem).
- Limites `SHEET_MAXC=60`, `SHEET_MAXR=52`, `SHEET_MAXMM=5000`.

## 3. O que foi alterado

| Parte | Descrição |
|---|---|
| `sheetContentRects(d, sh)` | Todas as caixas que contam: símbolos, bornes, pontos dos fios (só fios com as duas pontas na folha), TAGs (mesmo `labelLayout` do desenho), linha de especificação da bobina, blocos de referência cruzada, textos de grupos ligados, preset de temporizador e números de fio. |
| `sheetFitNeed` / `sheetFitPlan` | Calcula quanto falta em cada lado e se algo cai sob o carimbo (folga de 4 px). Cresce em colunas/linhas inteiras (e `xc`/`xr` nas folhas sem área), respeitando os limites. Retorna `fits:false` se o limite não basta. |
| Disparo automático (`commit()`) | Depois de cada alteração confirmada — inclusive ao abrir projeto — só se algo está **realmente** fora da moldura ou sob o carimbo. Aplica a margem (10 mm padrão) apenas no lado que transbordou. **Nunca reduz e nunca move componentes.** Fica no mesmo passo de desfazer da alteração. Não roda com a simulação em andamento. |
| Ação "Ajustar folha ao diagrama…" (`sheet.fitdiagram`, menu Folha) | Diálogo com margem (0–50 mm) e prévia "de → para". Pode reduzir e transladar (passo de 20 px) para o menor tamanho que contém o desenho. Um único passo de desfazer. Margem diferente de 10 mm fica gravada na folha (`fitM`). |
| Propriedades da folha | "Ampliar a folha automaticamente para caber o diagrama" (padrão ligado; desligado grava `noFit: true`). |

## 4. Resultado nos registros

- **Semáforo de cruzamento** (exemplo, aplicação e exercício): A3 paisagem 420 mm → **521,3 × 297 mm** (+3 colunas, `xc: 3`). Mesmas células, mesma escala, mesmas coordenadas; viewBox do SVG/PDF acompanha. Nenhum item fora da moldura nem sob o carimbo.
- Depois da correção V5-3 (H2/H5 uma vez só, ramos em paralelo) o desenho ficou mais largo e a folha do semáforo passa a **555 × 297 mm** (+4 colunas, `xc: 4`), ainda sem mover nenhum componente. As capturas abaixo são da versão final.
- Os outros 72 registros não mudam (teste F8: projeto que já cabe fica byte a byte igual).

| Antes (sem ajuste) | Depois |
|---|---|
| ![antes](evidencias/v5/semaforo-antes-sem-ajuste.png) | ![depois](evidencias/v5/semaforo-depois-ajuste-automatico.png) |

## 5. Compatibilidade

- Formato `kind:'comandos-eletricos'`, `version: 6` mantido. Campos novos opcionais: `noFit` (booleano) e `fitM` (mm). `xc`/`xr`/`cols`/`rows`/`area` já existiam.
- Projetos antigos que cabem na folha abrem idênticos. Projeto que transbordava ganha colunas/linhas ao abrir (sem mover nada); salvar grava a folha ampliada.
- Importação `.qet`: nenhum deslocamento automático (o QET usa coordenadas próprias; só a ação explícita translada). `qet-validate` 69/69 continua com ida-volta e preservação iguais.
- Linha de base V8: só o hash de formato do exemplo #12 (semáforo) mudou — decisão registrada em `PROJECT_STATE.md`.
- Teste C1 da Etapa 1 passa a aceitar a ampliação somente para quem transbordava, sem mover componentes. Três testes da Etapa 4 que criam estouro de propósito marcam a folha com `noFit`.

## 6. Testes (`tests/v5-ajuste-folha.test.mjs`)

| Id | Verificação |
|---|---|
| F1 | 73 registros, 113 folhas, 9 762 caixas dentro da moldura e fora do carimbo; só o semáforo foi ajustado |
| F2 | Semáforo 420 → 521 mm, mesmas células e coordenadas; viewBox do SVG igual à folha |
| F3 | Inserir além da borda amplia a folha num único passo de desfazer |
| F4 | Colar um lote além da borda |
| F5 | Componentes girados/espelhados e TAGs longas |
| F6 | Salvar e reabrir mantém a folha ampliada |
| F7 | Nenhuma redução automática |
| F8 | Projeto que já cabe fica idêntico |
| F9 | Conteúdo sob o carimbo amplia a folha |
| F10 | Folha por área (Tarefa 3) |
| F11 | Limite atingido: amplia até o máximo e informa |
| F12 | `noFit` desliga o ajuste |
| F13 | Ação explícita reduz e translada, num passo de desfazer |
| F14 | Exercício do semáforo abre sem itens fora da folha |
| — | Sem erros de JavaScript |

## 7. Limitações e riscos

- O ajuste cresce para a direita/para baixo; conteúdo com coordenada negativa (acima/à esquerda da moldura) só é corrigido pela ação explícita, que translada.
- Sobreposição leve, pré-existente, entre o texto de referência cruzada sob as bobinas KT2/KT3 e o número de fio 9 do semáforo (severidade baixa, não alterada).
- Não testado em aparelho real nem em outros navegadores além do Chromium do Playwright.

## 8. Reversão

`git revert` do commit do ajuste automático. Projetos salvos com a folha ampliada continuam abrindo (campos `xc`/`xr` são da Etapa 1).
