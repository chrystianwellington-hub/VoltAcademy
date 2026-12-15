# Tarefa 5 · fase T5-D — elementos (TAGs)

Somente Web. Branch `feature/autonum-tags`, criado a partir de `feature/autonum-wires` (fase T5-C).

Referência de comportamento: QElectroTech `b4ee2fb` (autonumeração de elementos, com rótulo por regra, rótulos congelados e elementos ligados — bobina e contatos — com o mesmo rótulo). Só o comportamento foi usado como referência; o código é próprio (sala limpa) e não copia nada do QET (GPL).

![Numerar elementos](evidencias/tarefa5d-elementos/t5d-numerar.png)

---

## 1. Elementos novos: regra e política
| Situação | Comportamento |
|---|---|
| Sem regra escolhida (todo projeto antigo) | **Igual a antes:** prefixo do tipo + próximo número livre (`nextTag`, mesmo código) |
| Regra escolhida e política **Ambos** ou **Só novos** | o elemento novo recebe o próximo rótulo da regra, sem repetir TAGs existentes; o item fica marcado com a regra (`c.an`) |
| Contato, contato auxiliar, cabo IN, contato de relé térmico | continuam herdando a TAG da última bobina / cabo OUT / relé térmico, como antes |
| Política **Só existentes** ou **Desabilitado** | o elemento novo usa a TAG padrão; a regra só é usada em Numerar |
| **Congelar novos** | o elemento novo já nasce congelado (`c.nf`) |

**Contexto da regra:** `%prefix` vem da TAG (letras iniciais) ou do tipo; `%F`, `%id` e os contadores por folha usam a folha do elemento; `%c` e `%l` usam a coluna e a linha da grade da folha. Com **Contar por prefixo**, cada prefixo tem a sua contagem (K-01, K-02 · S-01, S-02).

## 2. TAGs congeladas
- **No inspetor:**
  - digitar uma TAG diferente congela o elemento (decisão 2);
  - a nova caixa **"TAG congelada (não muda ao renumerar)"** marca ou desmarca o congelamento de todo o grupo com a mesma TAG (bobina e contatos, cabo OUT e IN);
  - a caixa não aparece para CLP e módulos.
- **Na numeração:** grupos congelados são **mantidos**, e os outros não repetem a TAG deles.

## 3. Numerar elementos (prévia)
**Onde abrir:**
- botão **Numerar…** no painel Numeração (linha Elemento);
- menu Projeto → **Numerar elementos (TAGs)…**;
- o comando anterior **Renumerar TAGs** (V9.4) agora abre a mesma prévia.

**Opções:**
- **Regra:** Padrão (prefixo + número) ou uma regra do projeto.
- **Aplicar a:** elementos selecionados, folhas De/Até ou projeto inteiro. Com seleção, o diálogo já abre em "selecionados".
- **Substituir também TAGs congeladas** e **Incluir TAGs de outra regra ou fora do padrão:** exigem a caixa de confirmação.

**Grupos:** elementos com a mesma TAG formam um grupo e recebem a mesma TAG nova. Um grupo entra no escopo se qualquer membro estiver no escopo; os membros fora do escopo mudam junto, e a prévia avisa ("+1 fora do escopo, mudam junto").

**Ordem:** folha, coluna e posição do primeiro elemento do grupo.

**Prévia:** tabela folha · antes → depois · itens; resumo "n mudam · n já estão certos · n mantidos"; lista "Mantidos" com o motivo:
- `congelada`;
- `segue outra regra`;
- `TAG fora do padrão prefixo+número` (ex.: BOT-A).

**Aplicar (n):** um passo de desfazer. **Cancelar** não altera nada.

**Bloqueios:**
- política **Só novos** ou **Desabilitado**: a numeração fica desligada;
- exemplo ou exercício aberto, sessão fechada ou simulação em andamento;
- proteção marcada sem confirmação;
- nada a mudar.

## 4. O que nunca é renumerado
- CLP, CPU e módulos: TAG, configuração, programa Ladder e endereços de E/S ficam idênticos; as TAGs deles ficam reservadas para não haver repetição.
- IHM: ligada por id/endereço, não por TAG; fica idêntica.
- Elementos sem TAG (alimentação, anotações).
- Exemplos e exercícios (dispositivos da aplicação são ligados por TAG).

## 5. Compatibilidade
- `kind:'comandos-eletricos'`, `version: 6`; só campos opcionais (`c.an`, `c.nf`, `doc.autonum.elem`), já sanitizados desde a T5-A.
- Sem regra, o comportamento ao criar elementos e o resultado de Numerar (projeto) são idênticos ao Renumerar TAGs anterior (teste D1).
- A função antiga `renumberTags()` continua existindo sem alteração.
- Nenhuma mudança no motor elétrico, CLP, Ladder, CPU, módulos, mapeamento de E/S ou IHM. Nada de Android.

## 6. Testes
`tests/tarefa5d-autonum-elementos.test.mjs` (incluído em `npm run test:autonum` e `npm test`): **10/10**.

O teste usa um projeto sintético de 2 folhas: bobina K7 na folha 1 com contato na folha 2, cabo W1 OUT/IN atravessando as folhas, botões, sinaleiro e bobina K3 com contato.

| # | Verifica |
|---|---|
| D1 | sem regra: Numerar (projeto) = Renumerar TAGs anterior; bobina e contato em outra folha mudam juntos; cabo OUT/IN juntos; desfazer volta |
| D2 | regra `%prefix-%seqt_1` por prefixo: prévia antes → depois; Cancelar não muda nada; Aplicar = 1 passo; itens marcados com a regra; desfazer |
| D3 | elementos novos pela regra; contato novo herda a TAG da bobina; Só existentes usa a TAG padrão; Congelar novos |
| D4 | TAG digitada congela e é mantida; caixa "TAG congelada" marca/desmarca o grupo inteiro |
| D5 | TAG de outra regra e fora do padrão mantidas com motivo; incluí-las pede confirmação |
| D6 | selecionados: o grupo inteiro muda, com aviso; folhas De/Até |
| D7 | exemplo com CLP: CLP/módulos (TAG, configuração, programa, E/S) e IHM idênticos |
| D8 | Só novos desliga; `an`/`nf` sobrevivem a salvar e abrir; exemplo/exercício bloqueado |
| D9 | painel e menu Projeto abrem a prévia; campos com rótulo; celular 390 px sem rolagem horizontal |
| — | nenhum erro de página |

### Regressão desta fase
| Teste | Resultado |
|---|---|
| T5-A / T5-B / T5-C | 12/12 · 14/14 · 11/11 |
| `test:baseline` | 141/141 |
| `test:eletrica` | 32/32 · 15/15 |
| `lint` | OK |
| `qet-validate` (69 projetos de referência) | 69/69 importados, ida e volta e preservação idênticas, 0 erros |
| `simulacao.test.mjs` (suíte principal) | 709/709 |

### Não executado
- **Regressão completa:** a cadeia `npm test` inteira não foi rodada de uma vez.
- **Outros ambientes:** Firefox, Safari, leitor de tela e aparelho real não foram testados.

## 7. Próxima fase (aguarda aprovação)
**T5-E — folhas:**
- regra de numeração de folhas (`%id`, texto, contadores) no lugar do "automático";
- renumerar folhas com prévia, mantendo as folhas com número manual;
- atualização das referências cruzadas e do cartucho.
