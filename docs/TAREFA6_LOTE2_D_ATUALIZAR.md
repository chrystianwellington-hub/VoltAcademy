# Tarefa 6 · Lote 2 · fase L2-D — atualizar os símbolos do projeto a partir da coleção (somente Web)

Branch `feature/parity-audit`. Entrada do backlog: **B06** (item da matriz **A06.07**). O motor elétrico, o CLP, o Ladder, a HMI e o 3D não foram alterados. O formato do projeto não mudou (`kind:'comandos-eletricos'`, `version: 6`). `android/` não foi tocado.

O comportamento segue "Atualizar os elementos a partir das coleções" do QElectroTech, lido só como referência; nenhum código GPL foi copiado.

## 1. O que o usuário ganha
O projeto guarda a definição (desenho e bornes) de cada símbolo QET usado. Quando a coleção do app muda (por exemplo, na atualização para `f8489ab`, fase L1-A), um projeto antigo continua com o desenho antigo.

**Onde fica:** Projeto › **Atualizar símbolos a partir da coleção…**, também no menu de contexto da folha.

**O diálogo:**
- compara cada símbolo do projeto com a coleção e lista **só os diferentes**;
- mostra a prévia **lado a lado** ("No projeto" → "Na coleção"), com os bornes marcados;
- dá um resumo do que mudou: desenho, bornes movidos, removidos ou novos, ordem dos bornes, tipo de vínculo e informações;
- traz marcados todos os que podem ser atualizados; o usuário desmarca o que não quiser.

Atualizar é **um passo de desfazer**. O desfazer também volta a definição antiga, os condutores e os perfis de comportamento.

## 2. Bornes e ligações
**Casamento dos bornes antigos com os novos**, nesta ordem:
1. identificador do borne (uuid);
2. nome, quando é único nos dois;
3. mesma posição e orientação.

**Condutores:** as pontas seguem o borne casado. Se a ordem dos bornes mudou, o índice é remapeado.

**Perfis de comportamento** (símbolo QET com tipo nativo, `c.sym`/`c.smap`): o mapa segue o borne casado, então a simulação não muda.

**Bloqueio:** se um borne **em uso** não tem correspondência na coleção (com condutor, ou parte de um perfil), o símbolo fica **bloqueado**, desmarcado e com o motivo (ex.: "borne X9 de KA3 tem condutor e não existe na coleção"). Um borne sem uso que some não bloqueia.

**O que não muda:**
- símbolos do usuário e símbolos que não estão na coleção do app;
- símbolos não marcados ou bloqueados.

## 3. Código
- **QetLib:** guarda o corpo de cada shard (`bodies`). Assim a definição atual da coleção pode ser lida mesmo quando o projeto embutiu outra (`register` e `loadShard` nunca substituem uma definição já em uso).
- **Motor e diálogo:**
  - `symCanon` (comparação canônica);
  - `symSetDef` (troca a definição e limpa os caches de tipo, desenho, geometria e sugestões);
  - `symRestoreDefs`;
  - `symCollectionDefs`, `symTermMap`, `symUses`, `symUpdatePlan`, `symUpdateApply`;
  - `symPreviewSVG`, `symUpdateDialog` e `symUpdateRender`.
- **Desfazer/refazer:** `qetPrepareLoad(d, fromHistory)`, chamado pelo `load` com `keepHistory`, devolve a definição embutida daquele estado do histórico.
- **Ação nova:** `proj.symupdate` (id QET `diagrameditor.update_elements_from_collections`), item no menu Projeto. Inventário regenerado (56 ações).
- **CSS:** `.sulist`, `.suitem`, `.sufig`, `.supv` e `.susum`.

## 4. Testes
`tests/tarefa6-l2d-atualizar.test.mjs` (`npm run test:atualizar`, 11/11, também em `npm test`).

O projeto de teste embute definições antigas alteradas de propósito a partir das da coleção; nenhum `.elmt` é versionado:
- botão NA com perfil de comportamento no S1 do exemplo "Partida direta com selo": bornes invertidos e deslocados, traço a mais;
- bobina passiva com condutor: bornes invertidos e deslocados;
- bobina passiva com um borne extra com condutor: fica bloqueada;
- símbolo fora da coleção.

| Teste | Confere |
|---|---|
| U1 | O projeto aberto usa as definições embutidas; simulação S1 → K1 com selo |
| U2 | Menu Projeto; lista só os 3 diferentes, prévia lado a lado e resumo; fora da coleção não aparece; nada muda antes de aplicar |
| U3 | Bloqueado, desmarcado e com o motivo |
| U4 | Troca as escolhidas; bloqueado e fora da coleção intactos; um passo de desfazer |
| U5 | Condutores nos mesmos bornes (índices remapeados) e perfil do S1 nos bornes 13/14 |
| U6 | Simulação igual |
| U7 | Arquivo salvo embute as definições novas |
| U8 | Desfazer volta tudo (projeto idêntico); refazer aplica de novo |
| U9 | Depois de atualizar, só o bloqueado continua diferente; simulação ligada desativa o comando |
| U10 | Casamento de bornes por uuid, nome único e posição |
| U11 | Sem erros de página |

## 5. Observação sobre comportamento anterior
Ao reabrir um projeto, ou ao desfazer depois que o registro de comportamento foi carregado, símbolos passivos das famílias da Etapa 6 (`E6_SYM`) ganham comportamento automaticamente. Isso vem da V9.9/Etapa 6 e não desta fase. Por isso o teste usa bobinas fora dessas famílias para os casos passivos.

## 6. Fora desta fase
- Atualizar a partir de outra coleção, como uma pasta de `.elmt` do usuário.
- Escolher manualmente o casamento de um borne que não foi encontrado.
