# Tarefa 4 · Fase E — `.titleblock` e modelos de cartucho no `.qet`

Somente Web. Branch: `feature/titleblock-qet` (criada a partir de `d550c3d`, T4-D).

## O que foi feito

### Arquivo `.titleblock`
- O Editor de cartucho tem dois botões novos: **Abrir .titleblock…** e **Exportar .titleblock**.
- **Abrir:**
  - lê a grade (`cols`/`rows` em px, `t%` e `r%`);
  - lê campos com valor, rótulo, alinhamento, tamanho da fonte e mescla (`rowspan`/`colspan`);
  - lê os logotipos (SVG em XML ou imagem em base64) e as informações do modelo.
  - Traduções são escolhidas na ordem pt_BR → pt → en → primeira. Variáveis no formato antigo (`%author`) viram `%{author}`.
  - O modelo entra como uma cópia nova. Só fica no projeto depois de "Salvar".
- **Exportar** gera um `.titleblock` com:
  - colunas em mm (escritas como px) ou em percentual;
  - campos com traduções pt_BR e en;
  - logotipos embutidos, e o logotipo do projeto quando o modelo usa a célula "logotipo do projeto".
- **Segurança:**
  - o leitor XML bloqueia DOCTYPE e ENTITY;
  - de SVGs são removidos scripts, `foreignObject`, mídia, atributos `on*`, links externos e `url(...)` externos;
  - imagens passam pela mesma validação do restante do app;
  - nomes reservados como `__proto__` são rejeitados;
  - limites: arquivo de até 10 MB, até 8 logotipos, até 20 colunas e até 40 linhas.

### Projeto `.qet`
- **Importação** (decisão 3 aprovada: leitura apenas, nada do que é preservado foi alterado):
  - os modelos embutidos em `<titleblocktemplates>` (até 24) viram modelos do projeto, com id `qet-<nome>`;
  - cada folha que usa um modelo embutido mostrado embaixo passa a desenhar o cartucho QET de forma nativa, numa faixa inferior de 170 × 21 mm;
  - as `<properties>` do diagrama viram variáveis da folha, e as do projeto viram variáveis do projeto.
- **Exportação:**
  - Modelo importado e não alterado: o XML original é mantido byte a byte, reconhecido por um hash guardado no campo opcional `qh`.
  - Modelo alterado: é substituído no lugar, mantendo o nome e sem duplicar.
  - Modelo criado no VoltAcademy: é acrescentado como `voltacademy-<id>`.
  - Cada folha com modelo recebe `titleblocktemplate`, `titleblocktemplateCollection="embedded"` e `displayAt="bottom"`.
  - Folhas com o carimbo clássico continuam a exportar `default`, sem nenhum bloco novo.
- **Duplicar ou "Salvar como"** um modelo importado remove o vínculo com o QET (`qet`/`qh`), então a cópia é exportada com nome próprio.

### Variáveis de compatibilidade QET
- `%{filename}`, `%{projectpath}`, `%{projectfilename}`, `%{saveddate}`, `%{version}`, `%{previous-folio-num}` e `%{next-folio-num}` passam a ser conhecidas.
- Por enquanto todas ficam vazias, o que evita o aviso de "variável sem valor".

## Formato de dados
- `kind:'comandos-eletricos'` e `version: 6` não mudaram.
- Só há campos opcionais novos:

| Campo | Limite |
|---|---|
| `tpl.qet` | nome QET, até 120 caracteres |
| `tpl.qh` | hash, `[0-9a-z]{1,16}` |
| `cell.name` | nome do campo QET, até 40 caracteres |

- O limite de linhas do modelo subiu de 30 para 40 (`TB_MAXR`), por causa de modelos QET reais.
- Projetos sem esses campos se comportam como antes.

## Limitações conhecidas
- Negrito não existe no formato QET e se perde ao exportar `.titleblock`. O editor avisa.
- Linhas de altura flexível são exportadas com 10 mm fixos.
- O tamanho da fonte é arredondado para pontos inteiros.
- Algumas folhas continuam com o carimbo clássico do VoltAcademy:
  - folhas com `displayAt="right"` (cartucho lateral do QET);
  - folhas que usam modelos das coleções `common` ou `custom`, que não vêm dentro do arquivo.
- O cartucho QET é encaixado na faixa inferior de 84 px. Modelos muito altos, como capas, ficam pequenos.
- Variáveis personalizadas do QET sem valor aparecem cruas no desenho, com aviso.

## Testes executados (todos aprovados)

| Teste | Resultado |
|---|---|
| `npm test` (cadeia completa) | 709/709 · E6 17/17 · E7 17/17 · E8 13/13 · Ampliação 41/41 · Área 20/20 · Grade 16/16 · Modelos 15/15 · Variáveis 12/12 · Editor 30/30 · **T4-E 15/15** |
| `npm run test:titleblock` | 15/15 |
| `test:baseline` | 141/141 |
| `test:eletrica` | 32/32 e 15/15 |
| `test:qet` | 9/9 |
| `test:web`, `lint`, `qet:e6` | OK |

O teste novo é `tests/tarefa4e-titleblock-qet.test.mjs` e usa apenas um `.titleblock` sintético original. Ele verifica:
- leitura, variáveis antigas, logotipos, rejeição de SVG malicioso e de `__proto__`;
- ida e volta dos 4 modelos nativos;
- importação, salvamento e exportação pelo editor;
- exportação `.qet` com o modelo embutido;
- importação com desenho nativo e variáveis da folha;
- modelo inalterado preservado byte a byte, e modelo editado substituído sem duplicar;
- Duplicar removendo o vínculo, folha clássica exportando `default`, e nenhum erro de página.

### Validação com o acervo QET de referência
Foi feita fora do repositório, sem copiar arquivos de terceiros.

| Validação | Resultado |
|---|---|
| `qet-validate` | 69 importados, 69 com ida e volta igual, 69 com preservação igual, nenhum erro de página |
| Arquivos `.titleblock` do QET | 13/13 com ida e volta equivalente no desenho |
| Projetos `.qet` com modelos embutidos | 14 projetos, 18 modelos; 97 de 116 folhas desenhadas de forma nativa (as demais usam `right`, `common` ou `custom`) |
| Hash estável | 14/14 |
| Edição substitui sem duplicar | 14/14 |

### Não testado (pendente)
- Firefox e Safari.
- Leitor de tela.
- Celular real.
- Impressão física.
- Abrir os arquivos exportados no QElectroTech real.

## Evidência
- `docs/evidencias/tarefa4e-titleblock/t4e-abrir-titleblock.png`: o editor depois de abrir o `.titleblock` sintético do teste. Mostra o logotipo PNG e a mensagem de que o logotipo `__proto__` foi rejeitado.

## Licença
- Implementação feita em sala limpa, a partir só do formato de dados. Nenhum código GPL do QElectroTech foi copiado.
- Nenhum `.titleblock` ou `.qet` de terceiros foi adicionado ao repositório.
