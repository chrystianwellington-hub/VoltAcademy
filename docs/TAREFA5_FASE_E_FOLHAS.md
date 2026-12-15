# Tarefa 5 · fase T5-E — folhas (páginas)

Somente Web. Branch `feature/autonum-folios`, criado a partir de `feature/autonum-tags` (fase T5-D).

Referência de comportamento: QElectroTech `b4ee2fb` (numeração automática de folhas com `%autonum` e regra de folha). Só o comportamento foi usado como referência; o código é próprio (sala limpa) e não copia nada do QET (GPL).

![Numerar folhas](evidencias/tarefa5e-folhas/t5e-numerar.png)

---

## 1. `%autonum` no número da folha
- O campo "Numeração / referência" da folha (e o padrão do projeto) agora aceita **`%autonum`**. Ele é trocado pelo rótulo da regra de folha.
- **Qual regra:** a regra da própria folha (`sheet.an`); sem ela, a regra escolhida no painel; sem nenhuma, o padrão (posição da folha).
- **Sempre calculado, nunca guardado:** a sequência segue a ordem atual das folhas que usam a mesma regra. Por isso **adicionar, remover, duplicar ou reordenar** folhas recalcula na hora:
  - o número no cartucho (`%{folio}`);
  - o índice do PDF;
  - as referências cruzadas;
  - o total (`%total`).
- Pode ser combinado com texto: `E-%autonum`, `%autonum/%total`.
- As regras de folha agora podem usar **Nº da folha** (`%id`), além de texto, contadores, letras, instalação e localização.

**Sem regra e sem `%autonum` (todo projeto antigo): nada muda.** O padrão continua `%id/%total`.

## 2. Folhas novas
| Política (regra escolhida) | Folha nova |
|---|---|
| **Ambos** ou **Só novos** | recebe `%autonum` e a regra (`sheet.an`) e já aparece com o próximo rótulo |
| **Só existentes** ou **Desabilitado** | numeração automática do projeto, como antes |
| sem regra escolhida | como antes |

O painel mostra em "Próximo" o rótulo que a próxima folha receberá.

## 3. Numerar folhas (prévia)
**Onde abrir:** botão **Numerar…** na linha Folha do painel, ou menu Projeto → **Numerar folhas…**.

**Opções:**
- **Regra:** Padrão (automático do projeto) ou uma regra de folha. Padrão remove `%autonum` e a regra das folhas do escopo.
- **Aplicar a:** folhas De/Até ou projeto inteiro.
- **Substituir também números digitados** e **Incluir folhas de outra regra:** exigem a caixa de confirmação.

**Prévia:** tabela folha · antes → depois; resumo "n mudam · n já estão certas · n mantidas"; lista "Mantidas" com o motivo:
- `número digitado` (folha com número próprio, sem `%autonum` — decisão 2);
- `segue outra regra`.

**Aplicar (n):** um passo de desfazer. **Cancelar** não altera nada.

**Bloqueios:** política Só novos ou Desabilitado; exemplo ou exercício aberto, sessão fechada ou simulação em andamento; proteção marcada sem confirmação; nada a mudar.

## 4. Referências cruzadas (decisão 5)
- **Padrão:** posição da folha, como antes ("→ 3.4").
- **Opção do projeto** (Regras de numeração → aba Folha → "Referências cruzadas"): **Número da folha** ("→ E-03.4"). Vale para bobina ↔ contatos, cabos OUT/IN e o inspetor. Salvar = um passo de desfazer.

## 5. Índice do PDF
Folhas com `%autonum` aparecem como "Folha E-02 · Comando". As demais continuam "Folha 2 · Comando", como antes.

## 6. Compatibilidade
- `kind:'comandos-eletricos'`, `version: 6`; só campos opcionais: `sheet.folio` (já existia), `sheet.an` e `doc.autonum.folio` (sanitizados desde a T5-A) e `doc.autonum.xref = 'folio'` (novo, opcional).
- `.qet`: o número da folha continua exportado como está no campo (`%autonum` incluído). Ler e gravar as regras do QET fica para a T5-F. Nenhum dos 69 projetos de referência usa `%autonum`; ida e volta continuam idênticas.
- Nenhuma mudança no motor elétrico, CLP, Ladder, CPU, módulos, mapeamento de E/S ou IHM. Nada de Android.

## 7. Testes
`tests/tarefa5e-autonum-folhas.test.mjs` (incluído em `npm run test:autonum` e `npm test`): **10/10**.

O teste usa um projeto sintético de 3 folhas com bobina K1 na folha 1 e contato K1 na folha 3, e as regras `E-NN` e `P%id`.

| # | Verifica |
|---|---|
| E1 | sem regra: 1/3, 2/3, 3/3 e referência "3.4" como antes; exemplos inalterados; `%autonum` sem regra = posição |
| E2 | Numerar (projeto): prévia; Cancelar; Aplicar = 1 passo; cartucho com E-01; índice do PDF "Folha E-02 · Comando"; desfazer/refazer |
| E3 | reordenar, remover, adicionar (folha nova com a regra) e duplicar recalculam números e índice |
| E4 | número digitado e folha de outra regra mantidos com motivo; incluir pede confirmação |
| E5 | folhas De/Até (sequência só das folhas da regra); Padrão volta ao automático sem campos extras |
| E6 | referência cruzada padrão por posição; opção "Número da folha" → "E-03.c" no desenho; desfazer |
| E7 | políticas Desabilitado, Só existentes e Só novos; exemplo/exercício bloqueado |
| E8 | salvar e abrir mantêm `%autonum`, regra da folha e opção de referência |
| E9 | painel e menu Projeto abrem a prévia; campos com rótulo; celular 390 px sem rolagem horizontal |
| — | nenhum erro de página |

### Regressão desta fase
| Teste | Resultado |
|---|---|
| T5-A / T5-B / T5-C / T5-D | 12/12 · 14/14 · 11/11 · 10/10 |
| `test:baseline` | 141/141 |
| `test:eletrica` | 32/32 · 15/15 |
| `lint` | OK |
| `qet-validate` (69 projetos de referência) | 69/69 importados, ida e volta e preservação idênticas, 0 erros |
| `simulacao.test.mjs` (suíte principal) | 709/709 |

### Não executado
- **Regressão completa:** a cadeia `npm test` inteira não foi rodada de uma vez.
- **Outros ambientes:** Firefox, Safari, leitor de tela e aparelho real não foram testados.

## 8. Próxima fase (aguarda aprovação)
**T5-F — `.qet` (decisão 1):**
- importar as regras do QET (`conductors_autonums`, `element_autonums`, `folio_autonums`) para `doc.autonum`;
- ler `freezeLabel` de condutores e elementos como congelado, e `folio="%autonum"` com `auto_page_num` como regra da folha;
- exportar as regras e flags sem perder a preservação atual;
- validar no acervo: 69/69 ida e volta.
