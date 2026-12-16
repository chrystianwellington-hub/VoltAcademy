# Inventário de paridade — QElectroTech × VoltAcademy (Tarefa 6 · T6-A)

Gerado por `scripts/qet-inventory.mjs` (não editar à mão). Fonte QET `b4ee2fb` (2026-12-15) · elementos `f8489ab` (2026-12-14) · VoltAcademy `af8fad3` (build 0.8.0).
Sala limpa: da fonte GPL só foram extraídos fatos de interface (id, rótulo, atalho, menu, barra, painel). Nenhum código copiado.

## 1. Contagens

| Medida | QElectroTech | VoltAcademy |
|---|---|---|
| Ações registradas (todas as janelas) | 239 registros · 237 ids distintos | 67 no registro `ACTIONS` |
| Ações do editor de diagramas (`diagrameditor.*`) | 158 | 42 ids QET com ação equivalente no registro |
| Menus e submenus | 34 | 6 grupos no menu global, 73 itens |
| Barras de ferramentas | 10 | barra de áreas, barra de ferramentas da folha, barra lateral |
| Painéis encaixáveis | 13 | 12 regiões/painéis rotulados no DOM |
| Atalhos padrão | 114 ações com atalho | 15 linhas na tabela de atalhos + 6 no registro |
| Páginas de configuração | 9 | — |

### Ações QET por arquivo

| Arquivo | Registros | Ids |
|---|---|---|
| `autoNum/ui/autonumberingdockwidget.cpp` | 1 | 1 |
| `editor/ui/qetelementeditor.cpp` | 34 | 32 |
| `elementspanelwidget.cpp` | 8 | 8 |
| `qetdiagrameditor.cpp` | 157 | 157 |
| `qetmainwindow.cpp` | 15 | 15 |
| `richtext/richtexteditor.cpp` | 3 | 3 |
| `titleblock/qettemplateeditor.cpp` | 20 | 20 |
| `ui/wirenumberpatterndialog.cpp` | 1 | 1 |

## 2. Coleção de elementos

| Commit | Data | `.elmt` | Pastas |
|---|---|---|---|
| `661f5e9` (biblioteca embutida) | 2026-11-20 | 9028 | 1221 |
| `f8489ab` (exigido) | 2026-12-14 | 9028 | 1221 |

Biblioteca embutida: 9028 importados, 0 falhas, 1205 categorias. Diferença entre os commits: 2 alterados, 0 novos, 0 removidos (2 files changed, 8 insertions(+), 2 deletions(-)).
- alterado: `10_electric/10_allpole/114_connections/thruleft.elmt`
- alterado: `10_electric/10_allpole/114_connections/thruright.elmt`

## 3. Ações QET por área da Tarefa 6

Classificação inicial pelo id da ação (heurística); cada linha é revista na matriz (T6-B).

| # | Área | Ações QET |
|---|---|---|
| 5 | Árvore de projeto e múltiplas folhas | 22 |
| 6 | Biblioteca oficial e pessoal | 0 |
| 7 | Criação/edição de símbolos e bornes | 46 |
| 8 | Condutores, roteamento, alças, estilo, cor, função, potencial e cabos | 10 |
| 9 | Referências cruzadas e renvois | 13 |
| 10 | Textos estáticos/dinâmicos, variáveis e grupos | 16 |
| 11 | Grade, linhas/colunas, régua, dimensões e molduras | 21 |
| 12 | Cartuchos e editor de modelos | 21 |
| 13 | Numeração automática e regras | 2 |
| 14 | Formas, imagens, tabelas e anotações | 12 |
| 15 | Listas, nomenclaturas, materiais e CSV | 9 |
| 16 | Importar/exportar .qet e .elmt | 11 |
| 17 | PDF, SVG, impressão e formatos de imagem | 3 |
| 18 | Configurações, preferências, desfazer/refazer e menus de contexto | 44 |

## 4. Menus do QElectroTech

