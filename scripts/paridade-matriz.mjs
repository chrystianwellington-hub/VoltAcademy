// Tarefa 6 · T6-B — gera PARIDADE_QET.md e QET_ACTION_REGISTRY.md a partir da matriz canônica.
//
// Fonte única: docs/paridade/matriz.json (editada à mão, conferida por tests/tarefa6-paridade.test.mjs)
// + os inventários da T6-A (docs/paridade/inventario-*.json). Nenhum código do QElectroTech é lido aqui.
//
// Uso:  node scripts/paridade-matriz.mjs           → grava os dois arquivos
//       node scripts/paridade-matriz.mjs --check   → só compara (sai com 1 se estiverem desatualizados)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const P = (...a) => path.join(ROOT, ...a);
const rd = f => JSON.parse(fs.readFileSync(P(f), 'utf8'));

export const SAIDAS = { matriz: 'docs/paridade/PARIDADE_QET.md', registro: 'QET_ACTION_REGISTRY.md', backlog: 'docs/paridade/BACKLOG.md' };
const ESTADOS = ['IMPLEMENTADO E TESTADO', 'PARCIAL', 'AUSENTE', 'NÃO APLICÁVEL'];
const cel = s => String(s ?? '—').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const code = s => '`' + s + '`';
const curto = id => id.replace(/^diagrameditor\./, 'd.');

export function carregar() {
  return {
    M: rd('docs/paridade/matriz.json'),
    Q: rd('docs/paridade/inventario-qet-b4ee2fb.json'),
    V: rd('docs/paridade/inventario-voltacademy.json'),
    B: rd('docs/paridade/backlog.json'),
  };
}

// Atalhos e rótulos do QET por id (o mesmo id pode ter dois registros, ex.: elementeditor.delete).
function indiceQet(Q) {
  const ix = new Map();
  for (const a of Q.acoes) {
    const e = ix.get(a.id) || { id: a.id, group: a.group, label: a.label, area: a.area, atalhos: [] };
    if (a.shortcut && !e.atalhos.includes(a.shortcut)) e.atalhos.push(a.shortcut);
    if (!e.label && a.label) e.label = a.label;
    ix.set(a.id, e);
  }
  return ix;
}

function contar(itens, chave) {
  const c = {};
  for (const i of itens) c[i[chave]] = (c[i[chave]] || 0) + 1;
  return c;
}

