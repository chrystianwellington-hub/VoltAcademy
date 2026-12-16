# QET_BEHAVIOR_COVERAGE — cobertura de simulação dos símbolos QElectroTech (V9.9)

Gerado por `node scripts/qet-behavior-coverage.mjs --src <clone qelectrotech-elements>` em 2026-12-12.
Fonte: `qelectrotech-elements` @ `f8489ab` · biblioteca `1e04d1331052` (antes: `661f5e9` / `2ef654ceed8d`; Tarefa 6 · L1-A, 2026-12-16) · dados: `dist/qet-lib/behavior-report.json` (por símbolo) e `dist/qet-lib/behavior.js` (mapa usado pelo app).
**Atualização `f8489ab` (L1-A):** `thruleft.elmt` e `thruright.elmt` passaram de `link_type="terminal"` para `link_type="junction"` (com `junction_source`/`junction_target_*`). Como o VoltAcademy ainda não interpreta `junction`, os dois saíram de PARTIAL (borne de 3 pontos) para UNMAPPED (só desenho). É a única mudança de classificação.

Uso educacional; nenhuma classificação abaixo é certificação de segurança.

## Como cada símbolo é classificado
1. **Metadados QET primeiro** (`link_type` e `kindInformation` do `.elmt`): mestre `coil` (bobina; `delayOn`/`delayOff` = TON/TOF), escravo `simple`/`power`/`delayOn`/`delayOff` + `state` NO/NC/SW, mestre `protection`, `terminal`, `next_report`/`previous_report`, `thumbnail`.
2. **Número do borne** (IEC 60947: 13-14 NA, 21-22 NF, 11-12-14 comutador, A1/A2, 1…6 polos) para definir NA/NF e o mapa de bornes.
3. **Nome/rótulo** (vários idiomas) só quando não há metadado — nunca por semelhança do desenho.
4. **Teste automático**: cada candidato a VALIDATED é ligado (`bindBehavior`) num circuito mínimo no motor real (fase, neutro, lâmpadas, seletora acionando bobina/temporizador) e conferido em repouso e acionado, polo a polo; bobinas/cargas também com um borne aberto (devem ficar desligadas). Falhou → PARTIAL com o motivo.

| Status | Significado | No app |
|---|---|---|
| VALIDATED_SIMULATABLE | perfil por metadado/numeração **e** teste automático aprovado | ligado automaticamente ao inserir e ao abrir projeto (TAG preservada) |
| PARTIAL | perfil provável, mas mapa de bornes por posição, NA/NF desconhecido, parâmetro elétrico ausente ou sem circuito de teste | inspetor sugere o perfil; o usuário confirma em "Comportamento" (V9.5) |
| GRAPHICAL_ONLY | sem bornes ou miniatura de painel | só desenho |
| UNMAPPED | sem perfil (CLP do QET, fluido, inversor, retardo duplo, sem metadado/nome reconhecível) | só desenho; inspetor mostra o motivo |

## Resultado (9028 definições)
| Status | Quantidade | % |
|---|---:|---:|
| VALIDATED_SIMULATABLE | 389 | 4.3 |
| PARTIAL | 1110 | 12.3 |
| GRAPHICAL_ONLY | 3031 | 33.6 |
| UNMAPPED | 4498 | 49.8 |
| **Total** | **9028** | 100 |

Falhas do teste automático nesta execução: **0** · erros de página: **0**.
(Primeira execução: 5 falhas — 2 conjuntos de fusíveis, cujo teste esperava a abertura dos 3 polos quando o tipo nativo simula só a queima do fusível central, e 3 motores de 6 pontas sem circuito de teste. O teste foi corrigido para a semântica nativa e ganhou o circuito em triângulo; nenhum critério foi relaxado.)

