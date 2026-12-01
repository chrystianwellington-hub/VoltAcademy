# Relatório técnico — V8 (0.8.0): programação CLP, simulação e documentação

## Objetivo
Transformar a aba Ladder numa área de programação profissional, inspirada na organização de ambientes de CLP
(organizador do projeto, editor central, painel de propriedades, barra de ferramentas), sem copiar visual de
nenhum fabricante e mantendo a identidade VoltAcademy (grafite profundo, ouro e azul técnico; tema claro opcional).

## O que mudou
| Área | Antes (V7.1) | Agora (V8) |
|---|---|---|
| Estrutura | 1 programa LD por CLP | programa principal + programas LD extras; ST/FBD armazenados e documentados |
| Variáveis | globais e E/S | globais, locais por programa (sombreiam globais), temporárias, constantes |
| Tela | biblioteca à esquerda, propriedades à direita | barra de estado, barra rápida, organizador, editor, painel com 5 abas, monitor |
| Biblioteca | 10 categorias | 11 categorias pedidas, busca por sinônimos, sugestões contextuais, tipos de dados criam variáveis |
| Edição | clique e arrastar | + continuidade automática, edição rápida (Enter/duplo clique), ações no degrau, atalhos |
| Simulação | cores no Ladder | Editar/Simular, situação do programa e da CPU, monitor de E/S, FBs e falhas, rastreio, acionamento |
| Aluno | — | explicação por degrau, 3 níveis, próximo passo, comparação com a solução, solução somente leitura |
| Documentação | seção CLP no PDF do projeto | + PDF do programa com 10 seções; listagem de todos os programas no PDF do projeto |

## Atalhos
Ctrl+N / Alt+N novo programa LD (alguns navegadores reservam Ctrl+N) · Ctrl+S salvar · Ctrl+Z/Ctrl+Y desfazer/refazer ·
Ctrl+F buscar · Del excluir · Ctrl+D duplicar degrau · Ctrl+C/Ctrl+V copiar/colar degrau · Enter editar · Esc cancelar ·
C/Shift+C contato NA/NF · B bobina · T TON · R ramo paralelo · Ctrl+Enter/Ctrl+Shift+Enter degrau abaixo/acima ·
Ctrl+↑/↓ mover degrau · ↑/↓ navegar · F5 simular/parar · F7 validar.

## Compatibilidade de dados
- Formato do arquivo sem migração destrutiva: `plc.rungs` segue sendo o programa principal; `plc.progs`, `plc.lv`,
  `plc.mainName`, `plc.mainDesc`, `plc.notes` e `plc.ctrlNote` só aparecem quando usados.
- Projetos da V7.1 abrem idênticos (teste automático compara o JSON antes/depois de validar e varrer).
- Nada é apagado do armazenamento local no build ou na atualização.

## Correção encontrada durante a V8
- PDF do projeto com CLP: a listagem Ladder gerava `<text>` com `font-family` duplicado; o navegador recusava a
  página e a exportação falhava. `svgT` agora usa a fonte informada no lugar da padrão. Coberto por teste que gera o
  PDF completo de um projeto CLP.

## Testes
Suíte Playwright: 500 testes (24 novos da V8), incluindo núcleo multi-programa, compatibilidade, layout, biblioteca,
programas novos executados na varredura real, continuidade, edição rápida, atalhos, estados, monitor, rastreio,
mapa de E/S, controlador, modo aluno e comparação, PDF do programa e do projeto, persistência e celular.

## Limitações conhecidas
- ST e FBD: editor preparado e armazenamento; execução fica para uma próxima versão.
- Blocos definidos pelo usuário: planejados (estrutura de programas e variáveis locais já preparada).
- Comparação com a solução é por amostragem de comportamento (400 sequências), não uma prova formal.
- Instâncias de temporizadores/contadores têm nomes globais na CPU (como na V7.1).
- Validação em aparelho Android real fica pendente no celular do proprietário.
