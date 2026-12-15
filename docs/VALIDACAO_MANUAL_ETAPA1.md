# Etapa 1 — Roteiro de validação manual (motor de folhas expansíveis)

- **Branch:** `feature/sheet-expansion-engine`. O código validado é o do HEAD `2952814`; o commit deste roteiro só altera documentação.
- **`main`:** `ec990b7`, sem a Etapa 1.
- **Quem preenche:** o proprietário. Marque ✅, ❌ ou "obs." em cada item.
- **Regra de aprovação:** falhar em coordenadas, conectividade, dimensões de símbolos ou abertura de projetos antigos reprova a etapa (critérios de aceite, "Decisão").

## 0. Como abrir a build de avaliação

Use uma das três formas:
1. **Arquivo único (offline):** `dist/VoltAcademy-Comandos-Eletricos.html` da branch, ou o anexo enviado na conversa. Basta abrir com duplo clique no Chrome, no Edge ou no Firefox.
2. **Artefato (versão 49):** https://claude.ai/artifact/VhcgWftLBFuqeUVsjGFFuV. É a mesma build de `2952814`.
3. **Build Web (`www/`):** na branch, rode os dois comandos abaixo e abra `http://localhost:8080`.

```bash
npm run build:web
```

```bash
npx http-server www -p 8080
```

O comando `npx http-server` é só uma sugestão de servidor local; ele não faz parte dos scripts do projeto.

> Dica: use um projeto de exemplo, por exemplo **Partida direta com selo**, ou um projeto seu salvo antes desta etapa, para conferir a compatibilidade.

## 1. Geometria física (critério A)

| # | Ação | Resultado esperado | ✅/❌ |
|---|---|---|---|
| 1.1 | Abra uma folha A3 paisagem. Clique em área vazia (nada selecionado) e abra o **Painel do projeto** (ícone de controles no canto superior direito). No cartão **Folha atual**, leia a linha de ampliação. | "Sem ampliação · folha 420×297 mm · célula 33,8×47 mm" | |
| 1.2 | Clique **+ Coluna**. | A folha fica mais larga à direita. A régua ganha a coluna 13 com a mesma largura das outras. O texto passa a "+1 coluna(s) … folha 453,8×297 mm". | |
| 1.3 | Clique **+ Linha**. | A folha fica mais alta embaixo. A nova linha tem a mesma altura das outras. | |
| 1.4 | Clique **+ Coluna** mais 5 vezes e **+ Linha** mais 3 vezes, alternando. | Nenhuma coluna ou linha encolhe. A régua mantém o espaçamento. | |
| 1.5 | Olhe o carimbo. | Ele fica no novo canto inferior direito, com o mesmo tamanho, e mostra "FORMATO AMPLIADO" com o tamanho real em mm. | |
| 1.6 | Botão direito em área vazia da folha. | O menu mostra "Adicionar coluna (amplia a folha)", "Remover última coluna" e os equivalentes de linha. | |

## 2. Preservação do desenho (critério B)

| # | Ação | Resultado esperado | ✅/❌ |
|---|---|---|---|
| 2.1 | Compare a posição dos componentes antes e depois de ampliar. | Nada se move nem muda de tamanho. | |
| 2.2 | Confira TAGs, bornes e fios. | Continuam no mesmo lugar e conectados. | |
| 2.3 | Veja as referências cruzadas sob uma bobina (ex.: "13-14 1.3"). | Os números de coluna não mudam. | |
| 2.4 | Arraste um componente para a coluna nova e solte. | Ele vai para a área nova; não fica preso na borda antiga. | |
| 2.5 | Ctrl+Z. | O componente volta ao lugar. | |
| 2.6 | Na coluna nova, clique num componente, depois faça seleção por retângulo envolvendo-o. | O clique seleciona exatamente o componente sob o cursor; o retângulo seleciona só o que está dentro. | |
| 2.7 | Dê zoom (roda do mouse e botões +/−) sobre a área nova e use **Enquadrar folha**. | O zoom acompanha o cursor; o enquadramento mostra a folha ampliada inteira, sem cortar a última coluna nem o carimbo. | |
| 2.8 | Insira um componente da biblioteca dentro da coluna nova e ligue um fio a um componente antigo. | Inserção e ligação normais; o fio conecta nos bornes certos. | |

## 3. Persistência e histórico (critério C)

| # | Ação | Resultado esperado | ✅/❌ |
|---|---|---|---|
| 3.1 | Ctrl+Z várias vezes e depois Ctrl+Y. | Desfazer reduz a folha passo a passo; refazer amplia de novo. | |
| 3.2 | Salve o projeto em arquivo, feche e reabra o arquivo. | Mesma folha ampliada, mesmas células, mesmo desenho. | |
| 3.3 | Recarregue a página (F5) e escolha Continuar. | Mesmo resultado do 3.2. | |
| 3.4 | Na árvore do projeto, botão direito na folha → Duplicar folha. | A cópia tem o mesmo tamanho ampliado. | |
| 3.5 | Abra um projeto salvo antes desta etapa. | Abre igual a antes, sem perguntas e sem ampliação. | |

## 4. Remoção segura (critério D)

