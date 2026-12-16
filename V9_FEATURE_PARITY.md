# V9_FEATURE_PARITY — QElectroTech × VoltAcademy

## Situação atual (Tarefa 6 · T6-B, 2026-12-16)

A matriz **canônica** agora é `docs/paridade/matriz.json`. Dela são gerados:
- `docs/paridade/PARIDADE_QET.md`: a matriz legível, com estado, evidência, limitações, código, risco e prioridade de cada item;
- `QET_ACTION_REGISTRY.md`: as 237 ações do QElectroTech e as 39 do VoltAcademy, cada uma ligada a um item.
- `docs/paridade/BACKLOG.md` (T6-C): as 69 lacunas em 29 entradas e 5 lotes, a partir de `docs/paridade/backlog.json`.

Comando de geração: `npm run paridade:gerar`. O teste `tests/tarefa6-paridade.test.mjs` (`npm run test:paridade`, também na cadeia `npm test`) confere a matriz contra o código, os testes, os inventários e o registro carregado no navegador.

- Referência do VoltAcademy: commit `f389ec8` (T6-A).
- Fontes: `qelectrotech-source-mirror@b4ee2fb` e `qelectrotech-elements@f8489ab`.
- Inventário: `docs/paridade/INVENTARIO.md` (T6-A).

**Critério estrito.** IMPLEMENTADO E TESTADO só vale com um teste automático existente que cubra o comportamento; sem esse teste, o item é PARCIAL. NÃO APLICÁVEL sempre traz justificativa. **Paridade total não é declarada.**

| Estado | Itens |
|---|---|
| IMPLEMENTADO E TESTADO | 47 |
| PARCIAL | 43 |
| AUSENTE | 21 |
| NÃO APLICÁVEL | 6 |
| **Total** | **117** |

As 237 ações QET distintas se distribuem assim: 75 em itens implementados e testados, 96 em parciais, 46 em ausentes e 20 em não aplicáveis.

Lacunas de prioridade P1 (prioridades do proprietário). A atualização da coleção para `f8489ab` (L1-A), inserir o último símbolo/seletor no cursor (L1-C) as pastas de Meus símbolos (L1-D) e os cabeçalhos fixos/limites das células (L1-E) foram concluídas:
- **Biblioteca:** atualizar/recarregar elementos a partir da coleção.
- **Área/grade:** passo da grade.
- **Cartuchos:** novo projeto a partir de um projeto-modelo.
- **Numeração:** numeração automática de bornes.
- **Exportação:** DXF (PNG e JPEG concluídos na fase L1-B; A17.02 segue parcial).

### Contradições da documentação anterior (resolvidas na matriz)

| Afirmação anterior | Situação conferida em `f389ec8` |
|---|---|
| "131 ações registradas no `ShortcutManager`" (V9.8, fonte `2b9018d`) | Em `b4ee2fb` são **158** ações `diagrameditor.*` (126 literais + 32 dinâmicas) e 237 ids no total |
| Editor de modelos `.titleblock`: MISSING (V9.8); "modelos não interpretados nem editados" (Etapa 8) | Implementado e testado na Tarefa 4 (A12.01–A12.04); só "novo projeto a partir de modelo" é parcial |
| Numeração por fórmulas: NÃO (V9.8); "fórmula não é avaliada" (Etapa 8) | Implementada e testada na Tarefa 5 (A13.01–A13.04); falta a numeração de bornes |
| Coleção do usuário "sem pastas" (V9.8) × "IMPLEMENTADO (pastas próprias)" (Etapa 8) | Implementado e testado na fase L1-D (A06.04): criar, renomear, excluir e mover por menu ou arrastando; um nível de pastas, guardadas no navegador |
| Filtro de seleção por tipo: NÃO (V9.8) | Implementado na Etapa 7 (A08.04, A18.04) |
| Editor de elementos sem rotação nem verificação (V9.8) | Girar/espelhar o símbolo inteiro e a verificação foram testados na Etapa 8; giro fino, área de transferência e desfazer completo continuam parciais (A07.02–A07.04) |
| Atalhos de teclado: IMPLEMENTADO (Etapa 8) | PARCIAL (A03.01): o mapa é fixo, só 2 teclas passam pelo registro e não há personalização |
| "Exportar SVG / imprimir / PDF: IMPLEMENTADO" numa linha só (Etapa 8) | Separado: PDF e impressão estão implementados e testados; exportar imagem é PARCIAL (SVG, PNG e JPEG desde a L1-B; sem DXF, A17.02) |
| Elementos `661f5e9` | Referência atual: `f8489ab`, com 2 elementos alterados (A06.02) |
| Estados IMPLEMENTED/PARTIAL/MISSING/NOT_APPLICABLE | Substituídos por IMPLEMENTADO E TESTADO/PARCIAL/AUSENTE/NÃO APLICÁVEL |

