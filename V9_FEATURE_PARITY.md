# V9_FEATURE_PARITY — QElectroTech × VoltAcademy

Fonte auditada: `qelectrotech-source-mirror` @ `2b9018d` (menus/ações extraídos de `sources/qetdiagrameditor.cpp`;
362 textos de interface) e `qelectrotech-elements` @ `661f5e9`.
Status: **OK** = equivalente já existe (V8 ou V9.x indicada) · **PARC** = parcial · **NÃO** = ausente · **N/A** = fora do alvo Web.
"Fase" = fase do `V9_ROADMAP.md` que fecha o item. Atualizado na V9.7 (2026-12-11).

## Projeto e folios (menu Projeto)
| Recurso QET | V8 | Fase | Observação |
|---|---|---|---|
| Projeto multi-folio, adicionar/excluir/ordenar folha | OK (V9.4) | — | `doc.sheets`; reordenar (↑/↓) e duplicar projeto na V9.4; numeração de folio por padrão `%id/%total` |
| Propriedades do projeto / da folha (autor, data, título, grade cols×rows) | **OK (V9.4)** | — | Instalação (=), localização (+), cliente, nº do desenho; folha com formato A5–A0 ou personalizado (mm), orientação, grade e folio próprio |
| Carimbo (titleblock) com modelos e editor de modelos | PARC | 9.6 | Carimbo fixo agora mostra =instalação +local, folio e revisão atual (V9.4); modelos `.titleblock` e editor de modelos: NÃO |
| Sumário / nomenclatura automáticos | PARC | 9.5 | V8 gera índice no PDF |
| Tabela de revisões, histórico de salvamentos | PARC (V9.4) | 9.6 | Tabela de revisões (índice, data, autor, descrição) no projeto e revisão atual no carimbo; histórico de salvamentos: NÃO |
| Limpar projeto (elementos não usados) | OK (V9.2) | — | O arquivo só guarda os símbolos usados |
| Verificar projeto (fios abertos, potenciais, tipos de dispositivo, duplicados) | PARC | 9.4 | V8 valida elétrica e CLP; não tem verificação de fios abertos/duplicados no estilo QET |
| Idiomas do projeto (nomes multilíngues) | PARC (V9.2) | — | Nomes de símbolos e categorias em todos os idiomas originais; exibição pt_BR → pt → en → fr |
| Exportar para entrega / pasta | N/A | — | |

## Edição do esquema (menus Editar / Exibição)
| Recurso QET | V8 | Fase | Observação |
|---|---|---|---|
| Recortar/copiar/colar, colar na posição original, duplicar | OK | — | |
| Desfazer/refazer | OK | — | |
| Seleção, mover, rotacionar, seleção múltipla, filtro de seleção | PARC | 9.6 | V9.4: espelhar, alinhar (6 modos), distribuir, agrupar/desagrupar, recortar; filtro por tipo: NÃO |
| Grade, passo de grade, régua de células (linhas/colunas) | OK | — | |
| Camadas (layers) | NÃO | fora | não planejado |
| Formas livres (linha, retângulo, elipse, polígono) e texto livre | PARC (V9.4) | 9.6 | Texto multilinha, retângulo, elipse e linha (cor, tracejado, girar/espelhar); polígono livre: NÃO |
| Copiar/aplicar formato de texto, manter textos afastados dos fios | NÃO | 9.6 | |
| Substituir símbolos, recarregar/atualizar elementos da coleção | NÃO | — | Detecção de duplicatas: OK (V9.2) |
| Buscar/substituir, navegar até elemento, busca de comandos | PARC | 9.4 | V8 tem busca na biblioteca Ladder e no diagrama limitada |
| Barra de atalhos, repetir último comando | PARC | — | V8 tem atalhos e barra rápida no Ladder |
| Painéis acopláveis (coleção, propriedades, árvore do projeto), redimensionáveis e com estado salvo | OK (V9.3) | — | Barra lateral única (Projeto + Biblioteca) fixável/redimensionável, inspetor redimensionável, preferências no navegador |
| Explorador do projeto (árvore folhas → elementos) | OK (V9.3) | — | Entrada "Projeto" da barra lateral, com filtro por TAG; programas CLP e HMI |
| Menu de contexto na área de desenho | OK (V9.3) | — | Componente, fio e área vazia |
| Barra de status com zoom | OK (V9.3) | — | Área ativa, simulação, diagnósticos e zoom |
| Mira (crosshair), cabeçalhos fixos | NÃO | fora | |