## Por família
| Família | VALIDATED | PARTIAL | GRAPHICAL | UNMAPPED | Total |
|---|---:|---:|---:|---:|---:|
| Alimentação / fonte | 0 | 36 | 0 | 0 | 36 |
| Botões | 9 | 17 | 0 | 0 | 26 |
| Emergência | 1 | 3 | 0 | 0 | 4 |
| Seletoras / chaves | 19 | 265 | 0 | 0 | 284 |
| Contatos auxiliares | 31 | 67 | 0 | 7 | 105 |
| Contatos temporizados | 9 | 4 | 0 | 3 | 16 |
| Contatos de força | 4 | 83 | 0 | 0 | 87 |
| Bobinas (contator/relé) | 52 | 127 | 0 | 3 | 182 |
| Bobinas temporizadas (TON/TOF) | 20 | 11 | 0 | 1 | 32 |
| Proteção (disjuntor/fusível) | 56 | 204 | 0 | 0 | 260 |
| Relé térmico | 15 | 32 | 0 | 0 | 47 |
| Motores | 3 | 46 | 0 | 0 | 49 |
| Sensores / fim de curso / boia | 90 | 113 | 0 | 0 | 203 |
| Sinalização | 26 | 18 | 0 | 0 | 44 |
| Transformadores | 0 | 40 | 0 | 0 | 40 |
| Bornes / junções | 50 | 40 | 0 | 0 | 90 |
| Renvoi de folha (cabo OUT/IN) | 4 | 4 | 0 | 0 | 8 |
| CLP (E/S) | 0 | 0 | 0 | 690 | 690 |
| Inversores / soft-starter | 0 | 0 | 0 | 100 | 100 |
| Pneumática / hidráulica | 0 | 0 | 0 | 307 | 307 |
| Documentação / miniaturas | 0 | 0 | 3031 | 0 | 3031 |
| Sem perfil identificável | 0 | 0 | 0 | 3387 | 3387 |

## VALIDATED por perfil nativo
| Perfil | Símbolos |
|---|---:|
| `sensor` | 80 |
| `bobina` | 52 |
| `borne` | 46 |
| `sinaleiro` | 26 |
| `disjuntor_tm3` | 20 |
| `contato_nf` | 18 |
| `disjuntor` | 17 |
| `temporizador` | 15 |
| `disjuntor_bi` | 14 |
| `contato_na` | 13 |
| `rele_termico` | 12 |
| `seletora` | 12 |
| `sensor_ind_nf` | 10 |
| `seletora_nf` | 7 |
| `temp_nf` | 6 |
| `temporizador_off` | 5 |
| `juncao` | 4 |
| `contator_forca` | 4 |
| `botao_na` | 4 |
| `temp_na` | 3 |
| `pulsador_na_nf` | 3 |
| `motor_6p` | 3 |
| `cabo_in` | 2 |
| `cabo_out` | 2 |
| `fusiveis_3` | 2 |
| `ft_nf` | 2 |
| `botao_nf` | 2 |
| `fusivel` | 2 |
| `disjuntor_motor` | 1 |
| `ft_na` | 1 |
| `emergencia` | 1 |

