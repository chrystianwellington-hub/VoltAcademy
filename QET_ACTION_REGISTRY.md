# QET_ACTION_REGISTRY — ações do QElectroTech × registro do VoltAcademy

> Arquivo **gerado** por `node scripts/paridade-matriz.mjs` (matriz `docs/paridade/matriz.json` + inventários da T6-A).
> Não editar à mão. A versão V9.8 deste arquivo (escrita a partir de `2b9018d`, 31 ações) está no histórico do Git (última alteração no commit `ca07d54`).

Data: **2026-12-16** · VoltAcademy `f389ec8` (build 0.8.0) · QElectroTech `b4ee2fb`.

Fonte da verdade do VoltAcademy: constante `ACTIONS` em `simulador/comandos-eletricos.html` (exposta em `window.__va.ACTIONS`, lida no navegador pela T6-A).
Fonte do QElectroTech: registros `ShortcutManager::registerAction` lidos como texto (sala limpa, nenhum código copiado).

## 1. Registro do VoltAcademy (68 ações)

49 ações citam um id QET. Teclas do registro (`ACTION_KEYS`): F2 → `comp.tag`, Shift+F2 → `sheet.props`, a → `sheet.insertlast`, A → `sheet.insertlast`, Insert → `sheet.picker`, Enter → `sheet.repeat`.

