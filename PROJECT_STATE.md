# PROJECT_STATE — VoltAcademy V9

Atualizado em: 2026-12-11 · Fase atual: **V9.3 concluída** (área de trabalho profissional Web). Próxima: V9.4 (aguarda autorização do proprietário).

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

## V9.2 — biblioteca unificada (concluída)
- Importador `scripts/qet-import.mjs --src <clone>`; saída versionada em `dist/qet-lib/` (index.js, 104 shards, licença,
  NOTICE, `import-report.json`). Fonte `qelectrotech-elements` @ `661f5e9`: **9 028 fonte = 9 028 importados, 0 falhas**.
- Verificação independente `scripts/qet-verify.mjs --src <clone>`: 0 divergências (393 002 primitivas, 45 185 bornes).
- Testes: `tests/qet-library.test.mjs` (9/9: render de todos os símbolos, bornes, orientação, geometria, cache, licença),
  bloco V9.2 na suíte principal (14 testes; suíte 514/514), linha de base V8 141/141.
- Runtime (`comandos-eletricos.html`, seção "V9.2 Biblioteca unificada"): `QetLib` (lazy por `<script>`, cache memória +
  IndexedDB por versão), tipo `qet~<id>` pelo Proxy de `TYPES`, renderizador SVG próprio, gaveta "Biblioteca".
- Build Web (`scripts/build-web.mjs`) copia `dist/qet-lib` para `www/`; ZIP Web do release inclui `qet-lib/`.

## V9.3 — área de trabalho profissional (concluída, somente Web)
- Topo: menu global compacto (☰, Alt+M: Projeto, Editar, Exibir, Área de trabalho, Simulação, Ajuda), barra de áreas
  **Elétrica | CLP | HMI | 3D | Simulação | VOLT CORE** (Alt+1…6) e comandos contextuais à direita (ícones compactos,
  `TOPBAR` por tela; Ladder sem o Painel do diagrama). Cabeçalho mais baixo (≈ 42 px) = mais área de folha.
- Áreas mapeadas sobre as telas V8 (sem duplicar telas): Elétrica → Diagrama; CLP → Ladder do CLP do projeto (sem CLP:
  abre a pasta CLP); HMI → Operação; 3D → Vista 3D do diagrama; Simulação → Monitoramento; VOLT CORE → Início.
  Trocar de área só muda a tela: projeto, folha, seleção e sessão preservados (teste compara o arquivo salvo).
- Esquerda: barra lateral única = trilho + gaveta. Nova entrada **Projeto** (árvore: folhas → componentes por TAG,
  programas CLP, aplicação/HMI, filtro) ao lado das pastas V8 e da Biblioteca V9.2 (busca, favoritos, categorias
  recolhíveis, fabricante/família CLP). Gaveta fixável ao lado da folha (📌) e redimensionável (220–520 px).
- Direita: inspetor (Painel do projeto/Propriedades) redimensionável (280–600 px). Ctrl+B oculta a barra lateral,
  Ctrl+J o inspetor. Menu de contexto na folha (componente, fio, área vazia); o botão direito com ferramenta ativa
  continua cancelando a ferramenta (V8).
- Rodapé: barra de status com estado da simulação, diagnósticos, leituras, **área ativa** e **zoom** (clique enquadra).
  A navegação inferior V8 (Modo Foco) permanece; pode ser ocultada no desktop (Exibir › Navegação inferior).
- Preferências em `localStorage['va.ws.prefs']` (larguras, fixada, oculta, navegação), com try/catch; nada no projeto.
- Correções de layout encontradas na validação (defeitos V8): abaixo de 1100 px o Painel fechado ocupava uma célula da
  grade e jogava as ferramentas para baixo; conteúdo largo do Monitoramento alargava a página em 1024 px.
- Comportamento elétrico, formatos de arquivo, exemplos, exercícios, VOLT CORE e simulação: inalterados.
- Testes: bloco V9.3 com 26 testes (navegação, persistência, barra lateral, painéis, atalhos, menus, contexto, status,
  temas, layouts 1024–2560 px em 5 telas); 2 testes V8 de "ferramentas centralizadas" reescritos para o novo cabeçalho.
  Suíte 540/540; linha de base V8 141/141; biblioteca 9/9; lint e build Web OK.

