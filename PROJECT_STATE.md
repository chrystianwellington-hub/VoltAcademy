# PROJECT_STATE — VoltAcademy V9

Atualizado em: 2026-12-11 · Fase atual: **V9.1 concluída**. Próxima: V9.2 (aguarda autorização do proprietário).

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
- Elementos: `qelectrotech/qelectrotech-elements` @ `661f5e9` (árvore listada; amostras lidas com `git show`).
- Instalador anexado: **não recebido nesta sessão**; não usado.

## Decisões
1. Integração nativa *clean-room*: nenhum código GPL do QET no VoltAcademy; interoperar via formatos `.qet`/`.elmt`.
2. Símbolos: tipo dinâmico `qet~<uuid>` pelo mesmo Proxy que já gera `clp~`; símbolos usados vão para
   `doc.symbols` (opcional), como a `collection` embutida do `.qet`.
3. Formato de projeto permanece `version: 6` com campos opcionais; nada muda para projetos V8.
4. Símbolos importados são passivos até terem mapeamento explícito para um tipo com comportamento V8.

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
| C9 | Regra Web+APK do `CLAUDE.md` × pedido "somente Web" da V9 | V9 desenvolve e testa só Web, sem tocar no Android. **Pendente:** o proprietário decide se as entregas V9 continuam gerando APK |

## Riscos
- Volume da coleção (9 024 símbolos) × tamanho do arquivo único e desempenho no celular.
- Variações do formato `.elmt`/`.qet` entre versões (0.90 a 0.100 observadas); textos dinâmicos e fontes.
- Expectativa de "paridade total": recursos como `.qetdb`, scripting e importadores EPLAN ficam fora do roadmap.
- O espelho do QET é a branch de desenvolvimento (não versão estável): recursos podem mudar.

## Pendências
- [ ] Autorização para iniciar a V9.2.
- [ ] Decidir C9 (APK nas entregas V9).
- [ ] Instalador mencionado no pedido não foi anexado (opcional; a fonte oficial já cobre a auditoria).
- [ ] Sincronizar a pasta local do proprietário (Remote Control indisponível; `git pull` manual).
- [ ] Herdadas da V8: GitHub Release v0.8.0 (autorização) e validação do APK 0.8.0 no celular.