## Condutores
| Recurso QET | V8 | Fase | Observação |
|---|---|---|---|
| Condutor entre bornes com roteamento e dobras | OK | — | `wires[].pts`, roteamento ortogonal |
| Numeração automática de fios (fórmulas, por folio) | PARC | 9.5 | V8 numera fios por potencial; V9.4 renumera TAGs de componentes por folha/coluna; fórmulas configuráveis: NÃO |
| Propriedades: cor, bicolor, seção, tipo, função, tensão/protocolo, potencial, fase/neutro/terra | PARC | 9.4 | V8 tem cor e propriedades didáticas (ampacidade); faltam função/tensão-protocolo/bicolor |
| Conexão automática de bornes alinhados | OK | — | "Conexão por alinhamento" V8 |
| Pontos de ligação (dot), saltos (wire hops), quebra automática | PARC | 9.6 | |
| Cabos (agrupamento de condutores) e lista de cabos | NÃO | 9.5 | |
| Exportar nomes de fios / lista de ligações CSV | OK | — | V8 copia lista de ligações em CSV |

## Elementos e biblioteca
| Recurso QET | V8 | Fase | Observação |
|---|---|---|---|
| Coleção oficial (9 028 símbolos `.elmt`, 1 205 categorias com símbolos: elétrica, lógica, hidráulica, pneumática, energia) | **OK (V9.2)** | 9.2 | Importador automático; 9 028/9 028, 0 falhas; verificação independente sem divergências |
| Coleção embutida no projeto | **OK (V9.2)** | 9.2 | `symbols` no arquivo (definições usadas); coleção do usuário: ver V9.4 abaixo |
| Painel de elementos com árvore, busca e pré-visualização | **OK (V9.2)** | 9.2 | Gaveta Biblioteca: grupos Elétrica/Automação, árvore original, busca, favoritos, recentes |
| Informações do elemento (label, função, fabricante, referência, local, planta…) | PARC | 9.5 | Importadas do `.qet` por instância (`qinfo`) e exportadas; aparecem na lista de componentes; edição por instância no inspetor: NÃO |
| Textos dinâmicos e grupos de textos | PARC (V9.2) | 9.4 | Exibidos (label = TAG, informações, compostos); grupos de textos e edição: 9.4 |
| Mestre/escravo (bobina ↔ contatos) com referência cruzada | **OK (V9.4)** | — | Liga por TAG; `.xref` sob a bobina; relatório de referências cruzadas com localização folha.coluna+linha e contatos órfãos; símbolos QET `master`/`slave` incluídos |
| Renvois de folio (next/previous report) | PARC | 9.5 | `cabo_out`/`cabo_in` com seta de referência e listados nas referências cruzadas; renvois QET importados ficam gráficos (sem ligação lógica) |
| Borne (link_type terminal) | PARC | 9.5 | |
| Editor de elementos (primitivas, bornes, textos, verificação) | **PARC (V9.4)** | 9.7 | Linha, retângulo, elipse/círculo, arco, polígono, texto, texto do rótulo, bornes com orientação; mover/excluir; tracejado/espessura/preenchimento; nome, prefixo, fabricante, referência, tipo de vínculo; pré-visualização; salva em Meus símbolos e no projeto. Sem: edição de vértices, rotação de primitiva, verificação QET, desfazer completo |
| Assistente de novo elemento, escalar elemento | NÃO | 9.7 | |
| Importar/exportar elemento `.elmt` | **OK (V9.4)** | — | Leitor/gravador próprios no navegador (mesmo modelo do importador V9.2); ida e volta preserva a definição |
| Coleção do usuário | **PARC (V9.4)** | — | "Meus símbolos" por navegador (aba Meus na Biblioteca) + gravados no arquivo do projeto; sem pastas/categorias próprias |

## Listas, bornes e relatórios (menu Listas / Numeração)
| Recurso QET | V8 | Fase |
|---|---|---|
| Lista de materiais / dispositivos | OK (BOM V8) + lista de componentes com local, fabricante e referência e CSV (V9.4) | 9.5 (estender) |
| Lista de bornes + exportação CSV, gerenciador de régua de bornes, pontes | PARC (V9.4: lista de todos os bornes e das réguas, com fio e destino, CSV; gerenciador/pontes: NÃO) | 9.5 |
| Lista de cabos, fios, sinais, CLP | PARC (lista de E/S CLP V8; lista de condutores com nº, origem, destino, cor e seção + CSV na V9.4; cabos: NÃO) | 9.5 |
| Tabela de fiação / wiring list | PARC (relatório de conexões V8) | 9.5 |
| Autonumeração de bornes e cabos | NÃO | 9.5 |
| Etiquetas para impressão | NÃO | 9.5 |
| Canal CLP posicionado (plc channels) | PARC (mapa E/S V8) | 9.4 |