| Menu / submenu | Arquivo | Ações ligadas |
|---|---|---|
| Display › Grid step | `qetdiagrameditor.cpp` | 0 |
| Display › Text grid | `qetdiagrameditor.cpp` | 0 |
| Display › Show | `qetdiagrameditor.cpp` | 0 |
| Edit › Selection › Selection filter | `qetdiagrameditor.cpp` | 0 |
| Layers | `qetdiagrameditor.cpp` | 1 |
| File | `qetdiagrameditor.cpp` | 13 |
| Edit | `qetdiagrameditor.cpp` | 18 |
| Project | `qetdiagrameditor.cpp` | 36 |
| Numbering | `qetdiagrameditor.cpp` | 2 |
| Lists | `qetdiagrameditor.cpp` | 12 |
| Display | `qetdiagrameditor.cpp` | 15 |
| Windows | `qetdiagrameditor.cpp` | 6 |
| Part import | `qetdiagrameditor.cpp` | 0 |
| Edit › Paste special | `qetdiagrameditor.cpp` | 2 |
| Edit › Selection | `qetdiagrameditor.cpp` | 6 |
| Edit › Rotate and mirror | `qetdiagrameditor.cpp` | 4 |
| Edit › Texts | `qetdiagrameditor.cpp` | 6 |
| Edit › Symbols | `qetdiagrameditor.cpp` | 4 |
| Edit › Group | `qetdiagrameditor.cpp` | 5 |
| Edit › Align | `qetdiagrameditor.cpp` | 0 |
| Edit › Rows and columns | `qetdiagrameditor.cpp` | 4 |
| Edit › Depth | `qetdiagrameditor.cpp` | 0 |
| Project › Scripts | `qetdiagrameditor.cpp` | 5 |
| Display › Display projects | `qetdiagrameditor.cpp` | 2 |
| Settings | `qetmainwindow.cpp` | 5 |
| Help | `qetmainwindow.cpp` | 10 |
| Insert HTML entity | `richtext/richtexteditor.cpp` | 1 |
| File | `titleblock/qettemplateeditor.cpp` | 7 |
| Edit | `titleblock/qettemplateeditor.cpp` | 12 |
| Display | `titleblock/qettemplateeditor.cpp` | 4 |
| File | `editor/ui/qetelementeditor.ui` | 11 |
| Edit | `editor/ui/qetelementeditor.ui` | 2 |
| Display | `editor/ui/qetelementeditor.ui` | 4 |
| Help | `editor/ui/qetelementeditor.ui` | 5 |

## 5. Painéis e configuração do QElectroTech

- painel: (sem título na fonte) · classe CheckPanelDockWidget
- painel: Assistant · qetdiagrameditor.cpp
- painel: Auto numbering selection · classe AutoNumberingDockWidget
- painel: Build cabinet layout · classe PanelCheckDock
- painel: Cell properties · titleblock/qettemplateeditor.cpp
- painel: Collections · editor/ui/qetelementeditor.cpp
- painel: Collections · qetdiagrameditor.cpp
- painel: Device Navigator · classe DeviceNavigatorDockWidget
- painel: Projects · qetdiagrameditor.cpp
- painel: Selection properties · classe PropertiesEditorDockWidget
- painel: Terminal strip explorer · classe TerminalStripTreeDockWidget
- painel: Undo · qetdiagrameditor.cpp
- painel: Undo · titleblock/qettemplateeditor.cpp
- configuração: Terminal plan (`TerminalStrip/ui/ConfigPage/terminalstripprojectconfigpage.cpp`)
- configuração: Mouse gestures (`ui/configpage/gesturesconfigpage.cpp`)
- configuração: Auto Numbering (`ui/configpage/projectconfigpages.cpp`)
- configuração: Revisions (`ui/configpage/revisionsconfigpage.cpp`)
- configuração: Shortcut bar (`ui/configpage/shortcutbarconfigpage.cpp`)
- configuração: Shortcuts (`ui/configpage/shortcutsconfigpage.cpp`)
- configuração: 3D mouse (`ui/configpage/spacemouseconfigpage.cpp`)
- configuração: Toolbar contents (`ui/configpage/toolbarcommandsconfigpage.cpp`)
- configuração: Toolbars (`ui/configpage/toolbarsconfigpage.cpp`)

## 6. Menu global do VoltAcademy

