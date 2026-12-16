# Backlog de paridade QElectroTech × VoltAcademy

> Arquivo **gerado** por `node scripts/paridade-matriz.mjs` a partir de `docs/paridade/backlog.json` e da matriz. Não editar à mão.

Data: **2026-12-16** · matriz no commit `6fa6c23`. Cada entrada aberta cobre itens PARCIAL/AUSENTE da matriz (todos estão em alguma entrada); a entrada concluída fica registrada com a fase e o teste que a fecharam.

- **Ordem:** Lotes 1–2: lacunas P1 (prioridades do proprietário) por risco crescente; lotes 3–5: P2 por dependência, risco e valor; sem lote: P3, reavaliados depois.
- **Valor:** alto/médio/baixo para documentação elétrica e para o proprietário
- **Risco:** baixo = sem mudança de formato nem do motor; médio = toca geometria, numeração ou atalhos; alto = estruturas novas no projeto ou na simulação
- **Esforço:** P ≤ 1 fase; M = 1–2 fases; G = proposta própria

Nenhum lote é implementado sem aprovação do proprietário.

## Visão geral

| Entrada | Lote | Prior. | Valor | Risco | Esforço | Depende de | Itens da matriz |
|---|---|---|---|---|---|---|---|
| B01 · Atualizar a coleção oficial para qelectrotech-elements@f8489ab ✔ concluída (L1-A) | 1 | — | médio | baixo | P | — | A06.02 |
| B02 · Exportar a folha em PNG e JPEG ✔ concluída (L1-B) | 1 | — | alto | baixo | P | — | A17.02 (parcial) |
| B03 · Inserir de novo o último símbolo e seletor de símbolos no cursor ✔ concluída (L1-C) | 1 | — | alto | baixo | P | — | A06.06, A03.04 |
| B04 · Pastas do usuário: criar, renomear, excluir e mover símbolos ✔ concluída (L1-D) | 1 | — | alto | baixo | M | — | A06.04 |
| B05 · Cabeçalhos de colunas e linhas fixos ao rolar e limites das células ✔ concluída (L1-E) | 1 | — | médio | baixo | M | — | A11.05 |
| B06 · Atualizar os símbolos do projeto a partir da coleção ✔ concluída (L2-D) | 2 | — | alto | médio | M | B01 | A06.07 |
| B07 · Passo da grade e encaixe opcional ✔ concluída (L2-B) | 2 | — | médio | médio | M | — | A11.03, A11.04 |
| B08 · Novo projeto a partir de um projeto-modelo ✔ concluída (L2-A) | 2 | — | médio | baixo | M | — | A12.05 |
| B09 · Numeração automática de bornes ✔ concluída (L2-C) | 2 | — | alto | médio | M | — | A13.05 |
| B10 · Exportar a folha em DXF ✔ concluída (L3-F) | 3 | — | médio | médio | G | B02 | A17.02 |
| B11 · Textos dinâmicos e variáveis desenhados no diagrama ✔ concluída (L3-C) | 3 | — | alto | médio | M | — | A10.02, A10.08 |
| B12 · Condutores: desenhar bicolor e estilo de traço do QET ✔ concluída (L3-A) | 3 | — | médio | baixo | P | — | A08.02 |
| B13 · Painel de verificação do projeto ✔ concluída (L3-B) | 3 | — | alto | médio | M | — | A05.08 |
| B14 · Nomenclatura, sumário e lista de materiais editável ✔ concluída (L3-D) | 3 | — | médio | médio | M | — | A15.03, A15.02 |
| B15 · Renvois de folio do QET com ligação lógica ✔ concluída (L3-E) | 3 | — | médio | médio | M | — | A09.03 |
| B16 · Registro único completo: todos os comandos e atalhos pelo registro | 4 | P2 | médio | médio | M | — | A02.01, A03.01, A11.06 |
| B17 · Buscar/substituir e busca de comandos | 4 | P2 | médio | baixo | M | B16 | A18.08, A03.03 |
| B18 · Editor de símbolos: desfazer/refazer completo | 4 | P2 | médio | médio | M | — | A07.04 |
| B19 · Cabos, pontes e réguas de bornes | 5 | P2 | alto | alto | G | B09 | A08.05, A08.06, A15.04 |
| B20 · Substituir símbolos e selecionar símbolos iguais | 5 | P2 | médio | alto | M | B06 | A06.08 |
| B21 · Editor de símbolos: ferramentas complementares | — | P3 | baixo | baixo | M | — | A07.02, A07.03, A07.05, A07.07, A07.08 |
| B22 · Edição no diagrama: colar especial, seleção, girar e modos | — | P3 | baixo | baixo | M | — | A18.03, A18.04, A18.05, A18.09 |
| B23 · Folhas e projeto: complementos | — | P3 | baixo | baixo | M | — | A05.02, A05.05, A05.09, A05.10, A05.11, A05.12 |
| B24 · Textos: grupos, formato, orientação e destino | — | P3 | baixo | baixo | M | — | A10.03, A10.04, A10.06, A10.07 |
| B25 · Desenho livre: formas, imagens, cotas, camadas, guias e mira | — | P3 | baixo | médio | G | — | A14.02, A14.03, A14.04, A11.07, A11.08, A11.09, A09.06 |
| B26 · Interface: menus, personalização, painéis, preferências e ajuda | — | P3 | baixo | médio | G | — | A01.01, A03.02, A04.02, A04.03, A18.12, A18.13, A18.14 |
| B27 · Referências e símbolos de ligação | — | P3 | baixo | médio | M | — | A09.02, A09.04, A09.05 |
| B28 · Tipos de dispositivo e de peça | — | P3 | baixo | médio | M | — | A06.09 |
| B29 · Outros complementos | — | P3 | baixo | baixo | M | — | A08.03, A07.10, A15.05, A16.03 |

