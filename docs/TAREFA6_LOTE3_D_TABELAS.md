# Tarefa 6 · Lote 3 · L3-D — nomenclatura, sumário e lista de materiais editável (B14, A15.02 e A15.03)

Somente Web, branch `feature/parity-audit`. Formato do projeto: `kind:'comandos-eletricos'`, `version: 6`, sem migração. Há um tipo de anotação novo (`ann_tabela`) e um campo opcional novo (`bomx`), gravado só quando há dados manuais.

## Comportamento de referência (QElectroTech, só o comportamento)
- "Ajouter une nomenclature" e "Ajouter un sommaire" inserem numa folha uma tabela com os elementos ou com as folhas do projeto. A tabela acompanha o projeto e é dividida quando não cabe.
- O gerenciador da lista de materiais permite ver e completar a lista.

## Entrega
### Tabelas na folha (`ann_tabela`)
- **Projeto › Inserir tabela de nomenclatura** (`proj.nomtable`, QET `add_nomenclature`) e **Projeto › Inserir sumário das folhas** (`proj.sumtable`, QET `add_summary`). Os dois também estão no menu de contexto da folha e da árvore.
- Nomenclatura: uma linha por componente com TAG, ordenada por TAG. Colunas TAG, Descrição e Local (folha.coluna+linha). Anotações não entram.
- Sumário: uma linha por folha, com número, nome e descrição.
- A tabela guarda só o tipo (`tk`) e a parte (`tp`). As linhas são recalculadas a cada desenho, então a tabela se atualiza sozinha.
- Até 24 linhas por parte. As partes seguintes vão para folhas novas, criadas no fim do projeto sem reordenar as existentes. O título indica "parte i/n".
- A primeira parte entra num espaço livre da folha atual, fora de símbolos, fios e carimbo (`tblSpot`). Se não houver espaço, vai para uma folha nova.
- A inserção é um único passo do histórico.
- O SVG, a imagem e o PDF desenham a tabela.
- No `.qet` a tabela sai como textos estáticos (título, cabeçalho e linhas) e um retângulo.
- Tabelas não entram na lista de materiais, na simulação nem no painel de verificação.

### Dados manuais da lista de materiais (`bomx`)
- **Projeto › Lista de materiais: dados manuais…** (`proj.bomedit`, QET `manage_material_list`): para cada grupo da BOM, informar reserva (0–9999) e observação (até 200 caracteres).
- Com algum dado manual, a lista e o PDF ganham as colunas Reserva, Total (qtd + reserva) e Observação. Sem dados, a lista fica igual à de antes (11 colunas) e o arquivo não ganha `bomx`.
- Aplicar é um único passo do histórico.
- Ao abrir, `bomxSan` corrige ou descarta entradas inválidas: não-objeto, número negativo ou enorme, marcação, caracteres de controle e entradas vazias.

## Limitações (registradas na matriz)
- Colunas fixas: não dá para escolher campos nem estilo da tabela como no QET.
- No `.qet` a tabela vira texto estático e não volta como tabela.
- Sem importar ou exportar a lista de materiais em arquivo separado.
- O dado manual fica preso à chave do grupo. Se o grupo mudar (outro fabricante ou modelo), ele deixa de aparecer, mas continua salvo.

## Testes — `tests/tarefa6-l3d-tabelas.test.mjs` (15/15)
| Teste | O que prova |
|---|---|
| T1/T1b | inserção em espaço livre ou em folha nova; linhas, ordem e posição; tabela vazia |
| T2 | atualização automática (TAG renomeada, componente novo) |
| T3 | sumário das folhas |
| T4 | divisão em partes de 24 linhas em folhas novas no fim |
| T5 | um passo do histórico; desfazer remove tabelas e folhas |
| T6 | salvar/abrir; valores inválidos corrigidos; formato 6 |
| T7 | SVG e `.qet` (textos estáticos + retângulo) |
| T8 | fora da BOM, da simulação e da verificação |
| T9–T12 | dados manuais: lista sem mudança quando vazia, colunas novas, total, desfazer/refazer, saneamento |
| T13 | menu Projeto e registro QET |
| T14 | nenhum erro de página |
