# Tarefa 6 · Lote 1 · fase L1-B — exportar a folha em PNG e JPEG (somente Web)

Branch `feature/parity-audit`. Entrada do backlog: **B02** (item da matriz **A17.02**, que continua PARCIAL: DXF fica no B10). O motor elétrico, o CLP, o Ladder, a HMI e o 3D não foram alterados. O formato do projeto não mudou. `android/` não foi tocado.

## 1. O que o usuário ganha
Diálogo **Exportar imagem da folha**, aberto por:
- **Ctrl+Shift+X** no diagrama (o mesmo atalho do QElectroTech). Ctrl+X sem Shift continua recortando;
- menu global → Projeto → *Exportar imagem da folha (PNG, JPEG)…*, ao lado de *Exportar SVG da folha*;
- Listas e relatórios → *PNG/JPEG da folha atual…*.

| Opção | Valores |
|---|---|
| Formato | PNG (sem perdas), JPEG (arquivo menor, qualidade 92 %), SVG (vetorial, o mesmo arquivo da exportação SVG) |
| Resolução | 1×, 2× (padrão), 3×, 4× do tamanho da folha, ou personalizada de 0,25× a 8× |
| Preto e branco | Impressão técnica monocromática; vem marcada quando o modo Técnico está ativo |

O diálogo mostra o tamanho em pixels antes de exportar (ex.: A3 a 2× = 3 360 × 2 376 px). Acima do limite do canvas do navegador (16 384 px por lado ou 40 milhões de pixels), a escala é reduzida e o diálogo avisa. O nome do arquivo é `<projeto>-<folha>.png` ou `.jpg`.

## 2. Como funciona
A imagem é desenhada a partir de `sheetStandaloneSVG`, o mesmo SVG usado pela exportação SVG, pela impressão e pelo PDF. Esse SVG não tem estado de edição: nada de seleção, guias, alças, brilho de simulação ou grade de edição. O fundo é branco.

Funções novas: `IMG_OUT` (limites), `sheetImagePlan` (tamanho em pixels e limite), `svgRaster` (SVG → PNG/JPEG via canvas), `sheetImage`, `exportSheetImageFile` e `exportImageDialog`. A função `svgToJpeg` do PDF não foi alterada.

## 3. Testes
`tests/tarefa6-l1b-imagem.test.mjs` (`npm run test:imagem`, 10/10) baixa os arquivos pelo diálogo, como o usuário faria, e lê cada arquivo:

| Teste | Confere |
|---|---|
| M1 | Ctrl+Shift+X abre o diálogo; Ctrl+X ainda recorta |
| M2 | PNG 2×: assinatura PNG; largura e altura do cabeçalho iguais às mostradas no diálogo; pixels iguais ao SVG da folha rasterizado no mesmo tamanho |
| M3 | JPEG 1×: assinatura e tamanho lidos do marcador SOF; igual ao SVG dentro da tolerância de compressão |
| M4 | Com componente e fio selecionados e guias na tela, o PNG sai byte a byte igual ao sem seleção |
| M5 | Preto e branco: nenhum pixel colorido, igual ao SVG monocromático. Controle: a colorida difere do SVG monocromático |
| M6 | Escala personalizada 1,5× no arquivo; 8× reduzida ao limite, com aviso; escala inválida volta a 2× |
| M7 | Formato SVG no diálogo = arquivo da exportação SVG existente |
| M8 | Item do menu Projeto (Ctrl+Shift+X) e botão em Listas e relatórios |
| M9 | Exportar não altera o projeto nem o histórico de desfazer |

Página sem erros.

## 4. Fora desta fase
- DXF: entrada B10 (lote 3).
- BMP, fundo transparente e exportar várias folhas de uma vez: registrados na limitação de A17.02.