## Lote 1 — Prioridades do proprietário, risco baixo

### B01 · Atualizar a coleção oficial para qelectrotech-elements@f8489ab — ✔ concluída

- **Concluída:** fase L1-A em 2026-12-16; teste `tests/tarefa6-l1a-colecao.test.mjs` no `npm test`
- **Itens:** A06.02 (IMPLEMENTADO E TESTADO) Coleção oficial atualizada para qelectrotech-elements@f8489ab
- **Prioridade / valor / risco / esforço:** — / médio / baixo / P
- **Depende de:** —
- **Entrega:** Rodar scripts/qet-import.mjs em f8489ab, regenerar os relatórios de comportamento e de hardware, atualizar NOTICE/atribuição com o commit novo.
- **Aceite:** Só thruleft.elmt e thruright.elmt mudam no índice/shards; 9 028 importados, 0 falhas; qet-verify sem divergências; test:qet e a suíte passam; projetos com a definição embutida não mudam.
- **Formato do projeto:** sem mudança no formato do projeto

### B02 · Exportar a folha em PNG e JPEG — ✔ concluída

- **Concluída:** fase L1-B em 2026-12-16; teste `tests/tarefa6-l1b-imagem.test.mjs` no `npm test`. O item continua PARCIAL: o resto da lacuna fica nas outras entradas ou na limitação da matriz
- **Itens:** A17.02 (IMPLEMENTADO E TESTADO) Exportar imagem (SVG, PNG, JPEG, DXF) — esta entrada não fecha o item inteiro
- **Prioridade / valor / risco / esforço:** — / alto / baixo / P
- **Depende de:** —
- **Entrega:** Exportar imagem da folha atual (PNG e JPEG) a partir do mesmo SVG da exportação, com resolução escolhida; DXF fica no B10.
- **Aceite:** Arquivo com o tamanho em pixels pedido, sem guias/seleção/indicadores, igual ao SVG; teste automático lê o arquivo baixado.
- **Formato do projeto:** sem mudança no formato do projeto

### B03 · Inserir de novo o último símbolo e seletor de símbolos no cursor — ✔ concluída

