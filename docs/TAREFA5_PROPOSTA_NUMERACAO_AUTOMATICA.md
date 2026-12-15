# Tarefa 5 — Proposta: painel e motor de numeração automática

Somente Web. Esta proposta não altera código: só analisa e planeja. Nenhuma fase começa sem a sua aprovação.

**Referência de comportamento:** QElectroTech no commit `b4ee2fb45ed69f7d5a0828faae60f49a8ab710aa`, lido em sala limpa. Foram lidos os arquivos de `sources/autoNum/` e de `ui/`, o `qetproject.cpp` e 12 dos 69 projetos `.qet` de referência que trazem regras de numeração.
- O código GPL não será copiado nem adaptado.
- Abaixo, o comportamento e o formato aparecem descritos com palavras próprias.

---

## 1. Como o VoltAcademy numera hoje

| Item | Como funciona hoje | Onde |
|---|---|---|
| **Número de fio** | Um número por **ponto elétrico (potencial)**. Fios ligados por bornes, pontos de conexão e segmentos de cabo com a mesma tag recebem o mesmo número. A cada alteração, `normalizeWireNumbers` dá número inteiro a todo potencial que ainda não tem. Também existe "Renumerar fios" (por folha e posição), sem prévia. | `wireNets`, `normalizeWireNumbers`, `renumberWires` |
| **Número manual de fio** | Pode ser texto. O diálogo do fio aplica o número ao potencial inteiro e recusa número já usado em outro potencial. Não existe o conceito de "congelado": "Renumerar fios" passa por cima. | diálogo do fio |
| **TAG de componente** | Na inserção, usa prefixo + próximo número livre (`K1`, `KT1`, `FT1`). Contatos herdam a TAG da bobina. | `nextTag` |
| **Renumerar TAGs** | Por folha, coluna e posição, mantendo bobina e contatos juntos. Fica bloqueado em exemplos e exercícios. Ignora CLP e anotações. Não tem prévia nem escopo. | `renumberTags` |
| **Folha** | `sheet.folio` (ou o padrão do projeto) aceita `%id`, `%total`, `%plant` e `%loc`. O cartucho usa `%{folio}`. As referências cruzadas usam a posição da folha ("→ 2.3"). | `folioLabel`, `sheetNo` |
| **`.qet`** | As regras do QET (`conductors_autonums`, `element_autonums`, `folio_autonums`) e os atributos `formula`, `freezeLabel`, `auto_page_num` e `freezeNew*` são **preservados sem leitura**: voltam iguais na exportação (69/69 projetos). | preservação da Etapa 7 |

**Consequência:** o número por potencial já existe e é a base certa. Faltam:
- regras nomeadas;
- formatação (prefixo, sufixo, preenchimento com zeros, incremento);
- contadores por folha;
- itens congelados;
- escopo e política;
- prévia;
- o painel.

---

## 2. O que a referência faz (resumo de comportamento)

### 2.1 Regra = lista de partes
Uma regra tem um **título** e uma lista ordenada de **partes**. Cada parte guarda: tipo, valor, incremento, valor inicial, módulo e máscara de formato.

| Tipo | O que produz | Token na fórmula salva |
|---|---|---|
| `string` | texto fixo (prefixo, separador, sufixo) | o próprio texto |
| `unit` | contador do projeto, sem preenchimento | `%sequ_n` |
| `ten` / `hundred` | contador com 2 / 3 dígitos | `%seqt_n` / `%seqh_n` |
| `unitfolio` / `tenfolio` / `hundredfolio` | contador **por folha**: reinicia em cada folha no valor inicial da regra | `%sequf_n` / `%seqtf_n` / `%seqhf_n` |
| `wrap` | contador cíclico: volta a 0 ao chegar ao módulo e avança a parte anterior (ex.: `1.0 … 1.9, 2.0`) | `%seqw_n` |
| `alpha` | contador alfabético (`a`, `b`, …) | `%seqa_n` |
| `unitplant` | contador por instalação (=), recente na referência | `%sequ_n` |
| `idfolio` | número de ordem da folha | `%id` |
| `folio` | rótulo da folha | `%F` |
| `plant` / `locmach` | instalação / localização da folha | `%M` / `%LM` |
| `elementline` / `elementcolumn` | linha e coluna da grade onde o elemento está | `%l` / `%c` |
| `elementprefix` | prefixo do elemento (ex.: `K`, `S`) | `%prefix` |

