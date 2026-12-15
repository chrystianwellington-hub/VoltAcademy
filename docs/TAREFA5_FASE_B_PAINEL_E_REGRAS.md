# Tarefa 5 · fase T5-B — painel "Numeração" e gerenciador de regras

Somente Web. Branch `feature/autonum-panel`, criado a partir de `feature/autonum-engine` (fase T5-A).

**Nada é renumerado nesta fase.** O painel e o gerenciador só **escolhem e editam regras**. Aplicar as regras a fios, elementos e folhas começa na fase T5-C (condutores), seguida de T5-D (elementos) e T5-E (folhas).

Referência de comportamento: QElectroTech `b4ee2fb` (painel de seleção, gerenciador de numeração e editor de partes), consultado só para entender o funcionamento. A interface e o código são próprios do VoltAcademy (sala limpa); nada do código GPL foi copiado.

![Painel](evidencias/tarefa5b-numeracao/t5b-painel.png)

---

## 1. Painel "Numeração"
- **Como abrir:** menu ☰ → Exibir → **Painel de numeração**. O item aparece marcado quando o painel está aberto.
- **Linhas Condutor, Elemento e Folha.** Cada uma mostra:
  - a política em vigor;
  - o seletor da regra, onde "Padrão (comportamento atual)" vem acompanhado das regras do projeto;
  - **Atual**, **Incremento** e **Próximo**;
  - os botões **Restaurar** e **Configurar…**.
- **O que significa "Próximo":** é o que um item novo receberia agora.
  - Fio: o maior número + 1 (regra padrão) ou o próximo da regra, pulando números já usados.
  - Elemento: a primeira TAG livre.
  - Folha: o rótulo da próxima folha a ser criada.
- **Atual e Incremento:** vêm do primeiro contador da regra. A regra padrão mostra "auto".
- **Restaurar:** volta os contadores da regra escolhida ao valor inicial (1; cíclico 0; letra "a"; ou o valor inicial da parte). Fica desativado na regra padrão.
- **Encaixe:** à esquerda, à direita (ao lado da barra de ferramentas, sem cobri-la) ou flutuante. No modo flutuante, o painel é arrastado pelo título.
- **O que fica guardado no navegador** (`va.an.panel`): se o painel está aberto, o encaixe e a posição. É uma preferência da interface e não vai para o arquivo do projeto.
- **Quando aparece:** só na folha (vista Diagrama), com um projeto aberto.
- **Celular** (até 600 px): o painel vira uma faixa na parte de baixo, ocupando a largura da tela, mesmo que estivesse flutuante.
- **Desfazer:** trocar a regra no painel e usar Restaurar criam, cada um, **um passo de desfazer**.

## 2. Gerenciador de regras
**Como abrir:** botão **Configurar…** do painel, ou menu Projeto → **Regras de numeração…**. A janela é larga e se ajusta ao celular.

![Gerenciador](evidencias/tarefa5b-numeracao/t5b-gerenciador.png)

**Abas Condutor, Elemento e Folha.** Cada aba tem:
- **Lista de regras:**
  - "Padrão" é fixa, não editável e serve de base para Duplicar;
  - as demais são regras do projeto, com a marca "(em uso)" na regra atual.
- **Botões da lista:**
  - **Nova**;
  - **Duplicar**;
  - **Excluir**: pede um segundo clique de confirmação e avisa quantas folhas ou elementos usam a regra (eles voltam ao padrão);
  - **Usar esta regra**.
- **Nome** da regra. O nome é obrigatório e não pode repetir outra regra da mesma categoria.
- **Contagem por prefixo** (só Elemento): "Contar separado para cada prefixo" gera K1, K2, S1…
- **Editor de partes:** uma tabela com Tipo, Valor, Incremento, Inicial, Módulo e Formato, mais os botões ↑ ↓ × e **+ Parte**. Cada campo só aparece quando faz sentido para o tipo escolhido. Os tipos oferecidos dependem da categoria:
  - **Condutor:** não oferece as partes de elemento.
  - **Folha:** não oferece as partes de elemento nem os contadores por folha.
- **Prévia ao vivo:** 5 números calculados com o contexto da folha atual (por exemplo `W007 · W009 · W011…`).
- **Fórmula (.qet):** mostra a fórmula equivalente. **Montar pela fórmula** cria as partes a partir de uma fórmula digitada (por exemplo `%prefix-%sequf_1.%seqa_1`).
- **Política de atualização:** Ambos, Só novos, Só existentes ou Desabilitado, com uma frase explicando o efeito.
- **Congelar novos** (Condutor e Elemento).
- **Status do projeto**, só informativo nesta tarefa (decisão 6).
- **Aviso:** aparece quando a regra não tem contador, porque todos os itens receberiam o mesmo texto.

