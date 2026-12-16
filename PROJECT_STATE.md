# PROJECT_STATE — VoltAcademy V9

Atualizado em: 2026-12-16 · Fase atual: **Tarefa 6 — auditoria de paridade QElectroTech × VoltAcademy, fases T6-A (inventário), T6-B (matriz canônica) e T6-C (backlog) L1-A (coleção `f8489ab`), L1-B (imagem PNG/JPEG), L1-C (inserir o último/seletor/repetir), L1-D (pastas de Meus símbolos) e L1-E (cabeçalhos fixos/limites das células) concluídas na branch `feature/parity-audit` — **Lote 1 completo (B01–B05)**, Lote 2 (proposta em `docs/TAREFA6_LOTE2_PROPOSTA.md`): Lote 2 concluído: L2-A (projeto-modelo), L2-B (passo da grade e encaixe), L2-C (numeração de bornes) e L2-D (atualizar símbolos a partir da coleção); Lote 3 aprovado (`docs/TAREFA6_LOTE3_PROPOSTA.md`): L3-0 (teste de enquadramento estável), L3-A (condutores bicolores e estilo de traço), L3-B (painel de verificação), L3-C (textos dinâmicos no diagrama), L3-D (nomenclatura, sumário e lista de materiais editável), L3-E (renvois de folha com ligação lógica) e L3-F (exportar DXF) concluídas — **Lote 3 completo (B10–B15)**; o proprietário autorizou seguir até o fim do Lote 3**. Em `main` (`a139440`, PR #1): Etapa 1, Tarefas 3, 4 e 5 mescladas. Android suspenso por decisão do proprietário (entregas só Web).

**Aceite 07 (2026-12-16):** checklist de governança e testes avaliado no commit `3d631ae`. Toda a regressão foi aprovada, e a Tarefa 2 foi integrada. Detalhes em `docs/ACEITE_07_GOVERNANCA_E_TESTES.md`. Aguarda a aprovação do proprietário; merge em `main` só com autorização.

## V5 — ajuste automático da folha e auditoria IHM/TAG (branch `feature/v5-autofit-ihm`, somente Web, aguardando aprovação)
- V5-2 ajuste automático da folha: `docs/V5_AJUSTE_AUTOMATICO_FOLHA.md`. Ao confirmar qualquer alteração (inserir, colar, mover, abrir projeto), se algum item do diagrama sair da moldura ou entrar no carimbo, a folha ganha colunas/linhas até caber (nunca encolhe nem move componentes sozinha). Ação explícita "Ajustar folha ao diagrama…" (margem configurável, pode reduzir e transladar). Opção por folha `noFit` para desligar.
  - Inventário: 27 exemplos + 23 aplicações + 23 exercícios (113 folhas). Só o semáforo de cruzamento transbordava (21 itens fora da A3): passa de 420 mm para 521 mm (+3 colunas), mesmas coordenadas.
  - Decisão de linha de base: `tests/baseline/v8-baseline.json` — só o hash de formato do exemplo #12 (semáforo) muda (`b3338b461834df24` → `9c248929a07d7421`), porque a folha agora grava `xc: 3`. Teste C1 da Etapa 1 aceita a ampliação somente para quem transbordava e sem mover componentes.
  - Teste: `npm run test:ajuste` (17/17, também na cadeia `npm test`).
- V5-3 auditoria IHM/TAG/animação em todos os registros: `docs/V5_AUDITORIA_IHM_TAG_ANIMACAO.md`, matriz `docs/V5_MATRIZ_REGISTROS.md`.
  - Corrigido (Média): semáforo com H2/H5 desenhados duas vezes → uma lâmpada cada, dois ramos em paralelo. Corrigido (Média): referência do flip-flop não acionava KA1/KA2.
  - Decisão de linha de base: `v8-baseline.json` exemplo #12 formato `9c248929a07d7421` → `075a1721485c335b`, 66 → 67 componentes, 80 → 81 condutores; `eletrica-baseline.json` regravada — só entram 2 entradas novas (contatos extras de SA1/KT4), estados de bobinas e lâmpadas iguais aos anteriores em todas as entradas.
  - Teste: `npm run test:auditoria` (12/12, também na cadeia `npm test`).
- V5 T4 galeria: modelo de cartucho "Compacto" (`va-compacto`, 1 linha), galeria com 8 modelos: `docs/V5_GALERIA_CARTUCHO_COMPACTO.md`.
- Paridade: inventário regenerado (68 ações, `sheet.fitdiagram` no item A11.01). Consolidado e regressão: `docs/V5_RELATORIO_CONSOLIDADO_E_REGRESSAO.md` (npm test 1201/1201 em 37 arquivos).

## Tarefa 6 — auditoria e evolução da paridade funcional (em andamento, somente Web)
- Proposta `docs/TAREFA6_PROPOSTA_PARIDADE.md` aprovada (matriz em `docs/paridade/matriz.json` + MD gerado; IMPLEMENTADO E TESTADO só com teste automatizado; elementos `f8489ab` só medidos; T6-A → T6-B → T6-C, lotes depois).
- T6-A (inventário): `scripts/qet-inventory.mjs`, `docs/paridade/`, `docs/TAREFA6_FASE_A_INVENTARIO.md`. QET `b4ee2fb`: 237 ids em 8 arquivos, editor de diagramas 158; VoltAcademy: 39 ações, 21 ids QET cobertos; elementos: 9 028 nos dois commits, 2 alterados.
- T6-B (matriz): `docs/paridade/matriz.json` (fonte única) → `docs/paridade/PARIDADE_QET.md` e `QET_ACTION_REGISTRY.md` gerados por `scripts/paridade-matriz.mjs`; `docs/TAREFA6_FASE_B_MATRIZ.md`.
  - Resultado: 117 itens (42 implementados e testados, 48 parciais, 21 ausentes, 6 não aplicáveis); as 237 ações QET estão mapeadas.
  - Teste: `npm run test:paridade` (11/11, também na cadeia `npm test`).
  - Lacunas P1 (matriz): biblioteca (f8489ab, pastas, inserir último, atualizar da coleção), passo da grade, cabeçalhos fixos, projeto a partir de modelo, numeração de bornes, PNG/DXF.
- T6-C (backlog): `docs/paridade/backlog.json` → `docs/paridade/BACKLOG.md`; `docs/TAREFA6_FASE_C_BACKLOG.md`.
  - 29 entradas, 5 lotes.
  - Lote 1 proposto: B01 coleção `f8489ab`, B02 PNG/JPEG, B03 inserir o último/seletor, B04 pastas do usuário, B05 cabeçalhos fixos/limites.
  - Teste: `npm run test:paridade` 13/13.
- Lote 1 · L1-A (B01, coleção oficial `qelectrotech-elements@f8489ab`): `docs/TAREFA6_LOTE1_A_COLECAO.md`.
  - `dist/qet-lib` regenerado (9 028 importados, 0 falhas; libVersion `2ef654ceed8d` → `1e04d1331052`); só `thruleft`/`thruright` mudaram (`link_type` terminal → junction, mesma geometria e mesmos ids).
  - Comportamento: os 2 passam de PARCIAL para sem perfil (o app ainda não interpreta `junction`). Hardware: sem mudança.
  - Matriz: A06.02 → IMPLEMENTADO E TESTADO (43/47/21/6); B01 marcada como concluída no backlog.
  - Teste: `npm run test:colecao` (8/8, também na cadeia `npm test`).
- Lote 1 · L1-B (B02, exportar imagem da folha): `docs/TAREFA6_LOTE1_B_IMAGEM.md`.
  - Diálogo "Exportar imagem da folha" (Ctrl+Shift+X, menu Projeto, Listas e relatórios): PNG, JPEG ou SVG da folha atual; escala 1×–4× ou personalizada (0,25×–8×, limitada a 16 384 px por lado e 40 milhões de pixels); preto e branco opcional.
  - A imagem é rasterizada do mesmo SVG da exportação SVG (sem seleção, guias ou indicadores). Formato do projeto inalterado.
  - Matriz: A17.02 continua PARCIAL (falta DXF/B10, BMP, fundo transparente, várias folhas); B02 concluída.
  - Teste: `npm run test:imagem` (10/10, também na cadeia `npm test`).
- Lote 1 · L1-C (B03, inserir o último símbolo, seletor no cursor, repetir): `docs/TAREFA6_LOTE1_C_INSERIR.md`.
  - A arma a inserção do último símbolo (sessão; numa página nova, o último recente); Insert abre o seletor com busca no cursor e insere no ponto; Enter repete a última inserção ou a ferramenta fio/barramento.
  - Três ações novas no registro (`sheet.insertlast`, `sheet.picker`, `sheet.repeat`), também no menu de contexto da folha e na tabela de atalhos. Inventário `docs/paridade/` regenerado (42 ações).
  - Matriz: A06.06 e A03.04 → IMPLEMENTADO E TESTADO (45/45/21/6); B03 concluída.
  - Teste: `npm run test:inserir` (9/9, também na cadeia `npm test`).
- Lote 1 · L1-D (B04, pastas de Meus símbolos): `docs/TAREFA6_LOTE1_D_PASTAS.md`.
  - Criar, renomear (nome existente une as pastas) e excluir pastas; ao excluir, os símbolos voltam para a raiz e nenhum é apagado.
  - Mover símbolo pelo botão direito ou arrastando sobre a pasta.
  - Ids dos símbolos inalterados; `va.qet.user.folders` lido como antes, mais a chave opcional `va.qet.user.folderList`.
  - Cinco ações novas no registro (`usym.*`, `ufolder.*`). Inventário regenerado (47 ações).
  - Matriz: A06.04 → IMPLEMENTADO E TESTADO (46/44/21/6); B04 concluída.
  - Teste: `npm run test:pastas` (9/9, também na cadeia `npm test`).
- Lote 1 · L1-E (B05, cabeçalhos fixos e limites das células): `docs/TAREFA6_LOTE1_E_CABECALHOS.md`.
  - Exibir › "Manter cabeçalhos visíveis": faixas fixas com os números das colunas e as letras das linhas quando a régua sai da tela.
  - Exibir › "Mostrar limites das células": linhas tracejadas nas divisões.
  - Só na tela, como preferência local (`va.ws.prefs`); nada muda no projeto, SVG, PDF, imagem ou impressão.
  - Ações `view.cellrul`/`view.celllines` (ids QET `cell_rulers`/`cell_lines`). Inventário regenerado (49 ações).
  - Matriz: A11.05 → IMPLEMENTADO E TESTADO (47/43/21/6); B05 concluída.
  - Teste: `npm run test:cabecalhos` (8/8, também na cadeia `npm test`).
- Lote 2 · L2-A (B08, novo projeto a partir de um projeto-modelo): `docs/TAREFA6_LOTE2_A_MODELO.md`.
  - Modelo: projeto aberto, exemplo ou arquivo.
  - Copia folhas, cartuchos, variáveis e regras de numeração (contadores reiniciados); componentes opcionais.
  - Sem revisões, status, `pid` nem vínculo de aplicação.
  - Matriz: A12.05 → IMPLEMENTADO E TESTADO (48/42/21/6); B08 concluída.
  - Teste: `npm run test:modelo` (7/7, também na cadeia `npm test`).
- Lote 2 · L2-B (B07, passo da grade e encaixe): `docs/TAREFA6_LOTE2_B_GRADE.md`.
  - Grade fina/média/grossa (5/10/20) por folha com Ctrl+Alt+1/2/3 (campo opcional `gstep`; ausente = 20).
  - Encaixe liga/desliga (preferência local) e "Alinhar seleção à grade"; bornes sempre na grade de 20.
  - Ações `sheet.gfine`/`sheet.gmed`/`sheet.gcoarse`/`sheet.snap`/`comp.snapgrid`. Inventário regenerado (54 ações).
  - Matriz: A11.03 e A11.04 → IMPLEMENTADO E TESTADO (50/40/21/6); B07 concluída.
  - Teste: `npm run test:grade` (11/11, também na cadeia `npm test`).
- Lote 2 · L2-C (B09, numeração automática de bornes): `docs/TAREFA6_LOTE2_C_BORNES.md`.
  - Projeto › Numerar bornes…: TAG `régua:número`, por posição (eixo X ou Y), numérica ou alfanumérica, todos ou só os sem número, réguas a excluir; prévia antes → depois.
  - Congelados e TAGs sem ":" mantidos; opções no campo opcional `doc.autonum.term`; `.qet` com o número no texto do borne.
  - Ação `sheet.termnum` (id QET `terminal_numbering`). Inventário regenerado (55 ações).
  - Matriz: A13.05 → IMPLEMENTADO E TESTADO (51/40/20/6); B09 concluída.
  - Teste: `npm run test:bornes` (11/11, também na cadeia `npm test`).
- Lote 2 · L2-D (B06, atualizar os símbolos do projeto a partir da coleção): `docs/TAREFA6_LOTE2_D_ATUALIZAR.md`.
  - Projeto › Atualizar símbolos a partir da coleção…: só os diferentes, prévia lado a lado, resumo; atualiza os marcados.
  - Bornes casados por uuid/nome/posição; condutores e perfis seguem; borne em uso que some bloqueia; desfazer volta a definição antiga.
  - Ação `proj.symupdate` (id QET `update_elements_from_collections`). Inventário regenerado (56 ações).
  - Matriz: A06.07 → IMPLEMENTADO E TESTADO (52/40/19/6); B06 concluída.
  - Teste: `npm run test:atualizar` (11/11, também na cadeia `npm test`).

- L3-0 (teste de enquadramento estável): a falha intermitente do G1 vinha do Modo Foco, que recolhe a navegação inferior 3 s após abrir o diagrama (a área de desenho cresce ~71 px). Correção só no teste (abre a navegação pelo botão, o que cancela o temporizador, e espera a área estabilizar); o app não muda. Uma correção no app (refazer o enquadramento ao mudar a área) foi testada e descartada porque movia o desenho sob o mouse. Doc: `docs/TAREFA6_LOTE3_L0_ENQUADRAMENTO.md`.
- L3-A (condutores bicolores e estilo de traço, B12): `wireStyleOf` lê `bicolor`/`color2`/`dash-size`/`style` dos atributos QET do condutor; a segunda cor é um caminho `.w2` por cima do fio e o estilo vira `stroke-dasharray` (proporcional à espessura, como no QET). Tela, SVG, imagem e PDF iguais; `.qet` ida e volta. Teste `tests/tarefa6-l3a-condutores.test.mjs` (10/10). Matriz: 53 IT / 39 PARCIAL / 19 AUSENTE / 6 NA. Doc: `docs/TAREFA6_LOTE3_A_CONDUTORES.md`.
- L3-B (painel de verificação, B13): `vpCheck(d)` devolve achados `{cat, lvl, msg, ref, loc}` em 8 categorias (TAG, pontas abertas, renvoi/cabo sem par, borne sem condutor, sem número, fora da área, cores de potencial, elétrica/integração) reaproveitando `v95Checks`, `sheetIssues`, `wireColorIssues`, `ElectricalDiagnostics.static` e `elecAlerts`; `vpDialog` (`#vpDlg`) mostra contagens, posição folha.coluna+linha e leva ao item. Ações `proj.check` (check_project), `proj.checkopen`, `proj.checkdup`, `proj.checkpot`. Só leitura. Teste `tests/tarefa6-l3b-verificar.test.mjs` (13/13). Matriz: 54 IT / 38 PARCIAL / 19 AUSENTE / 6 NA. Doc: `docs/TAREFA6_LOTE3_B_VERIFICAR.md`.
- L3-C (textos dinâmicos, B11): `dynTextsOf(c)` lê o bloco `<dynamic_texts>` preservado em `c.qx.x` (texto livre, informação do elemento, texto composto `%{…}`; ignora `texts_group`), `dynTextValue` resolve informação do elemento (label = TAG, `c.qinfo`, definição) e depois `tbVars` (projeto/folha), `dynTextsSVG` desenha com `qetText` (horizontal e legível em elemento girado/espelhado). Tela, SVG, imagem e PDF iguais; Exibir › "Textos dinâmicos dos elementos" (`view.dyntext`, preferência `dynOff`) oculta só na tela. Teste `tests/tarefa6-l3c-textos.test.mjs` (11/11). Matriz: 56 IT / 36 PARCIAL / 19 AUSENTE / 6 NA. Doc: `docs/TAREFA6_LOTE3_C_TEXTOS.md`.
- L3-D (tabelas e BOM editável, B14): anotação `ann_tabela` (`tk` nom/sum, `tp` parte) recalculada a cada desenho por `tblData`/`tblRowsAll`, 24 linhas por parte, partes extras em folhas novas no fim, posição livre por `tblSpot`; `.qet` leva textos estáticos + retângulo. Dados manuais da BOM em `doc.bomx` (opcional, `bomxSan`), colunas Reserva/Total/Observação só com dados (`bomCols`). Ações `proj.nomtable`, `proj.sumtable`, `proj.bomedit`. Teste `tests/tarefa6-l3d-tabelas.test.mjs` (15/15). Matriz: 58 IT / 34 PARCIAL / 19 AUSENTE / 6 NA. Doc: `docs/TAREFA6_LOTE3_D_TABELAS.md`.
- L3-E (renvois, B15): `linkGroups(d)` substitui os 6 agrupamentos de cabo/renvoi (wireNets, solver, caminhos, modelo de engenharia, verificação): renvois QET com `<links_uuids>` (`repLinksOf`) formam grupos por união; sem vínculo e cabos nativos pareiam pela TAG. `insertReport` (ações `edit.repout`/`edit.repin`). Export `.qet` de cabos nativos gera vínculos mútuos; importados mantêm os seus. Teste `tests/tarefa6-l3e-renvois.test.mjs` (10/10). Matriz: 59 IT / 33 PARCIAL / 19 AUSENTE / 6 NA. Doc: `docs/TAREFA6_LOTE3_E_RENVOIS.md`.
- L3-F (DXF, B10): `sheetDXFEntities` monta a cópia de `sheetStandaloneSVG(sh,{mono:true})` fora da tela (raiz `#dxfcv`), converte cada forma pelo CTM relativo à raiz para mm (Y para cima) e classifica camada (MOLDURA/CARTUCHO/SIMBOLOS/CONDUTORES/TEXTOS); `sheetDXF` escreve R12 ASCII (AC1009, $INSUNITS 4, ANSI_1252, CRLF); `exportSheetDXFFile` baixa em bytes Latin-1. Ação `proj.dxf` e opção DXF no diálogo Exportar imagem. Teste `tests/tarefa6-l3f-dxf.test.mjs` (12/12). Matriz: 60 IT / 32 PARCIAL / 19 AUSENTE / 6 NA. Doc: `docs/TAREFA6_LOTE3_F_DXF.md`.
## Tarefas 3 e 4 — área de trabalho, papel, modelos e cartucho (concluídas; mescladas em `main` pelo PR #1)
- Plano: `docs/TAREFA3_PROPOSTA_AREA_E_PAPEL.md` e `docs/TAREFA4_PLANO_MODELOS_E_CARTUCHO.md`. Ordem: T3-1 → T4-A → T4-B → T4-C → T4-D → T4-E → T3-3/T3-4.
- T3-1 (área de trabalho): `docs/TAREFA3_FASE1_AREA_DE_TRABALHO.md`. Teste: `npm run test:area` (20/20).
- T4-A (réguas H/V, moldura, margens, cartucho posição/dimensão): branch `feature/sheet-grid-props`, `docs/TAREFA4_FASE_A_GRADE_E_CARTUCHO.md`. Teste: `npm run test:grade` (16/16).
- T4-B (modelos de cartucho, galeria, trocar modelo): branch `feature/titleblock-models`, `docs/TAREFA4_FASE_B_MODELOS_DE_CARTUCHO.md`. Teste: `npm run test:modelos` (15/15).
- T4-C (cliente, metadados por folha, prévia do cartucho): branch `feature/titleblock-vars`, `docs/TAREFA4_FASE_C_VARIAVEIS_E_PREVIA.md`. Teste: `npm run test:variaveis` (12/12).
- T4-D (editor de cartucho): branch `feature/titleblock-editor`, `docs/TAREFA4_FASE_D_EDITOR_DE_CARTUCHO.md`. Teste: `npm run test:editor` (30/30).
- T4-E (`.titleblock` e modelos no `.qet`): branch `feature/titleblock-qet`, `docs/TAREFA4_FASE_E_TITLEBLOCK_E_QET.md`. Teste: `npm run test:titleblock` (15/15).
- T3-3/T3-4 (papel de saída do PDF e mosaico): branch `feature/pdf-paper-tiling`, `docs/TAREFA3_FASES_3_4_PAPEL_PDF_E_MOSAICO.md`. Teste: `npm run test:papel` (15/15). Encerra a ordem T3-1 → … → T3-3/T3-4.
- Tarefa 5 (numeração automática): proposta `docs/TAREFA5_PROPOSTA_NUMERACAO_AUTOMATICA.md` aprovada (decisões 1–7 como recomendadas). Ordem T5-A → T5-B → T5-C → T5-D → T5-E → T5-F.
- T5-A (motor e modelo de dados, sem interface): branch `feature/autonum-engine`, `docs/TAREFA5_FASE_A_MOTOR_NUMERACAO.md`. Teste: `npm run test:autonum` (12/12).
- T5-B (painel Numeração e gerenciador de regras, sem renumerar): branch `feature/autonum-panel`, `docs/TAREFA5_FASE_B_PAINEL_E_REGRAS.md`. Teste: `npm run test:autonum` (12/12 + 14/14).
- T5-C (condutores por potencial: regra/política nos pontos novos, congelados, Renumerar com prévia): branch `feature/autonum-wires`, `docs/TAREFA5_FASE_C_CONDUTORES.md`. Teste: `npm run test:autonum` (+ 11/11).
- T5-D (elementos/TAGs: regra/política nos novos, congeladas, Numerar com prévia por grupo, CLP/E/S intocados): branch `feature/autonum-tags`, `docs/TAREFA5_FASE_D_ELEMENTOS.md`. Teste: `npm run test:autonum` (+ 10/10).
- T5-E (folhas: `%autonum` pela regra, recálculo ao adicionar/remover/reordenar, Numerar folhas com prévia, referência cruzada pelo número da folha): branch `feature/autonum-folios`, `docs/TAREFA5_FASE_E_FOLHAS.md`. Teste: `npm run test:autonum` (+ 10/10).
- T5-F (`.qet`: ler/gravar conductors/element/folio_autonums, `freezeLabel`, `auto_page_num`; extras em `voltacademy_autonum`; nº de fio até 40): branch `feature/autonum-qet`, `docs/TAREFA5_FASE_F_QET.md`. Teste: `npm run test:autonum` (+ 9/9). Acervo: 69/69, 12 projetos com regras. Tarefa 5 concluída (T5-A…F), sem merge em `main`.
- Tarefa 5 · fechamento: aviso de pontos sem número (painel + Listas), `conductorAutonum`/`freezeNew…` por `<diagram>` no `.qet` (conferido abrindo no QElectroTech 0.9), `npm test` completo. `docs/TAREFA5_FECHAMENTO.md`. Android suspenso por decisão do proprietário (entregas só Web).

## Etapa 1 — Motor de folhas expansíveis (concluída; mesclada em `main` pelo PR #1)
- Commit de referência `66c1ea1`; a primeira versão (`c298fd8`) já está em `main` porque foi feita antes do prompt completo. A continuação está na branch. Detalhes: `docs/ETAPA1_AMPLIACAO_FOLHA.md`.
- Geometria:
  - `sheetModel(sh)` é a fonte única: formato-base, grade-base, célula, ampliação `xc`/`xr` (opcionais), dimensões resultantes, margens, carimbo e referências.
  - Todos os consumidores (moldura, régua, referências, PDF, SVG, exportação .qet, enquadramento) passam por ele. A importação .qet não foi alterada (área protegida; proposta pendente de aprovação).
- Comportamento:
  - coluna e linha ampliam a folha para a direita e para baixo; célula constante; desenho intacto;
  - remoção só de faixas acrescentadas e vazias, com motivo quando bloqueada;
  - limites únicos: 2–60 colunas, 2–52 linhas, até 5000 mm; formato personalizado de 100 a 2000 mm.
- `version: 6` inalterado; projetos antigos idênticos; simulação, CLP, Ladder e HMI inalterados.
- Testes: `tests/etapa1-ampliacao-folha.test.mjs` (41) + regressão completa. Evidências em `docs/evidencias/etapa1-ampliacao/`.

## Pós-V9.9 — Tarefa 2: navegação por ícones na Biblioteca (integrada em `feature/parity-audit` no aceite do documento 07, 2026-12-16)
- Base: `main` `ec990b7` (independente da Tarefa 1). Detalhes, mapeamento, compatibilidade e inventário de rótulos fora do escopo: `docs/TAREFA2_BIBLIOTECA_ICONES.md`.
- Quatro telas (Biblioteca, Favoritos, Recentes, Meus componentes); créditos só em Ajuda → Sobre · Licenças e créditos; formato e chaves de armazenamento inalterados.
- Testes: `tests/tarefa2-biblioteca-icones.test.mjs` (16) + regressão completa.

## Plano em 8 etapas — Etapa 8: editor avançado e estabilização (concluída; commit `66c1ea1`)
- Ponto de reversão: `13bf5f7`. Detalhes, matriz QET final, limitações e plano futuro: `docs/ETAPA8_EDITOR_AVANCADO.md`. Formato inalterado; CLP inalterado.
- Editor avançado em tela dedicada (elemento/condutor/folha): informações, textos dinâmicos (livre/informação/composto), bornes e ligações, referências cruzadas (TAG + links_uuids), atributos QET; rascunho com Aplicar = 1 passo de Desfazer, Cancelar devolve o diagrama intacto.
- Editor de símbolos: girar/espelhar/escalar o símbolo inteiro, tabela de pontos de conexão, verificação que impede salvar símbolo inválido; pastas em "Meus componentes" (`va.qet.user.folders`).
- Testes: `tests/etapa8-editor-avancado.test.mjs` (13) + regressão completa e 69 projetos reais.

## Plano em 8 etapas — Etapa 7: ferramentas de edição QET na Web (concluída e aprovada)
- Ponto de reversão: `900900e`. Detalhes: `docs/ETAPA7_EDITOR_QET_WEB.md`. Formato `version: 6` (só campos opcionais: `qx`, `qfn`, `qtp`, `qfx`, `qn`, `qnNo`); CLP inalterado.
- Preservação: atributos/blocos QET sem edição (uuid, links, textos dinâmicos, propriedades, cartucho, imagens, tabelas, Polygon/Path, dados do projeto) guardados no projeto e reemitidos no .qet; o calculado pelo editor prevalece; fragmento inválido descartado e contado. 69 projetos reais: ida-volta e preservação 69/69, nada "não suportado".
- Painel lateral: rotação/espelho, informações do elemento, função/protocolo/fórmula do condutor, nome/numeração da folha; "Propriedades QElectroTech preservadas" (só leitura). Filtro de seleção (janela e Ctrl+A). Del exclui vários condutores. Desfazer/Refazer e janela do fio mantêm a seleção.
- Testes: `tests/etapa7-editor-qet.test.mjs` (17); `scripts/qet-validate.mjs` agora confere preservação.

## Plano em 8 etapas — Etapa 6: integração da simulação elétrica (concluída e aprovada)
- Ponto de reversão: `c4d85f8`. Detalhes: `docs/ETAPA6_SIMULACAO_ELETRICA_QET.md`. Motor elétrico legado reutilizado (sem motor novo); CLP inalterado.
- `E6_SYM` (101 símbolos, 8 famílias) gerado por `scripts/qet-e6-profiles.mjs` (curadoria por pasta/arquivo, tipo da função real, bornes por número/simetria/colunas). Só esses ligam automaticamente ao inserir/abrir; demais perfis V9.9 ficam desenho. Chave `qetE6` (false = regra V9.9).
- Lâmpada/motor QET com realce pelo estado calculado; condutores pelo cálculo da rede.
- Testes: `tests/etapa6-simulacao-qet.test.mjs` (17; 249 execuções de equivalência em 52 circuitos). Validação manual pendente: `docs/etapa6-validacao-manual.json`.

## Plano em 8 etapas — Etapa 5: indicadores de simulação (concluída e aprovada)
- Ponto de reversão: `3c006ac`. Detalhes: `docs/ETAPA5_INDICADORES_SIMULACAO.md`. Motor, CLP e formato inalterados (só interface/metadado).
- `SIM_STATUS` explícito por tipo nativo (50 validados com evidência na baseline elétrica ou suíte de CLP existente, 24 em desenvolvimento, 4 gráficos); tipo fora da tabela = somente gráfico.
- Símbolos QET: validados só os desenhos principais da Etapa 3; perfil automático da V9.9 (só bornes conferidos) = em desenvolvimento; CPU/E/S QET e fluidos nunca validados.
- Biblioteca: indicador por item + filtros Todos/Simuláveis/Somente gráficos; painel do componente explica comportamento e limites; aviso no início da simulação; nada no desenho/PDF.
- Testes: bloco "Etapa 5" (9) em `tests/simulacao.test.mjs`.

## Plano em 8 etapas — Etapa 4: escala, TAGs, folhas e PDF (concluída e aprovada)
- Ponto de reversão: `819abad`. Detalhes: `docs/ETAPA4_GRAFICA_TAG_FOLHAS.md`. Formato `version: 6` inalterado; CLP não alterado.
- TAGs: obstáculos completos (corpo, bornes e pernas, fios, TAGs, fora da moldura, carimbo); TAG QET interna levada para fora quando girada/espelhada/em colisão; textos QET e referências cruzadas legíveis em símbolos girados/espelhados.
- Carimbo proporcional com texto medido (reduz/corta), logotipo centrado em A5–A0 e personalizado; colunas/linhas 2–60 × 2–52.
- Aviso visual de conteúdo fora da área imprimível (não bloqueia). PDF: ajustar (padrão) / manter 1:1 / formato da folha ou maior, com aviso no diálogo, nota na página e metadados.
- QET: 1º borne na grade de 5 mm na inserção e rotação (`qetGridAlign`).
- Testes: bloco "Etapa 4" (11) em `tests/simulacao.test.mjs`.

## Plano em 8 etapas — Etapa 3: biblioteca única VoltAcademy (concluída e aprovada)
- Ponto de reversão: `1ffaa59`. Detalhes e tabela de compatibilidade: `docs/ETAPA3_BIBLIOTECA.md`.
- Uma "Biblioteca VoltAcademy": Elétrica, Automação / CLP, Pneumática, Hidráulica, Eletrônica, Documentação, Meus componentes (+ Favoritos/Recentes); sem rótulos de origem; créditos CC-BY mantidos.
- 22 funções com entrada principal: componente simulável inserido com o símbolo IEC equivalente (mesmo comportamento, bornes verificados); símbolo principal e 184 duplicatas de geometria fora da navegação (nada apagado).
- Chaves `FEATURES` (sobrescrita em localStorage `va.features`): `libQetPrincipal` (ligada), `hwQetConvert` (desligada: CPU/E/S QET ficam só desenho; código V9.11 preservado e testado com a chave ligada).
- Projetos antigos não são convertidos; visual didático 2D mantém o desenho nativo. Corrigida cascata de carregamento da biblioteca com muitas pastas abertas.
- CLP: nenhum código interno alterado.

## Plano em 8 etapas — Etapa 2: modalidades do projeto (concluída, aguardando aprovação)
- Ponto de reversão: `3ed05bf` (`git revert` do commit da Etapa 2).
- Campo opcional `disc` no projeto (formato `version: 6` inalterado): lista de disciplinas `el`, `plc`, `eletronica`, `pneu`, `hid`, `doc`.
  Ausente = projeto anterior = todas visíveis (nenhuma migração; exemplos e projetos V8 salvam idênticos). Valor inválido é ignorado.
- Modalidades: Comandos elétricos · Elétrica + CLP · Elétrica + Pneumática · Elétrica + CLP + Pneumática · Elétrica + Hidráulica · Projeto completo · Personalizar disciplinas.
- Onde aparece: Novo projeto (seleção + caixas de disciplinas); Projeto › Modalidade do projeto… (troca a qualquer momento, Ctrl+Z desfaz; "Remover modalidade" volta a mostrar tudo); árvore do projeto mostra a modalidade.
- O que a modalidade controla (só visibilidade): nós da biblioteca (Elétrica, Automação/CLP, Pneumática, Hidráulica), hierarquia da coleção, busca e contagens; abas/menu das áreas CLP (só com CLP) e HMI/3D/Simulação (com Elétrica ou CLP).
- Disciplina de cada símbolo, pela categoria (nunca pelo nome): `20_logic`, `395_electronics_semiconductors`, IEC 60617-04/05 → Eletrônica; `50_pneumatic` → Pneumática; `30_hydraulic` e `60_energy` (água, refrigeração, solar térmico: circuitos de fluido) → Hidráulica; `98_graphics` → Documentação; grupos `auto.*` e tipos de CLP/módulos → Automação/CLP; demais → Elétrica.
- Conteúdo em uso fica sempre visível (ex.: projeto com CLP em modalidade sem CLP mantém a área CLP para editar o programa existente).
- CLP: nenhum código interno alterado (scan, Ladder, HMI, hardware, migração); só a visibilidade da aba/árvore.
- Testes (executados): 9 novos na suíte principal ("Etapa 2: …"). Resultados: npm test 681/681 · test:eletrica 32/32 + 15/15 · baseline-v8 141/141 · qet-library 9/9 · test:web 6/6 · lint OK.
- Limitações: Documentação controla só símbolos gráficos da coleção (PDF, listas e relatórios continuam sempre disponíveis); ferramentas da barra de desenho não mudam por modalidade (todas são elétricas/genéricas); rótulos de origem na biblioteca ficam para a Etapa 3.

## Plano em 8 etapas — Etapa 1: auditoria e baseline (concluída, aguardando aprovação)
- Commit auditado / ponto de rollback: `893418b`. Nenhuma alteração funcional (simulador e `dist/` intactos).
- Relatório: `docs/ETAPA1_AUDITORIA.md` (mapa dos subsistemas, matriz QET, inventário elétrico, CLP, ordem de migração, flags/rollback, decisões pendentes).
- Nova baseline elétrica: `tests/baseline-eletrica.test.mjs` + `tests/baseline/eletrica-baseline.json` (`npm run test:eletrica`): 32 cenários + 15 exemplos sem CLP (63 entradas). Regravar só com decisão registrada aqui.
- Resultados (2026-12-14): test:eletrica 32/32 + 15/15 · npm test 672/672 · baseline-v8 141/141 · qet-library 9/9 · test:web 6/6 · lint OK · qet-validate 68/68.
- Decisões pendentes: V9.11 × CLP congelado; rótulos de origem na biblioteca (Etapa 3); V9.10 fases B–E.

## V9.10 — simulação e renderização universais (em andamento, somente Web, fases A–E com aprovação entre fases)
Base real: V9.11 (`f795a02`), não a V9.9 citada na especificação. Ponto de reversão da fase A: `f795a02` (`git revert` do commit da fase A).
As imagens citadas na especificação (`assets/foto_01..04.png`) não vieram anexadas; as causas foram confirmadas por medição, não pelas fotos.

### Fase A — capa do PDF centralizada (concluída, aguardando aprovação)
- Causa confirmada (medida em pixels): `coverSVG` estimava a largura do wordmark VOLTACADEMY como `3,1 × tamanho`, mas a largura real
  em Arial negrito é ~`4,8 × tamanho`. O bloco ícone + texto ficava deslocado para a direita (29–62 mm) e, no retrato, passava da
  folha (A4 retrato: −12 a 308 mm numa folha de 210 mm). O título era cortado silenciosamente após 3 linhas (`slice(0, 3)`).
- Correção: um único modelo de layout em coordenadas da página (`coverLayout`), usado pela prévia e pelo PDF (mesmo SVG).
  - Larguras medidas com `canvas.measureText` na mesma pilha de fontes do rasterizador (`Arial, Helvetica, sans-serif`);
    tabela de métricas só como alternativa sem canvas.
  - Logo e título em blocos separados, ambos centrados na área útil.
  - Wordmark reduzido com escala única até caber em 84% da largura útil.
  - Logo do usuário mantém o limite de ampliação (`logoSize`).
  - Título com quebra por largura medida (palavra longa é hifenizada, nunca descartada), até 4 linhas, fonte reduzida só quando preciso.
  - Prévia remedida após `document.fonts.ready`.
  - A borda da prévia virou contorno (`box-shadow`), para não alterar a proporção da página.
- Testes (executados): 4 novos na suíte principal. O teste de centralização abre o **PDF exportado**, decodifica o JPEG da capa e mede
  os pixels: A4/A3 em retrato e paisagem, títulos curto, longo e de 60 “W”; logo e título dentro de ±1 mm e dentro da área útil.
  Varredura extra (script de apoio, 24 casos com e sem logo de imagem): maior desvio de 0,82 mm.
  Prévia na janela real a 360 px e 1280 px: proporção exata do formato, sem rolagem horizontal.
- Resultados: `npm test` 672/672 · baseline-v8 141/141 · qet-library 9/9 · test:web 6/6 · lint OK.
- Não testado: navegadores além do Chromium do Playwright; alternativa sem canvas (tabela de métricas) não exercitada isoladamente;
  zoom do navegador e tamanho de fonte do sistema não alteram o SVG (medidas absolutas), mas não foram testados em aparelho real.

## Linha de base (checkpoint)
- Commit da linha de base: `aaa71ed` (V8 0.8.0, versionCode 2). Checkpoint no GitHub: branch `checkpoint/v8-baseline` → `aaa71ed`
  (o envio de tags foi recusado pelo proxy da sessão com HTTP 403; a tag homônima existe só no clone local).
- Reversão: `git checkout origin/checkpoint/v8-baseline` (inspeção) ou `git revert` dos commits V9 (preserva histórico).
- Suíte completa em `aaa71ed`: 500/500 aprovados (execução de 2026-12-11).
- Linha de base: `tests/baseline-v8.test.mjs` + `tests/baseline/v8-baseline.json`: 141/141.
  Congela 27 exemplos (hash do formato salvo, comps, fios, bobinas/sinaleiros em repouso), 58 tipos,
  120 instruções Ladder, 23 aplicações, 23 exemplos e 23 exercícios. V9 pode acrescentar, nunca remover.
  `--update` só com decisão registrada aqui.

## Fontes auditadas
- QElectroTech: `qelectrotech/qelectrotech-source-mirror` @ `2b9018d` (clone raso, só leitura, nada executado).
- Elementos: `qelectrotech/qelectrotech-elements` @ `661f5e9` (árvore listada; amostras lidas com `git show`); biblioteca atualizada para `f8489ab` na Tarefa 6 · L1-A.
- Instalador anexado: **não recebido nesta sessão**; não usado.

## V9.2 — biblioteca unificada (concluída)
- Importador `scripts/qet-import.mjs --src <clone>`; saída versionada em `dist/qet-lib/` (index.js, 104 shards, licença,
  NOTICE, `import-report.json`). Fonte `qelectrotech-elements` @ `661f5e9` (desde a Tarefa 6 · L1-A: `f8489ab`): **9 028 fonte = 9 028 importados, 0 falhas**.
- Verificação independente `scripts/qet-verify.mjs --src <clone>`: 0 divergências (393 002 primitivas, 45 185 bornes).
- Testes: `tests/qet-library.test.mjs` (9/9: render de todos os símbolos, bornes, orientação, geometria, cache, licença),
  bloco V9.2 na suíte principal (14 testes; suíte 514/514), linha de base V8 141/141.
- Runtime (`comandos-eletricos.html`, seção "V9.2 Biblioteca unificada"): `QetLib` (lazy por `<script>`, cache memória +
  IndexedDB por versão), tipo `qet~<id>` pelo Proxy de `TYPES`, renderizador SVG próprio, gaveta "Biblioteca".
- Build Web (`scripts/build-web.mjs`) copia `dist/qet-lib` para `www/`; ZIP Web do release inclui `qet-lib/`.

## V9.3 — área de trabalho profissional (concluída, somente Web)
- Topo: menu global compacto (☰, Alt+M: Projeto, Editar, Exibir, Área de trabalho, Simulação, Ajuda), barra de áreas
  **Elétrica | CLP | HMI | 3D | Simulação | VOLT CORE** (Alt+1…6) e comandos contextuais à direita (ícones compactos,
  `TOPBAR` por tela; Ladder sem o Painel do diagrama). Cabeçalho mais baixo (≈ 42 px) = mais área de folha.
- Áreas mapeadas sobre as telas V8 (sem duplicar telas): Elétrica → Diagrama; CLP → Ladder do CLP do projeto (sem CLP:
  abre a pasta CLP); HMI → Operação; 3D → Vista 3D do diagrama; Simulação → Monitoramento; VOLT CORE → Início.
  Trocar de área só muda a tela: projeto, folha, seleção e sessão preservados (teste compara o arquivo salvo).
- Esquerda: barra lateral única = trilho + gaveta. Nova entrada **Projeto** (árvore: folhas → componentes por TAG,
  programas CLP, aplicação/HMI, filtro) ao lado das pastas V8 e da Biblioteca V9.2 (busca, favoritos, categorias
  recolhíveis, fabricante/família CLP). Gaveta fixável ao lado da folha (📌) e redimensionável (220–520 px).
- Direita: inspetor (Painel do projeto/Propriedades) redimensionável (280–600 px). Ctrl+B oculta a barra lateral,
  Ctrl+J o inspetor. Menu de contexto na folha (componente, fio, área vazia); o botão direito com ferramenta ativa
  continua cancelando a ferramenta (V8).
- Rodapé: barra de status com estado da simulação, diagnósticos, leituras, **área ativa** e **zoom** (clique enquadra).
  A navegação inferior V8 (Modo Foco) permanece; pode ser ocultada no desktop (Exibir › Navegação inferior).
- Preferências em `localStorage['va.ws.prefs']` (larguras, fixada, oculta, navegação), com try/catch; nada no projeto.
- Correções de layout encontradas na validação (defeitos V8): abaixo de 1100 px o Painel fechado ocupava uma célula da
  grade e jogava as ferramentas para baixo; conteúdo largo do Monitoramento alargava a página em 1024 px.
- Comportamento elétrico, formatos de arquivo, exemplos, exercícios, VOLT CORE e simulação: inalterados.
- Testes: bloco V9.3 com 26 testes (navegação, persistência, barra lateral, painéis, atalhos, menus, contexto, status,
  temas, layouts 1024–2560 px em 5 telas); 2 testes V8 de "ferramentas centralizadas" reescritos para o novo cabeçalho.
  Suíte 540/540; linha de base V8 141/141; biblioteca 9/9; lint e build Web OK.

## V9.4 — editor elétrico profissional (concluída com itens parciais, somente Web)
- Projeto/folhas: formato A5 (além de A4–A0) e **personalizado em mm** (100–2000); reordenar folhas (↑/↓ no Painel);
  **Propriedades e revisões** (instalação =, localização +, cliente, nº do desenho, padrão de folio `%id/%total`
  com `%plant`/`%loc`, folio por folha, tabela de revisões); carimbo mostra =/+, folio e revisão atual; **duplicar projeto**.
- Edição: **espelhar** (M; bornes e desenho, antes da rotação), **alinhar** (esq./centro/dir./topo/meio/base) e
  **distribuir** (≥ 3), **agrupar/desagrupar** (Ctrl+G / Ctrl+Shift+G; clicar num membro seleciona o grupo),
  **recortar** (Ctrl+X), **renumerar TAGs** por folha/coluna (bobina e contatos continuam com a mesma TAG; desativado
  em exemplos/exercícios). **Anotações** não elétricas: texto multilinha, retângulo, elipse, linha (fora da simulação,
  da BOM, das listas e da verificação).
- **Editor de símbolos** (menu Editar ou aba Meus da Biblioteca): linha, retângulo, elipse/círculo, arco, polígono,
  texto, texto do rótulo (TAG), bornes com orientação; selecionar/mover/excluir, estilos QET (tracejado, espessura,
  preenchimento); nome, prefixo de TAG, fabricante, referência, tipo de vínculo; pré-visualização; "Substituir no projeto".
  Salva em **Meus símbolos** (`localStorage['va.qet.user']`) e no arquivo do projeto (`symbols`). Id por conteúdo
  `q` + 10 hex (hash próprio; uuids de borne fora do hash).
- **ELMT**: leitor/gravador próprios no navegador (DOMParser; mesmo modelo de primitivas do importador V9.2); importar
  `.elmt` para Meus símbolos e exportar qualquer símbolo. Ida e volta preserva a definição.
- **`.qet`**: importação (0.80–0.200: coleção embutida, folhas com grade cols×colsize/rows×rowsize → tamanho
  personalizado, elementos com posição/orientação/espelho/TAG/informações, condutores pelo id de borne do formato antigo
  e por uuid de elemento/borne do novo, segmentos → dobras, número/cor/seção, textos livres (rich text → texto),
  linhas/retângulos/elipses → anotações, planta/local/revisão) com **relatório** do que não entrou (imagens, tabelas,
  polígonos/caminhos livres, elementos sem definição, condutores sem borne); abrir como projeto ou adicionar folhas.
  Exportação 0.80 com coleção embutida; componentes VoltAcademy viram símbolos ELMT gerados do próprio desenho e levam
  `voltacademy_type`/propriedades em `elementInformations`, voltando **nativos e simuláveis** ao reimportar.
  Validação: `scripts/qet-validate.mjs --src <clone>` em 68 projetos reais (fora do Git) — 68/68 importados, 3 288/3 288
  condutores ligados, 68/68 XML válidos, 68/68 idênticos após exportar e reimportar (tabela em `V9_FEATURE_PARITY.md`).
- **Listas e relatórios** (menu Projeto): componentes (local folha.coluna+linha, fabricante, referência), bornes,
  réguas de bornes, condutores (nº, origem, destino, cor, seção), referências cruzadas (bobina/temporizador/símbolo
  mestre → contatos; contatos sem mestre; renvois), CSV (;) de cada lista, **SVG da folha** e **impressão** direta
  (uma folha por página); PDF V8 inalterado.
- Correções encontradas na validação: `QetLib.row` quebrava sem o índice da biblioteca carregado (símbolos do usuário);
  `nativeSave` (Android) só aceitava .json/.pdf/.csv.
- Comportamento elétrico, simulação, CLP/Ladder, HMI, formato `version: 6` (campos novos opcionais: `meta`, `revs`,
  folha `w`/`h`/`folio`, comp `mx`/`grp`/`qinfo`, fio `qcolor`/`qsection`): inalterados para projetos existentes.
- Testes: bloco V9.4 com 31 testes; teste V9.2 das abas da Biblioteca atualizado (nova aba Meus).
  Suíte 571/571; linha de base V8 141/141; biblioteca 9/9; lint e build Web OK; `qet-validate` 68/68.

## V9.5 — integração unificada de engenharia (concluída com itens não suportados, somente Web)
- **Modelo canônico único**: continua sendo o `doc` V8 (nenhum gerenciador de estado novo, nenhuma cópia de dispositivo).
  `EngModel` só *deriva* identificadores estáveis: `projectId` (`doc.pid`, `P` + 10 hex, criado sob demanda e salvo),
  `componentId` (= `c.id`), `deviceId` (`D:` + componente mestre do TAG: CLP, bobina/carga ou o primeiro),
  `terminalId` (`<comp>:<borne>`, a mesma chave do motor elétrico), `signalId` (`N:` + menor terminalId da rede),
  `tagId` (`T:D:<TAG>` para campo, `T:<plcId>/<VAR>` para CLP), `plcId` (= id do CLP) e `ioAddress` (`<plcId>/I0.0`,
  exibido `A1.I0.0`). `EngModel.snapshot()` reúne tudo para inspeção/testes.
- **Hardware de CLP**: modelos V8 preservados (CLP configurável, famílias, presets). O mesmo componente é o hardware no
  diagrama, a CPU do Ladder e a fonte das TAGs da HMI; E/S reais = bornes `i*/q*` do próprio símbolo. Módulos de
  expansão: o V8 modela a CPU com até 64 ED/48 SD em um único perfil (lista `modules` vazia — sem modelo novo inventado).
  **Vários CLPs**: endereços qualificados pelo CLP; validação de TAG de CLP duplicada, duas saídas no mesmo sinal
  (escrita conflitante), CPU CC ligada direto à rede CA (e CA na saída CC da fonte), comum de entradas CC no neutro,
  endereço declarado fora do hardware e endereço declarado duas vezes; alimentação não ligada (aviso).
- **Símbolo × comportamento**: um símbolo QET passivo (`qet~<id>`) recebe um **perfil de comportamento** validado no
  inspector (Comportamento → Perfil → Atribuir). O componente passa a ter o **tipo nativo V8** (motor elétrico, CLP e
  HMI inalterados) e guarda o desenho em `c.sym` + mapa de bornes `c.smap` (borne nativo → borne do símbolo); os fios
  são reescritos (`t0/t1` → `a/b`) e "Voltar a somente gráfico" desfaz. Mapa automático pelo número do borne (A1, 13, U…)
  e depois pela posição; recusa mapas incompletos/duplicados e fios em bornes fora do perfil. Sugestão pelo nome
  (pt-BR/inglês/francês) e pelo arquivo do símbolo — o usuário confirma. Perfis: botões, emergência, seletoras,
  contatores/relés (bobina, contatos, força), temporizadores (TON/TOF e contatos), disjuntores/fusíveis, relé térmico,
  motores, sensores/fins de curso/boias/fotocélulas, transformadores, fonte CA/CC, sinalização.
  Estado no desenho (indicador verde) durante a simulação. Salvar/reabrir e `.qet` exportar/importar preservam
  `sym`/`smap` (definição embutida em `symbols`).
- **Não suportados (relatados, ficam passivos)**: módulos/cartões de CLP do QET (usar o CLP configurável V8),
  inversores/soft-starters e componentes pneumáticos/hidráulicos — não há modelo validado no motor V8. Símbolo
  passivo ligado a componente simulado gera aviso ("não conduz").
- **Varredura determinística** (inalterada, documentada em `V95_SCAN_ORDER`): circuito → imagem de entradas do CLP →
  escritas da HMI aplicadas no início da varredura → Ladder (passo fixo) → imagem de saídas → resolução elétrica
  (bobinas, contatores, motores) → HMI/2D/3D leem o estado resolvido. Escritas ficam em fila (sem laço de eventos).
- **Registro único de TAGs** (`TagRegistry`): dispositivos de campo (botões, emergência, seletoras, térmico = RW de
  operação; bobinas, sinaleiros, temporizadores, motores = R) e variáveis do CLP (entradas físicas e saídas = R;
  memória escrita pelo Ladder = R para evitar escrita concorrente; demais memórias = RW com tipo/faixa validados).
  Painel "TAGs compartilhadas" na Operação/HMI genérica.
- **Segurança**: aviso fixo de que a emergência e demais recursos de segurança são didáticos, não certificados, e que o
  VoltAcademy não comanda hardware real (inspector da emergência vinculada, painel de TAGs, verificação de integração).
  Escritas da HMI alteram só o estado da simulação. Erros de integração entram na verificação do projeto.
- **Menu Projeto**: "Integração: verificar projeto…" (resumo do modelo, verificações, ciclo de varredura) e
  "Projeto de aceitação V9.5 (CLP + HMI)".
- **Aceitação**: projeto integrado (CLP A1 8/6 relé 24 Vcc, fonte G1, S1 NA em I0.0, S0 NF em I0.1, emergência SE1 NF
  em I0.2, FT1 em I0.3, K1 em Q0.0, H1 em Q0.1, H2 em Q0.2, força com disjuntor-motor/térmico e motor M1, Ladder com
  selo, emergência, sobrecarga e bloqueio pela HMI). Verificado: partida, selo, S0, emergência (desliga, impede nova
  partida, H2), sobrecarga, bloqueio/desbloqueio pela HMI, permissões, salvar/reabrir, mesmo S1 desenhado com símbolo
  QET vinculado ao perfil "botão NA".
- Formato `version: 6` com campos opcionais novos: `pid` (projeto), comp `sym`/`smap`. Projetos V8 salvam idênticos
  (linha de base 141/141 com o hash de formato dos 27 exemplos).
- Testes: bloco V9.5 com 16 testes. Suíte 587/587; linha de base V8 141/141; biblioteca 9/9; lint e build Web OK;
  `qet-validate` 68/68 (sem regressão).

## V9.6 — sistema visual inteligente (concluída, somente Web)
- **Três modos de exibição** (painel Visualização, menu Exibir, `Alt+Shift+1/2/3` exibidos no menu; status mostra o modo;
  escolha salva em `voltacademy.vmode`). Os modos mudam só a apresentação: nenhum dado do projeto, nenhum borne e nenhum
  passo da simulação depende deles.
  - **Técnico**: geometria normativa (símbolos V8/QET originais), desenho em repouso mesmo simulando, condutores
    acromáticos, sem placas, crachás ou brilho; exportação SVG e impressão monocromáticas (só cinzas, mesma geometria).
  - **Didático**: cores semânticas por placa, visual 2D realista existente, rótulos de bornes de símbolos QET, crachá de
    categoria e prévia do componente ao passar o mouse (cartão gerado sob demanda e em cache).
  - **Simulação**: estados dinâmicos (condutor energizado, bornes ativos, contato/bobina, motor, falhas, LEDs do CLP),
    com placa de cor e crachás de **texto** de estado (LIGADO, ACESO, GIRANDO ↻/↺, TRAVADO, DISPARADO, FALHA, RUN/STOP).
- **Perfis visuais reutilizáveis** (`VISUAL_PROFILES`) aplicados por regra de categoria (`VP_RULES`, tipo nativo) e, para
  símbolos QET, pelo perfil de comportamento sugerido na V9.5; nenhum símbolo é restilizado à mão. Emergência: atuador
  vermelho sobre fundo amarelo (sempre identificada por texto "EMERGÊNCIA"); partida verde; rearme azul (por perfil ou
  TAG `SR…`/"rearme"/"reset"); parada, proteção, contatores/relés e fontes em neutros industriais (contator ganha placa
  de estado ativo); motor azul industrial; CLP com aparência por fabricante (Siemens petróleo, Schneider verde, Rockwell
  grafite); sinalização usa a cor da lâmpada.
- **Override por componente**: campo "Aparência" no inspector grava `c.vis` (perfil ou `none`); "Automática" remove o
  campo. Campo opcional do formato `version: 6`; projetos sem `vis` salvam idênticos.
- **Desempenho**: o fundo animado (JarvisNet) fica desligado no Diagrama/TAGs/Monitor (só um traço leve no modo Simulação
  rodando); VOLT CORE inalterado. No Técnico o diagrama não é redesenhado a cada quadro nem a cada mudança de estado;
  com `prefers-reduced-motion` o laço de quadros cai para 4 Hz e o fluxo animado dos condutores é ocultado; o
  `ResizeObserver` do quadro só redesenha quando o tamanho muda. Nenhum contexto WebGL/canvas novo (reuso dos renderizadores).
- Medições (Chromium headless, 1 s, partida direta com motor girando): Simulação ~30 renderizações/s de ~1,4 ms;
  Didático ~44/s de ~1,7 ms; Técnico 0/s; movimento reduzido 4/s; canvases 5 → 5 após alternar os modos.
- Testes: bloco V9.6 com 12 testes (traço de simulação e arquivo idênticos nos três modos, geometria/bornes/condutores,
  perfis, QET automático, override, crachás sincronizados com TagRegistry, Técnico acromático, contraste WCAG nos temas
  claro e escuro, exportação idêntica e monocromática, UI/persistência, inspector, desempenho).
  Suíte 599/599; linha de base V8 141/141; biblioteca 9/9; lint e build Web OK. Atalho Alt+Dígito (área de trabalho)
  deixou de capturar Alt+Shift+Dígito (modos).

## V9.7 — validação da versão Web (concluída, somente Web)
- **Regressão**: suíte 607/607 (8 testes novos V9.7), linha de base V8 141/141, biblioteca QET 9/9, lint OK,
  `test:web` 6/6 (novo: build de produção por HTTP com CSP), 68/68 projetos `.qet` reais (ida e volta idêntica).
  Detalhes em `V9_TEST_REPORT.md`.
- **Segurança**: harness hostil (522 valores) achou 7 vias reais de injeção (logo, cor de condutor/anotação,
  coordenadas/rotação, nº de condutor, parâmetros numéricos, nome de borne `.elmt`) — corrigidas com `finNum`,
  `safeColor`, `safeImageData`, `stripAttrChars` (campos não textuais) e `qetSafe`; XML com DOCTYPE/ENTITY ou > 64 MB
  recusado. CSP por hash em `www/_headers`/`www/csp.txt` (gerados por `scripts/build-web.mjs`).
- **Confiabilidade**: `loadRepair` (recusa outro `kind`, `version` > 6 e arquivo sem componente válido; remove condutores
  sem borne válido; renomeia IDs duplicados; limita coordenadas; relata "Projeto reparado ao abrir"). Salvamento com cópia
  `voltacademy.ce.doc.prev` (rotação ≥ 60 s) e recuperação em `continueProject` (danificado vai para
  `voltacademy.ce.doc.damaged`); falha de gravação avisa uma vez e retoma. Aviso `tag-dup` em `v95Checks`.
- **Desempenho** (`scripts/perf-web.mjs`, Chromium 158 headless/SwiftShader; antes → depois, 3 execuções): pronto
  802 → 694–793 ms; tela inicial 12 → 34–42 fps (VOLT CORE detecta WebGL por software: níveis menores e 20 fps);
  biblioteca índice 169 ms, busca ~3–4 ms (máx. 8), primeiro grupo 105 ms; diagrama 1 000 comp./1 320 cond.: carga 19 ms,
  troca de folha 45–61 ms, passo de simulação ~6 ms, simulação 19 → 21–23 fps (limite = pintura SVG nativa), heap 25 MB;
  HMI → bobina 12–22 ms; troca de área de trabalho 70–80 ms. `FrameCost`: intervalo de redesenho 33–200 ms pelo custo.
- **Implantação**: `www/` estático, sem instalação; exemplo nginx e checklist em `V9_WEB_DEPLOYMENT.md`. Nada publicado.
- **Licenças**: auditoria sem código de terceiros no HTML; crédito CC-BY 3.0 também no painel Ajuda (`#hpCredits`);
  obrigações em `V9_WEB_DEPLOYMENT.md` §4. Sem `LICENSE` do próprio app (decisão do proprietário).
- Navegadores: só Chromium testado; Chrome/Edge/Firefox/Safari não testados (`V9_KNOWN_LIMITATIONS.md`).

## Decisões
1. Integração nativa *clean-room*: nenhum código GPL do QET no VoltAcademy; interoperar via formatos `.qet`/`.elmt`.
2. Símbolos: tipo dinâmico `qet~<uuid>` pelo mesmo Proxy que já gera `clp~`; símbolos usados vão para
   `doc.symbols` (opcional), como a `collection` embutida do `.qet`.
3. Formato de projeto permanece `version: 6` com campos opcionais; nada muda para projetos V8.
4. Símbolos importados são passivos até terem mapeamento explícito para um tipo com comportamento V8.
5. (V9.2) ID estável = `q` + 10 hex do SHA-1 do caminho oficial na coleção (o mesmo caminho que o QET usa em `common://`);
   uuid original guardado na definição. Tipo no projeto: `qet~<id>`; bornes `t0..tn` na ordem do arquivo.
6. (V9.2) Escala fixa 2 (grade QET 10 → grade VoltAcademy 20); coordenadas originais guardadas sem alteração.
7. (V9.2) Projeto grava em `symbols` só as definições usadas, que prevalecem sobre a biblioteca (formato 6 inalterado
   para projetos sem símbolos QET: `symbols` ausente). Definição ausente → marcador "?" mantendo bornes e fios.
8. (V9.2) Grupos Elétrica/Automação = classificação pelo caminho oficial (regras no importador); o restante fica em
   "Demais categorias QElectroTech" e a árvore original fica sempre disponível. Contagens em `import-report.json`.
9. (V9.2) CLP: nenhum perfil novo. Símbolos QET com família reconhecida (Micro800 5, S7-1200 73, M221 5) só apontam
   para a família V8 (`PLC_FAMILIES`); o perfil simulável continua sendo o CLP configurável V8. Sem especificação inventada.
10. (V9.2) Favoritos/recentes por navegador (`localStorage` `va.qet.fav` / `va.qet.recent`), valendo para peças V8 e QET.
11. (V9.4) `.qet`/`.elmt` lidos e gravados por código próprio a partir do formato XML observado nos arquivos (nenhum código
    do QElectroTech); exemplos `.qet` usados só para validação local, nunca versionados.
12. (V9.4) Mapeamento de coordenadas `.qet`: mundo = QET × 2 (hotspot = origem); borne do arquivo fica 4 u antes da ponta
    (corrigido pela orientação); folha personalizada = 60 + grade × 2 (+ carimbo VoltAcademy de 84 u).
13. (V9.4) Elementos QET importados são gráficos (não simulam); só componentes exportados pelo VoltAcademy (com
    `voltacademy_type`) voltam nativos.
14. (V9.4) Biblioteca do usuário por navegador (`va.qet.user`); o projeto continua autossuficiente via `symbols`.
15. (V9.5) Gráfico separado do comportamento: o componente executável mantém `type` nativo (todo o motor V8 segue
    funcionando sem mudanças) e o símbolo QET fica em `c.sym`/`c.smap`; geometria via `symGeom/termsOf`.
16. (V9.5) Identificadores derivados do `doc` (sem segundo modelo); só `pid` é persistido, criado sob demanda para não
    alterar o formato salvo de projetos V8.
17. (V9.5) Sem comportamento inventado: inversores, pneumática/hidráulica e módulos de CLP do QET ficam passivos e são
    relatados; a emergência é didática (não certificada) e nada controla hardware real.
18. (V9.5) HMI escreve só em TAGs RW; entradas físicas, saídas e memórias escritas pelo Ladder são somente leitura.
19. (V9.6) Modo de exibição é preferência da interface (localStorage), não do projeto; o arquivo guarda apenas o override
    opcional `c.vis`. Exportação SVG/impressão nunca leva placas/crachás de tela; no Técnico sai monocromática.
20. (V9.6) Cor nunca é o único portador de estado ou segurança: todo estado colorido tem crachá de texto, e a emergência
    tem rótulo fixo.

## Conflitos identificados (V8 × QET)
| # | Conflito | Tratamento proposto |
|---|---|---|
| C1 | `load()` rejeita tipo desconhecido | Tipo `qet~` resolvido pelo Proxy antes da checagem; arquivo sem o símbolo → marcador visual, não erro |
| C2 | Símbolos V8 são funções de desenho em código; QET usa XML de primitivas | Renderizador `.elmt`→SVG separado; tipos V8 não são redesenhados |
| C3 | Coordenadas: V8 usa bornes `[x,y]` relativos e rotação própria; QET usa hotspot + orientação n/s/e/w | Conversão na importação (hotspot → origem), orientação guardada no borne |
| C4 | Identificação: V8 usa `tag` como chave do motor e do CLP; QET usa `label` + planta/local | `tag` continua chave; `info.label` mapeia para `tag` na importação; prefixos =planta +local só de exibição |
| C5 | Contatos V8 seguem a bobina pelo `tag`; QET liga mestre/escravo por uuid | `link` opcional apenas para referência/navegação; o motor continua pelo `tag` |
| C6 | Fios V8 sempre ponta a ponta entre bornes; QET permite condutores livres/flutuantes | Importação descarta ou reporta condutores sem borne |
| C7 | Arquivo único offline × coleção de ~10 mil arquivos | Subconjunto embutido + carregamento sob demanda de pacote de índice; atribuição CC-BY |
| C8 | Licenças: QET GPL-2.0+, coleção CC-BY 3.0 + proibição de uso para ML, fontes osifont GPL-3 / Liberation OFL | Não copiar código; usar fontes do sistema; atribuição; não usar símbolos como dados de treino |
| C9 | Regra Web+APK do `CLAUDE.md` × pedido "somente Web" da V9 | V9.1/V9.2 entregues só Web (instrução explícita do pedido); APK não gerado → entrega parcial pela regra do `CLAUDE.md`. **Pendente:** decisão do proprietário |

## Riscos
- (V9.2) Tamanho: biblioteca completa = 34 MB em 104 shards (índice 2,8 MB), carregada sob demanda; o arquivo único continua
  funcionando sozinho (projetos com símbolos QET abrem pelas definições gravadas), mas a gaveta precisa da pasta `qet-lib/`.
- (V9.2) Classificação por caminho é heurística: 5 005 símbolos ficam em "Demais categorias" (vistas frontais, montagem,
  energia/hidráulica predial, EN 60617 etc.).
- Volume da coleção (9 024 símbolos) × tamanho do arquivo único e desempenho no celular.
- Variações do formato `.elmt`/`.qet` entre versões (0.90 a 0.100 observadas); textos dinâmicos e fontes.
- Expectativa de "paridade total": recursos como `.qetdb`, scripting e importadores EPLAN ficam fora do roadmap.
- O espelho do QET é a branch de desenvolvimento (não versão estável): recursos podem mudar.

## V9.8 — QET Native Integration & UX Refinement (concluída, somente Web)
- Checkpoint reversível: branch `checkpoint/v9.7-web` → `5eeda2c` (linha de base: 607/607, 141/141, 9/9, web 6/6, 68/68).
- **A · Biblioteca única**: barra lateral só com Projeto e Biblioteca; os atalhos Alimentação/Comando/Contatores e
  relés/Proteção/Cargas/CLP saíram da barra e viraram nós da árvore (`LIB_TREE`); `setActiveCategory('Proteção')` antigo
  abre a Biblioteca no nó certo (`libFocus`). Nenhum dado, tipo, id ou alias removido. Árvore: Elétrica e Automação/CLP
  (agrupadores de navegação), Pneumática/hidráulica, **Coleção QElectroTech com a hierarquia original completa** (sem
  "Demais categorias"), Meus componentes; favoritos, recentes, filtros de fabricante/modelo (134 fabricantes da
  categoria "Artigos de fabricantes"). Contagem mostrada 9 086 = 9 028 QET (184 duplicatas marcadas) + 58 nativos.
  Carga sob demanda: 40 itens por nó, "Mostrar mais" +120, shards só das linhas visíveis; estado aberto em
  `localStorage 'va.lib.open'`. Perfil funcional mostrado por símbolo ("perfil: …" ou "somente gráfico"); módulos de
  saída de CLP não são mais sugeridos como contator.
- **B · TAGs e números**: `labelLayout` com caixas aproximadas (`LBX`), candidatos (padrão, direita, esquerda, acima,
  abaixo para TAG; ao lado do segmento em 5 frações × 2 distâncias para número) e detecção de colisão contra símbolos,
  bornes, fios e outros rótulos. Halignment do QET respeitado (âncora fixa). Arrastar o texto do item selecionado grava
  `c.tagOfs` / `w.noOfs` (opcionais, coordenadas locais, giram/espelham com o símbolo), ocultar (`tagHide`/`noHide`) e
  restaurar no inspector. Colisão sem espaço: contorno tracejado laranja só na tela. Conectividade intocada.
  Medição nos 27 exemplos (41 folhas): TAGs 2/359 em colisão; números 9/747 (antes 49).
- **C · Folhas, menus, ações**: registro único `ACTIONS` (31 ações; `QET_ACTION_REGISTRY.md`); menus de contexto de
  folha, componente, condutor e árvore; duplo clique em área vazia → Propriedades da folha; folha ganhou campos
  opcionais `rev`, `author`, `date`, `noGrid`, `noRul`, `noStamp`, `vars` e o projeto `vars` (`%{nome}` no título e na
  numeração); adicionar/remover coluna e linha; F2 / Shift+F2.
- **D · Paridade**: `V9_FEATURE_PARITY.md` reclassificado (IMPLEMENTED 22 · PARTIAL 25 · MISSING 11 · NOT_APPLICABLE 4);
  sem declaração de paridade total.
- Formato: `version: 6` inalterado; só campos opcionais novos, saneados em `load` (`lblFields`, `sheetExtra`,
  `sanitizeVars`). Projetos antigos salvam idênticos (linha de base 141/141).
- Testes: ver `V9.8_REGRESSION_REPORT.md`.

## V9.11 — Universal PLC Master Integration (concluída, somente Web)
- Base declarada: V9.9 `8816f7b` (V9.10 não recebida). Nada em `android/`, Capacitor ou scripts de release foi alterado.
- **Catálogo (A)**: `scripts/plc-hardware-coverage.mjs` classifica os 780 ativos de automação da coleção QET (CPU, rack, DI, DQ,
  AI, AO, mistos, TC, RTD, contador, comunicação, fonte, especiais) → `dist/qet-lib/hardware.js` (carregado junto com
  `behavior.js`), `hardware-report.json` e `PLC_HARDWARE_COVERAGE.md`. Resultado: 0 VALIDATED · 142 GENERIC_CONFIGURABLE ·
  466 PARTIAL · 39 UNSUPPORTED · 133 DOCUMENTATION_ONLY. Fichas de fabricante inacessíveis (rede) → nada marcado VALIDATED;
  contagens só do símbolo, senão contagem assumida editável (`c.cfg.desc` / `c.mcfg.assumed`).
- Biblioteca: Automação / CLP mostra presets nativos de módulos (`mod~di~8`, `mod~di~16`, `mod~dq~8`, `mod~mix~8~8`,
  `mod~ai~4`, `mod~ao~2`, `mod~aio~4~2`, `mod~tc~4`, `mod~rtd~4`, `mod~cnt~2`, `mod~com~0`), novo grupo
  "Instrumentação de campo" (`transmissor`, `termopar`, `pt100`, `atuador_analog`) e etiqueta "hardware: tipo (status)" nos
  símbolos QET de automação.
- **CPU mestre e topologia (B)**: inserir CPU QET classificada cria uma CPU nativa `clp~` (um plcId) com o símbolo QET
  preservado ao lado (`c.qlook`, salvo em `symbols`), família (`c.cfg.family`), fabricante/modelo. Módulos QET viram `mod~`
  com `c.mcfg` (família, fabricante, modelo, status, origem). Topologia em `c.hw = { plc, bus: local|remote, rack, slot, base? }`.
  Associação automática só com uma CPU compatível; ambígua → diálogo compacto; sem CPU → "NÃO ATRIBUÍDO", visível, sem E/S.
  Bloqueios: família incompatível, slot ocupado/inválido, endereço duplicado (base manual), nó remoto sem adaptador COM no
  slot 0. Reatribuir/remover com prévia de impacto (endereços, referências do Ladder, ligações HMI, TAGs órfãs); o Ladder só
  é reescrito na mesma CPU e com confirmação; remoção nunca apaga Ladder/HMI e órfãos aparecem na validação (`hw-orphan-tag`).
  Multiparte: a 1ª parte cria o dispositivo; as outras ficam como vista gráfica com oferta de vínculo explícito (`c.view`).
- **E/S compartilhada (C)**: canal estável `chId = <moduleId>:<borne>`; endereço genérico por CPU — "por slot" (padrão:
  I8.0/Q8.0 e IW96/QW96 + 4 bytes/32 bytes por slot; nós remotos depois dos slots locais) ou "sequencial". Alias
  `<TAG>_<sinal><k>` (ex.: `A2_DI0`, `A4_AI0`) no Ladder, monitor, datalist e HMI. Entidades canônicas em `hwIO()`.
  AI: 0…27648 nominal, escala de engenharia por canal, saturação −4864/32511 (UNCERTAIN), 4–20 mA < 3,6 mA = fio rompido
  (BAD, 32767), polaridade/sinal incompatível (BAD). TC J/K/T/E/N e RTD Pt100/Pt1000 em 0,1 °C, faixas IEC, sensor aberto
  (BAD, 32767), tipo diferente / fora da faixa (UNCERTAIN), junta fria ideal a 25 °C. AO: bruto → mA/V → % do atuador; saída de
  corrente sem carga = BAD; STOP/falha/sem alimentação = 0. Contador: bordas por passo de simulação, reset por bit Q.
- Varredura determinística (`HW_SCAN_ORDER`): circuito → amostragem dos módulos (1 por passo) → escritas HMI → Ladder 10 ms →
  saídas CPU/módulos → solver → snapshot `sim.hwio`. E/S remota: 20 ms de latência em cada sentido.
- HMI: candidatos automáticos de TAG (E/S da CPU, canais e valor de engenharia `T:H:<chId>` com unidade e qualidade), todos
  somente leitura; escrita continua restrita às memórias RW. Símbolos com LEDs RUN/ERR reais, valor + marca de qualidade
  (✓ ! ✕), sem fundo cinza novo (a placa clara do CLP nativo, V9.6, foi mantida como estava).
- Formato: `version: 6` inalterado; campos opcionais `hw`, `mcfg`, `qlook`, `qroot`, `prof`, `view`, `cfg.family`,
  `cfg.hwaddr`, propriedades dos instrumentos. Projetos antigos abrem e salvam idênticos (teste V9.11-4).
- Testes (2026-12-12): suíte principal 668/668 (bloco V9.11 = 20 testes, aceitação 1–5), linha de base V8 141/141,
  biblioteca QET 9/9, implantação Web 6/6, lint OK, `qet-validate` 68/68 ida-volta. Não testado: navegadores além do
  Chromium do Playwright, celular real.
- Pendências: fichas oficiais (liberar hosts dos fabricantes) para promover modelos a VALIDATED; endereçamento nativo
  Rockwell/Delta/Siemens real; contagem de E/S das CPUs; 2D/3D dos módulos na HMI 3D; navegadores reais e celular.

## V9.9 — QET Simulation Integration (concluída, somente Web)
- Checkpoint reversível: branch `checkpoint/v9.8-web` → `13b43c6` (627/627, 141/141, 9/9, web 6/6, 68/68).
- **A · Renderização**: causa do fundo cinza = placa do perfil visual V9.6 (`vp-plate vp-device`, #EDEFF2) sobre a caixa
  inteira da definição QET. Agora: sem placa em repouso para símbolos QET; realce só ativo, limitado ao desenho
  (`qetDrawBox`). Geometria, bornes, transformações, âncoras de texto e espaçamento V9.8 inalterados.
- **B · Registro compartilhado**: `qetBehaviorOf(D, meta)` (metadado QET → numeração IEC → nome; nunca semelhança gráfica)
  + `QetBehavior` (mapa verificado em `dist/qet-lib/behavior.js`, carregado com o índice) + `scripts/qet-behavior-coverage.mjs`
  (testa cada candidato no motor real). Definição (`.elmt`), instância (`c.sym`/`c.smap`), perfil (tipo nativo), estado
  (`sim`) e perfil visual seguem separados. Inventário: V 389 · P 1 112 · G 3 031 · U 4 496 (`QET_BEHAVIOR_COVERAGE.md`).
  Ligação automática ao inserir (`qetAutoBind`, TAG com prefixo da função) e ao abrir (`qbMigrate`, TAG preservada);
  troca de TAG genérica só por `comp.retag` (32ª ação). Novo tipo oculto `borne`. Perfis de CLP V8 intocados.
- **C · Estado visual**: símbolo importado ligado usa o mesmo `compState` dos nativos: realce semântico quando ativo +
  crachá textual (LIGADO, TEMPO x %, ATUADO, GIRANDO…); contatos seguem a bobina pela TAG (inclusive entre folhas);
  parar limpa tudo; Técnico continua normativo; nenhum laço novo de animação.
- **D · Aceitação**: 21 testes V9.9 (bloco próprio) + `v95Checks` `open-sym`/`coil-short`. Ver `V9.9_REGRESSION_REPORT.md`.
- Formato: `version: 6` inalterado; nenhum campo novo no arquivo (a ligação usa `sym`/`smap` da V9.5).

## Pendências
- [ ] Autorização para publicar a V9 Web (hospedagem) e definir a próxima fase.
- [ ] Validação visual da V9.9 pelo proprietário com as capturas originais (não anexadas): ausência do cartão cinza,
      realce das bobinas importadas, avisos de E7–E15. Conferir projetos próprios abertos após a migração automática.
- [ ] V9.9 parciais: 1 112 símbolos PARTIAL exigem confirmação do perfil no inspetor (seletoras/comutadores sem NA/NF,
      proteções sem tipo no nome, bobinas com bornes extras, transformadores/fontes sem tensão nominal); mestres
      comutadores e bornes de vários níveis sem modelo; CLP/inversor/fluido do QET sem simulação.
- [ ] Validação visual da V9.8 pelo proprietário: árvore da biblioteca, posição de TAGs/números nas capturas originais,
      menus de contexto, Propriedades da folha. Fontes no navegador diferem das do QET: posições são aproximadas.
- [ ] V9.8 parciais: atalhos antigos ainda fora do `ACTION_KEYS`; adicionar coluna não aumenta o formato da folha;
      variáveis só no título/numeração; 9 números de condutor ainda em colisão nos exemplos (sinalizados para ajuste);
      virtualização da lista usa paginação por nó (40 + 120), não rolagem virtual.
- [ ] Testar Chrome/Edge, Firefox e Safari reais (só Chromium headless foi testado na V9.7).
- [ ] Definir a licença do código do VoltAcademy (repositório sem `LICENSE`).
- [ ] Validação visual da V9.6 pelo proprietário (três modos, temas claro/escuro, impressão monocromática, prévia).
- [ ] V9.6 parciais: prévia de componente só com mouse (sem toque longo no celular); aparência de fabricante do CLP é
      paleta (sem marcas/logotipos); PDF continua no estilo V8 (o modo monocromático vale para SVG e impressão).
- [ ] Validação visual da V9.5 pelo proprietário (inspector Comportamento, painel de TAGs, verificação de integração).
- [ ] V9.5 não suportado/parcial: inversores, pneumática/hidráulica, módulos de expansão de CLP como hardware separado,
      E/S analógicas no CLP V8, perfis para símbolos QET de CLP, cena 3D específica do projeto de aceitação (usa a cena
      genérica da Operação), estado animado do símbolo QET (indicador, não redesenho).
- [ ] Abrir no QElectroTech desktop os `.qet` e `.elmt` exportados pelo VoltAcademy (validação do proprietário).
- [ ] Validação visual da V9.4 (editor de símbolos, relatórios, projeto `.qet` importado, impressão no navegador).
- [ ] V9.4 parciais: modelos de carimbo, polígono livre como anotação, imagens/tabelas do `.qet`, fórmulas de
      numeração, edição de `elementInformations` por instância, filtro de seleção, cabos, PNG/DXF, edição de vértices
      no editor de símbolos.
- [ ] Validação visual da V9.3 pelo proprietário no navegador (desktop); decidir se a navegação inferior deve ficar
      oculta por padrão no desktop (hoje: modo V8 com recolhimento automático; opção em Exibir).
- [ ] Validação visual pelo proprietário de símbolos com textos (fontes são aproximadas).
- [ ] Decidir C9 (APK nas entregas V9).
- [ ] Instalador mencionado no pedido não foi anexado (opcional; a fonte oficial já cobre a auditoria).
- [ ] Sincronizar a pasta local do proprietário (Remote Control indisponível; `git pull` manual).
- [ ] Herdadas da V8: GitHub Release v0.8.0 (autorização) e validação do APK 0.8.0 no celular.