- **Máscara de formato:** uma sequência de zeros define o mínimo de dígitos (`000` → `007`). Em branco, vale a largura natural do tipo.
- **Incremento:** valor somado ao contador a cada número dado. O valor guardado é o **próximo** número a ser usado.
- **Fórmula:** gerada a partir das partes (ex.: `%id%seqt_1`, `%prefix2:%sequ_1`) e salva junto, para o item poder ser recalculado depois.
- **Variáveis da fórmula:** além das acima, a referência aceita:
  - `%f` (índice da folha) e `%total`;
  - `%T` (título da folha) e `%sf`/`%sF` (só aparecem quando o texto está em outra folha);
  - para condutores, `%wf`, `%wv`, `%wc`, `%ws`, `%wt` e `%wb` (função, tensão, cor, seção, tipo, cabo);
  - `%{campo}` do cartucho e do projeto.

### 2.2 Onde ficam no arquivo
- **No projeto:** `<conductors_autonums current_autonum="…" freeze_new_conductors="…">` com vários `<conductor_autonum title="…" formula="…"><part type value increase [initialvalue] [modulus] [format]/></conductor_autonum>`. O mesmo vale para `element_autonums` (com `id` por regra e `freeze_new_elements`) e para `folio_autonums`.
  - Exemplo real do acervo: regra de fio `Wire` = `idfolio` + `ten` (valor 38), que gera `%id%seqt_1` → `138`, `139`, …
- **Nos itens:**
  - condutor: `num`, `formula`, `freezeLabel`;
  - elemento: `freezeLabel`, `prefix` e a fórmula nas informações do elemento;
  - folha: `folio="%autonum"`, `auto_page_num="<regra>"`, `freezeNewElement` e `freezeNewConductor`.

### 2.3 Painel e gerenciador
- **Painel "seleção de numeração":** três linhas (Condutor, Elemento, Folha), cada uma com uma lista de regras do projeto, mais o botão **Configurar**. Elementos têm também "aplicar aos selecionados".
- **Gerenciador**, para cada categoria:
  - lista de regras (nova, excluir, renomear);
  - editor de partes (tipo, valor, incremento, módulo, formato), com "restaurar padrão";
  - **escopo**: locais selecionados, folhas De/Até ou projeto inteiro;
  - **política de atualização**: ambos, só novos, só existentes ou desabilitado;
  - status do projeto (Em desenvolvimento, Instalando, Construído);
  - "Renumerar condutores…" e "Renumerar elementos…".
- **Renumerar condutores:** escolhe a regra e as folhas e mostra uma prévia "Folha N: antigo → novo" e "mantido (motivo)". É **um número por potencial**, em ordem de folha e posição. Condutores congelados mantêm o número.
- **Renumerar elementos:** age sobre os elementos que seguem a regra. Os de nome congelado não são tocados e o resumo diz quantos ficaram de fora.

---

## 3. Modelo proposto para o VoltAcademy

