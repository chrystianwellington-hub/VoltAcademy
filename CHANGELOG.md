# Changelog

## Não publicado — V5 ajuste automático da folha (somente Web; branch `feature/v5-autofit-ihm`)
- A folha passa a crescer automaticamente (colunas/linhas, mesmas células) quando o diagrama sai da moldura ou invade o carimbo; nada é transladado nem encolhido sem pedido.
- Nova ação "Ajustar folha ao diagrama…" (Folha) com margem configurável e prévia; pode reduzir e centralizar o conteúdo, num único passo de desfazer.
- Propriedades da folha: "Ampliar a folha automaticamente para caber o diagrama" (padrão ligado).
- Exemplo e aplicação "Semáforo de cruzamento" deixam de ter 21 itens fora da folha A3 (folha 521 mm).
- Semáforo: H2 e H5 aparecem uma vez só no diagrama (antes duplicados para o modo manual).
- Flip-flop: a demonstração passa a acionar KA1/KA2 como o circuito.
- Modelos de folha: novo cartucho "Compacto" (uma linha: título, folha/total, revisão).
- Auditoria de todos os exemplos, aplicações e exercícios (biblioteca, TAG, condutores, vínculos, IHM, demonstração): `docs/V5_MATRIZ_REGISTROS.md`.

## Não publicado — Aceite 07 (governança e testes, somente Web; branch `feature/parity-audit`)
- Checklist do documento 07 avaliado item a item no commit `3d631ae`. O resultado está em `docs/ACEITE_07_GOVERNANCA_E_TESTES.md` e as capturas em `docs/evidencias/aceite07/`.
- Regressão completa aprovada:
  - `npm test`: 35 arquivos, 1172/1172;
  - baseline-v8: 141/141;
  - baseline elétrica: 32/32 e 15/15;
  - biblioteca QET: 9/9;
  - Web: 6/6;
  - lint: OK;
  - `qet-validate`: 69/69.
- A Tarefa 2 (biblioteca por ícones e créditos), que tinha ficado de fora da branch, foi integrada.
- Pendente de decisão: o nome QElectroTech ainda aparece em telas de importação e exportação `.qet`. Também ficam pendentes as validações em outros navegadores e no celular.

## Não publicado — Tarefa 2 integrada à branch `feature/parity-audit` no aceite (biblioteca por ícones, somente Web)
- Barra vertical de ícones na biblioteca: Biblioteca, Favoritos, Recentes e Meus componentes, cada um com tela própria.
- Meus componentes: novo símbolo, importar `.elmt`, editar, mover para pasta, renomear pasta, exportar `.elmt` e excluir com confirmação.
- Créditos fora do painel; atribuição CC-BY 3.0 em Ajuda → Sobre · Licenças e créditos. Mesmas chaves de armazenamento.
- Integração: pastas da L1-D (nova pasta, pasta vazia, excluir, arrastar, botão direito) ficam na tela Meus componentes; "Meus símbolos" passou a "Meus componentes" em todos os textos.

## Não publicado — Tarefa 6 · Lote 3 · L3-F: exportar a folha em DXF (somente Web; branch `feature/parity-audit`)
- **Exportar imagem (Ctrl+Shift+X) › DXF** e **Projeto › Exportar folha em DXF**: DXF R12 em milímetros com 5 camadas: moldura, cartucho, símbolos, condutores e textos.
  - Entidades: linhas, polilinhas, círculos e textos.
  - Acentos em ANSI_1252.
  - Gerador próprio a partir da mesma folha do SVG exportado.
- Conferido fora do repositório com um leitor DXF independente (0 erros). O teste usa um leitor próprio.
- Limitações:
  - curvas viram polilinhas (sem ARC);
  - altura do texto aproximada;
  - sem tracejado nem cor por fio;
  - ainda faltam BMP, fundo transparente e várias folhas de uma vez.
- `tests/tarefa6-l3f-dxf.test.mjs` (`npm run test:dxf`, também em `npm test`). Matriz: A17.02 implementado e testado; backlog: B10 concluída. **Lote 3 completo (B10–B15).**

## Não publicado — Tarefa 6 · Lote 3 · L3-E: renvois de folha com ligação lógica (somente Web; branch `feature/parity-audit`)
- **Editar › Colocar renvoi de saída / de entrada**: a entrada pega a TAG de uma saída sem par, ou ganha uma TAG nova. Cada lado mostra a referência folha.coluna do outro.
- Renvois do QElectroTech ligados por vínculo (`<links_uuids>`) agora conduzem, numeram e são verificados juntos em todas as famílias, mesmo com rótulos diferentes. Renvoi de 2 bornes liga borne a borne.
  - industrial.qet: renvois sem par caem de 223 para 5;
  - affuteuse: de 34 para 0.
- `.qet`: cabos OUT/IN saem com vínculo mútuo; renvois importados mantêm o vínculo.
- O painel de verificação acusa um renvoi vinculado a outro que não está no projeto.
- Limitações: renvois sem vínculo pareiam pela TAG; um cabo nativo não se liga a um renvoi QET.
- `tests/tarefa6-l3e-renvois.test.mjs` (`npm run test:renvois`, também em `npm test`). Matriz: A09.03 implementado e testado; backlog: B15 concluída.

