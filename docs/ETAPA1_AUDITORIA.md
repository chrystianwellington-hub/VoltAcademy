# Etapa 1 — Auditoria e baseline (plano em 8 etapas)

Data: 2026-12-14 · Escopo: somente auditoria + testes de referência. **Nenhuma alteração funcional.**
Commit auditado (referência de rollback): `893418b2cda32da66282c90a2a7c966ea68c774c` (`main` = `origin/main`).

As linhas citadas (`L1234`) referem-se a `simulador/comandos-eletricos.html` nesse commit.

## 1. Estado real do repositório

| Item | Valor verificado |
|---|---|
| Branch / commit | `main` @ `893418b` (V9.10 fase A); antes: `f795a02` (V9.11), `8816f7b` (V9.9) |
| Versão do app | `package.json` `0.8.0`, `androidVersionCode` 2. As entregas V9.x foram só Web e não mudaram a versão |
| Stack | HTML + CSS + JavaScript puro num único arquivo, sem framework nem bundler, com SVG para diagramas e WebGL2 próprio para 3D |
| Testes | Playwright 1.63 (Chromium) |
| Android | Capacitor 7 (`android/`, `capacitor.config.json`) |
| Fonte única | `simulador/comandos-eletricos.html` (12 702 linhas) |
| Build arquivo único | `scripts/build-standalone.mjs` → `dist/VoltAcademy-Comandos-Eletricos.html` (versionado, ~1,7 MB) |
| Build Web | `scripts/build-web.mjs` → `www/` (não versionado) |
| Coleção QET convertida | `dist/qet-lib/` (36 MB, versionada): `index.json`, shards, `behavior.js`, `hardware.js`, `NOTICE.md` |
| Scripts | `qet-import.mjs` (ELMT → JSON) · `qet-verify.mjs` (verificação independente) · `qet-validate.mjs` (68 projetos `.qet` reais) · `qet-behavior-coverage.mjs` (classificação de simulação) · `plc-hardware-coverage.mjs` · `lint.mjs` · `perf-web.mjs` · `release.mjs` |
| Ponto de entrada | `window.__va` (L12693) expõe a API usada pelos testes; boot em L12678 |

**Feature flags: não existem.** Não há nenhum mecanismo de flag no código. As únicas alternâncias são preferências de interface em `localStorage` (`voltacademy.theme`, `va.lib.open`, `WsPrefs`, `QetPrefs`). Isso afeta a estratégia de rollback (seção 8).

## 2. Mapa dos subsistemas

| Subsistema | Onde (linhas / arquivos) | Observações |
|---|---|---|
| **Biblioteca legada VoltAcademy** (símbolos IEC nativos) | Desenho IEC 60617 nativo L1338; `TYPES_BASE` L1404 (79 tipos: 58 visíveis + 21 ocultos); proxy `TYPES` L1562; aparência 2D L3069 | Cada tipo tem `terms`, `nums`, `inter` (push/toggle/trip), `act`, `pairs`, `loads`. É o único conjunto com comportamento elétrico próprio |
| **Biblioteca QElectroTech** | `QET_DIR`/`QET_RAIL` L3838; `qetSVG` L3916; `qetTypeOf` L3937; `QetLib` L3959; `QetPrefs` L4004; `qetSearch` L4032; dados em `dist/qet-lib/` | 9 028 definições `.elmt` convertidas (CC-BY 3.0). Tipo de instância `qet~<id>`; definições usadas gravadas no projeto (`doc.symbols`) |
| **Painel Biblioteca (UI)** | `LIB_TREE` L4054; `libRows` L4077; `libNodeHTML` L4100; gaveta L4010–4197 | Ver rótulos de origem na seção 9 |
| **Ligação símbolo QET ↔ comportamento nativo** | V9.5 L11740 (`c.sym`/`c.smap`); V9.9 `QetBehavior` L11929; `qetAutoBind` L11942; `dist/qet-lib/behavior.js` | Símbolo QET VALIDATED vira o tipo nativo + `sym`. O motor elétrico só conhece tipos nativos |
| **Renderer** | `render()` L3436; `sheetSVG` L3371; `renderWorld` L3452; carimbo L3238; xref L3265; TAGs/números de fio V9.8 L3324; modos visuais V9.6 L12542 | SVG gerado por string e redesenho completo por evento (com atalho `frameUpdate`) |
| **Editor de diagramas** | Ponteiro L4404; toolbar/teclado L4634; inspetor L3567; seleção múltipla L3687; barramento/alinhamento L6783; editor profissional V9.4 L10818 (espelhar, alinhar, agrupar, anotações) | `ACTIONS` (registro único de ações e menus) L11038 |
| **Modelo de símbolos/terminais** | `termPos` L1861; `nums` por tipo; `qetSVG` com bornes ×2 (`QET_S = 2`) | Unidade interna: 1 mm = 4 px (`MM` L1842); grade QET = unidades × 2 |
| **Conexões** | `wireNets` L1950; `fullPointsAny` L7697; condutores (propriedades e ampacidade didática) L2518 | Fio = borne a borne (`a:{c,t}` → `b:{c,t}`) com `pts`. Junção explícita (`juncao`); cruzamento não conecta |
| **Motor de simulação elétrica** | L2098+: `ElectricalNetwork` L2134; `solve` L2309; `resolve` L2475; `clearFaults` L2496; `updateElectrical` L2612; `simStep` L2990; `startSim`/`stopSim` L3031/3043; `interact` L3054; `staticPotentials` L6794 | Conectividade por union-find + potenciais (fase/neutro/CC/3F), bobinas, temporizadores (`TIMER_T`), térmico, curto, falta de fase, transformadores, fontes |
| **Exportação PDF** | L6339+: `bomOf` L6517; formato L6596; capa L6653 (V9.10-A); índice L6696; `planDocument` L6757; `svgToJpeg`; `buildPDF` L7031; `exportPDF` L7053 | PDF próprio: páginas rasterizadas em JPEG, sem dependências |
| **Persistência** | `serialize` L1978; `commit` L2005; `load` L2027; desfazer/refazer L2075; reparo V9.7 L2051; `localStorage` (sessão/autosave) L1997 | Formato `version: 6`. Migração do CLP: `migratePlcComp` L1702 |
| **Subsistema CLP** | Seção 6 | Congelado |