| actionId | id QET de referência | Rótulo | Atalho | Contextos | Item da matriz | Estado |
|---|---|---|---|---|---|---|
| `sheet.insertlast` | `diagrameditor.insert_last_element` | — | A | sheet | A06.06 | IMPLEMENTADO E TESTADO |
| `sheet.picker` | `diagrameditor.show_element_picker` | Inserir símbolo aqui… | Insert | sheet | A06.06 | IMPLEMENTADO E TESTADO |
| `sheet.repeat` | `diagrameditor.repeat_last_command` | — | Enter | sheet | A03.04 | IMPLEMENTADO E TESTADO |
| `sheet.paste` | `diagrameditor.paste` | Colar | Ctrl+V | sheet | A18.02 | IMPLEMENTADO E TESTADO |
| `sheet.adv` | `diagrameditor.edit_diagram_properties` | Editor avançado da folha… | — | sheet | A05.03 | IMPLEMENTADO E TESTADO |
| `sheet.selfilter` | — | — | — | sheet | A08.04 | IMPLEMENTADO E TESTADO |
| `sheet.selall` | `diagrameditor.select_all` | Selecionar tudo | Ctrl+A | sheet | A18.04 | PARCIAL |
| `sheet.fit` | `diagrameditor.zoom_fit` | Enquadrar folha | — | sheet | A11.06 | PARCIAL |
| `sheet.fitdiagram` | — | Ajustar folha ao diagrama… | — | sheet | A11.01 | IMPLEMENTADO E TESTADO |
| `sheet.new` | `diagrameditor.project_add_diagram` | Nova folha… | — | sheet, tree | A05.01 | IMPLEMENTADO E TESTADO |
| `sheet.props` | `diagrameditor.edit_diagram_properties` | Propriedades da folha… | — | sheet, tree | A05.03 | IMPLEMENTADO E TESTADO |
| `sheet.addcol` | `diagrameditor.add_column` | Adicionar coluna (amplia a folha) | — | sheet | A11.01 | IMPLEMENTADO E TESTADO |
| `sheet.delcol` | `diagrameditor.remove_column` | Remover última coluna | — | sheet | A11.01 | IMPLEMENTADO E TESTADO |
| `sheet.addrow` | `diagrameditor.add_row` | Adicionar linha (amplia a folha) | — | sheet | A11.01 | IMPLEMENTADO E TESTADO |
| `sheet.delrow` | `diagrameditor.remove_row` | Remover última linha | — | sheet | A11.01 | IMPLEMENTADO E TESTADO |
| `sheet.model` | — | Modelo da folha… | — | sheet | A12.01 | IMPLEMENTADO E TESTADO |
| `sheet.tbedit` | — | Editor de cartucho… | — | sheet | A12.03 | IMPLEMENTADO E TESTADO |
| `sheet.area` | — | Área de trabalho… | — | sheet | A11.02 | IMPLEMENTADO E TESTADO |
| `view.cellrul` | `diagrameditor.cell_rulers` | — | — | sheet | A11.05 | IMPLEMENTADO E TESTADO |
| `sheet.gfine` | `diagrameditor.grid_step_fine` | Grade fina (5) | Ctrl+Alt+1 | sheet | A11.03 | IMPLEMENTADO E TESTADO |
| `sheet.gmed` | `diagrameditor.grid_step_medium` | Grade média (10) | Ctrl+Alt+2 | sheet | A11.03 | IMPLEMENTADO E TESTADO |
| `sheet.gcoarse` | `diagrameditor.grid_step_coarse` | Grade grossa (20) | Ctrl+Alt+3 | sheet | A11.03 | IMPLEMENTADO E TESTADO |
| `sheet.snap` | `diagrameditor.grid_snap` | — | — | sheet | A11.04 | IMPLEMENTADO E TESTADO |
| `view.dyntext` | — | — | — | sheet | A10.02 | IMPLEMENTADO E TESTADO |
| `view.celllines` | `diagrameditor.cell_lines` | — | — | sheet | A11.05 | IMPLEMENTADO E TESTADO |
| `sheet.grid` | `diagrameditor.draw_grid` | — | — | sheet | A11.03 | IMPLEMENTADO E TESTADO |
| `ui.insp` | — | — | Ctrl+J | sheet | A04.01 | IMPLEMENTADO E TESTADO |
| `comp.props` | `diagrameditor.edit_selection` | Propriedades | duplo clique | comp | A18.07 | IMPLEMENTADO E TESTADO |
| `comp.tag` | `diagrameditor.edit_selection` | Editar TAG e textos | — | comp | A10.01 | IMPLEMENTADO E TESTADO |
| `comp.adv` | `diagrameditor.edit_selection` | Editor avançado… | — | comp | A07.10 | PARCIAL |
| `comp.ladder` | — | Abrir programação Ladder | — | comp | A18.18 | IMPLEMENTADO E TESTADO |
| `comp.xref` | `diagrameditor.jump_to_element` | Ir para referência cruzada | — | comp | A09.01 | IMPLEMENTADO E TESTADO |
| `comp.retag` | — | Trocar TAG genérica pelo prefixo da função | — | comp | A10.01 | IMPLEMENTADO E TESTADO |
| `comp.rotate` | `diagrameditor.rotate_selection` | Girar 90° | R | comp | A18.05 | PARCIAL |
| `proj.check` | `diagrameditor.check_project` | Verificar projeto… | — | sheet, tree | A05.08 | IMPLEMENTADO E TESTADO |
| `proj.checkopen` | `diagrameditor.check_open_wire_ends` | Verificar pontas de condutor abertas… | — | tree | A05.08 | IMPLEMENTADO E TESTADO |
| `proj.checkdup` | `diagrameditor.find_duplicate_labels` | Procurar TAGs duplicadas… | — | tree | A05.08 | IMPLEMENTADO E TESTADO |
| `proj.checkpot` | `diagrameditor.check_potential_types` | Verificar cores de potencial… | — | tree | A05.08 | IMPLEMENTADO E TESTADO |
| `proj.nomtable` | `diagrameditor.add_nomenclature` | Inserir tabela de nomenclatura | — | sheet, tree | A15.03 | IMPLEMENTADO E TESTADO |
| `proj.sumtable` | `diagrameditor.add_summary` | Inserir sumário das folhas | — | sheet, tree | A15.03 | IMPLEMENTADO E TESTADO |
| `proj.bomedit` | `diagrameditor.manage_material_list` | Lista de materiais: dados manuais… | — | tree | A15.02 | IMPLEMENTADO E TESTADO |
| `edit.repout` | `diagrameditor.place_report_outgoing` | Colocar renvoi de saída | — | sheet | A09.03 | IMPLEMENTADO E TESTADO |
| `edit.repin` | `diagrameditor.place_report_incoming` | Colocar renvoi de entrada | — | sheet | A09.03 | IMPLEMENTADO E TESTADO |
| `proj.dxf` | — | Exportar folha em DXF | — | sheet, tree | A17.02 | IMPLEMENTADO E TESTADO |
| `proj.symupdate` | `diagrameditor.update_elements_from_collections` | Atualizar símbolos a partir da coleção… | — | sheet | A06.07 | IMPLEMENTADO E TESTADO |
| `sheet.termnum` | `diagrameditor.terminal_numbering` | Numerar bornes… | — | sheet | A13.05 | IMPLEMENTADO E TESTADO |
| `comp.snapgrid` | `diagrameditor.snap_selection_to_grid` | Alinhar seleção à grade | — | comp | A11.04 | IMPLEMENTADO E TESTADO |
| `comp.mirror` | `diagrameditor.mirror_horizontal` | Espelhar | M | comp | A18.05 | PARCIAL |
| `comp.copy` | `diagrameditor.copy` | Copiar | Ctrl+C | comp | A18.02 | IMPLEMENTADO E TESTADO |
| `comp.cut` | `diagrameditor.cut` | Recortar | Ctrl+X | comp | A18.02 | IMPLEMENTADO E TESTADO |
| `comp.dup` | `diagrameditor.duplicate` | Duplicar | Ctrl+D | comp | A18.02 | IMPLEMENTADO E TESTADO |
| `comp.del` | `diagrameditor.delete_selection` | Excluir | Del | comp | A18.02 | IMPLEMENTADO E TESTADO |
| `wire.props` | `diagrameditor.edit_selection` | Propriedades do condutor | — | wire | A08.02 | IMPLEMENTADO E TESTADO |
| `wire.no` | `diagrameditor.edit_selection` | Editar número, bitola e estilo… | duplo clique | wire | A08.02 | IMPLEMENTADO E TESTADO |
| `wire.adv` | `diagrameditor.edit_selection` | Editor avançado do condutor… | — | wire | A08.02 | IMPLEMENTADO E TESTADO |
| `wire.route` | `diagrameditor.conductor_reset` | Refazer trajetória automática | — | wire | A08.01 | IMPLEMENTADO E TESTADO |
| `wire.label` | `diagrameditor.reset_symbol_texts` | Restaurar posição do número | — | wire | A10.01 | IMPLEMENTADO E TESTADO |
| `wire.del` | `diagrameditor.delete_selection` | Excluir condutor | Del | wire | A08.01 | IMPLEMENTADO E TESTADO |
| `tree.dup` | — | Duplicar folha | — | tree | A05.01 | IMPLEMENTADO E TESTADO |
| `tree.rename` | — | Renomear… | — | tree | A05.01 | IMPLEMENTADO E TESTADO |
| `tree.up` | — | Mover para cima | — | tree | A05.02 | PARCIAL |
| `tree.down` | — | Mover para baixo | — | tree | A05.02 | PARCIAL |
| `tree.del` | `diagrameditor.remove_diagram_from_project` | Excluir folha… | — | tree | A05.01 | IMPLEMENTADO E TESTADO |
| `usym.move` | — | Mover para pasta… | — | usym | A06.04 | IMPLEMENTADO E TESTADO |
| `usym.root` | — | Tirar da pasta (voltar à raiz) | — | usym | A06.04 | IMPLEMENTADO E TESTADO |
| `usym.newfolder` | — | Nova pasta… | — | usym, ufolder | A06.04 | IMPLEMENTADO E TESTADO |
| `ufolder.rename` | — | Renomear pasta… | — | ufolder | A06.04 | IMPLEMENTADO E TESTADO |
| `ufolder.del` | — | Excluir pasta… (os símbolos voltam para a raiz) | — | ufolder | A06.04 | IMPLEMENTADO E TESTADO |

