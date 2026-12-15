# Etapa 1 (critérios de aceite) — Ampliação física da folha

Commit-base: `66c1ea1` (fim da Etapa 8). Branch: `main`.
Teste de aceite: `tests/etapa1-ampliacao-folha.test.mjs` (31 verificações). Roda em `npm test` e em `npm run test:ampliacao`.

## 1. Problema e solução

**Antes:** "Adicionar coluna/linha" só redistribuía a grade dentro do formato. A folha não mudava de tamanho e as células encolhiam: num A3 com 12 colunas, a célula tinha 33,75 mm; com 13 colunas, passava a 31,15 mm.

**Agora:** a folha cresce fisicamente.
- Cada coluna acrescentada soma uma célula de largura à direita; cada linha soma uma célula de altura embaixo.
- A célula mantém o tamanho do formato-base (largura útil ÷ colunas-base).
- O desenho não muda de coordenada: componentes, bornes, condutores e TAGs ficam onde estavam.
- O carimbo acompanha o canto inferior direito da folha ampliada.

**Modelo:**
- A folha ganha dois campos opcionais: `xc` (colunas acrescentadas) e `xr` (linhas acrescentadas). Sem eles, a folha é o formato puro, como antes.
- Largura física = largura do formato + `xc` × célula. Altura física = altura do formato + `xr` × célula.
- O formato do projeto continua `version: 6`.
- Projetos antigos não têm `xc`/`xr` e abrem idênticos.
- Ao abrir, valores inválidos ou incoerentes são saneados (`0 ≤ xc ≤ colunas − 2`).

**Onde usar:**
- Painel lateral "Folha atual": botões **+ Coluna**, **− Coluna**, **+ Linha** e **− Linha**.
- Menu de contexto da folha: "Adicionar coluna (amplia a folha)" e "Remover última coluna" (o mesmo para linha).
- A tela Propriedades da folha mostra a ampliação, o tamanho físico e o tamanho da célula.

**Remoção segura:**
- Só retira faixas acrescentadas, sempre a última.
- Bloqueia a remoção quando um componente ou condutor ficaria fora da moldura ou sob o carimbo. A mensagem cita os itens; nada é apagado, nada é movido e o histórico não muda.
- No formato-base, a remoção é recusada com o motivo "tamanho mínimo do formato".

**Limites (únicos, `SHEET_MIN`, `SHEET_MAXC`, `SHEET_MAXR`, `SHEET_MAXMM`):**
- 2 a 60 colunas e 2 a 52 linhas.
- No máximo 2000 mm por lado, o mesmo limite do formato personalizado.
- As ações usam esses mesmos limites. Antes havia valores divergentes (40/26 nas ações e 60/52 no diálogo).

**Mudança de comportamento:**
- O campo "Colunas/Linhas" de Propriedades da folha continua a redistribuir a grade dentro do formato. É uma escolha explícita de formato.
- A ampliação fica nas ações acima.
- O teste V9.8 antigo esperava que "Remover linha" comprimisse uma folha sem ampliação. Agora isso é recusado com motivo, e a asserção foi atualizada.

## 2. Valores físicos medidos (A3 paisagem, 12×6; evidência `valores.json`)

| | Antes | Depois de +6 colunas e +4 linhas |
|---|---|---|
| Folha | 420 × 297 mm (1680 × 1188 px) | 622,5 × 485 mm (2490 × 1940 px) |
| Célula | 33,75 × 47 mm (135 × 188 px) | 33,75 × 47 mm (135 × 188 px) |
| Colunas × linhas | 12 × 6 | 18 × 10 |
| Moldura útil | x 40…1660, y 40…1168 | x 40…2470, y 40…1920 |
| Carimbo | 980,1084 → 1660,1168 (680 × 84) | 1790,1836 → 2470,1920 (680 × 84) |
| Régua | passo 135 px / 188 px | passo 135 px / 188 px em todas as 18 / 10 faixas |

## 3. Critérios × evidências

