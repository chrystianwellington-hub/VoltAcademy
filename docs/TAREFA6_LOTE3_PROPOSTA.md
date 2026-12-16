# Tarefa 6 · proposta do Lote 3 (somente Web; aguarda aprovação)

Branch `feature/parity-audit`. Os Lotes 1 e 2 estão completos (B01–B09, fases L1-A a L2-D). A matriz está em 52 implementados e testados, 40 parciais, 19 ausentes e 6 não aplicáveis.

O Lote 3 cobre as seis entradas B10–B15 do backlog. Elas fecham 8 itens da matriz, hoje todos PARCIAIS: A17.02, A10.02, A10.08, A08.02, A05.08, A15.02, A15.03 e A09.03.
- Esta proposta **não implementa nada**.
- Cada fase só começa com aprovação explícita.
- `android/` não é tocado.
- O motor elétrico, o CLP, o Ladder e a HMI não mudam. A exceção é a fase L3-E (renvois), que só liga pares de renvoi pelo mesmo caminho dos cabos OUT/IN que já existem, sem mudar o cálculo.
- O projeto continua `kind:'comandos-eletricos'`, `version: 6`.
- Campos novos são sempre opcionais: projetos sem eles ficam idênticos.

## 0. Antes do lote: estabilizar o teste de enquadramento (opcional, recomendado)
O teste `tests/etapa1-ampliacao-folha.test.mjs` (G1 "enquadrar") falha de vez em quando: a área de desenho cresce cerca de 61 px depois do enquadramento, quando um aviso temporário some (hipótese inicial; ver a conclusão abaixo).
- Como `npm test` encadeia os arquivos com `&&`, uma falha dele impede os 22 arquivos seguintes de rodar.
- A fase **L3-0** investigaria a causa. Se o enquadramento deve se manter centralizado quando a área muda de tamanho, a correção vai no app; caso contrário, o teste passa a esperar o layout estabilizar.
- Aceite: o teste passa 10 vezes seguidas e o `npm test` completo termina com código 0.
- **Concluída (L3-0):** a causa não era um aviso, e sim o Modo Foco, que recolhe a navegação inferior 3 s após abrir o diagrama. O app não mudou: a correção ficou no teste, porque refazer o enquadramento no app movia o desenho sob o mouse. Detalhes em `docs/TAREFA6_LOTE3_L0_ENQUADRAMENTO.md`.

## 1. Ordem proposta
A ordem vai do menor para o maior risco: uma fase por entrada, um teste novo por fase e a suíte completa ao fim de cada uma.

| Fase | Entrada | Itens da matriz | Risco | Esforço | Por que nesta posição |
|---|---|---|---|---|---|
| L3-A | B12 condutores bicolores e estilo de traço | A08.02 | baixo | P | Só desenho; os dados já são lidos e exportados no `.qet` |
| L3-B | B13 painel de verificação do projeto | A05.08 | médio | M | Só lê o projeto; nada é alterado automaticamente |
| L3-C | B11 textos dinâmicos e variáveis no diagrama | A10.02, A10.08 | médio | M | Desenho novo nas folhas; reusa a regra de colisão das TAGs |
| L3-D | B14 nomenclatura, sumário e lista de materiais editável | A15.03, A15.02 | médio | M | Introduz um tipo de anotação novo (campo opcional) |
| L3-E | B15 renvois de folha com ligação lógica | A09.03 | médio | M | Toca a ligação entre folhas (pares de renvoi) |
| L3-F | B10 exportar a folha em DXF | A17.02 | médio | G | Maior esforço: gerador DXF próprio; não muda o projeto |

## 2. Fases

### L3-A — condutores bicolores e estilo de traço (B12, A08.02)
Hoje o bicolor e o estilo de traço do QET são editados e voltam ao `.qet`, mas o diagrama não os desenha.

**Entrega**
- Desenhar o condutor bicolor: cor 2 em traço intercalado, com o tamanho do traço do QET.
- Desenhar os estilos tracejado e pontilhado.
- Na tela, no SVG, no PDF e na imagem PNG/JPEG.

**Aceite**
- Desenho, SVG e PDF iguais.
- Ida e volta `.qet` sem perda.
- As cores da simulação (energizado, corrente) continuam por cima.
- Condutores sem esses dados ficam idênticos.

### L3-B — painel de verificação do projeto (B13, A05.08)
Hoje as verificações estão espalhadas: monitor elétrico, diálogo de integração, itens fora da moldura (`sheetIssues`) e conferência de perfis (`v95CheckDialog`).

**Entrega**
- **Projeto › Verificar projeto…**: um painel único com categorias:
  - TAGs duplicadas;
  - pontas de condutor abertas;
  - renvois e cabos OUT/IN sem par;
  - bornes de régua sem condutor;
  - pontos de conexão e condutores sem número;
  - itens fora da área útil ou sob o carimbo;
  - problemas elétricos já detectados pelo motor.