- **Concluída:** fase L1-C em 2026-12-16; teste `tests/tarefa6-l1c-inserir.test.mjs` no `npm test`
- **Itens:** A06.06 (IMPLEMENTADO E TESTADO) Inserir símbolo: arrastar, inserção contínua, inserir o último, seletor no cursor; A03.04 (IMPLEMENTADO E TESTADO) Repetir o último comando / inserção contínua
- **Prioridade / valor / risco / esforço:** — / alto / baixo / P
- **Depende de:** —
- **Entrega:** Tecla A insere o último símbolo; Insert abre um seletor com busca na posição do cursor; Enter depois de sair da inserção repete a última inserção.
- **Aceite:** Inserção com TAG automática e um passo de desfazer; teclas ignoradas durante a simulação e com campo de texto em foco; atalhos documentados e no registro.
- **Formato do projeto:** sem mudança no formato do projeto

### B04 · Pastas do usuário: criar, renomear, excluir e mover símbolos — ✔ concluída

- **Concluída:** fase L1-D em 2026-12-16; teste `tests/tarefa6-l1d-pastas.test.mjs` no `npm test`
- **Itens:** A06.04 (IMPLEMENTADO E TESTADO) Coleção do usuário (Meus símbolos) com pastas
- **Prioridade / valor / risco / esforço:** — / alto / baixo / M
- **Depende de:** —
- **Entrega:** Gerenciar pastas na aba Meus da biblioteca; mover símbolo entre pastas por menu e por arrastar; excluir pasta não apaga símbolos (voltam para a raiz).
- **Aceite:** Persistência após recarregar; id do símbolo não muda; pastas antigas continuam abrindo; nada é perdido ao excluir pasta.
- **Formato do projeto:** chave local va.qet.user.folders mantida e lida como antes; nova chave opcional va.qet.user.folderList (lista de pastas, permite pasta vazia)

### B05 · Cabeçalhos de colunas e linhas fixos ao rolar e limites das células — ✔ concluída

- **Concluída:** fase L1-E em 2026-12-16; teste `tests/tarefa6-l1e-cabecalhos.test.mjs` no `npm test`
- **Itens:** A11.05 (IMPLEMENTADO E TESTADO) Réguas e quadro de referência
- **Prioridade / valor / risco / esforço:** — / médio / baixo / M
- **Depende de:** —
- **Entrega:** Opções em Exibir: manter os números das colunas e as letras das linhas visíveis na borda da área de desenho; desenhar os limites das células.
- **Aceite:** Só na tela: não entram no SVG, no PDF nem na impressão; referências iguais; desligado por padrão.
- **Formato do projeto:** preferência de exibição local, não gravada no projeto


## Lote 2 — Prioridades do proprietário, risco médio

### B06 · Atualizar os símbolos do projeto a partir da coleção — ✔ concluída

- **Concluída:** fase L2-D em 2026-12-16; teste `tests/tarefa6-l2d-atualizar.test.mjs` no `npm test`
- **Itens:** A06.07 (IMPLEMENTADO E TESTADO) Atualizar e recarregar elementos a partir da coleção
- **Prioridade / valor / risco / esforço:** — / alto / médio / M
- **Depende de:** B01
- **Entrega:** Comparar a definição embutida de cada símbolo com a da coleção; prévia das diferenças; atualizar só os escolhidos.
- **Aceite:** Bornes com o mesmo nome continuam ligados; símbolo cujo borne some é bloqueado com motivo; um passo de desfazer; simulação dos símbolos ligados não muda.
- **Formato do projeto:** sem mudança no formato do projeto

### B07 · Passo da grade e encaixe opcional — ✔ concluída

- **Concluída:** fase L2-B em 2026-12-16; teste `tests/tarefa6-l2b-grade.test.mjs` no `npm test`
- **Itens:** A11.03 (IMPLEMENTADO E TESTADO) Grade de desenho e passo da grade; A11.04 (IMPLEMENTADO E TESTADO) Encaixe na grade
- **Prioridade / valor / risco / esforço:** — / médio / médio / M
- **Depende de:** —
- **Entrega:** Passos fino/médio/grosso para a grade exibida e para mover anotações e textos; encaixe liga/desliga; "alinhar à grade". Bornes continuam na grade de 20 para não romper ligações.
- **Aceite:** Projetos antigos idênticos; bornes sempre alinhados; condutores continuam ligados; exportação igual.
- **Formato do projeto:** campo opcional por folha (passo); ausente = 20 como hoje

### B08 · Novo projeto a partir de um projeto-modelo — ✔ concluída

