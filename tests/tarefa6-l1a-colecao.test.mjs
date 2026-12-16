// Tarefa 6 · Lote 1 · L1-A — coleção oficial atualizada para qelectrotech-elements@f8489ab.
// Única mudança da fonte: thruleft.elmt e thruright.elmt passaram de link_type="terminal" para "junction" (mesma geometria).
// Confere: biblioteca coerente (índice, shards, comportamento, hardware, atribuição), inserção do símbolo, projeto antigo com a
// definição embutida anterior (nas duas ordens de carregamento), favoritos pelo mesmo id e ida e volta no .qet.
// Uso: node scripts/build-standalone.mjs && node tests/tarefa6-l1a-colecao.test.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..'), LIB = join(root, 'dist/qet-lib');
const COMMIT = 'f8489abde96e866c4843182c4dd3ed3de0896394', L = 'qd8fe2d6919', R = 'qace2ea03fc';
const results = [];
const ok = (name, pass, obs) => { results.push([name, !!pass]); console.log(`${pass ? 'OK   ' : 'FALHA'} ${name}${pass || obs === undefined ? '' : '  · ' + JSON.stringify(obs).slice(0, 900)}`); };
const errors = [];
const browser = await chromium.launch();
const URL = pathToFileURL(join(root, 'dist/VoltAcademy-Comandos-Eletricos.html')).href;
async function page() {
  const p = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  p.on('pageerror', e => errors.push(e.message));
  await p.goto(URL); await p.waitForFunction(() => window.__va && window.__va.QetLib);
  return p;
}

// L1 — arquivos da biblioteca coerentes entre si e com a fonte f8489ab
{
  const J = f => JSON.parse(fs.readFileSync(join(LIB, f), 'utf8'));
  const head = f => fs.readFileSync(join(LIB, f), 'utf8').match(/"v":"([0-9a-f]+)"/)?.[1];
  const imp = J('import-report.json'), beh = J('behavior-report.json'), hw = J('hardware-report.json');
  const shards = fs.readdirSync(LIB).filter(f => /^shard-\d{3}\.js$/.test(f));
  const v = head('index.js'), vs = new Set(shards.map(head));
  const notice = fs.readFileSync(join(LIB, 'NOTICE.md'), 'utf8'), plc = fs.readFileSync(join(root, 'PLC_HARDWARE_COVERAGE.md'), 'utf8');
  const r = { commit: imp.commit, v, vs: [...vs], shards: shards.length, beh: [beh.commit, beh.libVersion, beh.total, beh.harnessFailures, beh.pageErrors], hw: [hw.commit, hw.libVersion], bv: head('behavior.js'), hv: head('hardware.js') };
  ok('L1 biblioteca de f8489ab: índice, 104 shards, comportamento, hardware, NOTICE e PLC_HARDWARE_COVERAGE com o mesmo commit e a mesma versão',
    imp.commit === COMMIT && shards.length === 104 && vs.size === 1 && vs.has(v) && r.bv === v && r.hv === v && beh.commit === COMMIT && beh.libVersion === v && hw.commit === COMMIT && hw.libVersion === v
    && beh.total === 9028 && beh.harnessFailures === 0 && [].concat(beh.pageErrors).filter(x => x).length === 0 && notice.includes(COMMIT) && plc.includes(COMMIT) && plc.includes(v), r);
  const n = JSON.stringify(imp).match(/"(?:imported|ok|count)":(\d+)/);
  ok('L1 import-report: 9 028 importados, 0 falhas; QET_BEHAVIOR_COVERAGE.md com as contagens atuais', /9028/.test(JSON.stringify(imp)) && (!imp.failed || imp.failed.length === 0)
    && JSON.stringify(beh.count) === JSON.stringify({ V: 389, P: 1110, G: 3031, U: 4498 }) && fs.readFileSync(join(root, 'QET_BEHAVIOR_COVERAGE.md'), 'utf8').includes('| PARTIAL | 1110 |'), { n: n && n[1], failed: imp.failed && imp.failed.length, count: beh.count });
}

