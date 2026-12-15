# Tarefa 4 — Plano: modelos de folha, propriedades de grade e editor de cartucho

**Situação: plano para aprovação, junto com a proposta da Tarefa 3 (`docs/TAREFA3_PROPOSTA_AREA_E_PAPEL.md`). Nenhum código foi alterado.**

A Tarefa 4 depende da Tarefa 3: tamanho lógico da área, largura de colunas, altura de linhas, réguas independentes e margens fazem parte do modelo de área. Implementar a 4 antes de aprovar a 3 criaria dois modelos de folha concorrentes. Por isso este plano estende a mesma arquitetura.

## 1. Estado atual

| Item | Como está hoje |
|---|---|
| Cartucho | Layout fixo de 680×84 px desenhado direto em `frameSVG`: logotipo (ou "VOLT ACADEMY"), projeto, título da folha, autor, data, número da folha e formato. Colunas proporcionais à largura (Etapa 4). Liga e desliga por `noStamp` |
| Metadados | Projeto: `project`, `author`, `company`, `pdesc`, `logo`, revisões e `doc.vars`. Folha: `rev`, `author`, `date`, `folio`, `vars`. Variáveis `%{nome}` resolvidas por `varSub` no título e na numeração |
| Grade e régua | `cols`/`rows` uniformes; `noGrid`, `noRul`, `noStamp` |
| Cartucho QET | O nome `titleblocktemplate` de cada folha e os modelos embutidos no projeto `.qet` são **preservados sem edição** (Etapa 7) e reemitidos na exportação. Não são desenhados: a folha importada mostra o cartucho VoltAcademy |

Referência consultada, só a leitura e sem copiar código, no QElectroTech `b4ee2fb` (`sources/titleblock/*`, modelos em `titleblocks/`):
- **O editor tem:** Novo, Abrir, Abrir de arquivo, Salvar, Salvar como, Salvar em arquivo; Recortar, Copiar, Colar; Adicionar linha e coluna; Mesclar e Dividir células; Formatar texto das células; Editar informações extras; Gerenciar logotipos; Aproximar, Afastar, Enquadrar, Zoom 100%. Desfazer/refazer por comandos: modificar célula, grade, informações, prévia, recortar, colar, mesclar e dividir.
- **Formato do modelo (`.titleblock`, XML):**
  - colunas com largura fixa (px), relativa ao total (`t%`) ou ao restante (`r%`); linhas em px;
  - células de texto (`field`: nome, rótulo, valor com `%{variáveis}`, alinhamento horizontal e vertical, ajuste horizontal, mostrar rótulo, tamanho de fonte, rowspan/colspan);
  - células de logotipo (`logo`, SVG ou bitmap embutido) e informações do modelo.

## 2. Modelo proposto

### 2.1 Modelo de cartucho (VoltAcademy, nativo)

Campo opcional novo no projeto (`version: 6` mantida):

```js
doc.tbt = { "<id>": {
  name, info,                                  // nome e informações (autor, licença…)
  cols: [{ w: 30, u: 'mm' | 't%' | 'r%' }],    // largura fixa, % do total ou % do restante
  rows: [8, 8],                                 // alturas em mm
  cells: [{ r, c, rs, cs, kind: 'text' | 'logo' | 'empty',
            label, showLabel, value: '%{projecttitle}', ha, va, fs, bold, fit, logo }],
  logos: { "<nome>": "data:image/svg+xml;base64,…" }   // sanitizados como o logotipo atual
} }
sheet.tb = "<id>"            // ausente = cartucho VoltAcademy atual (desenho idêntico ao de hoje)
sheet.tbBox = { pos: 'br' | 'bottom' | 'right', w, h }   // posição e dimensão do cartucho na área (mm)
```

- As colunas usam as mesmas três unidades do formato observado, então importar e exportar não perde nada.
- O desenho é **nativo**: um único renderizador gera o SVG do cartucho a partir do modelo. Ele é usado na tela, no SVG, no PDF, na impressão, nas miniaturas da galeria e no editor.
- Texto que não cabe na célula é reduzido (como o `stampFit` atual) e nunca sai da célula.
- **Biblioteca de modelos no navegador:** chave nova `va.tb.user`, como Meus componentes. Assim o mesmo modelo serve a vários projetos. Ao usar um modelo numa folha, ele é copiado para `doc.tbt`, e o projeto continua abrindo em outro computador.