- **Concluída:** fase L2-A em 2026-12-16; teste `tests/tarefa6-l2a-modelo.test.mjs` no `npm test`
- **Itens:** A12.05 (IMPLEMENTADO E TESTADO) Novo projeto a partir de modelo
- **Prioridade / valor / risco / esforço:** — / médio / baixo / M
- **Depende de:** —
- **Entrega:** Escolher um projeto (exemplo ou arquivo) como modelo: copia folhas, cartuchos, variáveis e regras de numeração, sem componentes ou com eles, à escolha.
- **Aceite:** Projeto novo desvinculado do modelo; regras e cartuchos iguais; numeração reinicia.
- **Formato do projeto:** sem mudança no formato do projeto

### B09 · Numeração automática de bornes — ✔ concluída

- **Concluída:** fase L2-C em 2026-12-16; teste `tests/tarefa6-l2c-bornes.test.mjs` no `npm test`
- **Itens:** A13.05 (IMPLEMENTADO E TESTADO) Numeração automática de bornes
- **Prioridade / valor / risco / esforço:** — / alto / médio / M
- **Depende de:** —
- **Entrega:** Regra de borne (motor da T5) e comando "Numerar bornes" por régua (TAG X1, X2…), com prévia antes → depois e congelados mantidos.
- **Aceite:** Mesma prévia/política/congelamento da T5; .qet com a numeração no texto do borne; nada muda sem aplicar.
- **Formato do projeto:** regra de borne no doc.autonum (campo opcional, como as regras da T5)


## Lote 3 — Documentação (DXF e P2)

### B10 · Exportar a folha em DXF — ✔ concluída

- **Concluída:** fase L3-F em 2026-12-16; teste `tests/tarefa6-l3f-dxf.test.mjs` no `npm test`
- **Itens:** A17.02 (IMPLEMENTADO E TESTADO) Exportar imagem (SVG, PNG, JPEG, DXF)
- **Prioridade / valor / risco / esforço:** — / médio / médio / G
- **Depende de:** B02
- **Entrega:** Gerador DXF próprio (linhas, arcos, círculos, textos, camadas por tipo) a partir da geometria da folha.
- **Aceite:** DXF aberto por um leitor DXF independente no teste; unidades em mm; textos legíveis.
- **Formato do projeto:** sem mudança no formato do projeto

### B11 · Textos dinâmicos e variáveis desenhados no diagrama — ✔ concluída

- **Concluída:** fase L3-C em 2026-12-16; teste `tests/tarefa6-l3c-textos.test.mjs` no `npm test`
- **Itens:** A10.02 (IMPLEMENTADO E TESTADO) Textos dinâmicos do elemento; A10.08 (IMPLEMENTADO E TESTADO) Variáveis de projeto/folha em textos
- **Prioridade / valor / risco / esforço:** — / alto / médio / M
- **Depende de:** —
- **Entrega:** Desenhar os textos dinâmicos visíveis do elemento (informações, compostos, variáveis %{…}) com a mesma regra de colisão das TAGs.
- **Aceite:** SVG/PDF iguais ao editor; textos fora dos fios; modos Técnico/Didático/Simulação sem mudança no traçado.
- **Formato do projeto:** sem mudança no formato do projeto

### B12 · Condutores: desenhar bicolor e estilo de traço do QET — ✔ concluída

- **Concluída:** fase L3-A em 2026-12-16; teste `tests/tarefa6-l3a-condutores.test.mjs` no `npm test`
- **Itens:** A08.02 (IMPLEMENTADO E TESTADO) Propriedades do condutor: número, cor, seção, estilo
- **Prioridade / valor / risco / esforço:** — / médio / baixo / P
- **Depende de:** —
- **Entrega:** Desenhar bicolor (cor 2, tamanho do traço) e estilos tracejado/pontilhado lidos do .qet ou definidos no editor.
- **Aceite:** Desenho, SVG e PDF iguais; ida e volta .qet sem perda; cores semânticas da simulação continuam por cima.
- **Formato do projeto:** sem mudança no formato do projeto

### B13 · Painel de verificação do projeto — ✔ concluída

