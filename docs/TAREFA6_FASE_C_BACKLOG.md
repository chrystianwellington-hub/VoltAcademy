# Tarefa 6 · fase T6-C — backlog classificado e proposta do Lote 1 (somente Web)

Branch `feature/parity-audit`. Matriz de referência: commit `6fa6c23` (T6-B). Esta fase **não implementa nada**: só classifica as lacunas e propõe o Lote 1, que espera aprovação. `android/` não foi alterado.

## 1. Entregue
| Arquivo | Papel |
|---|---|
| `docs/paridade/backlog.json` | **Fonte do backlog**: 29 entradas que cobrem as 69 lacunas (PARCIAL/AUSENTE) da matriz |
| `docs/paridade/BACKLOG.md` | Backlog legível, gerado por `npm run paridade:gerar` |
| `tests/tarefa6-paridade.test.mjs` | Ganhou P11 e P12 e passou a 13/13 |

Campos de cada entrada:
- `id`, `titulo`;
- `itens`: os itens da matriz que a entrada cobre;
- `valor`, `risco`, `esforco`;
- `dependencias`, `lote`;
- `fecha`: se a entrada resolve os itens por inteiro;
- `formato`: impacto no arquivo do projeto;
- `entrega`, `aceite`.

A prioridade de cada entrada não é escrita à mão: vem da melhor prioridade entre os itens que ela cobre.

## 2. Critérios
- **Ordem:**
  - lotes 1 e 2: lacunas P1 (suas prioridades: biblioteca, área/PDF, cartuchos, numeração), por risco crescente;
  - lotes 3 a 5: lacunas P2, por dependência, risco e valor;
  - sem lote: lacunas P3, a reavaliar depois.
- **Risco:**
  - baixo: não muda o formato do projeto nem o motor;
  - médio: mexe em geometria, numeração ou atalhos;
  - alto: cria estruturas novas no projeto ou na simulação, por isso exige proposta própria.
- **Esforço:** P = até uma fase; M = uma a duas fases; G = exige proposta própria.

## 3. Lotes
| Lote | Tema | Entradas |
|---|---|---|
| 1 | Prioridades do proprietário, risco baixo | B01 coleção `f8489ab` · B02 PNG/JPEG · B03 inserir o último/seletor no cursor · B04 pastas do usuário · B05 cabeçalhos fixos e limites das células |
| 2 | Prioridades do proprietário, risco médio | B06 atualizar símbolos da coleção (depende de B01) · B07 passo da grade e encaixe · B08 projeto a partir de modelo · B09 numeração de bornes |
| 3 | Documentação | B10 DXF (depende de B02) · B11 textos dinâmicos desenhados · B12 bicolor/estilo · B13 painel de verificação · B14 nomenclatura/sumário/BOM editável · B15 renvois QET |
| 4 | Registro, atalhos, busca e editor de símbolos | B16 registro único completo · B17 buscar/substituir e busca de comandos (depende de B16) · B18 desfazer no editor de símbolos |
| 5 | Alto risco, cada um com proposta própria | B19 cabos, pontes e réguas de bornes (depende de B09) · B20 substituir símbolos (depende de B06) |
| — | P3, reavaliar depois | B21–B29 (editor de símbolos, edição, folhas, textos, desenho livre, interface, referências, tipos de dispositivo, outros) |

**Por que o passo da grade (B07) não está no Lote 1.**
- `GRID = 20` é a base de posição dos bornes, e as ligações dependem desse alinhamento.
- Por isso a proposta é aplicar o passo fino só à grade exibida e ao movimento de anotações e textos; os bornes continuam na grade de 20.
- Mesmo assim, a mudança toca a geometria, o que a põe no risco médio.

**Por que o DXF (B10) não está no Lote 1.** A exportação de imagem fica dividida em duas entradas:
- **PNG/JPEG (B02, Lote 1):** reaproveita a conversão de SVG para JPEG que já existe (`svgToJpeg`).
- **DXF (B10, Lote 3):** exige um gerador próprio (esforço G).

## 4. Proposta do Lote 1 (aguarda aprovação)
Todos os itens são de risco baixo e nenhum muda o formato do projeto. A ordem sugerida é uma fase por entrada, com um teste novo por fase.

| Fase | Entrada | O que muda | Aceite |
|---|---|---|---|
| L1-A | B01 coleção `f8489ab` | Reimporta a coleção oficial: só `thruleft.elmt` e `thruright.elmt` mudam; regenera os relatórios de comportamento/hardware e o NOTICE | 9 028 importados, 0 falhas; `qet-verify` sem divergências; o diff do índice/shards se limita aos 2 símbolos; projetos com definição embutida não mudam |
| L1-B | B02 PNG/JPEG | Projeto › Exportar imagem da folha (PNG ou JPEG, resolução escolhida), a partir do mesmo SVG da exportação | Imagem do tamanho pedido, sem guias, seleção nem indicadores; teste lê o arquivo baixado |
| L1-C | B03 inserir o último / seletor | `A` repete o último símbolo; `Insert` abre um seletor com busca no cursor; `Enter` repete a última inserção | TAG automática, um passo de desfazer; teclas ignoradas na simulação e em campos de texto; ações no registro |
| L1-D | B04 pastas do usuário | Criar, renomear, excluir pasta; mover símbolo entre pastas (menu e arrastar) | Persistência; o id do símbolo não muda; excluir a pasta não apaga símbolos; pastas antigas abrem |
| L1-E | B05 cabeçalhos e limites | Exibir › Manter cabeçalhos visíveis; Exibir › Limites das células | Só na tela (não entram no SVG, PDF nem na impressão); desligados por padrão |

Ao fim de cada fase:
1. a matriz é atualizada: o item passa a IMPLEMENTADO E TESTADO, com a evidência citada;
2. os documentos gerados são regenerados;
3. roda a suíte completa;
4. é feito commit na branch.

O merge em `main` e a publicação continuam dependendo da sua autorização.

## 5. Testes desta fase
- **`npm run test:paridade`:** 13/13. Inclui:
  - **P11:** cada lacuna está em alguma entrada; uma entrada só cita lacunas; nenhum item é fechado por duas entradas;
  - **P12:** as dependências existem, não formam ciclo e nunca ficam num lote posterior; as 9 lacunas P1 estão nos lotes 1–2; o Lote 1 só tem entradas de risco baixo; nenhuma entrada só de P3 tem lote.
- **Verificação negativa** (manual e revertida): esvaziar uma entrada, criar uma dependência para uma entrada sem lote e tirar o lote de uma dependência fez o teste falhar em P11, P12 e P9.

## 6. Reversão
Reverta o commit da T6-C. Não há mudança no simulador nem no formato do projeto.
