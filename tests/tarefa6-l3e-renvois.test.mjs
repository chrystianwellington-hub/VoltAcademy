// Tarefa 6 · Lote 3 · L3-E — renvois de folha com ligação lógica: comandos "Colocar renvoi de saída/entrada",
// pares pela TAG (nativos) ou pelo vínculo <links_uuids> do QElectroTech (renvois importados de qualquer família),
// referência nos dois lados, mesmo número de fio, simulação pelo par, ida e volta .qet e painel de verificação.
// Os projetos QET usados vêm do próprio teste (XML montado aqui), sem arquivos do QElectroTech no repositório.
// Uso: node scripts/build-standalone.mjs && node tests/tarefa6-l3e-renvois.test.mjs
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..');
const results = [];
const ok = (name, pass, obs) => { results.push([name, !!pass]); console.log(`${pass ? 'OK   ' : 'FALHA'} ${name}${pass || obs === undefined ? '' : '  · ' + JSON.stringify(obs).slice(0, 900)}`); };
const errors = [];
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
const URL = pathToFileURL(join(root, 'dist/VoltAcademy-Comandos-Eletricos.html')).href;
const p = await ctx.newPage(); p.on('pageerror', e => errors.push(e.message));
await p.goto(URL); await p.waitForFunction(() => window.__va && window.__va.insertReport && window.__va.QetLib);

// Símbolos de renvoi da coleção (QET): 1 borne (seta simples) e 2 bornes (refcomplex), saída e entrada
const ids = await p.evaluate(async () => { const va = window.__va; await va.QetLib.loadIndex(); const I = va.QetLib.idx;   // linha do índice: [id, …, link_type (5), …, bornes (9), …]
  const pick = (lt, n) => (I.e.find(r => r[5] === lt && r[9] === n) || [])[0];
  const o = { out1: pick('next_report', 1), in1: pick('previous_report', 1), out2: pick('next_report', 2), in2: pick('previous_report', 2) };
  await va.QetLib.ensure(Object.values(o).filter(Boolean));
  o.t = Object.values(o).map(id => id && va.QetLib.defs.get(id) ? [va.QetLib.defs.get(id).lt, (va.QetLib.defs.get(id).t || []).length].join(':') : '?'); return o; });

// Projeto: exemplo 1 (S1 na folha 2 liga o motor da folha 1 por cabos OUT/IN) com os cabos trocados por renvois QET
// de rótulos diferentes, ligados só por <links_uuids>
const viaQet = (link) => p.evaluate(([ids, link]) => { const va = window.__va, d = va.EXAMPLES[1].build(); delete d.app;
  const U = id => '00000000-0000-4000-8000-' + String(id).replace(/\D/g, '').padStart(12, '0');
  const outs = d.comps.filter(c => c.type === 'cabo_out'), ins = d.comps.filter(c => c.type === 'cabo_in');
  const prOf = new Map([...outs, ...ins].map(c => [c.id, (c.type === 'cabo_out' ? ins : outs).find(x => x.tag === c.tag)]));
  for (const c of [...outs, ...ins]) { const o = c.type === 'cabo_out', pr = prOf.get(c.id);
    c.type = 'qet~' + (o ? ids.out1 : ids.in1); c.qx = { u: U(c.id), x: link ? [`<links_uuids><link_uuid uuid="{${U(pr.id)}}"/></links_uuids>`] : [] }; c.tag = (o ? 'para ' : 'de ') + c.tag + '-' + c.id; }
  for (const w of d.wires) for (const e of [w.a, w.b]) { const c = d.comps.find(x => x.id === e.c); if (c && /^qet~/.test(c.type) && e.t === 'a') e.t = 't0'; }
  va.load(d); const D = va.doc(); va.startSim(); const s1 = D.comps.find(c => c.tag === 'S1'), m = D.comps.find(c => c.type === 'motor_3f');
  va.sim.pressed.add(s1.id); va.solve(); va.sim.pressed.clear(); va.solve(); const run = !!va.sim.motors[m.id].run; va.stopSim();
  const reps = D.comps.filter(c => va.vpReportDir(c)), nos = reps.map(c => D.wires.filter(w => w.a.c === c.id || w.b.c === c.id).map(w => String(w.no)));
  const grp = Object.entries(va.linkGroups(D)).filter(([k]) => k.startsWith('rep~')).map(([, L]) => L.map(c => D.wires.filter(w => w.a.c === c.id || w.b.c === c.id).map(w => String(w.no))).flat());
  return { run, n: reps.length, groups: grp.length, sameNo: grp.length > 0 && grp.every(g => new Set(g).size === 1), pair: va.vpCheck().filter(v => v.cat === 'pair').length, types: reps.map(c => c.type).length };
}, [ids, link]);