- **Concluída:** fase L3-B em 2026-12-16; teste `tests/tarefa6-l3b-verificar.test.mjs` no `npm test`
- **Itens:** A05.08 (IMPLEMENTADO E TESTADO) Verificação do projeto
- **Prioridade / valor / risco / esforço:** — / alto / médio / M
- **Depende de:** —
- **Entrega:** Painel único com TAGs duplicadas, fios abertos/renvois sem par, bornes sem condutor, pontos sem número e problemas elétricos; clicar leva ao item.
- **Aceite:** Cada categoria com caso de teste; nada alterado automaticamente.
- **Formato do projeto:** sem mudança no formato do projeto

### B14 · Nomenclatura, sumário e lista de materiais editável — ✔ concluída

- **Concluída:** fase L3-D em 2026-12-16; teste `tests/tarefa6-l3d-tabelas.test.mjs` no `npm test`
- **Itens:** A15.03 (IMPLEMENTADO E TESTADO) Nomenclatura e sumário na folha; A15.02 (IMPLEMENTADO E TESTADO) Lista de materiais
- **Prioridade / valor / risco / esforço:** — / médio / médio / M
- **Depende de:** —
- **Entrega:** Inserir tabela de nomenclatura e sumário numa folha (multipágina); campos manuais na lista de materiais.
- **Aceite:** Tabela acompanha as edições; PDF e SVG iguais; desfazer.
- **Formato do projeto:** tabelas na folha como anotação nova (campo opcional)

### B15 · Renvois de folio do QET com ligação lógica — ✔ concluída

- **Concluída:** fase L3-E em 2026-12-16; teste `tests/tarefa6-l3e-renvois.test.mjs` no `npm test`
- **Itens:** A09.03 (IMPLEMENTADO E TESTADO) Renvois de folio (entrada/saída)
- **Prioridade / valor / risco / esforço:** — / médio / médio / M
- **Depende de:** —
- **Entrega:** Colocar renvoi entrante/saínte; pares ligados pela etiqueta, com referência folha.coluna; renvois importados ligados em todas as famílias.
- **Aceite:** Mesmo número de fio nos dois lados; simulação conduz; .qet ida e volta.
- **Formato do projeto:** sem mudança no formato do projeto


## Lote 4 — Registro, atalhos, busca e editor de símbolos

### B16 · Registro único completo: todos os comandos e atalhos pelo registro

- **Itens:** A02.01 (PARCIAL) Registro único de ações (ACTIONS) com id QET de referência; A03.01 (PARCIAL) Atalhos de teclado do editor; A11.06 (PARCIAL) Zoom e enquadramento
- **Prioridade / valor / risco / esforço:** P2 / médio / médio / M
- **Depende de:** —
- **Entrega:** Migrar os comandos do menu global e os atalhos antigos para ACTIONS/ACTION_KEYS; atalhos de zoom (conteúdo, ajustar, 100%) e centrar no cursor.
- **Aceite:** Etapa 7-5 e V9.8 continuam passando; cada atalho em um só lugar; nenhuma tecla do navegador sequestrada sem necessidade.
- **Formato do projeto:** sem mudança no formato do projeto

### B17 · Buscar/substituir e busca de comandos

- **Itens:** A18.08 (PARCIAL) Buscar/substituir; A03.03 (AUSENTE) Busca de comandos
- **Prioridade / valor / risco / esforço:** P2 / médio / baixo / M
- **Depende de:** B16
- **Entrega:** Buscar texto/TAG em todas as folhas com navegação e substituir com prévia; caixa de busca de comandos sobre o registro.
- **Aceite:** Substituir é um passo de desfazer; TAGs de CLP/IHM nunca trocadas sem confirmação.
- **Formato do projeto:** sem mudança no formato do projeto

### B18 · Editor de símbolos: desfazer/refazer completo

- **Itens:** A07.04 (PARCIAL) Editor de símbolos: desfazer/refazer
- **Prioridade / valor / risco / esforço:** P2 / médio / médio / M
- **Depende de:** —
- **Entrega:** Pilha de histórico no editor de símbolos (Ctrl+Z/Ctrl+Y) para todas as edições.
- **Aceite:** Cada edição é um passo; atalhos não vazam para o diagrama; teste automático.
- **Formato do projeto:** sem mudança no formato do projeto