## 2. Ações do QElectroTech (237 ids distintos, 239 registros)

Cada id aponta para o item da matriz que o cobre. Ids dinâmicos (colunas/linhas, passo da grade, símbolos de ligação) estão incluídos.

### autonum (1)

| id QET | Rótulo (fonte) | Atalho padrão | Área | Item | Estado | Ações VoltAcademy |
|---|---|---|---|---|---|---|
| `autonum.configure` | (sem rótulo na fonte) | `Ctrl+Shift+P` | 13 | A13.01 | IMPLEMENTADO E TESTADO | — |

### diagrameditor (158)

| id QET | Rótulo (fonte) | Atalho padrão | Área | Item | Estado | Ações VoltAcademy |
|---|---|---|---|---|---|---|
| `diagrameditor.add_arc` | Add an arc | — | 14 | A14.02 | AUSENTE | — |
| `diagrameditor.add_bridge` | Draw a bridge | — | 8 | A08.06 | AUSENTE | — |
| `diagrameditor.add_cable` | Draw a cable | — | 8 | A08.05 | PARCIAL | — |
| `diagrameditor.add_column` | Add a column | — | 11 | A11.01 | IMPLEMENTADO E TESTADO | `sheet.addcol` |
| `diagrameditor.add_dimension_chain` | Add chain dimension | — | 11 | A11.08 | AUSENTE | — |
| `diagrameditor.add_dimension_linear` | Add linear dimension | — | 11 | A11.08 | AUSENTE | — |
| `diagrameditor.add_ellipse` | Add an ellipse | — | 14 | A14.01 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.add_fillet` | Add a fillet | — | 14 | A14.02 | AUSENTE | — |
| `diagrameditor.add_generic_device` | Add a generic device… | — | 7 | A06.09 | AUSENTE | — |
| `diagrameditor.add_image` | Add a picture | — | 14 | A14.03 | PARCIAL | — |
| `diagrameditor.add_line` | Add line | — | 14 | A14.01 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.add_nomenclature` | Add a nomenclature | — | 15 | A15.03 | IMPLEMENTADO E TESTADO | `proj.nomtable` |
| `diagrameditor.add_path` | Add a curve | — | 14 | A14.02 | AUSENTE | — |
| `diagrameditor.add_pdf` | Add a PDF | — | 14 | A14.03 | PARCIAL | — |
| `diagrameditor.add_polyline` | Add a polygon | — | 14 | A14.02 | AUSENTE | — |
| `diagrameditor.add_rectangle` | Add a rectangle | — | 14 | A14.01 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.add_row` | Add row | — | 11 | A11.01 | IMPLEMENTADO E TESTADO | `sheet.addrow` |
| `diagrameditor.add_structure_box` | Add a structure box | — | 14 | A14.04 | AUSENTE | — |
| `diagrameditor.add_summary` | Add a summary | — | 15 | A15.03 | IMPLEMENTADO E TESTADO | `proj.sumtable` |
| `diagrameditor.add_terminal_strip` | Add a terminal plan | — | 15 | A15.04 | PARCIAL | — |
| `diagrameditor.add_text` | Add a textfield | — | 14 | A14.01 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.apply_text_format` | Apply text format | `Ctrl+Alt+V` | 10 | A10.04 | AUSENTE | — |
| `diagrameditor.auto_break_conductor` | Automatic disconnection of conductor(s) | — | 8 | A08.03 | PARCIAL | — |
| `diagrameditor.auto_conductor` | Automatic creation conductor (s) | — | 8 | A08.03 | PARCIAL | — |
| `diagrameditor.bridges_join_potential` | Bridges join the circuit | — | 8 | A08.06 | AUSENTE | — |
| `diagrameditor.cascade_windows` | Cascade | — | 4 | A04.04 | NÃO APLICÁVEL | — |
| `diagrameditor.cell_lines` | Show cell boundaries | — | 14 | A11.05 | IMPLEMENTADO E TESTADO | `view.celllines` |
| `diagrameditor.cell_rulers` | Keep headers visible | — | 11 | A11.05 | IMPLEMENTADO E TESTADO | `view.cellrul` |
| `diagrameditor.center_on_cursor` | Centre on the cursor | — | 11 | A11.06 | PARCIAL | — |
| `diagrameditor.check_device_types` | Check device types... | — | 7 | A05.08 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.check_open_wire_ends` | Check open wire ends... | — | 16 | A05.08 | IMPLEMENTADO E TESTADO | `proj.checkopen` |
| `diagrameditor.check_potential_types` | Check potential types... | — | 8 | A05.08 | IMPLEMENTADO E TESTADO | `proj.checkpot` |
| `diagrameditor.check_project` | Check project | — | 5 | A05.08 | IMPLEMENTADO E TESTADO | `proj.check` |
| `diagrameditor.clean_project` | Clean project | — | 5 | A05.09 | PARCIAL | — |
| `diagrameditor.close_file` | Close | `padrão:Close` | 5 | A05.05 | PARCIAL | — |
| `diagrameditor.command_search` | Search for a command… | `Ctrl+Shift+M` | 18 | A03.03 | AUSENTE | — |
| `diagrameditor.conductor_reset` | Reset conductors | `Ctrl+K` | 8 | A08.01 | IMPLEMENTADO E TESTADO | `wire.route` |
| `diagrameditor.configure_duplicate` | Configure duplication... | `Ctrl+Shift+D` | 18 | A18.03 | AUSENTE | — |
| `diagrameditor.connect_aligned` | Connect aligned terminals on this folio | — | 8 | A08.03 | PARCIAL | — |
| `diagrameditor.contact_display` | Relay contact display... | — | 9 | A09.02 | PARCIAL | — |
| `diagrameditor.copy` | Copy | `padrão:Copy` | 18 | A18.02 | IMPLEMENTADO E TESTADO | `comp.copy` |
| `diagrameditor.copy_text_format` | Copy text format | `Ctrl+Alt+C` | 10 | A10.04 | AUSENTE | — |
| `diagrameditor.crosshair` | Folio-wide crosshair | — | 9 | A09.06 | AUSENTE | — |
| `diagrameditor.csv_export` | Export to CSV | — | 16 | A15.01 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.cut` | Cut | `padrão:Cut` | 18 | A18.02 | IMPLEMENTADO E TESTADO | `comp.cut` |
| `diagrameditor.dark_mode` | (sem rótulo na fonte) | — | 18 | A18.11 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.delete_selection` | Delete | `Delete` | 18 | A18.02 | IMPLEMENTADO E TESTADO | `comp.del` `wire.del` |
| `diagrameditor.device_types` | Device types... | — | 7 | A06.09 | AUSENTE | — |
| `diagrameditor.draw_grid` | Display the grid | — | 11 | A11.03 | IMPLEMENTADO E TESTADO | `sheet.grid` |
| `diagrameditor.draw_guides` | View the guides | — | 11 | A11.07 | PARCIAL | — |
| `diagrameditor.duplicate` | Duplicate | `Ctrl+D` | 18 | A18.02 | IMPLEMENTADO E TESTADO | `comp.dup` |
| `diagrameditor.edit_diagram_properties` | Sheet properties | `Ctrl+L` | 5 | A05.03 | IMPLEMENTADO E TESTADO | `sheet.adv` `sheet.props` |
| `diagrameditor.edit_selection` | Edit the selected item | `Ctrl+E` | 18 | A18.07 | IMPLEMENTADO E TESTADO | `comp.props` `comp.tag` `comp.adv` `wire.props` `wire.no` `wire.adv` |
| `diagrameditor.export_conductor_names` | Export the list of names of wires | — | 16 | A15.01 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.export_delivery` | Export for delivery... | — | 16 | A16.04 | NÃO APLICÁVEL | — |
| `diagrameditor.export_label_lists` | Export labels for printing... | — | 16 | A15.05 | AUSENTE | — |
| `diagrameditor.export_project_db` | Export the internal project database | — | 16 | A16.05 | NÃO APLICÁVEL | — |
| `diagrameditor.export_to_images` | Export | `Ctrl+Shift+X` | 17 | A17.02 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.export_to_pdf` | Export in pdf | — | 17 | A17.01 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.export_wiring_list` | Export the wiring diagram | — | 16 | A15.01 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.find` | Search / Replace | `padrão:Find` | 18 | A18.08 | PARCIAL | — |
| `diagrameditor.find_duplicate_labels` | Find duplicate signals and components... | — | 10 | A05.08 | IMPLEMENTADO E TESTADO | `proj.checkdup` |
| `diagrameditor.find_element` | Find in the panel | — | 7 | A06.03 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.fold_left_docks` | (sem rótulo na fonte) | `Ctrl+Shift+F5` | 4 | A04.01 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.fold_right_docks` | (sem rótulo na fonte) | `Ctrl+F5` | 4 | A04.01 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.grid_snap` | Snap to the grid | `Ctrl+Shift+G` | 11 | A11.04 | IMPLEMENTADO E TESTADO | `sheet.snap` |
| `diagrameditor.grid_step_coarse` | Coarse (20) | `Ctrl+Alt+3` | 11 | A11.03 | IMPLEMENTADO E TESTADO | `sheet.gcoarse` |
| `diagrameditor.grid_step_fine` | Fine (5) | `Ctrl+Alt+1` | 11 | A11.03 | IMPLEMENTADO E TESTADO | `sheet.gfine` |
| `diagrameditor.grid_step_medium` | Medium (10) | `Ctrl+Alt+2` | 11 | A11.03 | IMPLEMENTADO E TESTADO | `sheet.gmed` |
| `diagrameditor.group_selected_texts` | Group selected texts | — | 10 | A10.03 | PARCIAL | — |
| `diagrameditor.group_selection` | Group | — | 10 | A18.06 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.insert_last_element` | Insert the last element | `A` | 7 | A06.06 | IMPLEMENTADO E TESTADO | `sheet.insertlast` |
| `diagrameditor.jump_to_element` | Navigate to an element | `Ctrl+G` | 9 | A09.01 | IMPLEMENTADO E TESTADO | `comp.xref` |
| `diagrameditor.layers` | Layers... | — | 11 | A11.09 | AUSENTE | — |
| `diagrameditor.manage_material_list` | Manage material list... | — | 15 | A15.02 | IMPLEMENTADO E TESTADO | `proj.bomedit` |
| `diagrameditor.manage_scripts` | Manage scripts… | — | 18 | A18.17 | NÃO APLICÁVEL | — |
| `diagrameditor.mirror_horizontal` | Horizontal mirror | `M` | 18 | A18.05 | PARCIAL | `comp.mirror` |
| `diagrameditor.mirror_vertical` | Vertical mirror | `F` | 18 | A18.05 | PARCIAL | — |
| `diagrameditor.mode_selection` | Select | — | 18 | A18.09 | PARCIAL | — |
| `diagrameditor.mode_visualise` | Move | — | 18 | A18.09 | PARCIAL | — |
| `diagrameditor.new_auto_connect_file` | New project with automatic connections | — | 5 | A05.05 | PARCIAL | — |
| `diagrameditor.new_file` | New | `padrão:New` | 5 | A05.05 | PARCIAL | — |
| `diagrameditor.new_from_template` | New from template... | — | 12 | A12.05 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.next_window` | Next project | `padrão:NextChild` | 4 | A04.04 | NÃO APLICÁVEL | — |
| `diagrameditor.open_file` | Open | `padrão:Open` | 16 | A16.01 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.open_scripts_folder` | Open the scripts folder | — | 18 | A18.17 | NÃO APLICÁVEL | — |
| `diagrameditor.part_types` | Parts without a device type... | — | 7 | A06.09 | AUSENTE | — |
| `diagrameditor.paste` | Paste | `padrão:Paste` | 18 | A18.02 | IMPLEMENTADO E TESTADO | `sheet.paste` |
| `diagrameditor.paste_element_info` | Paste element information | — | 7 | A07.10 | PARCIAL | — |
| `diagrameditor.paste_lock_x` | Lock X axis (paste mode) | `X` | 18 | A18.03 | AUSENTE | — |
| `diagrameditor.paste_lock_y` | Lock Y axis (paste mode) | `Y` | 18 | A18.03 | AUSENTE | — |
| `diagrameditor.paste_origin` | Paste at the original position | `Ctrl+Shift+V` | 18 | A18.03 | AUSENTE | — |
| `diagrameditor.place_corner` | Corner | — | 9 | A09.04 | PARCIAL | — |
| `diagrameditor.place_interruption` | Interruption point | — | 9 | A09.04 | PARCIAL | — |
| `diagrameditor.place_plc_channel` | Place a PLC channel... | — | 9 | A09.05 | PARCIAL | — |
| `diagrameditor.place_report_incoming` | Incoming cross-reference | — | 9 | A09.03 | IMPLEMENTADO E TESTADO | `edit.repin` |
| `diagrameditor.place_report_outgoing` | Outgoing cross-reference | — | 9 | A09.03 | IMPLEMENTADO E TESTADO | `edit.repout` |
| `diagrameditor.place_symbol_texts` | Place symbol texts | — | 10 | A10.01 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.place_tee` | T-junction | — | 9 | A09.04 | PARCIAL | — |
| `diagrameditor.place_tee_branch_left` | T-junction, double wire at the branch, from the left | — | 9 | A09.04 | PARCIAL | — |
| `diagrameditor.place_tee_branch_right` | T-junction, double wire at the branch, from the right | — | 9 | A09.04 | PARCIAL | — |
| `diagrameditor.place_tee_mirrored` | T-junction, mirrored | — | 9 | A09.04 | PARCIAL | — |
| `diagrameditor.plants_locations` | Plants and locations... | — | 5 | A05.12 | PARCIAL | — |
| `diagrameditor.previous_window` | Previous project | `padrão:PreviousChild` | 4 | A04.04 | NÃO APLICÁVEL | — |
| `diagrameditor.print` | Print | `padrão:Print` | 17 | A17.03 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.project_add_diagram` | Add a sheet | `Ctrl+T` | 5 | A05.01 | IMPLEMENTADO E TESTADO | `sheet.new` |
| `diagrameditor.project_edit_properties` | Project properties | — | 5 | A05.04 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.project_history` | History of saves... | — | 5 | A05.10 | AUSENTE | — |
| `diagrameditor.project_languages` | Project languages... | — | 5 | A05.11 | PARCIAL | — |
| `diagrameditor.quit` | Quit | `Ctrl+Q` | 18 | A18.15 | NÃO APLICÁVEL | — |
| `diagrameditor.record_macro` | Record a macro | — | 18 | A18.17 | NÃO APLICÁVEL | — |
| `diagrameditor.redo` | Redo | `padrão:Redo` | 18 | A18.01 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.reload_element_drawings` | Reload element drawings | — | 7 | A06.07 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.remove_column` | Remove a column | — | 11 | A11.01 | IMPLEMENTADO E TESTADO | `sheet.delcol` |
| `diagrameditor.remove_diagram_from_project` | Delete this sheet | — | 5 | A05.01 | IMPLEMENTADO E TESTADO | `tree.del` |
| `diagrameditor.remove_row` | Remove a row | — | 11 | A11.01 | IMPLEMENTADO E TESTADO | `sheet.delrow` |
| `diagrameditor.repeat_last_command` | Repeat the last command | — | 18 | A03.04 | IMPLEMENTADO E TESTADO | `sheet.repeat` |
| `diagrameditor.replace_symbols` | Replace the symbols... | — | 7 | A06.08 | AUSENTE | — |
| `diagrameditor.reports` | Reports... | — | 9 | A09.03 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.reset_symbol_texts` | Lay out the symbol texts as in the symbol | — | 10 | A10.01 | IMPLEMENTADO E TESTADO | `wire.label` |
| `diagrameditor.revision_changes` | Mark the changes of the open revision | — | 5 | A05.10 | AUSENTE | — |
| `diagrameditor.rotate_group_selection` | Rotate the group | `Shift+Space` | 10 | A18.05 | PARCIAL | — |
| `diagrameditor.rotate_selection` | Rotate | `Space` | 18 | A18.05 | PARCIAL | `comp.rotate` |
| `diagrameditor.rotate_texts` | Choose texts orientation | `Ctrl+Space` | 10 | A10.06 | AUSENTE | — |
| `diagrameditor.run_script` | Run a script... | — | 18 | A18.17 | NÃO APLICÁVEL | — |
| `diagrameditor.save_copy_for_older` | Save a copy for an older QElectroTech | — | 16 | A16.03 | PARCIAL | — |
| `diagrameditor.save_file` | Save | `padrão:Save` | 16 | A16.01 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.save_file_as` | Save as | `Ctrl+Shift+S` | 16 | A16.01 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.select_all` | Select All | `padrão:SelectAll` | 18 | A18.04 | PARCIAL | `sheet.selall` |
| `diagrameditor.select_all_conductors` | Select all conductors | — | 8 | A08.04 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.select_all_text_fields` | Select all text fields | — | 10 | A10.06 | AUSENTE | — |
| `diagrameditor.select_invert` | Invert selection | `Ctrl+I` | 18 | A18.04 | PARCIAL | — |
| `diagrameditor.select_nothing` | Select none | `padrão:Deselect` | 18 | A18.04 | PARCIAL | — |
| `diagrameditor.select_same_symbols` | Select the same symbols | — | 7 | A06.08 | AUSENTE | — |
| `diagrameditor.show_as_dot` | Show as a dot | — | 4 | A09.04 | PARCIAL | — |
| `diagrameditor.show_element_picker` | Insert an element… | `Insert` | 7 | A06.06 | IMPLEMENTADO E TESTADO | `sheet.picker` |
| `diagrameditor.show_shortcut_bar` | Shortcut bar | `S` | 4 | A18.10 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.snap_selection_to_grid` | Align to grid | — | 11 | A11.04 | IMPLEMENTADO E TESTADO | `comp.snapgrid` |
| `diagrameditor.tabbed_view_mode` | using tabs | — | 5 | A04.04 | NÃO APLICÁVEL | — |
| `diagrameditor.terminal_numbering` | Automatic numbering of terminals | — | 13 | A13.05 | IMPLEMENTADO E TESTADO | `sheet.termnum` |
| `diagrameditor.terminal_strip_bridges` | Show terminal strip bridges between their terminals | — | 15 | A15.04 | PARCIAL | — |
| `diagrameditor.terminal_strip_dialog` | Terminal block manager (DEV) | — | 15 | A15.04 | PARCIAL | — |
| `diagrameditor.terminal_strip_labels` | Show terminal strip labels at their first terminal | — | 15 | A15.04 | PARCIAL | — |
| `diagrameditor.terminal_strip_plugin` | Launch the terminal block creation plugin | — | 15 | A15.04 | PARCIAL | — |
| `diagrameditor.text_clearance` | Keep texts clear of wires... | — | 10 | A10.05 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.text_destination` | Reference destination... | — | 10 | A10.07 | AUSENTE | — |
| `diagrameditor.tile_windows` | Tile | — | 4 | A04.04 | NÃO APLICÁVEL | — |
| `diagrameditor.undo` | Undo | `padrão:Undo` | 18 | A18.01 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.ungroup_selection` | Ungroup | — | 10 | A18.06 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.update_elements_from_collections` | Update elements from the collections | — | 7 | A06.07 | IMPLEMENTADO E TESTADO | `proj.symupdate` |
| `diagrameditor.windowed_view_mode` | using windows | — | 4 | A04.04 | NÃO APLICÁVEL | — |
| `diagrameditor.wire_number_pattern` | Wire numbers by pattern... | — | 8 | A13.02 | IMPLEMENTADO E TESTADO | — |
| `diagrameditor.wiring_list_view` | Wiring list (database) | — | 15 | A15.05 | AUSENTE | — |
| `diagrameditor.zoom_content` | Zoom content | `Ctrl+8` | 11 | A11.06 | PARCIAL | — |
| `diagrameditor.zoom_fit` | Fit in view | `Ctrl+9` | 11 | A11.06 | PARCIAL | `sheet.fit` |
| `diagrameditor.zoom_in` | Zoom In | `padrão:ZoomIn` | 11 | A11.06 | PARCIAL | — |
| `diagrameditor.zoom_out` | Zoom Out | `padrão:ZoomOut` | 11 | A11.06 | PARCIAL | — |
| `diagrameditor.zoom_reset` | Reset zoom | `Ctrl+0` | 11 | A11.06 | PARCIAL | — |

