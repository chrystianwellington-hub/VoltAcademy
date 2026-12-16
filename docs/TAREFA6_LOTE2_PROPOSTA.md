# Tarefa 6 · proposta do Lote 2 (somente Web; aguarda aprovação)

Branch `feature/parity-audit`. O Lote 1 está completo (B01–B05, fases L1-A a L1-E; matriz 47/43/21/6).

O Lote 2 cobre as quatro prioridades restantes do proprietário, que são de **risco médio**: mexem em geometria, numeração ou na definição dos símbolos.
- Esta proposta **não implementa nada**.
- Cada fase só começa com aprovação explícita.
- `android/` não é tocado.
- O motor elétrico, o CLP, o Ladder e a HMI não mudam.
- O projeto continua `kind:'comandos-eletricos'`, `version: 6`.

## 1. Ordem proposta
A ordem vai do menor para o maior risco: uma fase por entrada, um teste novo por fase e a suíte completa ao fim de cada uma.

| Fase | Entrada | Itens da matriz | Risco | Por que nesta posição |
|---|---|---|---|---|
| L2-A | B08 novo projeto a partir de um projeto-modelo | A12.05 | baixo | Só cria um projeto novo; não altera projetos existentes |
| L2-B | B07 passo da grade e encaixe opcional | A11.03, A11.04 | médio | Toca a geometria, mas os bornes ficam na grade de 20 |
| L2-C | B09 numeração automática de bornes | A13.05 | médio | Reaproveita o motor de numeração da Tarefa 5 (prévia, política, congelamento) |
| L2-D | B06 atualizar os símbolos do projeto a partir da coleção | A06.07 | médio | Muda a definição de símbolos já ligados; por isso fica por último, com bloqueio por borne |

## 2. Fases

### L2-A — novo projeto a partir de um projeto-modelo (B08, A12.05)
Hoje o projeto novo só escolhe o modelo de cartucho; não copia folhas nem regras de um projeto-modelo.

**Entrega**
- Em "Novo projeto": opção **"A partir de um projeto-modelo…"**, com um exemplo do app ou um arquivo `.json` do VoltAcademy.
- O que é copiado:
  - folhas (nome, formato, área, grade, réguas, cartucho);
  - modelos de cartucho (`tbt`);
  - variáveis do projeto;
  - regras de numeração (`autonum`);
  - modalidade.
- Componentes e condutores: **opcional**, uma caixa desmarcada por padrão.

**Aceite**
- O projeto novo é independente: tem `pid` novo, revisões e histórico vazios, e salvar não altera o modelo.
- Regras e cartuchos ficam iguais aos do modelo.
- Os contadores de numeração reiniciam.
- Com componentes, as TAGs e os números continuam válidos e a simulação do exemplo não muda.

**Teste:** `tests/tarefa6-l2a-modelo.test.mjs`.

### L2-B — passo da grade e encaixe opcional (B07, A11.03 + A11.04)
Hoje a grade liga/desliga por folha e o passo é fixo (`GRID = 20`). O encaixe fica sempre ligado e não existe "alinhar à grade".

**Entrega**
- **Passos fino, médio e grosso da grade exibida** (Ctrl+Alt+1/2/3, como no QElectroTech; hoje essas teclas estão livres). Gravados como campo opcional da folha; sem o campo, fica 20, como hoje.
- **Encaixe liga/desliga**, no menu Exibir. Vale para mover anotações, textos e TAGs com o passo escolhido.
- **Alinhar seleção à grade**: ação do registro, também no menu de contexto.
- **Os bornes dos símbolos continuam sempre na grade de 20.** Componentes não saem dela, então nenhuma ligação se rompe.

**Decisão sua:** no QElectroTech, **Ctrl+Shift+G** liga/desliga o encaixe. No VoltAcademy essa combinação já é **Desagrupar**. Proposta: manter Desagrupar e deixar o encaixe só no menu, sem atalho. A alternativa é você escolher outra tecla.

**Aceite**
- Projetos antigos abrem e exportam idênticos.
- Bornes sempre alinhados; condutores continuam ligados.
- O SVG, o PDF e o `.qet` só mudam se o passo for alterado; a grade exibida não entra na exportação.

**Teste:** `tests/tarefa6-l2b-grade.test.mjs`.

### L2-C — numeração automática de bornes (B09, A13.05)
Hoje não existe; o motor da Tarefa 5 numera condutores, elementos e folhas.

**Entrega**
- Novo tipo de regra **Borne** no motor da Tarefa 5 (`AN_KINDS`), com fórmula, contadores, política (Ambos / Só novos / Só existentes / Desabilitado) e congelamento iguais aos demais tipos.
- Comando **"Numerar bornes…"** por régua (TAG X1, X2…), com **prévia antes → depois**.
- Os bornes de régua já são reconhecidos (`isTermBlock`: `link_type="terminal"` e bornes nativos).
- Exportação `.qet`: o número sai no texto do borne.

**Aceite**
- Mesma prévia, política e congelamento da Tarefa 5.
- Nada muda sem aplicar; aplicar é um passo de desfazer.
- Os bornes congelados ficam intactos.
- A regra é campo opcional em `doc.autonum`; projetos sem a regra ficam iguais.

**Teste:** `tests/tarefa6-l2c-bornes.test.mjs`.

### L2-D — atualizar os símbolos do projeto a partir da coleção (B06, A06.07)
Hoje a definição gravada no projeto (`symbols`) é usada como está. O id dos símbolos da coleção vem do caminho do `.elmt`, por isso continua o mesmo quando o desenho muda; foi o caso de `Thru left/right` na L1-A.

**Entrega**
- Comando **"Atualizar símbolos a partir da coleção…"**.
- Para cada símbolo do projeto que existe na coleção, compara a definição embutida com a atual: desenho, bornes (nome e posição), tipo de vínculo e informações.
- Lista só os que diferem, com a prévia lado a lado e um resumo ("2 bornes movidos", "tipo de vínculo mudou").
- Atualiza só os símbolos marcados.

**Aceite**
- Bornes com o mesmo nome continuam ligados (os condutores seguem a nova posição).
- Um símbolo cujo borne usado **some** fica bloqueado, com o motivo.
- Um passo de desfazer.
- A simulação dos símbolos ligados não muda.
- Símbolos do usuário e símbolos ausentes da coleção não são tocados.

**Teste:** `tests/tarefa6-l2d-atualizar.test.mjs`. Usa uma definição embutida antiga (um símbolo alterado de propósito no projeto de teste). Nenhum `.elmt` é versionado.

## 3. Ao fim de cada fase
1. A matriz é atualizada: os itens viram IMPLEMENTADO E TESTADO, com a evidência; o backlog marca a entrada como concluída.
2. Inventário e documentos gerados são regenerados, se o registro de ações mudar.
3. Rodam `npm test`, `test:qet`, `test:baseline` e o lint.
4. Commit e push na branch.
5. Relatório e pedido de aprovação da fase seguinte.

O merge em `main` e a publicação continuam dependendo da sua autorização.