### 3.1 Dados (todos opcionais; `version: 6` e `kind` inalterados)
```
doc.autonum = {
  cond:  { cur: 'id', schemes: { id: { title, parts: [Parte…] } }, policy: 'both'|'new'|'existing'|'off', freezeNew: false },
  elem:  { cur, schemes, policy, freezeNew },
  folio: { cur, schemes, policy },
  status: 'dev'|'install'|'built'   // opcional, ver decisão 6
}
Parte = { t: 'string'|'unit'|'ten'|'hundred'|'unitfolio'|'tenfolio'|'hundredfolio'|'wrap'|'alpha'|'idfolio'|'folio'|'plant'|'locmach'|'elementline'|'elementcolumn'|'elementprefix',
          v, inc, init?, mod?, fmt? }
Fio (potencial): w.nf = true   → número congelado (manual)
Componente:      c.nf = true   → TAG congelada;  c.an = 'id' → regra de elemento que ele segue
Folha:           sheet.folio pode conter %autonum;  sheet.an = 'id' (regra da folha)
```
- **Sem `doc.autonum`**, o projeto se comporta **exatamente como hoje**. A "regra padrão" equivalente (`unit` a partir de 1, incremento 1) reproduz `normalizeWireNumbers` e `nextTag`. Isso será verificado com o SVG e o JSON byte a byte nos exemplos.
- **Números e TAGs digitados à mão** passam a ser marcados como congelados (`nf`), para a renumeração não os apagar. Isso responde ao requisito "preservar manuais".
- **Versões anteriores** ignoram os campos novos e continuam lendo os números e TAGs já gravados. Nada se perde.

### 3.2 Motor (funções puras, testáveis sem interface)
- `anFormat(parts, ctx)`: monta o texto a partir das partes. O contexto traz folha, total, linha/coluna, prefixo, instalação e localização.
- `anNext(parts, ctx)`: avança os contadores, incluindo cíclico com carry, alfabético e reinício por folha no valor inicial.
- `anFormula(parts)` ⇄ `anParts(formula)`: conversão para o formato `.qet`.
- `anPlan(categoria, regra, escopo, opções)`: lista **o que muda** e **o que fica, com o motivo** (congelado, outra regra, chave de CLP, exercício, fora do escopo), sem alterar o projeto.
- `anApply(plan)`: aplica tudo num **único `commit()`**, ou seja, num único passo de desfazer.

### 3.3 Interface
- **Painel "Numeração"**, encaixável na barra lateral contextual da V9.3:
  - linhas Condutor, Elemento e Folha, cada uma com seletor de regra, valor atual, incremento, próximo valor e "restaurar padrão";
  - botões **Configurar…**, **Aplicar aos selecionados** (elementos) e **Renumerar…**;
  - abre pelo menu Exibir → Painéis;
  - visibilidade, posição e largura ficam guardadas no navegador, como os outros painéis. É preferência de interface, não do projeto.
- **Gerenciador de regras:**
  - abas Condutor, Elemento e Folha;
  - lista de regras (criar, editar, duplicar, renomear, excluir);
  - editor de partes em tabela (tipo, valor, incremento, inicial, módulo, formato), com **prévia ao vivo** de 5 números de exemplo;
  - escopo, política e status do projeto.
- **Diálogo de prévia,** comum às três categorias:
  - tabela "antes → depois" e lista "mantidos (motivo)";
  - contadores no topo ("12 potenciais renumerados, 3 mantidos");
  - itens protegidos têm uma caixa "substituir também os protegidos", com confirmação explícita;
  - **Cancelar não altera nada.**

---

## 4. Regras por categoria

### 4.1 Condutores
- O número é do **potencial** (`wireNets`), nunca de um segmento.
- Se um potencial tiver fios com números diferentes, o diálogo mostra o conflito e a regra escolhe um só número.
- Partes por folha (`unitfolio`, `%id`, `%F`) usam a folha do **primeiro fio do potencial** em ordem de folha e posição. Assim, um potencial que atravessa folhas tem um número só, como na referência.
- **Políticas:**

| Política | Comportamento |
|---|---|
| Ambos | potenciais novos recebem número da regra; a renumeração age nos existentes |
| Só novos | numera ao criar; não renumera |
| Só existentes | não numera potenciais novos (ficam sem número); permite renumerar |
| Desabilitado | nenhuma ação automática; números manuais continuam valendo |

- Potenciais com fio congelado mantêm o número. Se o número congelado conflitar com outro potencial, isso aparece na prévia e não é resolvido em silêncio.

