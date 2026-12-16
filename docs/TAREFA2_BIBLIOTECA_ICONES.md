# Tarefa 2 — Navegação por ícones na Biblioteca VoltAcademy

Branch: `feature/library-icon-nav`, criada a partir de `main` (`ec990b7`). É independente da Tarefa 1 (`feature/sheet-expansion-engine`): não contém a ampliação de folhas.

## 1. Mapeamento do que já existia (nada foi recriado)

| Peça | Onde | Chave/armazenamento | Uso nesta tarefa |
|---|---|---|---|
| `QetLib` | índice, shards e definições dos símbolos | IndexedDB `va-qetlib` (cache) | sem alteração |
| `QetPrefs` | favoritos e recentes | `localStorage` `va.qet.fav`, `va.qet.recent` (até 24, mais recente primeiro) | mesmas chaves e formato |
| `QetPrefs.touch` | chamado só ao **inserir** no diagrama (clique na folha, arrastar, editor de símbolos) | `va.qet.recent` | regra mantida: abrir/visualizar não entra em Recentes |
| `LIB_TREE` | árvore Elétrica / Automação / Pneumática / Hidráulica / Eletrônica / Documentação | `va.lib.open` (nós abertos) | removido só o nó "Meus componentes" (virou tela) |
| `UserLib` | Meus componentes | `va.qet.user` (definições), `va.qet.user.folders` (id → pasta) | mesmas chaves; novo método `renameFolder` só regrava o mapa de pastas |
| Importar/exportar `.elmt`, editor de símbolos | `importELMTFiles`, `exportELMT`, `symbolEditor` | — | reaproveitados pelos botões da tela |
| Filtros | Todos/Simuláveis/Somente gráficos (`va.lib.simf`), fabricante e modelo | — | só na tela Biblioteca |

## 2. O que mudou

**Antes:** Favoritos e Recentes eram nós recolhíveis no topo da árvore e Meus componentes era um nó no fim dela. O rodapé do painel mostrava "Créditos: símbolos de desenho baseados na coleção QElectroTech…".

**Depois:**
- Barra vertical estreita (50 px) dentro da lateral da biblioteca, com quatro ícones: **Biblioteca**, **Favoritos**, **Recentes**, **Meus componentes**. São abas acessíveis (`role="tab"`, setas/Home/End) e mostram um contador quando a lista não está vazia.
- Cada ícone troca a tela inteira do painel:
  - **Biblioteca:** busca, filtros (simulação, fabricante, modelo) e a árvore hierárquica. A busca usa a mesma lógica de antes (`qetSearch`).
  - **Favoritos:** só os componentes com estrela. Desmarcar aqui ou na Biblioteca atualiza as duas telas na hora. Persiste em `va.qet.fav`.
  - **Recentes:** histórico de inserções, do mais recente para o mais antigo.
  - **Meus componentes:** botões "Novo símbolo…" e "Importar .elmt…"; símbolos agrupados pelas pastas pessoais. Cada símbolo tem Editar, Pasta… (mover), Exportar .elmt e Excluir (com confirmação). Cada pasta tem "Renomear pasta…". Inserir funciona por clique ou arraste, como antes.
- A tela escolhida fica lembrada no navegador (`va.lib.tab`, preferência de interface, fora do projeto). Abrir uma categoria por atalho leva para a tela Biblioteca.
- A largura do painel cresce 50 px no modo Biblioteca para o conteúdo não estreitar (também com a barra fixada).
- Créditos removidos do painel da biblioteca e do painel de ajuda das ferramentas (que agora só aponta para Licenças e créditos). A atribuição CC-BY 3.0 completa fica em **Ajuda → Sobre · Licenças e créditos** (versão, autoria, licença, link da licença, modificações, restrição de uso como dado de treino, onde estão NOTICE.md e LICENSE-ELEMENTS.txt). `qet-lib/NOTICE.md` e `qet-lib/LICENSE-ELEMENTS.txt` continuam distribuídos sem alteração.
- Identidade na biblioteca e no editor de símbolos: "Meus símbolos" → "Meus componentes"; descrição do arquivo exportado "Elemento QElectroTech" → "Símbolo .elmt"; a linha de origem no inspetor do símbolo diz "licença CC-BY 3.0 (atribuição em Ajuda → Sobre · Licenças e créditos)".

## 3. Compatibilidade

- Formato de projeto inalterado (`kind: 'comandos-eletricos'`, `version: 6`); nenhum campo novo no projeto.
- Nenhuma chave de armazenamento foi apagada ou migrada; favoritos, recentes, símbolos pessoais e pastas antigos aparecem nas novas telas.
- IDs, definições, bornes, geometria e hotspot dos símbolos pessoais não são tocados por mover/renomear pastas (verificado no teste T2-8).
- Motor elétrico, CLP, Ladder, HMI, simulação, importação/exportação `.qet` e Android: sem alteração.

## 4. Testes

Executados em 2026-12-15 (node v22.23.5, Playwright 1.63.0, Chromium headless):