## Principais motivos de PARTIAL
| Família · motivo | Qtde |
|---|---:|
| selector · nome sugere Chave seletora NA; estado NA/NF não identificado | 188 |
| protection · mestre QET kindInformation type=protection: tipo de proteção não identificado pelo nome | 180 |
| coil · mestre QET kindInformation type=coil · bornes por posição · N borne(s) sem função no perfil · revisar o mapa | 127 |
| sensor · nome/rótulo do símbolo (perfil sensor) · bornes por posição · N borne(s) sem função no perfil · revisar o mapa | 113 |
| power · nome/rótulo do símbolo (perfil contactor) · bornes por posição · N borne(s) sem função no perfil · revisar o mapa | 55 |
| contact · nome sugere Contato auxiliar comutador NA/NF; estado NA/NF não identificado | 52 |
| selector · nome/rótulo do símbolo (perfil selector) · bornes por posição · N borne(s) sem função no perfil · revisar o mapa | 47 |
| supply · nome/rótulo do símbolo (perfil psu) · bornes por posição · N borne(s) sem função no perfil · revisar o mapa · parâmetros | 31 |
| motor · nome/rótulo do símbolo (perfil motor) · bornes por posição · N borne(s) sem função no perfil · revisar o mapa | 31 |
| selector · comutador mestre do QET (seletora com contatos escravos): ligação mestre-escravo de comutadores não modelada | 30 |
| transformer · nome/rótulo do símbolo (perfil transformer) · bornes por posição · revisar o mapa · parâmetros elétricos (tensões/potênc | 22 |
| power · nome/rótulo do símbolo (perfil contactor) · bornes por posição · revisar o mapa | 21 |
| transformer · nome/rótulo do símbolo (perfil transformer) · bornes por posição · N borne(s) sem função no perfil · revisar o mapa · pa | 18 |
| signal · nome/rótulo do símbolo (perfil lamp) · bornes por posição · N borne(s) sem função no perfil · revisar o mapa | 18 |
| motor · nome/rótulo do símbolo (perfil motor) · bornes por posição · revisar o mapa | 15 |
| protection · nome/rótulo do símbolo (perfil breaker) · bornes por posição · N borne(s) sem função no perfil · revisar o mapa | 13 |
| overload · mestre QET kindInformation type=protection: relé térmico com N bornes | 12 |
| contact · nome/rótulo do símbolo (perfil contactor) · bornes por posição · N borne(s) sem função no perfil · revisar o mapa | 10 |
| terminal · borne com 3 pontos (vários níveis): continuidade entre níveis não definida no QET | 7 |
| push · nome/rótulo do símbolo (perfil push) · bornes por posição · N borne(s) sem função no perfil · revisar o mapa | 9 |

## Motivos de UNMAPPED / GRAPHICAL_ONLY
| Motivo | Qtde |
|---|---:|
| U sem perfil identificável pelos metadados e pelo nome | 3387 |
| G miniatura de montagem (link_type thumbnail): vista de painel, sem função elétrica | 2063 |
| G sem bornes: símbolo de documentação | 968 |
| U Módulo/cartão de CLP do QElectroTech: use o CLP configurável VoltAcademy (o mesmo hardware aparece no Ladder e na HMI). | 690 |
| U Componente pneumático ou hidráulico: o V8 não tem motor de simulação de fluido. | 307 |
| U Inversor de frequência / soft-starter: sem modelo elétrico validado no motor V8. | 100 |
| U escravo QET kindInformation type=simple state=NO; bornes do símbolo (1) não correspondem ao perfil Contato auxiliar NA ( | 7 |
| U escravo QET kindInformation type=delayOnOff: retardo duplo sem modelo | 3 |
| U mestre QET kindInformation type=coil; bornes do símbolo (1) não correspondem ao perfil Bobina de contator (2) | 3 |
| U bobina com retardo na energização e na desenergização: sem modelo validado | 1 |

## Lacunas conhecidas (honestas)
- 188 seletoras e 52 contatos comutadores sem `state` nem numeração reconhecível: NA/NF não é inferido.
- 180 mestres `protection` cujo nome não diz o tipo (disjuntor, fusível, DR, seccionador…): DR e seccionadores não têm modelo próprio.
- 127 bobinas com bornes extras sem nome A1/A2: mapa só por posição → PARTIAL (exige confirmação).
- Mestres comutadores (30) e bornes de vários níveis (15): ligação mestre-escravo e continuidade entre níveis não modeladas.
- Transformadores e fontes: sempre PARTIAL (tensões nominais não vêm no `.elmt`).
- CLP do QET (690): usar o CLP configurável do VoltAcademy (perfis V8 preservados). Inversores (100) e fluido (307): sem motor.

## Reprodução
```bash
git clone --depth 1 https://github.com/qelectrotech/qelectrotech-elements <pasta>
node scripts/build-standalone.mjs
node scripts/qet-behavior-coverage.mjs --src <pasta>
```
Saída esperada (resumo JSON): `{"total":9028,"count":{"V":389,"P":1110,"G":3031,"U":4498},…,"harnessFailures":0,"pageErrors":0}`.
Os elementos QET são CC-BY 3.0 (ver `dist/qet-lib/LICENSE`/`NOTICE`); este inventário não usa os elementos como dados de treinamento.