## Não publicado — Tarefa 6 · Lote 3 · L3-D: nomenclatura, sumário e lista de materiais editável (somente Web; branch `feature/parity-audit`)
- **Projeto › Inserir tabela de nomenclatura** e **Inserir sumário das folhas**: tabela na folha, atualizada sozinha (TAG, descrição e local; ou folha, nome e descrição).
  - Entra num espaço livre da folha atual ou numa folha nova no fim.
  - Acima de 24 linhas é dividida em partes, em folhas novas no fim.
  - Aparece no SVG, na imagem e no PDF. No `.qet` sai como textos estáticos.
- **Projeto › Lista de materiais: dados manuais…**: reserva e observação por item. A lista e o PDF ganham Reserva, Total e Observação. Sem dados manuais a lista fica como antes.
- Formato 6 sem migração: anotação `ann_tabela` e campo opcional `bomx`, saneados ao abrir.
- `tests/tarefa6-l3d-tabelas.test.mjs` (`npm run test:tabelas`, também em `npm test`). Matriz: A15.02 e A15.03 implementados e testados; backlog: B14 concluída.

## Não publicado — Tarefa 6 · Lote 3 · L3-C: textos dinâmicos no diagrama (somente Web; branch `feature/parity-audit`)
- Os **textos dinâmicos do elemento** vindos do QElectroTech agora aparecem no esquema, como no QET:
  - texto livre;
  - informação do elemento (fabricante, referência, função, TAG…);
  - texto composto com `%{…}`, resolvido pelas informações do elemento e, depois, pelas variáveis do projeto e da folha (`%{projecttitle}`, `%{folio-id}`, variáveis próprias). Variável inexistente fica vazia.
- Posição relativa ao elemento igual à do QET, cor e tamanho do texto preservados. Em elemento girado ou espelhado o texto continua horizontal e legível.
- Tela, SVG exportado, imagem e PDF mostram os mesmos textos. Exibir › "Textos dinâmicos dos elementos" (marcado por padrão) oculta os textos só na tela.
- Mudar a TAG atualiza `%{label}`. A ida e volta `.qet` preserva os textos. Projetos e exemplos sem textos dinâmicos ficam idênticos.
- Limitação: o texto fica onde o QET o colocou, sem desvio automático de condutores; grupos de textos (`texts_group`) não são desenhados.
- `tests/tarefa6-l3c-textos.test.mjs` (`npm run test:textos`, também em `npm test`). Matriz: A10.02 e A10.08 implementados e testados; backlog: B11 concluída.

## Não publicado — Tarefa 6 · Lote 3 · L3-B: painel de verificação do projeto (somente Web; branch `feature/parity-audit`)
- **Projeto › Verificar projeto…** (também no menu de contexto da folha e da árvore): um painel único com 8 categorias e a contagem de cada uma.
  - TAGs duplicadas ou sem dispositivo;
  - pontas de condutor abertas: junção com um fio ou nenhum, ligação que chega a um único borne, componente sem ligação;
  - renvois e cabos OUT/IN sem par;
  - bornes de régua sem condutor;
  - condutores e bornes sem número;
  - itens fora da área útil ou sob o carimbo;
  - cores de potencial (PE verde, neutro azul);
  - problemas elétricos e de integração: diagnóstico estático do motor, verificações de CLP/mapeamento, falta de alimentação e alertas da simulação em curso.
- Cada achado mostra a posição folha.coluna+linha. Clicar leva à folha, seleciona o item e o centraliza. "Atualizar" refaz a verificação. Projeto sem problemas mostra "Nenhum problema encontrado.".
- Só leitura: nada é alterado e o histórico de desfazer não muda.
- As verificações do QET "fios abertos", "TAGs duplicadas" e "tipos de potencial" abrem o painel filtrado na categoria correspondente.
- `tests/tarefa6-l3b-verificar.test.mjs` (`npm run test:verificar`, também em `npm test`). Matriz: A05.08 implementado e testado; backlog: B13 concluída.

## Não publicado — Tarefa 6 · Lote 3 · L3-A: condutores bicolores e estilo de traço (somente Web; branch `feature/parity-audit`)
- O diagrama agora desenha o condutor **bicolor** do QElectroTech: a segunda cor (`color2`) vai por cima da cor do fio, em traços de `dash-size` × espessura com intervalo do dobro, como no QET.
- Também desenha o **estilo do traço** (`style`: `line-style: dashed` → tracejado 4:2; `dashdotted` → traço-ponto 4:2:1:2, proporcionais à espessura).
- Vale para a tela, o SVG exportado, a imagem PNG/JPEG e o PDF (mesma folha). O brilho de tensão e a animação de corrente da simulação continuam por cima; o circuito não muda.
- Os atributos vêm do `.qet` importado ou do editor avançado do condutor (aba Atributos QElectroTech) e voltam ao `.qet` sem perda. Cor que não é `#rrggbb` ou estilo desconhecido são ignorados; `dash-size` limitado a 1–50.
- Condutores sem esses atributos ficam idênticos. `tests/tarefa6-l3a-condutores.test.mjs` (`npm run test:condutores`, também em `npm test`). Matriz: A08.02 implementado e testado; backlog: B12 concluída.

