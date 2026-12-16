# Paridade QElectroTech × VoltAcademy — matriz canônica

> Arquivo **gerado** por `node scripts/paridade-matriz.mjs` a partir de `docs/paridade/matriz.json`. Não editar à mão:
> edite o JSON e gere de novo. `tests/tarefa6-paridade.test.mjs` confere que este arquivo está igual ao gerado.

- Data da matriz: **2026-12-16** · commit de referência do VoltAcademy: `f389ec8`
- QElectroTech: `qelectrotech-source-mirror@b4ee2fb45ed69f7d5a0828faae60f49a8ab710aa`
- Elementos: `qelectrotech-elements@f8489abde96e866c4843182c4dd3ed3de0896394`
- Inventário de ações: `docs/paridade/inventario-qet-b4ee2fb.json` (239 registros, 237 ids distintos)
- Critério: IMPLEMENTADO E TESTADO só com teste automático existente que cubra o comportamento; caso contrário PARCIAL. NÃO APLICÁVEL exige justificativa. Paridade total não é declarada.

## Resumo

| Estado | Itens | Ações QET mapeadas |
|---|---|---|
| IMPLEMENTADO E TESTADO | 60 | 97 |
| PARCIAL | 32 | 77 |
| AUSENTE | 19 | 43 |
| NÃO APLICÁVEL | 6 | 20 |
| **Total** | **117** | **237** |

**Paridade total com o QElectroTech não é declarada.** Simulação, CLP, Ladder, HMI e 3D são diferenciais do VoltAcademy e ficam fora da paridade.

### Por área

| # | Área | Itens | Implementado e testado | Parcial | Ausente | Não aplicável |
|---|---|---|---|---|---|---|
| 1 | Menus principais e submenus | 1 | 0 | 1 | 0 | 0 |
| 2 | Ações do editor de diagramas | 1 | 0 | 1 | 0 | 0 |
| 3 | Atalhos e comandos | 4 | 1 | 1 | 2 | 0 |
| 4 | Barras e painéis encaixáveis | 4 | 1 | 1 | 1 | 1 |
| 5 | Árvore de projeto e múltiplas folhas | 12 | 6 | 5 | 1 | 0 |
| 6 | Biblioteca oficial e pessoal | 10 | 8 | 0 | 2 | 0 |
| 7 | Criação/edição de símbolos e bornes | 10 | 3 | 5 | 2 | 0 |
| 8 | Condutores, roteamento, alças, estilo, cor, função, potencial e cabos | 6 | 3 | 2 | 1 | 0 |
| 9 | Referências cruzadas e renvois | 6 | 2 | 3 | 1 | 0 |
| 10 | Textos estáticos/dinâmicos, variáveis e grupos | 8 | 4 | 1 | 3 | 0 |
| 11 | Grade, linhas/colunas, régua, dimensões e molduras | 9 | 5 | 2 | 2 | 0 |
| 12 | Cartuchos e editor de modelos | 5 | 5 | 0 | 0 | 0 |
| 13 | Numeração automática e regras | 5 | 5 | 0 | 0 | 0 |
| 14 | Formas, imagens, tabelas e anotações | 4 | 1 | 1 | 2 | 0 |
| 15 | Listas, nomenclaturas, materiais e CSV | 5 | 3 | 1 | 1 | 0 |
| 16 | Importar/exportar .qet e .elmt | 6 | 3 | 1 | 0 | 2 |
| 17 | PDF, SVG, impressão e formatos de imagem | 3 | 3 | 0 | 0 | 0 |
| 18 | Configurações, preferências, desfazer/refazer e menus de contexto | 18 | 7 | 7 | 1 | 3 |

### Lacunas de prioridade P1 (prioridades do proprietário)

| id | Recurso | Estado | Risco |
|---|---|---|---|
| A17.02 | Exportar imagem (SVG, PNG, JPEG, DXF) | IMPLEMENTADO E TESTADO | baixo |

Prioridades: **P1** = prioridade do proprietário (biblioteca, área/PDF, cartuchos, numeração) · **P2** = valor alto para documentação elétrica · **P3** = complementar · **—** = nada a fazer.

## 1. Menus principais e submenus

| id | Recurso no VoltAcademy | Estado | Prior. | Risco | Ações QET |
|---|---|---|---|---|---|
| A01.01 | Menu global (Alt+M): Projeto, Editar, Exibir, Área de trabalho, Simulação, Ajuda | PARCIAL | P3 | baixo | — |

### A01.01 · Menu global (Alt+M): Projeto, Editar, Exibir, Área de trabalho, Simulação, Ajuda

- **Estado:** PARCIAL
- **QET observado:** 34 menus e submenus (Arquivo, Editar, Exibir, Projeto, Listas, Numeração, Janelas, Configurações, Ajuda; submenus Linhas e colunas, Textos, Grupo, Seleção, Girar e espelhar, Colar especial, Passo da grade, Scripts).
- **Entradas/pré-condições:** Projeto aberto
- **Resultado esperado:** Cada comando do QET alcançável por menu, com o mesmo agrupamento lógico
- **Atalhos:** QET — · VoltAcademy Alt+M, setas, Enter, Esc
- **Evidência:** `tests/simulacao.test.mjs` › “V9.3 menu global: Alt+M abre”; `tests/simulacao.test.mjs` › “V9.4 menu global: .qet importar/exportar”
- **Limitações:** 6 grupos e 54 itens, sem submenus; não há menus Listas, Numeração, Janelas e Configurações próprios (os comandos estão em Projeto/Exibir).
- **Código:** `wsMenuItems`, `wsOpenMenu`, `wsRunCmd`, `wsMenuKeys`
- **Risco / prioridade:** baixo / P3

## 2. Ações do editor de diagramas

| id | Recurso no VoltAcademy | Estado | Prior. | Risco | Ações QET |
|---|---|---|---|---|---|
| A02.01 | Registro único de ações (ACTIONS) com id QET de referência | PARCIAL | P2 | médio | — |

### A02.01 · Registro único de ações (ACTIONS) com id QET de referência

- **Estado:** PARCIAL
- **QET observado:** 158 ações diagrameditor.* registradas no ShortcutManager em b4ee2fb (126 literais + 32 dinâmicas); o número "131" da documentação antiga é de 2b9018d.
- **Entradas/pré-condições:** Contexto (folha, componente, condutor, árvore)
- **Resultado esperado:** Cada ação com id, rótulo, atalho, contexto, habilitação e manipulador únicos
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.8 registro único de ações: ids únicos”
- **Limitações:** 39 ações no registro, 28 citam um id QET (21 ids distintos). Os demais comandos do menu global (wsRunCmd) e os atalhos antigos ficam fora do registro.
- **Código:** `ACTIONS`, `runAction`, `wsCtxItems`
- **Risco / prioridade:** médio / P2

## 3. Atalhos e comandos

| id | Recurso no VoltAcademy | Estado | Prior. | Risco | Ações QET |
|---|---|---|---|---|---|
| A03.01 | Atalhos de teclado do editor | PARCIAL | P2 | médio | — |
| A03.02 | Personalizar atalhos, barras e gestos | AUSENTE | P3 | médio | `mainwindow.customize` |
| A03.03 | Busca de comandos | AUSENTE | P2 | baixo | `d.command_search` |
| A03.04 | Repetir o último comando / inserção contínua | IMPLEMENTADO E TESTADO | — | baixo | `d.repeat_last_command` |

### A03.01 · Atalhos de teclado do editor

- **Estado:** PARCIAL
- **QET observado:** 114 ações com atalho padrão; todos personalizáveis no ShortcutManager.
- **Entradas/pré-condições:** Foco na folha, sem diálogo aberto
- **Resultado esperado:** Mesmo atalho executa a mesma ação; atalhos reservados do navegador evitados
- **Atalhos:** QET — · VoltAcademy R, M, Del, Ctrl+Z/Y/C/V/X/D/A, F2, Shift+F2, Alt+1…6, Ctrl+B, Ctrl+J
- **Evidência:** `tests/etapa7-editor-qet.test.mjs` › “Etapa 7-5 atalhos testados tecla a tecla”; `tests/simulacao.test.mjs` › “V9.8 teclado: setas navegam o menu de contexto”
- **Limitações:** Mapa fixo: só F2 e Shift+F2 passam pelo registro (ACTION_KEYS); os demais estão em manipuladores próprios. Ctrl+T, Ctrl+L e Ctrl+W do QET são reservados pelo navegador.
- **Código:** `ACTION_KEYS`, `WS_KEYS`, `wsShortcuts`
- **Risco / prioridade:** médio / P2

### A03.02 · Personalizar atalhos, barras e gestos

- **Estado:** AUSENTE
- **QET observado:** Configurações › Personalizar: barras de ferramentas, barra de atalhos, teclado e gestos do mouse numa janela.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Usuário redefine atalhos e barras; preferências persistem
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** —
- **Limitações:** Atalhos e barras fixos.
- **Código:** —
- **Risco / prioridade:** médio / P3

### A03.03 · Busca de comandos

- **Estado:** AUSENTE
- **QET observado:** Ctrl+Shift+M abre uma caixa: digitar parte do nome e Enter executa o comando.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Qualquer ação do registro encontrada pelo nome e executada
- **Atalhos:** QET `Ctrl+Shift+M` · VoltAcademy —
- **Evidência:** —
- **Limitações:** Sem busca de comandos; o menu global (Alt+M) é navegável pelo teclado.
- **Código:** —
- **Risco / prioridade:** baixo / P2

### A03.04 · Repetir o último comando / inserção contínua

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Enter relança a última ferramenta de desenho ou inserção de elemento.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Repetir a última inserção sem voltar à biblioteca
- **Atalhos:** QET — · VoltAcademy Enter
- **Evidência:** `tests/simulacao.test.mjs` › “Inserção contínua: cinco bobinas com uma única seleção da biblioteca”; `tests/tarefa6-l1c-inserir.test.mjs` › “C4 Enter depois de sair repete a última inserção”
- **Limitações:** Repete a última inserção ou a ferramenta fio/barramento; outros comandos (alinhar, anotações) não entram.
- **Código:** `addComp`, `repeatLast` · ações `sheet.repeat`
- **Risco / prioridade:** baixo / —

## 4. Barras e painéis encaixáveis

| id | Recurso no VoltAcademy | Estado | Prior. | Risco | Ações QET |
|---|---|---|---|---|---|
| A04.01 | Painéis laterais: ocultar, fixar, redimensionar e lembrar | IMPLEMENTADO E TESTADO | — | baixo | `d.fold_left_docks` `d.fold_right_docks` |
| A04.02 | Painéis do QET sem equivalente | AUSENTE | P3 | médio | — |
| A04.03 | Barra de ferramentas contextual | PARCIAL | P3 | baixo | — |
| A04.04 | Janelas de projetos (MDI) | NÃO APLICÁVEL | — | baixo | `d.cascade_windows` `d.tile_windows` `d.next_window` `d.previous_window` `d.windowed_view_mode` `d.tabbed_view_mode` |

### A04.01 · Painéis laterais: ocultar, fixar, redimensionar e lembrar

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Docks encaixáveis; Ctrl+Shift+F5 / Ctrl+F5 recolhem os docks da esquerda e da direita.
- **Entradas/pré-condições:** Qualquer área
- **Resultado esperado:** Folha ganha a área liberada; preferências persistem
- **Atalhos:** QET `Ctrl+Shift+F5`, `Ctrl+F5` · VoltAcademy Ctrl+B (barra lateral), Ctrl+J (inspetor)
- **Evidência:** `tests/simulacao.test.mjs` › “V9.3 Ctrl+B oculta a barra lateral e Ctrl+J o inspetor”; `tests/simulacao.test.mjs` › “V9.3 preferências dos painéis persistem após recarregar”; `tests/tarefa5b-autonum-painel.test.mjs` › “B2 encaixe esquerda/direita e flutuante”
- **Limitações:** —
- **Código:** `wsToggleSide`, `wsToggleInspector`, `wsApplyPrefs` · ações `ui.insp`
- **Risco / prioridade:** baixo / —

### A04.02 · Painéis do QET sem equivalente

- **Estado:** AUSENTE
- **QET observado:** 13 docks em b4ee2fb, entre eles Navegador de dispositivos, Painel de verificação, Explorador de réguas de bornes, Montagem de armário e Pilha de desfazer.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Painel equivalente para cada função
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** —
- **Limitações:** O VoltAcademy tem 11 painéis próprios (barra lateral Projeto/Biblioteca, inspetor, painel de numeração, barra de folhas etc.); os cinco acima não existem.
- **Código:** —
- **Risco / prioridade:** médio / P3

### A04.03 · Barra de ferramentas contextual

- **Estado:** PARCIAL
- **QET observado:** 10 barras (Ferramentas, Exibição, Esquema, Adicionar, Profundidade, Texto…).
- **Entradas/pré-condições:** —
- **Resultado esperado:** Comandos frequentes a um clique
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “Cabeçalho (V9.3): áreas de trabalho ao centro”
- **Limitações:** Uma barra por área, não configurável; sem barras de profundidade (camadas Z) e de formatação de texto.
- **Código:** `wsBuildBar`
- **Risco / prioridade:** baixo / P3

### A04.04 · Janelas de projetos (MDI)

