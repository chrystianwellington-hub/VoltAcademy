# Tarefa 3 — Proposta: área de trabalho independente do papel do PDF

**Situação: proposta para aprovação. Nenhum código foi alterado.**
Base analisada: branch `feature/sheet-expansion-engine` (Tarefa 1, `268abf5`), que já tem o motor `sheetModel(sh)` e a ampliação por colunas e linhas (`xc`, `xr`).

---

## 1. Modelo atual e quem o usa

### 1.1 Como a geometria é calculada hoje

```
 Campos da folha (projeto, version 6)
 size · orient · w · h · cols · rows · xc · xr · noGrid · noRul · noStamp
          │
          ▼
 sheetBaseDims(sh) ── papel-base em px (4 px = 1 mm): A5…A0 + orientação, ou w×h personalizado
          │
          ▼
 sheetModel(sh)  ◄── fonte única da geometria
   célula  cw = (largura-base − 60) ÷ (cols − xc)      rh = (altura-base − 60) ÷ (rows − xr)
   folha   W  = largura-base + xc·cw                   H  = altura-base + xr·rh
   moldura x0,y0 = 40 px · x1 = W−20 · y1 = H−20 · carimbo 680×84 no canto inferior direito
   colAt(x) / rowAt(y) → coluna e linha da grade
```

O formato do papel (A3, A4…) entra só no início: ele define o **tamanho da célula**. Depois disso, tudo usa W, H, cw e rh. A origem (0,0) e as margens são fixas, e o sistema de coordenadas (4 px por mm) não depende do papel.

O PDF já tem um papel separado: `docFormat()` usa `doc.pdfFmt` (escolhido em "Propriedades do projeto") ou, se não houver, o formato da folha 1.

### 1.2 Quem usa o modelo

| Área | Função | O que usa |
|---|---|---|
| Desenho na tela | `frameSVG`, `sheetSVG` | W, H, moldura, régua (colunas/linhas), carimbo |
| Zoom e enquadrar | `fit()`, `curDims()` | W, H |
| Clique e seleção | `toWorld()` | nada da folha (tela → mundo pelo zoom) |
| Inserir e arrastar | limites de soltar e arrastar (`curDims`) | W, H |
| Colar | limites do colar | W, H |
| Itens fora da folha | `sheetOverflow`, `sheetIssues`, aviso ao reduzir a folha | moldura e carimbo |
| Ampliar/reduzir | `sheetZones`, `sheetResizeCheck` | modelo inteiro |
| Referências | `colOf`, `gridLoc`, referências cruzadas, relatórios | `colAt`, `rowAt` |
| SVG, impressão | `sheetStandaloneSVG`, `printSheetsHTML` | W, H (página = folha) |
| PDF | `sheetPagePlan`, `sheetPage`, `planDocument`, `docFormat` | W, H + papel do documento (ajustar / 1:1 / formato maior) |
| Exportar `.qet` | `qetExportDoc` | cols, rows, cw, rh |
| Importar `.qet` (área protegida) | `qetSheetFmt` | cria folha `custom` w×h a partir da grade QET |
| Diálogos | folha (`sheetDialog`), "Folha atual", avançado | size, orient, w, h, cols, rows |
| Laboratório 2D | prévia | W, H |

Todos passam por `sheetModel` (direto ou por `sheetDims`, `sheetCell`, `sheetGeom`). Por isso a mudança cabe em um ponto só.

---

## 2. Modelo proposto: quatro conceitos separados