### elementeditor (32)

| id QET | Rótulo (fonte) | Atalho padrão | Área | Item | Estado | Ações VoltAcademy |
|---|---|---|---|---|---|---|
| `elementeditor.configure_background_frame` | Background frame size... | — | 7 | A07.08 | AUSENTE | — |
| `elementeditor.copy` | Copy | `padrão:Copy` | 7 | A07.03 | PARCIAL | — |
| `elementeditor.cut` | Cut | `padrão:Cut` | 7 | A07.03 | PARCIAL | — |
| `elementeditor.delete` | Delete | `Backspace`, `Delete` | 7 | A07.03 | PARCIAL | — |
| `elementeditor.deselect_all` | Select none | `Ctrl+Shift+A` | 7 | A07.03 | PARCIAL | — |
| `elementeditor.edit_author` | Edit author information | `Ctrl+Y` | 7 | A07.05 | PARCIAL | — |
| `elementeditor.edit_names` | Edit name and information of the element | `Ctrl+E` | 7 | A07.05 | PARCIAL | — |
| `elementeditor.flip` | Flip | `F` | 7 | A07.02 | PARCIAL | — |
| `elementeditor.mirror` | Mirror | `M` | 7 | A07.02 | PARCIAL | — |
| `elementeditor.new` | New | `padrão:New` | 7 | A07.01 | IMPLEMENTADO E TESTADO | — |
| `elementeditor.open` | Open | `padrão:Open` | 7 | A07.06 | IMPLEMENTADO E TESTADO | — |
| `elementeditor.open_from_file` | Open from file | `Ctrl+Shift+O` | 7 | A07.06 | IMPLEMENTADO E TESTADO | — |
| `elementeditor.paste` | Paste | `padrão:Paste` | 7 | A07.03 | PARCIAL | — |
| `elementeditor.paste_in_area` | Paste in the area | `Ctrl+Shift+V` | 7 | A07.03 | PARCIAL | — |
| `elementeditor.quit` | Close this editor | `Ctrl+W`, `Ctrl+Q` | 7 | A07.06 | IMPLEMENTADO E TESTADO | — |
| `elementeditor.redo` | (sem rótulo na fonte) | `padrão:Redo` | 7 | A07.04 | PARCIAL | — |
| `elementeditor.revert_selection` | Invert selection | `Ctrl+I` | 7 | A07.03 | PARCIAL | — |
| `elementeditor.rotate` | Rotation | `Space` | 7 | A07.02 | PARCIAL | — |
| `elementeditor.rotate_fine` | Fine-Rotation | `Ctrl+Space` | 7 | A07.02 | PARCIAL | — |
| `elementeditor.save` | Save | `padrão:Save` | 7 | A07.01 | IMPLEMENTADO E TESTADO | — |
| `elementeditor.save_as_file` | Save to a file | `Ctrl+Shift+S` | 7 | A07.06 | IMPLEMENTADO E TESTADO | — |
| `elementeditor.scale_element` | Scale the element... | — | 7 | A07.02 | PARCIAL | — |
| `elementeditor.select_all` | Select All | `padrão:SelectAll` | 7 | A07.03 | PARCIAL | — |
| `elementeditor.selection_frame` | Selection frame... | — | 7 | A07.08 | AUSENTE | — |
| `elementeditor.set_origin` | Set the insertion point | — | 7 | A07.08 | AUSENTE | — |
| `elementeditor.tape_measure` | Tape measure | — | 7 | A07.08 | AUSENTE | — |
| `elementeditor.toggle_background_frame` | Show the background frame | — | 7 | A07.08 | AUSENTE | — |
| `elementeditor.undo` | (sem rótulo na fonte) | `padrão:Undo` | 7 | A07.04 | PARCIAL | — |
| `elementeditor.zoom_fit_best` | Zoom content | `Ctrl+9` | 7 | A07.07 | AUSENTE | — |
| `elementeditor.zoom_in` | Zoom In | `padrão:ZoomIn` | 7 | A07.07 | AUSENTE | — |
| `elementeditor.zoom_original` | Reset zoom | `Ctrl+0` | 7 | A07.07 | AUSENTE | — |
| `elementeditor.zoom_out` | Zoom Out | `padrão:ZoomOut` | 7 | A07.07 | AUSENTE | — |