ok('E0 a coleção tem renvois de saída e de entrada com 1 borne e com 2 bornes', ids.out1 && ids.in1 && ids.out2 && ids.in2 && ids.t.join() === 'next_report:1,previous_report:1,next_report:2,previous_report:2', ids);

// E1 — comandos Colocar renvoi de saída / entrada
{
  const r = await p.evaluate(() => { const va = window.__va; va.load({ kind: 'comandos-eletricos', version: 6, comps: [], wires: [], sheets: [{ id: 's1', name: 'Força' }, { id: 's2', name: 'Comando' }] }); va.setView('diagram'); va.setSheet ? va.setSheet('s1') : null; va.render();
    const h0 = va.histIdx(); va.runAction('edit.repout'); const o = va.doc().comps.find(c => c.type === 'cabo_out');
    va.ui.sheet = 's2'; va.render(); va.runAction('edit.repin'); const i = va.doc().comps.find(c => c.type === 'cabo_in');
    const i2 = va.insertReport('in'); const m = JSON.stringify(va.wsMenuItems());
    return { o: o && [o.sheet, o.tag], i: i && [i.sheet, i.tag], i2: i2.tag, steps: va.histIdx() - h0, menu: m.includes('"edit.repout"') && m.includes('"edit.repin"'),
      qet: ['diagrameditor.place_report_outgoing', 'diagrameditor.place_report_incoming'].every(q => va.ACTIONS.some(a => a.qet === q)) };
  });
  ok('E1 Colocar renvoi de saída (folha 1) e de entrada (folha 2): a entrada pega a TAG da saída sem par; sem saída livre ganha TAG nova; um passo por comando; menu Editar e registro QET',
    r.o && r.i && r.o[0] === 's1' && r.i[0] === 's2' && r.o[1] && r.o[1] === r.i[1] && r.i2 !== r.o[1] && r.steps === 3 && r.menu && r.qet, r);
}
// E2 — referência folha.coluna nos dois lados
{
  const r = await p.evaluate(() => { const va = window.__va, d = va.doc(), o = d.comps.find(c => c.type === 'cabo_out'), i = d.comps.find(c => c.type === 'cabo_in' && c.tag === o.tag);
    const txt = sh => { va.ui.sheet = sh; va.render(); return [...document.querySelectorAll('#cv .xref.go')].map(t => t.textContent); };
    return { a: txt('s1'), b: txt('s2'), refI: va.refOf(d, i), refO: va.refOf(d, o) }; });
  ok('E2 cada lado do par mostra a referência folha.coluna do outro (saída → entrada e entrada → saída)', r.a.some(t => t.includes(r.refI)) && r.b.some(t => t.includes(r.refO)), r);
}
// E3/E4 — renvois QET ligados só por links_uuids (rótulos diferentes): simulação e número de fio
{
  const on = await viaQet(true), off = await viaQet(false);
  ok('E3 renvois QET com rótulos diferentes, ligados por <links_uuids>: a simulação conduz pelo par (S1 da folha 2 liga o motor da folha 1); sem o vínculo não conduz', on.run && !off.run && on.groups === 2, { on, off });
  ok('E4 mesmo número de fio dos dois lados de cada par vinculado; nenhum renvoi sem par no painel de verificação (e todos sem par quando o vínculo falta)', on.sameNo && on.pair === 0 && off.pair === on.n, { on, off });
}
// E5 — família de 2 bornes: borne 1 ↔ borne 1, borne 2 ↔ borne 2
{
  const r = await p.evaluate(ids => { const va = window.__va, U = n => '00000000-0000-4000-8000-00000000000' + n;
    const d = { kind: 'comandos-eletricos', version: 6, sheets: [{ id: 's1', name: 'A' }, { id: 's2', name: 'B' }], comps: [
      { id: 'ro', type: 'qet~' + ids.out2, x: 300, y: 300, rot: 0, tag: '2.3', sheet: 's1', qx: { u: U(1), x: [`<links_uuids><link_uuid uuid="{${U(2)}}"/></links_uuids>`] } },
      { id: 'ri', type: 'qet~' + ids.in2, x: 300, y: 300, rot: 0, tag: '1.3', sheet: 's2', qx: { u: U(2), x: [`<links_uuids><link_uuid uuid="{${U(1)}}"/></links_uuids>`] } },
      { id: 'j1', type: 'juncao', x: 200, y: 200, rot: 0, sheet: 's1' }, { id: 'j2', type: 'juncao', x: 400, y: 200, rot: 0, sheet: 's1' },
      { id: 'j3', type: 'juncao', x: 200, y: 200, rot: 0, sheet: 's2' }, { id: 'j4', type: 'juncao', x: 400, y: 200, rot: 0, sheet: 's2' }],
      wires: [{ id: 'w1', a: { c: 'j1', t: 'a' }, b: { c: 'ro', t: 't0' }, pts: [] }, { id: 'w2', a: { c: 'j2', t: 'a' }, b: { c: 'ro', t: 't1' }, pts: [] },
        { id: 'w3', a: { c: 'ri', t: 't0' }, b: { c: 'j3', t: 'a' }, pts: [] }, { id: 'w4', a: { c: 'ri', t: 't1' }, b: { c: 'j4', t: 'a' }, pts: [] }] };
    const jt = Object.keys(va.TYPES.juncao.terms)[0]; for (const w of d.wires) for (const e of [w.a, w.b]) if (e.t === 'a') e.t = jt;
    va.load(d); const W = id => String(va.doc().wires.find(w => w.id === id).no);
    return { w: ['w1', 'w2', 'w3', 'w4'].map(W), pair: va.vpCheck().filter(v => v.cat === 'pair').length, nets: va.wireNets().length };
  }, ids);
  ok('E5 renvoi de 2 bornes: borne 1 liga com borne 1 e borne 2 com borne 2 (2 potenciais, números iguais por borne)', r.w[0] === r.w[2] && r.w[1] === r.w[3] && r.w[0] !== r.w[1] && r.pair === 0 && r.nets === 2, r);
}
// E6 — ida e volta .qet: pares nativos viram renvois vinculados no QET e voltam ligados; vínculos importados preservados
{
  const r = await p.evaluate(ids => { const va = window.__va, e = va.EXAMPLES[1].build(); delete e.app; va.load(e); const X = va.qetExportDoc().xml;
    const els = [...X.matchAll(/<element [^>]*type="[^"]*cabo_(out|in)[^"]*" uuid="\{([^}]+)\}"[\s\S]*?<\/element>/g)].map(m => ({ d: m[1], u: m[2], l: [...m[0].matchAll(/link_uuid uuid="\{([^}]+)\}"/g)].map(x => x[1]) }));
    const mutual = els.length === 4 && els.every(a => a.l.length === 1 && els.some(b => b.u === a.l[0] && b.l[0] === a.u && b.d !== a.d));
    const lt = ['out', 'in'].map(k => (X.match(new RegExp(`cabo_${k}\\.elmt"[\\s\\S]{0,400}?link_type="([a-z_]+)"`)) || [])[1]);
    const d2 = va.qetImportDoc(X, 'rt.qet').d; va.load(d2); const D = va.doc(); const X2 = va.qetExportDoc().xml;
    va.startSim(); const s1 = D.comps.find(c => c.tag === 'S1'), m = D.comps.find(c => c.type === 'motor_3f'); va.sim.pressed.add(s1.id); va.solve(); va.sim.pressed.clear(); va.solve(); const run = !!va.sim.motors[m.id].run; va.stopSim();
    return { mutual, lt, cabos: D.comps.filter(c => /^cabo_/.test(c.type)).length, links2: (X2.match(/<links_uuids>/g) || []).length, run, pair: va.vpCheck().filter(v => v.cat === 'pair').length };
  }, ids);
  ok('E6 .qet: cabos OUT/IN saem como renvois next_report/previous_report com <links_uuids> mútuos; voltam como cabos, sem duplicar vínculos, e a simulação continua conduzindo', r.mutual && r.lt.join() === 'next_report,previous_report' && r.cabos === 4 && r.links2 === 4 && r.run && r.pair === 0, r);
  const q = await p.evaluate(ids => { const va = window.__va; const U = n => '00000000-0000-4000-8000-00000000000' + n;
    va.load({ kind: 'comandos-eletricos', version: 6, sheets: [{ id: 's1', name: 'A' }, { id: 's2', name: 'B' }], comps: [
      { id: 'ro', type: 'qet~' + ids.out1, x: 300, y: 300, rot: 0, tag: '2-A1', sheet: 's1', qx: { u: U(1), x: [`<links_uuids><link_uuid uuid="{${U(2)}}"/></links_uuids>`] } },
      { id: 'ri', type: 'qet~' + ids.in1, x: 300, y: 300, rot: 0, tag: '1-A1', sheet: 's2', qx: { u: U(2), x: [`<links_uuids><link_uuid uuid="{${U(1)}}"/></links_uuids>`] } }], wires: [] });
    const X = va.qetExportDoc().xml, d2 = va.qetImportDoc(X, 'q.qet').d; va.load(d2); const D = va.doc();
    return { links: (X.match(/<link_uuid uuid="\{00000000-0000-4000-8000-00000000000[12]\}"/g) || []).length, groups: Object.keys(va.linkGroups(D)).filter(k => k.startsWith('rep~')).length, pair: va.vpCheck().filter(v => v.cat === 'pair').length };
  }, ids);
  ok('E7 renvois QET importados: o vínculo <links_uuids> sai igual no .qet e o par continua ligado ao reabrir', q.links === 2 && q.groups === 1 && q.pair === 0, q);
}
// E8 — painel de verificação: renvoi vinculado a um elemento ausente e renvoi livre sem TAG
{
  const r = await p.evaluate(ids => { const va = window.__va;
    va.load({ kind: 'comandos-eletricos', version: 6, sheets: [{ id: 's1', name: 'A' }], comps: [
      { id: 'ro', type: 'qet~' + ids.out1, x: 300, y: 300, rot: 0, tag: '9-Z9', sheet: 's1', qx: { u: '00000000-0000-4000-8000-000000000009', x: ['<links_uuids><link_uuid uuid="{00000000-0000-4000-8000-0000000000ff}"/></links_uuids>'] } },
      { id: 'rf', type: 'qet~' + ids.in1, x: 500, y: 300, rot: 0, tag: '', sheet: 's1' }], wires: [] });
    return va.vpCheck().filter(v => v.cat === 'pair').map(v => v.msg); }, ids);
  ok('E8 painel de verificação: renvoi vinculado a um renvoi que não está no projeto e renvoi livre sem TAG aparecem como sem par', r.length === 2 && r.some(m => /não está no projeto/.test(m)) && r.some(m => /sem TAG/.test(m)), r);
}
ok('E9 nenhum erro de página', errors.length === 0, errors);
await browser.close();
const falhas = results.filter(r => !r[1]).length;
console.log(`\nTarefa 6 · L3-E renvois: ${results.length - falhas}/${results.length} aprovados${falhas ? ` · ${falhas} FALHA(S)` : ''}`);
process.exit(falhas ? 1 : 0);
