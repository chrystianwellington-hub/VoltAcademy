# Tarefa 6 · Lote 3 · L3-0 — teste de enquadramento estável

Somente Web, branch `feature/parity-audit`. **O app não muda.** Só muda `tests/etapa1-ampliacao-folha.test.mjs`.

## Sintoma
O teste G1 ("enquadrar usa a folha ampliada") falhava em cerca de 1 de cada 3 execuções. Na falha, a altura da área de desenho na medição era cerca de 61 px maior do que no cálculo do enquadramento.

## Causa
- O **Modo Foco** recolhe a navegação inferior (`#bnav`, ~71 px) 3 s depois de o diagrama abrir. A transição dura 400 ms.
- `fit()` usa o tamanho da área naquele instante. O redimensionamento da janela refaz o enquadramento, mas a mudança só da área não refaz.
- Quando o enquadramento do teste caía perto dos 3 s, a medição pegava a área já maior e a folha aparecia descentralizada (ainda inteira na tela).

## Correção (teste)
- Antes do bloco G, o teste recolhe a navegação e a abre de novo pelo botão `#navToggle`. Abrir pelo botão é um override manual e cancela o temporizador do Modo Foco.
- Depois de cada mudança e do enquadramento, um `settle()` espera a altura de `#cv` ficar igual em 4 leituras seguidas, com 50 ms entre elas, em vez do `waitForTimeout(120)` fixo.

## Alternativa testada e descartada (app)
- Foi implementada uma correção no app: se a vista ainda era a do último "Enquadrar", a mudança de tamanho da área refazia o enquadramento.
- Ela funcionou para o G1, mas **quebrou** `tests/simulacao.test.mjs` (menu de contexto do condutor): o recolhimento automático passou a mover o desenho sob o mouse entre a leitura da posição e o clique.
- Para um usuário isso é pior do que o efeito original, em que a folha só fica ~35 px fora do centro e continua inteira. Por isso a mudança foi revertida.
- Se o proprietário quiser o recentramento, o caminho é fazê-lo só quando o usuário não estiver interagindo. Isso ficaria como item separado.

## Verificação
- `tests/etapa1-ampliacao-folha.test.mjs`: 41/41 em **10 execuções seguidas**.
- `npm test` completo: código de saída 0; os 28 arquivos rodaram (simulação 709/709).
- lint OK. O app e o `dist/` não mudaram, então `test:qet` (9/9) e `test:baseline` (141/141) valem do mesmo código da L2-D.
