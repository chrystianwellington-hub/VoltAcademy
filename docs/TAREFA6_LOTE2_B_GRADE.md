# Tarefa 6 · Lote 2 · fase L2-B — passo da grade e encaixe (somente Web)

Branch `feature/parity-audit`. Entrada do backlog: **B07** (itens da matriz **A11.03** e **A11.04**). O motor elétrico, o CLP, o Ladder, a HMI e o 3D não foram alterados. O formato do projeto continua `kind:'comandos-eletricos'`, `version: 6`; o único campo novo é opcional. `android/` não foi tocado.

## 1. O que o usuário ganha
**Passo da grade, por folha:**
- **Grade fina (5)**, atalho **Ctrl+Alt+1**;
- **Grade média (10)**, atalho **Ctrl+Alt+2**;
- **Grade grossa (20)**, atalho **Ctrl+Alt+3**. É o passo padrão, igual ao de antes.

Ficam no menu **Exibir**, com o passo atual marcado, e no menu de contexto da folha. A grade desenhada na tela muda de passo, e Desfazer volta o passo anterior.

**Encaixe na grade:** item liga/desliga no menu Exibir e no menu de contexto da folha, ligado por padrão. Não tem atalho, porque Ctrl+Shift+G já é Desagrupar no VoltAcademy. É uma preferência deste navegador (`va.ws.prefs`, `snapOff`) e não vai para o projeto.

**Alinhar seleção à grade:** item no menu de contexto do componente. Desfaz em um passo.
- Textos e formas vão para o passo da folha.
- Componentes elétricos e símbolos QET têm os bornes devolvidos à grade de 20.

## 2. Regra que protege as ligações
**Os bornes ficam sempre na grade de 20.**
- O passo da folha vale para a grade exibida e para mover textos e formas (anotações).
- Componentes elétricos continuam encaixando de 20 em 20, com o encaixe ligado ou desligado, então os condutores nunca perdem o alinhamento.
- Com o encaixe desligado, só textos e formas se movem livremente.

No QElectroTech o passo vale para tudo. Essa diferença está registrada como limitação na matriz.

## 3. Formato e exportação
- **Campo da folha:** `gstep`, opcional, com valor 5 ou 10. Ausente significa 20, então projetos antigos abrem e salvam idênticos. Outro valor é descartado na sanitização (`sheetExtra`).
- **Exportação:** a grade exibida continua fora de SVG, PDF e imagem. Quando a exportação pede grade, ela sai no passo da folha.

## 4. Código
- **Funções:**
  - `GSTEPS`, `sheetStep` e `gridSuffix`, junto das funções de régua;
  - `setGridStep`, `toggleSnap`, `snapSelToGrid` e `dragStep`, depois de `qetGridAlign`.
- **Padrões de grade:** `gridp10` e `gridp5` ao lado de `gridp`, na tela e na exportação (esta só com `grid`).
- **Arraste:** usa `dragStep`. Só um arraste em que tudo é anotação usa o passo da folha.
- **Ações novas no registro (54 ao todo):**
  - `sheet.gfine`, `sheet.gmed` e `sheet.gcoarse` (ids QET `grid_step_fine/medium/coarse`, teclas Ctrl+Alt+1/2/3);
  - `sheet.snap` (`grid_snap`);
  - `comp.snapgrid` (`snap_selection_to_grid`).
- **Teclado:** a linha "Ctrl+Alt+1 / 2 / 3" foi adicionada à lista de atalhos. O ouvinte de teclado ignora campos de texto e janelas abertas.
- **Inventário:** regenerado.

## 5. Testes
`tests/tarefa6-l2b-grade.test.mjs` (`npm run test:grade`, 11/11, também em `npm test`). A Etapa 7-5 também testa Ctrl+Alt+1/2/3 tecla a tecla.

| Teste | Confere |
|---|---|
| G1 | Projeto antigo: sem `gstep`, passo 20, bornes na grade de 20, serialização idêntica |
| G2 | Menu Exibir: três passos com atalhos e "Encaixe na grade"; grossa e encaixe marcados por padrão |
| G3 | Ctrl+Alt+1/2/3 trocam o passo e o padrão desenhado; Desfazer volta; componentes e condutores intactos |
| G4 | A grade exibida não é exportada; com grade pedida, sai no passo da folha |
| G5 | Com grade fina, um texto arrastado com o mouse anda de 5 em 5; um componente anda de 20 em 20, com os bornes na grade |
| G6 | Encaixe desligado: o texto anda livre e o componente continua na grade de 20; religar volta |
| G7 | "Alinhar seleção à grade" pelo menu de contexto, com um único Desfazer |
| G8 | Componentes fora da grade voltam com os bornes na grade de 20; condutores nos mesmos bornes |
| G9 | Salvar e reabrir mantém o passo; valor inválido descartado |
| G10 | Com o passo padrão, a exportação SVG é idêntica à de antes |
| G11 | Sem erros de página |

## 6. Fora desta fase
- Passo livre (qualquer valor), como as configurações do QElectroTech.
- Passo aplicado também aos componentes elétricos.
