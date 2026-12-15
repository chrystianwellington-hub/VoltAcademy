# Tarefa 5 · fase T5-F — regras de numeração no `.qet`

Somente Web. Branch `feature/autonum-qet`, criado a partir de `feature/autonum-folios` (fase T5-E). Última fase da Tarefa 5.

Referência: formato de arquivo do QElectroTech `b4ee2fb`. Só o **formato** foi lido; o código é próprio (sala limpa) e não copia nada do QET (GPL). O teste usa apenas conteúdo sintético criado no próprio teste; nenhum arquivo `.qet` do acervo foi versionado.

---

## 1. O que é lido do `.qet`
As regras ficam dentro de `<newdiagrams>` no projeto QET:

| No `.qet` | No VoltAcademy |
|---|---|
| `<conductors_autonums current_autonum freeze_new_conductors>` com `<conductor_autonum title formula><part type value increase [initialvalue] [modulus]/>` | regras de **condutor**, regra em uso, Congelar novos |
| `<element_autonums current_autonum freeze_new_elements>` / `<element_autonum>` | regras de **elemento**, regra em uso, Congelar novos |
| `<folio_autonums>` / `<folio_autonum title>` | regras de **folha** |
| `<diagram folio="%autonum" auto_page_num="título">` | folha numerada pela regra (`sheet.an`) |
| `freezeLabel="true"` em `<conductor>` / `<element>` | número de fio / TAG **congelado** |

- Partes com tipo desconhecido são ignoradas; regras sem nenhuma parte válida também. Valores, incrementos e títulos passam pela mesma limpeza do T5-A (sem marcação, limites numéricos, no máximo 40 regras por tipo).
- **Ao abrir:** como antes, todo condutor sem número recebe número. Se o projeto QET tem uma regra de condutor em uso, esse número agora vem da regra (e o contador da regra avança), em vez de "maior + 1".

## 2. O que é gravado no `.qet`
- **Regras não alteradas:** o bloco preservado volta **idêntico** (inclusive atributos que o VoltAcademy não usa, como `auto_break_conductors`).
- **Regras alteradas no VoltAcademy** (título, partes, contador, regra em uso, Congelar novos): o bloco é regravado com `formula` (mesma fórmula do QET), `part`, `current_autonum` e `freeze_new_*`. Atributos extras do bloco original são mantidos.
- **Projeto VoltAcademy com regras e sem `<newdiagrams>`:** é criado `<newdiagrams>` com os três blocos.
- **Folha** com `%autonum` e regra: `auto_page_num="título da regra"`.
- **Congelados:** `freezeLabel="true"` em condutores e elementos; descongelado → `"false"`.
- **Projeto sem regras:** o `.qet` sai exatamente como antes (sem blocos novos e sem propriedade nova).

## 3. Campos que só o VoltAcademy tem
Política, status do projeto, referência cruzada pelo número da folha, "contar por prefixo", máscara de zeros, regra de folha em uso, ids das regras e regra de cada elemento não existem no formato QET. Eles vão numa propriedade do projeto, `voltacademy_autonum` (JSON sanitizado na leitura), e a regra de elementos de símbolos QET vai em `elementInformation voltacademy_an`.

**Ao reabrir:**
- se as regras no `.qet` são as mesmas que o VoltAcademy gravou, tudo volta igual (ids, política, prefixo…);
- se alguém editou as regras no QElectroTech, **valem as regras do `.qet`**, e só política, status e referência cruzada são aproveitados da propriedade.

## 4. Ajuste feito nesta fase
- O número de fio importado do `.qet` era cortado em **12** caracteres. Uma regra pode gerar rótulos maiores (ex.: `W16006000060006f`), que não voltavam iguais. O limite passou a **40** (o mesmo dos rótulos de regra), na importação e no campo de número do fio.
- Números de projetos QET que tinham mais de 12 caracteres agora aparecem completos (antes eram cortados).

## 5. Compatibilidade
- `kind:'comandos-eletricos'`, `version: 6`; nenhum campo novo no formato do VoltAcademy (tudo já existia desde T5-A/T5-E).
- Nenhuma mudança no motor elétrico, CLP, Ladder, CPU, módulos, mapeamento de E/S ou IHM. Nada de Android.

## 6. Validação no acervo de referência (fora do Git)
| Verificação | Resultado |
|---|---|
| `qet-validate` (69 projetos) | 69/69 importados, ida e volta 69/69, preservação 69/69, XML válido 69/69, 0 erros |
| projetos com regras | 12 (31 regras); 10 com regra de condutor/elemento em uso |
| blocos de regras após importar → exportar | 207/207 iguais, exceto o valor do contador quando condutores sem número foram numerados ao abrir |
| regras após exportar → reimportar | 69/69 idênticas |

## 7. Testes
`tests/tarefa5f-autonum-qet.test.mjs` (incluído em `npm run test:autonum` e `npm test`): **10/10** (F10 acrescentado no fechamento).

| # | Verifica |
|---|---|
| F1 | leitura das regras de condutor, elemento e folha; regra em uso; Congelar novos; `auto_page_num` liga a folha à regra (P1) |
| F2 | `freezeLabel` ↔ congelado nos dois sentidos; condutor novo numerado pela regra em uso ("2-05") |
| F3 | regras não alteradas: os 3 blocos voltam idênticos; atributo extra mantido; XML válido |
| F4 | regra editada no VoltAcademy: bloco regravado (título, fórmula, em uso, congelar novos); reabrir dá as mesmas regras |
| F5 | campos só do VoltAcademy voltam; regras editadas no QET prevalecem, com política/status/referência mantidos |
| F6 | projeto sem regras: `.qet` igual ao de antes |
| F7 | projeto novo com regras: `<newdiagrams>` com os 3 blocos; folhas com `%autonum` + `auto_page_num`; reabrir → E1, E2 |
| F8 | conteúdo hostil ou fora do limite: sanitizado, 40 regras no máximo, XML exportado válido |
| F10 | `<diagram conductorAutonum freezeNewConductor freezeNewElement>` na exportação; regra por folha do `.qet` não vira regra em uso; folha importada sem mudança mantém o valor |
| — | nenhum erro de página |

### Regressão desta fase
| Teste | Resultado |
|---|---|
| T5-A … T5-E | 12/12 · 14/14 · 11/11 · 10/10 · 10/10 |
| `test:baseline` | 141/141 |
| `test:eletrica` | 32/32 · 15/15 |
| `lint` | OK |
| `simulacao.test.mjs` (suíte principal) | 709/709 |

### Não executado
- **Abrir no QElectroTech** e **regressão completa:** feitos depois, no fechamento da tarefa — ver `docs/TAREFA5_FECHAMENTO.md`.
- **Outros ambientes:** Firefox, Safari, leitor de tela e aparelho real não foram testados.

## 8. Tarefa 5 concluída
Fases T5-A a T5-F entregues, cada uma no seu branch, encadeados: `feature/autonum-engine` → `-panel` → `-wires` → `-tags` → `-folios` → `-qet`. Nada foi mesclado em `main` nem publicado.