export function gerarMatriz({ M, Q }) {
  const ix = indiceQet(Q), it = M.itens, L = [];
  const porEstado = contar(it, 'estado');
  const acoesPorEstado = {};
  for (const i of it) acoesPorEstado[i.estado] = (acoesPorEstado[i.estado] || 0) + i.qetAcoes.length;
  L.push('# Paridade QElectroTech × VoltAcademy — matriz canônica', '',
    '> Arquivo **gerado** por `node scripts/paridade-matriz.mjs` a partir de `docs/paridade/matriz.json`. Não editar à mão:',
    '> edite o JSON e gere de novo. `tests/tarefa6-paridade.test.mjs` confere que este arquivo está igual ao gerado.', '',
    `- Data da matriz: **${M.data}** · commit de referência do VoltAcademy: \`${M.commitReferencia}\``,
    `- QElectroTech: \`${M.fontes.qet}\``,
    `- Elementos: \`${M.fontes.elementos}\``,
    `- Inventário de ações: \`${M.fontes.inventario}\` (${Q.contagem.registros} registros, ${Q.contagem.idsDistintos} ids distintos)`,
    `- Critério: ${M.criterio}`, '',
    '## Resumo', '',
    '| Estado | Itens | Ações QET mapeadas |', '|---|---|---|');
  for (const e of ESTADOS) L.push(`| ${e} | ${porEstado[e] || 0} | ${acoesPorEstado[e] || 0} |`);
  L.push(`| **Total** | **${it.length}** | **${it.reduce((s, i) => s + i.qetAcoes.length, 0)}** |`, '',
    '**Paridade total com o QElectroTech não é declarada.** Simulação, CLP, Ladder, HMI e 3D são diferenciais do VoltAcademy e ficam fora da paridade.', '',
    '### Por área', '', '| # | Área | Itens | Implementado e testado | Parcial | Ausente | Não aplicável |', '|---|---|---|---|---|---|---|');
  for (const a of Q.areas) {
    const x = it.filter(i => i.area === a.n), c = contar(x, 'estado');
    L.push(`| ${a.n} | ${a.t} | ${x.length} | ${c[ESTADOS[0]] || 0} | ${c[ESTADOS[1]] || 0} | ${c[ESTADOS[2]] || 0} | ${c[ESTADOS[3]] || 0} |`);
  }
  const pend = it.filter(i => i.prioridade === 'P1');
  L.push('', '### Lacunas de prioridade P1 (prioridades do proprietário)', '', '| id | Recurso | Estado | Risco |', '|---|---|---|---|');
  for (const i of pend) L.push(`| ${i.id} | ${cel(i.nome)} | ${i.estado} | ${i.risco} |`);
  L.push('', 'Prioridades: ' + Object.entries(M.prioridades).map(([k, v]) => `**${k}** = ${v}`).join(' · ') + '.', '');
  for (const a of Q.areas) {
    const x = it.filter(i => i.area === a.n);
    L.push(`## ${a.n}. ${a.t}`, '', '| id | Recurso no VoltAcademy | Estado | Prior. | Risco | Ações QET |', '|---|---|---|---|---|---|');
    for (const i of x) L.push(`| ${i.id} | ${cel(i.nome)} | ${i.estado} | ${i.prioridade} | ${i.risco} | ${i.qetAcoes.length ? i.qetAcoes.map(curto).map(code).join(' ') : '—'} |`);
    L.push('');
    for (const i of x) {
      const atq = [...new Set(i.qetAcoes.flatMap(q => ix.get(q)?.atalhos || []))];
      L.push(`### ${i.id} · ${i.nome}`, '',
        `- **Estado:** ${i.estado}${i.justificativa ? ' — ' + i.justificativa : ''}`,
        `- **QET observado:** ${i.qet}`,
        `- **Entradas/pré-condições:** ${i.entradas}`,
        `- **Resultado esperado:** ${i.esperado}`,
        `- **Atalhos:** QET ${atq.length ? atq.map(code).join(', ') : '—'} · VoltAcademy ${i.atalhosVA}`,
        `- **Evidência:** ${i.evidencia.length ? i.evidencia.map(e => `\`${e.arquivo}\` › “${e.teste}”`).join('; ') : '—'}`,
        `- **Limitações:** ${i.limitacoes}`,
        `- **Código:** ${i.codigo.length ? i.codigo.map(code).join(', ') : '—'}${i.vaAcoes.length ? ' · ações ' + i.vaAcoes.map(code).join(', ') : ''}`,
        `- **Risco / prioridade:** ${i.risco} / ${i.prioridade}`, '');
    }
  }
  return L.join('\n');
}

export function gerarRegistro({ M, Q, V }) {
  const ix = indiceQet(Q), item = new Map(), itemVa = new Map(), L = [];
  for (const i of M.itens) { for (const q of i.qetAcoes) item.set(q, i); for (const a of i.vaAcoes) itemVa.set(a, i); }
  L.push('# QET_ACTION_REGISTRY — ações do QElectroTech × registro do VoltAcademy', '',
    '> Arquivo **gerado** por `node scripts/paridade-matriz.mjs` (matriz `docs/paridade/matriz.json` + inventários da T6-A).',
    '> Não editar à mão. A versão V9.8 deste arquivo (escrita a partir de `2b9018d`, 31 ações) está no histórico do Git (última alteração no commit `ca07d54`).', '',
    `Data: **${M.data}** · VoltAcademy \`${M.commitReferencia}\` (build ${V.build.versao}) · QElectroTech \`${M.fontes.qet.split('@')[1].slice(0, 7)}\`.`, '',
    'Fonte da verdade do VoltAcademy: constante `ACTIONS` em `simulador/comandos-eletricos.html` (exposta em `window.__va.ACTIONS`, lida no navegador pela T6-A).',
    'Fonte do QElectroTech: registros `ShortcutManager::registerAction` lidos como texto (sala limpa, nenhum código copiado).', '',
    `## 1. Registro do VoltAcademy (${V.acoes.length} ações)`, '',
    `${V.contagem.acoesComQet} ações citam um id QET. Teclas do registro (\`ACTION_KEYS\`): ${Object.entries(V.teclasRegistro).map(([k, v]) => `${k} → \`${v}\``).join(', ')}.`, '',
    '| actionId | id QET de referência | Rótulo | Atalho | Contextos | Item da matriz | Estado |', '|---|---|---|---|---|---|---|');
  for (const a of V.acoes) {
    const i = itemVa.get(a.id);
    L.push(`| \`${a.id}\` | ${a.qet ? code(a.qet) : '—'} | ${cel(a.rotulo || '—')} | ${cel(a.atalho || '—')} | ${(a.contextos || []).join(', ') || '—'} | ${i ? i.id : '—'} | ${i ? i.estado : '—'} |`);
  }
  const ids = [...ix.keys()].sort((a, b) => a.localeCompare(b));
  const grupos = [...new Set(ids.map(i => i.split('.')[0]))];
  L.push('', `## 2. Ações do QElectroTech (${ids.length} ids distintos, ${Q.contagem.registros} registros)`, '',
    'Cada id aponta para o item da matriz que o cobre. Ids dinâmicos (colunas/linhas, passo da grade, símbolos de ligação) estão incluídos.', '');
  for (const g of grupos) {
    const x = ids.filter(i => i.split('.')[0] === g);
    L.push(`### ${g} (${x.length})`, '', '| id QET | Rótulo (fonte) | Atalho padrão | Área | Item | Estado | Ações VoltAcademy |', '|---|---|---|---|---|---|---|');
    for (const id of x) {
      const e = ix.get(id), i = item.get(id);
      const va = V.acoes.filter(a => a.qet === id).map(a => code(a.id));
      L.push(`| \`${id}\` | ${cel(e.label || '(sem rótulo na fonte)')} | ${e.atalhos.length ? e.atalhos.map(code).join(', ') : '—'} | ${e.area} | ${i ? i.id : '**sem item**'} | ${i ? i.estado : '—'} | ${va.join(' ') || '—'} |`);
    }
    L.push('');
  }
  return L.join('\n');
}