**Como as alterações são gravadas**
- Todas as alterações acontecem numa cópia. **Cancelar** e **Fechar** não mudam nada.
- **Salvar** grava tudo de uma vez, num **único passo de desfazer**.
- Ao salvar, referências a regras excluídas (`sheet.an`, `c.an`) são removidas. Desfazer devolve o estado anterior.
- Se nada mudou, Salvar não cria passo de desfazer.

## 3. Proteções
- **Exemplos e exercícios** (`doc.app`) e **simulação em andamento:** o painel e o gerenciador ficam só para consulta, com seleção, Nova, Excluir e Salvar desativados e uma mensagem explicando o motivo (decisão 4).
- **TAGs, números de fio e rótulos de folha não mudam** nesta fase, mesmo com uma regra escolhida. Isso é verificado no teste B11.
- **Dados:** os mesmos campos opcionais da fase T5-A, sem campos novos no arquivo. O formato continua `version: 6`.
- **Segurança:** os textos digitados passam pela sanitização da T5-A e são escapados ao serem exibidos. Não há handlers inline nem `eval`.

## 4. Acessibilidade
- Todos os campos têm rótulo, com `label` ou `aria-label`.
- O painel tem `role="complementary"`, e os botões de ícone (⇤ ⧉ ⇥ ×) têm nome.
- As abas usam `role="tab"` com `aria-selected`, e a lista de regras usa `role="listbox"`/`option`.
- O foco é mantido no campo ou botão depois de cada alteração. Teclado: Tab e Enter.

---

## 5. Testes
`tests/tarefa5b-autonum-painel.test.mjs` (incluído em `npm run test:autonum` e `npm test`): **14/14**.

| # | Verifica |
|---|---|
| B1 | menu Exibir abre e fecha o painel; item marcado; continua aberto após recarregar; × fecha |
| B2 | encaixe esquerda/direita e flutuante arrastável; posição lembrada e mantida ao redesenhar; à direita não cobre a barra de ferramentas |
| B3 | três linhas com regra, atual, incremento e próximo (fio = maior + 1; TAG = primeira livre; folha = próxima) |
| B4 | Cancelar não altera o projeto nem cria passo de desfazer |
| B5 | criar regra, mover partes, incremento, máscara; prévia e fórmula ao vivo; Salvar = 1 passo; desfazer e refazer |
| B6 | abas; duplicar a padrão; montar pela fórmula; nome vazio ou repetido recusado; excluir com confirmação |
| B7 | política, congelar novos e status sobrevivem a salvar e abrir; o painel mostra a política |
| B8 | trocar regra no painel (1 passo); Restaurar; Restaurar desativado na padrão |
| B9 | excluir regra de folha em uso: aviso, referência removida, desfazer devolve; folha sem partes de elemento |
| B10 | exemplo/exercício: só consulta |
| B11 | nada é renumerado |
| B12 | celular 390 px: painel embaixo, sem rolagem horizontal; gerenciador em uma coluna, conteúdo dentro da janela |
| B13 | rótulos, papéis, botões nomeados, teclado |
| — | nenhum erro de página |

![Celular](evidencias/tarefa5b-numeracao/t5b-celular.png)

### Regressão desta fase
| Teste | Resultado |
|---|---|
| `tarefa5a-autonum-motor` | 12/12 |
| `test:baseline` | 141/141 |
| `test:eletrica` | 32/32 · 15/15 |
| `lint` | OK |
| `simulacao.test.mjs` (suíte principal) | 709/709 |

### Não executado
- **Regressão completa (`npm test`):** a cadeia inteira não foi rodada.
- **Outros ambientes:** Firefox, Safari, leitor de tela e aparelho real não foram testados.

## 6. Próxima fase (aguarda aprovação)
**T5-C — condutores por potencial:**
- numerar potenciais novos pela regra e pela política;
- congelar números digitados (`w.nf`, decisão 2);
- **Renumerar…** com escopo (locais selecionados, folhas De/Até, projeto inteiro) e prévia "antes → depois / mantidos (motivo)";
- Cancelar não altera nada; aplicar = um passo de desfazer.
