# Tarefa 6 · Lote 3 · L3-F — exportar a folha em DXF (B10, A17.02)

Somente Web, branch `feature/parity-audit`. O formato do projeto não muda. O gerador DXF é próprio (código novo). Nenhum código do QET foi usado.

## Entrega
- **Exportar imagem (Ctrl+Shift+X) › formato "DXF (CAD, vetorial em mm)"** e **Projeto › Exportar folha em DXF** (`proj.dxf`) baixam um `.dxf` da folha atual.
- O DXF parte da mesma folha do SVG exportado (`sheetStandaloneSVG` em preto e branco). A geometria é lida da cópia montada fora da tela e convertida para milímetros, com o eixo Y para cima. A cópia é removida em seguida.
- Formato: DXF ASCII R12 (`AC1009`), unidades em mm (`$INSUNITS 4`), limites = tamanho da folha, página de código `ANSI_1252`.
  - Acentos latinos saem em 1 byte.
  - Caracteres fora do Latin-1 (setas, travessão) saem como `\U+XXXX`.
- 5 camadas:
  - MOLDURA;
  - CARTUCHO;
  - SIMBOLOS;
  - CONDUTORES;
  - TEXTOS.
- Entidades:
  - LINE;
  - POLYLINE (retas exatas; curvas amostradas);
  - CIRCLE (círculo com escala uniforme);
  - TEXT (posição, altura e rotação).
- Exportar não altera o projeto nem o histórico.

## Verificação externa
Os DXF de dois exemplos foram abertos com a biblioteca `ezdxf`, usada só para conferência e fora do repositório:
- 0 erros na leitura com recuperação;
- leitura estrita sem erro;
- desenho conferido visualmente.

O teste automatizado usa um leitor DXF próprio.

## Limitações (registradas na matriz)
- POLYLINE no lugar de LWPOLYLINE, para ser compatível com R12.
- Curvas viram polilinhas: não há ARC.
- A altura do texto é aproximada.
- Não há tipos de linha tracejada nem cor por fio: a cor vem da camada.
- Ainda faltam:
  - BMP;
  - fundo transparente;
  - várias folhas de uma vez.

## Testes — `tests/tarefa6-l3f-dxf.test.mjs` (12/12)
| Teste | O que prova |
|---|---|
| D1–D2 | estrutura R12 válida, unidades em mm, limites da folha A3 |
| D3–D4 | 5 camadas declaradas e usadas; entidades e coordenadas dentro da folha |
| D5 | condutor ligado aos bornes convertidos em mm; número do fio como TEXT |
| D6 | TAG como TEXT; acentos em ANSI_1252 e `\U+XXXX` |
| D7 | moldura fechada |
| D8 | polilinhas exatas, curvas amostradas, rotação aplicada |
| D9 | duas folhas geram dois DXF diferentes |
| D10 | diálogo Exportar imagem e menu Projeto baixam o `.dxf` |
| D11 | projeto e histórico inalterados; nada sobra na página |
| D12 | nenhum erro de página |

## Testes existentes ajustados
- `tests/tarefa6-l1b-imagem.test.mjs` M1: o diálogo Exportar imagem agora lista também DXF.
- `tests/tarefa6-paridade.test.mjs` P11: uma entrada parcial já concluída (B02, PNG/JPEG da L1-B) pode citar um item que outra entrada concluída fechou depois (B10, DXF). Antes a regra exigia que esse item continuasse lacuna.