- **Projeto** (28): Novo, abrir ou salvar… (Ctrl+O) · Salvar arquivo do projeto (Ctrl+S) · Propriedades e revisões… · Regras de numeração… · Renumerar condutores… · Numerar elementos (TAGs)… · Numerar folhas… · Numerar bornes… · Modalidade do projeto… · Novo projeto a partir de modelo… · Duplicar projeto… · Atualizar símbolos a partir da coleção… · Verificar projeto… · Inserir tabela de nomenclatura · Inserir sumário das folhas · Lista de materiais: dados manuais… · Exportar folha em DXF · Importar projeto .qet… · Exportar projeto .qet · Exportar PDF… (Ctrl+P) · Exportar SVG da folha · Exportar imagem da folha (PNG, JPEG)… (Ctrl+Shift+X) · Imprimir… · Área Listas · Listas e relatórios… · Integração: verificar projeto… · Projeto de aceitação V9.5 (CLP + HMI) · Exemplos e exercícios
- **Editar** (17): Desfazer (Ctrl+Z) · Refazer (Ctrl+Y) · Recortar (Ctrl+X) · Selecionar tudo (Ctrl+A) · Espelhar (M) · Agrupar (Ctrl+G) · Desagrupar (Ctrl+Shift+G) · Renumerar TAGs · Nova folha… · Inserir texto · Inserir retângulo · Inserir elipse · Inserir linha · Colocar renvoi de saída · Colocar renvoi de entrada · Editor de símbolos… · Importar símbolo .elmt…
- **Exibir** (17): Barra lateral (Ctrl+B) · Fixar barra lateral · Inspetor de propriedades (Ctrl+J) · Painel de numeração · Navegação inferior · Manter cabeçalhos visíveis · Mostrar limites das células · Textos dinâmicos dos elementos · Grade fina (5) (Ctrl+Alt+1) · Grade média (10) (Ctrl+Alt+2) · Grade grossa (20) (Ctrl+Alt+3) · Encaixe na grade · Enquadrar folha · Modo Técnico (Alt+Shift+1) · Modo Didático (Alt+Shift+2) · Modo Simulação (Alt+Shift+3) · Tema escuro
- **Área de trabalho** (6): Elétrica (Alt+1) · CLP (Alt+2) · HMI (Alt+3) · 3D (Alt+4) · Simulação (Alt+5) · VOLT CORE (Alt+6)
- **Simulação** (2): Iniciar simulação (Espaço) · Monitoramento e diagnóstico
- **Ajuda** (3): Atalhos do teclado · Como usar · Sobre · Licenças e créditos

## 7. Registro de ações VoltAcademy × ids QET

67 ações; 49 citam um id QET; 42 ids QET distintos cobertos.
Todos os ids QET citados existem em `b4ee2fb`.

## 8. Ações do editor de diagramas QET

