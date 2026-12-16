// Tarefa 6 · fase T6-B — confere a matriz canônica de paridade QElectroTech × VoltAcademy (docs/paridade/matriz.json)
// contra o código, os testes, os inventários da T6-A e o registro de ações carregado no navegador.
// Uso: node scripts/build-standalone.mjs && node tests/tarefa6-paridade.test.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gerar } from '../scripts/paridade-matriz.mjs';

const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..');
const rd = f => fs.readFileSync(join(root, f), 'utf8');
const M = JSON.parse(rd('docs/paridade/matriz.json'));
const Q = JSON.parse(rd('docs/paridade/inventario-qet-b4ee2fb.json'));
const V = JSON.parse(rd('docs/paridade/inventario-voltacademy.json'));
const results = [];
const ok = (name, pass, obs) => { results.push([name, !!pass]); console.log(`${pass ? 'OK   ' : 'FALHA'} ${name}${pass || obs === undefined ? '' : '  · ' + JSON.stringify(obs).slice(0, 900)}`); };
const ESTADOS = ['IMPLEMENTADO E TESTADO', 'PARCIAL', 'AUSENTE', 'NÃO APLICÁVEL'];
const IT = ESTADOS[0], NA = ESTADOS[3];
const itens = M.itens;

// P1 — esquema
{
  const bad = [];
  const str = v => typeof v === 'string' && v.trim().length > 0;
  for (const k of ['versao', 'data', 'commitReferencia', 'fontes', 'criterio', 'estados', 'prioridades', 'itens']) if (!(k in M)) bad.push('topo:' + k);
  if (JSON.stringify(M.estados) !== JSON.stringify(ESTADOS)) bad.push('estados');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(M.data)) bad.push('data');
  if (!/@b4ee2fb/.test(M.fontes?.qet) || !/@f8489ab/.test(M.fontes?.elementos)) bad.push('fontes');
  for (const i of itens) {
    const e = [];
    if (!/^A\d{2}\.\d{2}$/.test(i.id) || Number(i.id.slice(1, 3)) !== i.area) e.push('id/área');
    if (!(Number.isInteger(i.area) && i.area >= 1 && i.area <= 18)) e.push('area');
    for (const k of ['nome', 'qet', 'entradas', 'esperado', 'atalhosVA', 'limitacoes']) if (!str(i[k])) e.push(k);
    if (!ESTADOS.includes(i.estado)) e.push('estado');
    if (!(i.prioridade in M.prioridades)) e.push('prioridade');
    if (!['baixo', 'médio', 'alto'].includes(i.risco)) e.push('risco');
    for (const k of ['evidencia', 'codigo', 'qetAcoes', 'vaAcoes']) if (!Array.isArray(i[k])) e.push(k);
    if (e.length) bad.push(i.id + ':' + e.join(','));
  }
  ok(`P1 esquema: ${itens.length} itens com todos os campos, estados e prioridades válidos`, itens.length > 0 && bad.length === 0, bad);
}
// P2 — ids únicos, áreas cobertas
{
  const ids = itens.map(i => i.id), dup = ids.filter((x, k) => ids.indexOf(x) !== k);
  const vazias = Q.areas.map(a => a.n).filter(n => !itens.some(i => i.area === n));
  ok('P2 ids únicos e as 18 áreas do inventário têm itens', dup.length === 0 && vazias.length === 0 && Q.areas.length === 18, { dup, vazias });
}
// P3 — regras de estado
{
  const naSem = itens.filter(i => i.estado === NA && !(typeof i.justificativa === 'string' && i.justificativa.trim().length > 20)).map(i => i.id);
  const justSobra = itens.filter(i => i.estado !== NA && 'justificativa' in i).map(i => i.id);
  const itSem = itens.filter(i => i.estado === IT && i.evidencia.length === 0).map(i => i.id);
  const lacunaSemLim = itens.filter(i => i.estado === 'PARCIAL' && i.limitacoes === '—').map(i => i.id);
  const semPrior = itens.filter(i => i.estado !== IT && i.estado !== NA && i.prioridade === '—').map(i => i.id);
  ok('P3 NÃO APLICÁVEL tem justificativa; IMPLEMENTADO E TESTADO tem evidência; PARCIAL descreve a lacuna; lacunas têm prioridade',
    !naSem.length && !justSobra.length && !itSem.length && !lacunaSemLim.length && !semPrior.length, { naSem, justSobra, itSem, lacunaSemLim, semPrior });
}
// P4 — evidências: arquivo de teste existe, está num script do package.json e contém o nome citado
{
  const pkg = rd('package.json'), bad = [];
  for (const i of itens) for (const e of i.evidencia) {
    if (!e.arquivo?.startsWith('tests/') || !fs.existsSync(join(root, e.arquivo))) { bad.push(`${i.id}: arquivo ${e.arquivo}`); continue; }
    if (!pkg.includes(e.arquivo)) bad.push(`${i.id}: ${e.arquivo} fora do package.json`);
    if (!(typeof e.teste === 'string' && e.teste.length >= 2 && rd(e.arquivo).includes(e.teste))) bad.push(`${i.id}: “${e.teste}” não está em ${e.arquivo}`);
  }
  const n = itens.reduce((s, i) => s + i.evidencia.length, 0);
  ok(`P4 ${n} evidências: arquivo de teste existe, roda por script do package.json e contém o teste citado`, n > 0 && bad.length === 0, bad);
}
// P5 — toda ação do inventário QET mapeada exatamente uma vez; toda ação citada existe
{
  const inv = new Set(Q.acoes.map(a => a.id)), vistos = new Map(), bad = [];
  for (const i of itens) for (const a of i.qetAcoes) { if (!inv.has(a)) bad.push(`${i.id}: ${a} não existe`); if (vistos.has(a)) bad.push(`${a} em ${vistos.get(a)} e ${i.id}`); vistos.set(a, i.id); }
  const faltam = [...inv].filter(a => !vistos.has(a));
  const de = [...inv].filter(a => a.startsWith('diagrameditor.')).length;
  ok(`P5 ${inv.size} ids do inventário QET (${de} diagrameditor.*) mapeados exatamente uma vez; nenhum id inventado`, inv.size === Q.contagem.idsDistintos && faltam.length === 0 && bad.length === 0, { faltam, bad });
}
// P6 — funções citadas existem na fonte e no build
{
  const src = rd('simulador/comandos-eletricos.html'), dist = rd('dist/VoltAcademy-Comandos-Eletricos.html'), bad = [];
  const tem = (t, n) => new RegExp(`(?:function\\s+${n}\\b|\\b(?:const|let|var)\\s+${n}\\b|\\b${n}\\s*[=:(])`).test(t);
  for (const i of itens) for (const c of i.codigo) if (!/^[A-Za-z_$][\w$]*$/.test(c) || !tem(src, c) || !tem(dist, c)) bad.push(`${i.id}: ${c}`);
  const n = itens.reduce((s, i) => s + i.codigo.length, 0);
  ok(`P6 ${n} referências de código existem na fonte e no build`, n > 0 && bad.length === 0, bad);
}

