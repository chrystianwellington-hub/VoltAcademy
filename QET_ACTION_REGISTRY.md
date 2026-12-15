# QET_ACTION_REGISTRY — registro único de ações (V9.8)

Fonte da verdade: constante `ACTIONS` em `simulador/comandos-eletricos.html` (exposta em `window.__va.ACTIONS`).
Esta tabela foi gerada a partir do registro carregado no navegador (build atual), não escrita à mão.

Campos: `actionId` (id interno) · `originalQETAction` (nome registrado no `ShortcutManager` do QElectroTech, lido em
`qelectrotech-source-mirror@2b9018d`, `sources/qetdiagrameditor.cpp`, só como referência de comportamento; nenhum código copiado) ·
`shortcut` · `context` · `handler` · `status`.

Quem usa o registro: menu de contexto da folha, do componente, do condutor e da árvore do projeto (`wsCtxItems` → `runAction`);
menu global (`wsRunCmd` cai em `runAction` para ids do registro); teclado (`ACTION_KEYS`: F2, Shift+F2).
Os atalhos que já existiam (Ctrl+Z/Y/C/V/X/D/A, R, M, Del, Ctrl+J) continuam nos manipuladores da V9.3/V9.4 e chamam as
mesmas funções que o registro; a coluna `shortcut` os documenta. **Não foram migrados para `ACTION_KEYS` nesta versão (PARTIAL).**

Estados: cada ação tem `en(hit)`. Desabilitada, o item aparece em cinza (`disabled`) e não executa: por exemplo, durante a simulação,
Colar sem área de transferência, Adicionar coluna/linha no limite (60/52), Mover folha nos extremos ou Refazer trajetória com rota já automática.

Atalhos reservados do navegador evitados: Ctrl+N, Ctrl+T, Ctrl+W, Ctrl+Tab, Ctrl+L, F5, F11, F12, Ctrl+Shift+I/J.

| actionId | originalQETAction | Rótulo | shortcut | context | handler | status |
|---|---|---|---|---|---|---|
| `sheet.paste` | `diagrameditor.paste` | Colar | Ctrl+V | Folha (área vazia) | `run` + `en` | IMPLEMENTED |
| `sheet.selall` | `diagrameditor.select_all` | Selecionar tudo | Ctrl+A | Folha (área vazia) | `run` + `en` | IMPLEMENTED |
| `sheet.fit` | `diagrameditor.zoom_fit` | Enquadrar folha | — | Folha (área vazia) | `run`  | IMPLEMENTED |
| `sheet.new` | `diagrameditor.project_add_diagram` | Nova folha… | — | Folha (área vazia), Árvore do projeto | `run` + `en` | IMPLEMENTED |
| `sheet.props` | `diagrameditor.edit_diagram_properties` | Propriedades da folha… | — | Folha (área vazia), Árvore do projeto | `run` + `en` | IMPLEMENTED |
| `sheet.addcol` | `diagrameditor.add_column` | Adicionar coluna (amplia a folha) | — | Folha (área vazia) | `run` + `en` | IMPLEMENTED |
| `sheet.delcol` | `diagrameditor.remove_column` | Remover última coluna | — | Folha (área vazia) | `run` + `en` | IMPLEMENTED |
| `sheet.addrow` | `diagrameditor.add_row` | Adicionar linha (amplia a folha) | — | Folha (área vazia) | `run` + `en` | IMPLEMENTED |
| `sheet.delrow` | `diagrameditor.remove_row` | Remover última linha | — | Folha (área vazia) | `run` + `en` | IMPLEMENTED |
| `sheet.grid` | `diagrameditor.draw_grid` | Ocultar grade de desenho | — | Folha (área vazia) | `run` + `en` | IMPLEMENTED |
| `ui.insp` | — (sem equivalente direto) | Mostrar inspetor | Ctrl+J | Folha (área vazia) | `run`  | IMPLEMENTED |
| `comp.props` | `diagrameditor.edit_selection` | Propriedades | duplo clique | Componente | `run`  | IMPLEMENTED |
| `comp.tag` | `diagrameditor.edit_selection` | Editar TAG e textos | — | Componente | `run` + `en` | IMPLEMENTED |
| `comp.ladder` | — (sem equivalente direto) | Abrir programação Ladder | — | Componente | `run`  | IMPLEMENTED |
| `comp.xref` | `diagrameditor.jump_to_element` | Ir para referência cruzada | — | Componente | `run` + `en` | IMPLEMENTED |
| `comp.retag` | — (sem equivalente no QET) | Trocar TAG genérica pelo prefixo da função (V9.9) | — | Componente (símbolo importado com TAG `E<n>`) | `run` + `show` + `en` | IMPLEMENTED (V9.9) |
| `comp.rotate` | `diagrameditor.rotate_selection` | Girar 90° | R | Componente | `run` + `en` | IMPLEMENTED |
| `comp.mirror` | `diagrameditor.mirror_horizontal` | Espelhar | M | Componente | `run` + `en` | IMPLEMENTED |
| `comp.copy` | `diagrameditor.copy` | Copiar | Ctrl+C | Componente | `run`  | IMPLEMENTED |
| `comp.cut` | `diagrameditor.cut` | Recortar | Ctrl+X | Componente | `run` + `en` | IMPLEMENTED |
| `comp.dup` | `diagrameditor.duplicate` | Duplicar | Ctrl+D | Componente | `run` + `en` | IMPLEMENTED |
| `comp.del` | `diagrameditor.delete_selection` | Excluir | Del | Componente | `run` + `en` | IMPLEMENTED |
| `wire.props` | `diagrameditor.edit_selection` | Propriedades do condutor | — | Condutor | `run`  | IMPLEMENTED |
| `wire.no` | `diagrameditor.edit_selection` | Editar número, bitola e estilo… | duplo clique | Condutor | `run` + `en` | IMPLEMENTED |
| `wire.route` | `diagrameditor.conductor_reset` | Refazer trajetória automática | — | Condutor | `run` + `en` | IMPLEMENTED |
| `wire.label` | `diagrameditor.reset_symbol_texts` | Restaurar posição do número | — | Condutor | `run` + `en` | IMPLEMENTED |
| `wire.del` | `diagrameditor.delete_selection` | Excluir condutor | Del | Condutor | `run` + `en` | IMPLEMENTED |
| `tree.dup` | — (sem equivalente direto) | Duplicar folha | — | Árvore do projeto | `run` + `en` | IMPLEMENTED |
| `tree.rename` | — (sem equivalente direto) | Renomear… | — | Árvore do projeto | `run` + `en` | IMPLEMENTED |
| `tree.up` | — (sem equivalente direto) | Mover para cima | — | Árvore do projeto | `run` + `en` | IMPLEMENTED |
| `tree.down` | — (sem equivalente direto) | Mover para baixo | — | Árvore do projeto | `run` + `en` | IMPLEMENTED |
| `tree.del` | `diagrameditor.remove_diagram_from_project` | Excluir folha… | — | Árvore do projeto | `run` + `en` | IMPLEMENTED |

