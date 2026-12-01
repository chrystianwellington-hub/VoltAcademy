# 05 — Arquitetura da VoltAcademy

## Proposta
| Camada | Escolha | Por quê |
|---|---|---|
| Simuladores | Módulos web independentes (HTML/JS/SVG), um por área | Rodam sozinhos (como já roda o de Comandos Elétricos), podem ser testados isolados e embutidos na plataforma |
| Frontend da plataforma | Next.js + React + TypeScript | Mesmo modelo de rotas da referência (área do aluno, admin), SSR para a landing e SEO |
| API | Node.js (NestJS ou Fastify) + TypeScript | Um idioma no projeto todo |
| Banco | PostgreSQL + Prisma | Usuários, simuladores, acessos, compras, comunicados, tickets, depoimentos, FAQ |
| Autenticação | Access token curto + refresh token em cookie httpOnly; 2FA opcional | Evita token guardado no frontend |
| Acesso aos simuladores | URL assinada com expiração por sessão | Mesmo controle observado na referência |
| Tempo real | SSE para sessão e notificações | Simples e suficiente para o caso |
| Pagamentos | Webhooks Hotmart/Eduzz → tabela de acessos | Libera simulador conforme compra |
| Arquivos | Armazenamento S3 compatível | Thumbs, banners, anexos |
| Logs | Logs estruturados + auditoria de acesso a simuladores | Métricas como "acessos" por simulador |

## Simulador de Comandos Elétricos (implementado)
- **Modelo:** `comps[]` (tipo, posição, rotação, tag, propriedades) e `wires[]` (borne A →
  borne B, cor, pontos de dobra).
- **Motor:** a cada evento, une bornes ligados por fios e por contatos fechados (union-find).
  O cálculo se repete até bobinas, fontes e transformadores estabilizarem (selo e intertravamento);
  se não estabilizar em 40 passos, o circuito é marcado como oscilante.
- **Electrical Voltage Engine** (mesmo arquivo, módulos separados):
  - `ProjectElectricalConfig`: rede do projeto (`doc.elec` = tipo, tensão, referência fase-fase ou
    fase-neutro, frequência). Projetos sem `elec` usam o padrão original 220/380 V, 60 Hz.
  - `ElectricalNetwork` / `PhaseResolver`: condutores disponíveis (L1, L2, L3, N, PE) e fasores
    (L1 0°, L2 −120°, L3 +120°). Rede sem neutro não cria N; monofásica não cria L2/L3.
  - `PotentialDifferenceCalculator`: tensão entre dois nós = módulo da diferença vetorial (CA) e da
    parte contínua (CC). Nunca subtrai módulos RMS.
  - Domínios e referências: cada fonte (rede, secundário de transformador, saída de fonte CA/CC) é um
    domínio. Domínios que se tocam por um condutor passam a ter a mesma referência (union-find com
    deslocamento fasorial); potenciais diferentes no mesmo nó são curto-circuito, inclusive entre fontes.
    Domínios sem ligação entre si não têm diferença de potencial (circuito aberto).
  - `TransformerModel`: monofásico, de comando, trifásico (Yy0, Yd11, Dyn11, Dd0) e autotransformador.
    Saída = tensão realmente aplicada × relação nominal, com aviso de primário incompatível. Isolado cria
    um domínio novo; autotransformador fica no domínio da entrada. Sem primário, não há secundário; CC
    no primário não induz tensão.
  - `PowerSupplyModel`: fonte CA/CC 12/24/48 VCC com faixa de entrada; fora da faixa entra em proteção.
  - `ComponentVoltageValidator`: bobinas, temporizadores, relés e sinalizadores com tensão nominal,
    tipo CA/CC/CA-CC, frequência e faixa (padrão 85–110 % para bobinas, 90–110 % para sinalizadores).
    Sobretensão aciona com alerta, subtensão não aciona, CA/CC incompatível não aciona, PE como retorno
    não aciona. Componentes sem tensão nominal (projetos antigos) seguem o modelo simplificado original.
  - `ElectricalDiagnostics` / `ElectricalDomainManager`: atenções exibidas no painel, na barra de status
    e no monitoramento, com a origem e o nível de cada domínio.
- **Temporizadores:** acumulam o tempo enquanto energizados e reiniciam ao desenergizar (TON).

## Laboratório prático (Interactive HMI & Practical Exercise Engine)
- `ApplicationRegistry` / `ExampleLibraryRegistry` / `ExerciseLibraryRegistry`: uma configuração por aplicação
  (applicationId, title, description, sceneTemplate, devices, bindings, initialConditions, physicalParameters,
  demonstrationSequence, exampleProjectReference, exerciseRequirements, testScenarios, difficulty, electricalConfig).
  Nova aplicação = novo registro; carrossel, bibliotecas e motor elétrico não mudam.