### 4.2 Elementos (TAGs)
- **Aplicar aos selecionados:** usa a regra atual. A prévia separa os que recebem número dos que ficam intactos: congelados, que seguem outra regra, CLP/E/S ou exercício.
- **Renumerar:** por folha e posição (coluna, depois linha), dentro do escopo, respeitando o prefixo de cada tipo (`%prefix`) e a fórmula.
- **Chaves elétricas.** A TAG liga bobina a contatos e cabo OUT a cabo IN. Por isso o grupo inteiro recebe o novo nome junto, como `renumberTags` já faz.
  - Se um contato estiver fora do escopo e a bobina dentro, o grupo é renumerado inteiro ou mantido inteiro. Nunca fica separado. A prévia avisa.
- **Nunca são renumerados:** endereços de E/S do CLP, ids internos, UUIDs, CPU e módulos (rack/slot), variáveis do Ladder e TAGs de projetos de exemplo ou exercício.
- **IHM e Ladder.** Antes de implementar, a fase T5-A faz um inventário de quem referencia componentes pela TAG (IHM, mapa de E/S, Ladder, relatórios).
  - Referências por id não mudam.
  - Referências por TAG, se existirem, são atualizadas no mesmo passo de desfazer. Se não puderem ser, o item vira protegido com o motivo "usado por IHM/CLP".

### 4.3 Páginas (folhas)
- Uma regra de folha gera o rótulo de cada folha na ordem do projeto. O campo da folha aceita `%autonum`, que é substituído pelo rótulo gerado.
- O cartucho (`%{folio}`), o índice do PDF e o total de folhas são recalculados ao **adicionar, remover, duplicar ou reordenar** folhas.
- **Referências cruzadas:** hoje mostram a posição ("→ 2.3"). A proposta oferece usar o rótulo da folha ("→ E-02.3") como opção (decisão 5). Elas são sempre recalculadas, nunca guardadas.

### 4.4 Escopo
- **Locais selecionados:** a seleção atual.
- **Folhas De/Até:** intervalo pela ordem das folhas.
- **Projeto inteiro.**

---

## 5. `.qet` (área protegida: precisa de decisão)
- **Hoje:** as regras e os atributos do QET são preservados sem leitura.
- **Proposta, no mesmo padrão aprovado para os modelos de cartucho na T4-E:**
  - **Importar:** ler as regras para `doc.autonum`, só leitura, sem alterar o que é preservado. Também ler `freezeLabel` de condutores e elementos para `nf`, e `folio="%autonum"` com `auto_page_num` para `sheet.folio` e `sheet.an`.
  - **Exportar:**
    - regra não alterada: sai byte a byte igual;
    - regra alterada: é substituída no lugar, com o mesmo título e o mesmo `id`, sem duplicar;
    - regra nova: é acrescentada;
    - a `formula` é gerada das partes;
    - `freezeLabel` sai de `nf`.
  - **Validação:** os 69 projetos de referência com ida e volta idêntica, e os 12 com regras lidos e recompostos com a mesma fórmula.
- **Limitação:** partes que o VoltAcademy ainda não sabe calcular (ex.: `unitplant`, contadores de cabo `cable_autonums`) são preservadas e mostradas como "não editável aqui".

---

## 6. Segurança, desfazer e compatibilidade
- Toda aplicação em massa (aplicar, renumerar, trocar a regra de folha) é **um único passo de desfazer**. Refazer reaplica o mesmo resultado.
- **Prévia sempre antes de aplicar.** Cancelar não toca no projeto; o teste compara o JSON antes e depois.
- Bobina e contatos, cabos IN e OUT, referências cruzadas, exercícios, IHM e CLP: tudo coberto por testes de regressão (`test:eletrica`, `test:baseline`, aceitação CLP/IHM).
- Nenhuma migração em massa, nenhuma limpeza de armazenamento. Projetos sem `doc.autonum` ficam idênticos.