// Registro carregado no navegador
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch();
const p = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
const errors = [];
p.on('pageerror', e => errors.push(e.message));
await p.goto(pathToFileURL(join(root, 'dist/VoltAcademy-Comandos-Eletricos.html')).href);
await p.waitForFunction(() => window.__va && window.__va.ACTIONS && window.__va.wsMenuItems);
const live = await p.evaluate(() => ({ acoes: window.__va.ACTIONS.map(a => ({ id: a.id, qet: a.qet || null })), keys: { ...window.__va.ACTION_KEYS } }));

// P7 — inventário do VoltAcademy em dia com o build e toda ação do registro na matriz
{
  const ids = live.acoes.map(a => a.id), invIds = V.acoes.map(a => a.id);
  const igual = JSON.stringify(ids) === JSON.stringify(invIds) && JSON.stringify(live.acoes.map(a => a.qet)) === JSON.stringify(V.acoes.map(a => a.qet || null));
  const usos = itens.flatMap(i => i.vaAcoes.map(a => [a, i.id])), cont = {};
  for (const [a] of usos) cont[a] = (cont[a] || 0) + 1;
  const faltam = ids.filter(a => !cont[a]), repetidas = Object.keys(cont).filter(a => cont[a] > 1), inventadas = Object.keys(cont).filter(a => !ids.includes(a));
  ok(`P7 ${ids.length} ações do registro (navegador) = inventário T6-A; cada uma em exatamente um item da matriz`, igual && !faltam.length && !repetidas.length && !inventadas.length, { igual, faltam, repetidas, inventadas });
}
// P8 — ids QET citados pelo registro do VoltAcademy existem no inventário b4ee2fb
{
  const inv = new Set(Q.acoes.map(a => a.id)), bad = live.acoes.filter(a => a.qet && !inv.has(a.qet)).map(a => a.id + '→' + a.qet);
  const keysOk = Object.values(live.keys).every(id => live.acoes.some(a => a.id === id));
  ok(`P8 ids QET citados pelo registro existem em b4ee2fb; ACTION_KEYS aponta para ações do registro`, bad.length === 0 && keysOk, { bad, keys: live.keys });
}
// P9 — arquivos gerados em dia
{
  const out = gerar(), bad = Object.entries(out).filter(([f, txt]) => !fs.existsSync(join(root, f)) || rd(f) !== txt).map(([f]) => f);
  ok('P9 PARIDADE_QET.md e QET_ACTION_REGISTRY.md iguais ao gerado pela matriz', bad.length === 0, bad);
}
// P10 — nenhuma declaração de paridade total
{
  const txt = rd('docs/paridade/PARIDADE_QET.md') + rd('V9_FEATURE_PARITY.md');
  const afirma = /paridade (total|completa) (com o QElectroTech )?(foi )?(atingida|alcançada|garantida)/i.test(txt);
  ok('P10 documentação não declara paridade total e o resumo do V9_FEATURE_PARITY.md bate com a matriz', !afirma && rd('V9_FEATURE_PARITY.md').includes(`| **Total** | **${itens.length}** |`), { afirma });
}

ok('T6-B sem erros de página', errors.length === 0, errors.slice(0, 5));
await browser.close();
const nOk = results.filter(r => r[1]).length;
console.log(`Paridade QET (T6-B): ${nOk}/${results.length} testes passaram`);
process.exit(nOk === results.length ? 0 : 1);
