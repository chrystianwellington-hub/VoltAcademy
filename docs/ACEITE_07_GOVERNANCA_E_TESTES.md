# Aceite 07: critérios de aceite, governança e testes

Somente Web. Branch: `feature/parity-audit`. Commit avaliado: `3d631ae`. Data: 2026-12-16.

A `main` não foi alterada. Nada foi publicado e não houve deploy.

## Legenda
| Marca | Significado |
|---|---|
| ✅ | aprovado, com teste automatizado ou verificação executada nesta rodada |
| ⚠️ | atendido em parte, com a pendência descrita |
| ⏳ | depende do proprietário ou de um ambiente que não existe aqui; não foi marcado como aprovado |

## O que o aceite encontrou e corrigiu
A **Tarefa 2** (navegação por ícones na Biblioteca e créditos em Licenças e créditos) estava pronta desde 2026-12-15. Porém, ela ficou numa branch isolada (`feature/library-icon-nav`) e nunca entrou nas Tarefas 3 a 6.

Sem ela, dois itens deste documento reprovavam:
- os quatro ícones separados da Biblioteca;
- o painel da Biblioteca sem mensagem de crédito.

A Tarefa 2 foi integrada no commit `3d631ae`. Os detalhes estão em `docs/TAREFA2_BIBLIOTECA_ICONES.md`, seção 7. A conciliação com a L1-D (pastas de Meus componentes) e os testes ajustados também estão descritos lá.

## Identidade e licença
| Critério | Estado | Evidência |
|---|---|---|
| Toda a interface operacional usa a identidade VoltAcademy | ⚠️ | Biblioteca, menus, editor de símbolos e telas de uso: só VoltAcademy. "Meus símbolos" passou a "Meus componentes". **Pendente (decisão do proprietário):** o nome QElectroTech ainda aparece onde identifica o formato de arquivo `.qet`. Exemplos: diálogo "Importar projeto QElectroTech", "Atributos QElectroTech" no editor avançado e "Propriedades QElectroTech preservadas". A lista completa está em `docs/TAREFA2_BIBLIOTECA_ICONES.md` §5. Se o proprietário quiser, esses textos podem passar a "formato .qet". |
| Sem mensagem de crédito no painel da Biblioteca | ✅ | `tarefa2-biblioteca-icones` T2-12; `simulacao` "V9.8/Etapa 3/Tarefa 2 biblioteca única… sem créditos no painel" |
| Atribuição e licenças preservadas em Sobre → Licenças e créditos | ✅ | Menu Ajuda › "Sobre · Licenças e créditos" (T2-13) mostra a CC-BY 3.0 completa. `qet-lib/NOTICE.md` e `qet-lib/LICENSE-ELEMENTS.txt` continuam no build (`test:web` 6/6). Captura: `licencas-e-creditos.png` |
| Nenhum código GPL do QElectroTech copiado | ✅ (declarado) | Trabalho em sala limpa em todas as fases: o QET foi usado só como referência de comportamento e de formato de arquivo. O código-fonte GPL não está no repositório; o clone de referência fica fora do Git. Não há ferramenta automática que prove a ausência de cópia; a revisão é manual. |
| Coleção `.elmt` não usada para treinamento de ML | ✅ | A restrição está em `NOTICE.md` e na tela Licenças e créditos. A coleção é só convertida para desenho. Nenhum `.elmt`, `.qet` ou `.titleblock` da coleção foi versionado como amostra. |