## Não publicado — Tarefa 6 · Lote 3 · L3-0: teste de enquadramento estável (somente Web; branch `feature/parity-audit`)
- Causa da falha intermitente do teste G1 (`tests/etapa1-ampliacao-folha.test.mjs`, ~1 em 3 execuções): o Modo Foco recolhe a navegação inferior 3 s depois de abrir o diagrama (transição de 400 ms) e a área de desenho cresce ~71 px; quando o enquadramento do teste caía nesse instante, a medição usava uma área maior que a do cálculo.
- Correção só no teste: antes de enquadrar, a navegação é aberta pelo botão (o que cancela o temporizador) e o teste espera a altura da área estabilizar. O app não muda.
- Testada e descartada uma correção no app (refazer o enquadramento quando a área muda de tamanho): ela movia o desenho sob o mouse quando a navegação recolhia, e quebrou o teste do menu de contexto do condutor em `tests/simulacao.test.mjs`.

## Não publicado — Tarefa 6 · Lote 2 · L2-D: atualizar os símbolos do projeto a partir da coleção (somente Web; branch `feature/parity-audit`)
- Projeto › **Atualizar símbolos a partir da coleção…** (também no menu de contexto da folha): compara a definição de cada símbolo gravada no projeto com a da coleção do app e lista só os diferentes, com prévia lado a lado (bornes marcados) e resumo (desenho, bornes movidos/removidos/novos, ordem, tipo de vínculo, informações).
- Bornes casados por identificador (uuid), depois nome único, depois mesma posição; condutores e perfis de comportamento seguem o borne casado. Um borne em uso que não existe mais bloqueia o símbolo, com o motivo.
- Só os marcados mudam; um passo de desfazer (o desfazer também volta a definição antiga). Símbolos do usuário e fora da coleção não mudam. A simulação do circuito não muda.
- `tests/tarefa6-l2d-atualizar.test.mjs` (`npm run test:atualizar`, também em `npm test`). Matriz: A06.07 implementado e testado; backlog: B06 concluída. **Lote 2 concluído.**

## Não publicado — Tarefa 6 · Lote 2 · L2-C: numeração automática de bornes (somente Web; branch `feature/parity-audit`)
- Projeto › **Numerar bornes…** (também no menu de contexto da folha): bornes de régua com TAG `régua:número` (ex. `X1:3`) são numerados pela posição, régua a régua, com prévia antes → depois. Nada muda sem aplicar; aplicar é um passo de desfazer.
- Opções como no QElectroTech: prioridade do eixo X ou Y, só números ou alfanumérica (com "numerar também as letras"), todos ou só os sem número, réguas a excluir. Ficam no campo opcional `doc.autonum.term`; com as opções padrão nada é gravado.
- Bornes congelados e TAGs sem ":" ficam como estão; números congelados não se repetem. A mesma TAG em duas folhas recebe o mesmo número. O `.qet` leva o número no texto do borne.
- Digitar uma TAG `régua:número` num borne não o congela mais (antes toda TAG digitada congelava), para que a numeração possa preenchê-lo.
- `tests/tarefa6-l2c-bornes.test.mjs` (`npm run test:bornes`, também em `npm test`). Matriz: A13.05 implementado e testado; backlog: B09 concluída.

## Não publicado — Tarefa 6 · Lote 2 · L2-B: passo da grade e encaixe (somente Web; branch `feature/parity-audit`)
- Passo da grade por folha: fina (5) Ctrl+Alt+1, média (10) Ctrl+Alt+2, grossa (20) Ctrl+Alt+3, no menu Exibir e no menu de contexto da folha. Campo opcional `gstep`; ausente = 20, então projetos antigos ficam idênticos.
- "Encaixe na grade" liga/desliga (menu Exibir, preferência local; sem atalho porque Ctrl+Shift+G é Desagrupar) e "Alinhar seleção à grade" no menu de contexto do componente.
- O passo vale para a grade exibida e para mover textos e formas; os bornes continuam sempre na grade de 20, então os condutores não mudam. A grade exibida continua fora da exportação.
- `tests/tarefa6-l2b-grade.test.mjs` (`npm run test:grade`, também em `npm test`). Matriz: A11.03 e A11.04 implementados e testados; backlog: B07 concluída.

## Não publicado — Tarefa 6 · Lote 2 · L2-A: novo projeto a partir de um projeto-modelo (somente Web; branch `feature/parity-audit`)
- "A partir de um projeto-modelo…" no diálogo de novo projeto e "Novo projeto a partir de modelo…" no menu Projeto. O modelo pode ser o projeto aberto, um exemplo ou um arquivo `.voltacademy`/`.json`.
- Copia folhas, modelos de cartucho, variáveis e regras de numeração (contadores reiniciados), modalidade, logo, empresa e autor. Componentes e condutores só se marcado.
- Não copia revisões, status de obra, `pid`, vínculo de aplicação nem dados `.qet`. O projeto novo é independente do modelo.
- `tests/tarefa6-l2a-modelo.test.mjs` (`npm run test:modelo`, também em `npm test`). Matriz: A12.05 implementado e testado; backlog: B08 concluída.

