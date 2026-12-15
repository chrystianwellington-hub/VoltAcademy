# Etapa 8 — Editor avançado e estabilização (fecha o ciclo de 8 etapas)

Ponto de reversão: `13bf5f7` (Etapa 7). Somente Web. O formato continua `version: 6`; nenhum campo novo foi criado no projeto. As pastas da coleção do usuário ficam na chave local `va.qet.user.folders`. O CLP não foi alterado. Não houve simulação pneumática, hidráulica ou eletrônica.

## 1. Subentregas

### 8-A Editor avançado em tela dedicada
Abre para elemento, condutor ou folha por estes caminhos:
- menu de contexto: "Editor avançado…", "… do condutor…" e "… da folha…";
- botões no painel lateral.

Funcionamento:
- Trabalha num rascunho. **Aplicar** grava tudo num único passo de Desfazer.
- **Cancelar** e **✕** descartam o rascunho e voltam ao mesmo diagrama, com seleção, zoom, rolagem, folha e histórico preservados.
- A navegação a partir do editor ("Ir para") fica bloqueada enquanto houver alterações pendentes.

Abas do **elemento**:
1. **Informações:** todas as informações do elemento, incluindo informações novas com nome validado. `label` continua sendo a TAG.
2. **Textos dinâmicos:**
   - origens texto livre, informação do elemento e composto (`%{chave}`);
   - campos de conteúdo, X, Y, giro e tamanho;
   - incluir e remover textos;
   - pré-visualização do símbolo com os textos resolvidos.
3. **Bornes e ligações:** um ponto de conexão por borne, com os fios ligados e o atalho "ir para o fio".
4. **Referências cruzadas:**
   - itens com a mesma TAG (mestre ou contato);
   - ligações QET `links_uuids` resolvidas pelo uuid preservado;
   - ligação para fora do projeto indicada como tal.
5. **Atributos QElectroTech:** editar, incluir e remover atributos preservados. Atributos calculados pelo editor são recusados; o uuid é somente leitura. Os blocos XML preservados aparecem numa lista só de leitura.

**Condutor:** atributos QET (bicolor, segunda cor, traço etc.), além de função, protocolo de tensão e fórmula.

**Folha:** atributos QET (modelo de cartucho, posição do cartucho etc.).

### 8-B Editor de símbolos: geometria e pontos de conexão
- Girar 90°, espelhar e escalar o símbolo inteiro. Linhas, retângulos, elipses, arcos (ângulos Qt), polígonos, textos e bornes são transformados juntos, com a orientação dos bornes. Ao escalar, os bornes voltam à grade de 5.
- Tabela "Pontos de conexão": nome, X, Y e orientação editáveis; remover borne.
- "Verificação do símbolo":
  - **erros, que impedem salvar:** símbolo vazio, sem nome, bornes na mesma posição, orientação inválida;
  - **avisos:** borne fora da grade, sem nome ou repetido, símbolo sem bornes, tamanho grande;
  - **informação:** símbolo sem texto de rótulo.

### 8-C Coleção do usuário com pastas
- Campo "Pasta em Meus componentes" no editor de símbolos.
- Na biblioteca, "Meus componentes" agrupa os símbolos por pasta; os símbolos sem pasta ficam por último.
- A pasta é guardada à parte, então o id do símbolo não muda, e persiste após recarregar.

### 8-D Validação de ponta a ponta
O fluxo importar → editar no editor avançado → salvar → **recarregar a página** → reabrir → exportar → reimportar é testado. Informações, textos dinâmicos, atributos, links, dados do condutor e cartucho voltam sem perda. Projetos legados (exemplos) não mudam ao abrir e cancelar o editor.

## 2. Matriz QElectroTech atualizada (fim do ciclo)

Legenda:
- **IMPLEMENTADO:** com teste automático.
- **PARCIAL:** parte entregue e testada; o restante está listado.
- **NÃO IMPLEMENTADO:** fora do ciclo.

Os testes citados estão em `tests/`:
- `simulacao.test.mjs` (npm test);
- `etapa6-simulacao-qet.test.mjs` (E6);
- `etapa7-editor-qet.test.mjs` (E7);
- `etapa8-editor-avancado.test.mjs` (E8);
- `qet-library.test.mjs`;
- `scripts/qet-validate.mjs` (69 projetos reais).