| Comando | Saída | Resultado |
|---|---|---|
| `npm test` | 0 | 709/709; Etapa 6 17/17; Etapa 7 17/17; Etapa 8 13/13; Tarefa 2 16/16 |
| `node tests/baseline-v8.test.mjs` | 0 | 141/141 |
| `node tests/baseline-eletrica.test.mjs` | 0 | 32/32 e 15/15 |
| `node tests/qet-library.test.mjs` | 0 | 9/9 |
| `npm run test:web` | 0 | 6/6 |
| `npm run lint` / `npm run qet:e6` | 0 | OK |
| `qet-validate` (referência `b4ee2fb`) | 0 | 69/69 importados, ida e volta e preservação 69/69 |
| `npm run build:web` | 0 | Web OK, offline |

O teste da Tarefa 2 foi rodado 8 vezes seguidas sem falha. Ele serve `dist/` por HTTP local porque, no Chromium, páginas `file://` às vezes perdem gravações de `localStorage` ao recarregar (reproduzido numa página vazia; não é defeito do VoltAcademy, e no uso real a gravação acontece bem antes de qualquer recarga).

Não executados: Firefox e Safari, leitor de tela real, uso no celular. Android fora do escopo (V9 é só Web).


Novo: `tests/tarefa2-biblioteca-icones.test.mjs` (16 verificações, `npm run test:biblioteca`), incluído em `npm test`. Cobre os testes de aceite do documento da tarefa: alternância dos ícones, conteúdo exclusivo de cada tela, favoritos/recentes antigos, marcar/desmarcar, inserção → Recentes, importar `.elmt` pelo arquivo, criar/editar símbolo, mover/renomear pasta, inserir símbolo pessoal, salvar/reabrir projeto, busca e filtros, exportar/excluir com confirmação, créditos ausentes no painel, atribuição na tela legal, teclado e persistência da tela.

Ajustados em `tests/simulacao.test.mjs` (comportamento mudou de propósito): a árvore não tem mais os nós Favoritos/Recentes/Meus componentes; os créditos são lidos da tela "Licenças e créditos" e não do painel.

## 5. Fora do escopo (inventário para decisão do proprietário)

Ainda há o nome QElectroTech fora da biblioteca, em telas ligadas à interoperabilidade de arquivos `.qet`, onde ele identifica o formato: diálogo "Importar projeto QElectroTech" e seu relatório, avisos de carregamento de projeto com símbolos importados, editor avançado ("Atributos QElectroTech", "Ligações QElectroTech (links_uuids)"), painel "Propriedades QElectroTech preservadas", ajuda do editor de símbolos ("Grade de 5 unidades QElectroTech") e o inspetor de comportamento V9.5. Essas áreas são de importação/exportação (protegidas) e não foram alteradas. Se quiser, uma tarefa futura troca esses rótulos por "formato .qet".

## 6. Rollback

`main` não foi alterada. Para descartar, basta não integrar a branch. Depois de integrada, `git revert` do(s) commit(s) da tarefa restaura a árvore antiga; as chaves de armazenamento são as mesmas, então nada se perde (a chave `va.lib.tab` fica sem uso).

## 7. Integração em `feature/parity-audit` (aceite do documento 07, 2026-12-16)
Esta branch não tinha sido integrada às Tarefas 3–6. Sem ela, o aceite do documento 07 falha em dois itens: "Biblioteca, Favoritos, Recentes e Meus componentes são acessos separados por ícones" e "Não há mensagem de crédito poluindo o painel da Biblioteca". Por isso ela foi mesclada em `feature/parity-audit`; a `main` não foi alterada.

Conciliação com a L1-D (pastas de Meus componentes, Tarefa 6):
- As pastas ficam na tela **Meus componentes**, com todos os recursos da L1-D:
  - "+ Nova pasta";
  - pasta vazia visível;
  - ✎ renomear e 🗑 excluir;
  - arrastar símbolo para uma pasta (ou para fora delas, voltando à raiz);
  - botão direito › Mover para pasta.
- Cada símbolo continua com os botões da Tarefa 2: Editar, Pasta…, Exportar .elmt e Excluir. "Pasta…" agora usa o diálogo da L1-D (lista de pastas ou nova pasta), e o renomear da pasta usa o ✎.
- "Meus símbolos" passou a "Meus componentes" em todos os textos.
- O menu Ajuda mantém "Sobre · Licenças e créditos" e os comandos de numeração da Tarefa 5.

Testes ajustados:
- `tests/tarefa2-biblioteca-icones.test.mjs` T2-8: usa os diálogos da L1-D. Resultado: 16/16.
- `tests/tarefa6-l1d-pastas.test.mjs`: abre a tela Meus componentes, e a raiz passou a ser a área da tela fora das pastas. Resultado: 9/9.
- Matriz A06.01: a evidência cita o nome atual do teste da biblioteca em `tests/simulacao.test.mjs`.

Rollback: `git revert -m 1 <commit da integração>` restaura a árvore anterior. As chaves de armazenamento são as mesmas, e a `va.lib.tab` fica sem uso.
