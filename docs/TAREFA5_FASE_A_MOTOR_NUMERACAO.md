# Tarefa 5 · fase T5-A — motor de numeração automática

Somente Web. Branch `feature/autonum-engine`, criado a partir da proposta aprovada (`docs/TAREFA5_PROPOSTA_NUMERACAO_AUTOMATICA.md`, decisões 1–7 aceitas como recomendadas).

Esta fase entrega o **motor** e o **modelo de dados**. Ainda **não há interface**, e nenhum número, TAG ou folha muda no programa. A interface vem nas fases seguintes.

Referência de comportamento: QElectroTech `b4ee2fb`, consultado só para entender o comportamento, sem reaproveitar código (sala limpa). Não houve cópia nem adaptação de código GPL.

---

## 1. O que foi feito

### 1.1 Modelo de dados
Todos os campos são opcionais e o formato continua em `version: 6`.

| Campo | Conteúdo | Sanitização |
|---|---|---|
| `doc.autonum.cond / elem / folio` | `{ cur, schemes: { id: { title, parts, perPrefix? } }, policy, freezeNew }` | id no formato `[A-Za-z0-9_-]{1,40}`; até 40 regras por categoria e 12 partes por regra; título com até 40 caracteres, sem `<>"'\``; `policy` aceita `both`, `new`, `existing` ou `off`; `cur` só é aceito se a regra existir |
| `doc.autonum.status` | `dev`, `install` ou `built` (informativo, decisão 6) | outros valores são descartados |
| `sheet.an` | regra de numeração da folha | id válido; se inválido, é descartado |
| `w.nf`, `c.nf` | número ou TAG congelado | só o valor `true` é mantido |
| `c.an` | regra seguida pelo elemento | id válido; se inválido, é descartado |

**Parte:** `{ t, v, inc, init, mod, fmt }`, com estes limites:
- valor entre 0 e 1 000 000;
- incremento entre 0 e 1 000;
- módulo entre 0 e 1 000 (0 significa sem ciclo);
- `fmt` com 1 a 6 zeros;
- letra com 1 a 4 caracteres.

Sem `doc.autonum`, o arquivo fica **idêntico** ao de antes. Isso foi comparado com a versão anterior (`8cc74dd`): os 27 exemplos saem iguais, a menos dos ids aleatórios dos degraus do Ladder, que mudam a cada abertura em qualquer versão. A versão anterior também abre um arquivo novo com regras sem erro.

### 1.2 Gramática (extraída da referência)
| Parte (`t`) | Produz | Token na fórmula |
|---|---|---|
| `string` | texto fixo (prefixo, separador, sufixo) | o próprio texto |
| `unit` / `ten` / `hundred` | contador do projeto, com no mínimo 1 / 2 / 3 dígitos | `%sequ_N` / `%seqt_N` / `%seqh_N` |
| `unitfolio` / `tenfolio` / `hundredfolio` | contador que recomeça em cada folha, no valor inicial | `%sequf_N` / `%seqtf_N` / `%seqhf_N` |
| `wrap` | cíclico: ao chegar ao módulo volta a 0 e soma 1 à parte numérica anterior (o transporte pode se encadear) | `%seqw_N` |
| `alpha` | letras: a…z, aa, ab… (vale também para maiúsculas) | `%seqa_N` |
| `unitplant` | contador por instalação; divide o índice com `unit` | `%sequ_N` |
| `idfolio` · `folio` · `plant` · `locmach` | nº de ordem da folha · rótulo da folha · instalação · localização | `%id` · `%F` · `%M` · `%LM` |
| `elementline` · `elementcolumn` · `elementprefix` | linha · coluna da grade · prefixo do elemento | `%l` · `%c` · `%prefix` |

Regras de cálculo:
- **`N`:** é a ordem da parte entre as do mesmo tipo, começando em 1.
- **Máscara de zeros:** se houver, define a largura mínima; caso contrário vale a largura do tipo.
- **Avanço:** a cada número dado, todas as partes contadoras avançam pelo seu incremento.
- **Valor guardado:** o valor de uma parte é o **próximo** número a ser dado.

Exemplo do acervo de referência: a regra `Wire` é `idfolio` + `ten` (valor 38), e gera `138, 139, 240…` conforme a folha.

**Limitações conhecidas:**
- Variáveis que não são partes de regra (`%f`, `%total`, `%T`, `%sf`/`%sF`, `%w*` de condutores, `%{campo}`) continuam como texto fixo quando a fórmula é lida.
- `unitplant` é calculado, mas fica marcado como "não editável aqui".
- `cable_autonums` segue só preservado.

### 1.3 Regra padrão de cada categoria (reproduz o comportamento atual)
- **Condutor:** `unit` a partir de 1, gerando 1, 2, 3…
- **Elemento:** `elementprefix` + `unit`, com contador separado por prefixo (`perPrefix`), gerando K1, K2, S1… e pulando TAGs ocupadas. `perPrefix` é uma extensão do VoltAcademy; no `.qet` sai como `%prefix%sequ_1`.
- **Folha:** `idfolio`.

### 1.4 Funções
Todas são puras (não alteram o projeto) e ficam expostas em `window.__va` para os testes.

