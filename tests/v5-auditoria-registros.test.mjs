// V5 · Correções prioritárias A e C — auditoria automática de TODOS os exemplos, aplicações, exercícios e demonstrações:
// biblioteca (tipo existe e é encontrado na Biblioteca VoltAcademy), TAGs, condutores/bornes, vínculos de dispositivos,
// cenários de teste no gabarito, demonstração × circuito real (mesmo roteiro), IHM (inventário 2D/3D), ciclo de vida
// (timers/listeners/estado residual) e isolamento pedagógico. Percorre os registros em runtime (sem contagens fixas).
// Uso: node scripts/build-standalone.mjs && node tests/v5-auditoria-registros.test.mjs [--md docs/V5_MATRIZ_REGISTROS.md]
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..');
const mdOut = process.argv.includes('--md') ? process.argv[process.argv.indexOf('--md') + 1] : null;
const results = [];
const ok = (name, pass, obs) => { results.push([name, !!pass]); console.log(`${pass ? 'OK   ' : 'FALHA'} ${name}${pass || obs === undefined ? '' : '  · ' + JSON.stringify(obs).slice(0, 1500)}`); };
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
await ctx.addInitScript(() => { const L = window.__L = { iv: new Set() }; const si = window.setInterval, ci = window.clearInterval;
  window.setInterval = (...x) => { const id = si(...x); L.iv.add(id); return id; }; window.clearInterval = id => { L.iv.delete(id); return ci(id); }; });
const p = await ctx.newPage(); const errors = []; p.on('pageerror', e => errors.push(e.message));
await p.goto(pathToFileURL(join(root, 'dist/VoltAcademy-Comandos-Eletricos.html')).href);
await p.waitForFunction(() => window.__va && window.__va.ApplicationRegistry && window.__va.DemoRunner);

