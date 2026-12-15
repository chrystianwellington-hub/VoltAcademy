# Tarefa 6 — Proposta: auditoria e evolução da paridade funcional QElectroTech × VoltAcademy

Branch `feature/parity-audit` (a partir de `main` `a139440`). Somente Web. Android suspenso.
**Esta é só a proposta.** Nenhuma fase começa sem aprovação do proprietário.

## 1. O que a auditoria precisa corrigir (constatado agora)

| Fato | Situação atual nos documentos | Real |
|---|---|---|
| Fonte QET | `V9_FEATURE_PARITY.md` e `QET_ACTION_REGISTRY.md` citam `qelectrotech-source-mirror@2b9018d` | A tarefa exige `b4ee2fb`. O clone local está nesse commit. |
| Ações do editor de esquemas | "131 ações" | Em `b4ee2fb`: **129** identificadores `diagrameditor.*` distintos em `qetdiagrameditor.cpp`. Também há ações no editor de elementos (34 registros), no editor de cartuchos (20), na janela principal (15) e no painel de elementos (8). A contagem final sai do inventário (T6-A). |
| Registro de ações VoltAcademy | 31/32 ações | `ACTIONS` tem **39** ações no build atual |
| Coleção de elementos | `qelectrotech-elements@661f5e9` (9 028 `.elmt`); a biblioteca embutida foi gerada dessa versão | A tarefa exige `f8489ab`. A diferença entre as duas versões será medida, sem trocar a biblioteca na auditoria. |
| Cartuchos | "modelos `.titleblock` e editor de modelos: NÃO" | A Tarefa 4 entregou modelos, variáveis, editor e `.titleblock`/`.qet` (T4-B a T4-E) |
| Numeração | "fórmulas configuráveis: NÃO" | A Tarefa 5 entregou regras, fórmulas, painel, condutores, elementos, folhas e `.qet` (T5-A a T5-F) |
| Folha / área / PDF | "formato fixo, zonas se redistribuem" | A Etapa 1 e a Tarefa 3 entregaram ampliação física da folha, área de trabalho, papel e mosaico no PDF |

Os pontos da "situação ao fim da Etapa 8" (textos dinâmicos, `.titleblock`, cabos, imagens/tabelas, camadas, DXF/PNG, renvois, atalhos, substituir símbolos) serão **conferidos no código atual**, um a um. Nenhum será copiado do documento antigo.

## 2. Fases propostas

Cada fase tem um branch e um commit próprios, e só começa depois do seu "sim".

### T6-A — Inventário (somente leitura, sem mudança no produto)
- Script próprio `scripts/qet-inventory.mjs`. Ele lê a fonte QET `b4ee2fb` como texto e extrai só fatos de interface:
  - id das ações, rótulo, atalho padrão, menu, barra e contexto;
  - painéis encaixáveis e páginas de configuração.
- Clean-room: nenhum trecho de código GPL é copiado nem adaptado, e só os nomes e atalhos entram no resultado. O NOTICE e o ELEMENTS.LICENSE continuam como estão.
- Elementos `f8489ab`: clone raso fora do Git e contagem de `.elmt` e categorias, comparada com a `661f5e9` da biblioteca atual (novos, removidos e alterados). Nenhum `.elmt` é versionado.
- Lado VoltAcademy, extraído do build:
  - `ACTIONS` (39 ações);
  - menu global e menus de contexto;
  - atalhos;
  - painéis;
  - funções de importação e exportação.
- Saída: `docs/paridade/inventario-qet-b4ee2fb.json` e `docs/paridade/inventario-voltacademy.json`, regenerados pelo script, mais um resumo em Markdown com contagens por área (os 18 itens da tarefa).

### T6-B — Matriz canônica
- **Fonte única:** `docs/paridade/matriz.json`, com uma linha por recurso. As colunas seguem o que a tarefa pede:
  - identificador e nome VoltAcademy;
  - comportamento QET observado;
  - entradas e pré-condições;
  - resultado esperado;
  - atalhos;
  - estado;
  - evidência de teste;
  - limitações;
  - arquivos e funções;
  - risco e prioridade.
- **Tabelas legíveis:** `PARIDADE_QET.md` é gerado a partir do JSON, sem edição à mão.
- **Estados** (os quatro da tarefa): IMPLEMENTADO E TESTADO, PARCIAL, AUSENTE, NÃO APLICÁVEL (com justificativa).
  - **Critério estrito:** IMPLEMENTADO E TESTADO exige um teste automatizado existente que exercite o recurso. Sem teste, a linha fica PARCIAL, mesmo que o recurso funcione.
- **Verificação automática:** novo `tests/tarefa6-paridade.test.mjs` confere a matriz contra a realidade:
  - toda linha cita uma função que existe no build;
  - todo teste citado como evidência existe;
  - as 39 ações do registro VoltAcademy aparecem na matriz;
  - não há id QET duplicado nem estado inválido;
  - nenhuma linha fica sem estado.
- **`V9_FEATURE_PARITY.md`:** o conteúdo da V9.8/V9.9 vira uma seção histórica, sem alteração silenciosa (data e commit de referência registrados). No topo entra um resumo da nova matriz com data e commit.
- **`QET_ACTION_REGISTRY.md`:** é regenerado do registro real (39 ações) e passa a mapear cada uma das ações QET do inventário para uma ação VoltAcademy ou um estado.
- O que estiver contraditório entre os documentos é corrigido e citado no relatório da fase.

### T6-C — Backlog classificado e proposta do Lote 1
- Backlog com todos os itens PARCIAL e AUSENTE, classificados por dependência, risco e valor.
- As prioridades diretas do proprietário vêm primeiro:
  1. biblioteca;
  2. área de trabalho e PDF;
  3. modelos e cartuchos;
  4. numeração.
- Cada lote seguinte é apresentado com escopo, testes e riscos, e só é feito com aprovação.
- O QET continua sendo referência de comportamento, não base de código. Simulação, CLP, Ladder, HMI e 3D não são tocados.

### Lotes de implementação (depois da T6-C, um por vez)
São definidos pelo backlog. Exemplos plausíveis, a confirmar pela auditoria:
- atualizar a biblioteca para `f8489ab`;
- substituir ou atualizar símbolos;
- personalizar atalhos;
- desenhar textos dinâmicos e grupos;
- PNG;
- renvois QET com ligação lógica.

## 3. Decisões que preciso de você

| # | Decisão | Recomendação |
|---|---|---|
| 1 | Onde mora a matriz canônica | `docs/paridade/matriz.json` como fonte, `PARIDADE_QET.md` gerado a partir dele, e os dois documentos antigos atualizados com o histórico preservado |
| 2 | Critério de IMPLEMENTADO E TESTADO | Estrito: precisa de teste automatizado; sem teste, fica PARCIAL |
| 3 | Elementos `f8489ab` | Na auditoria, só medir a diferença; atualizar a biblioteca vira um lote do backlog |
| 4 | Ordem das fases | T6-A → T6-B → T6-C, com aprovação entre elas; os lotes vêm depois, um por vez |

## 4. O que não será feito
- Nenhuma alteração no motor elétrico, CLP, Ladder, CPU, módulos, E/S, IHM ou 3D.
- Nenhum código QET copiado ou adaptado.
- Nenhum `.qet`, `.elmt` ou `.titleblock` de terceiros versionado.
- Nenhuma declaração de paridade total.
- Sem merge em `main` e sem publicação sem autorização.