- **Estado:** NÃO APLICÁVEL — O VoltAcademy abre um projeto por página; vários projetos usam abas do próprio navegador. As folhas do projeto têm barra própria.
- **QET observado:** Vários projetos abertos em janelas ou abas: cascata, lado a lado, próximo/anterior.
- **Entradas/pré-condições:** —
- **Resultado esperado:** —
- **Atalhos:** QET `padrão:NextChild`, `padrão:PreviousChild` · VoltAcademy —
- **Evidência:** —
- **Limitações:** —
- **Código:** —
- **Risco / prioridade:** baixo / —

## 5. Árvore de projeto e múltiplas folhas

| id | Recurso no VoltAcademy | Estado | Prior. | Risco | Ações QET |
|---|---|---|---|---|---|
| A05.01 | Projeto com várias folhas: nova, duplicar, renomear, excluir | IMPLEMENTADO E TESTADO | — | baixo | `d.project_add_diagram` `d.remove_diagram_from_project` `panel.delete_diagram` |
| A05.02 | Reordenar folhas | PARCIAL | P3 | baixo | `panel.move_diagram_up` `panel.move_diagram_down` `panel.move_diagram_upx10` `panel.move_diagram_downx10` `panel.move_diagram_upx100` `panel.move_diagram_downx100` `panel.move_diagram_top` |
| A05.03 | Propriedades da folha | IMPLEMENTADO E TESTADO | — | baixo | `d.edit_diagram_properties` |
| A05.04 | Propriedades do projeto e revisões | IMPLEMENTADO E TESTADO | — | baixo | `d.project_edit_properties` |
| A05.05 | Novo projeto e fechar projeto | PARCIAL | P3 | baixo | `d.new_file` `d.close_file` `d.new_auto_connect_file` |
| A05.06 | Duplicar projeto | IMPLEMENTADO E TESTADO | — | baixo | — |
| A05.07 | Árvore do projeto e barra de folhas | IMPLEMENTADO E TESTADO | — | baixo | — |
| A05.08 | Verificação do projeto | IMPLEMENTADO E TESTADO | P2 | médio | `d.check_project` `d.find_duplicate_labels` `d.check_open_wire_ends` `d.check_potential_types` `d.check_device_types` |
| A05.09 | Limpar projeto | PARCIAL | P3 | baixo | `d.clean_project` |
| A05.10 | Histórico de salvamentos e marcação das alterações da revisão | AUSENTE | P3 | médio | `d.project_history` `d.revision_changes` |
| A05.11 | Idiomas do projeto | PARCIAL | P3 | baixo | `d.project_languages` |
| A05.12 | Instalações e localizações | PARCIAL | P3 | baixo | `d.plants_locations` |

### A05.01 · Projeto com várias folhas: nova, duplicar, renomear, excluir

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Projeto › Adicionar folha (Ctrl+T); excluir folha no painel (Delete).
- **Entradas/pré-condições:** Projeto editável (não exemplo bloqueado)
- **Resultado esperado:** Folha criada/removida; navegação, índice e referências atualizados; desfazer
- **Atalhos:** QET `Ctrl+T`, `Delete` · VoltAcademy menu de contexto da árvore; botão + da barra de folhas
- **Evidência:** `tests/simulacao.test.mjs` › “Folhas: Nova folha cria uma folha”; `tests/simulacao.test.mjs` › “Folhas: duplicar folha copia componentes e fios”; `tests/simulacao.test.mjs` › “V9.8 menu de contexto da árvore do projeto”
- **Limitações:** Ctrl+T é reservado pelo navegador.
- **Código:** `addSheetDialog`, `treeBuildDrawer` · ações `sheet.new`, `tree.dup`, `tree.rename`, `tree.del`
- **Risco / prioridade:** baixo / —

### A05.02 · Reordenar folhas

- **Estado:** PARCIAL
- **QET observado:** Mover folha acima/abaixo (F3/F4), ×10 (F8/F6), ×100 (F9/F7) e para o início (F5).
- **Entradas/pré-condições:** —
- **Resultado esperado:** Ordem, índice e numeração de folhas atualizados
- **Atalhos:** QET `F3`, `F4`, `F8`, `F6`, `F9`, `F7`, `F5` · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.4 folhas: reordenar para frente/trás”
- **Limitações:** Só um passo acima/abaixo; sem ×10, ×100, "para o início" nem atalhos F3–F9 (F5 recarrega a página).
- **Código:** `treeBuildDrawer` · ações `tree.up`, `tree.down`
- **Risco / prioridade:** baixo / P3

### A05.03 · Propriedades da folha

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Ctrl+L: tamanho, cartucho, informações, numeração da folha.
- **Entradas/pré-condições:** Duplo clique na área vazia, menu de contexto ou Shift+F2
- **Resultado esperado:** Formato, grade, cartucho, numeração, revisão, autor e data por folha; desfazer
- **Atalhos:** QET `Ctrl+L` · VoltAcademy Shift+F2, duplo clique na área vazia
- **Evidência:** `tests/simulacao.test.mjs` › “V9.8 duplo clique na área vazia abre Propriedades da folha”; `tests/simulacao.test.mjs` › “V9.8 propriedades da folha persistem”; `tests/etapa8-editor-avancado.test.mjs` › “Etapa 8-1 editor avançado em tela dedicada”
- **Limitações:** —
- **Código:** `sheetDialog`, `sheetPropsSave` · ações `sheet.props`, `sheet.adv`
- **Risco / prioridade:** baixo / —

### A05.04 · Propriedades do projeto e revisões

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Projeto › Propriedades do projeto: informações, variáveis, cartucho e numeração padrão.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Metadados sanitizados, revisões e cartucho atualizados
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.4 diálogo Propriedades e revisões”; `tests/simulacao.test.mjs` › “V9.4 metadados do projeto”; `tests/tarefa4c-variaveis-cartucho.test.mjs` › “J2 salvar aplica cliente e revisão”
- **Limitações:** —
- **Código:** `openProps`
- **Risco / prioridade:** baixo / —

### A05.05 · Novo projeto e fechar projeto

- **Estado:** PARCIAL
- **QET observado:** Arquivo › Novo, Fechar; "Novo projeto com conexões automáticas".
- **Entradas/pré-condições:** —
- **Resultado esperado:** Novo projeto sem sobrescrever o atual; fechar pergunta antes de perder dados
- **Atalhos:** QET `padrão:New`, `padrão:Close` · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “Novo projeto: Fechar cancela e não sobrescreve”
- **Limitações:** Sem "novo projeto com conexões automáticas" e sem comando Fechar (a página mantém um projeto ativo).
- **Código:** `openFile`
- **Risco / prioridade:** baixo / P3

### A05.06 · Duplicar projeto

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Sem ação própria (Salvar como).
- **Entradas/pré-condições:** —
- **Resultado esperado:** Cópia com novo nome, desvinculada do exemplo
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.4 duplicar projeto”
- **Limitações:** —
- **Código:** `duplicateProject`
- **Risco / prioridade:** baixo / —

### A05.07 · Árvore do projeto e barra de folhas

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Painel do projeto: árvore projeto › folhas › elementos, com menu de contexto.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Clique troca a folha/seleciona; filtro por TAG; menu de contexto
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.3 barra lateral: árvore do projeto lista todas as folhas”; `tests/simulacao.test.mjs` › “V9.3 árvore: filtro por TAG”; `tests/simulacao.test.mjs` › “Folhas: barra externa mostra todas as folhas”
- **Limitações:** —
- **Código:** `treeBuildDrawer`
- **Risco / prioridade:** baixo / —

### A05.08 · Verificação do projeto

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Verificar projeto (todas as verificações num painel), TAGs/sinais duplicados, fios abertos, tipos de potencial, tipos de dispositivo.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Lista navegável de achados por categoria
- **Atalhos:** QET — · VoltAcademy Projeto › Verificar projeto…
- **Evidência:** `tests/simulacao.test.mjs` › “V9.7 TAG duplicada: bobina repetida”; `tests/simulacao.test.mjs` › “V9.4 .qet: relatório conta o que não foi importado”; `tests/tarefa6-l3b-verificar.test.mjs` › “V2 cada categoria encontra o seu caso”; `tests/tarefa6-l3b-verificar.test.mjs` › “V6 clicar no achado”
- **Limitações:** Painel único (Projeto › Verificar projeto…) com 8 categorias, posição folha.coluna+linha e navegação até o item; fios abertos, TAGs duplicadas e cores de potencial também abrem filtrados. Sem a verificação de "tipos de dispositivo" do QET (o VoltAcademy não tem esse cadastro); "tipos de potencial" corresponde às cores normalizadas (PE verde, neutro azul).
- **Código:** `vpCheck`, `vpDialog`, `v95CheckDialog`, `sheetIssues` · ações `proj.check`, `proj.checkopen`, `proj.checkdup`, `proj.checkpot`
- **Risco / prioridade:** médio / P2

### A05.09 · Limpar projeto

- **Estado:** PARCIAL
- **QET observado:** Remove do projeto elementos, categorias e modelos de cartucho não usados.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Arquivo só com o que é usado
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.2 projeto: símbolos usados gravados no arquivo”
- **Limitações:** Os símbolos não usados já saem automaticamente; não há comando e modelos de cartucho não usados permanecem no projeto.
- **Código:** `qetUsedDefs`
- **Risco / prioridade:** baixo / P3

### A05.10 · Histórico de salvamentos e marcação das alterações da revisão

- **Estado:** AUSENTE
- **QET observado:** Projeto › Histórico de salvamentos; Exibir › Marcar as alterações da revisão aberta.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Lista de salvamentos; itens alterados desde a revisão emoldurados
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** —
- **Limitações:** Só tabela de revisões e cópia de recuperação do último salvamento (AutoSave).
- **Código:** —
- **Risco / prioridade:** médio / P3

### A05.11 · Idiomas do projeto

- **Estado:** PARCIAL
- **QET observado:** Mostra os textos do projeto em outro idioma.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Trocar o idioma exibido dos nomes
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.2 busca: índice único (VoltAcademy + QET), sem acento e por nome traduzido”
- **Limitações:** Nomes multilíngues importados; exibição fixa pt_BR → pt → en → fr, sem troca pelo usuário.
- **Código:** —
- **Risco / prioridade:** baixo / P3

### A05.12 · Instalações e localizações

- **Estado:** PARCIAL
- **QET observado:** Lista as instalações (=) e localizações (+) do projeto com seus símbolos.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Lista navegável por instalação/localização
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/tarefa4c-variaveis-cartucho.test.mjs` › “V1 cliente, nº do desenho e instalação”
- **Limitações:** Instalação e localização por projeto e por folha (cartucho e fórmulas); sem lista por símbolo.
- **Código:** —
- **Risco / prioridade:** baixo / P3

## 6. Biblioteca oficial e pessoal

| id | Recurso no VoltAcademy | Estado | Prior. | Risco | Ações QET |
|---|---|---|---|---|---|
| A06.01 | Coleção oficial QET na biblioteca (árvore, carga sob demanda) | IMPLEMENTADO E TESTADO | — | baixo | — |
| A06.02 | Coleção oficial atualizada para qelectrotech-elements@f8489ab | IMPLEMENTADO E TESTADO | — | baixo | — |
| A06.03 | Busca, favoritos e recentes | IMPLEMENTADO E TESTADO | — | baixo | `d.find_element` |
| A06.04 | Coleção do usuário (Meus símbolos) com pastas | IMPLEMENTADO E TESTADO | — | baixo | — |
| A06.05 | Coleção embutida no projeto | IMPLEMENTADO E TESTADO | — | baixo | — |
| A06.06 | Inserir símbolo: arrastar, inserção contínua, inserir o último, seletor no cursor | IMPLEMENTADO E TESTADO | — | baixo | `d.insert_last_element` `d.show_element_picker` |
| A06.07 | Atualizar e recarregar elementos a partir da coleção | IMPLEMENTADO E TESTADO | — | médio | `d.update_elements_from_collections` `d.reload_element_drawings` |
| A06.08 | Substituir símbolos e selecionar símbolos iguais | AUSENTE | P2 | alto | `d.replace_symbols` `d.select_same_symbols` |
| A06.09 | Tipos de dispositivo e de peça; dispositivo genérico | AUSENTE | P3 | médio | `d.device_types` `d.part_types` `d.add_generic_device` |
| A06.10 | Detecção de símbolos duplicados na coleção | IMPLEMENTADO E TESTADO | — | baixo | — |

### A06.01 · Coleção oficial QET na biblioteca (árvore, carga sob demanda)

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Painel de elementos com a coleção oficial (9 028 .elmt).
- **Entradas/pré-condições:** —
- **Resultado esperado:** Todos os símbolos importados e desenhados com geometria fiel
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/qet-library.test.mjs` › “Bornes: orientação n/s/e/w preservada”; `tests/simulacao.test.mjs` › “V9.8/Etapa 3/Tarefa 2 biblioteca única”; `tests/simulacao.test.mjs` › “V9.2/V9.8 carregamento sob demanda”
- **Limitações:** Acervo importado de f8489ab (ver A06.02).
- **Código:** `libRows`, `qetSVG`, `qetBuildDrawer`
- **Risco / prioridade:** baixo / —