## Não publicado — Tarefa 6 · Lote 1 · L1-E: cabeçalhos fixos e limites das células (somente Web; branch `feature/parity-audit`)
- Menu **Exibir** (e menu de contexto da folha) ganhou duas opções, desligadas por padrão:
  - **Manter cabeçalhos visíveis:** quando a régua da folha sai da área de desenho, faixas na borda repetem os números das colunas e as letras das linhas, alinhados e acompanhando zoom e rolagem;
  - **Mostrar limites das células:** linhas tracejadas em cada divisão de coluna e de linha.
- Só na tela: não entram no projeto, no SVG, no PDF, na imagem nem na impressão; as referências não mudam. É uma preferência deste navegador (`va.ws.prefs`).
- Duas ações novas no registro (ids QET `cell_rulers`, `cell_lines`). Inventário `docs/paridade/` regenerado (49 ações).
- `tests/tarefa6-l1e-cabecalhos.test.mjs` (`npm run test:cabecalhos`, também em `npm test`). Matriz: A11.05 implementado e testado; backlog: B05 concluída.

## Não publicado — Tarefa 6 · Lote 1 · L1-D: pastas de Meus símbolos (somente Web; branch `feature/parity-audit`)
- Na aba **Meus símbolos** da Biblioteca:
  - criar pasta (botão "+ Nova pasta"; a pasta pode ficar vazia);
  - renomear pasta (✎ ou botão direito; um nome existente une as pastas);
  - excluir pasta (🗑 ou botão direito): os símbolos voltam para a raiz e nenhum é apagado.
- Mover símbolo entre pastas:
  - pelo botão direito: "Mover para pasta…" ou "Tirar da pasta";
  - arrastando-o sobre a pasta ou sobre "Meus símbolos".
- O id do símbolo não muda. `va.qet.user.folders` continua igual, e as pastas antigas abrem sem migração. A chave opcional nova `va.qet.user.folderList` guarda a lista de pastas.
- Cinco ações novas no registro (menu de contexto da biblioteca). Inventário `docs/paridade/` regenerado (47 ações).
- `tests/tarefa6-l1d-pastas.test.mjs` (`npm run test:pastas`, também em `npm test`). Matriz: A06.04 implementado e testado; backlog: B04 concluída.

## Não publicado — Tarefa 6 · Lote 1 · L1-C: inserir o último símbolo, seletor no cursor e repetir (somente Web; branch `feature/parity-audit`)
- **A** arma de novo a inserção do último símbolo inserido, com o fantasma no cursor (clique insere, Esc sai). Numa página nova, usa o último dos recentes.
- **Insert** abre um seletor de símbolos junto do cursor: recentes e favoritos, busca em toda a biblioteca (nativos e coleção QElectroTech), setas e Enter. O símbolo entra no ponto do cursor com TAG automática e um passo de desfazer.
- **Enter** repete o último comando: a última inserção ou a ferramenta fio/barramento.
- As três estão no registro de ações (ids QET `insert_last_element`, `show_element_picker`, `repeat_last_command`), no menu de contexto da folha e na tabela de atalhos. Ignoradas durante a simulação, com campo de texto em foco, com diálogo aberto e com Enter num botão.
- `tests/tarefa6-l1c-inserir.test.mjs` (`npm run test:inserir`, também em `npm test`). Inventário `docs/paridade/` regenerado. Matriz: A06.06 e A03.04 implementados e testados; backlog: B03 concluída.
- Correção em `package.json`: nas fases L1-A e L1-B, `test:paridade` passou por engano a encadear os testes das fases e os scripts `test:colecao`/`test:imagem` não foram criados. Agora `test:paridade` volta a rodar só a paridade, e `test:colecao`, `test:imagem` e `test:inserir` existem. A cadeia `npm test` sempre esteve correta.
- Teste da Etapa 7 (7-5): prova tecla a tecla de Insert, A e Enter, exigida para toda ação com tecla no registro.

## Não publicado — Tarefa 6 · Lote 1 · L1-B: exportar a folha em PNG e JPEG (somente Web; branch `feature/parity-audit`)
- Novo diálogo **Exportar imagem da folha** (Ctrl+Shift+X, como no QElectroTech; também no menu Projeto e em Listas e relatórios): PNG, JPEG ou SVG da folha atual, resolução 1×–4× ou personalizada (0,25×–8×), preto e branco opcional. O tamanho em pixels aparece antes de exportar; acima do limite do navegador a escala é reduzida com aviso.
- A imagem sai do mesmo SVG da exportação SVG: sem seleção, guias ou indicadores; fundo branco. Ctrl+X sem Shift continua recortando.
- `tests/tarefa6-l1b-imagem.test.mjs` (`npm run test:imagem`, também em `npm test`) lê os arquivos baixados. Matriz: A17.02 continua parcial (DXF no B10); backlog: B02 concluída.