## 3. Matriz de cobertura das funções do QElectroTech

> Atualizada no fim do ciclo: a matriz vigente (implementado / parcial / não implementado, com evidências) está em `docs/ETAPA8_EDITOR_AVANCADO.md`, seção 2. A tabela abaixo é o retrato da Etapa 1.

Legenda:
- **Estado:** IMPLEMENTADO (com teste automático), PARCIAL, AUSENTE.
- **Risco** é o de mexer na função nas próximas etapas.
- **Teste existente** é o nome do teste em `tests/simulacao.test.mjs`, salvo indicação. "Teste necessário" é o que falta para declarar a função pronta.

| Função QET | Estado atual | Arquivos / módulos | Dependências | Risco | Teste existente → teste necessário |
|---|---|---|---|---|---|
| Coleção oficial (árvore, busca, favoritos, recentes) | IMPLEMENTADO (9 028/9 028, 0 falhas) | `qet-import.mjs`, `dist/qet-lib`, `QetLib` L3959, `LIB_TREE` L4054 | `index.json` + shards; licença CC-BY | Médio (Etapa 3 reorganiza) | `qet-library.test.mjs` 9/9; "V9.2 busca", "V9.8 biblioteca única" → navegação sem rótulo de origem, sem duplicar equivalentes |
| Coleção do usuário | PARCIAL (sem pastas próprias) | "Meus símbolos" V9.4 L11220+ | `localStorage` + arquivo do projeto | Baixo | "V9.4 biblioteca do usuário persistente" → pastas e categorias |
| Inserção e edição de elemento (mover, girar, espelhar, copiar, colar, excluir, agrupar, alinhar) | IMPLEMENTADO / PARCIAL (sem filtro de seleção por tipo) | Ponteiro L4404, V9.4 L10818, `ACTIONS` L11038 | Undo/redo (`commit`) | Médio | "V9.4 espelhar/alinhar/agrupar/recortar", "Desfazer restaura…" → filtro de seleção |
| Terminais (bornes) | IMPLEMENTADO na geometria (45 185 bornes verificados); PARCIAL no comportamento (só símbolos com perfil) | `qetSVG`, `termPos` L1861, `QetBehavior` | `QET_S = 2` | **Alto** (Etapas 4 e 6) | `qet-verify.mjs` (0 divergências) → bornes na escala da folha após mudança de escala |
| Textos (dinâmicos, rótulos, informações) | PARCIAL (exibidos; sem grupos de textos nem edição completa; fonte aproximada) | `qetSVG`, TAGs V9.8 L3324 | Fontes do sistema | Médio | "V9.8 TAGs sem sobreposição" → edição de textos dinâmicos e grupos |
| Condutores (traçado, numeração, cor/seção, pontos de ligação) | PARCIAL (sem fórmulas de numeração, bicolor, função/protocolo, cabos) | `wireNets` L1950, L2518, barramento L6783 | Motor elétrico (números por potencial) | **Alto** (as redes alimentam a simulação) | "Fio: arrastar…", "Números de fio…", "Barramento…" → fórmulas, cabos e saltos |
| Folhas (multi-folha, propriedades, formatos, reordenar, duplicar) | IMPLEMENTADO | `doc.sheets`, `sheetDialog` L4785, V9.8-C L10968 | Carimbo, PDF | Médio (Etapa 4 mexe na escala) | "Folhas: …", "V9.4 folhas/formatos" → escala física QET × folha |
| Cartuchos (carimbo / titleblock) | PARCIAL (carimbo fixo; sem modelos `.titleblock` nem editor) | L3238 | Metadados do projeto/folha | Médio | "Folha: logo e data manual no carimbo", "V9.4 formatos" → modelos de carimbo |
| Referências cruzadas (bobina ↔ contatos) | IMPLEMENTADO (por TAG, localização folha.coluna+linha) | xref L3265, listas V9.4 L11662 | TAG única por dispositivo | Médio | "V9.4 listas: … referências cruzadas" → xref para símbolos QET em várias folhas |
| Renvois de folio (report next/previous) | PARCIAL (`cabo_out`/`cabo_in` nativos; renvois QET importados ficam só gráficos) | tipos `cabo_*`, `.qet` L11414 | Redes entre folhas | Alto (afeta a simulação entre folhas) | "Folhas: botão na folha 2 liga o motor da folha 1" → renvoi QET conduzindo |
| Coleções embutidas no projeto | IMPLEMENTADO (só definições usadas) | `qetUsedDefs`, `doc.symbols` | — | Baixo | "V9.2 projeto: símbolos usados gravados…" |
| Atalhos de teclado | PARCIAL (registro único; sem personalização) | `ACTIONS` L11038, teclado L4634 | — | Baixo | "Atalhos: W fio…", "V9.8 … F2" → mapa completo QET |
| Menus contextuais | IMPLEMENTADO (componente, fio, área vazia, árvore) | `ACTIONS`, `.ctxmenu` | `ACTIONS` | Baixo | "V9.3 menu de contexto…" |
| Importação/exportação `.qet` | IMPLEMENTADO (68/68 projetos reais, ida e volta idêntica); não importa imagens, tabelas, polígonos livres | L11414–11661 | `QetLib`, comportamento | Alto (Etapa 4 muda unidades) | `qet-validate.mjs` 68/68 + "V9.4 .qet …" → reimportar após mudança de escala sem aplicar o fator duas vezes |
| Importação/exportação `.elmt` | IMPLEMENTADO | L11093 | — | Baixo | "V9.4 ELMT: …" |
| Editor de símbolos (primitivas, bornes, textos) | PARCIAL (sem assistente nem escalar elemento; sem verificação completa) | L11220–11413 | Grade de 5 unidades QET | Médio (Etapas 7 e 8) | "V9.4 editor de símbolos: …" → assistente, escalar e verificação |
| Listas (materiais, bornes, condutores, xref) + CSV | IMPLEMENTADO / PARCIAL (sem cabos nem pontes) | `bomOf` L6517, L11662 | — | Baixo | "V9.4 listas", "V9.4 CSV" |
| Exportar SVG / imprimir / PDF | IMPLEMENTADO (PNG e DXF ausentes) | L7010, L11721, L7053 | — | Médio | "PDF: …", "V9.4 SVG da folha" |
| Camadas, mira, DXF, `.qetdb`, EPLAN/EDZ/AASX, macros | AUSENTE | — | — | — | — (não portáveis sem projeto próprio: banco SQLite, formatos proprietários) |