### A06.02 · Coleção oficial atualizada para qelectrotech-elements@f8489ab

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** f8489ab tem os mesmos 9 028 .elmt de 661f5e9; só thruleft.elmt e thruright.elmt mudaram (link_type terminal → junction, mesma geometria).
- **Entradas/pré-condições:** —
- **Resultado esperado:** Biblioteca igual à fonte de referência atual
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/tarefa6-l1a-colecao.test.mjs` › “L1 biblioteca de f8489ab”; `tests/tarefa6-l1a-colecao.test.mjs` › “L2 thruleft/thruright”; `tests/tarefa6-l1a-colecao.test.mjs` › “L4 projeto antigo aberto sem a coleção carregada”
- **Limitações:** O app ainda não interpreta link_type junction: os 2 símbolos passaram de PARCIAL ("borne com 3 pontos") para sem perfil de simulação (só desenho). Projeto com a definição antiga embutida mantém a dela até a coleção ser carregada antes de abri-lo.
- **Código:** `qetBehaviorOf`
- **Risco / prioridade:** baixo / —

### A06.03 · Busca, favoritos e recentes

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Busca no painel de elementos.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Busca sem acento e por nome traduzido; favoritos e recentes persistentes
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.2 busca: índice único”; `tests/simulacao.test.mjs` › “V9.2 favoritos: estrela guarda”
- **Limitações:** —
- **Código:** `qetSearch`
- **Risco / prioridade:** baixo / —

### A06.04 · Coleção do usuário (Meus símbolos) com pastas

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Coleção pessoal com pastas: criar, renomear, excluir, arrastar elementos, editar nomes de categoria.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Organização livre persistente
- **Atalhos:** QET — · VoltAcademy Botão direito no símbolo ou na pasta; arrastar símbolo sobre a pasta; ✎ e 🗑 na pasta
- **Evidência:** `tests/etapa8-editor-avancado.test.mjs` › “Etapa 8-9 editor de símbolos”; `tests/simulacao.test.mjs` › “V9.4 biblioteca do usuário persistente no navegador”; `tests/tarefa6-l1d-pastas.test.mjs` › “D1 pasta antiga (formato da Etapa 8”; `tests/tarefa6-l1d-pastas.test.mjs` › “D2 "+ Nova pasta" cria pasta vazia”; `tests/tarefa6-l1d-pastas.test.mjs` › “D3 botão direito em símbolo de Meus”; `tests/tarefa6-l1d-pastas.test.mjs` › “D4 arrastar símbolo de Meus sobre uma pasta”; `tests/tarefa6-l1d-pastas.test.mjs` › “D5 ✎ renomeia a pasta”; `tests/tarefa6-l1d-pastas.test.mjs` › “D6 excluir pasta”; `tests/tarefa6-l1d-pastas.test.mjs` › “D7 após recarregar”
- **Limitações:** Um nível de pastas (sem subpastas) e nome da pasta em um só idioma; pastas e símbolos ficam guardados neste navegador (va.qet.user, va.qet.user.folders, va.qet.user.folderList), não num diretório de arquivos como no QET; o projeto continua levando a definição dos símbolos usados.
- **Código:** `libUserRows`, `createFolder`, `renameFolder`, `deleteFolder`, `moveSymbol`, `ufMoveDialog`, `ufDropTarget` · ações `usym.move`, `usym.root`, `usym.newfolder`, `ufolder.rename`, `ufolder.del`
- **Risco / prioridade:** baixo / —

### A06.05 · Coleção embutida no projeto

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Coleção do projeto com as definições usadas.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Projeto reabre sem a biblioteca
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.2 projeto: símbolos usados gravados no arquivo”; `tests/simulacao.test.mjs` › “V9.2 arquivo sem a definição”
- **Limitações:** —
- **Código:** `qetUsedDefs`
- **Risco / prioridade:** baixo / —

### A06.06 · Inserir símbolo: arrastar, inserção contínua, inserir o último, seletor no cursor

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Arrastar do painel; A insere o último elemento; Insert abre o seletor no cursor.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Inserção rápida com TAG automática e desfazer
- **Atalhos:** QET `A`, `Insert` · VoltAcademy A, Insert, clique contínuo, Esc
- **Evidência:** `tests/simulacao.test.mjs` › “Biblioteca: arrastar e soltar na folha insere”; `tests/simulacao.test.mjs` › “Inserção contínua: não abre Propriedades”; `tests/tarefa6-l1c-inserir.test.mjs` › “C2 Insert abre o seletor junto do cursor”; `tests/tarefa6-l1c-inserir.test.mjs` › “C3 A arma "inserir bobina"”; `tests/tarefa6-l1c-inserir.test.mjs` › “C5 o seletor acha e insere um símbolo da coleção”
- **Limitações:** O último símbolo vale para a sessão; numa página nova, A usa o último recente gravado. O seletor lista recentes e favoritos sem busca, e até 30 resultados com busca.
- **Código:** `addComp`, `insertLast`, `pickerOpen`, `pickerChoose` · ações `sheet.insertlast`, `sheet.picker`
- **Risco / prioridade:** baixo / —

### A06.07 · Atualizar e recarregar elementos a partir da coleção

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Atualiza as definições embutidas pelas da coleção; recarrega desenhos.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Projeto antigo recebe a definição atual do símbolo
- **Atalhos:** QET — · VoltAcademy Projeto › Atualizar símbolos a partir da coleção… (também no menu de contexto da folha)
- **Evidência:** `tests/tarefa6-l2d-atualizar.test.mjs` › “U1 o projeto aberto usa as definições embutidas”; `tests/tarefa6-l2d-atualizar.test.mjs` › “U2 menu Projeto”; `tests/tarefa6-l2d-atualizar.test.mjs` › “U3 símbolo cujo borne com condutor”; `tests/tarefa6-l2d-atualizar.test.mjs` › “U4 atualizar troca as definições”; `tests/tarefa6-l2d-atualizar.test.mjs` › “U5 condutores continuam nos mesmos bornes”; `tests/tarefa6-l2d-atualizar.test.mjs` › “U6 a simulação do circuito”; `tests/tarefa6-l2d-atualizar.test.mjs` › “U7 o arquivo salvo”; `tests/tarefa6-l2d-atualizar.test.mjs` › “U8 desfazer volta”; `tests/tarefa6-l2d-atualizar.test.mjs` › “U10 casamento de bornes”
- **Limitações:** Compara e troca a definição embutida pela da coleção do app (a coleção f8489ab que acompanha o VoltAcademy). Bornes casados por uuid, nome único ou mesma posição; borne em uso sem correspondência bloqueia o símbolo. Símbolos do usuário e de fora da coleção não mudam. "Recarregar desenhos" do QET está coberto pela mesma troca (não há comando separado).
- **Código:** `symUpdatePlan`, `symUpdateApply`, `symUpdateDialog`, `symTermMap`, `symCollectionDefs` · ações `proj.symupdate`
- **Risco / prioridade:** médio / —

### A06.08 · Substituir símbolos e selecionar símbolos iguais

- **Estado:** AUSENTE
- **QET observado:** Troca os símbolos selecionados por outro da coleção mantendo textos e ligações; seleciona todos do mesmo tipo.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Troca em lote preservando TAG, informações e condutores
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** —
- **Limitações:** —
- **Código:** —
- **Risco / prioridade:** alto / P2

### A06.09 · Tipos de dispositivo e de peça; dispositivo genérico

- **Estado:** AUSENTE
- **QET observado:** Gerencia tipos de dispositivo do projeto/biblioteca, lista peças sem tipo, cria caixa genérica com bornes.
- **Entradas/pré-condições:** —
- **Resultado esperado:** —
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** —
- **Limitações:** O VoltAcademy classifica por perfil de comportamento de simulação (V9.5/Etapa 6), que não é o tipo de dispositivo do QET.
- **Código:** —
- **Risco / prioridade:** médio / P3

### A06.10 · Detecção de símbolos duplicados na coleção

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Sem ação própria.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Duplicatas marcadas, não removidas
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.2 duplicatas: detectadas”
- **Limitações:** —
- **Código:** —
- **Risco / prioridade:** baixo / —

## 7. Criação/edição de símbolos e bornes

| id | Recurso no VoltAcademy | Estado | Prior. | Risco | Ações QET |
|---|---|---|---|---|---|
| A07.01 | Editor de símbolos: primitivas, bornes e textos | IMPLEMENTADO E TESTADO | — | baixo | `elementeditor.new` `elementeditor.save` |
| A07.02 | Editor de símbolos: girar, espelhar, escalar | PARCIAL | P3 | baixo | `elementeditor.rotate` `elementeditor.rotate_fine` `elementeditor.mirror` `elementeditor.flip` `elementeditor.scale_element` |
| A07.03 | Editor de símbolos: seleção e área de transferência | PARCIAL | P3 | baixo | `elementeditor.copy` `elementeditor.cut` `elementeditor.paste` `elementeditor.paste_in_area` `elementeditor.delete` `elementeditor.select_all` `elementeditor.deselect_all` `elementeditor.revert_selection` |
| A07.04 | Editor de símbolos: desfazer/refazer | PARCIAL | P2 | médio | `elementeditor.undo` `elementeditor.redo` |
| A07.05 | Editor de símbolos: nome, informações e autor | PARCIAL | P3 | baixo | `elementeditor.edit_names` `elementeditor.edit_author` |
| A07.06 | Editor de símbolos: abrir, abrir arquivo, salvar em arquivo, fechar | IMPLEMENTADO E TESTADO | — | baixo | `elementeditor.open` `elementeditor.open_from_file` `elementeditor.save_as_file` `elementeditor.quit` |
| A07.07 | Editor de símbolos: zoom | AUSENTE | P3 | baixo | `elementeditor.zoom_in` `elementeditor.zoom_out` `elementeditor.zoom_fit_best` `elementeditor.zoom_original` |
| A07.08 | Editor de símbolos: moldura de fundo, quadro de seleção, ponto de inserção, trena | AUSENTE | P3 | baixo | `elementeditor.toggle_background_frame` `elementeditor.configure_background_frame` `elementeditor.selection_frame` `elementeditor.set_origin` `elementeditor.tape_measure` |
| A07.09 | Bornes: geometria e orientação | IMPLEMENTADO E TESTADO | — | baixo | — |
| A07.10 | Informações do elemento (por instância) | PARCIAL | P3 | baixo | `d.paste_element_info` |

### A07.01 · Editor de símbolos: primitivas, bornes e textos

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Editor de elementos: linha, retângulo, elipse, arco, polígono, texto, texto dinâmico, borne.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Símbolo válido salvo e inserível
- **Atalhos:** QET `padrão:New`, `padrão:Save` · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.4 editor de símbolos: desenha”; `tests/etapa8-editor-avancado.test.mjs` › “Etapa 8-9 editor de símbolos: verificação impede”
- **Limitações:** —
- **Código:** `symbolEditor`, `seSave`, `seCheck`
- **Risco / prioridade:** baixo / —

### A07.02 · Editor de símbolos: girar, espelhar, escalar

- **Estado:** PARCIAL
- **QET observado:** Girar (Espaço), girar fino (Ctrl+Espaço), espelhar (M), virar (F), escalar.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Transformações exatas e reversíveis
- **Atalhos:** QET `Space`, `Ctrl+Space`, `M`, `F` · VoltAcademy —
- **Evidência:** `tests/etapa8-editor-avancado.test.mjs` › “Etapa 8-8 símbolo inteiro: girar 4× e espelhar 2×”
- **Limitações:** Símbolo inteiro em passos de 90° e espelho; sem giro fino nem atalhos Espaço/M/F no editor.
- **Código:** `seRotate`, `seMirror`, `seScale`
- **Risco / prioridade:** baixo / P3

### A07.03 · Editor de símbolos: seleção e área de transferência

- **Estado:** PARCIAL
- **QET observado:** Copiar, recortar, colar, colar na área, excluir (Delete/Backspace), selecionar tudo/nada, inverter seleção.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Edição de primitivas como no editor de esquemas
- **Atalhos:** QET `padrão:Copy`, `padrão:Cut`, `padrão:Paste`, `Ctrl+Shift+V`, `Backspace`, `Delete`, `padrão:SelectAll`, `Ctrl+Shift+A`, `Ctrl+I` · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.4 editor de símbolos: Delete remove a seleção”
- **Limitações:** Só excluir a primitiva selecionada; sem copiar/colar, seleção múltipla ou inverter.
- **Código:** `seDelete`
- **Risco / prioridade:** baixo / P3

### A07.04 · Editor de símbolos: desfazer/refazer

- **Estado:** PARCIAL
- **QET observado:** Pilha de desfazer completa no editor de elementos.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Cada edição é um passo
- **Atalhos:** QET `padrão:Undo`, `padrão:Redo` · VoltAcademy —
- **Evidência:** —
- **Limitações:** Botão ↶ remove só a última forma; sem refazer. Nenhum teste automático cobre.
- **Código:** `symbolEditor`
- **Risco / prioridade:** médio / P2

### A07.05 · Editor de símbolos: nome, informações e autor

- **Estado:** PARCIAL
- **QET observado:** Editar nomes multilíngues, informações e autor (Ctrl+E, Ctrl+Y).
- **Entradas/pré-condições:** —
- **Resultado esperado:** Metadados do símbolo gravados no .elmt
- **Atalhos:** QET `Ctrl+E`, `Ctrl+Y` · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.4 símbolo salvo em Meus símbolos”
- **Limitações:** Nome, prefixo, fabricante, referência e tipo de vínculo; sem nomes multilíngues nem autor.
- **Código:** —
- **Risco / prioridade:** baixo / P3

### A07.06 · Editor de símbolos: abrir, abrir arquivo, salvar em arquivo, fechar

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Abrir da coleção, abrir .elmt (Ctrl+Shift+O), salvar em arquivo (Ctrl+Shift+S), fechar (Ctrl+W/Ctrl+Q).
- **Entradas/pré-condições:** —
- **Resultado esperado:** Ida e volta do .elmt sem perda
- **Atalhos:** QET `padrão:Open`, `Ctrl+Shift+O`, `Ctrl+Shift+S`, `Ctrl+W`, `Ctrl+Q` · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.4 ELMT: exportar e reler preserva a definição”; `tests/simulacao.test.mjs` › “V9.4 ELMT inválido é recusado”
- **Limitações:** Ctrl+W/Ctrl+Q são do navegador; fechar é pelo botão/Esc.
- **Código:** `importELMTFiles`, `exportELMT`, `elmtToDef`
- **Risco / prioridade:** baixo / —

### A07.07 · Editor de símbolos: zoom

- **Estado:** AUSENTE
- **QET observado:** Ampliar, reduzir, ajustar (Ctrl+9), tamanho real (Ctrl+0).
- **Entradas/pré-condições:** —
- **Resultado esperado:** Zoom do desenho do símbolo
- **Atalhos:** QET `padrão:ZoomIn`, `padrão:ZoomOut`, `Ctrl+9`, `Ctrl+0` · VoltAcademy —
- **Evidência:** —
- **Limitações:** Tela do editor em escala fixa.
- **Código:** —
- **Risco / prioridade:** baixo / P3

### A07.08 · Editor de símbolos: moldura de fundo, quadro de seleção, ponto de inserção, trena

- **Estado:** AUSENTE
- **QET observado:** Mostrar/configurar moldura de fundo; quadro de clique; definir ponto de inserção; medir distâncias e ângulos.
- **Entradas/pré-condições:** —
- **Resultado esperado:** —
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** —
- **Limitações:** Ponto de inserção = origem do .elmt importado; sem edição.
- **Código:** —
- **Risco / prioridade:** baixo / P3

### A07.09 · Bornes: geometria e orientação

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Bornes com orientação n/s/e/w e nome.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Posição e orientação idênticas ao .elmt
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/qet-library.test.mjs` › “Bornes: orientação n/s/e/w preservada”; `tests/etapa8-editor-avancado.test.mjs` › “Etapa 8-4 bornes e ligações”
- **Limitações:** —
- **Código:** `termPos`
- **Risco / prioridade:** baixo / —

