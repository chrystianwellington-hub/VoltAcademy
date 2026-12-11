# V9_FEATURE_PARITY — QElectroTech × VoltAcademy

Fonte auditada: `qelectrotech-source-mirror` @ `2b9018d` (menus/ações extraídos de `sources/qetdiagrameditor.cpp`;
362 textos de interface) e `qelectrotech-elements` @ `661f5e9`.
Status V8: **OK** = equivalente já existe · **PARC** = parcial · **NÃO** = ausente · **N/A** = fora do alvo Web.
"Fase" = fase do `V9_ROADMAP.md` que fecha o item. Nenhum item abaixo foi implementado na V9.1.

## Projeto e folios (menu Projeto)
| Recurso QET | V8 | Fase | Observação |
|---|---|---|---|
| Projeto multi-folio, adicionar/excluir/ordenar folha | OK | — | `doc.sheets`, botão + de folha |
| Propriedades do projeto / da folha (autor, data, título, grade cols×rows) | PARC | 9.6 | V8 tem projeto/autor/empresa/data e grade; faltam planta, local, índice de revisão por folha |
| Carimbo (titleblock) com modelos e editor de modelos | PARC | 9.6 | V8 tem carimbo fixo; QET tem modelos `.titleblock` e editor |
| Sumário / nomenclatura automáticos | PARC | 9.5 | V8 gera índice no PDF |
| Tabela de revisões, histórico de salvamentos | NÃO | 9.6 | |
| Limpar projeto (elementos não usados) | NÃO | 9.3 | |
| Verificar projeto (fios abertos, potenciais, tipos de dispositivo, duplicados) | PARC | 9.4 | V8 valida elétrica e CLP; não tem verificação de fios abertos/duplicados no estilo QET |
| Idiomas do projeto (nomes multilíngues) | NÃO | 9.3 | `.elmt` traz `names` em ~30 idiomas, incluindo pt_BR |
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
| Substituir símbolos, recarregar/atualizar elementos da coleção | NÃO | 9.3 | |
| Buscar/substituir, navegar até elemento, busca de comandos | PARC | 9.4 | V8 tem busca na biblioteca Ladder e no diagrama limitada |
| Barra de atalhos, repetir último comando | PARC | — | V8 tem atalhos e barra rápida no Ladder |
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
| Coleção oficial (9 024 símbolos, 1 221 categorias: elétrica, lógica, hidráulica, pneumática, energia) | NÃO | 9.2–9.3 | V8: 58 tipos desenhados em código |
| Coleções do usuário e embutida no projeto | NÃO | 9.2 | `doc.symbols` |
| Painel de elementos com árvore, busca e pré-visualização | PARC | 9.3 | V8 tem paleta por pastas |
| Informações do elemento (label, função, fabricante, referência, local, planta…) | PARC | 9.4 | V8: `tag`, `spec` de bobinas, CLP `cfg` |
| Textos dinâmicos e grupos de textos | NÃO | 9.2 | |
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