| # | Ação | Resultado esperado | ✅/❌ |
|---|---|---|---|
| 4.1 | Com a última coluna acrescentada vazia, clique **− Coluna**. | A folha fica mais estreita, uma célula a menos. | |
| 4.2 | Coloque um componente na última coluna acrescentada e clique **− Coluna**. | A remoção é bloqueada. Aparece uma mensagem com a TAG do componente ("não está vazia… nada foi apagado"). | |
| 4.3 | Remova todas as faixas acrescentadas e clique **− Linha** mais uma vez. | A remoção é bloqueada com "tamanho mínimo do formato". | |

## 5. Exportação e impressão (critério E)

| # | Ação | Resultado esperado | ✅/❌ |
|---|---|---|---|
| 5.1 | Menu **Projeto → Exportar SVG da folha**. | O arquivo tem o tamanho da folha ampliada e mostra o carimbo no canto. | |
| 5.2 | Menu **Projeto → Exportar PDF…** (Ctrl+P), modo **Ajustar à página**, papel A3. | A folha inteira aparece, centralizada, sem corte e sem esticar. O rodapé mostra a escala (%). | |
| 5.3 | PDF no modo **Manter 1:1**. | Escala 1. O rodapé avisa "ATENÇÃO … pode ficar cortado". | |
| 5.4 | PDF no modo **Formato da folha ou maior**. | A página tem o tamanho da folha ampliada. Nada é cortado. | |
| 5.5 | Menu **Projeto → Imprimir…**. | A prévia de impressão mostra a folha inteira, proporcional. | |

Para comparar, os PDFs de referência gerados pelo teste estão em `docs/evidencias/etapa1-ampliacao/folha-ampliada-{fit,keep,large}.pdf`.

## 6. Regressão rápida (critério F)

| # | Ação | Resultado esperado | ✅/❌ |
|---|---|---|---|
| 6.1 | Inicie a simulação de um exemplo e acione os botões. | O comportamento é igual ao de antes (motor elétrico não alterado). | |
| 6.2 | Biblioteca: busque um símbolo e insira-o na coluna nova. | A inserção ocorre normalmente. | |
| 6.3 | Importe e exporte um `.qet`. | Igual a antes (a importação não foi alterada nesta etapa). | |

## 7. Resultado

- [ ] APROVADO
- [ ] APROVADO COM RESSALVAS (listar):
- [ ] REPROVADO (listar os itens ❌):

Observações do proprietário:

## 8. Validação automatizada já executada (referência)

Executada em worktree limpo no commit `2952814` (node v22.23.5, Playwright 1.63.0, Chromium headless, 2026-12-15). Referência QElectroTech: código-fonte `b4ee2fb` (somente leitura, nenhum `.qet` de exemplo foi versionado).

| Comando | Saída | Resultado |
|---|---|---|
| `npm test` | 0 | 709/709 verificações; E6 17/17, E7 17/17, E8 13/13, Ampliação 41/41; 0 falhas |
| `node tests/baseline-v8.test.mjs` | 0 | 141/141 |
| `node tests/baseline-eletrica.test.mjs` | 0 | 32/32 e 15/15 |
| `node tests/qet-library.test.mjs` | 0 | 9/9 |
| `npm run test:web` | 0 | 6/6 |
| `npm run lint` | 0 | OK |
| `npm run qet:e6` | 0 | OK |
| `node scripts/qet-validate.mjs --src <qet@b4ee2fb>` | 0 | 69/69 importados; ida e volta, XML válido e campos preservados 69/69; 0 erros de página |
| `npm run build:web` | 0 | Web OK · v0.8.0 (2) · build 2952814 · offline |

A build `dist/VoltAcademy-Comandos-Eletricos.html` reconstruída tem o mesmo SHA-256 da versão no commit (build reproduzível).

**Não executado (fica para a validação manual):** Firefox e Safari, impressão física em papel, abertura no celular e no Android (V9 é somente Web; nenhum APK foi gerado).

## 9. Integração futura em `main` (proposta, não executada)

Grafo real (2026-12-15):

```
* ca07d54 (feature/sheet-expansion-engine) docs: roteiro de validação manual
* 2952814 testes de zoom, hit-testing e impressão
* 799268a importação .qet restaurada (áreas protegidas)
* 2570131 motor de folhas expansíveis (sheetModel)
| * ec990b7 (main) revert de c298fd8
|/
* c298fd8 primeira implementação da ampliação
* 66c1ea1 Etapa 8
```

A base comum é `c298fd8`. Um merge simples da branch em `main` **não** reaplicaria `c298fd8`: o Git considera essa alteração já incorporada e mantém o revert `ec990b7`, e os commits seguintes dependeriam de código ausente (conflitos ou build quebrada).

Simulação feita sem alterar `main` (`git merge-tree`, worktree temporário descartado):
- merge simples `main` + branch: **14 conflitos**;
- revert de `ec990b7` seguido do merge: **sem conflitos**, e a árvore resultante é **idêntica** à da branch.

Procedimento proposto, somente após aprovação:

1. Em uma branch de integração a partir de `main`: `git revert ec990b7` (revert do revert; reaplica `c298fd8`).
2. `git merge --no-ff feature/sheet-expansion-engine`.
3. Rodar `npm test`, baselines, `qet-validate`, `npm run build`, e confirmar que o `dist/` resultante é idêntico ao da branch.
4. Só então avançar `main`, com autorização explícita.

Alternativa equivalente: rebase da branch sobre `main` com o revert do revert como primeiro commit.