| Função | O que faz |
|---|---|
| `anSan` / `anSchemeSan` / `anPartSan` | sanitização do modelo |
| `anDefault(kind)` | regra padrão da categoria |
| `anCfg` | política, regra atual e regras do projeto |
| `anScheme` | regra atual, ou a padrão |
| `anRun(scheme, ctxs, { taken, unique })` | devolve `{ labels, parts }` sem alterar a regra recebida. `taken`: rótulos já ocupados, que são pulados. `unique`: não repetir rótulos gerados na mesma execução. Com incremento 0 não tenta pular (para de imediato). |
| `anStep`, `anLabel`, `anPad`, `anAlphaInc` | contadores |
| `anPreview` | prévia de N números |
| `anFormula(parts)` ⇄ `anParts(formula)` | conversão para o formato `.qet` |
| `anCtx(d, sheet, extra)` | contexto real do item: nº e rótulo da folha, instalação e localização |

---

## 2. Onde as TAGs são usadas
Resultado da análise do código, que define o que as fases T5-C/T5-D podem mexer.

| Quem usa | Chave | Consequência para renumerar |
|---|---|---|
| Bobina ↔ contatos; `cabo_out` ↔ `cabo_in`; segmentos de cabo (`linkGroup`) | **TAG** | o grupo inteiro é renomeado junto (como já faz `renumberTags`) |
| Potenciais (`wireNets`) | TAG, pelo `linkGroup` | renomear o grupo inteiro preserva os potenciais |
| Referências cruzadas, listas de materiais e relatórios | TAG | **recalculados** a cada desenho; não guardam a TAG |
| Estado da simulação (`sim.coils[tag]`, temporizadores, `sim.tripped`) | TAG | só existe em tempo de execução; é recriado ao simular. Não renumerar durante a simulação (já bloqueado). |
| Exemplos e exercícios (`doc.app`: dispositivos por TAG, `TagBindingManager`, validação do exercício) | **TAG** | protegidos: a numeração fica bloqueada (decisão 4) |
| IHM (`hmi.layout`, `hmi.xf`, objetos de processo `link`) | **id** do componente | não é afetada |
| CLP, Ladder e mapa de E/S (`plcSymbols`, `plcRefs`) | endereço (`%I0.0`), alias e variável do programa | não usa a TAG do componente de campo; endereços e variáveis **nunca** são renumerados |
| CPU e módulos (`plcId`, rack/slot) | id | CLP e módulos ficam fora da renumeração (como hoje) |
| `.qet` exportado | TAG e número escritos no arquivo | saem com os valores novos; regras preservadas (T5-F) |

Conclusão: nenhuma referência persistida por TAG fica fora do grupo `linkGroup` ou de `doc.app`. Basta renomear o grupo inteiro de uma vez e manter exemplos e exercícios bloqueados; não é preciso atualizar IHM, CLP nem Ladder.

---

## 3. Testes
`tests/tarefa5a-autonum-motor.test.mjs` (`npm run test:autonum`), incluído em `npm test`: **12/12**.

| # | Verifica |
|---|---|
| A1 | sanitização: regra válida mantida; lixo e valores fora do limite corrigidos; vazio vira `undefined`; no máximo 40 regras |
| A2 | 1,2,3 · 08,09,10 · 001,006 · máscara 0007 · prefixo e sufixo · incremento 2 e 0 |
| A3 | cíclico 1.8 → 2.0; transporte encadeado; módulo 0 sem ciclo |
| A4 | letras x,y,z,aa · az→ba · zz→aaa · AZ→BA · incremento 2 |
| A5 | reinício por folha (inclusive com valor inicial 5); `%id%seqt_1` com valor 38 |
| A6 | regras padrão (TAG por prefixo, fio, folha); pular ocupados; repetição só bloqueada quando pedido |
| A7 | fórmula ⇄ partes, índices por tipo, `unit` e `unitplant` dividindo o índice |
| A8 | motor puro: regra intacta; próximo valor devolvido |
| A9 | 27 exemplos: salvar → abrir → salvar idêntico, sem campos novos |
| A10 | regras, `sheet.an` e `nf`/`an` sobrevivem a salvar e abrir; inválidos descartados |
| A11 | contexto real do projeto na fórmula (`%M-%id.%F/%prefix`) |
| — | nenhum erro de página |

### Regressão desta fase
| Teste | Resultado |
|---|---|
| `test:baseline` | 141/141 |
| `test:eletrica` | 32/32 cenários · 15/15 exemplos idênticos |
| `lint` | OK |
| `qet-validate` (69 projetos de referência) | 69/69 importados, ida e volta idêntica, preservação idêntica, XML válido, 0 erros de página |
| comparação com a versão anterior `8cc74dd` | 27/27 exemplos idênticos; a versão anterior abre o arquivo novo sem erro |

### Não executado nesta fase
- **Regressão completa (`npm test`):** a cadeia inteira não foi rodada; ficou pendente desde a fase anterior (T3-3/T3-4).
- **Outros navegadores e aparelho real:** Firefox, Safari e celular não foram testados.

---

## 4. Próxima fase (aguarda aprovação)
**T5-B:** painel Numeração e gerenciador de regras.
- O painel tem as linhas Condutor, Elemento e Folha, cada uma com regra, valor atual, incremento, próximo valor e "restaurar padrão".
- Abre pelo menu Exibir → Painéis.
- O gerenciador permite criar, editar, duplicar, renomear e excluir regras, e tem editor de partes com prévia ao vivo, escopo, política e status do projeto.
- Ainda sem renumerar nada: isso começa na fase T5-C.
