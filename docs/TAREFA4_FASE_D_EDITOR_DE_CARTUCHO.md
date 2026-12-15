# Tarefa 4 · Fase T4-D — Editor de cartucho

Branch `feature/titleblock-editor`, criada a partir de `feature/titleblock-vars` (T4-C). Somente Web; sem APK.

## Como abrir

- Painel **Folha atual** → **Editor de cartucho…**
- **Modelo…** (galeria da folha) → **Editor de cartucho…**
- Ação registrada `sheet.tbedit` ("Editor de cartucho…"), disponível no menu e no menu de contexto da folha.

O editor não abre com a simulação rodando.

Ao abrir, o editor carrega o modelo da folha atual:
- **Modelo do projeto:** edita esse modelo.
- **Modelo VoltAcademy:** edita uma cópia.
- **Cartucho clássico:** começa da grade equivalente ("Personalizado").

## Funções

| Grupo | O que faz |
|---|---|
| Arquivo | **Novo** (grade em branco 3×2), **Abrir** (modelos do projeto, modelos VoltAcademy e biblioteca deste navegador), **Salvar** (Ctrl+S), **Salvar como…**, **Duplicar** (cópia no projeto, nome "(cópia)"), **Salvar na biblioteca** |
| Edição | **Desfazer/Refazer** (Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z, até 100 passos). **Recortar/Copiar/Colar** (Ctrl+X/C/V): só conteúdo e formatação; uma célula copiada pode ser colada em várias. **Limpar** (Delete) |
| Grade | **+ Linha acima/abaixo**, **− Linha**, **+ Coluna à esq./dir.**, **− Coluna**, **Mesclar**, **Dividir** |
| Visualização | Zoom **− / +**, **Enquadrar**, **1:1** (resetar), **Escala real** (1 mm do cartucho = 1 mm de CSS na tela; aproximado, depende do monitor). Tamanho da prévia em mm (inicia com o cartucho da folha). Opção **Mostrar as variáveis** em vez dos valores |
| Célula | Tipo (texto, logotipo, vazia), rótulo, mostrar rótulo, valor com **Inserir variável** (as 15 embutidas mais as personalizadas, inseridas no cursor), alinhamento horizontal e vertical, fonte, negrito. A formatação vale para todas as células selecionadas |
| Dimensões | Largura das colunas selecionadas (mm, % do total, % do restante). Altura das linhas (mm; 0 = flexível) |
| Modelo | Nome e descrição. Mostra em quantas folhas o modelo é usado |
| Logotipos | Até 8 imagens próprias do modelo (PNG/JPG/SVG/WebP até 4 MB, convertidas para PNG). Podem ser renomeadas e removidas. Sem imagem própria, a célula usa o logotipo do projeto |
| Verificação | Avisa variável sem valor, texto cortado com reticências e célula pequena demais para texto. Usa a mesma regra de encaixe do desenho da folha |

## Seleção e teclado

- **Clique** seleciona uma célula; **Shift+clique** estende a seleção.
- **Setas** andam entre células; **Shift+setas** estendem a seleção.
- **Duplo clique** vai para o campo Valor.
- A seleção é sempre retangular e nunca corta uma célula mesclada.
- Os atalhos ficam dentro do editor: Delete, setas e Ctrl+Z não chegam ao diagrama por trás da janela.

## Salvar e proteção de dados

- **Salvar** grava o modelo saneado em `doc.tbt[id]`. Um modelo novo recebe o id `custom-n`.
- Com **Usar este modelo na folha atual ao salvar** marcado, a folha passa a usar o modelo.
- Cada salvamento é **um passo** de desfazer do projeto.
- Folhas que usam o mesmo modelo são atualizadas juntas.
- O tamanho e a posição do cartucho não mudam, então nada no desenho fica coberto.
- **Alterações não salvas:** Esc, clique fora, Fechar, Novo e Abrir pedem para repetir a ação antes de descartar.
- **Projeto intocado:** até salvar, o projeto não muda. O formato continua `kind:'comandos-eletricos'`, `version: 6`.
- **Campos novos (opcionais):** `tpl.logos {nome: dataURL}` e `cell.logo`. Projetos sem eles ficam idênticos.
- **Saneamento:** limite de 8 imagens e 8 MB por modelo. Só são aceitas imagens `data:image/...;base64` seguras. Nomes como `__proto__`/`constructor`/`prototype` são recusados, e uma célula só guarda um logotipo que existe.
- **Biblioteca:** fica na chave nova `va.tb.user` do localStorage, com até 24 modelos e tratamento de falta de espaço. Nenhum dado existente é apagado.

## Operações (puras, expostas em `window.__va` para testes)

`tbNormalize` (cada posição coberta por exatamente uma célula), `tbExpand`, `tbCellAt`, `tbCellsIn`, `tbInsRow`/`tbDelRow`, `tbInsCol`/`tbDelCol` (spans que atravessam são ajustados), `tbMerge` (fica o conteúdo da primeira célula preenchida), `tbSplit`, `tbCopy`/`tbPaste`/`tbClear`, `tbCheck`, `tbLib`/`tbLibSave`, `tbLogoOf`.

Limites: 30 linhas, 20 colunas, 120 células, 24 modelos por projeto.

## Origem

- O comportamento foi inspirado no editor de modelos de cartucho do QElectroTech: grade com mesclagem, variáveis `%{…}`, logotipos e pré-visualização.
- A implementação é própria, sem copiar nem adaptar código GPL.
- O formato do modelo é o nativo do VoltAcademy (T4-B). A importação e exportação `.titleblock` ficam para a T4-E.

## Testes

`npm run test:editor` → `tests/tarefa4d-editor-cartucho.test.mjs`: **30/30**. O teste também entrou em `npm test`.

- Operações:
  - inserir/remover com spans;
  - limites;
  - mesclar/dividir;
  - 300 operações aleatórias mantendo a grade íntegra;
  - colar/limpar só conteúdo.
- Saneamento de logotipos.
- Interface:
  - abrir;
  - seleção;
  - mesclar pelo botão;
  - Ctrl+Z/Y;
  - digitação ao vivo com um passo de histórico;
  - inserir variável;
  - linhas/colunas/dimensões;
  - verificação;
  - zoom.
- Salvamento e arquivos:
  - guarda de alterações (Esc);
  - Ctrl+S salva o modelo;
  - um Ctrl+Z do projeto desfaz;
  - salvar/reabrir;
  - abrir modelo VoltAcademy, duplicar, biblioteca;
  - logotipo pelo seletor de arquivo e Salvar como.
- Teclado e bloqueios:
  - atalhos não apagam componentes;
  - Fechar com confirmação;
  - bloqueio com simulação rodando;
  - nenhum erro de página.

**Regressão completa (todas com saída 0):**

| Verificação | Resultado |
|---|---|
| `npm test` | 709/709; E6 17/17; E7 17/17; E8 13/13; Ampliação 41/41; Área 20/20; Grade 16/16; Modelos 15/15; Variáveis 12/12; Editor 30/30 |
| `test:baseline` | 141/141 |
| `test:eletrica` | 32/32 e 15/15 |
| `test:qet` | 9/9 |
| `test:web` | OK |
| `lint` | OK |
| `qet:e6` | OK |
| `qet-validate` (69 projetos) | importados 69, roundTripEqual 69, preservedEqual 69, sem erros de página |

**Não testado:** Firefox, Safari, leitor de tela, aparelho móvel real, impressão física e a exatidão da "escala real" em monitor físico.

Evidências: `docs/evidencias/tarefa4d-editor/t4d-editor.png` (desktop) e `t4d-editor-celular.png` (390 px).