---

## Histórico — matriz V9.8/V9.9 (2026-12-12, fonte `2b9018d` / elementos `661f5e9`) · SUBSTITUÍDA

Mantida sem alterações para referência. Os estados abaixo **não** valem mais: use `docs/paridade/PARIDADE_QET.md`.

Fonte auditada: `qelectrotech-source-mirror` @ `2b9018d` (menus/ações extraídos de `sources/qetdiagrameditor.cpp`;
362 textos de interface) e `qelectrotech-elements` @ `661f5e9`.
Status (V9.8): **IMPLEMENTED** = equivalente existe e tem teste automatizado · **PARTIAL** = existe com diferença ou lacuna descrita · **MISSING** = ausente · **NOT_APPLICABLE** = fora do alvo Web ou sem sentido no VoltAcademy.
Evidência = nome do teste em `tests/simulacao.test.mjs` / `scripts/qet-validate.mjs` citado na observação, ou a versão que o entregou (cada versão V9.x tem bloco de testes próprio).
"Fase" = fase do `V9_ROADMAP.md` que fecha o item. Atualizado na V9.8 e V9.9 (2026-12-12). **Paridade total com o QElectroTech não é declarada.**

### Resumo da classificação (V9.8)
| Status | Itens |
|---|---|
| IMPLEMENTED | 22 |
| PARTIAL | 25 |
| MISSING | 11 |
| NOT_APPLICABLE | 4 |
| **Total** | **62** |

Inventário das ações do editor do QET: 131 ações registradas no `ShortcutManager` (`qetdiagrameditor.cpp`); as 31 do menu de contexto
e dos atalhos novos estão mapeadas uma a uma em `QET_ACTION_REGISTRY.md`.
Novos itens V9.8 sem linha própria acima: variáveis de projeto/folha (**PARTIAL**: `%{nome}` só no título e na numeração da folha; o QET também as usa nos textos dos elementos).