- `TagBindingManager`: componente → dispositivo por `c.dev` (estável) ou pela TAG compatível; valida o tipo.
- `VirtualActuatorEngine` lê as saídas reais (motores, bobinas, temporizadores, sinalizadores); `HMIBindingEngine` envia
  comandos da IHM; `VirtualProcessEngine` (`PROCESS[template]`) calcula a física; `VirtualSensorEngine` devolve os
  sensores ao motor elétrico. Tudo roda em `simStep(dt)`, o mesmo passo dos temporizadores.
- `HMISceneRenderer` (`SCENES`): cenas SVG por template (water, gate, traffic, flipflop, stardelta, emergency, timers),
  compartilhadas pela demonstração, pela IHM e pelo Exercise Lab.
- `DemoRunner`: sequência de referência isolada (não usa o projeto nem a simulação).
- `ExerciseSession`, `ExerciseTestRunner` (cenários sem interface, circuito real + processo, estado restaurado),
  `ExerciseValidationEngine`, `ExerciseProgressManager` (progresso no projeto e no navegador).

## Editor, IHM e áudio (rodada de refinamento)
- Seleção: `ui.multi` (conjunto de componentes) + `ui.sel` (principal, para o painel). `marqueeSelect` (janela/cruzada),
  `copySel`/`pasteClip` (renumera TAGs de dispositivos e mantém contatos ligados à bobina copiada), `deleteSel` em grupo.
- `TOPBAR`/`applyTopbar()`: ferramentas da barra superior por tela.
- Falhas injetadas: `sim.welded` (contato colado, tratado no `solve` como contato na posição atuada), `Proc.st.force`
  (forçamento de sensor), `Proc.st.sfail` (sensor sem sinal), `Proc.st.burnt` (lâmpada queimada: saída comandada, luz apagada).
- `LiveScript`: roteiros do modo de teste executados no `simStep`, usando as mesmas entradas da IHM.
- `Sfx` (síntese Web Audio com volume mestre) e `SfxWatch` (transforma bordas de estado da simulação em sons; estados
  contínuos viram loops com rampa de subida e descida).
- Histórico de eventos: `resolve()` compara com o último estado registrado (`sim.lastSnap`), então entradas da IHM,
  sensores, bobinas, lâmpadas e motores aparecem com o tempo de simulação.

## Tela inicial JARVIS ORBITAL
- `JarvisCore`: núcleo WebGL2 adaptado do `ReactorCore` do modelo "James Bill Reator" (partículas, filamentos, anéis, bloom
  HDR, composição). Removidos do modelo: voz, analisador de áudio, jogo da velha, moeda, Node-RED e rede neural de fundo.
  API: `frame(dt)`, `setAnchor(el)`, `pulse(v)`, `flash(v)`. Desenha no mesmo laço da tela inicial (`holoFrame`).
- `Orbit`/`buildOrbit`/`layoutOrbit`: módulos em DOM posicionados em elipse com escala e brilho pela profundidade; os ícones
  não giram no próprio eixo. A lógica continua em `HOME_OPS`, `homeSelect`, `homeConfirm` e `HOME_COUNT`.
- Sem WebGL2: o núcleo é desenhado pelo VOLT CORE em Canvas 2D (`drawHome`), com a mesma órbita de módulos.

## Programação CLP (V8)
A tela de programação foi reorganizada em módulos, com três estados que não se misturam:

| Estado | Onde fica | O que guarda | Persistência |
|---|---|---|---|
| Edição | `doc.comps[i].plc` | programas, degraus, variáveis globais/locais, notas | desfazer/refazer, arquivo `.json`, PDF |
| Simulação | `sim.plc[c.id]` | imagem de E/S, variáveis, FBs, energia por elemento (`pw`), falhas | nunca é salva; recriada a cada simulação |
| Interface | objeto `LAD` | página aberta, programa, seleção, zoom, nível do aluno, foco, rastreio | não entra no projeto (o nível fica no `localStorage`) |

**Modelo de programas.** `plc.rungs` continua sendo o programa principal (LD), no mesmo formato da V7.1: arquivos
antigos abrem iguais e não ganham campos até serem editados. Programas extras ficam em
`plc.progs = [{ id, name, lang: 'LD'|'ST'|'FBD', rungs, vars, desc, src }]`. `plcProgs(c)` devolve a lista em ordem
de execução (principal primeiro) e `plcFlat(c)` numera todos os degraus da CPU em sequência (índice global usado
pela energia por degrau, diagnósticos e falhas). `plcRungName(c, ri)` traduz o índice para "Degrau N" ou
"PROGRAMA · degrau N".