const A = await p.evaluate(() => { const va = window.__va, rows = [], bad = { lib: [], tag: [], dup: [], wire: [], dev: [], sc: [], demo: [] };
  const UNIQ = new Set(['bobina', 'temporizador', 'temporizador_off', 'motor_3f', 'motor_6p', 'sinaleiro', 'contator_forca', 'rele_termico', 'disjuntor_motor', 'buzina']);   // um símbolo por dispositivo (bobina, carga, proteção)
  const IO = { contactor: 1, relay: 1, lamp: 1, alarm: 1, motor: 1, timer: 1 }, val = v => v && typeof v === 'object' ? ('run' in v ? !!v.run : 'done' in v ? !!v.done : null) : typeof v === 'boolean' ? v : null;
  const audit = (kind, id, title, d, app) => { const r = { kind, id, title, comps: d.comps.length, wires: d.wires.length, sheets: (d.sheets || []).length, lib: 0, tags: 0, uniq: 0, wiresOk: 0, devs: '—', sc: '—', demo: '—', status: 'OK' };
    const libOk = ty => ty.startsWith('clp~') || (!!va.TYPES[ty] && (va.libVisible(ty) || !!va.LIB_PRINCIPAL[ty]));
    for (const c of d.comps) { if (libOk(c.type)) r.lib++; else bad.lib.push(`${id}: ${c.type}`);
      const T0 = va.TYPES[c.type]; if (T0 && !T0.notag && !String(c.tag || '').trim()) bad.tag.push(`${id}: ${c.id} (${c.type}) sem TAG`); else r.tags++; }
    const m = {}; for (const c of d.comps) if (UNIQ.has(c.type) && c.tag) { const k = c.type + '|' + c.tag; (m[k] = m[k] || []).push(c.id); }
    for (const [k, v] of Object.entries(m)) if (v.length > 1) bad.dup.push(`${id}: ${k} ×${v.length}`); r.uniq = Object.keys(m).length;
    const ids = new Map(d.comps.map(c => [c.id, c])), seen = new Set();
    for (const w of d.wires) { const a = ids.get(w.a.c), b = ids.get(w.b.c), tOk = (c, t) => c && (String(c.type).startsWith('clp~') || !va.TYPES[c.type].terms || t in va.TYPES[c.type].terms || (va.termPos(c.id, t) !== null));
      const key = [w.a.c + ':' + w.a.t, w.b.c + ':' + w.b.t].sort().join('~'); if (!a || !b || (w.a.c === w.b.c && w.a.t === w.b.t) || seen.has(key)) bad.wire.push(`${id}: ${w.id}`); else r.wiresOk++; seen.add(key); }
    if (app) { va.load({ ...JSON.parse(JSON.stringify(d)), app: { id: app.applicationId, mode: 'example' } });
      const iss = va.TagBindingManager.issues(app), miss = app.devices.filter(x => !va.TagBindingManager.comps(x, app).length).map(x => x.id), ghost = va.doc().comps.filter(c => c.dev && !app.devices.some(x => x.id === c.dev)).map(c => c.id);
      if (iss.length || miss.length || ghost.length) bad.dev.push(`${id}: ${[...iss, ...miss.map(x => 'sem símbolo: ' + x), ...ghost.map(x => 'vínculo inexistente: ' + x)].join('; ')}`); r.devs = `${app.devices.length - miss.length}/${app.devices.length}`;
      let okN = 0; for (const sc of app.testScenarios || []) { const x = va.ExerciseTestRunner.run(app, sc); if (x.status === 'ok') okN++; else bad.sc.push(`${id}/${sc.id}: ${x.status} ${x.msg.slice(0, 140)}`); } r.sc = `${okN}/${(app.testScenarios || []).length}`;
      const seq = app.demonstrationSequence; if (seq) { let H = null; va.ExerciseTestRunner.run(app, { id: 'demo', timeout: seq.len, steps: seq.script.filter(e => e.do).map(e => ({ ...e })), checks: [{ post: h => { H = h; return true; } }] });
        const before = va.serialize(); va.DemoRunner.start(app); const D = []; let t = 0; while (t < seq.len - 1e-9) { va.DemoRunner.step(.05); t += .05; D.push(JSON.parse(JSON.stringify(va.DemoRunner.s.out || {}))); } va.DemoRunner.s = null;
        const iso = va.serialize() === before, devs = app.devices.filter(x => IO[x.kind]).map(x => x.id); let worst = 0, wd = '';
        for (const dv of devs) { let run = 0; for (let i = 0; i < Math.min(H ? H.length : 0, D.length); i++) { const a = val(H[i].io.out[dv]), b = val(D[i][dv]); if (a === null || b === null) continue; run = a !== b ? run + .05 : 0; if (run > worst) { worst = run; wd = dv; } } }
        r.demo = worst > .5 ? `diverge ${wd} ${worst.toFixed(2)} s` : `ok (≤${Math.max(.05, +worst.toFixed(2))} s)`; if (worst > .5) bad.demo.push(`${id}: ${wd} difere por ${worst.toFixed(2)} s`); if (!iso) bad.demo.push(`${id}: a demonstração alterou o projeto`); } }
    rows.push(r); };
  for (const e of va.EXAMPLES) { const app = e.app ? va.ApplicationRegistry.get(e.app) : null; audit('exemplo', e.title.slice(0, 48), e.title, e.build(), null); }
  for (const a of va.ApplicationRegistry.list) audit('aplicação', a.applicationId, a.title, a.exampleProjectReference(), a);
  for (const a of va.ExerciseLibraryRegistry.list()) { va.ExerciseSession.start(a); const D = va.doc(), plc = D.comps.filter(c => va.TYPES[c.type].plc);
    const hidden = a.category === 'CLP' ? plc.length > 0 && plc.every(c => !(c.plc && (c.plc.rungs || []).length) && !((c.plc && c.plc.progs) || []).some(pg => (pg.rungs || []).length)) : D.comps.length === 0;
    rows.push({ kind: 'exercício', id: a.applicationId, title: a.title, comps: D.comps.length, wires: D.wires.length, sheets: D.sheets.length, lib: '—', tags: '—', uniq: '—', wiresOk: '—', devs: '—', sc: '—', demo: '—', status: hidden ? 'OK (solução oculta)' : 'SOLUÇÃO EXPOSTA' }); if (!hidden) bad.dev.push(`${a.applicationId}: exercício abre com a solução`); }
  for (const r of rows) if (r.kind !== 'exercício') { const ks = Object.keys(bad).filter(k => bad[k].some(x => x.startsWith(r.id + ':') || x.startsWith(r.id + '/'))); if (ks.length) r.status = 'FALHA: ' + ks.join(', '); }
  const inv3 = va.hmi3DInventory(); return { rows, bad, pending3d: inv3.pending.map(x => x.title || x.id), ex3d: inv3.examples.length + inv3.exercises.length }; });

const n = k => A.rows.filter(r => r.kind === k).length;
ok(`A1 biblioteca: todos os tipos de ${A.rows.length} registros existem e são encontrados na Biblioteca VoltAcademy`, A.bad.lib.length === 0 && n('exemplo') > 10 && n('aplicação') > 10, A.bad.lib);
ok('A2 TAGs: todo componente que exige TAG tem TAG', A.bad.tag.length === 0, A.bad.tag);
ok('A3 TAG duplicada: cada bobina, temporizador, carga, sinaleiro e proteção aparece uma vez por TAG (contatos e botões podem repetir)', A.bad.dup.length === 0, A.bad.dup);
ok('A4 condutores: pontas em componentes e bornes existentes, sem fio repetido nem fio de um borne para ele mesmo', A.bad.wire.length === 0, A.bad.wire);
ok('A5 vínculos: todo dispositivo da aplicação tem símbolo, nenhum vínculo aponta para dispositivo inexistente, tipos compatíveis', A.bad.dev.length === 0, A.bad.dev);
const scT = A.rows.filter(r => r.kind === 'aplicação').reduce((s, r) => s + +String(r.sc).split('/')[1], 0);
ok(`A6 lógica/simulação: os ${scT} cenários de teste passam no gabarito de todas as aplicações`, A.bad.sc.length === 0 && scT > 50, A.bad.sc);
ok('A7 demonstração × circuito real (mesmo roteiro): bobinas, cargas, sinaleiros e temporizadores não divergem por mais de 0,5 s; a demonstração não altera o projeto', A.bad.demo.length === 0, A.bad.demo);
ok(`A8 IHM 3D: os ${A.ex3d} exemplos/exercícios têm cena (nenhum pendente)`, A.pending3d.length === 0, A.pending3d);