### Projeto e folios (menu Projeto)
| Recurso QET | Status (V9.8) | Fase | Observação |
|---|---|---|---|
| Projeto multi-folio, adicionar/excluir/ordenar folha | **IMPLEMENTED** (V9.4) | — | `doc.sheets`; reordenar (↑/↓) e duplicar projeto na V9.4; numeração de folio por padrão `%id/%total` |
| Propriedades do projeto / da folha (autor, data, título, grade cols×rows) | **IMPLEMENTED** (V9.4) | — | Instalação (=), localização (+), cliente, nº do desenho; folha com formato A5–A0 ou personalizado (mm), orientação, grade e folio próprio · **V9.8**: duplo clique na área vazia abre Propriedades da folha; numeração, revisão, autor e data por folha; quadro de referência, legenda e grade ligáveis por folha (teste "V9.8 duplo clique na área vazia…") |
| Carimbo (titleblock) com modelos e editor de modelos | **PARTIAL** | 9.6 | Carimbo fixo agora mostra =instalação +local, folio e revisão atual (V9.4); modelos `.titleblock` e editor de modelos: NÃO · **V9.8**: variáveis de projeto/folha `%{nome}` no título e na numeração; revisão/autor/data por folha; legenda pode ser ocultada. Editor de modelos `.titleblock`: continua MISSING |
| Sumário / nomenclatura automáticos | **PARTIAL** | 9.5 | V8 gera índice no PDF |
| Tabela de revisões, histórico de salvamentos | **PARTIAL** (V9.4) | 9.6 | Tabela de revisões (índice, data, autor, descrição) no projeto e revisão atual no carimbo; histórico de salvamentos: NÃO |
| Limpar projeto (elementos não usados) | **IMPLEMENTED** (V9.2) | — | O arquivo só guarda os símbolos usados |
| Verificar projeto (fios abertos, potenciais, tipos de dispositivo, duplicados) | **PARTIAL** | 9.4 | V8 valida elétrica e CLP · **V9.9**: borne de símbolo importado sem condutor (circuito aberto) e bobina/carga em curto (teste "V9.9-1 … aviso de circuito aberto", "V9.9-3"); duplicados no estilo QET: não |
| Idiomas do projeto (nomes multilíngues) | **PARTIAL** (V9.2) | — | Nomes de símbolos e categorias em todos os idiomas originais; exibição pt_BR → pt → en → fr |
| Exportar para entrega / pasta | **NOT_APPLICABLE** | — | |

### Edição do esquema (menus Editar / Exibição)
| Recurso QET | Status (V9.8) | Fase | Observação |
|---|---|---|---|
| Recortar/copiar/colar, colar na posição original, duplicar | **IMPLEMENTED** | — | |
| Desfazer/refazer | **IMPLEMENTED** | — | |
| Seleção, mover, rotacionar, seleção múltipla, filtro de seleção | **PARTIAL** | 9.6 | V9.4: espelhar, alinhar (6 modos), distribuir, agrupar/desagrupar, recortar; filtro por tipo: NÃO |
| Grade, passo de grade, régua de células (linhas/colunas) | **IMPLEMENTED** | — | · **V9.8**: grade de desenho por folha separada do quadro de referência; adicionar/remover coluna e linha pelo menu de contexto (no QET a folha cresce; aqui o formato é fixo e as zonas se redistribuem) |
| Camadas (layers) | **MISSING** | fora | não planejado |
| Formas livres (linha, retângulo, elipse, polígono) e texto livre | **PARTIAL** (V9.4) | 9.6 | Texto multilinha, retângulo, elipse e linha (cor, tracejado, girar/espelhar); polígono livre: NÃO |
| Copiar/aplicar formato de texto, manter textos afastados dos fios | **PARTIAL (V9.8)** | 9.6 | · **V9.8**: TAGs e números de condutores afastados de símbolos, bornes e fios automaticamente (candidatos + colisão), deslocamento manual persistente e restaurar padrão; copiar/aplicar formato: MISSING |
| Substituir símbolos, recarregar/atualizar elementos da coleção | **MISSING** | — | Detecção de duplicatas: OK (V9.2) |
| Buscar/substituir, navegar até elemento, busca de comandos | **PARTIAL** | 9.4 | V8 tem busca na biblioteca Ladder e no diagrama limitada |
| Barra de atalhos, repetir último comando | **PARTIAL** | — | V8 tem atalhos e barra rápida no Ladder · **V9.8**: registro único de ações; F2 (editar TAG) e Shift+F2 (propriedades da folha); atalhos antigos ainda fora do registro |
| Painéis acopláveis (coleção, propriedades, árvore do projeto), redimensionáveis e com estado salvo | **IMPLEMENTED** (V9.3) | — | Barra lateral única (Projeto + Biblioteca) fixável/redimensionável, inspetor redimensionável, preferências no navegador |
| Explorador do projeto (árvore folhas → elementos) | **IMPLEMENTED** (V9.3) | — | Entrada "Projeto" da barra lateral, com filtro por TAG; programas CLP e HMI · **V9.8**: menu de contexto na árvore (nova, duplicar, renomear, mover, propriedades, excluir) |
| Menu de contexto na área de desenho | **IMPLEMENTED** (V9.3) | — | Componente, fio e área vazia · **V9.8**: itens vindos do registro único `ACTIONS` (31 ações na V9.8; 32 com `comp.retag` da V9.9 — ver QET_ACTION_REGISTRY.md); menus de folha, componente, condutor e árvore do projeto |
| Barra de status com zoom | **IMPLEMENTED** (V9.3) | — | Área ativa, simulação, diagnósticos e zoom |
| Mira (crosshair), cabeçalhos fixos | **PARTIAL** (L1-E) | fora | Cabeçalhos fixos ao rolar e limites das células implementados (só na tela); mira continua ausente |

