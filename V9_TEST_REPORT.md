# V9_TEST_REPORT — Validação da versão Web V9 (V9.7)

Data: 2026-12-11 · Base: commit V9.6 `5839d2f` + alterações V9.7 · Navegador de teste: Chromium 158.0.8127.36
(Playwright 1.63, headless, WebGL por software SwiftShader). Nada abaixo foi marcado como aprovado sem execução.

## 1. Suítes automatizadas (executadas nesta sessão)
| Comando | Resultado | Cobre |
|---|---|---|
| `npm test` | **607/607** | Suíte completa: V8 (diagrama, simulação, CLP/Ladder, HMI 2D/3D, VOLT CORE, exemplos/exercícios, matriz 52, PDF, persistência, ativação de projeto, Android simulado) + blocos V9.2–V9.7 |
| `npm run test:baseline` | **141/141** | Linha de base V8 congelada: 27 exemplos (hash do formato), 58 tipos, 120 instruções Ladder, 23 aplicações/exemplos/exercícios |
| `npm run test:qet` | **9/9** | Biblioteca QElectroTech: índice, shards, busca, renderização, bornes, nada fora do retângulo |
| `npm run lint` | OK | JS embutido e scripts sem erro de sintaxe, JSON válidos, nenhum segredo versionado |
| `npm run test:web` (novo) | **6/6** | Build de produção servido por HTTP com os cabeçalhos de `www/_headers`: CSP sem violações, sem erros JS, biblioteca sob demanda com cache, simulação, 3D, exportação SVG, impressão, todas as áreas, só fontes como recurso externo |
| `node scripts/qet-validate.mjs` (68 projetos `.qet` reais) | **68/68** importados, 68/68 XML válido, 68/68 ida-e-volta idêntica, 0 erros de página | Compatibilidade QET/ELMT após a rejeição de DOCTYPE/ENTITY (nenhum arquivo real usa DOCTYPE) |

## 2. Regressão funcional (pedido V9.7)
| Área | Evidência | Estado |
|---|---|---|
| Projetos V8 existentes | Linha de base 141/141 (hash do formato salvo idêntico) | Aprovado |
| Bibliotecas de CLP | Suíte (perfis, famílias, bornes, mapa de E/S) | Aprovado |
| Ladder | Suíte (120 instruções, multi-programa, monitor) | Aprovado |
| HMI 2D/3D | Suíte (23 aplicações, expandir/sair, perda de contexto WebGL) + `test:web` | Aprovado |
| VOLT CORE | Suíte (estados ligados a eventos) | Aprovado |
| Exemplos/exercícios | Matriz 52 + 23 exercícios | Aprovado |
| Ativação/persistência de projeto | Suíte (Continuar, referência sem ativação, falha de carga não sobrescreve) + V9.7 | Aprovado |
| Biblioteca QElectroTech | `test:qet` 9/9 + `test:web` (shards via HTTP) | Aprovado |
| Editor elétrico / multi-folha | Blocos V9.4 | Aprovado |
| Compatibilidade QET/ELMT | 68/68 projetos reais + blocos V9.4 | Aprovado |
| Exportação PDF/SVG | Suíte (PDF V8, SVG, monocromático V9.6) + `test:web` | Aprovado (PDF verificado por estrutura, não por inspeção visual) |
| Simulação elétrica | Suíte + projeto de aceitação V9.5 | Aprovado |
| Sincronismo CLP/HMI | V9.5 (HMI → bobina) + latência medida | Aprovado |
| Modos visuais | Bloco V9.6 (12 testes) | Aprovado |

## 3. Confiabilidade e segurança (novos testes V9.7, bloco de 8 testes na suíte)
| Caso | Resultado |
|---|---|
| Injeção de script: 522 valores hostis em campos do projeto JSON, `.elmt`/biblioteca do usuário, `.qet`, relatórios e impressão | 0 payloads executados, 0 requisições externas (harness) · teste da suíte aprovado |
| XML inválido, vazio, gigante (> 64 MB), com DOCTYPE/ENTITY (XXE/"billion laughs") | Recusado com mensagem; projeto aberto intacto |
| Projeto corrompido (JSON truncado, tipo errado, `version` > 6, sem componentes válidos, `__proto__`) | Recusado com mensagem; nada sobrescrito; sem poluição de protótipo |
| Componentes não suportados | Tipo desconhecido continua recusado (comportamento V8); tipos `qet~` sem perfil ficam passivos e relatados |
| Conexões de borne inválidas, IDs duplicados, coordenadas absurdas | Reparo automático com relatório ("Projeto reparado ao abrir: …"), projeto simulável |
| TAG duplicada | Novo aviso `tag-dup` (bobina, motor, proteção…); sinalização repetida = informação; sem falso positivo nos 27 exemplos |
| Conflito de endereçamento de CLP | Validações V9.5 (erro) — aprovadas |
| Salvamento interrompido (armazenamento cheio/recusado) | Último projeto salvo preservado, aviso único, retomada automática |
| Recuperação | Salvo principal danificado → restaurado da cópia anterior (`voltacademy.ce.doc.prev`); cópia danificada preservada em `voltacademy.ce.doc.damaged` |
| Navegação repetida | 40 ciclos por todas as áreas/telas com simulação: DOM 3160→3160 nós, canvas 8→8, heap estável |

Correções feitas durante a validação (falhas reais encontradas): XSS por `logo`, cor de condutor, cor de anotação,
coordenadas/rotação, `no` de condutor, parâmetros numéricos e nome de borne `.elmt`; sobrecarga de DOCTYPE/ENTITY;
projeto com todos os componentes inválidos passava a abrir vazio (regressão V8 detectada pela suíte, corrigida).

## 4. Navegadores
| Navegador | Estado |
|---|---|
| Chromium 158 (desktop, headless) | **Testado** (todas as suítes acima) |
| Google Chrome / Microsoft Edge (Chromium) | **Não testado** nesta sessão (mesmo motor; esperado compatível) |
| Firefox | **Não testado** (navegador indisponível no ambiente) |
| Safari | **Não testado** (navegador indisponível no ambiente) |
| Celular real | **Pendente** (validação no aparelho do proprietário) |

## 5. Pendente de validação humana
Inspeção visual pelo proprietário (V9.3–V9.6), PDF impresso, abrir `.qet`/`.elmt` exportados no QElectroTech desktop,
Firefox/Safari/Edge reais, implantação em hospedagem real (não feita: requer autorização).