| id | Rótulo | Atalho | Menu | Área |
|---|---|---|---|---|
| `diagrameditor.add_arc` | Add an arc | — | — | 14 |
| `diagrameditor.add_bridge` | Draw a bridge | — | — | 8 |
| `diagrameditor.add_cable` | Draw a cable | — | — | 8 |
| `diagrameditor.add_column` | Add a column | — | Edit › Rows and columns | 11 |
| `diagrameditor.add_dimension_chain` | Add chain dimension | — | — | 11 |
| `diagrameditor.add_dimension_linear` | Add linear dimension | — | — | 11 |
| `diagrameditor.add_ellipse` | Add an ellipse | — | — | 14 |
| `diagrameditor.add_fillet` | Add a fillet | — | — | 14 |
| `diagrameditor.add_generic_device` | Add a generic device… | — | — | 7 |
| `diagrameditor.add_image` | Add a picture | — | — | 14 |
| `diagrameditor.add_line` | Add line | — | — | 14 |
| `diagrameditor.add_nomenclature` | Add a nomenclature | — | Lists | 15 |
| `diagrameditor.add_path` | Add a curve | — | — | 14 |
| `diagrameditor.add_pdf` | Add a PDF | — | — | 14 |
| `diagrameditor.add_polyline` | Add a polygon | — | — | 14 |
| `diagrameditor.add_rectangle` | Add a rectangle | — | — | 14 |
| `diagrameditor.add_row` | Add row | — | Edit › Rows and columns | 11 |
| `diagrameditor.add_structure_box` | Add a structure box | — | — | 14 |
| `diagrameditor.add_summary` | Add a summary | — | Lists | 15 |
| `diagrameditor.add_terminal_strip` | Add a terminal plan | — | — | 15 |
| `diagrameditor.add_text` | Add a textfield | — | — | 14 |
| `diagrameditor.apply_text_format` | Apply text format | Ctrl+Alt+V | Edit › Texts | 10 |
| `diagrameditor.auto_break_conductor` | Automatic disconnection of conductor(s) | — | Project | 8 |
| `diagrameditor.auto_conductor` | Automatic creation conductor (s) | — | Project | 8 |
| `diagrameditor.bridges_join_potential` | Bridges join the circuit | — | Project | 8 |
| `diagrameditor.cascade_windows` | Cascade | — | Windows | 4 |
| `diagrameditor.cell_lines` | Show cell boundaries | — | Display | 14 |
| `diagrameditor.cell_rulers` | Keep headers visible | — | Display | 11 |
| `diagrameditor.center_on_cursor` | Centre on the cursor | — | Display | 11 |
| `diagrameditor.check_device_types` | Check device types... | — | Project | 7 |
| `diagrameditor.check_open_wire_ends` | Check open wire ends... | — | Project | 16 |
| `diagrameditor.check_potential_types` | Check potential types... | — | Project | 8 |
| `diagrameditor.check_project` | Check project | — | Project | 5 |
| `diagrameditor.clean_project` | Clean project | — | Project | 5 |
| `diagrameditor.close_file` | Close | padrão:Close | File; Windows | 5 |
| `diagrameditor.command_search` | Search for a command… | Ctrl+Shift+M | Edit | 18 |
| `diagrameditor.conductor_reset` | Reset conductors | Ctrl+K | Edit | 8 |
| `diagrameditor.configure_duplicate` | Configure duplication... | Ctrl+Shift+D | Edit | 18 |
| `diagrameditor.connect_aligned` | Connect aligned terminals on this folio | — | Project | 8 |
| `diagrameditor.contact_display` | Relay contact display... | — | Edit › Symbols | 9 |
| `diagrameditor.copy` | Copy | padrão:Copy | Edit | 18 |
| `diagrameditor.copy_text_format` | Copy text format | Ctrl+Alt+C | Edit › Texts | 10 |
| `diagrameditor.crosshair` | Folio-wide crosshair | — | Display | 9 |
| `diagrameditor.csv_export` | Export to CSV | — | Project | 16 |
| `diagrameditor.cut` | Cut | padrão:Cut | Edit | 18 |
| `diagrameditor.dark_mode` | — | — | — | 18 |
| `diagrameditor.delete_selection` | Delete | Delete | Edit | 18 |
| `diagrameditor.device_types` | Device types... | — | Project | 7 |
| `diagrameditor.draw_grid` | Display the grid | — | Display | 11 |
| `diagrameditor.draw_guides` | View the guides | — | Display | 11 |
| `diagrameditor.duplicate` | Duplicate | Ctrl+D | Edit | 18 |
| `diagrameditor.edit_diagram_properties` | Sheet properties | Ctrl+L | Edit | 5 |
| `diagrameditor.edit_selection` | Edit the selected item | Ctrl+E | Edit | 18 |
| `diagrameditor.export_conductor_names` | Export the list of names of wires | — | Project | 16 |
| `diagrameditor.export_delivery` | Export for delivery... | — | File | 16 |
| `diagrameditor.export_label_lists` | Export labels for printing... | — | Project | 16 |
| `diagrameditor.export_project_db` | Export the internal project database | — | Project | 16 |
| `diagrameditor.export_to_images` | Export | Ctrl+Shift+X | File | 17 |
| `diagrameditor.export_to_pdf` | Export in pdf | — | File | 17 |
| `diagrameditor.export_wiring_list` | Export the wiring diagram | — | Project | 16 |
| `diagrameditor.find` | Search / Replace | padrão:Find | Edit | 18 |
| `diagrameditor.find_duplicate_labels` | Find duplicate signals and components... | — | Project | 10 |
| `diagrameditor.find_element` | Find in the panel | — | Edit › Symbols | 7 |
| `diagrameditor.fold_left_docks` | — | Ctrl+Shift+F5 | — | 4 |
| `diagrameditor.fold_right_docks` | — | Ctrl+F5 | — | 4 |
| `diagrameditor.grid_snap` | Snap to the grid | Ctrl+Shift+G | Display | 11 |
| `diagrameditor.grid_step_coarse` | Coarse (20) | Ctrl+Alt+3 | Display › Grid step | 11 |
| `diagrameditor.grid_step_fine` | Fine (5) | Ctrl+Alt+1 | Display › Grid step | 11 |
| `diagrameditor.grid_step_medium` | Medium (10) | Ctrl+Alt+2 | Display › Grid step | 11 |
| `diagrameditor.group_selected_texts` | Group selected texts | — | Edit › Group | 10 |
| `diagrameditor.group_selection` | Group | — | Edit › Group | 10 |
| `diagrameditor.insert_last_element` | Insert the last element | A | Edit | 7 |
| `diagrameditor.jump_to_element` | Navigate to an element | Ctrl+G | Edit | 9 |
| `diagrameditor.layers` | Layers... | — | Project | 11 |
| `diagrameditor.manage_material_list` | Manage material list... | — | Project | 15 |
| `diagrameditor.manage_scripts` | Manage scripts… | — | Project › Scripts | 18 |
| `diagrameditor.mirror_horizontal` | Horizontal mirror | M | Edit › Rotate and mirror | 18 |
| `diagrameditor.mirror_vertical` | Vertical mirror | F | Edit › Rotate and mirror | 18 |
| `diagrameditor.mode_selection` | Select | — | Display | 18 |
| `diagrameditor.mode_visualise` | Move | — | Display | 18 |
| `diagrameditor.new_auto_connect_file` | New project with automatic connections | — | File | 5 |
| `diagrameditor.new_file` | New | padrão:New | File | 5 |
| `diagrameditor.new_from_template` | New from template... | — | File | 12 |
| `diagrameditor.next_window` | Next project | padrão:NextChild | Windows | 4 |
| `diagrameditor.open_file` | Open | padrão:Open | File | 16 |
| `diagrameditor.open_scripts_folder` | Open the scripts folder | — | Project › Scripts | 18 |
| `diagrameditor.part_types` | Parts without a device type... | — | Project | 7 |
| `diagrameditor.paste` | Paste | padrão:Paste | Edit | 18 |
| `diagrameditor.paste_element_info` | Paste element information | — | Edit › Paste special | 7 |
| `diagrameditor.paste_lock_x` | Lock X axis (paste mode) | X | — | 18 |
| `diagrameditor.paste_lock_y` | Lock Y axis (paste mode) | Y | — | 18 |
| `diagrameditor.paste_origin` | Paste at the original position | Ctrl+Shift+V | Edit › Paste special | 18 |
| `diagrameditor.place_corner` | Corner | — | — | 9 |
| `diagrameditor.place_interruption` | Interruption point | — | — | 9 |
| `diagrameditor.place_plc_channel` | Place a PLC channel... | — | Project | 9 |
| `diagrameditor.place_report_incoming` | Incoming cross-reference | — | — | 9 |
| `diagrameditor.place_report_outgoing` | Outgoing cross-reference | — | — | 9 |
| `diagrameditor.place_symbol_texts` | Place symbol texts | — | Edit › Texts | 10 |
| `diagrameditor.place_tee` | T-junction | — | — | 9 |
| `diagrameditor.place_tee_branch_left` | T-junction, double wire at the branch, from the left | — | — | 9 |
| `diagrameditor.place_tee_branch_right` | T-junction, double wire at the branch, from the right | — | — | 9 |
| `diagrameditor.place_tee_mirrored` | T-junction, mirrored | — | — | 9 |
| `diagrameditor.plants_locations` | Plants and locations... | — | Project | 5 |
| `diagrameditor.previous_window` | Previous project | padrão:PreviousChild | Windows | 4 |
| `diagrameditor.print` | Print | padrão:Print | File | 17 |
| `diagrameditor.project_add_diagram` | Add a sheet | Ctrl+T | Project | 5 |
| `diagrameditor.project_edit_properties` | Project properties | — | Project | 5 |
| `diagrameditor.project_history` | History of saves... | — | Project | 5 |
| `diagrameditor.project_languages` | Project languages... | — | Project | 5 |
| `diagrameditor.quit` | Quit | Ctrl+Q | File | 18 |
| `diagrameditor.record_macro` | Record a macro | — | Project › Scripts | 18 |
| `diagrameditor.redo` | Redo | padrão:Redo | Edit | 18 |
| `diagrameditor.reload_element_drawings` | Reload element drawings | — | Project | 7 |
| `diagrameditor.remove_column` | Remove a column | — | Edit › Rows and columns | 11 |
| `diagrameditor.remove_diagram_from_project` | Delete this sheet | — | Project | 5 |
| `diagrameditor.remove_row` | Remove a row | — | Edit › Rows and columns | 11 |
| `diagrameditor.repeat_last_command` | Repeat the last command | — | Edit | 18 |
| `diagrameditor.replace_symbols` | Replace the symbols... | — | Edit › Symbols | 7 |
| `diagrameditor.reports` | Reports... | — | Project | 9 |
| `diagrameditor.reset_symbol_texts` | Lay out the symbol texts as in the symbol | — | Project | 10 |
| `diagrameditor.revision_changes` | Mark the changes of the open revision | — | Display | 5 |
| `diagrameditor.rotate_group_selection` | Rotate the group | Shift+Space | Edit › Rotate and mirror | 10 |
| `diagrameditor.rotate_selection` | Rotate | Space | Edit › Rotate and mirror | 18 |
| `diagrameditor.rotate_texts` | Choose texts orientation | Ctrl+Space | Edit › Texts | 10 |
| `diagrameditor.run_script` | Run a script... | — | Project › Scripts | 18 |
| `diagrameditor.save_copy_for_older` | Save a copy for an older QElectroTech | — | File | 16 |
| `diagrameditor.save_file` | Save | padrão:Save | File | 16 |
| `diagrameditor.save_file_as` | Save as | Ctrl+Shift+S | File | 16 |
| `diagrameditor.select_all` | Select All | padrão:SelectAll | Edit › Selection | 18 |
| `diagrameditor.select_all_conductors` | Select all conductors | — | Edit › Selection | 8 |
| `diagrameditor.select_all_text_fields` | Select all text fields | — | Edit › Selection | 10 |
| `diagrameditor.select_invert` | Invert selection | Ctrl+I | Edit › Selection | 18 |
| `diagrameditor.select_nothing` | Select none | padrão:Deselect | Edit › Selection | 18 |
| `diagrameditor.select_same_symbols` | Select the same symbols | — | Edit › Selection | 7 |
| `diagrameditor.show_as_dot` | Show as a dot | — | Edit › Symbols | 4 |
| `diagrameditor.show_element_picker` | Insert an element… | Insert | Edit | 7 |
| `diagrameditor.show_shortcut_bar` | Shortcut bar | S | Edit | 4 |
| `diagrameditor.snap_selection_to_grid` | Align to grid | — | — | 11 |
| `diagrameditor.tabbed_view_mode` | using tabs | — | Display › Display projects | 5 |
| `diagrameditor.terminal_numbering` | Automatic numbering of terminals | — | Numbering | 13 |
| `diagrameditor.terminal_strip_bridges` | Show terminal strip bridges between their terminals | — | Project | 15 |
| `diagrameditor.terminal_strip_dialog` | Terminal block manager (DEV) | — | Lists | 15 |
| `diagrameditor.terminal_strip_labels` | Show terminal strip labels at their first terminal | — | Project | 15 |
| `diagrameditor.terminal_strip_plugin` | Launch the terminal block creation plugin | — | Lists | 15 |
| `diagrameditor.text_clearance` | Keep texts clear of wires... | — | Edit › Texts | 10 |
| `diagrameditor.text_destination` | Reference destination... | — | Edit › Texts | 10 |
| `diagrameditor.tile_windows` | Tile | — | Windows | 4 |
| `diagrameditor.undo` | Undo | padrão:Undo | Edit | 18 |
| `diagrameditor.ungroup_selection` | Ungroup | — | Edit › Group | 10 |
| `diagrameditor.update_elements_from_collections` | Update elements from the collections | — | Project | 7 |
| `diagrameditor.windowed_view_mode` | using windows | — | Display › Display projects | 4 |
| `diagrameditor.wiring_list_view` | Wiring list (database) | — | Project | 15 |
| `diagrameditor.zoom_content` | Zoom content | Ctrl+8 | Display | 11 |
| `diagrameditor.zoom_fit` | Fit in view | Ctrl+9 | Display | 11 |
| `diagrameditor.zoom_in` | Zoom In | padrão:ZoomIn | Display | 11 |
| `diagrameditor.zoom_out` | Zoom Out | padrão:ZoomOut | Display | 11 |
| `diagrameditor.zoom_reset` | Reset zoom | Ctrl+0 | Display | 11 |
| `diagrameditor.wire_number_pattern` | Wire numbers by pattern... | — | — | 8 |