### 2.2 Variáveis do cartucho

| Variável | Origem |
|---|---|
| `%{projecttitle}` | nome do projeto |
| `%{title}` | título da folha |
| `%{description}` | descrição da folha / do projeto |
| `%{author}` | autor da folha, ou do projeto |
| `%{company}`, `%{client}` | empresa; cliente (campo novo opcional no projeto) |
| `%{date}` | data da folha, ou automática |
| `%{folio}`, `%{folio-id}`, `%{folio-total}` | numeração, número e total de folhas |
| `%{indexrev}` | revisão atual |
| `%{plant}`, `%{locmach}` | instalação/planta, localização (já existem em `doc.meta`) |
| `%{qualquer}` | `sheet.vars` e `doc.vars` (folha tem prioridade), como hoje |

- Os nomes seguem o padrão `%{…}` do formato `.qet`, para a exportação funcionar sem tradução.
- Os valores são resolvidos na hora de desenhar, então mudar o projeto ou a folha atualiza o cartucho imediatamente. O editor mostra o texto bruto e o valor resolvido lado a lado.

### 2.3 Propriedades de folha e grade (sobre a Tarefa 3)

| Propriedade | Campo | Observação |
|---|---|---|
| Tamanho lógico da área | `sheet.area` (Tarefa 3) | — |
| Colunas e linhas | `cols`, `rows` | +Coluna/+Linha nunca reduzem as células existentes |
| Largura de coluna / altura de linha | `area.cw`, `area.rh` | uniformes |
| Dimensões individuais | `area.colW[]`, `area.rowH[]` (opcional) | ver decisão 4: o `.qet` só tem grade uniforme |
| Réguas H e V independentes | `noRulH`, `noRulV` (Tarefa 3) | — |
| Grade de desenho independente das referências de borda | `noGrid` (já existe) e passo da grade | o passo de encaixe dos componentes não muda (não move nada) |
| Margens e moldura | `area.m = { l, t, r, b }` (mm), `noFrame` | padrão = margens atuais (10/10/5/5 mm) |
| Posição e dimensão do cartucho | `sheet.tbBox` | inferior direito (atual), faixa inferior, faixa lateral direita |
| Metadados por folha | `rev`, `author`, `date`, `folio`, `vars` (já existem) + `desc` | — |

### 2.4 Galeria na criação do projeto

No diálogo "Novo projeto", miniaturas desenhadas pelo próprio renderizador, sem imagens prontas. Todos os modelos são reais e editáveis:

1. **VoltAcademy padrão:** o cartucho atual, desenho idêntico.
2. **Técnico simples:** só moldura, sem régua nem cartucho.
3. **Moldura + régua:** referências H e V, sem cartucho.
4. **Cartucho inferior:** faixa na largura toda.
5. **Cartucho lateral:** faixa vertical à direita.
6. **Com logotipo:** logotipo do projeto em destaque.
7. **Personalizado:** abre o editor de cartucho.

Escolher um modelo **não escolhe papel de PDF**; o papel é escolhido só ao exportar (Tarefa 3). O botão "Trocar modelo" na folha aplica outro modelo a uma folha existente, sem mover componentes. Se o novo cartucho cobrir algum item, a troca é bloqueada e mostra quais, como na remoção de coluna da Tarefa 1.

### 2.5 Editor de cartucho

Tela dedicada, como o editor avançado da Etapa 8, com interface própria:

| Família | Operações |
|---|---|
| Arquivo | Novo, Abrir (do projeto, da biblioteca ou de arquivo `.titleblock`), Salvar, Salvar como, Duplicar, Exportar `.titleblock` |
| Histórico | Desfazer e refazer (pilha própria do editor; Aplicar = 1 passo no projeto) |
| Área de transferência | Recortar, copiar e colar células (conteúdo + formato) |
| Visualização | Aproximar, afastar, enquadrar, 100%; **prévia em escala real** (mm na tela) e na folha |
| Estrutura | Inserir e remover linha/coluna antes ou depois da seleção; mesclar e dividir células |
| Formatação | Texto, rótulo, mostrar rótulo, variável, alinhamento H/V, fonte, negrito, ajuste automático; largura da coluna (mm, %, % do restante) e altura da linha |
| Modelo | Nome, informações (autor, licença, notas) |
| Logotipos | Adicionar, substituir, renomear e remover (PNG/JPEG/SVG sanitizados; mesmo limite do logotipo atual) |
| Verificação | Avisa célula sem conteúdo, variável desconhecida, texto que não cabe, modelo maior que a área |