**Varredura.** `ladScanCore` executa os programas LD na ordem do organizador; `JMP/LBL` valem dentro do programa;
o limite de execuções contra laço infinito é por programa. Variáveis locais são resolvidas pela tabela de símbolos
do programa (`plcSymbols(c, prog)`), que sombreia as globais; o valor fica em `S.v['<programa>::<NOME>']`.
Variáveis temporárias são reiniciadas no início de cada execução do programa; locais comuns mantêm o valor e as
retentivas sobrevivem à partida a quente. Programas ST e FBD são armazenados e documentados, mas **não executados**
nesta versão (o simulador não aproxima o comportamento).

**Validação.** `plcValidate` roda por programa (rótulos por programa) e confere, na CPU inteira, instâncias de
FB repetidas e bobinas escritas em mais de um lugar.

**Módulos de tela** (`renderLadder` compõe):
- `ladBarHTML` — barra: voltar, projeto/exercício, CLP e programa, Editar/Simular, situação do programa
  (pronto para simulação, editando, validado, com erro, simulando) e da CPU (offline, RUN, pausa, STOP, FAULT),
  RUN/Pausa/STOP/Ciclo/Reset, nível do aluno, Salvar e Documento. A barra global continua com Simular, Desfazer,
  Refazer, Projeto, Ajuda, Som e Tema.
- `ladQuickHTML` — barra rápida: degrau acima/abaixo, duplicar, copiar/colar, mover, ramo paralelo, jumper,
  remover, comentário, inserção rápida (NA, NF, bobina, S, R, TON, TOF, CTU, =, MOV), validar, simular, zoom,
  alinhamento automático das saídas, foco no degrau, busca e ir para o degrau.
- `ladOrgHTML` — organizador: projeto, controlador, programas (Novo LD/ST/FBD), variáveis globais e locais,
  blocos do usuário (planejado), tipos de dados, tags físicas e lógicas, mapeamento de E/S, documentação,
  HMI/operação, diagrama elétrico e lista de materiais.
- `ladPageHTML` — centro: editor LD (`ladEditorHTML`), editor ST/FBD preparado (`ladTextProgHTML`) e as páginas
  do organizador (controlador, variáveis, tipos, tags, mapa de E/S, documentação, HMI, diagrama, BOM).
- `ladSideHTML` — painel direito: Propriedades, Variáveis, Instruções (biblioteca em 11 categorias com busca e
  sugestões para a seleção), Diagnóstico (validação, execução, coerência do mapa de E/S, modo aluno) e Ajuda.
- `ladDockHTML` — monitor (só no modo Simular): entradas, temporizadores/contadores, saídas e falhas; acionar
  botões/seletores reais do diagrama; rastreio entrada → degraus → saídas.

**Inserção com continuidade.** Com o degrau selecionado, condições (contatos, comparadores, bordas) entram antes
das saídas e saídas vão para o fim; com uma saída selecionada, uma condição entra antes dela. `ladSuggest` propõe
o próximo passo (contato → bobina, degrau completo → novo degrau).

**Integração com o diagrama.** O mapa de E/S é derivado dos fios (`plcWiredComps`): borne físico ↔ endereço ↔
nome ↔ dispositivo ↔ degraus que usam o ponto (`plcUseOf`). Pontos ligados e não usados, ou usados sem dispositivo,
aparecem no Diagnóstico. "Ver no diagrama" seleciona o dispositivo na folha.

**Modo aluno.** `ladExplain` descreve cada degrau em português ("Se S1 ligado E … então liga K1"). Níveis:
iniciante (explicação em todos os degraus e próximos passos), intermediário (só no degrau selecionado) e avançado
(sem dicas). Em exercícios, `ladCompare` aplica as mesmas sequências de entradas (pseudoaleatórias e repetíveis)
ao programa do aluno e à solução, varredura a varredura, e aponta a primeira saída divergente; é equivalência por
amostragem, não prova formal. "Ver solução esperada" abre a solução somente leitura.

**Documento do programa.** `programDocBodies`/`exportProgramPDF` montam o PDF a partir do estado atual: capa,
identificação do controlador, programas, descrição funcional, mapas de entradas e saídas, variáveis, Ladder com
comentários e explicação, relação lógica ↔ diagrama e observações do autor. Reusa `tablePages`, `framePage`,
`svgToJpeg` e `buildPDF` do PDF do projeto.

**Desempenho.** O redesenho ao vivo (200 ms) refaz só os SVGs dos degraus do programa aberto, os valores e o
monitor; a tabela de símbolos por programa fica em cache até a próxima revisão do projeto (`docRev`).