| Critério | Verificação no teste |
|---|---|
| A1–A2: coluna aumenta a largura, linha aumenta a altura | A1, A2: crescimento de exatamente uma célula |
| A3–A4: células constantes | A3/A4 |
| A5: adições sucessivas sem compressão | A5: passo da régua igual em todas as faixas |
| A6: margens, moldura e carimbo | A6 (carimbo "FORMATO AMPLIADO" com o tamanho real) |
| A7: limites unificados | A7 |
| B1–B7: coordenadas, dimensões, TAGs, bornes, condutores, referências, colisões | B1–B7 (referência folha.coluna+linha e referências cruzadas iguais; nenhuma colisão nova) |
| C1: projeto antigo | C1: todos os exemplos |
| C2: salvar e reabrir | C2: inclusive recarregando a página |
| C3–C4: desfazer e refazer | C3/C4 |
| C5: duplicar folha | C5 |
| C6: formato | C6: version 6; só `xc`/`xr`; saneamento |
| D1–D5: remoção segura | D1–D5: faixa vazia reduz; componente ou condutor bloqueia; nada apagado; mínimo; motivo exibido |
| E1: SVG | E1: largura/altura/viewBox iguais às da folha ampliada |
| E2–E6: PDF Ajustar / 1:1 / Formato maior; símbolos não esticados | E2–E6: escala uniforme (`meet`); Ajustar < 100% sem corte; 1:1 com aviso "ATENÇÃO … cortado"; Formato maior com página ≥ folha |
| E7: margens e carimbo no SVG | E7 |
| Extra: .qet | E8: reimporta sem corte e com as mesmas coordenadas |
| F: regressão | Seção 4 |

## 4. Regressão

Comandos:
- `npm test` (suíte principal, E6, E7, E8 e este teste);
- `baseline-eletrica`, `baseline-v8`, `qet-library`;
- `npm run test:web`;
- `npm run lint`;
- `npm run qet:e6`;
- `scripts/qet-validate.mjs` (69 projetos reais).

Resultados reais (2026-12-15):
- `npm test`: 709/709; Etapa 6 17/17; Etapa 7 17/17; Etapa 8 13/13; **ampliação 31/31**.
- `baseline-eletrica`: 32/32 cenários e 15/15 exemplos idênticos.
- `baseline-v8`: 141/141.
- `qet-library`: 9/9.
- `web-deploy`: 6/6.
- lint: OK.
- Tabela E6: OK.
- `qet-validate`: 69/69 importados, ida e volta e preservação; XML válido 69/69; 0 erros de página.

O motor de simulação não foi alterado. A baseline elétrica está idêntica.

## 4.1 Evidências (`docs/evidencias/etapa1-ampliacao/`)
- `folha-antes.png` e `folha-depois.png`: a mesma folha antes e depois de +6 colunas e +4 linhas. O desenho fica no mesmo lugar e o carimbo vai para o novo canto.
- `folha-ampliada-fit.pdf`, `folha-ampliada-keep.pdf` e `folha-ampliada-large.pdf`: os três modos de PDF, para inspeção.
- `valores.json`: largura e altura físicas, células, moldura, carimbo e passos da régua, antes e depois. Também traz as notas de cada modo de PDF.
- `logs/`: saída de cada comando de teste (`resumo.txt` traz o código de saída de cada um).
- Para regerar: `EVID_DIR=docs/evidencias/etapa1-ampliacao node tests/etapa1-ampliacao-folha.test.mjs`.

## 5. Limitações e riscos

- **.qet:** o QElectroTech guarda colunas × tamanho inteiro da coluna e soma o cartucho à altura. Ao reimportar, a folha ampliada vira formato "personalizado" alguns milímetros maior (menos de 3 % na largura e menos de 6 % na altura no teste). Nada é cortado e as coordenadas são mantidas. Os campos `xc`/`xr` não existem no QElectroTech.
- A ampliação é sempre à direita e para baixo. Inserir uma faixa no meio exigiria mover o desenho e foi evitado de propósito (critério B1).
- A tela Propriedades da folha ainda permite redistribuir colunas e linhas dentro do formato, o que muda o tamanho da célula. É uma escolha explícita e documentada.
- Folhas muito ampliadas geram SVG e PDF maiores. O limite de 2000 mm por lado contém isso.

## 6. Reversão

`git revert` do commit desta etapa. Projetos salvos com folha ampliada continuam abrindo na versão anterior: `xc`/`xr` são ignorados e a folha volta ao formato-base com a grade redistribuída. Componentes fora do formato aparecem com o aviso de "fora da área imprimível". Nenhum dado é perdido.