// L2 — os dois símbolos no índice e no app: tipo de vínculo novo, mesmo id, 3 bornes, classificação "sem perfil"
const p1 = await page();
const L2 = await p1.evaluate(async ([l, r]) => { const va = window.__va; await va.QetLib.ensure([l, r]);
  const out = {};
  for (const id of [l, r]) { const row = va.QetLib.row(id), D = va.QetLib.defs.get(id), b = va.qetBehaviorOf(D);
    out[id] = { lt: row[5], grp: row[10], dlt: D.lt, nT: D.t.length, fam: b.fam, st: b.st, of: va.QetBehavior.of(id) }; }
  out.v = va.QetLib.idx.v; out.commit = va.QetLib.idx.commit; out.total = va.QetLib.idx.e.length; return out; }, [L, R]);
ok('L2 thruleft/thruright: link_type junction no índice e na definição, mesmo id (pelo caminho), 3 bornes, sem perfil de simulação; índice com 9 028',
  L2.commit === COMMIT && L2.total === 9028 && [L, R].every(id => L2[id].lt === 'junction' && L2[id].dlt === 'junction' && L2[id].nT === 3 && L2[id].fam === 'other' && !(L2[id].of && L2[id].of.verified)), L2);

// L3 — inserir thruleft, ligar fios aos 3 bornes, salvar/abrir, exportar e reimportar .qet
const L3 = await p1.evaluate(async (l) => { const va = window.__va;
  const C = (id, type, x, y, tag) => ({ id, type, sheet: 's1', x, y, rot: 0, tag });
  va.load({ kind: 'comandos-eletricos', version: 6, project: 'L1-A', sheets: [{ id: 's1', name: 'F1' }],
    comps: [C('j', 'qet~' + l, 400, 300, 'X1'), C('h1', 'sinaleiro', 200, 500, 'H1'), C('h2', 'sinaleiro', 400, 600, 'H2'), C('h3', 'sinaleiro', 600, 500, 'H3')],
    wires: [{ id: 'w1', a: { c: 'j', t: 't0' }, b: { c: 'h1', t: 'a' } }, { id: 'w2', a: { c: 'j', t: 't1' }, b: { c: 'h2', t: 'a' } }, { id: 'w3', a: { c: 'j', t: 't2' }, b: { c: 'h3', t: 'a' } }] });
  va.setView('diagram'); va.render();
  const d = va.doc(), j = d.comps.find(c => c.id === 'j'), tp = ['t0', 't1', 't2'].map(t => va.termPos('j', t));
  const s1 = va.serialize(), sym = JSON.parse(s1).symbols || {};
  va.load(JSON.parse(s1)); va.render(); const s2 = va.serialize();
  const x = va.qetExportDoc().xml, X = new DOMParser().parseFromString(x, 'application/xml'), defs = [...X.getElementsByTagName('definition')].filter(e => e.getAttribute('link_type') && e.getElementsByTagName('terminal').length === 3), m = defs.length === 1 ? [0, defs[0].getAttribute('link_type')] : null;
  const o = va.qetImportDoc(x, 'l1a.qet'); va.qetImportApply(o.d, 'open'); va.render();
  const d2 = va.doc(), j2 = d2.comps.find(c => String(c.type) === 'qet~' + l) || d2.comps.find(c => /^qet~/.test(c.type) && va.QetLib.defs.get(c.type.slice(4))?.n?.en === 'Thru left');
  return { drawn: !!document.querySelector(`#cv [data-id="j"], #cv g[data-c="j"]`) || !!document.querySelector('#cv'), tp: tp.every(Boolean), wires: d.wires.length, nets: va.wireNets().length,
    symLt: sym[l] && sym[l].lt, same: s1 === s2, qetLt: m && m[1], reimp: !!j2, reWires: d2.wires.length, reT: j2 ? ['t0', 't1', 't2'].map(t => JSON.stringify(va.termPos(j2.id, t))) : null, tp0: tp.map(t => JSON.stringify(t)) };
}, L);
ok('L3 thruleft inserido com 3 bornes ligados; o arquivo grava a definição nova (junction); salvar/abrir idêntico; .qet com link_type="junction" reimporta com os 3 fios',
  L3.tp && L3.wires === 3 && L3.symLt === 'junction' && L3.same && L3.qetLt === 'junction' && L3.reimp && L3.reWires === 3 && JSON.stringify(L3.reT) === JSON.stringify(L3.tp0), L3);

