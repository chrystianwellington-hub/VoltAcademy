# Tarefa 4 · Fase T4-C — Cliente, metadados por folha e prévia do cartucho

Branch `feature/titleblock-vars`, criada a partir de `feature/titleblock-models` (T4-B). Somente Web; sem APK.

## O que mudou

**Cliente e nº do desenho no cartucho.** Esses campos já existiam em "Propriedades do projeto" (`doc.meta.client`, `doc.meta.drawing`). Agora alimentam as variáveis `%{client}` e `%{drawing}`. Em T4-B, `%{client}` lia um campo inexistente; isso foi corrigido.

**Metadados por folha.** Em "Propriedades da folha" há dois campos novos: **Instalação da folha (=)** e **Localização da folha (+)**.
- Quando preenchidos, têm prioridade sobre os do projeto no cartucho clássico e nos modelos (`%{plant}`, `%{locmach}`).
- O `.qet` passa a exportá-los por folha (`plant`/`locmach` do `<diagram>`), como no QElectroTech.
- Revisão, autor, data, numeração, descrição e variáveis da folha já existiam e continuam iguais.

**Prévia ao vivo** em "Propriedades da folha" e em "Propriedades do projeto":
- O cartucho da folha aparece desenhado pelo mesmo renderizador, com os valores que estão sendo digitados.
- Isso vale para projeto, empresa, título, descrição, autor, datas, revisão (inclusive "+ Nova revisão"), numeração, instalação, localização, cliente, variáveis e posição/modelo do cartucho.
- Nada é alterado até Salvar; Cancelar não muda nada.
- A tabela **Variáveis do cartucho** lista as 15 variáveis embutidas mais as variáveis personalizadas da folha e do projeto. Para cada uma mostra a origem e o valor atual, e destaca as que o modelo da folha usa.
- Uma variável usada no modelo e sem valor gera um aviso. Ela aparece como está escrita (`%{nome}`), sem quebrar nada.

| Variável | Origem |
|---|---|
| `%{projecttitle}` | nome do projeto |
| `%{title}` | título da folha |
| `%{description}` | descrição da folha (ou do projeto) |
| `%{author}` | autor da folha (ou do projeto) |
| `%{company}` | empresa |
| `%{client}` | cliente (Propriedades do projeto) |
| `%{drawing}` | nº do desenho (Propriedades do projeto) |
| `%{date}` | data da folha (ou do projeto) |
| `%{folio}` · `%{folio-id}` · `%{folio-total}` | numeração · posição · total de folhas |
| `%{indexrev}` | revisão da folha ou a última do projeto |
| `%{plant}` · `%{locmach}` | instalação / localização da folha ou do projeto |
| `%{format}` | formato / área da folha |
| `%{qualquer}` | variáveis da folha e do projeto (a da folha tem prioridade) |

## Compatibilidade

- Campos novos opcionais `sheet.plant` e `sheet.loc` (até 40 caracteres, sem `< > " ' \``); `version: 6` mantida.
- Projetos sem esses campos desenham idêntico (teste A1, byte a byte contra `268abf5`).
- A importação `.qet` não mudou (área protegida). A exportação só acrescenta o valor da folha quando ele existe.

## Testes executados (todos com exit 0)

| Comando | Resultado |
|---|---|
| `npm test` | 709/709 · E6 17/17 · E7 17/17 · E8 13/13 · Ampliação 41/41 · Área 20/20 · Grade 16/16 · Modelos 15/15 · **Variáveis 12/12** |
| `test:baseline` · `test:eletrica` · `test:qet` | 141/141 · 32/32 e 15/15 · 9/9 |
| `test:web`, `lint`, `qet:e6` | OK |
| `qet-validate` (69 projetos) | 69 importados, ida e volta 69, preservação 69 |

`tests/tarefa4c-variaveis-cartucho.test.mjs` cobre:
- variáveis do projeto;
- prévia ao vivo; a prévia não altera o projeto; cancelar não altera nada;
- salvar, sanitização, cartucho e `.qet` por folha; desfazer;
- cartucho clássico com metadados da folha;
- prévia em Propriedades do projeto com cliente e nova revisão;
- variável desconhecida e variável personalizada; salvar e reabrir.

Não testados: Firefox, Safari, leitor de tela, celular e impressão física. Evidência: `docs/evidencias/tarefa4c-variaveis/t4c-previa-folha.png`.

## Próximas fases

- **T4-D:** editor de cartucho.
- **T4-E:** `.titleblock` e exportação `.qet` dos modelos.
- **T3-3/T3-4:** papel do PDF e mosaico.

## Reversão

`git revert` do commit desta fase. `plant`/`loc` da folha são ignorados pelas versões anteriores.