| Função QET | Estado | Evidência | O que falta |
|---|---|---|---|
| Coleção oficial (árvore, busca, favoritos, recentes) | IMPLEMENTADO | qet-library 9/9; "V9.8 biblioteca única"; Etapa 3 | — |
| Coleção do usuário | IMPLEMENTADO (pastas próprias) | E8-9 | Renomear/arrastar pastas (hoje a pasta é escolhida no editor) |
| Inserção e edição de elemento (mover, girar, espelhar, copiar, colar, excluir, agrupar, alinhar) | IMPLEMENTADO | "V9.4 …"; E7-2, E7-5 | — |
| Filtro de seleção | IMPLEMENTADO | E7-3 | — |
| Terminais (geometria, edição no símbolo) | IMPLEMENTADO | `qet-verify` (0 divergências); E8-8, E8-9 | — |
| Terminais (comportamento elétrico) | PARCIAL | E6 (101 símbolos em 8 famílias) | Famílias fora da curadoria da Etapa 6 ficam só desenho |
| Textos dinâmicos | PARCIAL | E8-3, E8-7; E7-1 (preservação) | Edição, exportação e pré-visualização feitas. No diagrama do VoltAcademy só a TAG é desenhada; grupos de textos (`texts_groups`) apenas preservados |
| Informações do elemento | IMPLEMENTADO | E7-2, E8-2 | — |
| Condutores: traçado, número, cor, seção | IMPLEMENTADO | "Fio: …", "Números de fio…" | — |
| Condutores: função, protocolo, fórmula, bicolor, estilo | PARCIAL | E7-2, E8-6, E8-7 | Editados e exportados; o bicolor e o estilo QET não são desenhados no VoltAcademy; a fórmula não é avaliada (sem autonumeração por fórmula) |
| Cabos e réguas de bornes QET 0.200 | PARCIAL | E7-1 / qet-validate (preservação) | Apenas preservados; sem editor |
| Folhas (multi-folha, propriedades, formatos, reordenar, duplicar) | IMPLEMENTADO | "Folhas: …", "V9.4 folhas/formatos", E7-2 | — |
| Cartuchos | PARCIAL | Etapa 4; E7-1, E8-7 (modelo preservado e trocável) | Carimbo VoltAcademy desenhado; modelos `.titleblock` não são interpretados nem editados |
| Referências cruzadas (bobina ↔ contatos) | IMPLEMENTADO | "V9.4 listas: … referências cruzadas"; E8-5 | — |
| Ligações QET entre elementos (`links_uuids`) | IMPLEMENTADO (consulta e navegação) | E8-5, E8-7 | Criar novas ligações QET pela interface (usa-se a TAG) |
| Renvois de folio | PARCIAL | "Folhas: botão na folha 2…" (nativos); E6 (conexão) | Renvois QET conduzem só nas famílias revisadas |
| Coleções embutidas no projeto | IMPLEMENTADO | "V9.2 projeto: símbolos usados gravados…" | — |
| Atalhos de teclado | IMPLEMENTADO (mapa do registro) | E7-5 | Personalização de atalhos |
| Menus contextuais | IMPLEMENTADO | "V9.3 menu de contexto…"; E7-5; E8-1 | — |
| Importação/exportação `.qet` | IMPLEMENTADO | qet-validate 69/69 (ida e volta + preservação + XML válido); E7-1, E8-7 | Condutores sem borne correspondente não são importados (declarados no relatório) |
| Imagens, tabelas, Polygon/Path | PARCIAL | E7-1, qet-validate | Preservados e reexportados; não desenhados nem editáveis |
| Importação/exportação `.elmt` | IMPLEMENTADO | "V9.4 ELMT: …" | — |
| Editor de símbolos (primitivas, bornes, textos, girar/espelhar/escalar, verificação) | IMPLEMENTADO | "V9.4 editor de símbolos: …"; E8-8, E8-9 | Assistente de criação por modelo |
| Listas (materiais, bornes, condutores, xref) + CSV | IMPLEMENTADO | "V9.4 listas", "V9.4 CSV" | Listas de cabos e pontes |
| Exportar SVG / imprimir / PDF | IMPLEMENTADO | "PDF: …", "V9.4 SVG da folha", Etapa 4 | PNG e DXF |
| Camadas, mira, DXF, `.qetdb`, EPLAN/EDZ/AASX, macros/scripts | NÃO IMPLEMENTADO | — | Formatos proprietários, banco SQLite e linguagem de scripts sem equivalente Web |

