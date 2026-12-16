# V5 — Auditoria IHM, TAG e animação; mapeamento biblioteca × exemplos × exercícios

- **Branch:** `feature/v5-autofit-ihm`. Somente Web. CLP V9.11 não foi reimplementado (nenhuma mudança no runtime do CLP).
- **Teste de aceite:** `tests/v5-auditoria-registros.test.mjs` (12 verificações). Roda em `npm test` e em `npm run test:auditoria`.
- **Matriz gerada:** `docs/V5_MATRIZ_REGISTROS.md` (73 registros: 27 exemplos, 23 aplicações, 23 exercícios).

## 1. Escopo verificado (todos os registros)

| Id | Verificação | Resultado |
|---|---|---|
| A1 | Todos os tipos usados nos 73 registros existem e são encontrados na Biblioteca VoltAcademy | OK |
| A2 | Todo componente que exige TAG tem TAG | OK |
| A3 | TAG duplicada: bobina, temporizador, carga, sinaleiro e proteção aparecem uma vez por TAG | OK após correção (semáforo) |
| A4 | Condutores: pontas em componentes/bornes existentes, sem fio repetido nem fio de um borne para ele mesmo | OK |
| A5 | Vínculos aplicação ↔ símbolo: nenhum dispositivo sem símbolo, nenhum vínculo órfão, tipos compatíveis; exercícios escondem a solução | OK |
| A6 | Os 96 cenários de teste passam no gabarito de todas as aplicações | OK |
| A7 | Demonstração × circuito real (mesmo roteiro): divergência ≤ 0,5 s; a demonstração não altera o projeto | OK após correção (flip-flop) |
| A8 | IHM 3D: os 50 exemplos/exercícios têm cena | OK |
| A9 | Ciclo de vida: 4× iniciar → HMI → diagrama → parar sem intervalos acumulados nem estado residual | OK |
| A10 | Trocar de aplicação/exercício com a simulação rodando para a simulação e zera o tempo | OK |
| A11 | IHM × diagrama: no ciclo do semáforo cada sinaleiro da IHM tem o estado da lâmpada do diagrama | OK |

## 2. Achados e severidade

| # | Severidade | Registro | Achado | Causa raiz | Ação |
|---|---|---|---|---|---|
| 1 | **Alta** | Semáforo de cruzamento (exemplo, aplicação, exercício) | 21 itens fora da folha A3 (imagem do escopo) | Ramo manual desenhado além da coluna 12; nada ajustava a folha | Corrigido: ajuste automático da folha (`docs/V5_AJUSTE_AUTOMATICO_FOLHA.md`) |
| 2 | **Média** | Semáforo de cruzamento | H2 e H5 desenhados duas vezes (ciclo automático e pisca do manual): o mesmo sinaleiro aparecia aceso num lugar e apagado no outro; a IHM só mostra um | Modo manual feito com lâmpadas repetidas em vez de ramo paralelo | Corrigido: H2 e H5 uma vez só, alimentados por dois ramos em paralelo (automático: KT1·/KT2 e KT3·/KT6; manual: K1·SA1(NF)·/KT4). Estados elétricos iguais aos da linha de base em todas as entradas |
| 3 | **Média** | Flip-flop com um botão (aplicação) | Demonstração mostrava KA1/KA2 sempre desligados; no circuito eles energizam enquanto S1 está pressionado (divergência de 3 s) | Modelo de referência simplificado fixava `KA1:false, KA2:false` | Corrigido: referência reproduz a lógica de relés do gabarito |
| 4 | Baixa | Semáforo de cruzamento | Deriva de ~0,35–0,4 s por ciclo entre demonstração e circuito | Cascata de rearme dos temporizadores no circuito real (um ciclo de varredura por etapa) | Documentado, dentro da tolerância de 0,5 s; sem alteração |
| 5 | Baixa | CLP: semáforo | H2/H5 com 0,4 s de diferença demonstração × circuito | Mesma causa (varredura) | Documentado, sem alteração no CLP |
| 6 | Baixa | Semáforo de cruzamento | Texto de referência cruzada sob KT2/KT3 encosta no número de fio 9 | Pré-existente, posicionamento do texto | Documentado |
| — | Informativo | Flip-flop | `S1` aparece em dois blocos `botao_na` | Legítimo: dois blocos de contato do mesmo botão | Nenhuma |

Nenhum achado Crítico. Nenhum achado Alto ou Médio fica sem correção.

## 3. Mapeamento biblioteca × exemplos × exercícios

- Os 22 tipos nativos com símbolo principal QET (`LIB_PRINCIPAL`) estão todos na Biblioteca; os exemplos e exercícios usam o **tipo nativo**, que é a própria entrada da Biblioteca (mesma árvore, mesmo comportamento).
- **Decisão: não trocar o desenho dos exemplos para o símbolo QET principal.** Medição: em 9 tipos a troca mudaria a posição dos bornes (disjuntor 20 px, botões 10 px, disjuntor-motor 89 px, relé térmico 40 px, temporizado NA 20 px, emergência 40 px, seletora 40 px, sensor 28 px), o que desconectaria ou entortaria condutores em todos os exemplos e invalidaria linhas de base elétricas. O usuário continua podendo aplicar o símbolo principal em qualquer componente (Propriedades → Símbolo), que mantém o tipo nativo (`c.sym`/`c.smap`).

## 4. Limitações

- Testes em Chromium (Playwright); outros navegadores e celular ficam pendentes de validação manual.
- A11 compara 6 instantes do ciclo automático; o modo manual é coberto pela linha de base elétrica e pelos cenários.