### A07.10 · Informações do elemento (por instância)

- **Estado:** PARCIAL
- **QET observado:** Informações (label, função, fabricante, referência, local…) editáveis; colar informações de outro elemento.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Editar, incluir e exportar informações
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/etapa8-editor-avancado.test.mjs` › “Etapa 8-2 informações do elemento”
- **Limitações:** Sem "colar informações do elemento".
- **Código:** `advOpen`, `advApply` · ações `comp.adv`
- **Risco / prioridade:** baixo / P3

## 8. Condutores, roteamento, alças, estilo, cor, função, potencial e cabos

| id | Recurso no VoltAcademy | Estado | Prior. | Risco | Ações QET |
|---|---|---|---|---|---|
| A08.01 | Condutor entre bornes: traçado, alças, refazer trajetória | IMPLEMENTADO E TESTADO | — | baixo | `d.conductor_reset` |
| A08.02 | Propriedades do condutor: número, cor, seção, estilo | IMPLEMENTADO E TESTADO | P2 | baixo | — |
| A08.03 | Ligar bornes alinhados / barramento | PARCIAL | P3 | baixo | `d.connect_aligned` `d.auto_conductor` `d.auto_break_conductor` |
| A08.04 | Selecionar todos os condutores | IMPLEMENTADO E TESTADO | — | baixo | `d.select_all_conductors` |
| A08.05 | Cabos (agrupamento de condutores) | PARCIAL | P2 | alto | `d.add_cable` |
| A08.06 | Pontes entre bornes | AUSENTE | P2 | alto | `d.add_bridge` `d.bridges_join_potential` |

### A08.01 · Condutor entre bornes: traçado, alças, refazer trajetória

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Condutor com dobras e alças; Ctrl+K redefine o trajeto.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Trajeto ortogonal; alça move o trecho mantendo os bornes
- **Atalhos:** QET `Ctrl+K` · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “Fio: arrastar a alça reposiciona o trecho”; `tests/simulacao.test.mjs` › “V9.8 menu de contexto do condutor”
- **Limitações:** Sem atalho Ctrl+K (Ctrl+K é do navegador em alguns sistemas).
- **Código:** `routeAuto`, `wirePoints` · ações `wire.route`, `wire.del`
- **Risco / prioridade:** baixo / —

### A08.02 · Propriedades do condutor: número, cor, seção, estilo

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Cor, bicolor, seção, estilo do traço, tamanho do texto, função, protocolo de tensão.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Editar e desenhar todas as propriedades
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “Fio: duplo clique abre o editor com bitola”; `tests/etapa7-editor-qet.test.mjs` › “Etapa 7-2 condutor: função e protocolo”; `tests/tarefa6-l3a-condutores.test.mjs` › “C2 bicolor desenha a segunda cor”; `tests/tarefa6-l3a-condutores.test.mjs` › “C6 ida e volta .qet sem perda”
- **Limitações:** Bicolor e estilo do traço (tracejado, traço-ponto) são editados nos atributos QET do editor avançado (sem controle visual dedicado) e desenhados na tela, SVG, imagem e PDF. O QET só tem esses dois estilos de linha para condutores.
- **Código:** `openWireDialog`, `wireProps`, `wireStyleOf` · ações `wire.props`, `wire.no`, `wire.adv`
- **Risco / prioridade:** baixo / P2

### A08.03 · Ligar bornes alinhados / barramento

- **Estado:** PARCIAL
- **QET observado:** Ligar automaticamente os bornes livres alinhados da folha; criação/quebra automática de condutores.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Ligações sem duplicar nem misturar fases
- **Atalhos:** QET — · VoltAcademy Alt+W (alinhamento), Shift+W (barramento)
- **Evidência:** `tests/simulacao.test.mjs` › “Alinhamento: três polos geram três redes”; `tests/simulacao.test.mjs` › “Atalhos: W fio, Shift+W barramento, Alt+W alinhamento”
- **Limitações:** Sem quebra automática de condutores.
- **Código:** `wireBetween`
- **Risco / prioridade:** baixo / P3

### A08.04 · Selecionar todos os condutores

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Seleciona só os condutores da folha.
- **Entradas/pré-condições:** —
- **Resultado esperado:** —
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/etapa7-editor-qet.test.mjs` › “Etapa 7-3 filtro de seleção”
- **Limitações:** Feito pelo filtro de seleção "Condutores" + Ctrl+A.
- **Código:** `setSelFilter` · ações `sheet.selfilter`
- **Risco / prioridade:** baixo / —

### A08.05 · Cabos (agrupamento de condutores)

- **Estado:** PARCIAL
- **QET observado:** Desenhar cabo: todo condutor cruzado vira núcleo do cabo; lista de cabos.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Cabo com núcleos, editável e listado
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/etapa7-editor-qet.test.mjs` › “Etapa 7-1 importação guarda atributos/blocos QET”
- **Limitações:** Cabos do .qet 0.200 só preservados; sem criação nem lista.
- **Código:** —
- **Risco / prioridade:** alto / P2

### A08.06 · Pontes entre bornes

- **Estado:** AUSENTE
- **QET observado:** Desenhar ponte sobre bornes; bornes em ponte compartilham o potencial.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Ponte desenhada e mesmo número de fio
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** —
- **Limitações:** —
- **Código:** —
- **Risco / prioridade:** alto / P2

## 9. Referências cruzadas e renvois

| id | Recurso no VoltAcademy | Estado | Prior. | Risco | Ações QET |
|---|---|---|---|---|---|
| A09.01 | Referência cruzada bobina ↔ contatos | IMPLEMENTADO E TESTADO | — | baixo | `d.jump_to_element` |
| A09.02 | Exibição dos contatos do relé | PARCIAL | P3 | baixo | `d.contact_display` |
| A09.03 | Renvois de folio (entrada/saída) | IMPLEMENTADO E TESTADO | P2 | baixo | `d.place_report_incoming` `d.place_report_outgoing` `d.reports` |
| A09.04 | Símbolos de ligação: junção T, canto, interrupção, ponto | PARCIAL | P3 | baixo | `d.place_tee` `d.place_tee_mirrored` `d.place_tee_branch_left` `d.place_tee_branch_right` `d.place_corner` `d.place_interruption` `d.show_as_dot` |
| A09.05 | Canal de CLP posicionado | PARCIAL | P3 | baixo | `d.place_plc_channel` |
| A09.06 | Mira de folha inteira | AUSENTE | P3 | baixo | `d.crosshair` |

### A09.01 · Referência cruzada bobina ↔ contatos

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Mestre/escravo com referência pela posição; navegar até o elemento (Ctrl+G).
- **Entradas/pré-condições:** —
- **Resultado esperado:** Referência folha.coluna+linha e salto entre bobina e contatos
- **Atalhos:** QET `Ctrl+G` · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.8 referência cruzada: a ação salta”; `tests/etapa8-editor-avancado.test.mjs` › “Etapa 8-5 referências cruzadas”; `tests/tarefa5e-autonum-folhas.test.mjs` › “E6 referência cruzada padrão”
- **Limitações:** Ctrl+G do QET é "agrupar" no VoltAcademy.
- **Código:** `xrefNext` · ações `comp.xref`
- **Risco / prioridade:** baixo / —

### A09.02 · Exibição dos contatos do relé

- **Estado:** PARCIAL
- **QET observado:** Escolhe como os contatos do relé selecionado são mostrados sob a bobina.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Tabela de contatos configurável
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.4 listas: componentes, bornes, condutores e referências cruzadas”
- **Limitações:** Referência fixa sob a bobina; sem opções de exibição.
- **Código:** —
- **Risco / prioridade:** baixo / P3

### A09.03 · Renvois de folio (entrada/saída)

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Renvoi de folio entrante/saínte com ligação lógica e referência.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Condutor continua na outra folha com referência
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/tarefa6-l3e-renvois.test.mjs` › “E1 Colocar renvoi de saída”; `tests/tarefa6-l3e-renvois.test.mjs` › “E3 renvois QET com rótulos diferentes”; `tests/tarefa6-l3e-renvois.test.mjs` › “E4 mesmo número de fio”; `tests/tarefa6-l3e-renvois.test.mjs` › “E6 .qet: cabos OUT/IN saem como renvois”; `tests/simulacao.test.mjs` › “Folhas: botão na folha 2 liga o motor da folha 1”
- **Limitações:** Colocar renvoi de saída/entrada (Editar); renvois QET ligados por <links_uuids> conduzem e numeram juntos em todas as famílias; cabos nativos ligam pela TAG e saem no .qet com vínculo mútuo. Renvois livres (sem vínculo no arquivo) pareiam pela TAG; renvoi nativo não se liga a renvoi QET; o comando QET "reports" (lista de renvois) não tem equivalente.
- **Código:** `insertReport`, `linkGroups`, `repLinksOf` · ações `edit.repin`, `edit.repout`
- **Risco / prioridade:** baixo / P2

### A09.04 · Símbolos de ligação: junção T, canto, interrupção, ponto

- **Estado:** PARCIAL
- **QET observado:** Colocar junção T (4 variantes), canto e ponto de interrupção; mostrar junção como ponto.
- **Entradas/pré-condições:** —
- **Resultado esperado:** —
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** —
- **Limitações:** Pontos de conexão desenhados nas redes; sem símbolos de ligação QET dedicados. Sem teste automático específico.
- **Código:** `wireNets`
- **Risco / prioridade:** baixo / P3

### A09.05 · Canal de CLP posicionado

- **Estado:** PARCIAL
- **QET observado:** Coloca o símbolo do canal de uma entrada livre de cartão de CLP.
- **Entradas/pré-condições:** —
- **Resultado esperado:** —
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “PDF: seções opcionais do CLP”
- **Limitações:** Mapa de E/S e CLP próprios (simuláveis); sem colocar canal QET.
- **Código:** —
- **Risco / prioridade:** baixo / P3

### A09.06 · Mira de folha inteira

- **Estado:** AUSENTE
- **QET observado:** Duas linhas cruzando a folha sob o mouse.
- **Entradas/pré-condições:** —
- **Resultado esperado:** —
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** —
- **Limitações:** Guias inteligentes só ao mover componentes.
- **Código:** —
- **Risco / prioridade:** baixo / P3

## 10. Textos estáticos/dinâmicos, variáveis e grupos

| id | Recurso no VoltAcademy | Estado | Prior. | Risco | Ações QET |
|---|---|---|---|---|---|
| A10.01 | TAG do componente: editar, mover, ocultar, restaurar | IMPLEMENTADO E TESTADO | — | baixo | `d.reset_symbol_texts` `d.place_symbol_texts` |
| A10.02 | Textos dinâmicos do elemento | IMPLEMENTADO E TESTADO | P2 | médio | — |
| A10.03 | Grupos de textos | PARCIAL | P3 | baixo | `d.group_selected_texts` |
| A10.04 | Copiar/aplicar formato de texto, rich text | AUSENTE | P3 | baixo | `d.copy_text_format` `d.apply_text_format` `richtext.bold` `richtext.italic` `richtext.underline` |
| A10.05 | Afastar textos dos fios | IMPLEMENTADO E TESTADO | — | baixo | `d.text_clearance` |
| A10.06 | Orientação de textos e seleção de textos | AUSENTE | P3 | baixo | `d.rotate_texts` `d.select_all_text_fields` |
| A10.07 | Texto com destino (link para folha) | AUSENTE | P3 | baixo | `d.text_destination` |
| A10.08 | Variáveis de projeto/folha em textos | IMPLEMENTADO E TESTADO | P2 | baixo | — |