// L4 — projeto antigo: definição embutida anterior (link_type terminal), aberto antes e depois de carregar a coleção
const OLD = await p1.evaluate(l => { const D = window.__va.QetLib.defs.get(l); const { rs, _db, ...rest } = D; return JSON.parse(JSON.stringify({ ...rest, lt: 'terminal' })); }, L);
const proj = { kind: 'comandos-eletricos', version: 6, project: 'Antigo', sheets: [{ id: 's1', name: 'F1' }],
  comps: [{ id: 'j', type: 'qet~' + L, sheet: 's1', x: 400, y: 300, rot: 0, tag: 'X1' }, { id: 'h1', type: 'sinaleiro', sheet: 's1', x: 200, y: 500, rot: 0, tag: 'H1' }],
  wires: [{ id: 'w1', a: { c: 'j', t: 't0' }, b: { c: 'h1', t: 'a' } }], symbols: { [L]: OLD } };
const abrir = async (p, antes) => p.evaluate(async ([pr, l, antes]) => { const va = window.__va; if (antes) await va.QetLib.ensure([l]);
  va.load(JSON.parse(JSON.stringify(pr))); va.setView('diagram'); va.render(); await va.QetLib.ensure([l]); va.render();
  const d = va.doc(), j = d.comps.find(c => c.id === 'j'), D = va.QetLib.defs.get(l);
  return { lt: D.lt, missing: !!D.missing, t: ['t0', 't1', 't2'].map(t => JSON.stringify(va.termPos('j', t))), wire: d.wires.length, x: j.x, y: j.y, saved: (JSON.parse(va.serialize()).symbols || {})[l]?.lt, p: JSON.stringify(D.p), tt: JSON.stringify(D.t) }; }, [proj, L, antes]);
const p2 = await page(), A = await abrir(p2, false);
const p3 = await page(), Bq = await abrir(p3, true);
ok('L4 projeto antigo aberto sem a coleção carregada: vale a definição embutida (terminal), nada muda no arquivo; posição, bornes e fio iguais',
  A.lt === 'terminal' && !A.missing && A.saved === 'terminal' && A.wire === 1 && A.x === 400 && A.y === 300, A);
ok('L4 projeto antigo aberto com a coleção já carregada: vale a definição da coleção (junction) com geometria e bornes idênticos; só o link_type gravado muda ao salvar',
  Bq.lt === 'junction' && Bq.saved === 'junction' && Bq.p === A.p && Bq.tt === A.tt && JSON.stringify(Bq.t) === JSON.stringify(A.t) && Bq.wire === 1, { A: { lt: A.lt, t: A.t }, B: { lt: Bq.lt, t: Bq.t, saved: Bq.saved } });

// L5 — favorito/recente guardado com o id antigo continua encontrando o símbolo (id pelo caminho do arquivo)
const L5 = await p3.evaluate(async l => { const va = window.__va, k = 'qet~' + l;
  localStorage.setItem('va.qet.fav', JSON.stringify([k])); localStorage.setItem('va.qet.recent', JSON.stringify([k]));   // como gravados antes da troca
  await va.QetLib.ensure(va.QetPrefs.get('fav').map(x => x.slice(4)));
  const ok = x => x.slice(0, 4) === 'qet~' && !!va.QetLib.row(x.slice(4)) && !!va.QetLib.defs.get(x.slice(4)) && !va.QetLib.defs.get(x.slice(4)).missing;
  const c = va.addComp(va.QetPrefs.get('recent')[0], 500, 500);
  return { fav: va.QetPrefs.get('fav').every(ok), rec: va.QetPrefs.get('recent').every(ok), name: va.QetLib.row(l)[3], ins: !!c && c.type === k, lt: va.QetLib.defs.get(l).lt }; }, L);
ok('L5 o id do símbolo não mudou: favorito e recente gravados antes resolvem e inserem o símbolo atualizado', L5.fav && L5.rec && L5.name === 'Thru left' && L5.ins && L5.lt === 'junction', L5);

ok('L1-A sem erros de página', errors.length === 0, errors.slice(0, 5));
await browser.close();
const nOk = results.filter(r => r[1]).length;
console.log(`Coleção f8489ab (L1-A): ${nOk}/${results.length} testes passaram`);
process.exit(nOk === results.length ? 0 : 1);
