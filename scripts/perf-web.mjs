// V9.7 — medição de desempenho da aplicação Web (Chromium sem interface). Uso: node scripts/perf-web.mjs [--json saida.json]
// Mede carga inicial, busca e renderização da biblioteca, diagrama grande (gerado), navegação entre folhas, latência da
// simulação, memória, quadros por segundo e tarefas longas. Números de referência, não garantia em outras máquinas.
import { createRequire } from 'node:module';
import { writeFileSync, statSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join } from 'node:path';
const root = join(fileURLToPath(new URL('.', import.meta.url)), '..'), file = join(root, 'dist/VoltAcademy-Comandos-Eletricos.html');
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ args: ['--enable-precise-memory-info', '--js-flags=--expose-gc'] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addInitScript(() => { window.__long = []; try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__long.push(e.duration); }).observe({ type: 'longtask', buffered: true }); } catch (e) {} });
const w = await ctx.newPage(); const errors = []; w.on('pageerror', e => errors.push(e.message));
await w.route(/^https?:/, r => r.abort());
const phase = async name => { const l = await w.evaluate(() => { const a = window.__long.splice(0); return { n: a.length, max: Math.round(Math.max(0, ...a)) }; }); (R.longtasks_by_phase = R.longtasks_by_phase || {})[name] = l; };
const R = { file: { html_kb: Math.round(statSync(file).size / 1024) } };
const t0 = Date.now(); await w.goto(pathToFileURL(file).href); await w.waitForFunction(() => !!window.__va); R.load = { ready_ms: Date.now() - t0, ...(await w.evaluate(() => { const n = performance.getEntriesByType('navigation')[0], p = performance.getEntriesByType('paint'); return { dcl_ms: Math.round(n.domContentLoadedEventEnd), load_ms: Math.round(n.loadEventEnd), fcp_ms: Math.round((p.find(x => x.name === 'first-contentful-paint') || {}).startTime || 0) }; })) };
await w.waitForTimeout(1500); await phase('carga');
R.idle = await w.evaluate(async () => { const fps = await new Promise(r => { let n = 0; const s = performance.now(); const f = () => { n++; if (performance.now() - s < 2000) requestAnimationFrame(f); else r(n / 2); }; requestAnimationFrame(f); }); return { home_fps: Math.round(fps), heap_mb: Math.round(performance.memory.usedJSHeapSize / 1048576) }; });
await phase('ocioso');
// biblioteca: índice, busca, grupo grande
R.library = await w.evaluate(async () => { const va = window.__va, Q = va.QetLib, o = {}; va.load(va.EXAMPLES[1].build()); va.setView('diagram');
  let t = performance.now(); await Q.loadIndex(); o.index_ms = Math.round(performance.now() - t); o.symbols = Q.idx ? (Q.idx.rows || Q.idx.r || []).length || Object.values(Q.idx).find(v => Array.isArray(v) && v.length > 5000)?.length || 0 : 0;
  const qs = ['contacteur', 'disjoncteur', 'motor', 'bobine', 'relé térmico', 'sensor indutivo', 'plc', 'lampe', 'xyz123', 'transformateur'], ts = [];
  for (const q of qs) { t = performance.now(); va.qetSearch(q); ts.push(performance.now() - t); } o.search_avg_ms = +(ts.reduce((a, b) => a + b) / ts.length).toFixed(2); o.search_max_ms = +Math.max(...ts).toFixed(2);
  document.querySelector('[data-folder="Biblioteca"]').click(); await new Promise(r => setTimeout(r, 400));
  t = performance.now(); document.querySelector('[data-qgroup="el.contactors"]').click(); await new Promise(r => { const ck = () => document.querySelectorAll('#folders [data-part^="qet~"] svg').length ? r() : setTimeout(ck, 20); ck(); }); o.group_first_ms = Math.round(performance.now() - t);
  for (let i = 0; i < 8; i++) { const m = document.querySelector('#folders [data-qmore]'); if (!m) break; m.click(); await new Promise(r => setTimeout(r, 250)); }
  o.group_items = document.querySelectorAll('#folders [data-part^="qet~"]').length; t = performance.now(); va.render(); o.rerender_ms = Math.round(performance.now() - t); o.shards = Q.shards.size; return o; });
