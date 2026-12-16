<!-- gerado por tests/v5-auditoria-registros.test.mjs --md; não editar à mão -->
# Matriz de registros (exemplos, aplicações, exercícios)

| Tipo | Registro | Folhas | Componentes | Condutores OK | Na biblioteca | Com TAG | Dispositivos | Cenários | Demonstração × circuito | Situação |
|---|---|---|---|---|---|---|---|---|---|---|
| exemplo | Partida direta com selo | 1 | 12 | 14/14 | 12/12 | 12/12 | — | — | — | OK |
| exemplo | Partida direta: força e comando em 2 folhas | 2 | 17 | 26/26 | 17/17 | 17/17 | — | — | — | OK |
| exemplo | Reversão com intertravamento | 1 | 12 | 14/14 | 12/12 | 12/12 | — | — | — | OK |
| exemplo | Partida com sinalização temporizada | 1 | 9 | 11/11 | 9/9 | 9/9 | — | — | — | OK |
| exemplo | Esteira com emergência e rearme | 2 | 29 | 41/41 | 29/29 | 29/29 | — | — | — | OK |
| exemplo | Temporização na energização (TON) | 1 | 17 | 20/20 | 17/17 | 17/17 | — | — | — | OK |
| exemplo | Temporização na desenergização (TOF) | 1 | 10 | 10/10 | 10/10 | 10/10 | — | — | — | OK |
| exemplo | Pulso temporizado | 1 | 16 | 18/18 | 16/16 | 16/16 | — | — | — | OK |
| exemplo | Temporização cíclica (pisca-pisca) | 1 | 14 | 15/15 | 14/14 | 14/14 | — | — | — | OK |
| exemplo | Alarme temporizado | 1 | 17 | 20/20 | 17/17 | 17/17 | — | — | — | OK |
| exemplo | Partida estrela-triângulo | 2 | 29 | 49/49 | 29/29 | 29/29 | — | — | — | OK |
| exemplo | Flip-flop com um botão | 1 | 26 | 31/31 | 26/26 | 26/26 | — | — | — | OK |
| exemplo | Semáforo de cruzamento (2 grupos) com modo manual e emergência | 1 | 67 | 81/81 | 67/67 | 67/67 | — | — | — | OK |
| exemplo | Caixa d’água automática | 2 | 24 | 35/35 | 24/24 | 24/24 | — | — | — | OK |
| exemplo | Portão deslizante | 2 | 27 | 42/42 | 27/27 | 27/27 | — | — | — | OK |
| exemplo | CLP: partida direta de motor | 2 | 15 | 31/31 | 15/15 | 15/15 | — | — | — | OK |
| exemplo | CLP: reversão de esteira | 2 | 15 | 34/34 | 15/15 | 15/15 | — | — | — | OK |
| exemplo | CLP: esteira com contagem de peças | 1 | 9 | 16/16 | 9/9 | 9/9 | — | — | — | OK |
| exemplo | CLP: esteira com estação de aquecimento | 2 | 17 | 35/35 | 17/17 | 17/17 | — | — | — | OK |
| exemplo | CLP: temporização de exaustor (TON/TOF) | 2 | 14 | 29/29 | 14/14 | 14/14 | — | — | — | OK |
| exemplo | CLP: pulso de atuador (TP) | 1 | 6 | 10/10 | 6/6 | 6/6 | — | — | — | OK |
| exemplo | CLP: seleção de receitas | 2 | 16 | 33/33 | 16/16 | 16/16 | — | — | — | OK |
| exemplo | CLP: caixa d’água automática | 2 | 17 | 35/35 | 17/17 | 17/17 | — | — | — | OK |
| exemplo | CLP: portão deslizante | 2 | 18 | 40/40 | 18/18 | 18/18 | — | — | — | OK |
| exemplo | CLP: semáforo de cruzamento (2 grupos) | 1 | 14 | 27/27 | 14/14 | 14/14 | — | — | — | OK |
| exemplo | CLP: partida estrela-triângulo | 2 | 17 | 41/41 | 17/17 | 17/17 | — | — | — | OK |
| exemplo | CLP: esteira com sensor de presença | 2 | 14 | 29/29 | 14/14 | 14/14 | — | — | — | OK |
| aplicação | emergencia | 2 | 29 | 41/41 | 29/29 | 29/29 | 10/10 | 6/6 | ok (≤0.05 s) | OK |
| aplicação | temp_energizacao | 1 | 17 | 20/20 | 17/17 | 17/17 | 6/6 | 3/3 | ok (≤0.05 s) | OK |
| aplicação | temp_desenergizacao | 1 | 10 | 10/10 | 10/10 | 10/10 | 3/3 | 3/3 | ok (≤0.05 s) | OK |
| aplicação | temp_pulso | 1 | 16 | 18/18 | 16/16 | 16/16 | 4/4 | 2/2 | ok (≤0.1 s) | OK |
| aplicação | temp_ciclico | 1 | 14 | 15/15 | 14/14 | 14/14 | 4/4 | 2/2 | ok (≤0.35 s) | OK |
| aplicação | temp_alarme | 1 | 17 | 20/20 | 17/17 | 17/17 | 6/6 | 4/4 | ok (≤0.05 s) | OK |
| aplicação | estrela_triangulo | 2 | 29 | 49/49 | 29/29 | 29/29 | 8/8 | 6/6 | ok (≤0.1 s) | OK |
| aplicação | flip_flop | 1 | 26 | 31/31 | 26/26 | 26/26 | 5/5 | 4/4 | ok (≤0.1 s) | OK |
| aplicação | semaforo | 1 | 67 | 81/81 | 67/67 | 67/67 | 17/17 | 7/7 | ok (≤0.4 s) | OK |
| aplicação | caixa_dagua | 2 | 24 | 35/35 | 24/24 | 24/24 | 9/9 | 6/6 | ok (≤0.05 s) | OK |
| aplicação | portao | 2 | 27 | 42/42 | 27/27 | 27/27 | 10/10 | 5/5 | ok (≤0.05 s) | OK |
| aplicação | clp_selo | 2 | 15 | 31/31 | 15/15 | 15/15 | 7/7 | 4/4 | ok (≤0.05 s) | OK |
| aplicação | clp_reversao | 2 | 15 | 34/34 | 15/15 | 15/15 | 7/7 | 4/4 | ok (≤0.05 s) | OK |
| aplicação | clp_contador | 1 | 9 | 16/16 | 9/9 | 9/9 | 5/5 | 3/3 | ok (≤0.05 s) | OK |
| aplicação | clp_aquecimento | 2 | 17 | 35/35 | 17/17 | 17/17 | 9/9 | 3/3 | ok (≤0.15 s) | OK |
| aplicação | clp_temporizadores | 2 | 14 | 29/29 | 14/14 | 14/14 | 6/6 | 2/2 | ok (≤0.05 s) | OK |
| aplicação | clp_pulso | 1 | 6 | 10/10 | 6/6 | 6/6 | 2/2 | 2/2 | ok (≤0.05 s) | OK |
| aplicação | clp_receitas | 2 | 16 | 33/33 | 16/16 | 16/16 | 8/8 | 3/3 | ok (≤0.05 s) | OK |
| aplicação | clp_caixa | 2 | 17 | 35/35 | 17/17 | 17/17 | 9/9 | 6/6 | ok (≤0.1 s) | OK |
| aplicação | clp_portao | 2 | 18 | 40/40 | 18/18 | 18/18 | 10/10 | 5/5 | ok (≤0.1 s) | OK |
| aplicação | clp_semaforo | 1 | 14 | 27/27 | 14/14 | 14/14 | 10/10 | 7/7 | ok (≤0.4 s) | OK |
| aplicação | clp_estrela | 2 | 17 | 41/41 | 17/17 | 17/17 | 7/7 | 6/6 | ok (≤0.1 s) | OK |
| aplicação | clp_esteira | 2 | 14 | 29/29 | 14/14 | 14/14 | 6/6 | 3/3 | ok (≤0.05 s) | OK |
| exercício | emergencia | 2 | 0 | — | — | — | — | — | — | OK (solução oculta) |
| exercício | temp_energizacao | 1 | 0 | — | — | — | — | — | — | OK (solução oculta) |
| exercício | temp_desenergizacao | 1 | 0 | — | — | — | — | — | — | OK (solução oculta) |
| exercício | temp_pulso | 1 | 0 | — | — | — | — | — | — | OK (solução oculta) |
| exercício | temp_ciclico | 1 | 0 | — | — | — | — | — | — | OK (solução oculta) |
| exercício | temp_alarme | 1 | 0 | — | — | — | — | — | — | OK (solução oculta) |
| exercício | estrela_triangulo | 2 | 0 | — | — | — | — | — | — | OK (solução oculta) |
| exercício | flip_flop | 1 | 0 | — | — | — | — | — | — | OK (solução oculta) |
| exercício | semaforo | 1 | 0 | — | — | — | — | — | — | OK (solução oculta) |
| exercício | caixa_dagua | 2 | 0 | — | — | — | — | — | — | OK (solução oculta) |
| exercício | portao | 2 | 0 | — | — | — | — | — | — | OK (solução oculta) |
| exercício | clp_selo | 2 | 15 | — | — | — | — | — | — | OK (solução oculta) |
| exercício | clp_reversao | 2 | 15 | — | — | — | — | — | — | OK (solução oculta) |
| exercício | clp_contador | 1 | 9 | — | — | — | — | — | — | OK (solução oculta) |
| exercício | clp_aquecimento | 2 | 17 | — | — | — | — | — | — | OK (solução oculta) |
| exercício | clp_temporizadores | 2 | 14 | — | — | — | — | — | — | OK (solução oculta) |
| exercício | clp_pulso | 1 | 6 | — | — | — | — | — | — | OK (solução oculta) |
| exercício | clp_receitas | 2 | 16 | — | — | — | — | — | — | OK (solução oculta) |
| exercício | clp_caixa | 2 | 17 | — | — | — | — | — | — | OK (solução oculta) |
| exercício | clp_portao | 2 | 18 | — | — | — | — | — | — | OK (solução oculta) |
| exercício | clp_semaforo | 1 | 14 | — | — | — | — | — | — | OK (solução oculta) |
| exercício | clp_estrela | 2 | 17 | — | — | — | — | — | — | OK (solução oculta) |
| exercício | clp_esteira | 2 | 14 | — | — | — | — | — | — | OK (solução oculta) |
