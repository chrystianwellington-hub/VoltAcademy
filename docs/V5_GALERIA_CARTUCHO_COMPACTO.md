# V5 — Galeria de modelos: cartucho "Compacto" (TITLEBLOCK_EDITOR_REPORT)

- **Branch:** `feature/v5-autofit-ihm`. Somente Web.
- **Diagnóstico (baseline V5):** a galeria da Tarefa 4 já tinha técnico simples, moldura com referências, faixa inferior, faixa lateral, com logotipo e personalizado (editor T4-D). Faltava o **compacto** pedido no escopo.
- **Alteração:** novo modelo de grade `va-compacto` (1 linha de 12 mm: TÍTULO DA FOLHA `%{title}` em negrito · FOLHA `%{folio-id} / %{folio-total}` · REV `%{indexrev}`) e entrada "Compacto" em Modelos de folha (`tbBox` 120 × 12 mm no canto inferior direito). Galeria com 8 modelos.
- **Compatibilidade:** nenhum projeto existente muda; o modelo só é usado quando escolhido. Exporta e reimporta `.titleblock` com a mesma grade (sem célula de logotipo, portanto sem logotipo embutido — comportamento correto do exportador).
- **Testes:** `tarefa4b-modelos-cartucho` 15/15 (G1 espera 8 modelos; R1 5 modelos de grade); `tarefa4e-titleblock-qet` 15/15 (W1 passa a cobrir os 5 modelos e aceita modelo sem célula de logotipo); `tarefa4d-editor-cartucho` 30/30.
- **Reversão:** `git revert` do commit; projetos que escolheram o Compacto continuam abrindo igual, porque o modelo é copiado para o projeto (`d.tbt`) ao ser aplicado.