### A10.01 · TAG do componente: editar, mover, ocultar, restaurar

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Rótulo e textos do elemento; dispor textos como no símbolo.
- **Entradas/pré-condições:** —
- **Resultado esperado:** TAG legível, fora de fios, deslocamento persistente
- **Atalhos:** QET — · VoltAcademy F2
- **Evidência:** `tests/simulacao.test.mjs` › “V9.8 mover TAG”; `tests/simulacao.test.mjs` › “V9.8 rotação/espelhamento/zoom: TAGs continuam legíveis”
- **Limitações:** —
- **Código:** `qetLabelRect` · ações `comp.tag`, `wire.label`, `comp.retag`
- **Risco / prioridade:** baixo / —

### A10.02 · Textos dinâmicos do elemento

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Textos dinâmicos (variáveis, informações, compostos) desenhados no esquema.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Todos os textos visíveis no diagrama
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/tarefa6-l3c-textos.test.mjs` › “D2 texto livre, informação (fabricante) e texto composto”; `tests/tarefa6-l3c-textos.test.mjs` › “D6 SVG exportado e folha usada no PDF/imagem”; `tests/etapa8-editor-avancado.test.mjs` › “Etapa 8-3 textos dinâmicos”
- **Limitações:** Textos dinâmicos do elemento (texto livre, informação e composto %{…}) desenhados no esquema na posição do QET, sempre na horizontal e legíveis; sem desvio automático de fios (o texto fica onde o QET o colocou). Grupos de textos (texts_group) não são desenhados. Ocultar pelo menu Exibir vale só para a tela; SVG/PDF sempre incluem.
- **Código:** `advTexts`, `dynTextValue`, `dynTextsOf`, `dynTextsSVG`, `qetDynValue` · ações `view.dyntext`
- **Risco / prioridade:** médio / P2

### A10.03 · Grupos de textos

- **Estado:** PARCIAL
- **QET observado:** Agrupar textos selecionados; girar grupo.
- **Entradas/pré-condições:** —
- **Resultado esperado:** —
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** —
- **Limitações:** texts_groups só preservados na ida e volta do .qet. Sem teste específico além da preservação geral.
- **Código:** —
- **Risco / prioridade:** baixo / P3

### A10.04 · Copiar/aplicar formato de texto, rich text

- **Estado:** AUSENTE
- **QET observado:** Ctrl+Alt+C / Ctrl+Alt+V; negrito, itálico, sublinhado (Ctrl+B/I/U).
- **Entradas/pré-condições:** —
- **Resultado esperado:** —
- **Atalhos:** QET `Ctrl+Alt+C`, `Ctrl+Alt+V`, `Ctrl+B`, `Ctrl+I`, `Ctrl+U` · VoltAcademy —
- **Evidência:** —
- **Limitações:** Textos livres sem formatação rica (rich text vira texto simples na importação).
- **Código:** —
- **Risco / prioridade:** baixo / P3

### A10.05 · Afastar textos dos fios

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Move os textos que estão sobre um fio, num passo de desfazer.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Nenhum texto sobre condutor
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.8 correção global”
- **Limitações:** Automático (candidatos + colisão), sem comando explícito.
- **Código:** `qetLabelRect`
- **Risco / prioridade:** baixo / —

### A10.06 · Orientação de textos e seleção de textos

- **Estado:** AUSENTE
- **QET observado:** Escolher ângulo dos textos (Ctrl+Espaço); selecionar todos os textos.
- **Entradas/pré-condições:** —
- **Resultado esperado:** —
- **Atalhos:** QET `Ctrl+Space` · VoltAcademy —
- **Evidência:** —
- **Limitações:** TAGs ficam sempre horizontais; sem seleção só de textos.
- **Código:** —
- **Risco / prioridade:** baixo / P3

### A10.07 · Texto com destino (link para folha)

- **Estado:** AUSENTE
- **QET observado:** Texto livre vira link para uma folha (Ctrl+clique abre).
- **Entradas/pré-condições:** —
- **Resultado esperado:** —
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** —
- **Limitações:** —
- **Código:** —
- **Risco / prioridade:** baixo / P3

### A10.08 · Variáveis de projeto/folha em textos

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** %{variável} em textos, cartucho e fórmulas.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Variáveis resolvidas em todos os textos
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/tarefa6-l3c-textos.test.mjs` › “D3 variáveis do projeto e da folha”; `tests/tarefa4c-variaveis-cartucho.test.mjs` › “V1 cliente, nº do desenho e instalação”
- **Limitações:** Variáveis do projeto e da folha resolvidas no cartucho, na numeração, na legenda e nos textos dinâmicos dos elementos; variável inexistente fica vazia. Fórmulas de condutor seguem o motor de numeração.
- **Código:** `dynTextValue`, `tbVars`
- **Risco / prioridade:** baixo / P2

## 11. Grade, linhas/colunas, régua, dimensões e molduras

| id | Recurso no VoltAcademy | Estado | Prior. | Risco | Ações QET |
|---|---|---|---|---|---|
| A11.01 | Adicionar/remover coluna e linha (amplia a folha) | IMPLEMENTADO E TESTADO | — | baixo | `d.add_column` `d.remove_column` `d.add_row` `d.remove_row` |
| A11.02 | Área de trabalho (célula e grade sem papel) | IMPLEMENTADO E TESTADO | — | baixo | — |
| A11.03 | Grade de desenho e passo da grade | IMPLEMENTADO E TESTADO | — | baixo | `d.draw_grid` `d.grid_step_fine` `d.grid_step_medium` `d.grid_step_coarse` |
| A11.04 | Encaixe na grade | IMPLEMENTADO E TESTADO | — | baixo | `d.grid_snap` `d.snap_selection_to_grid` |
| A11.05 | Réguas e quadro de referência | IMPLEMENTADO E TESTADO | — | baixo | `d.cell_rulers` `d.cell_lines` |
| A11.06 | Zoom e enquadramento | PARCIAL | P2 | baixo | `d.zoom_in` `d.zoom_out` `d.zoom_fit` `d.zoom_content` `d.zoom_reset` `d.center_on_cursor` |
| A11.07 | Guias | PARCIAL | P3 | baixo | `d.draw_guides` |
| A11.08 | Cotas (linear e em cadeia) | AUSENTE | P3 | baixo | `d.add_dimension_linear` `d.add_dimension_chain` |
| A11.09 | Camadas do desenho livre | AUSENTE | P3 | baixo | `d.layers` |

### A11.01 · Adicionar/remover coluna e linha (amplia a folha)

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Editar › Linhas e colunas: a folha cresce/encolhe uma célula.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Folha cresce exatamente uma célula; nada se move
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/etapa1-ampliacao-folha.test.mjs` › “A1 adicionar coluna aumenta a largura”; `tests/simulacao.test.mjs` › “V9.8 adicionar/remover coluna e linha”; `tests/v5-ajuste-folha.test.mjs` › “F13”
- **Limitações:** —
- **Código:** `sheetResizeCheck`, `sheetZones` · ações `sheet.addcol`, `sheet.delcol`, `sheet.addrow`, `sheet.delrow`, `sheet.fitdiagram`
- **Risco / prioridade:** baixo / —

### A11.02 · Área de trabalho (célula e grade sem papel)

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Tamanho da folha por colunas × largura e linhas × altura.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Célula constante; prévia de referências que mudam
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/tarefa3-area-trabalho.test.mjs` › “D5 aplicar: área 40×47 mm”; `tests/tarefa3-area-trabalho.test.mjs` › “E4 .qet: colsize = célula”
- **Limitações:** —
- **Código:** `areaDialog`, `sheetAreaOf` · ações `sheet.area`
- **Risco / prioridade:** baixo / —

### A11.03 · Grade de desenho e passo da grade

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Mostrar grade; passos fino/médio/grosso (Ctrl+Alt+1/2/3).
- **Entradas/pré-condições:** —
- **Resultado esperado:** Grade visível e passo escolhido
- **Atalhos:** QET `Ctrl+Alt+1`, `Ctrl+Alt+2`, `Ctrl+Alt+3` · VoltAcademy Ctrl+Alt+1 / 2 / 3 (grade fina 5 / média 10 / grossa 20) · Exibir › Grade fina/média/grossa · menu de contexto da folha
- **Evidência:** `tests/simulacao.test.mjs` › “V9.8 legenda usa variáveis”; `tests/tarefa6-l2b-grade.test.mjs` › “G1 projeto antigo abre igual”; `tests/tarefa6-l2b-grade.test.mjs` › “G2 menu Exibir tem Grade fina”; `tests/tarefa6-l2b-grade.test.mjs` › “G3 Ctrl+Alt+1/2/3 trocam o passo”; `tests/tarefa6-l2b-grade.test.mjs` › “G4 exportação não leva a grade exibida”; `tests/tarefa6-l2b-grade.test.mjs` › “G9 salvar/reabrir mantém o passo”; `tests/tarefa6-l2b-grade.test.mjs` › “G10 com o passo padrão”; `tests/etapa7-editor-qet.test.mjs` › “Etapa 7-5 atalhos testados tecla a tecla”
- **Limitações:** Passo por folha (campo opcional gstep 5/10; ausente = 20). O passo vale para a grade exibida e para mover textos e formas; componentes elétricos e bornes ficam sempre na grade de 20, para não romper ligações (no QET o passo vale para tudo).
- **Código:** `gridLoc`, `sheetStep`, `setGridStep`, `sheetExtra` · ações `sheet.grid`, `sheet.gfine`, `sheet.gmed`, `sheet.gcoarse`
- **Risco / prioridade:** baixo / —

### A11.04 · Encaixe na grade

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Ctrl+Shift+G liga/desliga o encaixe; alinhar seleção à grade.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Encaixe opcional; seleção volta à grade
- **Atalhos:** QET `Ctrl+Shift+G` · VoltAcademy Exibir › Encaixe na grade (sem atalho: Ctrl+Shift+G é Desagrupar) · menu de contexto do componente › Alinhar seleção à grade
- **Evidência:** `tests/tarefa6-l2b-grade.test.mjs` › “G5 com grade fina”; `tests/tarefa6-l2b-grade.test.mjs` › “G6 "Encaixe na grade" desligado”; `tests/tarefa6-l2b-grade.test.mjs` › “G7 "Alinhar seleção à grade"”; `tests/tarefa6-l2b-grade.test.mjs` › “G8 alinhar componentes fora da grade”
- **Limitações:** Encaixe liga/desliga é preferência deste navegador e só solta textos e formas; componentes elétricos continuam encaixando na grade de 20. Sem atalho de teclado (Ctrl+Shift+G já é Desagrupar no VoltAcademy).
- **Código:** `qetGridAlign`, `snapSelToGrid`, `toggleSnap`, `dragStep` · ações `sheet.snap`, `comp.snapgrid`
- **Risco / prioridade:** baixo / —

### A11.05 · Réguas e quadro de referência

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Cabeçalhos de colunas/linhas; manter cabeçalhos visíveis; mostrar limites das células.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Réguas ocultáveis por eixo; moldura
- **Atalhos:** QET — · VoltAcademy Exibir › Manter cabeçalhos visíveis · Exibir › Mostrar limites das células (também no menu de contexto da folha)
- **Evidência:** `tests/tarefa4a-grade-cartucho.test.mjs` › “R1 ocultar só a régua horizontal”; `tests/tarefa4a-grade-cartucho.test.mjs` › “R4 moldura oculta”; `tests/tarefa6-l1e-cabecalhos.test.mjs` › “E2 "Mostrar limites das células" desenha”; `tests/tarefa6-l1e-cabecalhos.test.mjs` › “E3 "Manter cabeçalhos visíveis"”; `tests/tarefa6-l1e-cabecalhos.test.mjs` › “E4 ao rolar a folha as faixas continuam”; `tests/tarefa6-l1e-cabecalhos.test.mjs` › “E5 só na tela”; `tests/tarefa6-l1e-cabecalhos.test.mjs` › “E6 ações view.cellrul/view.celllines”
- **Limitações:** Preferência de exibição deste navegador (vale para todas as folhas), não gravada no projeto; as faixas fixas usam a numeração da moldura (colunas 1…n, linhas A…), aparecem só quando a régua da folha sai da área de desenho e respeitam a régua oculta por eixo.
- **Código:** `sheetZones`, `cellLinesSVG`, `stickyRulSVG`, `viewPref` · ações `view.cellrul`, `view.celllines`
- **Risco / prioridade:** baixo / —

### A11.06 · Zoom e enquadramento

- **Estado:** PARCIAL
- **QET observado:** Ampliar, reduzir, ajustar (Ctrl+9), conteúdo (Ctrl+8), 100% (Ctrl+0), centrar no cursor.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Zoom sem alterar o desenho
- **Atalhos:** QET `padrão:ZoomIn`, `padrão:ZoomOut`, `Ctrl+9`, `Ctrl+8`, `Ctrl+0` · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.3 barra de status: área ativa”; `tests/simulacao.test.mjs` › “Biblioteca: abrir não muda tamanho, zoom nem posição”
- **Limitações:** Roda, pinça, botões ± e Enquadrar; sem atalhos Ctrl+8/9/0, zoom no conteúdo ou centrar no cursor.
- **Código:** `zoomAt`, `fit` · ações `sheet.fit`
- **Risco / prioridade:** baixo / P2

