# Etapa 7 — Ferramentas de edição QElectroTech na Web

Ponto de reversão: `900900e` (Etapa 6). Somente Web. O formato do projeto continua `version: 6`; só há campos opcionais novos. O CLP não foi alterado.

## 1. Funções escolhidas (matriz da Etapa 1, seção 3)

| Função QET | Situação antes | Etapa 7 |
|---|---|---|
| Seleção | sem filtro por tipo | Filtro de seleção (Tudo / Componentes / Condutores / Textos e formas) para seleção por janela e Ctrl+A; a escolha é lembrada; Del exclui vários condutores |
| Propriedades rápidas do elemento | só TAG e simulação | Painel lateral "Edição rápida": rotação 0/90/180/270, espelho, informações do elemento (descrição, designação, função, localização, comentário, fabricante, referência, fornecedor, quantidade e qualquer outra vinda do arquivo) |
| Textos / TAG | TAG editável, textos dinâmicos perdidos | Textos dinâmicos preservados; ao trocar a TAG, o texto do usuário que repetia a TAG antiga acompanha |
| Bornes | já preservados | sem mudança (mapa de bornes das Etapas 3 e 6) |
| Condutores | número, cor, seção | + função, protocolo de tensão e fórmula editáveis; texto QET original do condutor preservado; bicolor, estilo, alinhamentos, números sequenciais etc. preservados |
| Rotação / espelho | ações R / M | também no painel |
| Folhas e cartuchos | cartucho fixo | Nome e numeração da folha no painel (sem seleção) com botão para a janela de folha/cartucho (Shift+F2). Modelo de cartucho QET (`titleblocktemplate`) e modelos embutidos no projeto preservados e reexportados; editor de modelos de cartucho fica para etapa futura |

A interface segue a linguagem visual do VoltAcademy (painel lateral, grupos recolhíveis, cartões). Nenhuma janela do aplicativo desktop foi incorporada nem copiada. Nenhum código GPL do QElectroTech foi copiado.

## 2. Preservação de dados QElectroTech (nada é descartado em silêncio)

Na importação, os dados sem equivalente no VoltAcademy ficam guardados no projeto, no campo `qx` de cada item:
- **Elemento:** uuid, atributos (`z`, `freezeLabel`, `prefix`…) e blocos (`dynamic_texts`, `texts_groups`, `links_uuids`, `properties`, `sequentialNumbers`, `inputs`…).
- **Condutor:** atributos (bicolor, cor 2, traço, estilo, alinhamentos, uuid…) e `sequentialNumbers`. Função, protocolo e fórmula vão para os campos editáveis `qfn`, `qtp` e `qfx`.
- **Folha:** modelo de cartucho, uuid, `displayAt`, autonumeração, propriedades, imagens, tabelas e formas Polygon/Path.
- **Projeto:** uuid, `newdiagrams`, modelos de cartucho, cabos, réguas de bornes, contadores e propriedades.

Na exportação, a precedência é: valor padrão < valor preservado < valor calculado pelo editor. O calculado inclui posição, orientação, espelho, ligações, TAG, número, cor, seção, função e folio.

Regras de segurança da exportação:
- Cada bloco preservado é revalidado com o DOMParser antes de ser escrito. Um bloco inválido ou injetado é descartado e contado em `stats.qxDropped`.
- Nomes de atributo inválidos são filtrados e os valores são escapados.
- Um uuid repetido (cópia de elemento) é regenerado e os `links_uuids` antigos não acompanham a cópia.

Número do condutor: o VoltAcademy unifica o número por potencial. O texto QET exato do condutor fica em `qn` e volta no .qet enquanto o número VoltAcademy daquele fio não for alterado. Quando os dois diferem, o número VoltAcademy é gravado no atributo extra `voltacademy_no`, que garante a ida-volta no próprio VoltAcademy. O QElectroTech ignora esse atributo.

