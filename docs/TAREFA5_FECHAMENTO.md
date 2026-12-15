# Tarefa 5 · fechamento — pendências concluídas (somente Web)

Branch `feature/autonum-qet` (PR de revisão para `main`, sem merge). Android suspenso por decisão do proprietário (2026-12-15): entregas só Web até a validação; `android/` não foi alterado.

## 1. Aviso de pontos sem número
Com a política "Só existentes" ou "Desabilitado", pontos (redes) novos ficam sem número de condutor. Agora isso aparece:
- **Painel Numeração**, linha Condutor: "⚠ n pontos sem número — use Renumerar…" (`data-anv="unnum"`, `role="status"`).
- **Listas**: "⚠ n pontos sem número de condutor. Use “Renumerar fios” para numerar." (`#tUnnum`), ao lado do botão Renumerar fios.
- A contagem (`anUnnumbered()`) considera uma rede sem número quando nenhum dos seus fios tem número. O aviso some depois de Renumerar.

Evidências: `docs/evidencias/tarefa5-semnumero/painel.png` e `listas.png`.

## 2. Conferência no QElectroTech real
O QElectroTech 0.9 (pacote Ubuntu `1:0.9-2build2`) foi instalado no ambiente de testes e executado sob Xvfb. Ele abriu três `.qet` sintéticos exportados pelo VoltAcademy, montados a partir dos exemplos embutidos, com regras de condutor, elemento e folha. Nenhum desses arquivos vai para o Git.

| Verificação | Resultado |
|---|---|
| Abre o projeto, folhas e condutores | OK nos 3 arquivos; apenas avisos de idioma no log |
| Regra de elemento em uso ("K") | aparece selecionada |
| Regra de condutor em uso ("Por folha") | **não aparecia** → corrigido, agora aparece nos 3 |
| Regra de folha | combo vazio, igual ao arquivo de referência do próprio QElectroTech (`every_feature.qet`). O QET não grava uma regra de folha "em uso". |

**Correção feita.** O QElectroTech lê a regra de condutor em uso **por folha**, nos atributos `conductorAutonum`, `freezeNewConductor` e `freezeNewElement` de cada `<diagram>`. A exportação passa a gravar esses atributos sempre que o projeto tem regras. A única exceção são as folhas importadas de um `.qet` cujas regras não mudaram: nelas os valores originais voltam como estavam, porque um projeto QET pode ter uma regra diferente em cada folha.

Na importação, a regra por folha **não** vira regra em uso do projeto, porque o VoltAcademy só tem uma regra em uso. A primeira tentativa fazia isso e o acervo acusou diferença em `Projet_vierge.qet`, que usa três regras diferentes por folha. Essa tentativa foi descartada.

Evidências: `docs/evidencias/tarefa5-qelectrotech/qet09-abre-exportado.png` e `qet09-regras-em-uso.png` (os três arquivos, depois da correção).

## 3. Regressão encontrada pela suíte completa
Rodar a cadeia `npm test` inteira pela primeira vez revelou uma falha que vinha da T5-F: **Etapa 8-7**. Um `freezeLabel="true"` definido no editor avançado (atributos QET) saía como `"false"`, porque a exportação calcula `freezeLabel` pelo congelamento do VoltAcademy.

**Correção.** No editor avançado de elemento e de condutor, o atributo `freezeLabel` agora é o próprio congelamento:
- `true` congela a TAG ou o número (`c.nf` / `w.nf`);
- `false` descongela;
- ao abrir o editor, o campo mostra o estado atual.

O teste 8-6 passou a conferir o congelamento real (`c.nf`) em vez do atributo guardado.

## 4. Testes
| Teste | Resultado |
|---|---|
| T5-C (com C11, aviso sem número) | 12/12 |
| T5-F (com F10, `conductorAutonum` por folha) | 10/10 |
| Etapa 8 (editor avançado) | 13/13 |
| `qet-validate` (69 projetos do acervo) | 69/69 importados, ida e volta 69, preservação 69, XML válido 69, 0 erros |
| Blocos de regras do acervo | 207/207 iguais (exceto contador avançado) |
| QElectroTech 0.9 abrindo `.qet` exportados | 3/3 (seção 2) |
| `npm test` completo (cadeia inteira, de uma vez) | código 0 — detalhe na seção 5 |

## 5. Suíte completa
Rodada de uma vez, depois de todas as correções acima: **`npm test` terminou com código 0**.

| Parte da cadeia | Resultado |
|---|---|
| `simulacao.test.mjs` (suíte principal) | 709/709 |
| Etapa 6 · Etapa 7 · Etapa 8 | 17/17 · 17/17 · 13/13 |
| Ampliação da folha · Área de trabalho (T3-1) | 41/41 · 20/20 |
| T4-A · T4-B · T4-C · T4-D · T4-E | 16/16 · 15/15 · 12/12 · 30/30 · 15/15 |
| Papel de saída do PDF (T3-3/T3-4) | 15/15 |
| T5-A · T5-B · T5-C · T5-D · T5-E · T5-F | 12/12 · 14/14 · 12/12 · 10/10 · 10/10 · 10/10 |

Fora da cadeia, rodados à parte:
- `lint`: OK
- `test:baseline`: 141/141
- `test:eletrica`: 32/32 cenários · 15/15 exemplos
- `test:qet`: 9/9
- `test:web`: 6/6

A primeira rodada da cadeia parou na Etapa 8-7 (seção 3); a rodada acima é posterior à correção.

## 6. Continua pendente (fora do alcance deste ambiente)
- Firefox e Safari/WebKit: só o Chromium está disponível, e instalar outros navegadores do Playwright não é permitido aqui.
- Leitor de tela real.
- Aparelho real (celular do proprietário).
- Versões do QElectroTech mais novas que a 0.9 (o acervo de referência é 0.100/0.200). Só a 0.9 do Ubuntu foi aberta.
- Sincronizar a pasta local do proprietário: não há computador ligado por Remote Control nesta sessão.
- Merge em `main`: aguarda autorização explícita.