### mainwindow (15)

| id QET | Rótulo (fonte) | Atalho padrão | Área | Item | Estado | Ações VoltAcademy |
|---|---|---|---|---|---|---|
| `mainwindow.about_qet` | About QElectroTech | — | 18 | A18.14 | PARCIAL | — |
| `mainwindow.about_qt` | About Qt | — | 18 | A18.15 | NÃO APLICÁVEL | — |
| `mainwindow.configure` | Configure QElectroTech | — | 18 | A18.12 | PARCIAL | — |
| `mainwindow.connect_ai` | Connect an AI assistant... | — | 18 | A18.16 | NÃO APLICÁVEL | — |
| `mainwindow.customize` | Customize... | — | 18 | A03.02 | AUSENTE | — |
| `mainwindow.diagnostics_report` | Save a diagnostic report... | — | 18 | A18.15 | NÃO APLICÁVEL | — |
| `mainwindow.donate` | Support the project with a donation | — | 18 | A18.15 | NÃO APLICÁVEL | — |
| `mainwindow.download_mac` | Download a new version (dev) | — | 18 | A18.15 | NÃO APLICÁVEL | — |
| `mainwindow.download_windows` | Download a new version (dev) | — | 18 | A18.15 | NÃO APLICÁVEL | — |
| `mainwindow.export_configuration` | Save settings as... | — | 18 | A18.12 | PARCIAL | — |
| `mainwindow.fullscreen` | Leave FullScreen Mode | `Ctrl+Shift+F` | 18 | A18.13 | PARCIAL | — |
| `mainwindow.import_configuration` | Load settings... | — | 18 | A18.12 | PARCIAL | — |
| `mainwindow.manual_online` | Online manual | `F1` | 18 | A18.14 | PARCIAL | — |
| `mainwindow.whats_this` | (sem rótulo na fonte) | `Shift+F1` | 18 | A18.14 | PARCIAL | — |
| `mainwindow.youtube` | Youtube channel | — | 18 | A18.15 | NÃO APLICÁVEL | — |