### A11.07 · Guias

- **Estado:** PARCIAL
- **QET observado:** Mostrar/ocultar guias.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Guias de alinhamento
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “Guias: aparecem ao mover um componente”
- **Limitações:** Guias inteligentes temporárias ao mover; sem guias fixas.
- **Código:** —
- **Risco / prioridade:** baixo / P3

### A11.08 · Cotas (linear e em cadeia)

- **Estado:** AUSENTE
- **QET observado:** Adicionar cota linear e cota em cadeia.
- **Entradas/pré-condições:** —
- **Resultado esperado:** —
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** —
- **Limitações:** —
- **Código:** —
- **Risco / prioridade:** baixo / P3

### A11.09 · Camadas do desenho livre

- **Estado:** AUSENTE
- **QET observado:** Mostrar/ocultar camadas e seus grupos.
- **Entradas/pré-condições:** —
- **Resultado esperado:** —
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** —
- **Limitações:** —
- **Código:** —
- **Risco / prioridade:** baixo / P3

## 12. Cartuchos e editor de modelos

| id | Recurso no VoltAcademy | Estado | Prior. | Risco | Ações QET |
|---|---|---|---|---|---|
| A12.01 | Modelos de cartucho (galeria, trocar por folha) | IMPLEMENTADO E TESTADO | — | baixo | — |
| A12.02 | Posição, tamanho e margens do cartucho | IMPLEMENTADO E TESTADO | — | baixo | — |
| A12.03 | Editor de modelos de cartucho | IMPLEMENTADO E TESTADO | — | baixo | `titleblockeditor.merge_cells` `titleblockeditor.split_cell` `titleblockeditor.format_cells` `titleblockeditor.edit_logos` `titleblockeditor.edit_info` `titleblockeditor.undo` `titleblockeditor.redo` `titleblockeditor.copy` `titleblockeditor.cut` `titleblockeditor.paste` `titleblockeditor.zoom_in` `titleblockeditor.zoom_out` `titleblockeditor.zoom_fit` `titleblockeditor.zoom_reset` `titleblockeditor.new` `titleblockeditor.save` `titleblockeditor.quit` |
| A12.04 | Abrir/exportar .titleblock | IMPLEMENTADO E TESTADO | — | baixo | `titleblockeditor.open` `titleblockeditor.open_from_file` `titleblockeditor.save_as_file` |
| A12.05 | Novo projeto a partir de modelo | IMPLEMENTADO E TESTADO | — | baixo | `d.new_from_template` |

### A12.01 · Modelos de cartucho (galeria, trocar por folha)

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Modelos .titleblock da coleção e do projeto aplicados por folha.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Modelo desenhado com variáveis; desfazer
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/tarefa4b-modelos-cartucho.test.mjs` › “G1 galeria com 8 modelos reais”; `tests/tarefa4b-modelos-cartucho.test.mjs` › “T1 trocar para”
- **Limitações:** —
- **Código:** `sheetModelDialog`, `sheetModelApply`, `tbRenderSVG` · ações `sheet.model`
- **Risco / prioridade:** baixo / —

### A12.02 · Posição, tamanho e margens do cartucho

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Cartucho no rodapé ou à direita.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Sem cobrir componentes
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/tarefa4a-grade-cartucho.test.mjs` › “C2 faixa lateral 60 mm”; `tests/tarefa4a-grade-cartucho.test.mjs` › “C1 cartucho lateral de 400 mm”
- **Limitações:** —
- **Código:** `sheetTbOf`
- **Risco / prioridade:** baixo / —

### A12.03 · Editor de modelos de cartucho

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Editor de modelos: mesclar/dividir células, formatar texto, logotipos, informações extras, desfazer, zoom.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Edição de grade e conteúdo com histórico
- **Atalhos:** QET `Ctrl+J`, `Ctrl+K`, `Ctrl+T`, `Ctrl+Y`, `padrão:Undo`, `padrão:Redo`, `padrão:Copy`, `padrão:Cut`, `padrão:Paste`, `padrão:ZoomIn`, `padrão:ZoomOut`, `Ctrl+9`, `Ctrl+0`, `padrão:New`, `padrão:Save`, `Ctrl+Q` · VoltAcademy —
- **Evidência:** `tests/tarefa4d-editor-cartucho.test.mjs` › “E2 Mesclar pelo botão”; `tests/tarefa4d-editor-cartucho.test.mjs` › “E3 Ctrl+Z / Ctrl+Y no editor”; `tests/tarefa4d-editor-cartucho.test.mjs` › “L1 adicionar logotipo”; `tests/tarefa4d-editor-cartucho.test.mjs` › “Z1 zoom”
- **Limitações:** Formatação de célula: alinhamento horizontal/vertical, tamanho em px e negrito; sem família de fonte.
- **Código:** `tbeOpen`, `tbMerge`, `tbSplit`, `tbeSave` · ações `sheet.tbedit`
- **Risco / prioridade:** baixo / —

### A12.04 · Abrir/exportar .titleblock

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Abrir de arquivo (Ctrl+Shift+O), salvar em arquivo (Ctrl+Shift+S).
- **Entradas/pré-condições:** —
- **Resultado esperado:** Ida e volta sem perda; XML seguro
- **Atalhos:** QET `padrão:Open`, `Ctrl+Shift+O`, `Ctrl+Shift+S` · VoltAcademy —
- **Evidência:** `tests/tarefa4e-titleblock-qet.test.mjs` › “U1 editor”; `tests/tarefa4e-titleblock-qet.test.mjs` › “U3 “Exportar .titleblock””; `tests/tarefa4e-titleblock-qet.test.mjs` › “R4 recusa arquivo”
- **Limitações:** —
- **Código:** `tbParseTitleblock`, `tbToTitleblock`, `tbeImportFile`
- **Risco / prioridade:** baixo / —

### A12.05 · Novo projeto a partir de modelo

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Cria projeto de um modelo: folhas, cartucho, numeração.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Projeto novo com cartucho escolhido
- **Atalhos:** QET — · VoltAcademy Novo projeto › "A partir de um projeto-modelo…"; menu Projeto › "Novo projeto a partir de modelo…"
- **Evidência:** `tests/tarefa4b-modelos-cartucho.test.mjs` › “G2 criar projeto com”; `tests/tarefa6-l2a-modelo.test.mjs` › “M1 "A partir de um projeto-modelo…"”; `tests/tarefa6-l2a-modelo.test.mjs` › “M2 regras de numeração copiadas”; `tests/tarefa6-l2a-modelo.test.mjs` › “M3 o projeto novo não fica ligado ao modelo”; `tests/tarefa6-l2a-modelo.test.mjs` › “M4 menu Projeto”; `tests/tarefa6-l2a-modelo.test.mjs` › “M5 arquivo .voltacademy como modelo”
- **Limitações:** Modelo = projeto aberto, exemplo ou arquivo .voltacademy/.json (não um arquivo .qet nem uma pasta de modelos); componentes e condutores copiados só se marcado; revisões, status de obra, vínculo de aplicação e dados de preservação .qet não são copiados.
- **Código:** `projectFromModel`, `modelProjectDialog`, `anFresh`
- **Risco / prioridade:** baixo / —

## 13. Numeração automática e regras

| id | Recurso no VoltAcademy | Estado | Prior. | Risco | Ações QET |
|---|---|---|---|---|---|
| A13.01 | Regras de numeração (condutor, elemento, folha) | IMPLEMENTADO E TESTADO | — | baixo | `autonum.configure` |
| A13.02 | Numerar condutores por regra/fórmula | IMPLEMENTADO E TESTADO | — | baixo | `d.wire_number_pattern` |
| A13.03 | Numerar elementos (TAGs) e folhas | IMPLEMENTADO E TESTADO | — | baixo | — |
| A13.04 | Regras de numeração no .qet | IMPLEMENTADO E TESTADO | — | baixo | — |
| A13.05 | Numeração automática de bornes | IMPLEMENTADO E TESTADO | — | médio | `d.terminal_numbering` |

### A13.01 · Regras de numeração (condutor, elemento, folha)

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Gerenciador de autonumeração (Ctrl+Shift+P) e painel de numeração.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Regras com partes, máscara e contador; desfazer
- **Atalhos:** QET `Ctrl+Shift+P` · VoltAcademy —
- **Evidência:** `tests/tarefa5b-autonum-painel.test.mjs` › “B5 nova regra”; `tests/tarefa5a-autonum-motor.test.mjs` › “A7 fórmula”
- **Limitações:** Sem atalho Ctrl+Shift+P (menu Projeto › Regras de numeração).
- **Código:** `anManager`, `anFormula`, `anPanelHTML`
- **Risco / prioridade:** baixo / —

### A13.02 · Numerar condutores por regra/fórmula

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Números de fio por padrão; renumerar.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Prévia antes→depois; congelados mantidos
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/tarefa5c-autonum-condutores.test.mjs` › “C2 regra”; `tests/tarefa5c-autonum-condutores.test.mjs` › “C11”
- **Limitações:** —
- **Código:** `anRenumberWires`, `anWireAuto`, `anUnnumbered`
- **Risco / prioridade:** baixo / —

### A13.03 · Numerar elementos (TAGs) e folhas

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Autonumeração de elementos e folios.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Prévia; congelados e fora do padrão mantidos
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/tarefa5d-autonum-elementos.test.mjs` › “D2 regra”; `tests/tarefa5e-autonum-folhas.test.mjs` › “E2 Numerar folhas”
- **Limitações:** —
- **Código:** `anRenumberTags`, `anRenumberFolios`
- **Risco / prioridade:** baixo / —

### A13.04 · Regras de numeração no .qet

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Blocos conductors/element/folio_autonums e conductorAutonum por folha.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Ida e volta idêntica; QET 0.9 abre e mostra a regra em uso
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/tarefa5f-autonum-qet.test.mjs` › “F3 sem alteração”; `tests/tarefa5f-autonum-qet.test.mjs` › “F10 exportação escreve conductorAutonum”
- **Limitações:** —
- **Código:** `anQetImport`, `anQetDiagramAttrs`
- **Risco / prioridade:** baixo / —

### A13.05 · Numeração automática de bornes

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Numeração > Numeração automática de bornes.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Bornes numerados por régua
- **Atalhos:** QET — · VoltAcademy Projeto › Numerar bornes… (também no menu de contexto da folha)
- **Evidência:** `tests/tarefa6-l2c-bornes.test.mjs` › “N1 "Numerar bornes…" no menu Projeto”; `tests/tarefa6-l2c-bornes.test.mjs` › “N2 prévia antes → depois por régua”; `tests/tarefa6-l2c-bornes.test.mjs` › “N3 Ctrl+Z desfaz toda a numeração”; `tests/tarefa6-l2c-bornes.test.mjs` › “N4 prioridade ao eixo Y”; `tests/tarefa6-l2c-bornes.test.mjs` › “N5 "Só os sem número"”; `tests/tarefa6-l2c-bornes.test.mjs` › “N6 alfanumérica”; `tests/tarefa6-l2c-bornes.test.mjs` › “N7 desmarcar a régua X2”; `tests/tarefa6-l2c-bornes.test.mjs` › “N8 a mesma TAG de borne”; `tests/tarefa6-l2c-bornes.test.mjs` › “N9 exportação .qet leva a numeração”; `tests/tarefa6-l2c-bornes.test.mjs` › “N10 exemplo/exercício bloqueia”
- **Limitações:** Como no QElectroTech, só numera bornes de régua com TAG no formato régua:número (ex. X1:3); TAG sem ":" e bornes congelados ficam como estão. A ordem é folha → eixo prioritário → outro eixo. Bornes de vários níveis contam como um borne. Opções gravadas no campo opcional doc.autonum.term.
- **Código:** `tnPlan`, `tnApply`, `tnDialog`, `tnSan`, `isTermBlock` · ações `sheet.termnum`
- **Risco / prioridade:** médio / —

## 14. Formas, imagens, tabelas e anotações

| id | Recurso no VoltAcademy | Estado | Prior. | Risco | Ações QET |
|---|---|---|---|---|---|
| A14.01 | Anotações: texto, retângulo, elipse, linha | IMPLEMENTADO E TESTADO | — | baixo | `d.add_text` `d.add_rectangle` `d.add_ellipse` `d.add_line` |
| A14.02 | Polígono, curva, arco, concordância | AUSENTE | P3 | baixo | `d.add_polyline` `d.add_path` `d.add_arc` `d.add_fillet` |
| A14.03 | Imagens e página PDF na folha | PARCIAL | P3 | médio | `d.add_image` `d.add_pdf` |
| A14.04 | Caixa de estrutura (instalação, localização, prefixo) | AUSENTE | P3 | baixo | `d.add_structure_box` |

### A14.01 · Anotações: texto, retângulo, elipse, linha

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Adicionar campo de texto, retângulo, elipse, linha.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Inserir, editar no inspetor, girar/espelhar, exportar
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.4 anotações (texto, retângulo, elipse, linha)”
- **Limitações:** —
- **Código:** `insertAnnotation`, `annInspectorHTML`
- **Risco / prioridade:** baixo / —

### A14.02 · Polígono, curva, arco, concordância

- **Estado:** AUSENTE
- **QET observado:** Adicionar polilinha, curva Bézier, arco; arredondar canto entre linhas.
- **Entradas/pré-condições:** —
- **Resultado esperado:** —
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** —
- **Limitações:** Polygon/Path do .qet só preservados.
- **Código:** —
- **Risco / prioridade:** baixo / P3

### A14.03 · Imagens e página PDF na folha

- **Estado:** PARCIAL
- **QET observado:** Adicionar imagem; adicionar página PDF.
- **Entradas/pré-condições:** —
- **Resultado esperado:** —
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/etapa7-editor-qet.test.mjs` › “Etapa 7-1 importação guarda atributos/blocos QET”
- **Limitações:** Imagens do .qet preservadas e reexportadas, não desenhadas nem inseríveis; sem PDF na folha.
- **Código:** —
- **Risco / prioridade:** médio / P3

