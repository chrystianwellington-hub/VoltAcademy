# Etapa 3 — Biblioteca única VoltAcademy

Ponto de reversão: `1ffaa59` (fim da Etapa 2). Rollback total: `git revert` do commit da Etapa 3.
Rollback parcial sem alterar código (por navegador): `localStorage['va.features'] = '{"libQetPrincipal":false}'`.

## Estrutura visível (uma única "Biblioteca VoltAcademy")
Favoritos · Recentes · **Elétrica** (Alimentação, Comando, Contatores e relés, Proteção, Cargas e sinalização,
Bornes e réguas, Instrumentos de medição, Todas as pastas elétricas) · **Automação / CLP** (CLP, CPUs, E/S digitais,
E/S analógicas, expansão, comunicação, IHM, inversores, outros) · **Pneumática** · **Hidráulica** · **Eletrônica** ·
**Documentação** · Meus componentes.

- Cada pasta de disciplina mostra as pastas de símbolos filtradas pela disciplina (mesma regra de categoria da Etapa 2),
  sem nível repetido (ex.: Pneumática › pneumática é colapsado).
- A modalidade do projeto (Etapa 2) continua decidindo quais disciplinas aparecem.
- Removidos da navegação: "VoltAcademy · simuláveis", "QElectroTech · <grupo>", "Coleção QElectroTech (hierarquia original)",
  "(perfis de hardware VoltAcademy)", "(perfis genéricos V9.11)", "(hardware V8)", sufixo "· hardware: …", "· duplicado".
- Mantidos: linha de créditos CC-BY 3.0 no rodapé da biblioteca, "Origem … licença CC-BY 3.0" no inspetor, `qet-lib/NOTICE.md`.
  Nomes de formato de arquivo (.qet/.elmt "QElectroTech") nos diálogos de importar/exportar não são rótulos de biblioteca e ficaram.

## Equivalentes duplicados → uma entrada principal
Para 22 funções o componente simulável passa a ter o símbolo de desenho principal (IEC 60617, pasta Elétrica) como
desenho padrão na inserção, com o **mesmo comportamento** (mapa de bornes verificado pelo registro `behavior.js`).
O símbolo principal sai da navegação e da busca (buscá-lo pelo nome retorna o componente simulável).
Duplicatas de geometria marcadas pelo importador também saem da navegação. Total fora da navegação: 206 (184 duplicatas + 22 principais).
Nada é apagado: todos continuam no índice e abrem em projetos existentes.

| Tipo nativo | Símbolo principal | Nome do símbolo |
|---|---|---|
| botao_na | q4ab2a4adf5 | Botão de pressão (NA) |
| botao_nf | q6a52977a60 | Botão de pressão (NF) |
| emergencia | qdd8ee91e29 | Interruptor de parada de emergência |
| seletora | qd3e58a4bed | Interruptor operado manualmente, posição mantida |
| sensor | q2a35840b92 | Sensor indutivo NA |
| sensor_ind_nf | q9fb6b3d802 | Sensor indutivo NF |
| bobina | q6e85289982 | Bobina |
| temporizador | qd03de16db3 | Bobina com on retardo |
| temporizador_off | q5ef4272fa3 | Bobina com off retardo |
| contato_na | q1f1cacf432 | Contato simples |
| contato_nf | q7c42ceb458 | Contato simples (NF) |
| temp_na | qd4d756699d | Contato simples temporizado na energização |
| temp_nf | q952ff6bebc | Contato simples NF temporizado na energização |
| contator_forca | q41508bd124 | Contator de potência |
| disjuntor | qf6bfed90c6 | Disjuntor termomagnético monopolar (1P) |
| disjuntor_bi | qf0e9cc3b7a | Disjuntor termomagnético bipolar (2P) |
| disjuntor_tm3 | q03d8301c83 | Disjuntor termomagnético tripolar (3P) |
| disjuntor_motor | q4d91f5e928 | Disjuntor-motor de proteção termomagnética (3P) |
| fusivel | q9572f95c26 | Fusível |
| rele_termico | qb396de3114 | Relé térmico de proteção contra sobrecarga de motor |
| ft_nf | q177343b213 | Contato de relé térmico (NF) |
| sinaleiro | qea4096d873 | Lâmpada |

Sem equivalente visual verificado (seguem com o desenho nativo): fase, neutro, fontes, transformadores, motores,
cabos/setas, junção, borne, pulsadores combinados, emergência NA, seletora NF, sensores capacitivos, fim de curso,
boia, fotocélula, buzzer/buzina/sirene, ft_na, fusíveis 3, RFF, relé de segurança, contato comum, CLP.
O registro "validado" liga símbolos por função (p. ex. porta-fusível → disjuntor), por isso a tabela é curada e
cada entrada só vale se o registro ligar o símbolo ao mesmo tipo nativo (verificado em tempo de execução e em teste).

### Compatibilidade de projetos antigos
- Componentes salvos não são convertidos: `type`, `sym`, `smap` ficam exatamente como estão (testado com todos os exemplos
  e com projeto que contém o símbolo principal como desenho passivo; abrir com a chave ligada ou desligada dá o mesmo arquivo).
- Favoritos/recentes antigos que apontam para o símbolo principal aparecem como a entrada única (o componente simulável).
- No visual didático 2D a inserção mantém o desenho nativo didático.

## CPU, expansão e E/S do QElectroTech: só desenho
A conversão V9.11 (`hwFromQet`) na inserção fica atrás de `FEATURES.hwQetConvert` (padrão **desligado**): o símbolo inserido
permanece desenho, sem criar CLP/módulo nativo. O código V9.11 não foi apagado e continua testado com a chave ligada no bloco V9.11.
CLP nativo, módulos de E/S genéricos e famílias de CLP seguem na pasta Automação / CLP (visíveis pela modalidade).

## Correção incluída
Carregamento sob demanda dos símbolos agrupado em lotes (`libNeed`): antes cada pasta aberta pedia seus símbolos e
reconstruía a lista inteira, em cascata — com muitas pastas abertas a página travava. Agora: um pedido e uma reconstrução por lote,
sem repetir id já pedido.
