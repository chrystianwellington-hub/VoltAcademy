# MASTER_CONTEXT — VoltAcademy (base V8 0.8.0 → V9 integração QElectroTech)

Leitura obrigatória antes de qualquer trabalho da V9. Estado vivo em `PROJECT_STATE.md`;
fases em `V9_ROADMAP.md`; paridade em `V9_FEATURE_PARITY.md`.

## 1. Regras permanentes (V9)
1. Alvo de desenvolvimento da V9: **somente navegador (Web)**. Não alterar `android/`, `capacitor.config.json`
   nem scripts de release Android. (Conflito com a regra Web+APK do `CLAUDE.md`: ver PROJECT_STATE §Decisões.)
2. Desenvolvimento incremental: uma fase por vez; não implementar fases futuras.
3. Preservar toda a funcionalidade V8. Não reescrever módulos que funcionam; estender por registro/adaptador.
4. Formato de projeto: `kind:'comandos-eletricos'`, `version: 6`. Só **acrescentar** campos opcionais; projetos V8
   abrem sem alteração; migrações versionadas; nunca limpar armazenamento.
5. Licenças: nenhum código-fonte do QElectroTech (GPL-2.0-or-later) é copiado para o VoltAcademy. Implementação
   nativa, *clean-room*, a partir do comportamento observado e dos formatos de arquivo (interoperabilidade).
   Símbolos `.elmt` da coleção oficial: uso livre dentro de esquemas; redistribuição fora de esquema exige CC-BY 3.0
   (atribuição + link da licença + indicação de modificações). Proibido usar a coleção como dado de treino de ML.
6. Não executar binários desconhecidos (instaladores, AppImage, scripts do repositório QET).
7. Testes: `npm test` (suíte completa) + `node tests/baseline-v8.test.mjs` (linha de base) devem passar ao fim de
   cada fase. Não marcar teste não executado como aprovado.
8. Segurança: sem senhas/tokens em código, logs ou commits; pastas privadas de pesquisa nunca vão ao Git;
   sem narração por voz no VOLT CORE.
9. (V9.7) Todo dado importado é não confiável: XML via `xmlDoc` (sem DOCTYPE/ENTITY, ≤ 64 MB); projeto via
   `load` → `loadRepair` + sanitizadores (`safeColor`, `safeImageData`, `stripAttrChars`, `qetSafe`); nunca inserir SVG/HTML
   vindo de arquivo; manter a CSP de `scripts/build-web.mjs` (sem `eval`, sem manipuladores inline).
10. (V9.7) Estado da V9: `PROJECT_STATE.md`; liberação Web: `V9_RELEASE_NOTES.md`, `V9_TEST_REPORT.md`,
   `V9_KNOWN_LIMITATIONS.md`, `V9_WEB_DEPLOYMENT.md`.

## 2. Arquitetura V8 (o que existe)
Aplicação **offline em arquivo único**. Não há backend, API nem banco implementados
(o `docs/05-ARQUITETURA.md` descreve a plataforma futura Next.js/API/PostgreSQL apenas como proposta).

| Camada | Onde (`simulador/comandos-eletricos.html`, ~9,8 mil linhas) | Notas |
|---|---|---|
| Biblioteca de componentes | `TYPES_BASE` (58 tipos) + `TYPES` (Proxy que gera tipos `clp~<assinatura>`) | Cada tipo: `name, cat, pre, terms{nome:[x,y]}, nums, act, pairs, src, loads, inter, draw` (SVG em código) |
| Modelo do documento | `doc = {project, author, company, elec, app, hmi, sheets[], comps[], wires[], logo…}` | `serialize()`/`load()`; `load` rejeita tipo desconhecido |
| Editor 2D (diagrama) | SVG, folhas com grade (cols×rows, A5–A0/personalizado, ampliação física por colunas/linhas), inspetor, seleção múltipla, guias, alinhamento | Paleta por pastas; numeração de fios `normalizeWireNumbers`; geometria da folha só via `sheetModel` (docs/ETAPA1_AMPLIACAO_FOLHA.md) |
| Motor elétrico | union-find de bornes + contatos fechados, iteração até estabilizar (≤40) | Electrical Voltage Engine: fasores, domínios, trafos, fontes, validação de tensão |
| CLP / Ladder | `PLC_FAMILIES`, `LAD_OPS` (120 instruções), `plcScan`, multi-programa V8, `LAD` (UI) | Mapa de E/S a partir dos fios do diagrama |
| Processo / HMI | `ApplicationRegistry` (23), `PROCESS`, `SCENES`, `TagBindingManager`, Exercise Lab | Cenas SVG 2D + HMI 3D |
| 3D | WebGL2 próprio (`Vista 3D`, HMI 3D), sem bibliotecas | Mesmos IDs/geometria do diagrama |
| Documentação | PDF próprio sem dependências: capa, índice, folhas, BOM, conexões, CLP | `exportPDF`, `exportProgramPDF` |
| VOLT CORE / Home | `VoltCore`, `JarvisNet`, `HolographicHome`, `ProjectLab` | Estados visuais ligados a eventos reais |
| Plataforma | `PLATFORM` (Web/Capacitor), `nativeSave` | Android fora do escopo da V9 |
| Persistência | arquivo JSON do projeto + `localStorage` (preferências, progresso) | |