### A14.04 · Caixa de estrutura (instalação, localização, prefixo)

- **Estado:** AUSENTE
- **QET observado:** Moldura que atribui =instalação +localização aos símbolos dentro.
- **Entradas/pré-condições:** —
- **Resultado esperado:** —
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** —
- **Limitações:** —
- **Código:** —
- **Risco / prioridade:** baixo / P3

## 15. Listas, nomenclaturas, materiais e CSV

| id | Recurso no VoltAcademy | Estado | Prior. | Risco | Ações QET |
|---|---|---|---|---|---|
| A15.01 | Listas: componentes, bornes, condutores, referências cruzadas + CSV | IMPLEMENTADO E TESTADO | — | baixo | `d.csv_export` `d.export_conductor_names` `d.export_wiring_list` |
| A15.02 | Lista de materiais | IMPLEMENTADO E TESTADO | P2 | baixo | `d.manage_material_list` |
| A15.03 | Nomenclatura e sumário na folha | IMPLEMENTADO E TESTADO | P2 | baixo | `d.add_nomenclature` `d.add_summary` |
| A15.04 | Réguas de bornes (plano, gerenciador, pontes, rótulos) | PARCIAL | P2 | alto | `d.add_terminal_strip` `d.terminal_strip_dialog` `d.terminal_strip_plugin` `d.terminal_strip_bridges` `d.terminal_strip_labels` |
| A15.05 | Lista de fiação (banco) e etiquetas para impressão | AUSENTE | P3 | baixo | `d.wiring_list_view` `d.export_label_lists` |

### A15.01 · Listas: componentes, bornes, condutores, referências cruzadas + CSV

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Relatórios do projeto exportáveis em CSV/PDF; exportar CSV; nomes de fios; lista de fiação.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Tabelas atualizadas e CSV com ; e aspas
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.4 listas: componentes, bornes, condutores”; `tests/simulacao.test.mjs` › “V9.4 CSV com separador ; e aspas escapadas”; `tests/simulacao.test.mjs` › “V9.4 diálogo Listas e relatórios”
- **Limitações:** —
- **Código:** `reportsDialog`, `reportRows`, `csvOf`
- **Risco / prioridade:** baixo / —

### A15.02 · Lista de materiais

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Gerenciador da lista de materiais (ver, editar, importar, exportar).
- **Entradas/pré-condições:** —
- **Resultado esperado:** BOM por dispositivo, no PDF e nas listas
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/tarefa6-l3d-tabelas.test.mjs` › “T10 Lista de materiais: dados manuais”; `tests/tarefa6-l3d-tabelas.test.mjs` › “T12 dados manuais voltam ao abrir”; `tests/simulacao.test.mjs` › “BOM: bobina, contatos de força e auxiliares”; `tests/simulacao.test.mjs` › “BOM e Listas atualizam sozinhas”
- **Limitações:** BOM derivada do projeto, com dados manuais por grupo (reserva, observação; total = qtd + reserva) na lista e no PDF. Sem importar/exportar a lista em arquivo separado; o dado manual fica preso à chave do grupo e some da lista se o grupo mudar (continua salvo).
- **Código:** `bomCols`, `bomEditDialog`, `bomOf`, `bomxSan` · ações `proj.bomedit`
- **Risco / prioridade:** baixo / P2

### A15.03 · Nomenclatura e sumário na folha

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Insere tabela de nomenclatura e sumário numa folha.
- **Entradas/pré-condições:** —
- **Resultado esperado:** —
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/tarefa6-l3d-tabelas.test.mjs` › “T1 Inserir tabela de nomenclatura”; `tests/tarefa6-l3d-tabelas.test.mjs` › “T2 a tabela se atualiza sozinha”; `tests/tarefa6-l3d-tabelas.test.mjs` › “T3 Inserir sumário das folhas”; `tests/tarefa6-l3d-tabelas.test.mjs` › “T4 mais de 24 linhas”; `tests/tarefa6-l3d-tabelas.test.mjs` › “T7 SVG exportado contém a tabela”
- **Limitações:** Tabela de nomenclatura (TAG, descrição, local) e sumário (folha, nome, descrição) como anotação na folha, atualizada sozinha, dividida em partes de 24 linhas em folhas novas. Colunas fixas (sem escolher campos nem estilo como no QET); no .qet sai como textos estáticos e retângulo (reimporta como texto).
- **Código:** `insertTable`, `tblData`, `tblRowsAll` · ações `proj.nomtable`, `proj.sumtable`
- **Risco / prioridade:** baixo / P2

### A15.04 · Réguas de bornes (plano, gerenciador, pontes, rótulos)

- **Estado:** PARCIAL
- **QET observado:** Plano de bornes na folha, gerenciador, plugin, pontes e rótulos.
- **Entradas/pré-condições:** —
- **Resultado esperado:** —
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.4 listas: componentes, bornes”
- **Limitações:** Lista de bornes e das réguas com fio e destino; réguas QET 0.200 só preservadas; sem gerenciador, plano nem pontes.
- **Código:** —
- **Risco / prioridade:** alto / P2

### A15.05 · Lista de fiação (banco) e etiquetas para impressão

- **Estado:** AUSENTE
- **QET observado:** Vista da lista de fiação do banco; exportar etiquetas.
- **Entradas/pré-condições:** —
- **Resultado esperado:** —
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** —
- **Limitações:** —
- **Código:** —
- **Risco / prioridade:** baixo / P3

## 16. Importar/exportar .qet e .elmt

| id | Recurso no VoltAcademy | Estado | Prior. | Risco | Ações QET |
|---|---|---|---|---|---|
| A16.01 | Abrir/salvar projeto VoltAcademy | IMPLEMENTADO E TESTADO | — | baixo | `d.open_file` `d.save_file` `d.save_file_as` |
| A16.02 | Importar/exportar .qet | IMPLEMENTADO E TESTADO | — | baixo | — |
| A16.03 | Salvar cópia para QElectroTech antigo | PARCIAL | P3 | baixo | `d.save_copy_for_older` |
| A16.04 | Exportar para entrega | NÃO APLICÁVEL | — | baixo | `d.export_delivery` |
| A16.05 | Banco interno do projeto | NÃO APLICÁVEL | — | baixo | `d.export_project_db` |
| A16.06 | Importar/exportar .elmt | IMPLEMENTADO E TESTADO | — | baixo | — |

### A16.01 · Abrir/salvar projeto VoltAcademy

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Abrir, salvar, salvar como.
- **Entradas/pré-condições:** —
- **Resultado esperado:** kind comandos-eletricos version 6; salvamento automático com recuperação
- **Atalhos:** QET `padrão:Open`, `padrão:Save`, `Ctrl+Shift+S` · VoltAcademy Ctrl+O, Ctrl+S
- **Evidência:** `tests/simulacao.test.mjs` › “V9.7 salvamento interrompido”; `tests/simulacao.test.mjs` › “V9.7 recuperação”
- **Limitações:** —
- **Código:** `openFile`, `projectFile`, `saveLocal`
- **Risco / prioridade:** baixo / —

### A16.02 · Importar/exportar .qet

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Formato nativo .qet (XML).
- **Entradas/pré-condições:** —
- **Resultado esperado:** Ida e volta sem perda; XML válido; preservação qx
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.4 .qet exportado é XML válido”; `tests/etapa7-editor-qet.test.mjs` › “Etapa 7-1 salvar (autosave)”
- **Limitações:** Condutores sem borne correspondente não são importados (relatados); mesclar .qet não preserva dados de nível de projeto. Validado também com qet-validate (69 projetos), fora da cadeia npm test.
- **Código:** `qetImportDoc`, `qetExportDoc`
- **Risco / prioridade:** baixo / —

### A16.03 · Salvar cópia para QElectroTech antigo

- **Estado:** PARCIAL
- **QET observado:** Grava uma cópia no formato de versões antigas.
- **Entradas/pré-condições:** —
- **Resultado esperado:** —
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** —
- **Limitações:** Exporta sempre 0.80 com coleção embutida; aberto no QElectroTech 0.9 (Tarefa 5, manual). Sem escolha de versão nem teste automático para versões antigas.
- **Código:** `qetExportDoc`
- **Risco / prioridade:** baixo / P3

### A16.04 · Exportar para entrega

- **Estado:** NÃO APLICÁVEL — O arquivo do VoltAcademy não guarda histórico de salvamentos; todo arquivo salvo já é uma cópia de entrega.
- **QET observado:** Cópia do projeto sem o histórico de salvamentos.
- **Entradas/pré-condições:** —
- **Resultado esperado:** —
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** —
- **Limitações:** —
- **Código:** —
- **Risco / prioridade:** baixo / —

### A16.05 · Banco interno do projeto

- **Estado:** NÃO APLICÁVEL — Banco SQLite do desktop sem equivalente no projeto JSON do VoltAcademy; as listas são calculadas do próprio projeto.
- **QET observado:** Exportar o banco SQLite interno (.qetdb).
- **Entradas/pré-condições:** —
- **Resultado esperado:** —
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** —
- **Limitações:** —
- **Código:** —
- **Risco / prioridade:** baixo / —

### A16.06 · Importar/exportar .elmt

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Elementos em arquivo .elmt.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Ida e volta preserva a definição
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.4 ELMT: lê linhas”; `tests/simulacao.test.mjs` › “V9.4 ELMT: exportar e reler”
- **Limitações:** —
- **Código:** `importELMTFiles`, `exportELMT`
- **Risco / prioridade:** baixo / —

## 17. PDF, SVG, impressão e formatos de imagem

| id | Recurso no VoltAcademy | Estado | Prior. | Risco | Ações QET |
|---|---|---|---|---|---|
| A17.01 | Exportar PDF (papel, escala, mosaico) | IMPLEMENTADO E TESTADO | — | baixo | `d.export_to_pdf` |
| A17.02 | Exportar imagem (SVG, PNG, JPEG, DXF) | IMPLEMENTADO E TESTADO | P1 | baixo | `d.export_to_images` |
| A17.03 | Imprimir | IMPLEMENTADO E TESTADO | — | baixo | `d.print` |

### A17.01 · Exportar PDF (papel, escala, mosaico)

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Exportar em PDF uma ou mais folhas.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Papel, orientação, ajustar/1:1/mosaico com avisos
- **Atalhos:** QET — · VoltAcademy Ctrl+P
- **Evidência:** `tests/tarefa3-papel-pdf.test.mjs` › “P7 Gerar PDF”; `tests/simulacao.test.mjs` › “PDF: capa, índice, folhas na ordem real”
- **Limitações:** Sem escolher um subconjunto de folhas.
- **Código:** `exportPDF`, `openPdfDialog`, `pdfPaper`
- **Risco / prioridade:** baixo / —

### A17.02 · Exportar imagem (SVG, PNG, JPEG, DXF)

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Exportar a folha em PNG, JPEG, BMP, SVG ou DXF (Ctrl+Shift+X).
- **Entradas/pré-condições:** —
- **Resultado esperado:** Arquivo de imagem da folha
- **Atalhos:** QET `Ctrl+Shift+X` · VoltAcademy Ctrl+Shift+X
- **Evidência:** `tests/simulacao.test.mjs` › “V9.4 SVG da folha válido”; `tests/tarefa6-l1b-imagem.test.mjs` › “M2 PNG 2× baixado”; `tests/tarefa6-l1b-imagem.test.mjs` › “M3 JPEG 1× baixado”; `tests/tarefa6-l1b-imagem.test.mjs` › “M1 Ctrl+Shift+X abre”; `tests/tarefa6-l3f-dxf.test.mjs` › “D1 DXF ASCII válido”; `tests/tarefa6-l3f-dxf.test.mjs` › “D5 condutor na camada CONDUTORES”; `tests/tarefa6-l3f-dxf.test.mjs` › “D10 Exportar imagem › formato DXF”
- **Limitações:** SVG, PNG, JPEG e DXF R12 (mm, 5 camadas) da folha atual (Ctrl+Shift+X). DXF usa POLYLINE (não LWPOLYLINE) e curvas viram polilinhas (sem ARC); altura do texto aproximada; sem tipos de linha tracejada nem cores por fio (cor da camada). Falta: BMP, fundo transparente e várias folhas de uma vez.
- **Código:** `exportImageDialog`, `exportSheetDXFFile`, `exportSheetSVGFile`, `sheetDXF`, `sheetDXFEntities`, `sheetImage`, `sheetImagePlan` · ações `proj.dxf`
- **Risco / prioridade:** baixo / P1

### A17.03 · Imprimir

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Imprimir uma ou mais folhas.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Uma página por folha
- **Atalhos:** QET `padrão:Print` · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.4 SVG da folha válido e impressão com uma página por folha”
- **Limitações:** —
- **Código:** `printSheetsHTML`
- **Risco / prioridade:** baixo / —

## 18. Configurações, preferências, desfazer/refazer e menus de contexto