Contagem anterior (V9.8, `V9_FEATURE_PARITY.md`): 22 IMPLEMENTED · 25 PARTIAL · 11 MISSING · 4 NOT_APPLICABLE. A matriz acima confirma esse quadro contra o código e os testes atuais. Os itens "IMPLEMENTADO" sem teste automático não foram promovidos.

**Portabilidade:**
- Nada foi copiado do código do QET (GPL). As funções foram reescritas a partir do formato documentado.
- Exigem adaptação própria: carimbos `.titleblock` (linguagem de modelos), `.qetdb` (SQLite) e scripts/macros. Não são portáveis "como estão".

## 4. Inventário da simulação elétrica

**Tipos nativos com comportamento** (`TYPES_BASE`, 58 visíveis):

| Família | Tipos |
|---|---|
| Alimentação (fontes) | `fase`, `neutro`, `fonte_3f` (liga/desliga), `fonte_24` (CA/CC configurável) |
| Transformadores | `trafo_1f`, `trafo_cmd`, `trafo_3f_iso`, `autotrafo`, `trafo_3f` (autotrafo de partida) |
| Continuação e ligação | `cabo_out`/`cabo_in`, `seta_3f`, `juncao` |
| Comando momentâneo | `botao_na`, `botao_nf`, `pulsador_na_nf`, `pulsador_comum` |
| Comando retentivo | `emergencia`, `emergencia_na`, `seletora`, `seletora_nf` |
| Sensores | indutivo NA/NF, capacitivo NA/NF, fim de curso NA/NF, boia NA/NF, fotocélula NA/NF |
| Bobinas e contatos | `bobina`, `temporizador` (TON), `temporizador_off` (TOF), contatos NA/NF/comutador, contatos temporizados NA/NF, `contator_forca`, `rele_seguranca`, `rff` (falta de fase) |
| Proteção | disjuntores mono/bi/tri e disjuntor-motor, `fusivel`, `fusiveis_3`, `rele_termico` com contatos `ft_nf`/`ft_na` |
| Cargas | `sinaleiro`, `buzzer`, `buzina`, `sirene`, `motor_3f`, `motor_6p` (estrela-triângulo) |
| CLP | `clp` (congelado) |