### panel (8)

| id QET | Rótulo (fonte) | Atalho padrão | Área | Item | Estado | Ações VoltAcademy |
|---|---|---|---|---|---|---|
| `panel.delete_diagram` | Delete this sheet | `Delete` | 5 | A05.01 | IMPLEMENTADO E TESTADO | — |
| `panel.move_diagram_down` | Move down this sheet | `F4` | 5 | A05.02 | PARCIAL | — |
| `panel.move_diagram_downx10` | Move down this sheet × 10 | `F6` | 5 | A05.02 | PARCIAL | — |
| `panel.move_diagram_downx100` | Move down this sheet × 100 | `F7` | 5 | A05.02 | PARCIAL | — |
| `panel.move_diagram_top` | Move this sheet to the beginning | `F5` | 5 | A05.02 | PARCIAL | — |
| `panel.move_diagram_up` | Move this sheet up | `F3` | 5 | A05.02 | PARCIAL | — |
| `panel.move_diagram_upx10` | Move this sheet up × 10 | `F8` | 5 | A05.02 | PARCIAL | — |
| `panel.move_diagram_upx100` | Move this sheet up × 100 | `F9` | 5 | A05.02 | PARCIAL | — |

### richtext (3)

| id QET | Rótulo (fonte) | Atalho padrão | Área | Item | Estado | Ações VoltAcademy |
|---|---|---|---|---|---|---|
| `richtext.bold` | (sem rótulo na fonte) | `Ctrl+B` | 10 | A10.04 | AUSENTE | — |
| `richtext.italic` | (sem rótulo na fonte) | `Ctrl+I` | 10 | A10.04 | AUSENTE | — |
| `richtext.underline` | (sem rótulo na fonte) | `Ctrl+U` | 10 | A10.04 | AUSENTE | — |

