# Etapa 4 — Escala, TAGs, folhas e PDF

Ponto de reversão: `819abad` (fim da Etapa 3). Rollback total: `git revert` do commit da Etapa 4.
Formato do projeto inalterado (`version: 6`). Nenhum campo novo, nenhuma migração. Projetos antigos abrem iguais.
O hash de formato dos exemplos (baseline V8) não mudou.

## Unidades e escala
- Todos os formatos usam a mesma escala: 4 px/mm, grade de 20 px (5 mm), símbolos QET a `QET_S = 2`. O tamanho do símbolo é o mesmo em A5…A0 (teste mede A5/A4/A3/A1).
- `qetGridAlign(c)`: na inserção pela biblioteca e na rotação, um símbolo QET é deslocado inteiro para que o 1º borne caia na grade de 5 mm.
  - Exemplos: botão com bornes a ±15 unidades, fusível/relé térmico a ±21.
  - Só move o símbolo. Os fios seguem os bornes e a conectividade não muda.
  - Projetos salvos não são alterados ao abrir.
- Limitação: quando a distância entre bornes do arquivo QET não é múltipla de 10 unidades (ex.: 42 = 84 px), só o 1º borne fica na grade.

## TAGs
- **Obstáculos:**
  - corpo de todos os símbolos: caixa +3 px;
  - bornes;
  - pernas dos bornes até o corpo (ex.: PE do motor);
  - fios;
  - outras TAGs e números de condutor;
  - área fora da moldura e o carimbo.
- **TAG QET interna** (texto dinâmico do símbolo):
  - Fica no lugar do arquivo se a área estiver livre e o símbolo não estiver girado nem espelhado.
  - Caso contrário (girado, espelhado ou com colisão), é desenhada fora do corpo, horizontal, com as mesmas regras das TAGs nativas.
- **Candidatas:** às 5 posições da V9.8 somam-se 30 posições em anel (cantos, laterais, acima e abaixo, a 3 distâncias).
  - Símbolos QET e símbolos girados ou espelhados também evitam o próprio desenho.
- **Fora da folha:** a TAG de um componente que já está fora da folha acompanha o componente, sem ser forçada para dentro.
- **Sem posição livre:** a TAG fica no ponto natural e é marcada como colisão (`lblcol`), como na V9.8.
- **Deslocamento manual:** `c.tagOfs` continua persistido. O botão "Redefinir" continua disponível.
- **Textos de símbolo girado ou espelhado:**
  - Os textos do arquivo QET (bornes, informações) são redesenhados legíveis: sem espelho, horizontais ou verticais de baixo para cima, como no arquivo.
  - As referências cruzadas de bobina ou temporizador girados vão para um bloco em coordenadas da folha (abaixo, ao lado ou acima, onde houver espaço livre).
- **Ajustes de caixa** (apresentação apenas):
  - motor trifásico: `tagAt` passou de [44, 30] para [44, 50], pois a TAG ficava sobre o traço do PE;
  - fotocélulas: caixa alargada para cobrir o retângulo do desenho.
- Nenhum borne é movido para resolver colisão.

## Carimbo (cartucho) e logotipo
- **Colunas proporcionais:** a largura do carimbo é `min(680, largura útil)` e as colunas (logo, projeto/título, autor/data, folha/formato) mantêm a proporção 150/280/140/110.
- **Textos:** medidos com a fonte real (canvas). Reduzem até 72% e depois são cortados com "…". Nunca saem da célula.
- **Logotipo:**
  - Imagem centrada na célula (`xMidYMid meet`).
  - Sem imagem, o texto VOLT/ACADEMY fica centrado e é reduzido quando a célula é estreita.

## Folhas: colunas/linhas e área imprimível
- Colunas de 2 a 60 e linhas de 2 a 52 (A…Z, AA…AZ).
  - Quando a célula é estreita, os rótulos do quadro de referência são espaçados para não se sobrepor.
- `sheetOverflow(d, sheet)` conta os componentes e fios fora da moldura interna e calcula a escala de ajuste.
- **Aviso no editor:**
  - Contorno tracejado com o texto "⚠ N item(ns) fora da área imprimível · PDF: ajustar ≈X% ou formato maior".
  - Não bloqueia a edição e não entra no projeto.
- **Exemplo 12:** já tinha 4 componentes além da largura do A3 e agora exibe o aviso.
  - O exemplo não foi alterado, para preservar a baseline.

## PDF
Novo campo "Folhas fora do formato" no diálogo:

| Modo | Página | Escala | Conteúdo fora da moldura |
|---|---|---|---|
| Ajustar à página (padrão) | formato do documento | ≤ 100% (inclui tudo) | incluído, reduzido |
| Manter tamanho 1:1 | formato do documento | 100% | pode ser cortado (avisado) |
| Formato da folha ou maior | formato da folha, ou A-ISO maior que contenha tudo | 100% | incluído |

- **Aviso antes de gerar:** o diálogo lista cada folha com estouro, escala ou mudança de página e mostra as três alternativas.
- **Nota na página:** a página informa a escala, o estouro ou o risco de corte.
- **Metadados (`blob.meta`):**
  - `fit`;
  - `sheets[]`, com `scale`, `ovf`, `cut` e `mm`;
  - `pages[]`, com o tamanho em mm de cada página;
  - entradas de folha com `ovf`, `cut`, `mode` e `mm`.
- **Sem estouro e mesmo tamanho:** a página é idêntica à anterior.

## Testes (tests/simulacao.test.mjs, bloco "Etapa 4", 11 verificações)
1. TAGs em 41 folhas de exemplo (359 TAGs): nenhuma colisão com primitivas do desenho, bornes, fios ou outras TAGs, nenhuma sinalizada, todas horizontais.
2. Estresse em A2:
   - composição: 8 tipos × 6 transformações (0/90/180/270°, espelho a 0° e 90°), 1/3 das TAGs com 23 caracteres, vizinhos a 230 × 150 px;
   - resultado: zero colisões, zero sinalizadas.
3. Girado/espelhado:
   - textos QET legíveis;
   - referências cruzadas horizontais;
   - TAG QET levada para fora do corpo.
4. Renderizar não move bornes nem altera o projeto; o deslocamento manual persiste após salvar e abrir.
5. Mesma escala QET em todos os formatos; 88/88 primeiros bornes na grade após inserir e girar.
6. Carimbo em 28 combinações (A5–A0 × orientação + personalizado, com e sem logo): textos contidos, logo centrado (±1 px), dentro da moldura.
7. 60 × 52 colunas/linhas sem rótulos sobrepostos.
8. Aviso de área imprimível:
   - aparece e não bloqueia a edição;
   - mantém zoom e seleção;
   - desfazer remove o aviso e refazer o recoloca.
9. PDF nos 3 modos:
   - tamanhos de página (MediaBox) corretos;
   - escala < 100% em "ajustar";
   - corte sinalizado em "manter";
   - página 841 × 594 mm em "formato maior";
   - contagem de páginas igual ao plano.
10. Diálogo do PDF: três opções e avisos coerentes para cada modo.
11. Sem erros de página.