**Fenômenos tratados pelo motor** (testados na suíte principal e/ou na baseline nova):
- Conectividade e potenciais.
- Bobinas com tensão compatível; circuito aberto não energiza.
- Selo, intertravamento e temporização TON/TOF/pulso/cíclica.
- Térmico (disparo e rearme), disjuntor, fusível (queima simulada).
- Curto-circuito sem carga (para a simulação).
- Falta de fase e inversão de sentido do motor; estrela-triângulo.
- Comando entre folhas (cabo OUT/IN).
- Ampacidade didática e sobrecarga térmica do condutor.
- Transformadores e fontes.

**Símbolos QET** (`QET_BEHAVIOR_COVERAGE.md`, gerado por script e com teste automático):

| Classificação | Símbolos | Comportamento no app |
|---|---:|---|
| VALIDATED_SIMULATABLE | 389 | Ligados automaticamente ao perfil nativo |
| PARTIAL | 1 112 | Perfil sugerido; o usuário confirma |
| GRAPHICAL_ONLY | 3 031 | Só desenho |
| UNMAPPED | 4 496 | Só desenho |
| **Total** | **9 028** | |

Lacunas principais (UNMAPPED): CLP do QET, fluidos, inversores, retardo duplo, comutadores mestre-escravo e bornes multinível.

**Fora do escopo desta fase** (só desenho, como pede o plano):
- Pneumática, hidráulica e eletrônica não têm simulação.
- Hoje já aparecem na biblioteca como símbolos sem comportamento (UNMAPPED). Não há motor de fluido no código.

## 5. Baseline de testes elétricos (reproduzível)

Arquivo novo: `tests/baseline-eletrica.test.mjs`, com a fixture `tests/baseline/eletrica-baseline.json`.

Para rodar:

```bash
npm run test:eletrica
```

Para regravar a fixture (`--update`), é preciso decisão registrada em `PROJECT_STATE.md`.

O tempo é determinístico: o laço de animação é desligado e o tempo avança só por `simStep(0,05 s)`, sem depender do relógio real. Duas execuções seguidas deram o mesmo resultado.

**Parte A — 32 cenários com asserção:**

| Cenário | O que se verifica |
|---|---|
| Partida direta | Repouso, liga por S1 |
| Selo | Mantém ao soltar S1 |
| Parada | S0 desliga e o selo cai |
| Proteção | Térmico desarma; rearme não religa sozinho; disjuntor de comando desliga; térmico para o motor |
| Sinalização | H1 com K1; H2 na falha térmica |
| Motor | Gira no sentido horário |
| Comando entre folhas | Funciona por cabo OUT/IN |
| Reversão | Intertravamento |
| Temporizadores | TON (preset 3 s) e TOF |
| Estrela-triângulo | Troca após o preset |
| Sensores | 9 tipos em circuito mínimo, cada um com a lógica NA/NF conferida: indutivo NA/NF, capacitivo NA, boia NA/NF, fim de curso NA/NF, fotocélula NA/NF |
| Falhas | Curto fase-neutro, falta de fase, bobina com A2 aberto |