---

## 7. Plano em fases (cada fase com branch, testes e parada para aprovação)

| Fase | Conteúdo | Entrega testável |
|---|---|---|
| **T5-A** | Motor puro: partes, formatação, contadores (projeto, folha, cíclico, alfabético), fórmula ⇄ partes. Modelo de dados opcional e regra padrão equivalente ao comportamento atual. Inventário de referências por TAG (IHM, Ladder, relatórios). | testes do motor; exemplos idênticos byte a byte |
| **T5-B** | Painel Numeração (encaixável, menu Exibir → Painéis, preferência guardada). Gerenciador de regras (criar, editar, duplicar, renomear, excluir; editor de partes com prévia). Escopo, política, status. | testes de interface e persistência |
| **T5-C** | Condutores por potencial: numeração de novos pela regra, congelados, renumerar com prévia, escopo e política. | potenciais com vários segmentos e folhas; desfazer e refazer |
| **T5-D** | Elementos: aplicar à seleção, renumerar por folha e posição, protegidos com confirmação, grupos bobina/contatos e cabos. | tipos diferentes, seleção parcial, outra regra, congelados |
| **T5-E** | Páginas: regra de folha, `%autonum`, total, cartucho, índice do PDF, referências cruzadas; adicionar, remover e reordenar. | folhas adicionadas, removidas e reordenadas |
| **T5-F** | `.qet`: ler e gravar regras e flags (se a decisão 1 for aprovada); validação no acervo. | 69/69 ida e volta; 12 com regras |

**Testes planejados**, pedidos na especificação:
- esquemas nomeados, prefixo, sufixo, incremento e preenchimento;
- contadores por projeto, por folha, cíclico e alfabético; reinício por folha;
- potenciais com vários segmentos e entre folhas;
- tipos diferentes, seleção parcial, congelados, outra regra, número manual;
- folhas adicionadas, removidas e reordenadas;
- desfazer e refazer, salvar e reabrir;
- compatibilidade `.qet` e regressão completa.

---

## 8. Riscos

| Risco | Mitigação |
|---|---|
| Mudar números de fio que alunos já conhecem nos exemplos | sem `doc.autonum` nada muda; exemplos e exercícios ficam protegidos |
| Renumerar TAG quebrar bobina/contato, IHM ou CLP | grupo renomeado junto; inventário na T5-A; CLP e E/S nunca renumerados; testes de aceitação |
| Contadores por folha divergirem do QET | regras e exemplos reais do acervo como casos de teste (ex.: `%id%seqt_1` com valor 38) |
| Política "só existentes" deixar potenciais sem número | aviso visível no painel e na lista de condutores |
| Área protegida `.qet` | só com a decisão 1; preservação continua como garantia |

---

## 9. Decisões para o proprietário
1. **`.qet`:** autorizar a leitura das regras e flags de numeração na importação, e a substituição das regras alteradas na exportação (como na T4-E)? *Recomendado: sim, na fase T5-F.*
2. **Números e TAGs manuais:** marcar como congelados automaticamente ao digitar? *Recomendado: sim, com opção de descongelar no inspetor.*
3. **Política padrão dos projetos novos:** "Ambos", com a regra padrão que reproduz o comportamento atual? *Recomendado: sim.*
4. **Exemplos e exercícios:** manter a numeração bloqueada (como hoje no Renumerar TAGs)? *Recomendado: sim.*
5. **Referências cruzadas:** continuar com a posição da folha ("→ 2.3") ou oferecer o rótulo da folha como opção do projeto? *Recomendado: manter a posição como padrão e oferecer a opção.*
6. **Status do projeto** (Em desenvolvimento, Instalando, Construído): só informativo, ou "Construído" bloqueando renumerações? *Recomendado: informativo nesta tarefa; o bloqueio fica para depois.*
7. **Ordem das fases:** T5-A → T5-B → T5-C → T5-D → T5-E → T5-F? *Recomendado: sim.*