O relatório de importação ganhou a linha "Preservado sem edição". Imagens, tabelas e formas Polygon/Path deixaram de aparecer como "não suportado".

Limite: 3 MB de blocos preservados por projeto. Acima disso, os blocos excedentes são listados como "bloco grande demais (não preservado)" e aparece um aviso. O salvamento automático do navegador continua sujeito à cota do localStorage; se ela estourar, o aviso existente sugere salvar em arquivo.

## 3. Estado do diagrama

- Abrir e fechar (Esc) as janelas de folha/cartucho, projeto, condutor, listas e editor de símbolos, e alternar o painel lateral, mantém seleção, zoom, rolagem, folha e histórico.
- **Correção:** a janela do fio trocava a seleção e não a devolvia ao fechar; agora devolve.
- Desfazer/Refazer agora mantêm a seleção do que ainda existe na folha. Antes, zeravam a seleção, e o atalho seguinte (por exemplo Ctrl+D) ficava sem alvo.
- O grupo "Edição rápida" continua aberto entre edições.

## 4. Atalhos e menu de contexto (todos testados)

| Ação | Tecla | Ação QET |
|---|---|---|
| Girar | R | rotate_selection |
| Espelhar | M | mirror_horizontal |
| Excluir (inclui vários condutores) | Del | delete_selection |
| Desfazer / Refazer | Ctrl+Z / Ctrl+Y | — |
| Copiar / Colar / Recortar / Duplicar | Ctrl+C / Ctrl+V / Ctrl+X / Ctrl+D | copy / paste / cut / duplicate |
| Selecionar tudo (respeita o filtro) | Ctrl+A | select_all |
| Editar TAG e textos | F2 | edit_selection |
| Propriedades da folha | Shift+F2 | edit_diagram_properties |
| Mostrar/ocultar painel | Ctrl+J | — |

O menu de contexto da folha ganhou "Filtro de seleção: … (trocar)". Nenhum atalho novo foi criado.

## 5. Testes

- `tests/etapa7-editor-qet.test.mjs`: 17 verificações (`npm run test:e7`; também incluído em `npm test`). O .qet de teste é gerado a partir de um exemplo do próprio VoltAcademy; nenhum arquivo do QElectroTech entra no repositório.
- `scripts/qet-validate.mjs --src <pasta>`: agora passa por salvar → reabrir e confere que todo atributo e bloco não calculado do original volta no exportado. Resultado com 69 projetos do QElectroTech (clone local, fora do repositório): importação, ida-volta e preservação 69/69, XML válido 69/69, nenhum "não suportado". Foram 13 112 blocos preservados (tabela 21, imagem 134, Polygon 11, Path 3). Os 3 condutores sem borne correspondente continuam declarados no relatório.
- A asserção antiga da V9.4 sobre "polígono/imagem não suportados" foi atualizada para "preservados sem edição".

## 6. Não incluído nesta etapa

- Editor de modelos de cartucho (`.titleblock`), apenas preservados.
- Edição de textos dinâmicos e grupos de textos.
- Cabos, réguas de bornes do QET 0.200, bicolor e formulário de autonumeração, todos preservados.
- Condutores sem borne correspondente não são importados; continuam declarados no relatório.
- Mesclar um .qet num projeto aberto ("Adicionar folhas") preserva elementos, condutores e folhas, mas não os dados de nível de projeto do arquivo mesclado.

## 7. Reversão

`git revert` do commit da Etapa 7, ou checkout de `900900e`. Projetos salvos depois da Etapa 7 abrem normalmente na versão anterior. Essa versão, porém, não usa os campos opcionais `qx`, `qfn`, `qtp`, `qfx`, `qn` e `qnNo` e pode descartá-los ou alterá-los ao salvar. O conteúdo QET preservado só é garantido a partir da Etapa 7. O filtro de seleção usa apenas a chave local `voltacademy.ce.selFilter`.