## Biblioteca
| Critério | Estado | Evidência |
|---|---|---|
| Biblioteca, Favoritos, Recentes e Meus componentes são acessos separados por ícones | ✅ | T2-1, T2-2, T2-14 (teclado), T2-15 (tela lembrada). Capturas: `biblioteca-lib/fav/recent/user.png` |
| Dados locais anteriores preservados | ✅ | Favoritos e recentes antigos (T2-3), marcar/desmarcar (T2-4), inserção → Recentes (T2-6); pasta no formato antigo (L1-D D1). Mesmas chaves de armazenamento, sem limpeza. |
| Importação/exportação `.elmt` funcional | ✅ | T2-7 (importar), T2-11 (exportar e excluir), `etapa8` |
| Pastas e editor de símbolos funcionais | ✅ | L1-D 9/9 (criar, vazia, renomear, excluir, arrastar, botão direito, recarregar); T2-8/T2-9 |
| UUIDs, terminais, hotspots e pontos de conexão íntegros | ✅ | T2-8 e T2-10 (id, definição, bornes e geometria iguais após mover, renomear, salvar e reabrir); `qet-library` 9/9; `qet-validate` 69/69 com preservação |

## Área de trabalho e saída
| Critério | Estado | Evidência |
|---|---|---|
| Área de trabalho não limitada pelo papel do PDF | ✅ | `tarefa3-area-trabalho` 20/20 |
| Adicionar linha/coluna aumenta a área física sem encolher células | ✅ | `etapa1-ampliacao-folha` 41/41 |
| Modelo visual/cartucho independente do papel de saída | ✅ | `tarefa3-papel-pdf` 15/15; `tarefa4a` 16/16 |
| PDF permite A5 a A0 e personalizado | ✅ | `tarefa3-papel-pdf` 15/15. Captura: `pdf-papel-saida.png` |
| Orientação, margens e escala configuráveis | ✅ | `tarefa3-papel-pdf` |
| Ajuste proporcional, centralizado, sem corte silencioso | ✅ | `tarefa3-papel-pdf` (avisos de corte e menor texto) |
| Exportação não altera o projeto nem a geometria | ✅ | `tarefa3-papel-pdf`; L1-B M9; L3-F D11 (DXF) |

## Folha e cartucho
| Critério | Estado | Evidência |
|---|---|---|
| Galeria com prévias reais | ✅ | `tarefa4b` 15/15. Captura: `modelo-da-folha.png` |
| Grade com contagem e dimensões configuráveis | ✅ | `tarefa4a` 16/16; L2-B 11/11 |
| Cabeçalhos/réguas horizontais e verticais independentes | ✅ | `tarefa4a`; L1-E 8/8 |
| Editor de cartucho com operações de edição | ✅ | `tarefa4d` 30/30. Captura: `editor-de-cartucho.png` |
| Variáveis dinâmicas resolvem e atualizam | ✅ | `tarefa4c` 12/12; L3-C 11/11 |
| Modelos pessoais salvam e reabrem | ✅ | `tarefa4b`, `tarefa4d`, `tarefa4e` 15/15; L2-A 7/7 |

## Numeração automática
| Critério | Estado | Evidência |
|---|---|---|
| Painel com Condutor, Elemento e Página | ✅ | T5-B 14/14. Captura: `numeracao-painel.png` |
| Valor atual, incremento, próximo valor e reset | ✅ | T5-A 12/12, T5-B |
| Regras/fórmulas com sintaxe documentada | ✅ | T5-B; `docs/TAREFA5_FASE_B_PAINEL_E_REGRAS.md`. Captura: `numeracao-regras.png` |
| Escopo e política de atualização | ✅ | T5-C 12/12, T5-D 10/10, T5-E 10/10 |
| Prévia de renumeração | ✅ | T5-C, T5-D, T5-E |
| Preserva itens congelados/manuais e IDs internos | ✅ | T5-C, T5-D, T5-E; T5-F 10/10 (.qet) |
| Desfazer/refazer funciona | ✅ | T5-C, T5-D, T5-E. **Decisão pendente do proprietário:** a migração automática ao desfazer (E6), registrada desde a T5. |

## Regressão e governança
Todos os comandos abaixo foram executados no commit `3d631ae`, em 2026-12-16, com node v22.23.5 e Chromium headless.