## Não publicado — Tarefa 6 · Lote 1 · L1-A: coleção oficial atualizada para `qelectrotech-elements@f8489ab` (somente Web; branch `feature/parity-audit`)
- `dist/qet-lib` regenerado de `f8489ab` (9 028 importados, 0 falhas; versão da biblioteca `1e04d1331052`). Só `Thru left` e `Thru right` mudaram: `link_type` terminal → junction, mesma geometria, mesmos ids. Favoritos, recentes e projetos salvos continuam válidos.
- Os dois símbolos passam a "sem perfil de simulação" (antes: "borne com 3 pontos", parcial). Relatórios de comportamento, hardware e NOTICE atualizados.
- `tests/tarefa6-l1a-colecao.test.mjs` (`npm run test:colecao`, também em `npm test`). Matriz: A06.02 implementado e testado; backlog: B01 concluída.

## Não publicado — Tarefa 6 · T6-C: backlog de paridade e proposta do Lote 1 (somente documentação e teste; branch `feature/parity-audit`)
- `docs/paridade/backlog.json`: 29 entradas cobrindo as 69 lacunas da matriz, classificadas por dependência, risco, valor e esforço. Lotes 1–2 = prioridades do proprietário; 3–5 = P2; P3 sem lote.
- `docs/paridade/BACKLOG.md` gerado pela matriz; o teste de paridade ganhou P11/P12 (13/13). Proposta do Lote 1 em `docs/TAREFA6_FASE_C_BACKLOG.md`. Sem mudança de comportamento.

## Não publicado — Tarefa 6 · T6-B: matriz canônica de paridade (somente documentação e teste; branch `feature/parity-audit`)
- `docs/paridade/matriz.json`: 117 itens nas 18 áreas; 42 implementados e testados, 48 parciais, 21 ausentes, 6 não aplicáveis. As 237 ações QET de `b4ee2fb` e as 39 do registro estão mapeadas.
- `scripts/paridade-matriz.mjs` gera `docs/paridade/PARIDADE_QET.md` e `QET_ACTION_REGISTRY.md` (`npm run paridade:gerar`).
- `tests/tarefa6-paridade.test.mjs` (`npm run test:paridade`, também em `npm test`) confere a matriz contra o código, os testes e os inventários.
- `V9_FEATURE_PARITY.md`: resumo novo no topo; a matriz V9.8/V9.9 ficou como histórico. Sem mudança de comportamento.

## Não publicado — Tarefa 6 · T6-A: inventário de paridade QElectroTech × VoltAcademy (somente leitura; branch `feature/parity-audit`)
- `scripts/qet-inventory.mjs` gera `docs/paridade/` (inventário QET `b4ee2fb`, elementos `f8489ab` × `661f5e9`, VoltAcademy). Editor de diagramas do QET: 158 ações (não 131); coleção: 9 028 `.elmt`, só 2 alterados. Sem mudança de comportamento (só exposição de leitura em `window.__va`).

## Não publicado — Tarefa 5 · fechamento (somente Web; branch `feature/autonum-qet`)
- Aviso "n pontos sem número" no painel Numeração (linha Condutor) e em Listas, quando a política deixa pontos sem número (Só existentes/Desabilitado); some depois de Renumerar.
- `.qet`: cada `<diagram>` passa a levar `conductorAutonum`, `freezeNewConductor` e `freezeNewElement` (é onde o QElectroTech lê a regra de condutor em uso por folha). Folhas importadas cujas regras não mudaram mantêm os valores originais.
- Correção (regressão da T5-F achada pela suíte completa): `freezeLabel` no editor avançado de elemento/condutor agora congela/descongela a TAG ou o número (antes era sobrescrito na exportação).

## Não publicado — Tarefa 5 · T5-F: regras de numeração no `.qet` (somente Web; branch `feature/autonum-qet`)
- Importa do `.qet` as regras de condutor, elemento e folha (regra em uso, congelar novos), `folio="%autonum"` + `auto_page_num` e `freezeLabel`; exporta de volta: bloco idêntico se as regras não mudaram, regravado se mudaram; campos só do VoltAcademy na propriedade `voltacademy_autonum`. Projetos sem regras exportam como antes.
- Número de fio importado do `.qet` e campo do fio: limite de 12 → 40 caracteres (rótulos de regra completos).

## Não publicado — Tarefa 5 · T5-E: folhas (somente Web; branch `feature/autonum-folios`)
- `%autonum` no número da folha = rótulo da regra de folha, recalculado ao adicionar, remover, duplicar ou reordenar (cartucho, índice do PDF, total, referências cruzadas); folhas novas recebem a regra conforme a política; sem regra, nada muda.
- Numerar folhas (painel e menu Projeto) com regra, folhas De/Até ou projeto, prévia antes → depois, números digitados e outra regra mantidos salvo confirmação; Aplicar = um passo de desfazer. Opção do projeto: referências cruzadas pelo número da folha ("E-03.4").

## Não publicado — Tarefa 5 · T5-D: elementos (TAGs) (somente Web; branch `feature/autonum-tags`)
- Elementos novos numerados pela regra escolhida e pela política; contatos e cabo IN continuam herdando a TAG; sem regra, comportamento idêntico.
- TAG digitada congela o elemento (`c.nf`); caixa "TAG congelada" no inspetor para o grupo. Numerar elementos (painel, menu Projeto e o antigo Renumerar TAGs) com regra, escopo (selecionados, folhas De/Até, projeto), prévia antes → depois por grupo (bobina + contatos, cabo OUT + IN juntos), mantidos com motivo e confirmação para substituir. CLP, módulos, E/S e IHM nunca renumerados. Aplicar = um passo de desfazer.