### Condutores
| Recurso QET | Status (V9.8) | Fase | Observação |
|---|---|---|---|
| Condutor entre bornes com roteamento e dobras | **IMPLEMENTED** | — | `wires[].pts`, roteamento ortogonal |
| Numeração automática de fios (fórmulas, por folio) | **PARTIAL** | 9.5 | V8 numera fios por potencial; V9.4 renumera TAGs de componentes por folha/coluna; fórmulas configuráveis: NÃO |
| Propriedades: cor, bicolor, seção, tipo, função, tensão/protocolo, potencial, fase/neutro/terra | **PARTIAL** | 9.4 | V8 tem cor e propriedades didáticas (ampacidade); faltam função/tensão-protocolo/bicolor |
| Conexão automática de bornes alinhados | **IMPLEMENTED** | — | "Conexão por alinhamento" V8 |
| Pontos de ligação (dot), saltos (wire hops), quebra automática | **PARTIAL** | 9.6 | |
| Cabos (agrupamento de condutores) e lista de cabos | **MISSING** | 9.5 | |
| Exportar nomes de fios / lista de ligações CSV | **IMPLEMENTED** | — | V8 copia lista de ligações em CSV |

### Elementos e biblioteca
| Recurso QET | Status (V9.8) | Fase | Observação |
|---|---|---|---|
| Coleção oficial (9 028 símbolos `.elmt`, 1 205 categorias com símbolos: elétrica, lógica, hidráulica, pneumática, energia) | **IMPLEMENTED** (V9.2) | 9.2 | Importador automático; 9 028/9 028, 0 falhas; verificação independente sem divergências |
| Coleção embutida no projeto | **IMPLEMENTED** (V9.2) | 9.2 | `symbols` no arquivo (definições usadas); coleção do usuário: ver V9.4 abaixo |
| Painel de elementos com árvore, busca e pré-visualização | **IMPLEMENTED** (V9.2) | 9.2 | Gaveta Biblioteca: grupos Elétrica/Automação, árvore original, busca, favoritos, recentes · **V9.8**: biblioteca única (sem atalhos de categoria duplicados), hierarquia original completa, filtros de fabricante/modelo, carga sob demanda |
| Informações do elemento (label, função, fabricante, referência, local, planta…) | **PARTIAL** | 9.5 | Importadas do `.qet` por instância (`qinfo`) e exportadas; aparecem na lista de componentes; edição por instância no inspetor: NÃO |
| Textos dinâmicos e grupos de textos | **PARTIAL (V9.2/V9.8)** | 9.4 | Exibidos (label = TAG, informações, compostos); grupos de textos e edição: 9.4 · **V9.8**: alinhamento horizontal do QET (Halignment) respeitado; TAG movível, ocultável e restaurável |
| Mestre/escravo (bobina ↔ contatos) com referência cruzada | **IMPLEMENTED** (V9.4) | — | Liga por TAG; `.xref` sob a bobina; relatório de referências cruzadas com localização folha.coluna+linha e contatos órfãos; símbolos QET `master`/`slave` incluídos |
| Renvois de folio (next/previous report) | **PARTIAL** | 9.5 | `cabo_out`/`cabo_in` com seta de referência e listados nas referências cruzadas; renvois QET importados ficam gráficos (sem ligação lógica) |
| Borne (link_type terminal) | **PARTIAL** | 9.5 | |
| Editor de elementos (primitivas, bornes, textos, verificação) | **PARTIAL** (V9.4) | 9.7 | Linha, retângulo, elipse/círculo, arco, polígono, texto, texto do rótulo, bornes com orientação; mover/excluir; tracejado/espessura/preenchimento; nome, prefixo, fabricante, referência, tipo de vínculo; pré-visualização; salva em Meus símbolos e no projeto. Sem: edição de vértices, rotação de primitiva, verificação QET, desfazer completo |
| Assistente de novo elemento, escalar elemento | **MISSING** | 9.7 | |
| Importar/exportar elemento `.elmt` | **IMPLEMENTED** (V9.4) | — | Leitor/gravador próprios no navegador (mesmo modelo do importador V9.2); ida e volta preserva a definição |
| Coleção do usuário | **IMPLEMENTED** (L1-D) | — | "Meus símbolos" por navegador (aba Meus na Biblioteca) + gravados no arquivo do projeto; pastas próprias: criar, renomear, excluir (símbolos voltam para a raiz) e mover por menu ou arrastando; um nível de pastas |