## Lote 5 — Alto risco: cada entrada com proposta própria

### B19 · Cabos, pontes e réguas de bornes

- **Itens:** A08.05 (PARCIAL) Cabos (agrupamento de condutores); A08.06 (AUSENTE) Pontes entre bornes; A15.04 (PARCIAL) Réguas de bornes (plano, gerenciador, pontes, rótulos)
- **Prioridade / valor / risco / esforço:** P2 / alto / alto / G
- **Depende de:** B09
- **Entrega:** Cabo com núcleos, ponte entre bornes que une potenciais, gerenciador e plano de régua de bornes; ida e volta com os blocos do QET 0.200.
- **Aceite:** Proposta aprovada antes; simulação: ponte une redes; listas e CSV; acervo qet-validate sem regressão.
- **Formato do projeto:** estruturas novas no projeto (exige proposta e migração versionada)

### B20 · Substituir símbolos e selecionar símbolos iguais

- **Itens:** A06.08 (AUSENTE) Substituir símbolos e selecionar símbolos iguais
- **Prioridade / valor / risco / esforço:** P2 / médio / alto / M
- **Depende de:** B06
- **Entrega:** Trocar símbolos selecionados por outro da coleção mantendo TAG, informações e ligações por nome de borne; selecionar todos do mesmo tipo.
- **Aceite:** Bloqueio quando os bornes não casam; um passo de desfazer; simulação revalidada.
- **Formato do projeto:** sem mudança no formato do projeto


## Sem lote (P3, reavaliar depois dos lotes numerados)

### B21 · Editor de símbolos: ferramentas complementares

- **Itens:** A07.02 (PARCIAL) Editor de símbolos: girar, espelhar, escalar; A07.03 (PARCIAL) Editor de símbolos: seleção e área de transferência; A07.05 (PARCIAL) Editor de símbolos: nome, informações e autor; A07.07 (AUSENTE) Editor de símbolos: zoom; A07.08 (AUSENTE) Editor de símbolos: moldura de fundo, quadro de seleção, ponto de inserção, trena
- **Prioridade / valor / risco / esforço:** P3 / baixo / baixo / M
- **Depende de:** —
- **Entrega:** Giro fino, copiar/colar e seleção múltipla, nomes multilíngues e autor, zoom, moldura, ponto de inserção e trena.
- **Aceite:** Por item, com teste.
- **Formato do projeto:** sem mudança no formato do projeto

### B22 · Edição no diagrama: colar especial, seleção, girar e modos

- **Itens:** A18.03 (AUSENTE) Colar especial (posição original, travar X/Y) e configurar duplicação; A18.04 (PARCIAL) Seleção: tudo, nada, janela, filtro; A18.05 (PARCIAL) Girar e espelhar; A18.09 (PARCIAL) Modos selecionar / visualizar
- **Prioridade / valor / risco / esforço:** P3 / baixo / baixo / M
- **Depende de:** —
- **Entrega:** Colar na posição original e com eixo travado, configurar duplicação, inverter seleção, girar em grupo, espelho vertical, modo somente visualização.
- **Aceite:** Por item, com teste.
- **Formato do projeto:** sem mudança no formato do projeto

### B23 · Folhas e projeto: complementos

- **Itens:** A05.02 (PARCIAL) Reordenar folhas; A05.05 (PARCIAL) Novo projeto e fechar projeto; A05.09 (PARCIAL) Limpar projeto; A05.10 (AUSENTE) Histórico de salvamentos e marcação das alterações da revisão; A05.11 (PARCIAL) Idiomas do projeto; A05.12 (PARCIAL) Instalações e localizações
- **Prioridade / valor / risco / esforço:** P3 / baixo / baixo / M
- **Depende de:** —
- **Entrega:** Reordenar ×10/início, fechar projeto, limpar projeto, histórico de salvamentos, trocar idioma exibido, lista de instalações/localizações.
- **Aceite:** Por item, com teste.
- **Formato do projeto:** sem mudança no formato do projeto

### B24 · Textos: grupos, formato, orientação e destino