## Não publicado — Tarefa 5 · T5-C: condutores por potencial (somente Web; branch `feature/autonum-wires`)
- Pontos novos numerados pela regra escolhida e pela política (Ambos / Só novos / Só existentes / Desabilitado / Congelar novos); sem regra, comportamento idêntico (maior + 1).
- Número digitado no fio congela o ponto inteiro (`w.nf`); Renumerar condutores com regra, escopo (selecionados, folhas De/Até, projeto), prévia antes → depois, mantidos com motivo e confirmação para substituir congelados. Aplicar = um passo de desfazer.

## Não publicado — Tarefa 5 · T5-B: painel Numeração e gerenciador de regras (somente Web; branch `feature/autonum-panel`)
- Painel encaixável (esquerda/direita/flutuante, lembrado) em Exibir → Painel de numeração: regra, atual, incremento, próximo, Restaurar e Configurar para Condutor/Elemento/Folha.
- Gerenciador (Projeto → Regras de numeração…): criar, duplicar, renomear, excluir; editor de partes com prévia e fórmula; política, congelar novos, status. Salvar = um passo de desfazer; Cancelar não altera nada. Ainda não renumera.

## Não publicado — Tarefa 5 · T5-A: motor de numeração automática (somente Web; branch `feature/autonum-engine`)
- Motor puro de regras de numeração (texto fixo, contadores do projeto/por folha/por instalação, 2/3 dígitos, máscara de zeros, cíclico com transporte, letras, folha, instalação, localização, linha/coluna, prefixo) e conversão fórmula ⇄ partes no formato do QElectroTech.
- Modelo opcional `doc.autonum`, `sheet.an`, `w.nf`/`c.nf`/`c.an` com sanitização; sem regras o arquivo e o comportamento ficam idênticos. Ainda sem interface.

## Não publicado — Tarefa 3 · T3-3/T3-4: papel de saída do PDF e mosaico (somente Web; branch `feature/pdf-paper-tiling`)
- Diálogo Exportar PDF com papel (automático, A5–A0, personalizado), orientação automática/retrato/paisagem, margens e escala ajustar / 1:1 / mosaico, prévia da página e aviso de legibilidade (< 1,8 mm) com sugestões clicáveis.
- Mosaico em várias páginas com 10 mm de sobreposição, marcas de corte e rótulo "página k/n · colunas · linhas"; limite de 48 páginas por folha.
- Imprimir usa o mesmo plano de páginas (`@page`); a escolha fica em `doc.pdfFmt` (campos opcionais) e nunca altera as folhas.

## Não publicado — Tarefa 4 · T4-E: `.titleblock` e modelos no `.qet` (somente Web; branch `feature/titleblock-qet`)
- Editor de cartucho abre e exporta arquivos `.titleblock` do QElectroTech (grade, campos, mesclas, logotipos, traduções), com sanitização de XML/SVG.
- `.qet`: modelos embutidos são importados e desenhados nativamente; na exportação, modelos inalterados ficam byte a byte, editados são substituídos e novos são acrescentados.
- Campos opcionais `tpl.qet`/`tpl.qh`/`cell.name`; limite de linhas do modelo 40.

## Não publicado — Tarefa 4 · T4-D: editor de cartucho (somente Web; branch `feature/titleblock-editor`)
- Editor completo de modelos de cartucho: novo/abrir/salvar/salvar como/duplicar, biblioteca do navegador, desfazer/refazer, recortar/copiar/colar, inserir/remover linhas e colunas, mesclar/dividir, formatação, dimensões, zoom/enquadrar/escala real.
- Logotipos próprios do modelo (opcional `tpl.logos`/`cell.logo`), verificação de texto cortado e variáveis sem valor; salvar é um passo de desfazer do projeto.

## Não publicado — Tarefa 4 · T4-C: cliente, metadados por folha e prévia do cartucho (somente Web; branch `feature/titleblock-vars`)
- `%{client}` e `%{drawing}` das Propriedades do projeto; instalação/localização por folha (também no `.qet`).
- Prévia ao vivo do cartucho e tabela de variáveis em Propriedades da folha e do projeto; aviso de variável sem valor.

## Não publicado — Tarefa 4 · T4-B: modelos de cartucho e galeria (somente Web; branch `feature/titleblock-models`)
- Cartucho desenhado a partir de modelos em grade (renderizador nativo único) com variáveis `%{…}` resolvidas na hora.
- Galeria de 7 modelos de folha no "Novo projeto" (miniaturas reais), sem escolher papel; troca de modelo numa folha existente com bloqueio e desfazer.
- Campos opcionais `doc.tbt`/`sheet.tb`; projetos sem eles idênticos.

