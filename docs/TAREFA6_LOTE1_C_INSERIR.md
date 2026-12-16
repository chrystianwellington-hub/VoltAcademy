# Tarefa 6 · Lote 1 · fase L1-C — inserir o último símbolo, seletor no cursor e repetir o último comando (somente Web)

Branch `feature/parity-audit`. Entrada do backlog: **B03** (itens da matriz **A06.06** e **A03.04**). O motor elétrico, o CLP, o Ladder, a HMI e o 3D não foram alterados. O formato do projeto não mudou. `android/` não foi tocado.

## 1. O que o usuário ganha
| Tecla | Ação | Como no QElectroTech |
|---|---|---|
| **A** | Arma de novo a inserção do último símbolo inserido. O fantasma aparece no cursor; cada clique insere e Esc sai. | `insert_last_element` |
| **Insert** | Abre um seletor de símbolos junto do cursor. Sem busca, lista recentes e favoritos; com busca, nativos e coleção QElectroTech. Setas e Enter (ou clique) inserem no ponto do cursor. | `show_element_picker` |
| **Enter** | Repete o último comando: a última inserção ou a ferramenta fio/barramento. | `repeat_last_command` |

As três também ficam:
- no **menu de contexto da folha** (botão direito numa área vazia). "Inserir símbolo aqui…" usa o ponto do clique;
- na **tabela de atalhos** (menu global → Ajuda → Atalhos do teclado);
- no **registro de ações** (`ACTIONS` / `ACTION_KEYS`), como as demais.

**Inserção:** mesmo caminho do clique na biblioteca, com TAG automática, vínculo de comportamento, alinhamento à grade, auto-conexão quando ligada e um passo de desfazer por símbolo.

**Último símbolo:** vale para a sessão. Numa página nova, A usa o último dos recentes já gravados no navegador. Se o índice da coleção ainda não carregou, ele é carregado antes.

**Quando as teclas não agem:** durante a simulação, com um campo de texto em foco, com um diálogo aberto e com Enter num botão focado (que continua sendo clique). Ctrl+A segue "selecionar tudo"; Enter usado pelo barramento ou pelo alinhamento não repete nada.

## 2. Código
- Bloco "L1-C" antes de `ACTIONS`:
  - `PK` guarda o último símbolo, o último comando e o estado do seletor;
  - `pkLast`, `insertLast`, `repeatLast`, `pickerOpen`, `pickerChoose` e `pickerClose`.
- Ganchos `pkNoteInsert` nos três pontos de inserção que já existiam: clique contínuo, arrastar da biblioteca e editor de símbolos.
- Ganchos `pkNoteMode` nas ferramentas fio e barramento.
- `#pkPop`, com o mesmo estilo do menu de contexto, sem handlers inline.

## 3. Inventário regenerado
`node scripts/qet-inventory.mjs` foi rodado de novo, porque o registro passou de 39 para 42 ações. `docs/paridade/inventario-voltacademy.json` e `INVENTARIO.md` agora citam o build atual.

Isso também corrigiu `inventario-elementos.json`, que ainda dizia que a biblioteca vinha de `661f5e9`: agora diz `f8489ab`, como desde a L1-A. Os inventários QET não mudaram.

## 4. Testes
`tests/tarefa6-l1c-inserir.test.mjs` (`npm run test:inserir`, 9/9), com teclado e mouse reais do navegador:

| Teste | Confere |
|---|---|
| C1 | Sem nada inserido e sem recentes, A não arma nada e a ação fica desabilitada |
| C2 | Insert abre o seletor no cursor com a busca em foco; "bobina de contator" + Enter insere no ponto do cursor com TAG K…; um Ctrl+Z desfaz |
| C3 | A arma "inserir bobina" com o fantasma; dois cliques = duas bobinas com TAGs novas, um passo de desfazer cada; Esc sai |
| C4 | Enter repete a inserção; depois da ferramenta fio, Enter volta à ferramenta fio |
| C5 | O seletor acha e insere um símbolo da coleção (Thru left); Esc e clique fora fecham sem inserir |
| C6 | Nada acontece durante a simulação, com campo de texto em foco, com diálogo aberto ou com Enter num botão; Ctrl+A continua selecionando tudo |
| C7 | Registro, `ACTION_KEYS`, menu de contexto da folha (com o ponto do clique) e tabela de atalhos |
| C8 | Página nova: A usa o último recente; armar e sair não altera o projeto |

Página sem erros. O teste de paridade continua 13/13: P7 confere as 42 ações contra o inventário e a matriz.

O teste da Etapa 7 (7-5) exige que toda ação com tecla no registro seja provada tecla a tecla. Ele ganhou essa prova para Insert, A e Enter e continua 17/17.

## 5. Fora desta fase
"Repetir" cobre só inserção e as ferramentas fio/barramento. Alinhar e anotações não entram; isso fica como limitação de A03.04.