## 3. Compatibilidade e `.qet`

- **Projetos atuais:** sem `tb` e sem `tbt` → cartucho atual idêntico (teste byte a byte do SVG). Nada é convertido ao abrir.
- **Versões anteriores do app** abrindo um arquivo novo: ignoram os campos novos e mostram o cartucho padrão. Nada se perde, porque os campos ficam no arquivo.
- **Importar `.qet`:** continua preservando `titleblocktemplate` e os modelos embutidos sem edição (área protegida). Desenhá-los de forma nativa exige ler esses modelos na importação (decisão 3).
- **Exportar `.qet`:**
  - folha com modelo VoltAcademy: o modelo vai como modelo embutido no formato observado, e a folha aponta para ele;
  - folha importada que não foi trocada: reemite o modelo original preservado, sem alteração;
  - campos desconhecidos continuam preservados (Etapa 7).

## 4. Testes planejados

- Criar, editar, duplicar, salvar e reabrir modelos (projeto e biblioteca).
- Desfazer e refazer cada operação; recortar, copiar e colar; mesclar e dividir; inserir e remover linha/coluna; dimensões nas três unidades.
- Inserir, trocar e remover logotipo, incluindo SVG malicioso (sanitização).
- Variáveis: mudar projeto, folha, data e revisão e conferir o cartucho atualizado; variável desconhecida.
- Trocar o modelo numa folha existente: nada se move; bloqueio quando cobre itens.
- Galeria: os 7 modelos criam projetos válidos; as miniaturas usam o mesmo renderizador.
- Exportar SVG, PDF (A5 a A0, retrato e paisagem, depois da Tarefa 3) e imprimir: o cartucho sem corte e sem distorção (proporção da célula conferida).
- `.qet`: exportar com modelo nativo e reimportar; projeto importado reexportado com o modelo original byte a byte; validação dos 69 projetos de referência.
- Regressão completa (`npm test`, baselines, `test:web`, lint).

## 5. Ordem proposta (Tarefas 3 e 4 juntas)

Uma branch por fase, cada uma com testes e parada para revisão:

1. **T3-1** Modelo de área (`area`, célula, migração, diálogo "Área de trabalho").
2. **T4-A** Propriedades de grade: margens, réguas H/V, moldura, posição e dimensão do cartucho.
3. **T4-B** Renderizador de modelos de cartucho + galeria + trocar modelo na folha.
4. **T4-C** Variáveis, metadados por folha e prévia dos valores.
5. **T4-D** Editor de cartucho completo.
6. **T4-E** Exportação `.qet` dos modelos nativos, importação/exportação `.titleblock` e logotipos.
7. **T3-3/T3-4** Papel de saída no PDF (diálogo, prévia, legibilidade) e mosaico.

É um volume grande (é a maior mudança desde a V9). As fases 1 a 3 já entregam valor visível: área livre, folhas com modelos diferentes e cartucho escolhido na criação.

## 6. Decisões para o proprietário

Além das 5 decisões da Tarefa 3:

1. **Biblioteca de modelos no navegador** (`va.tb.user`), além dos modelos guardados no projeto? Recomendado: sim.
2. **Campo "cliente"** novo no projeto? Recomendado: sim (opcional).
3. **Desenhar os cartuchos importados do `.qet`:** exige ler os modelos embutidos na importação (área protegida). Recomendado: sim, só leitura e sem mudar o que é preservado, numa fase separada (T4-E).
4. **Larguras individuais de coluna:** o formato `.qet` só tem grade uniforme, então uma folha com larguras diferentes seria exportada com a largura média e as referências mudariam no QElectroTech. Recomendado: só grade uniforme por enquanto; larguras individuais depois, se fizer falta.
5. **Ordem das fases** da seção 5.