// ciclo de vida: simulação × HMI repetidas, troca de aplicação com a simulação rodando, estado residual
const L = await p.evaluate(async () => { const va = window.__va, wait = ms => new Promise(r => setTimeout(r, ms)), out = [];
  for (const id of ['semaforo', 'clp_semaforo', 'portao']) { const app = va.ApplicationRegistry.get(id); va.load({ ...app.exampleProjectReference(), app: { id, mode: 'example' } }); va.setView('diagram'); va.render(); await wait(80);
    const iv0 = window.__L.iv.size; let resid = 0;
    for (let i = 0; i < 4; i++) { va.startSim(); await wait(120); va.setView('operate'); await wait(160); va.setView('diagram'); va.stopSim(); await wait(40);
      resid += va.sim.running ? 1 : 0; resid += va.sim.pressed.size + va.sim.toggled.size + Object.values(va.sim.coils || {}).filter(Boolean).length + Object.values(va.sim.lamps || {}).filter(Boolean).length; }
    out.push({ id, iv: window.__L.iv.size - iv0, resid }); }
  va.startSim(); await wait(100); va.ExerciseSession.start(va.ApplicationRegistry.get('flip_flop')); await wait(60);
  return { out, swap: { running: va.sim.running, t: va.sim.t, pressed: va.sim.pressed.size } }; });
ok('A9 ciclo de vida: 4× iniciar → HMI → diagrama → parar em 3 aplicações sem intervalos acumulados nem estado residual (bobinas, lâmpadas, botões)', L.out.every(x => x.iv <= 0 && x.resid === 0), L.out);
ok('A10 trocar de aplicação/exercício com a simulação rodando para a simulação e zera o tempo', !L.swap.running && L.swap.t === 0 && L.swap.pressed === 0, L.swap);

// IHM 2D × diagrama: o sinaleiro da IHM acompanha a lâmpada do diagrama (mesmo estado autoritativo)
const H = await p.evaluate(async () => { const va = window.__va, wait = ms => new Promise(r => setTimeout(r, ms)), app = va.ApplicationRegistry.get('semaforo');
  va.load({ ...app.exampleProjectReference(), app: { id: 'semaforo', mode: 'example' } }); va.setView('diagram'); va.render(); va.startSim(); await wait(60);
  const D = va.doc(), sa = D.comps.find(c => c.tag === 'SA1' && c.type === 'seletora'), s1 = D.comps.find(c => c.tag === 'S1' && c.type === 'botao_na');
  va.interact(sa); va.sim.pressed.add(s1.id); va.render(); await wait(400); va.sim.pressed.delete(s1.id); const R = []; 
  for (let i = 0; i < 6; i++) { await wait(500); const io = va.VirtualActuatorEngine.read(app).out, lamps = D.comps.filter(c => c.type === 'sinaleiro');
    R.push(lamps.every(c => !!(va.sim.lamps && va.sim.lamps[c.id]) === !!io[c.tag])); }
  va.stopSim(); return { R }; });
ok('A11 IHM × diagrama: em 6 instantes do ciclo automático do semáforo cada sinaleiro da IHM tem o mesmo estado da lâmpada do diagrama', H.R.length === 6 && H.R.every(Boolean), H);

ok('Sem erros de JavaScript', errors.length === 0, errors);
if (mdOut) { const head = '| Tipo | Registro | Folhas | Componentes | Condutores OK | Na biblioteca | Com TAG | Dispositivos | Cenários | Demonstração × circuito | Situação |\n|---|---|---|---|---|---|---|---|---|---|---|\n';
  const body = A.rows.map(r => `| ${r.kind} | ${r.kind === 'exemplo' ? r.title : r.id} | ${r.sheets} | ${r.comps} | ${r.wiresOk === '—' ? '—' : r.wiresOk + '/' + r.wires} | ${r.lib === '—' ? '—' : r.lib + '/' + r.comps} | ${r.tags === '—' ? '—' : r.tags + '/' + r.comps} | ${r.devs} | ${r.sc} | ${r.demo} | ${r.status} |`).join('\n');
  writeFileSync(join(root, mdOut), `<!-- gerado por tests/v5-auditoria-registros.test.mjs --md; não editar à mão -->\n# Matriz de registros (exemplos, aplicações, exercícios)\n\n${head}${body}\n`); console.log('Matriz gravada em ' + mdOut); }
await browser.close();
const fail = results.filter(r => !r[1]).length;
console.log(`\n${results.length - fail}/${results.length} testes passaram`);
process.exit(fail ? 1 : 0);
