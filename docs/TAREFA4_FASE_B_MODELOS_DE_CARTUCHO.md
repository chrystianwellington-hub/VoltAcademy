# Tarefa 4 · Fase T4-B — Modelos de cartucho, galeria e troca de modelo

Branch `feature/titleblock-models`, criada a partir de `feature/sheet-grid-props` (T4-A). Somente Web; sem APK.

## O que mudou

**Modelos de cartucho nativos.** Um único renderizador (`tbRenderSVG`) desenha o cartucho a partir de um modelo em grade. Ele é usado na tela, no SVG, no PDF, na impressão e nas miniaturas da galeria.

O formato é próprio do VoltAcademy. Do QElectroTech veio só o comportamento observado (colunas fixas, % do total ou % do restante; células com rótulo, valor e mescla; variáveis `%{…}`), sem copiar código.

```
doc.tbt = { "<id>": { name, info,
  cols:  [{ w, u: 'mm' | 't%' | 'r%' }],        // largura fixa, % do total, % do restante
  rows:  [mm, …],                                // 0 = linha flexível (ocupa o que sobra)
  cells: [{ r, c, rs, cs, kind: 'text'|'logo'|'empty', label, showLabel, value, ha, va, fs, bold }] } }
sheet.tb = "<id>"                                 // sem tb = cartucho clássico (desenho idêntico ao anterior)
```

- O texto é reduzido até caber na célula. Uma célula pequena demais para texto legível fica vazia; o texto nunca estoura.
- O logotipo do projeto entra nas células `logo`. Sem logotipo, aparece "VOLT ACADEMY".

**Variáveis**, resolvidas na hora de desenhar (mudar o projeto ou a folha atualiza o cartucho):

| Variáveis | Conteúdo |
|---|---|
| `%{projecttitle}`, `%{title}`, `%{description}` | projeto, título da folha, descrição |
| `%{author}`, `%{company}`, `%{client}` | autor, empresa, cliente |
| `%{date}` | data |
| `%{folio}`, `%{folio-id}`, `%{folio-total}` | numeração, número e total de folhas |
| `%{indexrev}` | revisão |
| `%{plant}`, `%{locmach}`, `%{format}` | instalação, localização, formato |
| `%{nome}` | variáveis da folha e do projeto |

O campo `client` ainda não tem tela de edição; ela entra na fase T4-C, junto com a prévia dos valores.

**Galeria no "Novo projeto"** (miniaturas reais desenhadas pelo mesmo renderizador):

| Modelo | O que traz |
|---|---|
| VoltAcademy padrão | igual ao anterior; nenhum campo novo no arquivo |
| Técnico simples | só a moldura |
| Moldura e réguas | réguas, sem cartucho |
| Cartucho inferior | faixa na largura toda, com empresa, descrição, revisão e instalação |
| Cartucho lateral | coluna à direita, régua vertical oculta |
| Com logotipo | logotipo em destaque |
| Personalizado | cópia editável do padrão em grade (o editor completo é a fase T4-D) |

O modelo não escolhe o papel do PDF. Ao usar um modelo embutido, uma cópia dele vai para o projeto (`doc.tbt`), e o arquivo abre igual em outro computador.

**Trocar modelo numa folha existente.** Acesso pelo botão "Modelo…" no painel "Folha atual", ou pelo menu de contexto da folha → "Modelo da folha…".
- O diálogo mostra o modelo atual. Dá para aplicar só nesta folha ou em todas.
- Área, grade, componentes, fios e referências não mudam.
- Se o cartucho novo cobrir itens, nada é alterado e o diálogo explica o motivo.
- Ctrl+Z desfaz.

**Mesclar projeto** traz os modelos de cartucho do outro projeto. Se houver o mesmo id com conteúdo diferente, o modelo importado é renomeado (ex.: `custom-2-2`).

## Compatibilidade

- `version: 6` mantida. Os campos novos são opcionais: `doc.tbt` e `sheet.tb`.
- Projetos sem esses campos desenham idêntico: o teste A1 da T3-1 continua byte a byte igual a `268abf5`.
- Versões anteriores ignoram `tb`/`tbt` e mostram o cartucho clássico, sem perder dados.
- Sanitização de `doc.tbt`:
  - até 24 modelos, ids `[A-Za-z0-9_-]`, até 20 colunas, 30 linhas e 120 células;
  - texto sem `< > " ' \``;
  - unidades e limites corrigidos; células fora da grade descartadas.
- `.qet`: a exportação continua com `titleblocktemplate="default"`. Exportar o modelo nativo como modelo embutido do `.qet` é a fase T4-E. A importação (área protegida) não foi alterada.
- Correção feita durante a fase: o CSS das miniaturas usa seletores por atributo, para não entrar no CSS embutido do SVG exportado.

## Testes executados (todos com exit 0)

| Comando | Resultado |
|---|---|
| `npm test` | 709/709 · E6 17/17 · E7 17/17 · E8 13/13 · Ampliação 41/41 · Área 20/20 · Grade 16/16 · **Modelos 15/15** |
| `test:baseline` · `test:eletrica` · `test:qet` | 141/141 · 32/32 e 15/15 · 9/9 |
| `test:web`, `lint`, `qet:e6` | OK |
| `qet-validate` (69 projetos) | 69 importados, ida e volta 69, preservação 69 |

`tests/tarefa4b-modelos-cartucho.test.mjs` cobre:
- galeria com 7 modelos e criação de projeto com o modelo lateral;
- modelo padrão sem campos novos;
- layout exato em 4 tamanhos de caixa;
- texto longo sempre dentro da célula;
- variáveis atualizando;
- troca de modelo, desfazer e bloqueio;
- "Personalizado" independente;
- salvar e reabrir; sanitização contra injeção; mesclar;
- SVG/PDF em A4 e A0 e `.qet` válido.

Não testados: Firefox, Safari, leitor de tela, celular e impressão física. Evidências: `docs/evidencias/tarefa4b-modelos/`.

## Próximas fases

- **T4-C:** cliente e metadados por folha, prévia dos valores resolvidos.
- **T4-D:** editor de cartucho.
- **T4-E:** `.titleblock` e exportação `.qet` dos modelos.
- **T3-3/T3-4:** papel do PDF e mosaico.

## Reversão

`git revert` do commit desta fase. Projetos com `tb`/`tbt` abrem com o cartucho clássico.