Resumo: 18 IMPLEMENTADO, 7 PARCIAL, 1 NÃO IMPLEMENTADO (grupo de formatos). As linhas mistas foram separadas em itens próprios. Na Etapa 1 eram 8 implementados, 7 parciais, 3 mistos (implementado/parcial) e 1 ausente.

## 3. Limitações de compatibilidade (registradas)
- **Textos dinâmicos:** no diagrama do VoltAcademy só a TAG é desenhada. Os demais textos aparecem na pré-visualização do editor avançado e no QElectroTech após exportar.
- **Fórmulas de numeração de condutores:** são guardadas e exportadas, mas não avaliadas. O VoltAcademy numera por potencial; o texto QET original de cada condutor volta no .qet enquanto o número não for alterado.
- **Cartuchos `.titleblock`:** o modelo é guardado, trocável por nome e exportado; o desenho usa o carimbo VoltAcademy.
- **Cabos, réguas de bornes 0.200, imagens, tabelas, Polygon/Path:** preservados sem edição. Limite de 3 MB por projeto; o excedente é listado no relatório.
- **Condutores sem borne correspondente:** não são importados, e o relatório os declara.
- **Mesclar .qet num projeto aberto:** não preserva os dados de nível de projeto do arquivo mesclado.
- **Símbolos de CPU/E/S QET:** só desenho (CLP congelado). Símbolos pneumáticos, hidráulicos e eletrônicos: só desenho.
- **Salvamento automático:** sujeito à cota do localStorage. Projetos muito grandes com imagens devem ser salvos em arquivo.

## 4. Plano de evolução futura (sugestão, fora deste ciclo)
1. Desenhar no diagrama os textos dinâmicos e o bicolor/estilo dos condutores, com os obstáculos da Etapa 4.
2. Interpretar modelos de cartucho `.titleblock` (layout em grade e variáveis) para desenho e PDF.
3. Autonumeração por fórmula (`%F`, `%M`, `%LM`…) como opção ao número por potencial.
4. Editor de cabos e réguas de bornes 0.200, com listas de cabos e pontes.
5. Desenhar imagens e tabelas preservadas.
6. Ampliar a curadoria elétrica (Etapa 6) para mais famílias QET, com equivalência testada.
7. Renomear e arrastar pastas em "Meus componentes"; assistente de símbolo por modelo.
8. Simulação pneumática, hidráulica e eletrônica, além de qualquer mudança no CLP, em ciclos próprios e autorizados.

## 5. Testes
- `tests/etapa8-editor-avancado.test.mjs`: 13 verificações (`npm run test:e8`; também incluído em `npm test`).
- Regressão completa do ciclo: `npm test` (suíte principal + E6 + E7 + E8), `baseline-eletrica`, `baseline-v8`, `qet-library`, `web-deploy`, lint, tabela E6 e `qet-validate` com 69 projetos. Resultados reais (2026-12-15):
  - `npm test`: 709/709; Etapa 6 17/17; Etapa 7 17/17; Etapa 8 13/13.
  - `baseline-eletrica`: 32/32 cenários e 15/15 exemplos idênticos.
  - `baseline-v8`: 141/141.
  - `qet-library`: 9/9.
  - `web-deploy`: 6/6, sem violações de CSP e sem erros de JS.
  - lint: OK.
  - Tabela E6: OK.
  - `qet-validate`:
    - 69/69 importados, ida e volta e preservação;
    - XML válido 69/69;
    - nenhum elemento não suportado;
    - 13 112 fragmentos preservados;
    - 0 erros de página.

## 6. Reversão
`git revert` do commit da Etapa 8, ou checkout de `13bf5f7`. O formato do projeto não mudou na Etapa 8. Ao reverter, os projetos continuam abrindo e os dados editados no editor avançado seguem preservados pela Etapa 7. A chave local `va.qet.user.folders` passa a ser ignorada e os símbolos continuam em "Meus componentes", sem pastas.
