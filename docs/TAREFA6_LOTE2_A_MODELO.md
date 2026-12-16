# Tarefa 6 · Lote 2 · fase L2-A — novo projeto a partir de um projeto-modelo (somente Web)

Branch `feature/parity-audit`. Entrada do backlog: **B08** (item da matriz **A12.05**). O motor elétrico, o CLP, o Ladder, a HMI e o 3D não foram alterados. O formato do projeto não mudou (`kind:'comandos-eletricos'`, `version: 6`). `android/` não foi tocado.

## 1. O que o usuário ganha
Dois pontos de entrada abrem o mesmo diálogo, **"A partir de um projeto-modelo"**:
- o botão **"A partir de um projeto-modelo…"** no diálogo "Configurar novo projeto" (Home › Novo projeto);
- o item **"Novo projeto a partir de modelo…"** no menu Projeto.

**Modelo:** pode ser o projeto aberto agora, um dos exemplos do app ou um arquivo `.voltacademy`/`.json` do computador. O diálogo mostra o que o modelo tem: folhas, regras de numeração, modelos de cartucho, variáveis, componentes e condutores.

**Nome:** o projeto novo recebe um nome; o padrão é "nome do modelo (novo)".

**Copiado do modelo:**
- folhas (formato, área, grade, réguas, cartucho, variáveis e campos de cada folha);
- modelos de cartucho;
- variáveis do projeto;
- regras de numeração, com os **contadores reiniciados**;
- modalidade, configuração elétrica, formato do PDF, logo, empresa e autor.

**Opcional:** "Copiar também componentes e condutores", desmarcado por padrão. Marcado, copia também a configuração da HMI e as definições dos símbolos usados.

**Não copiado:**
- revisões do projeto, revisão e data de cada folha;
- status de obra das regras de numeração;
- identificador do projeto (`pid`);
- vínculo de aplicação/exercício;
- dados de preservação `.qet`.

O projeto novo é independente: salvar um não altera o outro.

**Erros:** um arquivo inválido mostra o motivo e não cria nada. Cancelar não altera o projeto aberto.

## 2. Código
- `MODEL_KEEP`, `anFresh`, `projectFromModel`, `modelSummary` e `modelProjectDialog`, antes de `duplicateProject`.
- O projeto novo passa pelo mesmo caminho de criação de sempre (`createProject` → `load`, com todas as sanitizações).
- Sem ação nova no registro: o comando fica no menu Projeto e no diálogo de novo projeto. O inventário foi regenerado por causa do item novo do menu global.

## 3. Testes
`tests/tarefa6-l2a-modelo.test.mjs` (`npm run test:modelo`, 7/7, também em `npm test`).

**Modelo de teste:** um exemplo ampliado com:
- 3 folhas, uma delas A4 retrato com a régua vertical oculta e variáveis próprias;
- cartucho de modelo, variáveis e regras de numeração com contadores em 57 e 9;
- status "construído", revisão e `pid`.

| Teste | Confere |
|---|---|
| M1 | Pelo diálogo de novo projeto: prévia correta; sem marcar, copia folhas, cartuchos, variáveis, empresa e autor, sem componentes |
| M2 | Regras iguais (política, congelamento, regra atual, por prefixo), contadores em 1; sem status, revisões, `pid`, aplicação, revisão/data por folha |
| M3 | Mudar o projeto novo não altera o modelo |
| M4 | Menu Projeto, exemplo "Partida direta com selo" com componentes: TAGs, condutores e simulação iguais (S1 liga K1 e o selo mantém) |
| M5 | Arquivo `.voltacademy` como modelo; arquivo inválido mostra o motivo e não cria nada |
| M6 | Cancelar não altera nada; o projeto criado salva e reabre igual (versão 6) |
| M7 | Sem erros de página |

## 4. Fora desta fase
- Modelo a partir de um arquivo `.qet`.
- Uma pasta de modelos fixa, como a do QElectroTech.