## Não publicado — Tarefa 4 · T4-A: propriedades de folha e grade (somente Web; branch `feature/sheet-grid-props`)
- Réguas horizontal e vertical independentes, moldura opcional, margens da área de trabalho.
- Cartucho com posição (canto, faixa inferior, faixa lateral) e dimensão; bloqueio quando cobriria itens.
- Campos opcionais; folhas sem eles idênticas byte a byte; `.qet` exporta `displaycols/displayrows`.

## Não publicado — Tarefa 3 · T3-1: área de trabalho independente do papel (somente Web; branch `feature/workspace-paper`)
- Campo opcional `sheet.area` (célula em mm): a folha é medida em células e não depende mais do papel. +Coluna/+Linha nunca encolhem a célula.
- Diálogo "Área de trabalho…" com prévia de referências que mudam, bloqueio de itens fora da área, preenchimento a partir de um papel e desfazer.
- Projetos sem área idênticos (SVG byte a byte); a migração não move nada; os campos de compatibilidade permitem que versões anteriores abram o arquivo.

## Não publicado — Etapa 1: motor de folhas expansíveis (somente Web; branch `feature/sheet-expansion-engine`)
- Adicionar coluna/linha amplia a folha fisicamente (direita/baixo). As células mantêm o tamanho do formato-base e o desenho não muda de coordenada.
- Remover faixa: só as acrescentadas e vazias. Quando bloqueia, informa o motivo; nada é apagado nem movido.
- Fonte única de geometria (`sheetModel`) para moldura, régua, carimbo, referências, PDF/SVG e .qet. Limites unificados: 2–60 colunas, 2–52 linhas, até 5000 mm por lado; formato personalizado de 100–2000 mm.
- Importação .qet inalterada (área protegida). Exportação .qet numericamente igual (69/69 projetos com ida e volta idêntica).
- Formato `version: 6` inalterado (campos opcionais `xc`/`xr`); projetos antigos idênticos.

## Não publicado — V9.7 (validação da versão Web, somente Web)
- Segurança: sanitização de projetos, `.qet` e `.elmt` (7 vias de injeção corrigidas); XML com DOCTYPE/ENTITY ou acima
  de 64 MB recusado; build Web com Content-Security-Policy e cabeçalhos de segurança.
- Confiabilidade: reparo automático ao abrir com relatório, recusa clara de arquivos inválidos, cópia de recuperação do
  salvamento automático e restauração ao Continuar; aviso de TAG duplicada.
- Desempenho: VOLT CORE leve em WebGL por software; redesenho adaptativo em diagramas grandes; `scripts/perf-web.mjs`.
- Testes `npm run test:web`; crédito CC-BY da coleção QET no painel Ajuda; documentos V9_RELEASE_NOTES, V9_TEST_REPORT,
  V9_KNOWN_LIMITATIONS e V9_WEB_DEPLOYMENT.

## Não publicado — V9.6 (sistema visual inteligente, somente Web)
- Modos de exibição Técnico (normativo, monocromático na exportação), Didático (cores semânticas, 2D, bornes, prévia) e
  Simulação (estados dinâmicos com crachás de texto), no painel Visualização e no menu Exibir.
- Perfis visuais por categoria: emergência vermelha/amarela, partida verde, rearme azul, proteção e contatores neutros,
  motor azul, CLP por fabricante; símbolos QET herdam o perfil automaticamente; override por componente no inspector.
- Menos animação de fundo durante a engenharia, 4 Hz com movimento reduzido e nenhum redesenho contínuo no modo Técnico.

## Não publicado — V9.5 (integração unificada de engenharia, somente Web)
- Símbolos QElectroTech podem receber comportamento validado (botões, emergência, contatores, relés, temporizadores,
  disjuntores, motores, sensores, transformadores, fontes, sinalização) e passam a simular com o motor elétrico V8.
- Identificadores estáveis do projeto, dispositivos, bornes, sinais, TAGs, CLPs e endereços de E/S, derivados do projeto.
- Vários CLPs no mesmo projeto com validação de TAG, endereços, escrita conflitante e tensão de alimentação.
- Registro único de TAGs com permissões de leitura/escrita e painel "TAGs compartilhadas" na HMI.
- Verificação de integração (menu Projeto) e projeto de aceitação "Partida de motor integrada (CLP + HMI)".
- Aviso: a emergência simulada é didática, não certificada; o VoltAcademy não comanda hardware real.

## Não publicado — V9.4 (editor elétrico profissional, somente Web)
- Projeto: folha A5 e tamanho personalizado, reordenar folhas, propriedades do projeto (instalação, local, cliente,
  desenho), tabela de revisões, numeração de folio configurável e duplicar projeto.
- Edição: espelhar, alinhar, distribuir, agrupar, recortar, renumerar TAGs e anotações (texto, retângulo, elipse, linha).
- Editor de símbolos com biblioteca "Meus símbolos"; importar e exportar elementos `.elmt`.
- Importar e exportar projetos QElectroTech `.qet` (validado com 68 projetos reais), com relatório do que não foi importado.
- Listas e relatórios: componentes, bornes, réguas, condutores e referências cruzadas, com CSV; SVG da folha; impressão.

