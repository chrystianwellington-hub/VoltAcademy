# V9_ROADMAP — Integração QElectroTech (somente Web)

Uma fase por vez; cada fase termina com `npm test` + `tests/baseline-v8.test.mjs` aprovados, docs e
`PROJECT_STATE.md` atualizados. Nenhuma fase remove ou altera comportamento V8.

| Fase | Escopo | Critério de saída |
|---|---|---|
| **V9.1 Auditoria** (concluída) | Inventário V8, engenharia reversa do QET, matriz de paridade, licenças, estratégia, modelo unificado, conflitos, checkpoint e linha de base | Docs persistentes + branch `checkpoint/v8-baseline` + teste de linha de base |
| **V9.2 Biblioteca unificada** (concluída) | Importador automático `.elmt` (9 028/9 028), renderizador SVG nativo, bornes e orientações, categorias originais + grupos Elétrica/Automação, metadados e traduções, IDs estáveis, licença, busca, lazy loading, cache, favoritos, recentes, duplicatas, CLP por fabricante/família | `qet-verify` sem divergências; `qet-library` 9/9; suíte e linha de base aprovadas |
| ~~V9.2 Leitor de símbolos~~ (absorvido pela V9.2 acima) | Parser `.elmt` → SVG nativo (primitivas, textos dinâmicos, bornes com orientação); tipo `qet~<uuid>` via Proxy (mesmo padrão de `clp~`); `doc.symbols` opcional | Símbolos de amostra renderizam idênticos à referência; projeto V8 inalterado (linha de base) |
| ~~V9.3 Biblioteca~~ (absorvida pela V9.2; V9.3 a redefinir pelo proprietário) | Índice da coleção oficial (árvore de categorias, nomes pt_BR/en, busca, favoritos) carregado sob demanda; atribuição CC-BY na tela Sobre e no PDF | Busca e inserção de símbolo no diagrama; arquivo único continua funcionando offline com o subconjunto embutido |
| **V9.3 Área de trabalho profissional** (concluída) | Áreas Elétrica/CLP/HMI/3D/Simulação/VOLT CORE, menu global, barra lateral única (árvore do projeto + biblioteca) fixável e redimensionável, inspetor redimensionável, atalhos, menu de contexto, barra de status com zoom, preferências persistentes | Suíte e linha de base aprovadas; projeto inalterado ao alternar áreas |
| ~~V9.4 Referências e identificação~~ (redefinida pelo proprietário) | `info` (elementInformations), mestre/escravo (bobina ↔ contatos), renvois de folha (next/previous report), autonumeração de rótulos e fios, identificação planta/local | Tabela de contatos sob a bobina; navegação entre referências; motor elétrico intacto |
| **V9.4 Editor elétrico profissional** (concluída, com parciais) | Projeto/folhas (A5, personalizado, ordem, metadados, revisões, folio, duplicar), edição (espelhar, alinhar, distribuir, agrupar, recortar, renumerar TAGs, anotações), editor de símbolos + Meus símbolos, `.elmt` e `.qet` importar/exportar, listas (componentes, bornes, condutores, referências cruzadas), CSV, SVG, impressão | 68/68 projetos `.qet` reais importados e idênticos na ida e volta; suíte e linha de base aprovadas |
| **V9.5 Integração unificada de engenharia** (concluída, com não suportados relatados) | Modelo canônico com IDs derivados (projeto, dispositivo, componente, borne, sinal, TAG, CLP, endereço), hardware de CLP único para diagrama/Ladder/HMI, vários CLPs sem conflito, perfis de comportamento para símbolos QET, varredura determinística, registro de TAGs com permissões, validações (sem suporte, conexões, tensões, endereços), aviso de segurança, projeto de aceitação | Projeto de aceitação verificado (diagrama, CLP, HMI, salvar/reabrir); exemplos V8 e linha de base aprovados |
| V9.6 (a definir; inclui o antigo "Bornes e listas" restante) | Régua de bornes (pontes, níveis), cabos, etiquetas, numeração por fórmulas | — |
| **V9.6 Folio e documento** | Carimbo (titleblock) configurável, propriedades de folha (planta, local, índice de revisão), formas/textos livres, exportação SVG/PNG/DXF básica | PDF V8 inalterado para projetos sem carimbo novo |
| **V9.7 Importar/exportar `.qet`** | Importação `.qet` (folios, elementos via `collection` embutida, condutores, textos) e exportação `.qet` compatível; editor de elementos simples | Ida e volta de projetos exemplo; relatório de itens não suportados |

Fora do roadmap (decisão futura): `.qetdb`/SQLite, scripting, importadores EPLAN/EDZ/AASX/FluidSIM/sPlan,
SpaceMouse, servidor ao vivo.