### Listas, bornes e relatórios (menu Listas / Numeração)
| Recurso QET | Status (V9.8) | Fase |
|---|---|---|
| Lista de materiais / dispositivos | **IMPLEMENTED** (BOM V8) + lista de componentes com local, fabricante e referência e CSV (V9.4) | 9.5 (estender) |
| Lista de bornes + exportação CSV, gerenciador de régua de bornes, pontes | **PARTIAL** (V9.4: lista de todos os bornes e das réguas, com fio e destino, CSV; gerenciador/pontes: NÃO) | 9.5 |
| Lista de cabos, fios, sinais, CLP | **PARTIAL** (lista de E/S CLP V8; lista de condutores com nº, origem, destino, cor e seção + CSV na V9.4; cabos: NÃO) | 9.5 |
| Tabela de fiação / wiring list | **PARTIAL** (relatório de conexões V8) | 9.5 |
| Autonumeração de bornes e cabos | **MISSING** | 9.5 |
| Etiquetas para impressão | **MISSING** | 9.5 |
| Canal CLP posicionado (plc channels) | **PARTIAL** (mapa E/S V8) | 9.4 |

### Arquivos, importação e exportação
| Recurso QET | Status (V9.8) | Fase |
|---|---|---|
| Abrir/salvar `.qet` (XML) | **IMPLEMENTED** (V9.4) | — | Importa versões 0.80–0.200 (condutores por id de borne e por uuid), exporta 0.80 com coleção embutida; validado com 68 projetos reais (ver abaixo). Tabelas, imagens, polígonos/caminhos livres: relatados como não importados. Abrir o `.qet` exportado no QElectroTech desktop: pendente de validação do proprietário |
| `.qetdb` (SQLite) e banco interno do projeto | **MISSING** | fora |
| Exportar PDF | **IMPLEMENTED** (PDF próprio) | — |
| Exportar SVG / PNG | **PARTIAL** (V9.4: SVG da folha no menu; PNG: NÃO) | 9.6 |
| Exportar DXF | **MISSING** | 9.6 |
| Imprimir | **IMPLEMENTED** (V9.4: impressão direta das folhas, uma por página; e via PDF) | — |
| Importar EPLAN (projeto/DXF), EDZ, AASX, FluidSIM, sPlan, pacotes de macros | **MISSING** | fora |
| Linha de comando (exportação em lote) | **NOT_APPLICABLE** | — |