## Não publicado — V9.3 (área de trabalho profissional, somente Web)
- Áreas de trabalho no topo: Elétrica, CLP, HMI, 3D, Simulação e VOLT CORE (Alt+1…6), sem perder o projeto ao trocar.
- Menu global compacto (Alt+M), comandos contextuais em ícones e cabeçalho mais baixo.
- Barra lateral única com árvore do projeto (folhas, componentes, programas CLP) e biblioteca; pode ser fixada ao lado
  da folha, redimensionada e ocultada (Ctrl+B). Inspetor redimensionável (Ctrl+J). Preferências salvas no navegador.
- Menu de contexto na folha (Propriedades, Girar, Duplicar, Copiar, Excluir, Colar, Enquadrar, Nova folha).
- Barra de status com área ativa e zoom; navegação inferior pode ser ocultada no desktop.
- Correções: ferramentas não quebram mais de linha abaixo de 1100 px; Monitoramento não alarga a página em 1024 px.

## Não publicado — V9.2 (biblioteca unificada, somente Web)
- Biblioteca: coleção oficial QElectroTech importada automaticamente (9 028 de 9 028 símbolos, 0 falhas), desenhada em SVG
  nativo com geometria, proporções, bornes e orientações originais; categorias originais e grupos Elétrica/Automação.
- Busca sem acento em toda a biblioteca (VoltAcademy + QElectroTech), carregamento sob demanda com cache, favoritos,
  recentes, detecção de duplicatas e atribuição CC-BY 3.0.
- CLP: biblioteca V8 organizada por fabricante e família, com símbolos oficiais vinculados; nenhum perfil novo.
- Símbolos importados são somente gráficos (não simulam). O projeto grava as definições usadas e abre sem a biblioteca.

## 0.8.0 — Programação CLP, simulação e documentação (V8)
Nova área de programação do CLP, com organizador de projeto, vários programas, monitor de simulação, modo aluno e
documento do programa.

### Novidades
- Área de trabalho em módulos: barra com Editar/Simular e situação do programa e da CPU; barra rápida; organizador
  (controlador, programas, variáveis globais e locais, tipos, tags, mapa de E/S, documentação, HMI, diagrama, BOM);
  painel com Propriedades, Variáveis, Instruções, Diagnóstico e Ajuda; monitor de entradas, temporizadores,
  contadores, saídas e falhas.
- Vários programas por CLP: Novo LD (executado em ordem), ST e FBD preparados (salvos e documentados, ainda não
  executados). Variáveis locais e temporárias por programa.
- Biblioteca nas 11 categorias (contatos, bobinas, temporizadores, contadores, comparadores, matemática,
  movimentação, controle de fluxo, conversão, tipos de dados, funções auxiliares), busca por sinônimos e sugestões.
- Inserção com continuidade (condições antes das saídas), edição rápida com Enter/duplo clique, ações no próprio
  degrau, saídas alinhadas à direita, foco no degrau e atalhos de teclado (Ctrl+N/Alt+N, Ctrl+F, Ctrl+D, C, B, T, R…).
- Mapa de E/S automático a partir dos fios: borne, endereço, nome, dispositivo e degraus; "Ver no diagrama";
  rastreio entrada → lógica → saída; acionar botões reais pelo monitor.
- Modo aluno: explicação em português de cada degrau, níveis iniciante/intermediário/avançado, próximo passo,
  comparação com a solução do exercício e solução somente leitura.
- PDF do programa: capa, controlador, programas, descrição funcional, mapas de entradas e saídas, variáveis, Ladder
  comentado, relação com o diagrama e observações do autor.

### Correções
- PDF do projeto com CLP: atributo de fonte duplicado impedia a renderização das páginas da listagem Ladder.

### Limitações
- ST/FBD ainda não são executados; blocos do usuário planejados.
- Comparação com a solução é por amostragem de comportamento.
- Testes em aparelho Android físico pendentes de validação no celular do proprietário.

## 0.7.1 — Web + Android
Primeira entrega distribuída como Web e como APK Android (mesmo commit e versão).

### Novidades
- Aplicativo Android (Capacitor) com os assets Web empacotados no APK: funciona offline, sem carregar site remoto.
- Salvar/exportar projeto e PDF no Android grava no aparelho e abre o compartilhamento do sistema (Drive, Arquivos, e-mail); os formatos são os mesmos da Web.
- Botão Voltar do Android fecha modal, ajuda, HMI expandida, editor da HMI e Ladder antes de navegar; na tela inicial sai do app.
- 3D: pinça para zoom e dois dedos para mover a câmera; perda do contexto WebGL troca a HMI para 2D sem parar a simulação; renderização suspensa em segundo plano.
- Versão e identificador do build no painel de ajuda (?).
- Inclui a V7.1: CLP configurável, Ladder tipado, editor da HMI, 12 aplicações CLP, botão + de folha e seções de CLP no PDF.

### Limitações
- Fontes do Google são opcionais: sem rede o app usa as fontes do sistema.
- Projetos ficam no armazenamento local de cada aparelho; não há sincronização automática (use Salvar/Abrir projeto).
- Testes em aparelho físico/emulador Android não executados no ambiente de build (sem emulador): instalação, toque e atualização N+1 sobre N precisam ser validados no celular.
