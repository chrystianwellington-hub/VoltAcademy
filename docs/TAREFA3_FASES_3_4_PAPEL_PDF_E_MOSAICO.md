# Tarefa 3 · Fases T3-3/T3-4 — papel de saída do PDF e mosaico

Somente Web. Branch: `feature/pdf-paper-tiling`, criada a partir de `c637c54` (T4-E). Segue a seção 2.4 de `docs/TAREFA3_PROPOSTA_AREA_E_PAPEL.md`, com as recomendações aprovadas (papel guardado em `doc.pdfFmt` e mosaico incluído).

## O que foi feito

### Novo diálogo "Exportar PDF"

| Opção | Valores | Padrão |
|---|---|---|
| Papel | Automático (formato de cada folha), A5, A4, A3, A2, A1, A0, Personalizado (largura × altura, 50–5000 mm) | último usado; sem escolha anterior, automático |
| Orientação | Automática (segue a proporção de cada folha), Retrato, Paisagem | Automática |
| Margens | 0–50 mm, iguais nos quatro lados | 10 mm |
| Escala | Ajustar desenho inteiro à página, Tamanho real (1:1), Mosaico em várias páginas | Ajustar |
| Escala do mosaico | 10–400 % | 100 % |

- **Prévia** ao lado dos campos, para a folha atual:
  - mostra a página com a área imprimível tracejada;
  - no mosaico, mostra a folha com as páginas numeradas sobrepostas;
  - informa o papel, a área imprimível, a escala e o menor texto em mm.
- **Ajustar:** reduz ou amplia proporcionalmente, centraliza, não distorce e nunca corta. Inclui itens que estão fora da moldura.
- **1:1:**
  - Se a folha não couber, o diálogo avisa ("não cabe em 1:1 … e seria cortada") e oferece os botões **Usar papel A2** (o menor papel que serve) e **Usar mosaico 1:1**.
  - Se o PDF for gerado mesmo assim, a página traz um aviso em vermelho. Nada é cortado em silêncio.
  - Com papel automático, a página cresce para caber a folha mais as margens.
- **Mosaico:**
  - A folha, em 1:1 ou na escala escolhida, é dividida em nx × ny páginas, com 10 mm de sobreposição.
  - Cada página tem:
    - marcas de corte nos cantos;
    - marcas tracejadas onde começa a sobreposição com a página vizinha;
    - o rótulo "Folha 1 · página 2/6 · colunas 5–9, linhas A–C · escala 100% · sobreposição 10 mm";
    - a posição no mosaico.
  - A margem mínima é 8 mm, para caber marcas e rótulo.
  - Com papel automático, o mosaico usa A4.
  - O limite é de 48 páginas por folha. Acima disso, Gerar e Imprimir ficam desativados e o motivo aparece.
- **Legibilidade:** o menor texto da folha (TAG, número de condutor, régua, bornes; o cartucho fica de fora) é medido no próprio SVG exportado. Se ficar abaixo de 1,8 mm, aparece:
  - o aviso "textos ficarão com 1 mm … Sugestão: A3, ou mosaico em 9 páginas A5";
  - botões que aplicam cada sugestão.
- **Capa, índice e listas** usam o mesmo papel. Com papel automático, usam o formato da folha 1, como antes. O índice conta as páginas de mosaico de cada folha.
- **Imprimir…** fica no próprio diálogo e usa o mesmo plano de páginas do PDF:
  - `@page` com o tamanho de cada página e margem 0;
  - páginas com tamanhos diferentes viram páginas nomeadas.

### Preferência do projeto (`doc.pdfFmt`)
- Ao gerar ou imprimir, a escolha é salva no projeto. A alteração entra no desfazer.
- **Mudar o papel nunca toca em folha, coordenada, grade, componente, borne, fio ou TAG.** O teste compara o JSON do projeto antes e depois.
- Em Propriedades do projeto, o seletor "Formato do PDF" passou a:
  - mostrar o papel personalizado ou com orientação automática definido no diálogo do PDF;
  - manter margens, escala e mosaico quando só o formato é trocado.
- Sem preferência salva, **Imprimir** (menu e Listas) continua igual à versão anterior.

## Formato de dados
- `kind:'comandos-eletricos'` e `version: 6` não mudaram.
- `doc.pdfFmt` ganhou campos opcionais:

| Campo | Valores |
|---|---|
| `size` | também `'custom'`, com `w` e `h` em mm (50–5000) |
| `orient` | também `'auto'` |
| `margin` | 0–50 mm |
| `mode` | `fit`, `one` ou `tile` |
| `tile` | 10–400 % |

- O formato antigo `{ size, orient }` é lido e gravado igual.
- **Versões anteriores** abrindo um arquivo novo:
  - leem A5–A0 normalmente (`orient:'auto'` vira paisagem);
  - ignoram o papel personalizado (voltam ao automático) e os campos novos.
  - Nada é perdido no desenho.
- A chamada `exportPDF` sem papel de saída mantém os modos da Etapa 4 (`fit`, `keep`, `large`), usados por testes e scripts.

## Limitações conhecidas
- A impressão pelo navegador pode ignorar `@page size` em alguns navegadores. Nesses casos, o PDF continua sendo a saída garantida.
- O papel padrão com 10 mm de margem reduz uma folha A3 em papel A3 para cerca de 93%. Com margem 0 e papel automático, a página sai idêntica à folha.
- O mosaico não acrescenta um mapa de montagem separado. A posição aparece em cada página e na prévia.
- Gerar o PDF continua lento em aparelhos fracos: cada página é convertida em imagem, como antes.

## Testes executados

| Teste | Resultado |
|---|---|
| `npm run test:papel` (novo, `tests/tarefa3-papel-pdf.test.mjs`) | 15/15 |
| `npm test` (cadeia completa) e demais suítes | ver relatório da fase |

O teste novo verifica:
- sanitização e compatibilidade com o formato antigo e com versões anteriores;
- Ajustar em 63 combinações (A5–A0 e personalizado, 3 orientações, margens 0, 10 e 25 mm): proporcional, centralizado e sem corte;
- SVG idêntico com papel automático e margem 0;
- 1:1 com aviso;
- mosaico: contagem de páginas, sobreposição, cobertura, rótulos e marcas;
- PDF real em mosaico, com índice coerente e limite de 48 páginas;
- legibilidade e sugestões;
- diálogo completo, com sugestões clicáveis e download;
- preferência salva, sem alterar o resto do projeto, com desfazer;
- impressão com `@page` igual ao PDF, e impressão antiga inalterada sem preferência;
- Propriedades do projeto preservando margens e escala;
- modo da Etapa 4 inalterado;
- nenhum erro de página.

O teste da Etapa 4 em `tests/simulacao.test.mjs` foi atualizado para o seletor novo (ajustar/1:1/mosaico no lugar de ajustar/manter/formato maior), conferindo os mesmos avisos.

### Não testado (pendente)
- Firefox e Safari.
- Leitor de tela.
- Celular real.
- Impressão física, incluindo a montagem do mosaico em papel.

## Evidências
- `docs/evidencias/tarefa3-papel/t3-pdf-ajustar.png`: papel A5, aviso de legibilidade e sugestões.
- `docs/evidencias/tarefa3-papel/t3-pdf-mosaico.png`: mosaico em A4, com prévia das páginas numeradas.
- `docs/evidencias/tarefa3-papel/t3-pdf-celular.png`: diálogo na largura de celular (emulado).