**Parte B — varredura dos 15 exemplos elétricos sem CLP:**
- Para cada exemplo, registra o estado em repouso e o efeito de cada uma das 63 entradas, acionada e desacionada.
- Entradas cobertas: botões, seletoras, emergências, sensores, disjuntores, fontes e térmicos.
- Estado registrado: bobinas, lâmpadas, temporizadores, motores (giro/sentido/modo), falhas e curto.
- A varredura é comparada byte a byte com a fixture.

**Achado durante a baseline:**
- Nos exemplos com aplicação (alarme temporizado, caixa d'água, portão), o processo virtual da aplicação comanda os sensores e desfaz o acionamento manual.
- É o comportamento atual. Ele fica registrado na Parte B, e os sensores foram testados à parte em circuitos sem aplicação.
- Não é defeito do motor elétrico.

**Já existentes e mantidos:**

| Suíte | O que cobre |
|---|---|
| `tests/baseline-v8.test.mjs` (141) | Formato salvo e repouso dos 27 exemplos |
| `tests/simulacao.test.mjs` (672) | Regressão geral |
| `tests/qet-library.test.mjs` (9) | Biblioteca QET |
| `tests/web-deploy.test.mjs` (6) | Implantação Web |
| `scripts/qet-validate.mjs` | 68 projetos `.qet` reais; requer o clone das fontes QET fora do repositório |

## 6. CLP — o que existe (registro, sem alteração)

**Núcleo e Ladder:**
- **Tipo nativo:** `clp` configurável, perfil genérico virtual (L1644).
  - Presets 8/6, 16/6 e 24/6.
  - Famílias de referência `micro800`, `s71200`, `m221`.
  - Assinatura `clp~DI~DQ~alim~entrada~saída~...`.
  - Migração `migratePlcComp` (L1702).
- **Ladder:** L2703.
  - 120 instruções (`LAD_OPS`): contatos, bobinas, SET/RST, SR/RS, TON/TOF/TP, CTU/CTD/CTUD, comparação, matemática, lógica bit a bit, deslocamentos, conversões de tipo, JMP/LBL.
  - Execução por `ladScanCore` (L2875) e `plcScan` (L2967), chamada a cada `simStep`.
  - Símbolos por `plcSymbols` (L2791).
- **Área de programação V8:** L7119, `openLadder` L7146.
  - Multi-programa (LD; ST/FBD preparados), variáveis, monitor, modo aluno, comparação com solução.
  - Documento do programa em PDF.
  - Configuração do CLP: `openPlcConfig` L7625.

**Elétrica, HMI e conteúdo didático:**
- **Integração elétrica:**
  - Entradas por potencial no borne (relé/PNP/NPN).
  - Saídas a relé/transistor que alimentam bobinas.
  - BOM e mapa de E/S no PDF.
- **IHM / HMI:**
  - `hmiView` L5087; HMI 3D `I3D` L5233; biblioteca HMI 3D `HED` L5820.
  - Registro único de TAGs `TagRegistry` L12410, com permissões de escrita.
- **Exemplos e exercícios:**
  - 12 exemplos com CLP (índices 15–26) entre os 27 exemplos.
  - 23 exercícios na biblioteca, 12 deles com CLP.
  - 5 aplicações com processo virtual.

**V9.11 — CPU mestre, módulos e E/S (L11999–12405):**

| Item | Detalhe |
|---|---|
| Módulos genéricos | 11 tipos `mod~…`: DI, DQ, DI/DQ, AI, AO, AI/AO, termopar, RTD, contador, adaptador de comunicação |
| Instrumentos de campo | 4: transmissor, termopar, Pt100, atuador analógico |
| Topologia | CPU › barramento › rack/nó › slot (`hwState` L12022) |
| Dados de E/S | Analógica e de temperatura com qualidade |
| Conversão de símbolos QET | `hwFromQet` L12242 e `hwOnInsert` L12260 convertem CPUs e módulos QET classificados (142 genéricos configuráveis e 466 parciais) em `clp~`/`mod~` nativos ao serem inseridos |

**Conflito com o plano:**
- A decisão consolidada diz: "CPUs e módulos QElectroTech: somente símbolos gráficos nesta fase".
- A V9.11 (`f795a02`) faz o contrário: a conversão automática no momento da inserção está ativa no `main`.
- **Não alterei nada.** A decisão é sua (seção 9).

Testes que protegem o CLP congelado: baseline-v8 (formato salvo dos 12 exemplos com CLP) e os blocos V7.1/V8/V9.5/V9.11 da suíte principal. Eles passam no commit auditado.

## 7. Ordem de migração recomendada

1. **Etapa 2 — modalidades de projeto:** só visibilidade sobre `WS`/`WsPrefs` (L10610), sem tocar nos motores. Baixo risco.
2. **Etapa 3 — biblioteca única:** reorganizar `LIB_TREE`/`libNodeHTML` e remover os rótulos de origem da navegação. Os créditos ficam no rodapé de licença e no `NOTICE.md`.
3. **Etapa 4 — escala/TAG/folhas/PDF:** é o maior risco para projetos salvos.
   - Definir a unidade canônica antes de mudar qualquer desenho.
   - Fazer a migração versionada (campo opcional, nunca aplicar o fator duas vezes).
   - Validar com `qet-validate.mjs` (68 projetos) e com as baselines.
4. **Etapa 5 — indicadores de suporte:** só leitura de `QetBehavior`. Mostrar "simulação validada" apenas para os 389 VALIDATED e os tipos nativos testados.
5. **Etapa 6 — simulação elétrica QET:** ampliar perfis PARTIAL → VALIDATED, cada um com teste em circuito real. Critério de aceite: a baseline elétrica não regride.
6. **Etapas 7 e 8 — editor QET Web e recursos avançados:** sobre o editor de símbolos V9.4 e o registro `ACTIONS`.

## 8. Estratégia de feature flags e rollback

**Flags** (não existem hoje; proposta para as próximas etapas):
- Criar um objeto único `FEATURES` com valores padrão no código e sobrescrita opcional em `localStorage` (`va.features`), lido só na inicialização.
- Cada etapa entra com a flag **desligada por padrão** até os testes passarem. Depois é ligada por padrão, mantendo o caminho antigo por uma versão.
- Flags só de interface e visibilidade (Etapas 2, 3 e 5) podem ser desligadas a qualquer momento.
- Mudanças de dados (Etapa 4) não ficam só atrás de flag: exigem migração versionada com campo opcional, e o formato `version: 6` é lido nos dois sentidos.

**Rollback:**
- Cada etapa num commit próprio. O ponto de reversão desta auditoria é `893418b`.
- Reverter com `git revert <commit>` (preserva histórico).
- Baselines obrigatórias antes e depois de cada etapa:

```bash
npm test
```

```bash
npm run test:baseline
```

```bash
npm run test:eletrica
```

```bash
npm run test:qet
```

```bash
npm run test:web
```

- Para dados salvos pelo usuário: nunca regravar arquivo sem migração versionada; projetos antigos devem abrir e salvar idênticos (já coberto pela baseline-v8).

## 9. Decisões pendentes do proprietário (bloqueiam etapas futuras, não esta)

1. **V9.11 × CLP congelado:** a conversão automática de CPU e módulos QET em hardware simulável está ativa. As opções são:
   - (a) manter congelada como está;
   - (b) desligar só a conversão na inserção (QET volta a ser só gráfico), com uma flag;
   - (c) reverter `f795a02`.

   As opções (b) e (c) alteram comportamento do CLP, por isso dependem da sua autorização.
2. **Rótulos de origem visíveis hoje** (contrariam a decisão de biblioteca única), para a Etapa 3:
   - nó "Coleção QElectroTech (hierarquia original)" (L4067);
   - cabeçalhos "QElectroTech · <grupo>" (L4117);
   - "CLP (perfis de hardware VoltAcademy)" (L4064);
   - seção "Módulos de E/S e instrumentos de campo (perfis genéricos V9.11)" (L4114);
   - sufixo " · hardware: …" nos símbolos de automação (`hwLibTag` L12241).

   A atribuição de licença (L4158, L4196, `NOTICE.md`) deve permanecer.
3. **V9.10 fases B–E:** sobrepostas às Etapas 3, 4 e 6. Recomendo considerá-las substituídas pelo plano.
