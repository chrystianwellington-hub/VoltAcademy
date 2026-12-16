# Tarefa 6 · fase T6-B — matriz canônica de paridade (somente Web)

Branch `feature/parity-audit`. Referência: VoltAcademy `f389ec8` (T6-A), QElectroTech `b4ee2fb`, elementos `f8489ab`. Nenhuma mudança de comportamento: a fase só cria a matriz, o gerador, o teste e a documentação. `android/` não foi alterado.

## 1. O que foi entregue
| Arquivo | Papel |
|---|---|
| `docs/paridade/matriz.json` | **Fonte única** da paridade: 117 itens nas 18 áreas, com todos os campos pedidos |
| `scripts/paridade-matriz.mjs` | Gera os dois arquivos abaixo; `--check` só compara (`npm run paridade:gerar`) |
| `docs/paridade/PARIDADE_QET.md` | Matriz legível (gerada): resumo, por área, lacunas P1 e ficha de cada item |
| `QET_ACTION_REGISTRY.md` | Regenerado: 39 ações do VoltAcademy e 237 ids QET, cada um ligado a um item da matriz |
| `tests/tarefa6-paridade.test.mjs` | Confere a matriz (`npm run test:paridade`; também no fim da cadeia `npm test`) |
| `V9_FEATURE_PARITY.md` | Novo resumo canônico no topo, com a lista de contradições; a matriz V9.8/V9.9 ficou como histórico marcado como substituído |

### Campos de cada item
- **Identificação:** `id` (A`área`.`nn`), `area`, `nome` (nome no VoltAcademy).
- **Comportamento:** `qet` (o que o QET faz), `entradas` (pré-condições), `esperado` (resultado).
- **Estado e evidência:** `atalhosVA`; `estado`; `evidencia` (arquivo de teste + nome do teste); `limitacoes`; `justificativa` (obrigatória em NÃO APLICÁVEL).
- **Rastreio:** `codigo` (funções), `risco`, `prioridade`, `qetAcoes` (ids do inventário), `vaAcoes` (ids do registro `ACTIONS`).

Os atalhos do QET não são escritos à mão: o gerador os tira do inventário pelos `qetAcoes`.

## 2. Resultado
| Estado | Itens | Ações QET |
|---|---|---|
| IMPLEMENTADO E TESTADO | 42 | 70 |
| PARCIAL | 48 | 101 |
| AUSENTE | 21 | 46 |
| NÃO APLICÁVEL | 6 | 20 |
| **Total** | **117** | **237** |

**Critério estrito.**
- Um item só é IMPLEMENTADO E TESTADO se um teste automático existente cobre o comportamento. O teste é citado pelo nome e precisa rodar por um script do `package.json`.
- Uma linha que mistura partes prontas e partes que faltam fica PARCIAL.
- **Paridade total não é declarada.**

**NÃO APLICÁVEL** (6 itens, todos justificados no item):
- janelas MDI;
- exportar para entrega;
- banco `.qetdb`;
- itens do desktop: Sobre o Qt, doação, downloads, YouTube, relatório de diagnóstico, sair;
- assistente de IA conectado, que exige credenciais de terceiros;
- scripts e macros, que exigiriam `eval`, vedado pela CSP.

**Lacunas P1** (prioridades do proprietário):

| Área | Item | Lacuna | Estado |
|---|---|---|---|
| Biblioteca | A06.02 | atualizar a coleção para `f8489ab` | PARCIAL |
| Biblioteca | A06.04 | pastas do usuário | PARCIAL |
| Biblioteca | A06.06 | inserir o último símbolo / seletor no cursor | PARCIAL |
| Biblioteca | A06.07 | atualizar/recarregar elementos a partir da coleção | AUSENTE |
| Área/grade | A11.03 | passo da grade | PARCIAL |
| Área/grade | A11.05 | cabeçalhos fixos e limites das células | PARCIAL |
| Cartuchos | A12.05 | novo projeto a partir de um projeto-modelo | PARCIAL |
| Numeração | A13.05 | numeração de bornes | AUSENTE |
| Exportação | A17.02 | PNG/JPEG/DXF | PARCIAL |

## 3. Lacunas conhecidas da Etapa 8, conferidas no código atual
| Lacuna da Etapa 8 | Situação em `f389ec8` | Item |
|---|---|---|
| Textos dinâmicos: só a TAG é desenhada | Continua | A10.02 PARCIAL |
| Fórmulas de condutor não avaliadas | **Resolvida** (Tarefa 5) | A13.02 |
| `.titleblock` não interpretado nem editado | **Resolvida** (Tarefa 4) | A12.01–A12.04 |
| Cabos e réguas de bornes 0.200 só preservados | Continua | A08.05, A15.04 PARCIAL |
| Imagens, tabelas, Polygon/Path só preservados | Continua | A14.02 AUSENTE, A14.03 PARCIAL |
| Condutores sem borne não importados; mesclar `.qet` sem dados de projeto | Continua (limitação registrada) | A16.02 |
| Bicolor e estilo QET não desenhados | Continua | A08.02 PARCIAL |
| Coleção do usuário: renomear/arrastar pastas | Continua | A06.04 PARCIAL |

## 4. O que o teste confere (`tests/tarefa6-paridade.test.mjs`)
- **P1** Esquema completo; estados, prioridades e riscos válidos; o id corresponde à área.
- **P2** Ids únicos; cada uma das 18 áreas tem itens.
- **P3** Regras de estado:
  - NÃO APLICÁVEL tem justificativa;
  - IMPLEMENTADO E TESTADO tem evidência;
  - PARCIAL descreve a lacuna;
  - toda lacuna tem prioridade.
- **P4** Cada evidência:
  - o arquivo de teste existe;
  - o arquivo é chamado por um script do `package.json`;
  - o nome do teste aparece no arquivo.
- **P5** As 237 ações do inventário QET (158 `diagrameditor.*`) estão mapeadas exatamente uma vez, e nenhum id foi inventado.
- **P6** As funções citadas existem na fonte e no build.
- **P7** As ações `ACTIONS` lidas no navegador são iguais ao inventário da T6-A, e cada uma está em exatamente um item.
- **P8** Os ids QET citados pelo registro existem em `b4ee2fb`, e `ACTION_KEYS` aponta para ações do registro.
- **P9** `PARIDADE_QET.md` e `QET_ACTION_REGISTRY.md` são iguais ao que o gerador produz.
- **P10** Nenhuma declaração de paridade total, e o total do `V9_FEATURE_PARITY.md` bate com a matriz.
- Sem erros de página.

**Verificação negativa** (feita manualmente e revertida): marcar um item como implementado sem evidência, citar um teste inexistente e inventar um id QET faz o teste falhar em P3, P4, P5 e P9.

## 5. Como manter
1. Ao entregar ou mudar uma função, edite o item em `docs/paridade/matriz.json`: estado, evidência, limitações e código.
2. Rode `npm run paridade:gerar` e depois `npm run test:paridade`.
3. Uma ação nova no registro `ACTIONS` exige duas coisas: regenerar o inventário (`node scripts/qet-inventory.mjs …`, ver `docs/TAREFA6_FASE_A_INVENTARIO.md`) e citar a ação num item. Sem isso, P7 falha.

## 6. Reversão
Reverta o commit da T6-B. Não há mudança no simulador nem no formato do projeto.

## 7. Próxima fase (aguarda aprovação)
T6-C: backlog classificado por dependência, risco e valor, começando pelas lacunas P1, com proposta do Lote 1.