## Observações de comportamento

- `sheet.addcol` / `sheet.delcol` / `sheet.addrow` / `sheet.delrow` (**IMPLEMENTED**, Etapa 1 — motor de folhas expansíveis, branch
  `feature/sheet-expansion-engine`): como no QET, a célula tem tamanho fixo e a folha cresce para a direita ou para baixo.
  - O formato escolhido (A5–A0 ou personalizado) é a base e o tamanho mínimo.
  - A geometria vem só de `sheetModel` (campos opcionais `xc`/`xr`).
  - Limites: 2–60 colunas, 2–52 linhas, até 5000 mm por lado.
  - Remover só retira a última faixa acrescentada se estiver vazia; caso contrário, informa o motivo.
  - Coordenadas, bornes e referências cruzadas não mudam. Desfazer/refazer funcionam.
  - As ações de remover ficam habilitadas fora da simulação para poderem explicar o bloqueio.
  - Teste: `tests/etapa1-ampliacao-folha.test.mjs`. Detalhes: `docs/ETAPA1_AMPLIACAO_FOLHA.md`.
- `sheet.grid`: oculta/mostra a grade de desenho **desta folha** (campo `noGrid`); o quadro de referência é independente (`noRul`).
- `comp.xref`: salta para o próximo componente com a mesma TAG que tem ligação lógica (bobina ↔ contatos, renvois, temporizador).
- `wire.label`: equivalente ao "Reset symbol texts" para o número do condutor (remove `noOfs`).
- Duplo clique em área vazia → `sheet.props`; duplo clique em componente → propriedades (V9.3); em condutor → editor do condutor.

## Ações do QET ainda fora do registro

O QET registra 131 ações no editor de esquemas. As que têm equivalente no VoltAcademy fora deste registro (menu global, barra
de ferramentas, Ladder) estão classificadas em `V9_FEATURE_PARITY.md`. Ainda sem equivalente: camadas, scripts/macros,
copiar/aplicar formato de texto, mira (crosshair), cabeçalhos fixos, selecionar símbolos iguais, substituir símbolos, filtro de seleção.
