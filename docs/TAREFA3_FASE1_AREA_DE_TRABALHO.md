# Tarefa 3 · Fase T3-1 — Área de trabalho independente do papel

Branch `feature/workspace-paper`, criada a partir de `feature/workspace-paper-proposal` (Tarefa 1 + propostas das Tarefas 3 e 4).
Base aprovada pelo proprietário ("aprovo as tarefas 3 e 4"). Foram adotadas as recomendações das duas propostas.
Somente Web; sem APK.

## O que mudou

| Antes | Depois |
|---|---|
| A célula da grade vinha do papel (A3 12×6 = 33,75×47 mm). Ampliar só era possível sobre o formato (`xc`/`xr`) | Campo opcional `sheet.area = { cw, rh }` (mm). Com ele, a folha = margens + colunas·célula × linhas·célula, sem papel |
| Remover coluna/linha só até o tamanho do formato | Folha com área: remove até 2 colunas/linhas (vazias); abaixo disso fica bloqueado com o motivo |
| — | Diálogo **Área de trabalho…** (painel "Folha atual", menu de contexto da folha e "Configurar folha") |

O diálogo Área de trabalho tem:
- largura e altura da célula (10–200 mm), colunas (2–60) e linhas (2–52);
- "Começar com o tamanho de um papel": preenche a célula equivalente a A5…A0 retrato/paisagem para a grade escolhida, sem prender a folha ao papel;
- prévia ao vivo:
  - tamanho resultante;
  - quantos componentes mudam de referência (coluna/linha);
  - **bloqueio** se algum item ficar fora da área ou sob o carimbo, ou se passar de 5000 mm;
- Aplicar = 1 passo de desfazer (Ctrl+Z volta exatamente à folha anterior). Aplicar sem mudanças não altera nada.

Folhas com área mostram "Área W×H mm" no painel e no carimbo. Em "Configurar folha", o tamanho do papel fica oculto para essas folhas: colunas e linhas continuam editáveis, e a célula não muda.

## Compatibilidade

- **Projetos sem `area`:** nada muda. Teste A1: moldura, régua, carimbo e SVG de 27 exemplos e 25 formatos são byte a byte iguais ao build `268abf5`.
- **Migração:** a primeira mudança de área adota a célula atual com precisão de 0,0001 mm, então nada se move (teste C1, 25 formatos).
- **Arquivo novo aberto numa versão anterior:** `size:'custom'`, `w`/`h` (área total, em mm inteiros) e `xc`/`xr` (removidos) são regravados para que versões anteriores calculem a mesma célula (diferença < 0,5 mm).
  - Exceção já prevista: área com mais de 2000 mm de lado abre menor nas versões anteriores, sem perder dados.
- **Formato do projeto:** `kind:'comandos-eletricos'`, `version: 6`; só o campo opcional `area`. Sanitização: célula fora de 10–200 mm ou não numérica é descartada.
- **`.qet`:** a exportação usa `colsize`/`rowsize` = célula (sem mudança de código). A importação (área protegida) não foi tocada.
- **Áreas não tocadas:** CLP, Ladder, HMI, motor elétrico, biblioteca, Android.

## Testes executados (todos com exit 0)

| Comando | Resultado |
|---|---|
| `npm test` | 709/709 · Etapa 6 17/17 · Etapa 7 17/17 · Etapa 8 13/13 · Ampliação 41/41 · **Área de trabalho 20/20** |
| `npm run test:baseline` | 141/141 |
| `npm run test:eletrica` | 32/32 cenários · 15/15 exemplos |
| `npm run test:qet` | 9/9 |
| `npm run test:web` / `build:web` | OK |
| `npm run lint` · `npm run qet:e6` | OK |
| `qet-validate` (69 projetos de referência QElectroTech `b4ee2fb`) | 69 importados, ida e volta 69, preservação 69 |

Não testados: Firefox e Safari, leitor de tela, celular e impressão física. Evidências: `docs/evidencias/tarefa3-area/`.

## Limitações desta fase

- O PDF ainda usa os modos atuais (Ajustar / 1:1 / formato maior) e o papel do projeto (`doc.pdfFmt`). O diálogo novo de papel, margens, prévia, legibilidade e mosaico vem nas fases T3-3/T3-4.
- Réguas H/V independentes, margens e posição do cartucho são da fase T4-A.
- "Novo projeto" ainda cria folhas no formato clássico (A3 12×6). A galeria de modelos vem na fase T4-B.

## Reversão

- `git revert` do commit desta fase.
- Projetos salvos com `area` continuam abrindo na versão anterior pelos campos de compatibilidade.