```
 ┌──────────────── ÁREA DE TRABALHO (por folha) ────────────────┐
 │ célula: largura × altura (mm)    ← fixa; não muda ao ampliar │
 │ grade:  colunas × linhas         ← cresce com +Coluna/+Linha │
 │ área = margens + colunas·célula × linhas·célula              │
 └───────────────────────────────────────────────────────────────┘
 ┌──────────────── MODELO VISUAL (por folha) ───────────────────┐
 │ moldura · régua horizontal · régua vertical · carimbo · grade│
 │ (só aparência; não mexe em coordenadas)                      │
 └───────────────────────────────────────────────────────────────┘
 ┌──────────────── PAPEL DE SAÍDA (só PDF/impressão) ───────────┐
 │ A5…A0 ou personalizado · orientação auto/retrato/paisagem ·  │
 │ margens · ajustar / 1:1 / mosaico                            │
 └───────────────────────────────────────────────────────────────┘
 Coordenadas do mundo: 4 px = 1 mm, origem fixa (sem mudança)
```

### 2.1 Área de trabalho

Um campo **opcional** novo na folha (formato `version: 6` mantido):

```js
sheet.area = { cw: 33.75, rh: 47 }   // tamanho da célula em mm
```

- **Com `area`:** `sheetModel` calcula cw e rh direto do campo e W = 60 + cols·cw (H igual). `size`/`orient`/`w`/`h` deixam de limitar a área e passam a ser só o "papel sugerido".
- **Sem `area` (todo projeto atual):** cálculo atual, sem nenhuma diferença.
- `cols` e `rows` continuam sendo o tamanho da grade. +Coluna/+Linha só incrementam `cols`/`rows`, e a célula nunca encolhe.
- O usuário define o tamanho inicial (células e grade) num diálogo novo, **"Área de trabalho"**, e depois continua ampliando como na Tarefa 1.
- Atalho no diálogo: "Começar com o tamanho de um papel" (A3, A4…). Ele só preenche células e grade equivalentes; nada fica preso ao papel.
- Limites atuais mantidos: 2 a 60 colunas, 2 a 52 linhas, maior lado até 5000 mm. A célula vai de 10 a 200 mm.

`xc`/`xr` continuam valendo para folhas sem `area` (Tarefa 1). Numa folha com `area` eles não são mais usados para medir. São mantidos e salvos sem alteração, para que versões anteriores ainda entendam o arquivo (ver 3.2).

### 2.2 Grade e coordenadas estáveis

- A origem (0,0) e as margens são fixas, e a área só cresce para a direita e para baixo (já é assim). Ampliar não muda nenhuma coordenada, coluna ou referência.
- **Mudar o tamanho da célula** muda a coluna em que cada componente cai, ou seja, as referências. Isso fica num passo separado e explícito:
  - o diálogo mostra antes quantas referências mudam e quais itens ficariam fora;
  - é bloqueado se algo sair da área;
  - Ctrl+Z desfaz.

### 2.3 Modelo visual

- Hoje existem `noGrid`, `noRul` e `noStamp`. Proposta: dois campos opcionais, `noRulH` (régua das colunas) e `noRulV` (régua das linhas), para mostrar ou ocultar cada referência separadamente. `noRul` continua valendo e equivale aos dois ligados.
- Moldura, régua e carimbo são desenhados a partir da área, nunca do papel. Ao trocar o papel no PDF, eles não se mexem.
- O estilo e o conteúdo do carimbo são a Tarefa 4 (editor de cartucho). Aqui o carimbo só acompanha o canto da área, como hoje.

### 2.4 Papel de saída (PDF e impressão)

Novo diálogo **Exportar PDF**:

| Opção | Valores | Padrão |
|---|---|---|
| Papel | A5, A4, A3, A2, A1, A0, personalizado (largura × altura em mm) | último usado, ou A3 |
| Orientação | Automática (segue a proporção da área) / Retrato / Paisagem | Automática |
| Margens | mm (uma para todos os lados, ou por lado) | 10 mm |
| Escala | **Ajustar desenho inteiro à página** / 1:1 / Mosaico em várias páginas | Ajustar |
| Prévia | miniatura da página com a área imprimível, a escala resultante e a altura do menor texto em mm | — |