export function gerarBacklog({ M, B }) {
  const it = new Map(M.itens.map(i => [i.id, i])), L = [];
  const pri = e => e.concluida ? '—' : e.itens.map(x => it.get(x)?.prioridade).filter(p => /^P\d$/.test(p)).sort()[0] || '—';
  L.push('# Backlog de paridade QElectroTech × VoltAcademy', '',
    '> Arquivo **gerado** por `node scripts/paridade-matriz.mjs` a partir de `docs/paridade/backlog.json` e da matriz. Não editar à mão.', '',
    `Data: **${B.data}** · matriz no commit \`${B.commitReferencia}\`. Cada entrada aberta cobre itens PARCIAL/AUSENTE da matriz (todos estão em alguma entrada); a entrada concluída fica registrada com a fase e o teste que a fecharam.`, '',
    `- **Ordem:** ${B.criterios.ordem}`, `- **Valor:** ${B.criterios.valor}`, `- **Risco:** ${B.criterios.risco}`, `- **Esforço:** ${B.criterios.esforco}`, '',
    'Nenhum lote é implementado sem aprovação do proprietário.', '',
    '## Visão geral', '', '| Entrada | Lote | Prior. | Valor | Risco | Esforço | Depende de | Itens da matriz |', '|---|---|---|---|---|---|---|---|');
  for (const e of B.entradas) L.push(`| ${e.id} · ${cel(e.titulo)}${e.concluida ? ` ✔ concluída (${e.concluida.fase})` : ''} | ${e.lote ?? '—'} | ${pri(e)} | ${e.valor} | ${e.risco} | ${e.esforco} | ${e.dependencias.join(', ') || '—'} | ${e.itens.join(', ')}${e.fecha ? '' : ' (parcial)'} |`);
  const grupos = [...Object.keys(B.lotes).map(Number), null];
  for (const g of grupos) {
    const x = B.entradas.filter(e => e.lote === g);
    L.push('', g === null ? '## Sem lote (P3, reavaliar depois dos lotes numerados)' : `## Lote ${g} — ${B.lotes[g]}`, '');
    for (const e of x) {
      L.push(`### ${e.id} · ${e.titulo}${e.concluida ? ' — ✔ concluída' : ''}`, '',
        ...(e.concluida ? [`- **Concluída:** fase ${e.concluida.fase} em ${e.concluida.data}; teste \`${e.concluida.teste}\` no \`npm test\`${e.fecha ? '' : '. O item continua PARCIAL: o resto da lacuna fica nas outras entradas ou na limitação da matriz'}`] : []),
        `- **Itens:** ${e.itens.map(i => `${i} (${it.get(i)?.estado}) ${it.get(i)?.nome}`).join('; ')}${e.fecha ? '' : ' — esta entrada não fecha o item inteiro'}`,
        `- **Prioridade / valor / risco / esforço:** ${pri(e)} / ${e.valor} / ${e.risco} / ${e.esforco}`,
        `- **Depende de:** ${e.dependencias.join(', ') || '—'}`,
        `- **Entrega:** ${e.entrega}`, `- **Aceite:** ${e.aceite}`, `- **Formato do projeto:** ${e.formato}`, '');
    }
  }
  return L.join('\n');
}

export function gerar() {
  const d = carregar();
  return { [SAIDAS.matriz]: gerarMatriz(d) + '\n', [SAIDAS.registro]: gerarRegistro(d) + '\n', [SAIDAS.backlog]: gerarBacklog(d) + '\n' };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = gerar(), check = process.argv.includes('--check');
  let ruim = 0;
  for (const [f, txt] of Object.entries(out)) {
    if (check) { const atual = fs.existsSync(P(f)) ? fs.readFileSync(P(f), 'utf8') : ''; if (atual !== txt) { ruim++; console.log('desatualizado:', f); } }
    else { fs.writeFileSync(P(f), txt); console.log('gravado:', f, txt.split('\n').length, 'linhas'); }
  }
  if (check) { console.log(ruim ? `${ruim} arquivo(s) desatualizado(s)` : 'matriz e registro em dia'); process.exit(ruim ? 1 : 0); }
}