## 9. Outras janelas do QET

| id | Arquivo | Rótulo | Atalho |
|---|---|---|---|
| `autonum.configure` | `autoNum/ui/autonumberingdockwidget.cpp` | — | Ctrl+Shift+P |
| `elementeditor.configure_background_frame` | `editor/ui/qetelementeditor.cpp` | Background frame size... | — |
| `elementeditor.copy` | `editor/ui/qetelementeditor.cpp` | Copy | padrão:Copy |
| `elementeditor.cut` | `editor/ui/qetelementeditor.cpp` | Cut | padrão:Cut |
| `elementeditor.delete` | `editor/ui/qetelementeditor.cpp` | Delete | Backspace |
| `elementeditor.deselect_all` | `editor/ui/qetelementeditor.cpp` | Select none | Ctrl+Shift+A |
| `elementeditor.edit_author` | `editor/ui/qetelementeditor.cpp` | Edit author information | Ctrl+Y |
| `elementeditor.edit_names` | `editor/ui/qetelementeditor.cpp` | Edit name and information of the element | Ctrl+E |
| `elementeditor.flip` | `editor/ui/qetelementeditor.cpp` | Flip | F |
| `elementeditor.mirror` | `editor/ui/qetelementeditor.cpp` | Mirror | M |
| `elementeditor.new` | `editor/ui/qetelementeditor.cpp` | New | padrão:New |
| `elementeditor.open` | `editor/ui/qetelementeditor.cpp` | Open | padrão:Open |
| `elementeditor.open_from_file` | `editor/ui/qetelementeditor.cpp` | Open from file | Ctrl+Shift+O |
| `elementeditor.paste` | `editor/ui/qetelementeditor.cpp` | Paste | padrão:Paste |
| `elementeditor.paste_in_area` | `editor/ui/qetelementeditor.cpp` | Paste in the area | Ctrl+Shift+V |
| `elementeditor.quit` | `editor/ui/qetelementeditor.cpp` | Close this editor | Ctrl+W |
| `elementeditor.redo` | `editor/ui/qetelementeditor.cpp` | — | padrão:Redo |
| `elementeditor.revert_selection` | `editor/ui/qetelementeditor.cpp` | Invert selection | Ctrl+I |
| `elementeditor.rotate` | `editor/ui/qetelementeditor.cpp` | Rotation | Space |
| `elementeditor.rotate_fine` | `editor/ui/qetelementeditor.cpp` | Fine-Rotation | Ctrl+Space |
| `elementeditor.save` | `editor/ui/qetelementeditor.cpp` | Save | padrão:Save |
| `elementeditor.save_as_file` | `editor/ui/qetelementeditor.cpp` | Save to a file | Ctrl+Shift+S |
| `elementeditor.scale_element` | `editor/ui/qetelementeditor.cpp` | Scale the element... | — |
| `elementeditor.select_all` | `editor/ui/qetelementeditor.cpp` | Select All | padrão:SelectAll |
| `elementeditor.selection_frame` | `editor/ui/qetelementeditor.cpp` | Selection frame... | — |
| `elementeditor.set_origin` | `editor/ui/qetelementeditor.cpp` | Set the insertion point | — |
| `elementeditor.tape_measure` | `editor/ui/qetelementeditor.cpp` | Tape measure | — |
| `elementeditor.toggle_background_frame` | `editor/ui/qetelementeditor.cpp` | Show the background frame | — |
| `elementeditor.undo` | `editor/ui/qetelementeditor.cpp` | — | padrão:Undo |
| `elementeditor.zoom_fit_best` | `editor/ui/qetelementeditor.cpp` | Zoom content | Ctrl+9 |
| `elementeditor.zoom_in` | `editor/ui/qetelementeditor.cpp` | Zoom In | padrão:ZoomIn |
| `elementeditor.zoom_original` | `editor/ui/qetelementeditor.cpp` | Reset zoom | Ctrl+0 |
| `elementeditor.zoom_out` | `editor/ui/qetelementeditor.cpp` | Zoom Out | padrão:ZoomOut |
| `panel.delete_diagram` | `elementspanelwidget.cpp` | Delete this sheet | Delete |
| `panel.move_diagram_down` | `elementspanelwidget.cpp` | Move down this sheet | F4 |
| `panel.move_diagram_downx10` | `elementspanelwidget.cpp` | Move down this sheet × 10 | F6 |
| `panel.move_diagram_downx100` | `elementspanelwidget.cpp` | Move down this sheet × 100 | F7 |
| `panel.move_diagram_top` | `elementspanelwidget.cpp` | Move this sheet to the beginning | F5 |
| `panel.move_diagram_up` | `elementspanelwidget.cpp` | Move this sheet up | F3 |
| `panel.move_diagram_upx10` | `elementspanelwidget.cpp` | Move this sheet up × 10 | F8 |
| `panel.move_diagram_upx100` | `elementspanelwidget.cpp` | Move this sheet up × 100 | F9 |
| `mainwindow.about_qet` | `qetmainwindow.cpp` | About QElectroTech | — |
| `mainwindow.about_qt` | `qetmainwindow.cpp` | About Qt | — |
| `mainwindow.configure` | `qetmainwindow.cpp` | Configure QElectroTech | — |
| `mainwindow.connect_ai` | `qetmainwindow.cpp` | Connect an AI assistant... | — |
| `mainwindow.customize` | `qetmainwindow.cpp` | Customize... | — |
| `mainwindow.diagnostics_report` | `qetmainwindow.cpp` | Save a diagnostic report... | — |
| `mainwindow.donate` | `qetmainwindow.cpp` | Support the project with a donation | — |
| `mainwindow.download_mac` | `qetmainwindow.cpp` | Download a new version (dev) | — |
| `mainwindow.download_windows` | `qetmainwindow.cpp` | Download a new version (dev) | — |
| `mainwindow.export_configuration` | `qetmainwindow.cpp` | Save settings as... | — |
| `mainwindow.fullscreen` | `qetmainwindow.cpp` | Leave FullScreen Mode | Ctrl+Shift+F |
| `mainwindow.import_configuration` | `qetmainwindow.cpp` | Load settings... | — |
| `mainwindow.manual_online` | `qetmainwindow.cpp` | Online manual | F1 |
| `mainwindow.whats_this` | `qetmainwindow.cpp` | — | Shift+F1 |
| `mainwindow.youtube` | `qetmainwindow.cpp` | Youtube channel | — |
| `richtext.bold` | `richtext/richtexteditor.cpp` | — | Ctrl+B |
| `richtext.italic` | `richtext/richtexteditor.cpp` | — | Ctrl+I |
| `richtext.underline` | `richtext/richtexteditor.cpp` | — | Ctrl+U |
| `titleblockeditor.copy` | `titleblock/qettemplateeditor.cpp` | Copy | padrão:Copy |
| `titleblockeditor.cut` | `titleblock/qettemplateeditor.cpp` | Cut | padrão:Cut |
| `titleblockeditor.edit_info` | `titleblock/qettemplateeditor.cpp` | Edit extra information | Ctrl+Y |
| `titleblockeditor.edit_logos` | `titleblock/qettemplateeditor.cpp` | Manage logos | Ctrl+T |
| `titleblockeditor.format_cells` | `titleblock/qettemplateeditor.cpp` | Format text of cells... | — |
| `titleblockeditor.merge_cells` | `titleblock/qettemplateeditor.cpp` | Merge cells | Ctrl+J |
| `titleblockeditor.new` | `titleblock/qettemplateeditor.cpp` | New | padrão:New |
| `titleblockeditor.open` | `titleblock/qettemplateeditor.cpp` | Open | padrão:Open |
| `titleblockeditor.open_from_file` | `titleblock/qettemplateeditor.cpp` | Open from a file | Ctrl+Shift+O |
| `titleblockeditor.paste` | `titleblock/qettemplateeditor.cpp` | Paste | padrão:Paste |
| `titleblockeditor.quit` | `titleblock/qettemplateeditor.cpp` | Quit | Ctrl+Q |
| `titleblockeditor.redo` | `titleblock/qettemplateeditor.cpp` | — | padrão:Redo |
| `titleblockeditor.save` | `titleblock/qettemplateeditor.cpp` | Save | padrão:Save |
| `titleblockeditor.save_as_file` | `titleblock/qettemplateeditor.cpp` | Save to a file | Ctrl+Shift+S |
| `titleblockeditor.split_cell` | `titleblock/qettemplateeditor.cpp` | Split cells | Ctrl+K |
| `titleblockeditor.undo` | `titleblock/qettemplateeditor.cpp` | — | padrão:Undo |
| `titleblockeditor.zoom_fit` | `titleblock/qettemplateeditor.cpp` | Fit in view | Ctrl+9 |
| `titleblockeditor.zoom_in` | `titleblock/qettemplateeditor.cpp` | Zoom In | padrão:ZoomIn |
| `titleblockeditor.zoom_out` | `titleblock/qettemplateeditor.cpp` | Zoom out | padrão:ZoomOut |
| `titleblockeditor.zoom_reset` | `titleblock/qettemplateeditor.cpp` | Reset zoom | Ctrl+0 |