- Cada linha mostra folha e posição (folha.coluna+linha). Clicar leva ao item e o seleciona.
- Contagem por categoria; "Atualizar" refaz a verificação.

**Aceite**
- Cada categoria tem um caso de teste.
- Nada é alterado automaticamente.
- Projeto sem problemas mostra "Nenhum problema encontrado".

### L3-C — textos dinâmicos e variáveis no diagrama (B11, A10.02 e A10.08)
Hoje só a TAG é desenhada. Os demais textos dinâmicos do elemento aparecem na prévia do editor avançado e no QET depois de exportar:
- informações (fabricante, referência…);
- textos compostos;
- variáveis `%{…}` de projeto e de folha.

**Entrega**
- Desenhar os textos dinâmicos visíveis de cada elemento, com o valor resolvido (`qetDynValue`, `tbVars`).
- Usar a mesma regra de colisão das TAGs (Etapa 4-A): textos fora dos condutores e legíveis em qualquer rotação ou espelho.
- Opção em Exibir para mostrar ou ocultar esses textos (preferência local).

**Aceite**
- SVG e PDF iguais ao editor.
- Textos fora dos fios.
- Os modos Técnico, Didático e Simulação não mudam o traçado.
- Projetos sem textos dinâmicos ficam idênticos.

### L3-D — nomenclatura, sumário e lista de materiais editável (B14, A15.03 e A15.02)
Hoje o índice e a lista de materiais só existem no PDF, e a lista de materiais é sempre derivada, sem edição manual.

**Entrega**
- **Inserir tabela na folha:** nomenclatura (lista de componentes) e sumário (índice de folhas), como uma anotação nova que se atualiza sozinha. Quando não cabe, continua em mais de uma folha.
- **Lista de materiais:** campos manuais por linha (observação, quantidade extra, item de compra). Ficam num campo opcional do projeto, sem apagar a parte derivada.

**Formato:** um tipo de anotação novo (`ann` tabela) e um campo opcional para os ajustes manuais da lista. Projetos sem eles ficam idênticos.

**Aceite**
- A tabela acompanha as edições do projeto.
- PDF e SVG iguais à tela.
- Desfazer em um passo.
- Exportação `.qet`: a tabela vira texto/forma estática.

### L3-E — renvois de folha com ligação lógica (B15, A09.03)
Hoje:
- os cabos OUT/IN nativos ligam folhas;
- os renvois importados do QET só conduzem nas famílias revisadas;
- não há comando para colocar um renvoi.

**Entrega**
- Comandos "Colocar renvoi de saída" e "Colocar renvoi de entrada".
- Os pares se ligam pela etiqueta, com a referência folha.coluna mostrada nos dois lados.
- Os renvois importados do `.qet` ficam ligados em todas as famílias de renvoi (`link_type` `next_report`/`previous_report`).

**Aceite**
- Mesmo número de fio nos dois lados.
- A simulação conduz pelo par.
- Ida e volta `.qet` sem perda.
- Renvoi sem par aparece no painel de verificação (L3-B).

### L3-F — exportar a folha em DXF (B10, A17.02)
Hoje a folha sai em SVG, PNG e JPEG.

**Entrega**
- **Gerador DXF próprio**, escrito do zero, sem biblioteca externa nem código GPL:
  - entidades: linhas, polilinhas, arcos, círculos e textos;
  - camadas por tipo: moldura, cartucho, símbolos, condutores, textos;
  - unidades em milímetros, na escala da folha.
- Entrada no diálogo de exportação de imagem e no menu Projeto.

**Aceite**
- O DXF gerado é lido por um leitor DXF independente no teste: um analisador escrito no próprio teste, que confere a estrutura (seções, entidades, camadas) e as coordenadas de pontos conhecidos.
- Textos legíveis e unidades em mm.
- Nada muda no projeto.

**Limite assumido:** primitivas curvas complexas do QET (elipses rotacionadas) podem sair aproximadas por polilinhas. Isso será registrado como limitação na matriz.

## 3. Ao fim de cada fase
1. A matriz é atualizada: os itens viram IMPLEMENTADO E TESTADO, com a evidência; o backlog marca a entrada como concluída.
2. Inventário e documentos gerados são regenerados, se o registro de ações mudar.
3. Rodam todos os arquivos de teste (um por um, para a falha intermitente não esconder os seguintes), `test:qet`, `test:baseline` e o lint.
4. Commit e push na branch.
5. Relatório e pedido de aprovação da fase seguinte.

## 4. Observação para decisão do proprietário (fora do lote)
**Conversão automática ao reabrir ou desfazer:** símbolos QET passivos das famílias revisadas na Etapa 6 ganham comportamento de simulação automaticamente quando o registro de comportamento já está carregado.
- Isso vem da V9.9/Etapa 6.
- Efeito: um Ctrl+Z pode deixar esses símbolos diferentes do estado original.

Duas opções:
- manter como está;
- limitar a conversão automática à primeira abertura do projeto, sem aplicá-la ao desfazer/refazer.

Nada será mudado sem a sua decisão.