| id | Recurso no VoltAcademy | Estado | Prior. | Risco | Ações QET |
|---|---|---|---|---|---|
| A18.01 | Desfazer/refazer | IMPLEMENTADO E TESTADO | — | baixo | `d.undo` `d.redo` |
| A18.02 | Copiar, recortar, colar, duplicar, excluir | IMPLEMENTADO E TESTADO | — | baixo | `d.copy` `d.cut` `d.paste` `d.duplicate` `d.delete_selection` |
| A18.03 | Colar especial (posição original, travar X/Y) e configurar duplicação | AUSENTE | P3 | baixo | `d.paste_origin` `d.paste_lock_x` `d.paste_lock_y` `d.configure_duplicate` |
| A18.04 | Seleção: tudo, nada, janela, filtro | PARCIAL | P3 | baixo | `d.select_all` `d.select_nothing` `d.select_invert` |
| A18.05 | Girar e espelhar | PARCIAL | P3 | baixo | `d.rotate_selection` `d.rotate_group_selection` `d.mirror_horizontal` `d.mirror_vertical` |
| A18.06 | Agrupar e desagrupar | IMPLEMENTADO E TESTADO | — | baixo | `d.group_selection` `d.ungroup_selection` |
| A18.07 | Editar o item selecionado | IMPLEMENTADO E TESTADO | — | baixo | `d.edit_selection` |
| A18.08 | Buscar/substituir | PARCIAL | P2 | baixo | `d.find` |
| A18.09 | Modos selecionar / visualizar | PARCIAL | P3 | baixo | `d.mode_selection` `d.mode_visualise` |
| A18.10 | Menus de contexto e barra de atalhos no cursor | IMPLEMENTADO E TESTADO | — | baixo | `d.show_shortcut_bar` |
| A18.11 | Tema escuro | IMPLEMENTADO E TESTADO | — | baixo | `d.dark_mode` |
| A18.12 | Preferências e configuração | PARCIAL | P3 | baixo | `mainwindow.configure` `mainwindow.export_configuration` `mainwindow.import_configuration` |
| A18.13 | Tela cheia | PARCIAL | P3 | baixo | `mainwindow.fullscreen` |
| A18.14 | Ajuda e atalhos documentados | PARCIAL | P3 | baixo | `mainwindow.manual_online` `mainwindow.whats_this` `mainwindow.about_qet` |
| A18.15 | Itens do aplicativo desktop sem sentido na Web | NÃO APLICÁVEL | — | baixo | `mainwindow.about_qt` `mainwindow.donate` `mainwindow.download_mac` `mainwindow.download_windows` `mainwindow.youtube` `mainwindow.diagnostics_report` `d.quit` |
| A18.16 | Assistente de IA conectado | NÃO APLICÁVEL | — | baixo | `mainwindow.connect_ai` |
| A18.17 | Scripts e macros | NÃO APLICÁVEL | — | baixo | `d.manage_scripts` `d.run_script` `d.record_macro` `d.open_scripts_folder` |
| A18.18 | Ações exclusivas do VoltAcademy no registro | IMPLEMENTADO E TESTADO | — | baixo | — |

### A18.01 · Desfazer/refazer

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Ctrl+Z / Ctrl+Y em todas as edições.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Cada edição é um passo reversível
- **Atalhos:** QET `padrão:Undo`, `padrão:Redo` · VoltAcademy Ctrl+Z, Ctrl+Y
- **Evidência:** `tests/simulacao.test.mjs` › “Desfazer restaura a exclusão em grupo”; `tests/etapa7-editor-qet.test.mjs` › “Etapa 7-5 atalhos testados tecla a tecla”
- **Limitações:** —
- **Código:** `undo`, `redo`
- **Risco / prioridade:** baixo / —

### A18.02 · Copiar, recortar, colar, duplicar, excluir

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Edição padrão; duplicar com deslocamento configurável.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Cópias com TAG nova; desfazer
- **Atalhos:** QET `padrão:Copy`, `padrão:Cut`, `padrão:Paste`, `Ctrl+D`, `Delete` · VoltAcademy Ctrl+C, Ctrl+X, Ctrl+V, Ctrl+D, Del
- **Evidência:** `tests/simulacao.test.mjs` › “V9.4 recortar remove a seleção”; `tests/etapa7-editor-qet.test.mjs` › “Etapa 7-5 atalhos testados tecla a tecla”
- **Limitações:** Sem configurar o deslocamento do Duplicar.
- **Código:** `copySel`, `cutSel`, `pasteClip`, `duplicateSel`, `deleteSel` · ações `comp.copy`, `comp.cut`, `sheet.paste`, `comp.dup`, `comp.del`
- **Risco / prioridade:** baixo / —

### A18.03 · Colar especial (posição original, travar X/Y) e configurar duplicação

- **Estado:** AUSENTE
- **QET observado:** Ctrl+Shift+V cola na posição original; X/Y travam o eixo; Ctrl+Shift+D configura o Duplicar.
- **Entradas/pré-condições:** —
- **Resultado esperado:** —
- **Atalhos:** QET `Ctrl+Shift+V`, `X`, `Y`, `Ctrl+Shift+D` · VoltAcademy —
- **Evidência:** —
- **Limitações:** —
- **Código:** —
- **Risco / prioridade:** baixo / P3

### A18.04 · Seleção: tudo, nada, janela, filtro

- **Estado:** PARCIAL
- **QET observado:** Selecionar tudo/nada, inverter seleção.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Seleção previsível por tipo
- **Atalhos:** QET `padrão:SelectAll`, `padrão:Deselect`, `Ctrl+I` · VoltAcademy Ctrl+A, Esc
- **Evidência:** `tests/simulacao.test.mjs` › “Seleção: Esc limpa a seleção”; `tests/simulacao.test.mjs` › “Seleção: Ctrl+A seleciona todos”; `tests/etapa7-editor-qet.test.mjs` › “Etapa 7-3 filtro de seleção”
- **Limitações:** Sem inverter seleção.
- **Código:** `selectAll`, `setSelFilter` · ações `sheet.selall`
- **Risco / prioridade:** baixo / P3

### A18.05 · Girar e espelhar

- **Estado:** PARCIAL
- **QET observado:** Girar (Espaço), girar grupo (Shift+Espaço), espelho horizontal (M) e vertical (F).
- **Entradas/pré-condições:** —
- **Resultado esperado:** Bornes e TAG acompanham; desfazer
- **Atalhos:** QET `Space`, `Shift+Space`, `M`, `F` · VoltAcademy R, M
- **Evidência:** `tests/simulacao.test.mjs` › “V9.4 espelhar”; `tests/simulacao.test.mjs` › “V9.3 contexto: Girar usa a mesma ação”
- **Limitações:** Girar com R (Espaço é simular); sem girar em grupo nem espelho vertical.
- **Código:** `mirrorSel` · ações `comp.rotate`, `comp.mirror`
- **Risco / prioridade:** baixo / P3

### A18.06 · Agrupar e desagrupar

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Agrupar elementos, textos, formas e imagens.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Selecionar um membro seleciona o grupo
- **Atalhos:** QET — · VoltAcademy Ctrl+G, Ctrl+Shift+G
- **Evidência:** `tests/simulacao.test.mjs` › “V9.4 agrupar e desagrupar”
- **Limitações:** —
- **Código:** `groupSel`, `ungroupSel`
- **Risco / prioridade:** baixo / —

### A18.07 · Editar o item selecionado

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Ctrl+E edita o item selecionado.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Abre as propriedades do item
- **Atalhos:** QET `Ctrl+E` · VoltAcademy duplo clique, F2
- **Evidência:** `tests/simulacao.test.mjs` › “V9.8 menu de contexto do componente”
- **Limitações:** Sem atalho Ctrl+E.
- **Código:** `openWireDialog`, `advOpen` · ações `comp.props`
- **Risco / prioridade:** baixo / —

### A18.08 · Buscar/substituir

- **Estado:** PARCIAL
- **QET observado:** Editar › Buscar / Substituir.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Busca e substituição de textos e TAGs
- **Atalhos:** QET `padrão:Find` · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.3 árvore: filtro por TAG”
- **Limitações:** Só filtro por TAG na árvore; sem substituir.
- **Código:** —
- **Risco / prioridade:** baixo / P2

### A18.09 · Modos selecionar / visualizar

- **Estado:** PARCIAL
- **QET observado:** Modo seleção e modo visualização (mover a vista sem editar).
- **Entradas/pré-condições:** —
- **Resultado esperado:** —
- **Atalhos:** QET — · VoltAcademy V
- **Evidência:** `tests/simulacao.test.mjs` › “Seleção: clique seleciona um componente”
- **Limitações:** Pan com o botão do meio/arrastar vazio; sem modo somente visualização.
- **Código:** —
- **Risco / prioridade:** baixo / P3

### A18.10 · Menus de contexto e barra de atalhos no cursor

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Menu de contexto; barra de atalhos (S) no cursor com os comandos da seleção.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Comandos da seleção no cursor
- **Atalhos:** QET `S` · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.3 menu de contexto no componente”; `tests/simulacao.test.mjs` › “V9.8 menu de contexto do condutor”; `tests/etapa7-editor-qet.test.mjs` › “Etapa 7-5 menu de contexto da folha”
- **Limitações:** Barra de atalhos = menu de contexto (botão direito); sem tecla S.
- **Código:** `wsOpenCtx`, `wsCtxItems`
- **Risco / prioridade:** baixo / —

### A18.11 · Tema escuro

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Modo escuro.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Tema claro/escuro persistente
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.3 tema claro/escuro pelo menu”
- **Limitações:** —
- **Código:** `wsRunCmd`
- **Risco / prioridade:** baixo / —

### A18.12 · Preferências e configuração

- **Estado:** PARCIAL
- **QET observado:** Configurar QElectroTech (9 páginas); salvar/carregar configurações em arquivo.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Preferências centralizadas e exportáveis
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.3 preferências dos painéis persistem”
- **Limitações:** Preferências espalhadas (painéis, tema, modo, PDF); sem janela única nem exportar/importar configuração.
- **Código:** —
- **Risco / prioridade:** baixo / P3

### A18.13 · Tela cheia

- **Estado:** PARCIAL
- **QET observado:** Ctrl+Shift+F alterna tela cheia.
- **Entradas/pré-condições:** —
- **Resultado esperado:** —
- **Atalhos:** QET `Ctrl+Shift+F` · VoltAcademy —
- **Evidência:** —
- **Limitações:** Tela cheia só na HMI; o editor usa a tela cheia do navegador (F11). Sem teste do editor.
- **Código:** —
- **Risco / prioridade:** baixo / P3

### A18.14 · Ajuda e atalhos documentados

- **Estado:** PARCIAL
- **QET observado:** Manual online (F1), "O que é isto?" (Shift+F1), Sobre.
- **Entradas/pré-condições:** —
- **Resultado esperado:** Ajuda contextual e lista de atalhos
- **Atalhos:** QET `F1`, `Shift+F1` · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.3 atalhos do teclado documentados no menu Ajuda”; `tests/simulacao.test.mjs` › “Ajuda: botão ? abre instruções”
- **Limitações:** Ajuda embutida e offline; sem "O que é isto?".
- **Código:** `openHelp`
- **Risco / prioridade:** baixo / P3

### A18.15 · Itens do aplicativo desktop sem sentido na Web

- **Estado:** NÃO APLICÁVEL — Ligados ao programa desktop (biblioteca Qt, instaladores, logs do sistema, fechar o processo). No navegador, sair é fechar a aba; o VoltAcademy não publica links externos.
- **QET observado:** Sobre o Qt, doação, baixar versão nova (Windows/macOS), canal YouTube, relatório de diagnóstico, sair.
- **Entradas/pré-condições:** —
- **Resultado esperado:** —
- **Atalhos:** QET `Ctrl+Q` · VoltAcademy —
- **Evidência:** —
- **Limitações:** —
- **Código:** —
- **Risco / prioridade:** baixo / —

### A18.16 · Assistente de IA conectado

- **Estado:** NÃO APLICÁVEL — Integração externa do desktop que exige credenciais de terceiros; o VoltAcademy é offline e não guarda tokens no frontend.
- **QET observado:** Mostra a configuração que deixa um assistente de IA usar o QElectroTech.
- **Entradas/pré-condições:** —
- **Resultado esperado:** —
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** —
- **Limitações:** —
- **Código:** —
- **Risco / prioridade:** baixo / —

### A18.17 · Scripts e macros

- **Estado:** NÃO APLICÁVEL — Executar código do usuário exigiria eval/Function, proibidos pela CSP e pelas regras de segurança do projeto.
- **QET observado:** Gerenciar scripts, executar script, gravar macro, pasta de scripts.
- **Entradas/pré-condições:** —
- **Resultado esperado:** —
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** —
- **Limitações:** —
- **Código:** —
- **Risco / prioridade:** baixo / —

### A18.18 · Ações exclusivas do VoltAcademy no registro

- **Estado:** IMPLEMENTADO E TESTADO
- **QET observado:** Sem equivalente (o QET não simula nem tem CLP/Ladder).
- **Entradas/pré-condições:** —
- **Resultado esperado:** Abrir Ladder do CLP a partir do componente
- **Atalhos:** QET — · VoltAcademy —
- **Evidência:** `tests/simulacao.test.mjs` › “V9.8 menu de contexto do componente”
- **Limitações:** Diferencial: simulação, CLP, Ladder, HMI e 3D não fazem parte da paridade.
- **Código:** `openLadder` · ações `comp.ladder`
- **Risco / prioridade:** baixo / —

