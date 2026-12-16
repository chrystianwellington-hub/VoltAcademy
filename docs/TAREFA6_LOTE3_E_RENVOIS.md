# Tarefa 6 · Lote 3 · L3-E — renvois de folha com ligação lógica (B15, A09.03)

Somente Web, branch `feature/parity-audit`. O formato do projeto não muda. O vínculo dos renvois QET já estava preservado em `<links_uuids>`, dentro de `c.qx.x` (Etapa 7).

## Comportamento de referência (QElectroTech, só o comportamento)
- Um renvoi de folio de saída (`next_report`) e um de entrada (`previous_report`) são ligados logicamente pelo vínculo entre elementos, não pelo rótulo.
- O condutor continua na outra folha com o mesmo potencial e o mesmo número.
- Cada lado mostra a referência folha.coluna do outro.

## Entrega
- **Editar › Colocar renvoi de saída** (`edit.repout`, QET `place_report_outgoing`) e **Colocar renvoi de entrada** (`edit.repin`, QET `place_report_incoming`). Os dois também estão no menu de contexto da folha.
  - A entrada pega a TAG de uma saída que ainda não tem par.
  - Sem saída livre, a entrada ganha uma TAG nova `W<n>` que não está em uso.
  - Cada comando é um único passo do histórico.
- `linkGroups(d)` é o agrupamento único de renvois, usado por:
  - números de condutor (`wireNets`);
  - solver;
  - caminhos de fio;
  - modelo de engenharia;
  - painel de verificação.

  Regras de agrupamento:
  - Renvois QET ligados por `<links_uuids>` formam um grupo por componente conexo, independente do rótulo. Isso vale em todas as famílias de símbolos.
  - Renvois sem vínculo no arquivo e cabos OUT/IN nativos continuam pareando pela TAG, como antes.
  - Renvoi de 2 bornes: borne 1 liga com borne 1 e borne 2 com borne 2.
- Exportação `.qet`:
  - cabos OUT/IN nativos saem como `next_report`/`previous_report` com `<links_uuids>` mútuos entre os parceiros de mesma TAG;
  - renvois QET importados mantêm o vínculo original.
- Painel de verificação: um renvoi vinculado a outro que não está no projeto aparece como sem par.

Resultado nos projetos de exemplo do QET (renvois sem par):

| Projeto | Antes | Depois | Observação |
|---|---|---|---|
| industrial | 223 | 5 | |
| affuteuse | 34 | 0 | |
| tableau | 24 | 12 | os 12 restantes são renvois livres, sem vínculo no arquivo |

## Limitações (registradas na matriz)
- Renvois livres (sem vínculo no arquivo) pareiam pela TAG.
- Um cabo nativo não se liga a um renvoi QET.
- O comando QET `diagrameditor.reports` (lista de renvois) não tem equivalente.
- Não há edição do vínculo por arrastar como no QET. O par é escolhido pela TAG ao colocar, ou vem do arquivo.

## Testes — `tests/tarefa6-l3e-renvois.test.mjs` (10/10)
| Teste | O que prova |
|---|---|
| E0 | a coleção tem renvois de 1 e de 2 bornes |
| E1 | colocar saída e entrada: TAG do par, TAG nova sem saída livre, histórico, menu e registro |
| E2 | referência folha.coluna nos dois lados |
| E3 | renvois QET com rótulos diferentes conduzem pelo vínculo; sem vínculo não conduzem |
| E4 | mesmo número de fio nos dois lados; nenhum sem par na verificação |
| E5 | renvoi de 2 bornes liga borne a borne |
| E6 | `.qet` de cabos nativos com vínculos mútuos; volta sem duplicar; simulação conduz |
| E7 | renvois QET importados mantêm o vínculo na ida e volta |
| E8 | verificação acusa vínculo para fora do projeto e renvoi livre sem TAG |
| E9 | nenhum erro de página |