- **Ajustar:** proporcional, centralizado, sem distorção, nunca corta. Inclui itens fora da moldura, como já faz hoje.
- **1:1:** se a área não couber, o diálogo avisa e oferece "papel maior" ou "mosaico". Nunca corta em silêncio.
- **Mosaico:** a área em 1:1 (ou numa escala escolhida) é dividida em várias páginas do papel escolhido, com 10 mm de sobreposição, marcas de corte e rótulo "página 2/6 · colunas 5–9, linhas A–C". É viável porque cada página já é um SVG recortado por `viewBox`; o mosaico só gera um recorte por página.
- **Legibilidade:** se a escala deixar o menor texto (TAG, número de condutor, régua) com menos de 1,8 mm de altura, aparece um aviso: "Textos ficarão com 1,2 mm. Sugestão: A2, ou mosaico em 4 páginas A3."
- A escolha é salva no projeto em `doc.pdfFmt`, campo que já existe, ampliado com `orient: 'auto'`, `margin`, `w`/`h` personalizados e o modo. É só preferência de saída: **mudar o papel nunca toca em folha, coordenada, grade, componente, borne, fio ou TAG.**
- Capa, índice, lista de materiais e relatórios usam o mesmo papel escolhido, como já acontece com `docFormat`.
- **Imprimir…** usa o mesmo plano de páginas (`@page` com o papel escolhido), para que impressão e PDF fiquem iguais.

---

## 3. Migração dos projetos existentes

1. **Abrir:** nada é convertido. Uma folha sem `area` usa o cálculo atual (aparência e geometria idênticas, conferidas por teste byte a byte do SVG).
2. **Salvar sem mexer na área:** o arquivo sai igual ao de hoje (nenhum campo novo).
3. **Na primeira vez que o usuário muda a área** (diálogo "Área de trabalho" ou célula), a folha recebe `area` com a célula **atual**, então nada se move. Ao mesmo tempo, `size: 'custom'`, `w`, `h`, `xc: 0` e `xr: 0` são regravados com a área total, para que **versões anteriores** abram com a mesma célula pela fórmula antiga.
   - Única exceção: área acima de 2000 mm de lado, onde versões anteriores limitam o personalizado. Nesse caso abririam menor, mas sem apagar nada.
4. **Reversível:** apagar `area` volta ao cálculo atual. Os campos `size`, `orient`, `w`, `h`, `cols`, `rows`, `xc` e `xr` nunca são removidos.
5. Nenhuma migração em massa e nenhuma limpeza de armazenamento local.

---

## 4. Abrir, salvar, importar e exportar

| Operação | Comportamento |
|---|---|
| Abrir projeto antigo | Idêntico ao atual (sem `area`) |
| Salvar | Inclui `area`, `noRulH` e `noRulV` só se usados; `pdfFmt` só se o usuário escolheu papel |
| Arquivo novo numa versão antiga | Abre com a mesma célula e grade, pela regra do item 3.3 (limite de 2000 mm) |
| Exportar `.qet` | Grade QET = `cols`/`rows` e colsize/rowsize = célula. O QElectroTech não tem "papel", então o modelo novo encaixa direto, sem perda |
| Importar `.qet` | **Sem mudança nesta tarefa (área protegida).** Continua criando folha `custom` w×h equivalente à grade QET, que já funciona como área. Converter direto para `area` (célula exata do QET, sem arredondar para mm) fica como proposta separada, para sua decisão |
| SVG da folha | Do tamanho da área (como hoje) |
| PDF / imprimir | Pelo papel de saída (seção 2.4) |

---

## 5. Impacto por área

| Área | Impacto | Como fica |
|---|---|---|
| Zoom e Enquadrar | Nenhuma mudança de código | Usam W e H do modelo |
| Clique e seleção | Nenhum | `toWorld` não depende da folha |
| Inserir e arrastar | Nenhum | Limites vêm de W e H do modelo |
| Referências cruzadas e relatórios | Só ao mudar a célula (passo explícito com prévia, 2.2) | `colAt`/`rowAt` vêm da célula fixa |
| Carimbo | Acompanha o canto inferior direito da área | Igual à Tarefa 1 |
| Régua | Opções novas H e V | Desenho em `frameSVG` |
| SVG | Nenhum | Tamanho da área |
| PDF | Diálogo e plano de página novos | Substitui `PDF_FITS` por papel, orientação, margens e escala; o modo atual "Formato da folha ou maior" vira "1:1 com papel automático" |
| Impressão | Passa a seguir o papel escolhido | Mesmo plano do PDF |
| `.qet` | Exportação igual; importação inalterada | — |
| CLP, Ladder, HMI, motor elétrico, Android | Nenhum | Não tocados |