- **Itens:** A10.03 (PARCIAL) Grupos de textos; A10.04 (AUSENTE) Copiar/aplicar formato de texto, rich text; A10.06 (AUSENTE) Orientação de textos e seleção de textos; A10.07 (AUSENTE) Texto com destino (link para folha)
- **Prioridade / valor / risco / esforço:** P3 / baixo / baixo / M
- **Depende de:** —
- **Entrega:** Grupos de textos editáveis, copiar/aplicar formato, orientação e seleção de textos, texto com link para folha.
- **Aceite:** Por item, com teste.
- **Formato do projeto:** sem mudança no formato do projeto

### B25 · Desenho livre: formas, imagens, cotas, camadas, guias e mira

- **Itens:** A14.02 (AUSENTE) Polígono, curva, arco, concordância; A14.03 (PARCIAL) Imagens e página PDF na folha; A14.04 (AUSENTE) Caixa de estrutura (instalação, localização, prefixo); A11.07 (PARCIAL) Guias; A11.08 (AUSENTE) Cotas (linear e em cadeia); A11.09 (AUSENTE) Camadas do desenho livre; A09.06 (AUSENTE) Mira de folha inteira
- **Prioridade / valor / risco / esforço:** P3 / baixo / médio / G
- **Depende de:** —
- **Entrega:** Polígono/curva/arco, imagens na folha, caixa de estrutura, guias fixas, cotas, camadas e mira.
- **Aceite:** Por item, com teste; imagens com a mesma sanitização da V9.7.
- **Formato do projeto:** sem mudança no formato do projeto

### B26 · Interface: menus, personalização, painéis, preferências e ajuda

- **Itens:** A01.01 (PARCIAL) Menu global (Alt+M): Projeto, Editar, Exibir, Área de trabalho, Simulação, Ajuda; A03.02 (AUSENTE) Personalizar atalhos, barras e gestos; A04.02 (AUSENTE) Painéis do QET sem equivalente; A04.03 (PARCIAL) Barra de ferramentas contextual; A18.12 (PARCIAL) Preferências e configuração; A18.13 (PARCIAL) Tela cheia; A18.14 (PARCIAL) Ajuda e atalhos documentados
- **Prioridade / valor / risco / esforço:** P3 / baixo / médio / G
- **Depende de:** —
- **Entrega:** Submenus e menus próprios, personalizar atalhos/barras, painéis do QET, janela de preferências, tela cheia do editor, "O que é isto?".
- **Aceite:** Por item, com teste.
- **Formato do projeto:** sem mudança no formato do projeto

### B27 · Referências e símbolos de ligação

- **Itens:** A09.02 (PARCIAL) Exibição dos contatos do relé; A09.04 (PARCIAL) Símbolos de ligação: junção T, canto, interrupção, ponto; A09.05 (PARCIAL) Canal de CLP posicionado
- **Prioridade / valor / risco / esforço:** P3 / baixo / médio / M
- **Depende de:** —
- **Entrega:** Opções de exibição de contatos, símbolos de junção/canto/interrupção, canal de CLP QET.
- **Aceite:** Por item, com teste; CLP do VoltAcademy não muda.
- **Formato do projeto:** sem mudança no formato do projeto

### B28 · Tipos de dispositivo e de peça

- **Itens:** A06.09 (AUSENTE) Tipos de dispositivo e de peça; dispositivo genérico
- **Prioridade / valor / risco / esforço:** P3 / baixo / médio / M
- **Depende de:** —
- **Entrega:** Tipos de dispositivo do QET ao lado dos perfis de comportamento.
- **Aceite:** Perfis de simulação inalterados.
- **Formato do projeto:** sem mudança no formato do projeto

### B29 · Outros complementos

- **Itens:** A08.03 (PARCIAL) Ligar bornes alinhados / barramento; A07.10 (PARCIAL) Informações do elemento (por instância); A15.05 (AUSENTE) Lista de fiação (banco) e etiquetas para impressão; A16.03 (PARCIAL) Salvar cópia para QElectroTech antigo
- **Prioridade / valor / risco / esforço:** P3 / baixo / baixo / M
- **Depende de:** —
- **Entrega:** Quebra automática de condutores, colar informações do elemento, lista de fiação e etiquetas, escolha da versão do .qet exportado.
- **Aceite:** Por item, com teste.
- **Formato do projeto:** sem mudança no formato do projeto

