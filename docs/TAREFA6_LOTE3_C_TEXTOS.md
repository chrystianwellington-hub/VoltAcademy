# Tarefa 6 · Lote 3 · L3-C — textos dinâmicos no diagrama (B11, A10.02 e A10.08)

Somente Web, branch `feature/parity-audit`. O formato do projeto não muda: os textos já eram preservados no bloco `<dynamic_texts>` guardado em `c.qx.x` (Etapa 7) e agora também são desenhados.

## Comportamento de referência (QElectroTech, só o comportamento)
Um elemento do QET pode ter textos dinâmicos além da etiqueta:
- texto livre (`UserText`);
- informação do elemento (`ElementInfo`, por exemplo `manufacturer`);
- texto composto (`CompositeText`) com `%{variável}`.

Cada texto tem posição relativa ao elemento, rotação, fonte e cor. As variáveis do projeto e da folha também valem nesses textos.

## Entrega
- `dynTextsOf(c)` lê os `dynamic_elmt_text` do bloco preservado, com cache por bloco. Ignora os que estão dentro de `texts_group` e devolve `{from, val, x, y, rot, size, color}`:
  - tamanho = campo 1 da fonte, limitado a 2–72;
  - cor só no formato `#rrggbb`.
- `dynTextValue(r, c, d, folha)` resolve o valor:
  - informação: `label` = TAG, depois `c.qinfo`, depois a definição do símbolo;
  - se a informação estiver vazia, usa as variáveis de `tbVars` (projeto e folha);
  - composto: substitui cada `%{k}` pela mesma regra.
- `dynTextsSVG` desenha com `qetText`, a mesma função das TAGs QET. Por isso o texto fica horizontal e não espelhado em elemento girado ou espelhado (`qetUpright`). O grupo é `<g class="dyntx">`.
- `sheetSVG` acrescenta os textos depois dos selos do modo visual. A tela, o SVG exportado, a imagem e o PDF usam a mesma folha.
- Exibir › "Textos dinâmicos dos elementos" (ação `view.dyntext`, preferência `va.ws.prefs.dynOff`) oculta os textos **só na tela**. A exportação sempre os inclui.
- O valor passa por `esc` (texto com marcação aparece como texto). Um bloco XML inválido é ignorado.

## Limitações (registradas na matriz)
- O texto fica onde o QET o colocou: não há desvio automático de condutores. O critério da proposta "textos fora dos fios" **não** foi implementado como regra de colisão.
- Grupos de textos (`texts_group`) não são desenhados.
- Não há editor de textos dinâmicos no diagrama. A edição continua no editor avançado (Etapa 8), e o resultado é desenhado.

## Testes — `tests/tarefa6-l3c-textos.test.mjs` (11/11)
| Teste | O que prova |
|---|---|
| D1 | os 27 exemplos não ganham textos (projetos sem textos dinâmicos ficam idênticos) |
| D2 | texto livre, informação e composto desenhados com os valores certos |
| D3 | `%{projecttitle}`, `%{folio-id}` e variável de projeto; variável inexistente fica vazia |
| D4 | posição relativa e cor como no QET |
| D5 | elemento girado 90°/270° e girado+espelhado: texto horizontal e não espelhado |
| D6 | SVG exportado e folha do PDF/imagem iguais à tela |
| D7 | a opção do menu Exibir oculta só na tela |
| D8 | modos Técnico, Didático e Simulação: textos presentes, traçado igual |
| D9 | mudar a TAG atualiza `%{label}`; ida e volta `.qet` preserva os textos |
| D10 | texto com marcação aparece como texto; bloco inválido ignorado |
| D11 | nenhum erro de página |