## Decisões
1. Integração nativa *clean-room*: nenhum código GPL do QET no VoltAcademy; interoperar via formatos `.qet`/`.elmt`.
2. Símbolos: tipo dinâmico `qet~<uuid>` pelo mesmo Proxy que já gera `clp~`; símbolos usados vão para
   `doc.symbols` (opcional), como a `collection` embutida do `.qet`.
3. Formato de projeto permanece `version: 6` com campos opcionais; nada muda para projetos V8.
4. Símbolos importados são passivos até terem mapeamento explícito para um tipo com comportamento V8.
5. (V9.2) ID estável = `q` + 10 hex do SHA-1 do caminho oficial na coleção (o mesmo caminho que o QET usa em `common://`);
   uuid original guardado na definição. Tipo no projeto: `qet~<id>`; bornes `t0..tn` na ordem do arquivo.
6. (V9.2) Escala fixa 2 (grade QET 10 → grade VoltAcademy 20); coordenadas originais guardadas sem alteração.
7. (V9.2) Projeto grava em `symbols` só as definições usadas, que prevalecem sobre a biblioteca (formato 6 inalterado
   para projetos sem símbolos QET: `symbols` ausente). Definição ausente → marcador "?" mantendo bornes e fios.
8. (V9.2) Grupos Elétrica/Automação = classificação pelo caminho oficial (regras no importador); o restante fica em
   "Demais categorias QElectroTech" e a árvore original fica sempre disponível. Contagens em `import-report.json`.
9. (V9.2) CLP: nenhum perfil novo. Símbolos QET com família reconhecida (Micro800 5, S7-1200 73, M221 5) só apontam
   para a família V8 (`PLC_FAMILIES`); o perfil simulável continua sendo o CLP configurável V8. Sem especificação inventada.
10. (V9.2) Favoritos/recentes por navegador (`localStorage` `va.qet.fav` / `va.qet.recent`), valendo para peças V8 e QET.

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
| C9 | Regra Web+APK do `CLAUDE.md` × pedido "somente Web" da V9 | V9.1/V9.2 entregues só Web (instrução explícita do pedido); APK não gerado → entrega parcial pela regra do `CLAUDE.md`. **Pendente:** decisão do proprietário |

## Riscos
- (V9.2) Tamanho: biblioteca completa = 34 MB em 104 shards (índice 2,8 MB), carregada sob demanda; o arquivo único continua
  funcionando sozinho (projetos com símbolos QET abrem pelas definições gravadas), mas a gaveta precisa da pasta `qet-lib/`.
- (V9.2) Classificação por caminho é heurística: 5 005 símbolos ficam em "Demais categorias" (vistas frontais, montagem,
  energia/hidráulica predial, EN 60617 etc.).
- Volume da coleção (9 024 símbolos) × tamanho do arquivo único e desempenho no celular.
- Variações do formato `.elmt`/`.qet` entre versões (0.90 a 0.100 observadas); textos dinâmicos e fontes.
- Expectativa de "paridade total": recursos como `.qetdb`, scripting e importadores EPLAN ficam fora do roadmap.
- O espelho do QET é a branch de desenvolvimento (não versão estável): recursos podem mudar.

## Pendências
- [ ] Autorização da V9.4.
- [ ] Validação visual da V9.3 pelo proprietário no navegador (desktop); decidir se a navegação inferior deve ficar
      oculta por padrão no desktop (hoje: modo V8 com recolhimento automático; opção em Exibir).
- [ ] Validação visual pelo proprietário de símbolos com textos (fontes são aproximadas).
- [ ] Decidir C9 (APK nas entregas V9).
- [ ] Instalador mencionado no pedido não foi anexado (opcional; a fonte oficial já cobre a auditoria).
- [ ] Sincronizar a pasta local do proprietário (Remote Control indisponível; `git pull` manual).
- [ ] Herdadas da V8: GitHub Release v0.8.0 (autorização) e validação do APK 0.8.0 no celular.