### Outros
| Recurso QET | Status (V9.8) | Fase |
|---|---|---|
| Scripts / gravador de macros / servidor ao vivo | **MISSING** | fora |
| SpaceMouse, gestos | **NOT_APPLICABLE** | — |
| Tradução da interface (37 arquivos `lang`, inclui pt_BR) | **PARTIAL** (V8 em pt-BR) | — |
| Simulação elétrica, CLP Ladder, HMI 2D/3D, exercícios | **NOT_APPLICABLE (só VoltAcademy: o QET não simula)** | — | QET não simula; é diferencial do VoltAcademy |

### V9.2 — validação da importação (fonte `qelectrotech-elements` @ `661f5e9`)
| Medida | Resultado |
|---|---|
| Arquivos `.elmt` na fonte (git) | 9 028 |
| Importados | 9 028 |
| Falhas | 0 |
| Primitivas sem suporte | 0 tipos (line, rect, circle, ellipse, arc, polygon, text, dynamic_text, input, terminal) |
| Verificação independente (`scripts/qet-verify.mjs`) | 393 002 primitivas e 45 185 bornes, 0 divergências (nome, x, y, orientação, dimensões, hotspot) |
| Renderização no navegador (`tests/qet-library.test.mjs`) | 9 028 SVG válidos; bornes = original × 2; geometria dentro do retângulo declarado: 9 028 |
| Duplicatas | 184 com geometria idêntica, 1 uuid repetido (marcadas, não removidas) |
| Aproximações conhecidas | Fontes (Liberation Sans → fonte do sistema, tamanho pt × 4/3); hachuras hor/ver/bdiag/fdiag por padrão SVG; alinhamento horizontal de textos dinâmicos multilinha |

### Validação do `.qet` (V9.4) — `scripts/qet-validate.mjs`

68 projetos reais do repositório do QElectroTech (27 exemplos, 1 modelo, 40 fixtures de teste; versões 0.80, 0.90, 0.100, 0.200.1), lidos de um clone local fora do Git:

| Medida | Resultado |
|---|---|
| Projetos importados | 68 / 68 (0 falhas, 0 erros de JavaScript) |
| Folhas | 205 |
| Elementos | 3 884 |
| Condutores ligados | 3 288 / 3 288 (0 sem borne) |
| Trajetos recalculados (segmentos não fecham no borne) | 3 |
| `.qet` exportado é XML válido | 68 / 68 |
| Exportar → reimportar idêntico (folhas, tipo, posição, rotação, espelho, TAG, bornes e nº dos fios) | 68 / 68 |
| Não importado (relatado ao usuário) | 134 imagens, 21 tabelas, 11 polígonos e 3 caminhos livres |

Pendente: abrir os arquivos exportados no QElectroTech desktop (validação do proprietário).

### V9.5 — integração com o motor de simulação (VoltAcademy além do QET)
| Recurso | Estado | Observação |
|---|---|---|
| Símbolo QET com comportamento executável | **OK (V9.5)** | Perfil validado → tipo nativo V8 + `sym`/`smap`; mapa de bornes automático e verificado |
| Perfis: botões, emergência, seletora, contator/relé, temporizador, disjuntor/fusível, térmico, motor, sensor, transformador, fonte, sinalização | **OK (V9.5)** | Reuso dos tipos V8 (nenhum modelo novo) |
| E/S de CLP | **OK (V8/V9.5)** | CLP configurável V8; símbolos de CLP do QET continuam gráficos |
| Inversores / soft-starters | NÃO (relatado) | Sem modelo elétrico validado |
| Pneumática / hidráulica | NÃO (relatado) | Sem motor de fluido |
| Vários CLPs, endereços qualificados, conflitos | **OK (V9.5)** | |
| Registro de TAGs HMI com permissões | **OK (V9.5)** | |