---

## 6. Riscos e como reduzi-los

| Risco | Mitigação |
|---|---|
| Duas fórmulas de geometria (com e sem `area`) | Ficam numa função só (`sheetModel`), com teste de equivalência: para toda folha antiga, área recém-criada pela migração = geometria antiga |
| Versão antiga abrindo arquivo novo | Regravar `custom`/`w`/`h`/`xc`/`xr` coerentes (3.3); teste lendo o arquivo novo com a fórmula antiga |
| Mudar a célula altera referências | Passo explícito com prévia e bloqueio; Ctrl+Z |
| PDF grande (mosaico, A0) pesado | Limite de páginas no mosaico (ex.: 48) com aviso; a qualidade (dpi) já existe |
| Textos ilegíveis no "Ajustar" | Aviso com sugestão de papel ou mosaico |
| Impressão do navegador ignora `@page size` em alguns navegadores | Documentar; o PDF continua sendo a saída garantida |

---

## 7. Testes planejados

- **Área:** pequena (4×2) e grande (60×52); muitas colunas e linhas; célula personalizada; ampliar e reduzir sem encolher a célula; limites.
- **Equivalência:** todos os exemplos e as folhas A5–A0 retrato/paisagem com e sem ampliação têm o mesmo SVG antes e depois (sem `area`); migração para `area` não move nada.
- **PDF:**
  - A5–A0 e personalizado, as três orientações, margens 0/10/25 mm;
  - ajustar: proporcional, centralizado, sem corte;
  - 1:1 com aviso;
  - mosaico com contagem de páginas e sobreposição;
  - aviso de legibilidade;
  - trocar o papel não altera o projeto (JSON idêntico).
- **Conteúdo:** textos, carimbo, símbolos, referências cruzadas, réguas H e V, grade.
- **Persistência:** salvar e reabrir; abrir arquivo novo com a fórmula antiga.
- **`.qet`:** exportar e reimportar; validação dos 69 projetos de referência.
- **SVG e impressão:** tamanhos e páginas.
- **Regressão:** `npm test` completo, baselines, `test:web`, lint.

---

## 8. Plano de execução (após aprovação)

Branch `feature/workspace-paper`, a partir da Tarefa 1. Cada fase tem testes próprios e pode parar para revisão:

1. **Modelo:** `area` em `sheetModel`, migração preguiçosa, diálogo "Área de trabalho". Sem mudança visual em projetos antigos.
2. **Modelo visual:** réguas H e V.
3. **PDF:** novo diálogo (papel, orientação, margens, ajustar/1:1, prévia, legibilidade); impressão pelo mesmo plano.
4. **Mosaico** em várias páginas.

## 9. Decisões para o proprietário

1. **Base:** fazer a Tarefa 3 em cima da Tarefa 1 (recomendado; a Tarefa 1 precisaria ser integrada antes ou junto)?
2. **Papel escolhido:** guardar no projeto, em `doc.pdfFmt` (recomendado; já existe), ou só no navegador?
3. **Célula padrão de folhas novas:** igual à A3 atual, 33,75 × 47 mm em 12×6 (recomendado, para os desenhos novos parecerem com os atuais), ou valores redondos (ex.: 35 × 45 mm)?
4. **Importação `.qet`:** manter como está (recomendado nesta tarefa) ou autorizar mudança na área protegida para usar a célula exata do QET?
5. **Mosaico:** incluir já (fase 4) ou deixar para depois?