| Critério | Estado | Resultado |
|---|---|---|
| `npm test` executado e aprovado | ✅ | Código 0. 35 arquivos e **1172/1172** verificações, 0 falhas. Principal 709/709; Etapas 6/7/8 17/17/13; Tarefa 2 16/16; T3/T4/T5 completas; Tarefa 6 do L1-A ao L3-F. |
| `node tests/baseline-v8.test.mjs` | ✅ | 141/141 |
| `node tests/baseline-eletrica.test.mjs` | ✅ | 32/32 cenários e 15/15 exemplos idênticos à baseline |
| `node tests/qet-library.test.mjs` | ✅ | 9/9 |
| `npm run test:web` | ✅ | 6/6 (build Web offline) |
| `npm run lint` | ✅ | OK, nenhum segredo versionado |
| `qet-validate` com o clone de referência (`b4ee2fb`) | ✅ | 69/69 importados, 0 falhas, ida e volta 69, XML válido 69, preservação 69, 0 erros de página |
| Projetos antigos abrem e salvam sem perda | ✅ | `simulacao` (27 exemplos, formatos antigos); `baseline-v8`; `qet-validate`. Formato `version: 6` inalterado. |
| CLP, Ladder, CPU, I/O, HMI e simulação sem regressão | ✅ | `baseline-v8` 141/141, `baseline-eletrica`, `simulacao` 709/709, Etapa 6 17/17 |
| Branch própria, commits pequenos e rollback documentado | ✅ | Ver a seção "Rollback". Um commit por fase, cada um com testes e documento próprios. |
| Build Web e capturas de tela entregues | ✅ | `dist/VoltAcademy-Comandos-Eletricos.html` (arquivo único) e `npm run build:web`. Capturas em `docs/evidencias/aceite07/` |
| Nenhum merge/publicação sem autorização | ✅ | `main` em `a139440` (PR #1, autorizado). Nada publicado depois disso. |
| Próxima etapa só após aprovação da atual | ⏳ | Depende do proprietário: este aceite aguarda a sua aprovação. |

### Ainda não validado (nada aqui foi marcado como aprovado)
- Firefox e Safari/WebKit: só o Chromium existe neste ambiente.
- Leitor de tela real.
- Uso no celular do proprietário.
- QElectroTech mais novo que a 0.9 abrindo os arquivos exportados.
- Android: suspenso por decisão do proprietário. Não foi gerado APK.
- Pasta local `C:\Users\Jabil - Automation\Documents\VoltAcademy`: não há computador conectado a esta sessão.

## Rollback
Cada fase é um commit em `feature/parity-audit`, e a `main` não foi alterada. Para desfazer uma fase, use `git revert <commit>`. O formato do projeto e as chaves de armazenamento não mudaram de forma incompatível: os campos novos são opcionais e saneados ao abrir. Por isso, reverter não perde dados.

| Commit | O que desfaz |
|---|---|
| `3d631ae` | Integração da Tarefa 2. Use `git revert -m 1 3d631ae`, porque é um merge. |
| `af8fad3` | L3-F (DXF) |
| `57d5bdf` | L3-E (renvois) |
| `ba13d93` | L3-D (tabelas e lista de materiais) |
| `00398ac` | L3-C (textos dinâmicos) |
| `c1529f1` | L3-B (verificar projeto) |

As fases anteriores estão listadas em `PROJECT_STATE.md`.

## Capturas (`docs/evidencias/aceite07/`)
- `biblioteca-lib.png`: tela Biblioteca
- `biblioteca-fav.png`: tela Favoritos
- `biblioteca-recent.png`: tela Recentes
- `biblioteca-user.png`: tela Meus componentes
- `licencas-e-creditos.png`
- `pdf-papel-saida.png`
- `area-de-trabalho.png`
- `modelo-da-folha.png`
- `editor-de-cartucho.png`
- `numeracao-regras.png`
- `numeracao-painel.png`