Build: `npm run build` → `dist/VoltAcademy-Comandos-Eletricos.html`; `npm run build:web` → `www/` (com `_headers`/CSP).
Testes: `npm test` (607 na V9.7), linha de base, `npm run test:qet`, `npm run test:web`; desempenho: `node scripts/perf-web.mjs`.

## 3. QElectroTech (referência auditada)
- Fonte: `qelectrotech-source-mirror` @ `2b9018d` (C++/Qt, GPL-2.0-or-later, ~256 entradas em `sources/`).
- Coleção: `qelectrotech-elements` @ `f8489ab` (9 028 `.elmt`, 1 221 categorias, CC-BY 3.0 + restrição de ML). Atualizada de `661f5e9` na Tarefa 6 · L1-A (só `thruleft`/`thruright` mudaram).
- Projeto `.qet`: XML `<project version>` → `titleblocktemplates`, `properties`, `newdiagrams`, `diagram`* (folios:
  `elements`, `conductors`, `inputs`, `shapes`) e `collection` embutida com as definições dos elementos usados.
  Variante `.qetdb` (SQLite) nas versões novas.
- Elemento `.elmt`: XML `<definition type="element" link_type width height hotspot_x hotspot_y>` com `uuid`,
  `names` multilíngues, `kindInformations`, `elementInformations`, `description` (primitivas `line`, `rect`, `circle`,
  `ellipse`, `arc`, `polygon`, `text`, `dynamic_text`, `terminal{name,x,y,orientation,type}`).
  `link_type`: `simple | master | slave | terminal | next_report | previous_report | thumbnail`.

## 4. Modelo de dados unificado (contrato da V9; só acréscimos opcionais ao formato 6)
```
Component (comps[])      : id, type, x, y, rot, tag, sheet, …V8
  type 'qet~<id>' (V9.2): id = 'q'+sha1(caminho oficial)[0:10]; origem/uuid ficam na definição em `symbols`
  + info?  : { label, function, location, plant, manufacturer, reference, description, … } // elementInformations
  + link?  : { role:'master'|'slave'|'report'|'terminal', master?:id, peers?:[id] }       // referências cruzadas
Terminal (TYPES[t].terms): nome → [x,y]; + orient?:'n'|'s'|'e'|'w', kind?:'generic'|'inner'|'outer'
TerminalStrip (doc.strips?): [{ id, name, location, pos:[{ compId, term, level, bridge? }] }]
Wire (wires[])           : id, a:{c,t}, b:{c,t}, color, pts, num …V8; + sec?, func?, cable?, potential?
TAG                      : `tag` continua a chave elétrica/CLP; identificação completa = plant + location + tag
                           (`=plant+location-tag`, IEC 81346) gerada, nunca substitui `tag`.
Symbol library (fora do projeto): índice `{uuid,path,names{lang},kind,link_type,w,h,hotspot,terms,svg}`;
                           o projeto guarda só os símbolos usados em `doc.symbols?` (como a `collection` do .qet).
Project                  : version 6 + `symbols?` (V9.2: {id: definição usada}), `strips?`, `titleblock?`, `folioMeta?` (opcionais).
```
Tipos importados são **passivos** (desenho + bornes) até receberem um comportamento V8 por mapeamento
(`kind`/`link_type` → tipo nativo equivalente); nunca entram no motor elétrico sem esse mapeamento.

## 5. Biblioteca unificada (V9.2) — camadas
| Camada | Onde | Regra |
|---|---|---|
| Símbolo | `dist/qet-lib/shard-NNN.js` → `QetLib.defs` / `symbols` do projeto | Geometria original (unidades QET), escala 2 só na renderização |
| Bornes | `def.t = [nome, x, y, orientação, tipo, uuid]` → `TYPES['qet~id'].terms/tdirs` | Ordem do arquivo; chave `t<i>` |
| Hardware | `PLC_FAMILIES` / CLP configurável V8 | Símbolo só aponta a família (`hw`); nada inventado |
| Simulação | Tipos V8 (`act/pairs/src/loads`) | `qet~` = `sim:false`, sem comportamento |
| Endereçamento CLP | `plcIO` (CLP nativo) | Inalterado |
Regerar: `node scripts/qet-import.mjs --src <clone>`; verificar: `node scripts/qet-verify.mjs --src <clone>`;
testar: `node tests/qet-library.test.mjs`. Não editar a biblioteca à mão.