### titleblockeditor (20)

| id QET | Rótulo (fonte) | Atalho padrão | Área | Item | Estado | Ações VoltAcademy |
|---|---|---|---|---|---|---|
| `titleblockeditor.copy` | Copy | `padrão:Copy` | 12 | A12.03 | IMPLEMENTADO E TESTADO | — |
| `titleblockeditor.cut` | Cut | `padrão:Cut` | 12 | A12.03 | IMPLEMENTADO E TESTADO | — |
| `titleblockeditor.edit_info` | Edit extra information | `Ctrl+Y` | 12 | A12.03 | IMPLEMENTADO E TESTADO | — |
| `titleblockeditor.edit_logos` | Manage logos | `Ctrl+T` | 12 | A12.03 | IMPLEMENTADO E TESTADO | — |
| `titleblockeditor.format_cells` | Format text of cells... | — | 12 | A12.03 | IMPLEMENTADO E TESTADO | — |
| `titleblockeditor.merge_cells` | Merge cells | `Ctrl+J` | 12 | A12.03 | IMPLEMENTADO E TESTADO | — |
| `titleblockeditor.new` | New | `padrão:New` | 12 | A12.03 | IMPLEMENTADO E TESTADO | — |
| `titleblockeditor.open` | Open | `padrão:Open` | 12 | A12.04 | IMPLEMENTADO E TESTADO | — |
| `titleblockeditor.open_from_file` | Open from a file | `Ctrl+Shift+O` | 12 | A12.04 | IMPLEMENTADO E TESTADO | — |
| `titleblockeditor.paste` | Paste | `padrão:Paste` | 12 | A12.03 | IMPLEMENTADO E TESTADO | — |
| `titleblockeditor.quit` | Quit | `Ctrl+Q` | 12 | A12.03 | IMPLEMENTADO E TESTADO | — |
| `titleblockeditor.redo` | (sem rótulo na fonte) | `padrão:Redo` | 12 | A12.03 | IMPLEMENTADO E TESTADO | — |
| `titleblockeditor.save` | Save | `padrão:Save` | 12 | A12.03 | IMPLEMENTADO E TESTADO | — |
| `titleblockeditor.save_as_file` | Save to a file | `Ctrl+Shift+S` | 12 | A12.04 | IMPLEMENTADO E TESTADO | — |
| `titleblockeditor.split_cell` | Split cells | `Ctrl+K` | 12 | A12.03 | IMPLEMENTADO E TESTADO | — |
| `titleblockeditor.undo` | (sem rótulo na fonte) | `padrão:Undo` | 12 | A12.03 | IMPLEMENTADO E TESTADO | — |
| `titleblockeditor.zoom_fit` | Fit in view | `Ctrl+9` | 12 | A12.03 | IMPLEMENTADO E TESTADO | — |
| `titleblockeditor.zoom_in` | Zoom In | `padrão:ZoomIn` | 12 | A12.03 | IMPLEMENTADO E TESTADO | — |
| `titleblockeditor.zoom_out` | Zoom out | `padrão:ZoomOut` | 12 | A12.03 | IMPLEMENTADO E TESTADO | — |
| `titleblockeditor.zoom_reset` | Reset zoom | `Ctrl+0` | 12 | A12.03 | IMPLEMENTADO E TESTADO | — |

