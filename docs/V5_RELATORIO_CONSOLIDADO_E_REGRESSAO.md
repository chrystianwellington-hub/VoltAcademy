# V5 — Relatório consolidado e regressão (V9_CONSOLIDATED_AUDIT_REPORT + V9_REGRESSION_REPORT)

- **Branch:** `feature/v5-autofit-ihm` · **base:** `9146b56` (`feature/parity-audit`, Aceite 07). Somente Web; sem merge em `main`.
- **Escopo:** `VOLTACADEMY_V9_1_A_V9_11_ESCOPO_CLAUDE.md` (V5), com a instrução do proprietário de seguir sem interrupções e aplicar o ajuste a todos os exemplos e exercícios que sobrepunham a folha.

## 1. Linha de base (etapa 1 do escopo)

| Item do escopo | Situação encontrada na base `9146b56` | V5 |
|---|---|---|
| Etapa 1 — folhas expansíveis | Implementada, 41 testes | Sem mudança no motor; C1 aceita a ampliação V5 de quem transbordava |
| Biblioteca × exemplos × exercícios | Tipos nativos na Biblioteca | Auditado (A1–A5), decisão documentada em `V5_AUDITORIA_IHM_TAG_ANIMACAO.md` §3 |
| Ajuste automático da folha | **Ausente** (só aviso de estouro) | **Implementado** — `V5_AJUSTE_AUTOMATICO_FOLHA.md` |
| T3 área de trabalho × papel/PDF | Implementada (T3-1, T3-3/T3-4) | Sem mudança; regressão OK |
| T4 galeria/cartucho | 7 modelos; faltava **compacto** | **Compacto** adicionado — `V5_GALERIA_CARTUCHO_COMPACTO.md` |
| T5 numeração automática | Implementada (T5-A…F) | Sem mudança; regressão OK |
| Auditoria IHM/TAG/animação | Sem auditoria sistemática | **Teste novo** (12 verificações) + matriz de 73 registros |
| CLP V9.11 | Implementado | Não alterado |

## 2. Commits

| Commit | Conteúdo |
|---|---|
| `5d5f0c5` | Ajuste automático da folha, ação "Ajustar folha ao diagrama…", `noFit`, teste `v5-ajuste-folha` |
| `acf599c` | Auditoria IHM/TAG: semáforo H2/H5 únicos, referência do flip-flop, teste `v5-auditoria-registros`, matriz |
| `f11d630` | Modelo de cartucho Compacto |
| (este) | Inventário/matriz de paridade com a nova ação, exceção documentada no teste T3-1, relatórios |

## 3. Achados por severidade

| Severidade | Quantidade | Situação |
|---|---|---|
| Crítica | 0 | — |
| Alta | 1 (semáforo fora da folha A3) | Corrigida |
| Média | 2 (H2/H5 duplicados; demonstração do flip-flop) | Corrigidas |
| Baixa | 3 (deriva de tempo ≤ 0,4 s no semáforo e no CLP semáforo; texto de referência encostando no fio 9) | Documentadas, sem alteração |

## 4. Regressão (Chromium/Playwright, 2026-12-16)

| Suíte | Resultado |
|---|---|
| `npm test` — 37 arquivos | **1201/1201** (simulação 709, Etapa 6 17, Etapa 7 17, Etapa 8 13, Tarefa 2 16, ampliação 41, T3-1 20, T4-A 16, T4-B 15, T4-C 12, T4-D 30, T4-E 15, T3-3/4 15, T5-A 12, T5-B 14, T5-C 12, T5-D 10, T5-E 10, T5-F 10, paridade 13, L1-A 8, L1-B 10, L1-C 9, L1-D 9, L1-E 8, L2-A 7, L2-B 11, L2-C 11, L2-D 11, L3-A 10, L3-B 13, L3-C 11, L3-D 15, L3-E 10, L3-F 12, **V5 ajuste 17**, **V5 auditoria 12**) |
| baseline-v8 | 141/141 (fixture do exemplo #12 atualizada com decisão registrada) |
| baseline elétrica | 32/32 cenários · 15/15 exemplos (semáforo: +2 entradas, mesmos estados) |
| biblioteca QET | 9/9 |
| Web (`test:web`) | 6/6 |
| lint | OK (sem segredos versionados) |
| `qet-validate` | 69/69 projetos, ida-volta e preservação iguais |

Testes que tiveram a expectativa ajustada (com motivo no próprio teste): Etapa 1 C1, Etapa 4 (três verificações que criam estouro de propósito usam `noFit`), T3-1 A1 (semáforo fora da comparação com a versão antiga), T4-B G1/R1 e T4-E W1 (modelo Compacto), paridade (inventário 68 ações).

## 5. Não executado / pendente

- Validação manual em outros navegadores (Firefox, Safari, Edge) e no celular do proprietário.
- Android suspenso por decisão do proprietário (sem APK).
- Sincronização da pasta local do proprietário: nenhum computador conectado à sessão.

## 6. Reversão

`git revert` dos quatro commits (ordem inversa). Projetos salvos com a folha ampliada continuam abrindo (campos `xc`/`xr` da Etapa 1); `noFit`/`fitM` são ignorados por versões anteriores.
