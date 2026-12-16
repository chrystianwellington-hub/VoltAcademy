# Tarefa 6 · fase T6-A — Inventário de paridade (somente leitura)

Branch `feature/parity-audit`. Proposta aprovada com as decisões 1–4 recomendadas (matriz em JSON + MD gerado; critério estrito; elementos só medidos; ordem A → B → C).

## 1. O que foi feito
- **`scripts/qet-inventory.mjs`** (novo) gera o inventário, sempre do mesmo jeito: duas execuções seguidas dão arquivos idênticos.
  - **Fonte do QElectroTech:** lida só como texto (sala limpa). O script extrai id, rótulo, dica, atalho padrão, menu, barra, painel e página de configuração.
  - **Formas de registro cobertas:**
    - id literal;
    - id montado em tempo de execução (grupos `prefixo + data()`, tabela de passos de grade, símbolos de conexão);
    - rótulos e menus definidos em arquivos `.ui` do Qt.
  - **Coleção de elementos:** só contada e comparada entre os dois commits.
  - **VoltAcademy:** lido do build (menu global, registro `ACTIONS`, atalhos, comandos, funções de importação/exportação e painéis).
- **Saídas** em `docs/paridade/`:
  - `INVENTARIO.md`: resumo legível, gerado;
  - `inventario-qet-b4ee2fb.json`;
  - `inventario-elementos.json`;
  - `inventario-voltacademy.json`.
- **Única mudança no produto:** `window.__va` passa a expor `wsMenuItems`, `WS_KEYS`, `ACTION_KEYS` e `V94_CMDS`, só para leitura nos testes. Nenhum comportamento mudou.

Como regenerar (clones fora do Git):
```bash
node scripts/build-standalone.mjs
```
```bash
node scripts/qet-inventory.mjs --qet <qelectrotech-source-mirror@b4ee2fb> --elements <qelectrotech-elements com f8489ab e 661f5e9>
```

## 2. Resultados

| Medida | QElectroTech `b4ee2fb` | VoltAcademy (build atual) |
|---|---|---|
| Ações registradas | 239 registros, 237 ids, em 8 arquivos | 39 no registro `ACTIONS` |
| Editor de diagramas (`diagrameditor.*`) | **158** (126 com id literal + 32 montados em tempo de execução) | 28 ações citam um id QET; **21** ids QET distintos cobertos |
| Menus e submenus | 34 | menu global: 6 grupos, 54 itens |
| Barras de ferramentas | 10 | áreas, ferramentas da folha, barra lateral |
| Painéis encaixáveis | 13 | 11 regiões/painéis rotulados |
| Ações com atalho padrão | 114 | tabela de atalhos (12 linhas) + 2 atalhos do registro |
| Páginas de configuração | 9 | — |

**Coleção de elementos.** A biblioteca embutida (`661f5e9`) e o commit exigido (`f8489ab`) têm os dois **9 028** `.elmt` e 1 221 pastas. Só **2 elementos mudaram**: `thruleft.elmt` e `thruright.elmt`, os símbolos de junção em T, com 8 linhas acrescentadas e 2 removidas. Nenhum símbolo novo ou removido.

## 3. Correções aos documentos antigos (entram na matriz, T6-B)
1. **"131 ações" está desatualizado.** Em `b4ee2fb` o editor de diagramas registra 158. Os 126 ids literais aparecem numa busca simples; os 32 dinâmicos não.
2. **Registro VoltAcademy:** são 39 ações, não 31/32.
3. **Ids citados pelo registro:** `add_column`, `remove_column`, `add_row` e `remove_row` **existem** no QET. Uma busca simples não os acha porque o id é montado em tempo de execução. Todos os 28 ids QET citados pelo registro existem em `b4ee2fb`.
4. **Elementos:** a contagem dos documentos (9 028) está certa. Os 4 arquivos que pareciam faltar têm nomes acentuados que o `git` mostra entre aspas.
5. **Recursos do QET `b4ee2fb` que os documentos antigos não citam:**
   - filtro de seleção e camadas (menu Layers);
   - mira na folha inteira (`crosshair`, "Folio-wide crosshair") e guias;
   - passos de grade 5/10/20 (Ctrl+Alt+1/2/3);
   - cotas linear e em cadeia, concordância (fillet), caixa de estrutura;
   - dispositivo genérico, PDF inserido na folha, cabo e ponte, plano de bornes;
   - verificações: tipos de dispositivo, extremidades abertas, tipos de potencial, rótulos duplicados, plantas e locais;
   - busca de comandos, repetir último comando, scripts e macros, conectar assistente de IA;
   - painéis: Navegador de dispositivos, Verificação, Explorador de régua de bornes, Montagem de painel.
   - O documento antigo dava "mira" como ausente no QET; ela existe nesta versão.

## 4. Limites desta fase
- **12 ações sem rótulo na fonte:** o texto vem de objetos auxiliares (desdobrar painéis, modo escuro, desfazer dos editores, negrito/itálico/sublinhado do texto rico, "O que é isto?"). Ficam com "—"; o id é autoexplicativo.
- **Área de cada ação:** dada por uma regra sobre o id. É uma primeira classificação, revista linha a linha na matriz (T6-B).
- **Menus de contexto:** os montados localmente no QET (`QMenu menu;`) e alguns menus preenchidos em tempo de execução aparecem com 0 ações. Serão conferidos à mão na T6-B onde importar.
- **Painéis VoltAcademy:** a contagem (11) é das regiões com rótulo de acessibilidade no DOM, não de uma lista de painéis encaixáveis.

## 5. Testes desta fase
| Teste | Resultado |
|---|---|
| Inventário regenerado duas vezes | arquivos idênticos |
| Erros de página ao ler o build | 0 |
| `lint` | OK |
| `test:baseline` | 141/141 |
| Etapa 8 (editor avançado) | 13/13 |
| T5-B (painel e gerenciador) | 14/14 |

O teste automático da matriz (`tests/tarefa6-paridade.test.mjs`) é da fase T6-B.

## 6. Próxima fase (aguarda aprovação)
**T6-B — matriz canônica:**
- `docs/paridade/matriz.json`, com `PARIDADE_QET.md` gerado a partir dele;
- uma linha por recurso das 18 áreas, cobrindo as 158 ações do editor de diagramas e as ações das outras janelas;
- estado conferido no código atual, com o critério estrito de teste;
- `tests/tarefa6-paridade.test.mjs`;
- `V9_FEATURE_PARITY.md` e `QET_ACTION_REGISTRY.md` atualizados, com a parte antiga mantida como histórico (data e commit).