## Arquivos, importação e exportação
| Recurso QET | V8 | Fase |
|---|---|---|
| Abrir/salvar `.qet` (XML) | **OK (V9.4)** | — | Importa versões 0.80–0.200 (condutores por id de borne e por uuid), exporta 0.80 com coleção embutida; validado com 68 projetos reais (ver abaixo). Tabelas, imagens, polígonos/caminhos livres: relatados como não importados. Abrir o `.qet` exportado no QElectroTech desktop: pendente de validação do proprietário |
| `.qetdb` (SQLite) e banco interno do projeto | NÃO | fora |
| Exportar PDF | OK (PDF próprio) | — |
| Exportar SVG / PNG | PARC (V9.4: SVG da folha no menu; PNG: NÃO) | 9.6 |
| Exportar DXF | NÃO | 9.6 |
| Imprimir | OK (V9.4: impressão direta das folhas, uma por página; e via PDF) | — |
| Importar EPLAN (projeto/DXF), EDZ, AASX, FluidSIM, sPlan, pacotes de macros | NÃO | fora |
| Linha de comando (exportação em lote) | N/A | — |

## Outros
| Recurso QET | V8 | Fase |
|---|---|---|
| Scripts / gravador de macros / servidor ao vivo | NÃO | fora |
| SpaceMouse, gestos | N/A | — |
| Tradução da interface (37 arquivos `lang`, inclui pt_BR) | PARC (V8 em pt-BR) | — |
| Simulação elétrica, CLP Ladder, HMI 2D/3D, exercícios | **Só na V8** | — | QET não simula; é diferencial do VoltAcademy |

## V9.2 — validação da importação (fonte `qelectrotech-elements` @ `661f5e9`)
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

## Validação do `.qet` (V9.4) — `scripts/qet-validate.mjs`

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

## V9.5 — integração com o motor de simulação (VoltAcademy além do QET)
| Recurso | Estado | Observação |
|---|---|---|
| Símbolo QET com comportamento executável | **OK (V9.5)** | Perfil validado → tipo nativo V8 + `sym`/`smap`; mapa de bornes automático e verificado |
| Perfis: botões, emergência, seletora, contator/relé, temporizador, disjuntor/fusível, térmico, motor, sensor, transformador, fonte, sinalização | **OK (V9.5)** | Reuso dos tipos V8 (nenhum modelo novo) |
| E/S de CLP | **OK (V8/V9.5)** | CLP configurável V8; símbolos de CLP do QET continuam gráficos |
| Inversores / soft-starters | NÃO (relatado) | Sem modelo elétrico validado |
| Pneumática / hidráulica | NÃO (relatado) | Sem motor de fluido |
| Vários CLPs, endereços qualificados, conflitos | **OK (V9.5)** | |
| Registro de TAGs HMI com permissões | **OK (V9.5)** | |

## V9.6 — sistema visual (VoltAcademy além do QET)
| Recurso | Estado | Observação |
|---|---|---|
| Modo Técnico (geometria normativa, impressão monocromática) | **OK (V9.6)** | Equivale ao desenho do QET; SVG/impressão em cinzas |
| Modo Didático (cores semânticas, 2D, rótulos de bornes, prévia) | **OK (V9.6)** | Sem equivalente no QET |
| Modo Simulação (estados dinâmicos com crachás de texto) | **OK (V9.6)** | Sem equivalente no QET |
| Perfis visuais por categoria + override por componente | **OK (V9.6)** | `c.vis` opcional; símbolos QET herdam pelo perfil de comportamento |

## V9.7 — plataforma Web (VoltAcademy além do QET)
| Recurso | Estado | Observação |
|---|---|---|
| Execução no navegador sem instalação | **OK (V9.7)** | Arquivo único `file://` ou `www/` estático; testado em Chromium 158 |
| Importação segura de XML/SVG (`.qet`/`.elmt`) | **OK (V9.7)** | DOCTYPE/ENTITY recusados, limite 64 MB, SVG gerado pelo renderizador próprio |
| Reparo de projeto corrompido + recuperação do salvamento | **OK (V9.7)** | QET desktop tem backup de arquivo; aqui cópia anterior no navegador |
| Firefox / Safari / Edge | NÃO TESTADO | Sem navegador disponível no ambiente de teste |
| Base de projeto `.qetdb` | NÃO | Fora do roadmap |
