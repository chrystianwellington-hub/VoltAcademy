# Etapa 5 — Indicadores de simulação

Ponto de reversão: `3c006ac` (fim da Etapa 4). Rollback total: `git revert` do commit da Etapa 5.
Motor de simulação, CLP, formato do projeto (`version: 6`) e desenho não foram alterados. As mudanças são só de interface e metadado.

## Status (metadado explícito)

| Código | Rótulo | Regra |
|---|---|---|
| `ok` | Simulação validada | Tipo exercitado por teste reproduzível (ver Evidência) |
| `dev` | Em desenvolvimento | O motor tem lógica para o tipo, mas nenhum cenário elétrico de referência o cobre; ou é símbolo com perfil automático |
| `gfx` | Somente gráfico | Não participa da simulação |

- **Tabela `SIM_STATUS`:** uma linha por tipo nativo, com status, evidência e nota de comportamento e limitações.
- **Fora da tabela:** um tipo sem linha é sempre `gfx`, nunca validado por omissão.
- **O que não define o status:** categoria, nome ou animação. Exemplo: `sinaleiro` = validada, `sirene` = em desenvolvimento, embora estejam na mesma categoria e ambas sejam animadas.

**Evidências usadas:**
- **base:** `tests/baseline-eletrica.test.mjs`. Inclui cenários nomeados, circuitos mínimos de sensores e a varredura dos exemplos elétricos sem CLP, todos comparados à baseline.
- **clp:** CLP nativo e módulos (`clp`, `clp~*`, `mod~*`). Mantêm o funcionamento existente, coberto pela suíte de CLP em `tests/simulacao.test.mjs`. Nada foi alterado.

**Resultado nos 78 tipos nativos:** 50 validados, 24 em desenvolvimento, 4 somente gráficos (anotações).

**Em desenvolvimento** (motor tem lógica, falta cenário de referência):
- transformadores (`trafo_*`, `autotrafo`) e `seta_3f`;
- `borne`;
- pulsadores (`pulsador_na_nf`, `pulsador_comum`), `emergencia_na` e `sensor_cap_nf`;
- `contato_comum`, `rele_seguranca` e `rff`;
- disjuntores bi/tripolar e `fusiveis_3`;
- `buzzer` e `sirene`;
- `fonte_24`;
- instrumentos analógicos (transmissor, termopar, PT100, atuador), que só operam com o CLP.

## Símbolos da coleção (9 028)
- **Desenho principal da Etapa 3** (substitui o tipo nativo na inserção): herda o status do tipo nativo.
  - É validada porque a mesma simulação foi comprovada no teste da Etapa 3 e na baseline.
  - São 20 símbolos validados. Os outros 2 desenhos principais pertencem a tipos em desenvolvimento.
- **Perfil verificado da V9.9** (código V, bornes conferidos): fica em **desenvolvimento**, não validado.
  - A verificação da V9.9 só confere bornes, não a função.
  - Foram encontrados capacitores, LDR e linhas de retardo ligados a "sensor", "temporizador" e "sinaleiro" nas disciplinas Eletrônica, Pneumática e Hidráulica.
- **Perfil parcial** (código P): em desenvolvimento, inserido como desenho.
- **CPU, E/S e módulos de CLP da coleção:** somente gráfico (`hwQetConvert` desligado).
- **Demais símbolos:** somente gráfico.
- **Totais:** 20 validados, 1 195 em desenvolvimento e 7 813 somente gráficos.
  - Nenhum símbolo de Pneumática, Hidráulica ou Eletrônica é validado.

## Instância no projeto
- **Tipo `qet~` não ligado:** somente gráfico.
- **Tipo nativo com `sym` igual ao desenho principal:** status do tipo.
- **Tipo nativo com `sym` ligado por perfil automático:** em desenvolvimento.

## Interface
- **Na biblioteca:** cada item tem um indicador discreto: ponto verde (validada), âmbar (em desenvolvimento) ou contorno cinza (somente gráfico).
  - A dica (`title`) mostra o rótulo, o comportamento suportado, as limitações e a evidência.
- **Filtros** abaixo da busca:
  - Todos: mostra os três status;
  - Simuláveis: só validados;
  - Somente gráficos: só gráficos.
  - A escolha fica salva em `localStorage['va.lib.simf']`, só no navegador e fora do projeto.
- **No painel do componente:** um bloco mostra o status com a explicação.
- **Textos removidos:**
  - o sufixo "· simulável" dos itens nativos;
  - a sugestão de perfil feita pelo nome na lista;
  - o rótulo de seção "Simuláveis", que passou a ser "Componentes VoltAcademy".
- **Início da simulação:**
  - Uma faixa no palco (`#simNote`) lista os componentes somente gráficos ("não participam da simulação") e em desenvolvimento ("sem validação; resultado não garantido").
  - O aviso não diz que esses componentes estão simulando.
  - A faixa some ao parar e não aparece quando todos os componentes são validados.
- **Fora do desenho:** os indicadores não entram em `#cv`, no SVG exportado nem nas páginas do PDF.

## Testes (bloco "Etapa 5", 9 verificações em tests/simulacao.test.mjs)
1. Metadado explícito para todos os tipos nativos; nenhum tipo validado sem evidência.
2. Status não inferido por categoria, nome ou animação; tipo desconhecido é somente gráfico.
3. Símbolos QET: validados apenas os desenhos principais; perfil automático em desenvolvimento; CPU/E/S, Pneumática, Hidráulica e Eletrônica nunca validados; soma igual ao total.
4. Filtros iguais ao metadado, com partições exatas (725 itens = 20 validados + 387 gráficos + em desenvolvimento).
5. A dica e o painel explicam comportamento, limitações e evidência.
6. Indicadores ausentes do desenho, do SVG e do PDF.
7. Aviso de início: correto, sem afirmar que simula, some ao parar, projeto intacto.
8. CLP nativo não aparece no aviso e continua executando.
9. Sem erros de página.
