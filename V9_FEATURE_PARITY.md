# V9_FEATURE_PARITY — QElectroTech × VoltAcademy

Fonte auditada: `qelectrotech-source-mirror` @ `2b9018d` (menus/ações extraídos de `sources/qetdiagrameditor.cpp`;
362 textos de interface) e `qelectrotech-elements` @ `661f5e9`.
Status: **OK** = equivalente já existe (V8 ou V9.x indicada) · **PARC** = parcial · **NÃO** = ausente · **N/A** = fora do alvo Web.
"Fase" = fase do `V9_ROADMAP.md` que fecha o item. Atualizado na V9.2 (2026-12-11).

## Projeto e folios (menu Projeto)
| Recurso QET | V8 | Fase | Observação |
|---|---|---|---|
| Projeto multi-folio, adicionar/excluir/ordenar folha | OK | — | `doc.sheets`, botão + de folha |
| Propriedades do projeto / da folha (autor, data, título, grade cols×rows) | PARC | 9.6 | V8 tem projeto/autor/empresa/data e grade; faltam planta, local, índice de revisão por folha |
| Carimbo (titleblock) com modelos e editor de modelos | PARC | 9.6 | V8 tem carimbo fixo; QET tem modelos `.titleblock` e editor |
| Sumário / nomenclatura automáticos | PARC | 9.5 | V8 gera índice no PDF |
| Tabela de revisões, histórico de salvamentos | NÃO | 9.6 | |
| Limpar projeto (elementos não usados) | OK (V9.2) | — | O arquivo só guarda os símbolos usados |
| Verificar projeto (fios abertos, potenciais, tipos de dispositivo, duplicados) | PARC | 9.4 | V8 valida elétrica e CLP; não tem verificação de fios abertos/duplicados no estilo QET |
| Idiomas do projeto (nomes multilíngues) | PARC (V9.2) | — | Nomes de símbolos e categorias em todos os idiomas originais; exibição pt_BR → pt → en → fr |
| Exportar para entrega / pasta | N/A | — | |

## Edição do esquema (menus Editar / Exibição)
| Recurso QET | V8 | Fase | Observação |
|---|---|---|---|
| Recortar/copiar/colar, colar na posição original, duplicar | OK | — | |
| Desfazer/refazer | OK | — | |
| Seleção, mover, rotacionar, seleção múltipla, filtro de seleção | PARC | 9.6 | V8 sem filtro por tipo |
| Grade, passo de grade, régua de células (linhas/colunas) | OK | — | |
| Camadas (layers) | NÃO | fora | não planejado |
| Formas livres (linha, retângulo, elipse, polígono) e texto livre | PARC | 9.6 | V8 tem notas/textos limitados |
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
| Numeração automática de fios (fórmulas, por folio) | PARC | 9.4 | V8 numera fios; QET usa fórmulas configuráveis |
| Propriedades: cor, bicolor, seção, tipo, função, tensão/protocolo, potencial, fase/neutro/terra | PARC | 9.4 | V8 tem cor e propriedades didáticas (ampacidade); faltam função/tensão-protocolo/bicolor |
| Conexão automática de bornes alinhados | OK | — | "Conexão por alinhamento" V8 |
| Pontos de ligação (dot), saltos (wire hops), quebra automática | PARC | 9.6 | |
| Cabos (agrupamento de condutores) e lista de cabos | NÃO | 9.5 | |
| Exportar nomes de fios / lista de ligações CSV | OK | — | V8 copia lista de ligações em CSV |

## Elementos e biblioteca
| Recurso QET | V8 | Fase | Observação |
|---|---|---|---|
| Coleção oficial (9 028 símbolos `.elmt`, 1 205 categorias com símbolos: elétrica, lógica, hidráulica, pneumática, energia) | **OK (V9.2)** | 9.2 | Importador automático; 9 028/9 028, 0 falhas; verificação independente sem divergências |
| Coleção embutida no projeto | **OK (V9.2)** | 9.2 | `symbols` no arquivo (definições usadas); coleções do usuário: NÃO (fora) |
| Painel de elementos com árvore, busca e pré-visualização | **OK (V9.2)** | 9.2 | Gaveta Biblioteca: grupos Elétrica/Automação, árvore original, busca, favoritos, recentes |
| Informações do elemento (label, função, fabricante, referência, local, planta…) | PARC | 9.4 | V9.2 importa e exibe `elementInformations`; edição por instância fica para 9.4 |
| Textos dinâmicos e grupos de textos | PARC (V9.2) | 9.4 | Exibidos (label = TAG, informações, compostos); grupos de textos e edição: 9.4 |
| Mestre/escravo (bobina ↔ contatos) com referência cruzada | PARC | 9.4 | V8 liga por `tag` e desenha `.xref` |
| Renvois de folio (next/previous report) | PARC | 9.4 | V8 tem `cabo_out`/`cabo_in` |
| Borne (link_type terminal) | PARC | 9.5 | |
| Editor de elementos (primitivas, bornes, textos, verificação) | NÃO | 9.7 | |
| Assistente de novo elemento, escalar elemento | NÃO | 9.7 | |

## Listas, bornes e relatórios (menu Listas / Numeração)
| Recurso QET | V8 | Fase |
|---|---|---|
| Lista de materiais / dispositivos | OK (BOM V8) | 9.5 (estender) |
| Lista de bornes + exportação CSV, gerenciador de régua de bornes, pontes | NÃO | 9.5 |
| Lista de cabos, fios, sinais, CLP | PARC (lista de E/S CLP V8) | 9.5 |
| Tabela de fiação / wiring list | PARC (relatório de conexões V8) | 9.5 |
| Autonumeração de bornes e cabos | NÃO | 9.5 |
| Etiquetas para impressão | NÃO | 9.5 |
| Canal CLP posicionado (plc channels) | PARC (mapa E/S V8) | 9.4 |

## Arquivos, importação e exportação
| Recurso QET | V8 | Fase |
|---|---|---|
| Abrir/salvar `.qet` (XML) | NÃO | 9.7 |
| `.qetdb` (SQLite) e banco interno do projeto | NÃO | fora |
| Exportar PDF | OK (PDF próprio) | — |
| Exportar SVG / PNG | PARC (`exportSheetSVG`) | 9.6 |
| Exportar DXF | NÃO | 9.6 |
| Imprimir | OK (via PDF) | — |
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