### V9.11 — CLP mestre universal (VoltAcademy além do QET)
| Recurso | Estado | Observação |
|---|---|---|
| CPU/módulos QET viram hardware simulável sem duplicar instância | **OK (V9.11)** | CPU → `clp~` nativa, módulo → `mod~`; símbolo QET preservado ao lado. Teste "V9.11-1/2" |
| Topologia CPU › barramento › rack/nó › slot, vários CPUs, E/S remota | **OK (V9.11)** | Associação só sem ambiguidade; bloqueios de compatibilidade/slot/endereço. Teste "V9.11-4" |
| E/S compartilhada circuito ↔ Ladder ↔ HMI (DI/DQ/AI/AO/TC/RTD) | **OK (V9.11)** | Conversão bruto/engenharia, qualidade GOOD/UNCERTAIN/BAD. Teste "V9.11-3" |
| Reatribuir/remover com prévia de impacto e TAGs órfãs | **OK (V9.11)** | Ladder nunca apagado; atualização só na mesma CPU. Teste "V9.11-4" |
| Modelos de fabricante validados em ficha | NÃO (relatado) | 0 VALIDATED: fichas inacessíveis; ver `PLC_HARDWARE_COVERAGE.md` |
| Endereçamento nativo do fabricante (Logix, Delta X/Y, TIA real) | NÃO (relatado) | Endereços genéricos "por slot"/"sequencial" + aliases |

### V9.9 — simulação dos símbolos QET (VoltAcademy além do QET)
| Recurso | Estado | Observação |
|---|---|---|
| Símbolo QET simula sem ação manual | **OK (V9.9)** | 389 símbolos VALIDATED ligados ao inserir/abrir; 1 112 PARTIAL com perfil sugerido (confirmação no inspetor). Teste "V9.9-1/2/3" |
| Inventário de comportamento com contagens reais | **OK (V9.9)** | `QET_BEHAVIOR_COVERAGE.md`; cada VALIDATED aprovado em circuito no motor real |
| Bobina/contatos/TON/TOF importados entre folhas | **OK (V9.9)** | Associação explícita pela TAG; teste "V9.9-2" |
| Sem cartão cinza; realce semântico só quando ativo | **OK (V9.9)** | Teste "V9.9-4" (Técnico/Didático/Simulação, parada, recarga, SVG) |
| Comutadores mestre-escravo, bornes multinível, DR/seccionador, CLP/inversor/fluido do QET | NÃO (relatado) | Ver lacunas em `QET_BEHAVIOR_COVERAGE.md` |

### V9.6 — sistema visual (VoltAcademy além do QET)
| Recurso | Estado | Observação |
|---|---|---|
| Modo Técnico (geometria normativa, impressão monocromática) | **OK (V9.6)** | Equivale ao desenho do QET; SVG/impressão em cinzas |
| Modo Didático (cores semânticas, 2D, rótulos de bornes, prévia) | **OK (V9.6)** | Sem equivalente no QET |
| Modo Simulação (estados dinâmicos com crachás de texto) | **OK (V9.6)** | Sem equivalente no QET |
| Perfis visuais por categoria + override por componente | **OK (V9.6)** | `c.vis` opcional; símbolos QET herdam pelo perfil de comportamento |

### V9.7 — plataforma Web (VoltAcademy além do QET)
| Recurso | Estado | Observação |
|---|---|---|
| Execução no navegador sem instalação | **OK (V9.7)** | Arquivo único `file://` ou `www/` estático; testado em Chromium 158 |
| Importação segura de XML/SVG (`.qet`/`.elmt`) | **OK (V9.7)** | DOCTYPE/ENTITY recusados, limite 64 MB, SVG gerado pelo renderizador próprio |
| Reparo de projeto corrompido + recuperação do salvamento | **OK (V9.7)** | QET desktop tem backup de arquivo; aqui cópia anterior no navegador |
| Firefox / Safari / Edge | NÃO TESTADO | Sem navegador disponível no ambiente de teste |
| Base de projeto `.qetdb` | NÃO | Fora do roadmap |