await phase('biblioteca');
// diagrama grande gerado: 10 folhas × 100 componentes, ~1500 condutores
R.large = await w.evaluate(async () => { const va = window.__va, o = {}, sheets = [], comps = [], wires = []; let id = 1;
  for (let s = 0; s < 10; s++) { sheets.push({ id: 's' + (s + 1), name: 'Folha ' + (s + 1), size: 'A3' }); let prev = null;
    for (let i = 0; i < 100; i++) { const type = ['botao_na', 'contato_na', 'bobina', 'sinaleiro', 'contato_nf'][i % 5], c = { id: 'c' + id++, type, x: 120 + (i % 10) * 130, y: 120 + Math.floor(i / 10) * 70, rot: 0, tag: type === 'bobina' || type.startsWith('contato') ? 'K' + (s * 20 + Math.floor(i / 5)) : (type === 'sinaleiro' ? 'H' : 'S') + (s * 100 + i), sheet: 's' + (s + 1) }; if (type === 'sinaleiro') c.color = 'verde'; comps.push(c);
      if (prev) { wires.push({ id: 'w' + id++, a: { c: prev.id, t: prev.type === 'bobina' ? 'a2' : 'b' }, b: { c: c.id, t: c.type === 'bobina' ? 'a1' : 'a' }, color: '#C0392B', pts: [] }); if (i % 3 === 0) wires.push({ id: 'w' + id++, a: { c: prev.id, t: prev.type === 'bobina' ? 'a1' : 'a' }, b: { c: c.id, t: c.type === 'bobina' ? 'a2' : 'b' }, color: '#2D6BB0', pts: [] }); } prev = c; } }
  const js = { kind: 'comandos-eletricos', version: 6, project: 'Desempenho', sheets, comps, wires }; o.comps = comps.length; o.wires = wires.length;
  let t = performance.now(); va.load(js); o.load_ms = Math.round(performance.now() - t); va.setView('diagram');
  const rs = []; for (const s of sheets) { va.ui.sheet = s.id; t = performance.now(); va.render(); rs.push(performance.now() - t); } o.sheet_switch_avg_ms = Math.round(rs.reduce((a, b) => a + b) / rs.length); o.sheet_switch_max_ms = Math.round(Math.max(...rs));
  t = performance.now(); const js2 = va.serialize(); o.serialize_ms = Math.round(performance.now() - t); o.json_kb = Math.round(js2.length / 1024);
  t = performance.now(); va.startSim(); o.sim_start_ms = Math.round(performance.now() - t); const st = []; for (let i = 0; i < 50; i++) { t = performance.now(); va.simStep(0.02); st.push(performance.now() - t); } o.sim_step_avg_ms = +(st.reduce((a, b) => a + b) / st.length).toFixed(2);
  const s1 = va.doc().comps.find(c => c.type === 'botao_na'); t = performance.now(); va.sim.pressed.add(s1.id); va.solve(); va.render(); o.press_to_render_ms = Math.round(performance.now() - t); va.sim.pressed.clear(); va.solve();
  window.gc && window.gc(); await new Promise(r => setTimeout(r, 300)); o.heap_mb = Math.round(performance.memory.usedJSHeapSize / 1048576);
  const fps = await new Promise(r => { let n = 0; const s = performance.now(); const f = () => { n++; if (performance.now() - s < 2000) requestAnimationFrame(f); else r(n / 2); }; requestAnimationFrame(f); }); o.sim_fps = Math.round(fps);
  t = performance.now(); va.sheetStandaloneSVG(va.doc().sheets[0]); o.svg_export_ms = Math.round(performance.now() - t); va.stopSim(); return o; });
await phase('diagrama_grande');
// latência ponta a ponta no projeto de aceitação (entrada HMI → varredura CLP → bobina → desenho)
R.latency = await w.evaluate(async () => { const va = window.__va; va.load(va.v95AcceptanceDoc()); va.setView('diagram'); va.startSim(); await new Promise(r => setTimeout(r, 400));
  const t = performance.now(); va.TagRegistry.write('T:D:S1', true); await new Promise(r => { const ck = () => va.sim.coils.K1 ? r() : requestAnimationFrame(ck); ck(); }); const ms = performance.now() - t;
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const vis = !!document.querySelector('#world .vp-badge'); va.TagRegistry.write('T:D:S1', false);
  const fps = await new Promise(r => { let n = 0; const s = performance.now(); const f = () => { n++; if (performance.now() - s < 2000) requestAnimationFrame(f); else r(n / 2); }; requestAnimationFrame(f); }); va.stopSim();
  return { hmi_to_coil_ms: Math.round(ms), badge_visible: vis, sim_fps: Math.round(fps) }; });
await phase('latencia');
// navegação entre áreas e memória
R.navigation = await w.evaluate(async () => { const va = window.__va, ts = []; for (let i = 0; i < 3; i++) for (const k of va.WS.map(x => x.k)) { const t = performance.now(); va.setWorkspace(k); await new Promise(r => requestAnimationFrame(r)); ts.push(performance.now() - t); }
  window.gc && window.gc(); await new Promise(r => setTimeout(r, 300)); return { ws_switch_avg_ms: Math.round(ts.reduce((a, b) => a + b) / ts.length), ws_switch_max_ms: Math.round(Math.max(...ts)), heap_mb: Math.round(performance.memory.usedJSHeapSize / 1048576) }; });
await phase('navegacao');
R.longtasks = await w.evaluate(() => ({ count: window.__long.length, over200ms: window.__long.filter(d => d > 200).length, max_ms: Math.round(Math.max(0, ...window.__long)) }));
R.errors = errors;
await browser.close();
console.log(JSON.stringify(R, null, 1));
const i = process.argv.indexOf('--json'); if (i > 0) writeFileSync(process.argv[i + 1], JSON.stringify(R, null, 1));
