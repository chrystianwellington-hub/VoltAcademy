# Tarefa 6 · Lote 1 · fase L1-D — pastas de "Meus símbolos" (somente Web)

Branch `feature/parity-audit`. Entrada do backlog: **B04** (item da matriz **A06.04**). O motor elétrico, o CLP, o Ladder, a HMI e o 3D não foram alterados. O formato do projeto não mudou. `android/` não foi tocado.

## 1. O que o usuário ganha
Na Biblioteca, aba **Meus símbolos**:

| Ação | Como |
|---|---|
| Criar pasta | Botão **+ Nova pasta**, ou botão direito num símbolo/pasta › "Nova pasta…". A pasta aparece mesmo vazia. |
| Renomear pasta | **✎** ao lado do nome da pasta, ou botão direito na pasta › "Renomear pasta…". Se o nome novo já existir, as duas pastas são unidas. |
| Excluir pasta | **🗑** ao lado do nome, ou botão direito › "Excluir pasta…". O diálogo diz quantos símbolos voltam para a raiz; **nenhum símbolo é apagado**. |
| Mover símbolo por menu | Botão direito no símbolo › "Mover para pasta…" (lista de pastas, raiz ou nova pasta) ou "Tirar da pasta (voltar à raiz)". |
| Mover símbolo arrastando | Arrastar o símbolo sobre uma pasta (a pasta fica destacada) ou sobre "Meus símbolos" (raiz). Soltar na folha continua inserindo, como antes. |

Os botões ✎ e 🗑 não abrem nem fecham a pasta. Os nomes perdem `< > "` e caracteres de controle e ficam com até 40 caracteres, como na Etapa 8.

## 2. Dados e compatibilidade
- `va.qet.user` (definições) não mudou: **o id do símbolo nunca muda** ao mover, renomear ou excluir pastas.
- `va.qet.user.folders` (mapa id → pasta, Etapa 8) continua sendo lido e gravado do mesmo jeito.
- Chave nova e opcional `va.qet.user.folderList`: lista de pastas, para que uma pasta possa existir vazia.
- Lista de pastas exibida = lista ∪ valores do mapa. As pastas antigas, que existem só no mapa, continuam abrindo **sem migração**. Ao mover um símbolo para fora de uma pasta antiga, ela entra na lista e não some.
- Nada é limpo do armazenamento. Componentes já inseridos no projeto não dependem da pasta.

## 3. Código
- `UserLib`:
  - `cleanName` e `saveMap`;
  - `folderList`/`saveList` e `folders()` (união da lista com o mapa);
  - `has` e `countIn`;
  - `createFolder`, `renameFolder`, `deleteFolder` e `moveSymbol`.
- `libUserRows` mostra as pastas vazias e os botões ✎/🗑. As pastas e a raiz de Meus levam `data-ufdrop`, que marca onde dá para soltar.
- Bloco "L1-D" antes de `libRows`:
  - `ufMove`, `ufDropTarget` e `ufDragOver`;
  - os diálogos `ufNewDialog`, `ufRenameDialog`, `ufDeleteDialog` e `ufMoveDialog`;
  - o menu de contexto de `#folders` na aba Biblioteca.
- O arrastar da biblioteca (`paletteDrag`) passa a reconhecer a soltura sobre uma pasta antes de testar a folha.
- Cinco ações novas no registro (`ACTIONS`), sem teclas e sem id QET no inventário:
  - `usym.move`, `usym.root` e `usym.newfolder`, no contexto `usym`;
  - `ufolder.rename` e `ufolder.del`, no contexto `ufolder`.

  Por isso o inventário `docs/paridade/` foi regenerado (47 ações).
- Sem handlers inline; diálogos pelo `openModal` existente.

## 4. Testes
`tests/tarefa6-l1d-pastas.test.mjs` (`npm run test:pastas`, 9/9, também em `npm test`), com mouse e teclado reais do navegador:

| Teste | Confere |
|---|---|
| D1 | Pasta antiga (só `va.qet.user.folders`) aparece e abre com seu símbolo; ids preservados |
| D2 | "+ Nova pasta" cria pasta vazia visível; Enter confirma; nome repetido recusado com mensagem; `< > "` removidos |
| D3 | Botão direito no símbolo › "Mover para pasta…" move; o id não muda |
| D4 | Arrastar sobre a pasta move (com destaque); arrastar para "Meus símbolos" volta à raiz; nada entra na folha |
| D5 | ✎ renomeia sem abrir/fechar a pasta; símbolos acompanham; renomear para nome existente une as pastas |
| D6 | Excluir pasta avisa a contagem e devolve os 3 símbolos à raiz; nenhum apagado |
| D7 | Depois de recarregar: pastas (inclusive vazia) e a pasta de cada símbolo iguais |
| D8 | Componente inserido não muda ao excluir a pasta; ações no registro sem teclas; símbolo oficial não abre o menu de Meus |
| D9 | Sem erros de página |

O teste de paridade continua 13/13 (P7 confere as 47 ações contra o inventário e a matriz).

## 5. Fora desta fase
- Um nível de pastas; sem subpastas.
- Nome de pasta em um só idioma.
- Pastas guardadas no navegador, não em diretório de arquivos como no QElectroTech.

Essas diferenças estão registradas como limitações de A06.04.
