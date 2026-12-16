# Tarefa 6 · Lote 3 · L3-B — painel de verificação do projeto (B13, A05.08)

Somente Web, branch `feature/parity-audit`. O painel **só lê** o projeto: o formato não muda e nada é alterado.

## Comportamento de referência (QElectroTech, só o comportamento)
O QET tem estas verificações, que listam os achados com folha e posição e têm um botão para refazer:
- "Check project";
- "Check open wire ends": fios que não levam a lugar nenhum, junção com um fio, renvoi sem par;
- "Find duplicate labels";
- "Check potential types";
- "Check device types".

## Entrega
- **Projeto › Verificar projeto…** abre `#vpDlg`. Também está no menu de contexto da folha e da árvore do projeto.

| Categoria (`data-vpcat`) | O que procura | Fonte |
|---|---|---|
| `tag` TAGs duplicadas ou sem dispositivo | dispositivo único repetido; CLP repetido; contato sem bobina/temporizador | `v95Checks` (`tag-dup`, `plc-tag`) e TAGs de referência |
| `open` Pontas de condutor abertas | junção com 0 ou 1 condutor; ligação (com junções) que chega a 0 ou 1 borne de símbolo; componente sem nenhuma ligação | redes por união dos bornes |
| `pair` Renvois e cabos OUT/IN sem par | `cabo_out`/`cabo_in` e símbolos QET `next_report`/`previous_report` sem o oposto com a mesma TAG | `vpReportDir` |
| `term` Bornes de régua sem condutor | borne sem nenhum condutor | `isTermBlock` |
| `num` Condutores e bornes sem número | condutor com número vazio; borne cuja TAG não é `régua:número` | — |
| `area` Fora da área útil ou sob o carimbo | componentes e condutores | `sheetIssues` |
| `pot` Cores de potencial | PE fora do verde, verde fora do PE, neutro fora do azul, azul numa fase | `wireColorIssues` |
| `elec` Elétrica e integração | diagnóstico estático do motor elétrico; verificações de CLP/mapeamento; falta de alimentação; alertas da simulação em curso | `ElectricalDiagnostics.static`, `v95Checks`, `elecAlerts` |

- Cada achado mostra o nível (Erro, Aviso ou Info), a mensagem e a posição folha.coluna+linha (`gridLoc`). Para condutores, a posição é o meio do trecho.
- Clicar no achado fecha o painel, abre a folha do item, seleciona-o e o centraliza.
- "Atualizar" refaz a verificação. Sem achados, o painel mostra "Nenhum problema encontrado.".
- As ações QET `check_open_wire_ends`, `find_duplicate_labels` e `check_potential_types` abrem o painel filtrado na categoria (`proj.checkopen`, `proj.checkdup`, `proj.checkpot`), com o botão "Todas as verificações". A ação `check_project` corresponde a `proj.check`.
- Os textos do projeto são escapados na lista.

## Limitações
- O QET tem a verificação "Check device types"; o VoltAcademy não, porque não tem cadastro de tipos de dispositivo.
- "Tipos de potencial" corresponde às cores normalizadas dos condutores.

## Teste — `tests/tarefa6-l3b-verificar.test.mjs` (13/13)
| Caso | O que verifica |
|---|---|
| V1 | 26 exemplos sem problemas: o painel mostra "Nenhum problema encontrado.". |
| V2 | Cada categoria encontra o seu caso. |
| V3 | Falta de alimentação. |
| V4 | Posição folha.coluna+linha. |
| V5 | Menu e contagens. |
| V6 | Ir até um componente noutra folha. |
| V6b | Ir até um condutor. |
| V7 | Nada é alterado e o histórico não muda. |
| V8 | "Atualizar" depois de uma correção. |
| V9 | Ações QET filtradas. |
| V10 | Painel com a simulação rodando. |
| V11 | Textos escapados. |
| V12 | Sem erros de página. |
