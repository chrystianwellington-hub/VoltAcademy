# Tarefa 6 · Lote 1 · fase L1-A — coleção oficial atualizada para `qelectrotech-elements@f8489ab` (somente Web)

Branch `feature/parity-audit`. Entrada do backlog: **B01** (item da matriz **A06.02**). O motor elétrico, o CLP, o Ladder, a HMI e o 3D não foram alterados. `android/` não foi tocado.

## 1. O que mudou na fonte
De `661f5e9` para `f8489ab`, a coleção continua com **9 028** `.elmt` em 1 221 pastas. Só 2 arquivos mudaram:

| Elemento | id no VoltAcademy | Antes | Agora |
|---|---|---|---|
| `thruleft.elmt` (Thru left) | `qd8fe2d6919` | `link_type="terminal"` | `link_type="junction"` + informações `junction_source` / `junction_target_1` / `junction_target_2` |
| `thruright.elmt` (Thru right) | `qace2ea03fc` | `link_type="terminal"` | `link_type="junction"` (idem) |

A geometria (traços e os 3 bornes) é idêntica. O id de cada símbolo vem do caminho do arquivo, por isso **nenhum id mudou**.

## 2. Entregue
| Arquivo | Mudança |
|---|---|
| `dist/qet-lib/` (índice, 104 shards, `behavior.js`, `hardware.js`, relatórios, `NOTICE.md`) | Regenerados com `scripts/qet-import.mjs`, `qet-behavior-coverage.mjs` e `plc-hardware-coverage.mjs`. Versão da biblioteca `2ef654ceed8d` → `1e04d1331052`, por isso a linha de cabeçalho de todos os shards muda. |
| `QET_BEHAVIOR_COVERAGE.md`, `PLC_HARDWARE_COVERAGE.md` | Commit, versão e contagens atuais |
| `tests/tarefa6-l1a-colecao.test.mjs` | Novo: `npm run test:colecao`, também na cadeia `npm test` |
| `docs/paridade/matriz.json`, `backlog.json` e MDs gerados | A06.02 → IMPLEMENTADO E TESTADO; B01 com `concluida` (fase, data, teste) |
| `tests/tarefa6-paridade.test.mjs`, `scripts/paridade-matriz.mjs` | Aceitam entrada concluída (P11 exige que os itens dela estejam testados pelo teste da fase); P10 confere também as contagens por estado |
| `V9_FEATURE_PARITY.md`, `MASTER_CONTEXT.md`, `V9_WEB_DEPLOYMENT.md`, `PROJECT_STATE.md`, `CHANGELOG.md` | Commit da coleção e contagens |

O conteúdo da coleção não está no Git além do que já estava (`dist/qet-lib`, convertido, com NOTICE e licença CC-BY 3.0). Nenhum `.elmt` foi versionado.

## 3. Diferença medida na biblioteca gerada
Comparação semântica (ignorando versão e commit) entre a biblioteca de `661f5e9` e a nova:
- índice: só as 2 linhas acima mudam: `link_type` terminal → junction; grupo `el.terminals` → `el.other`;
- shards: só as 2 definições, só o campo `lt`;
- `import-report.json`: grupo `el.other` 5 005 → 5 007, `el.terminals` 126 → 124;
- comportamento: os 2 passam de PARCIAL ("borne com 3 pontos") para sem perfil. Contagem: V 389 · P 1 110 · G 3 031 · U 4 498 (antes P 1 112 · U 4 496). 0 falhas do harness, 0 erros de página;
- hardware: só commit e versão mudam (780 itens iguais).

Antes de regenerar, a biblioteca foi recriada a partir de `661f5e9` e saiu **idêntica byte a byte** à que estava no Git. Isso mostra que o pipeline é determinístico e que a diferença acima vem só da fonte.

## 4. Projetos já salvos
O projeto guarda em `symbols` a definição de cada símbolo usado. Ao abrir um projeto salvo antes da troca:
- **a coleção ainda não foi carregada** (caso normal ao abrir): vale a definição embutida (`terminal`). O projeto salva de volta igual.
- **a coleção já foi carregada** (o símbolo foi usado antes na mesma sessão): vale a definição da coleção (`junction`). Desenho, bornes e fios são idênticos; ao salvar, só o `link_type` gravado muda.

A ligação com a simulação não muda: só símbolos validados se ligam sozinhos, e as ligações confirmadas ficam no componente. Não há migração: o formato do projeto (`version: 6`) é o mesmo.

## 5. Testes
`tests/tarefa6-l1a-colecao.test.mjs` (8/8):
- **L1:** índice, shards, comportamento, hardware, NOTICE e PLC_HARDWARE_COVERAGE com o mesmo commit e a mesma versão; 9 028 importados; contagens do relatório.
- **L2:** os 2 símbolos com `junction`, 3 bornes e sem perfil de simulação.
- **L3:** inserir Thru left, ligar os 3 bornes, salvar/abrir igual, exportar `.qet` (`link_type="junction"`) e reimportar com os mesmos bornes e fios.
- **L4:** projeto antigo nas duas ordens de carregamento.
- **L5:** favorito e recente gravados antes da troca continuam válidos.
- **Erros de página:** nenhum.

Com a biblioteca antiga no lugar, o mesmo teste falha em 6 de 8 verificações. Isso confirma que o teste detecta a troca.

Também rodaram:
- `qet-verify.mjs --src <f8489ab>`: 9 028/9 028, 393 002 primitivas, 45 185 bornes, 0 divergências;
- `npm run qet:e6`: a tabela embutida confere com a curadoria;
- `qet-validate.mjs` com os 69 projetos `.qet` de referência: 69/69 importados, ida e volta e XML válidos;
- teste de paridade: 13/13.

## 6. Limitação registrada
O VoltAcademy ainda não interpreta `link_type="junction"` nem as informações `junction_*`; o importador guarda só o tipo. Na matriz isso fica como limitação de A06.02. Se for útil, interpretar junções pode virar uma entrada nova do backlog; hoje elas são só desenho.
