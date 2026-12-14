// Etapa 1 — baseline da simulação elétrica (circuitos que o motor atual realmente suporta).
// Não altera o simulador: só carrega exemplos/circuitos, aciona entradas e registra o estado calculado.
//   Parte A: cenários nomeados com asserções (partida direta, selo, parada, proteção, sinalização, sensor, ...).
//   Parte B: varredura dos exemplos elétricos (sem CLP): repouso + cada entrada acionada/desacionada,
//            comparada com tests/baseline/eletrica-baseline.json.
// Tempo determinístico: requestAnimationFrame é desativado na página de teste e o tempo avança só por simStep(dt).
// Uso: node scripts/build-standalone.mjs && node tests/baseline-eletrica.test.mjs
//      node tests/baseline-eletrica.test.mjs --update   (regrava a fixture; só com decisão registrada em PROJECT_STATE.md)
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

const here = dirname(fileURLToPath(import.meta.url));
const fixture = join(here, 'baseline/eletrica-baseline.json');
const page = pathToFileURL(join(here, '../dist/VoltAcademy-Comandos-Eletricos.html')).href;
const update = process.argv.includes('--update');

const browser = await chromium.launch();
const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
p.on('pageerror', e => errors.push(e.message));
await p.addInitScript(() => { window.__noRaf = true; });
await p.goto(page);
await p.waitForFunction(() => window.__va && window.__va.EXAMPLES);

const out = await p.evaluate(() => {
  window.requestAnimationFrame = () => 0;   // nenhum laço automático: o tempo só anda por simStep
  const va = window.__va, sim = va.sim, checks = [];
  const tagOf = id => (va.doc().comps.find(c => c.id === id) || {}).tag || id;
  const byTag = t => va.doc().comps.find(c => c.tag === t);
  const on = o => Object.entries(o || {}).filter(([, v]) => v).map(([k]) => k).sort();
  const step = (s, dt = .05) => { for (let t = 0; t < s - 1e-9; t += dt) va.simStep(dt); };
  const state = () => ({
    coils: on(sim.coils), lamps: on(sim.lamps).map(tagOf).sort(), timers: on(sim.timerDone),
    motors: Object.entries(sim.motors || {}).map(([id, m]) => `${tagOf(id)}:${m.run ? 'run' : 'stop'}${m.run ? ':' + (m.dir || '') + (m.mode ? ':' + m.mode : '') : ''}`).sort(),
    faults: Object.keys(sim.faults || {}).map(tagOf).sort(), short: !!sim.short, running: !!sim.running,
  });
  const lit = t => state().lamps.includes(t);
  const check = (cenario, passo, ok, obs) => checks.push({ cenario, passo, ok: !!ok, obs: JSON.stringify(obs ?? state()) });
  const load = i => { va.stopSim(); va.load(va.EXAMPLES[i].build()); va.startSim(); };
  const press = t => { sim.pressed.add(byTag(t).id); va.solve(); };
  const release = () => { sim.pressed.clear(); va.solve(); };
  const tap = t => { press(t); step(.2); release(); step(.2); };
  const toggle = t => { va.interact(byTag(t)); va.solve(); };

  // ---------------- Parte A: cenários nomeados ----------------
  load(0);   // Partida direta com selo (fase, disjuntor, FT, S0 NF, S1 NA, K1 + selo, H1/H2)
  check('Partida direta', 'repouso: K1 desligado', !sim.coils.K1);
  press('S1'); check('Partida direta', 'S1 pressionado liga K1', sim.coils.K1);
  check('Sinalização', 'H1 acende com K1 (contato NA)', lit('H1'));
  release(); check('Selo', 'K1 mantido pelo contato de selo ao soltar S1', sim.coils.K1);
  tap('S0'); check('Parada', 'S0 (NF) desliga K1 e o selo cai', !sim.coils.K1 && !lit('H1'));
  tap('S1'); sim.tripped.add('FT1'); va.solve();
  check('Proteção', 'relé térmico FT1 desarma K1', !sim.coils.K1);
  check('Sinalização', 'H2 sinaliza falha térmica (FT NA)', lit('H2'));
  sim.tripped.clear(); va.solve(); check('Proteção', 'rearme do térmico não religa sozinho (selo perdido)', !sim.coils.K1);
  { const q = va.doc().comps.find(c => c.type === 'disjuntor'); tap('S1'); va.interact(q); va.solve();
    check('Proteção', 'abrir o disjuntor de comando desliga K1', !sim.coils.K1); va.interact(q); va.solve(); }

  load(1);   // força + comando em 2 folhas
  const M = () => Object.values(sim.motors)[0] || {};
  check('Motor', 'motor parado em repouso', !M().run);
  tap('S1'); check('Motor', 'S1 → K1 → motor gira (horário)', sim.coils.K1 && M().run && M().dir === 'horário', state());
  check('Folhas', 'comando atravessa folhas por cabo OUT/IN', va.doc().sheets.length >= 2 && sim.coils.K1);
  sim.tripped.add('FT1'); va.solve(); check('Proteção', 'térmico derruba K1 e para o motor', !sim.coils.K1 && !M().run);

  load(2);   // reversão com intertravamento
  tap('S1'); check('Reversão', 'K1 com selo', sim.coils.K1);
  press('S2'); check('Reversão', 'intertravamento: S2 não liga K2 com K1 ligado', !sim.coils.K2 && sim.coils.K1); release();
  tap('S0'); tap('S2'); check('Reversão', 'K2 liga depois de parar K1', sim.coils.K2 && !sim.coils.K1);

  load(3);   // temporizador TON com sinalização
  tap('S1'); check('Temporizador TON', 'H1 apagado logo após a partida', sim.coils.K1 && !lit('H1'));
  { const kt = va.doc().comps.find(c => c.type === 'temporizador'); step((+kt.preset || 0) + .3); check('Temporizador TON', `H1 acende após o preset (${kt.preset} s)`, lit('H1')); }

  load(6);   // TOF
  { const s = va.doc().comps.find(c => c.type === 'seletora'), kt = va.doc().comps.find(c => c.type === 'temporizador_off'), lamp = va.doc().comps.find(c => c.type === 'sinaleiro');
    va.interact(s); va.solve(); step(.2); const a = lit(lamp.tag); va.interact(s); va.solve(); step(.2); const b = lit(lamp.tag); step((+kt.preset || 0) + .3); const c = lit(lamp.tag);
    check('Temporizador TOF', 'saída liga com a entrada, continua após desligar e cai após o preset', a && b && !c, { a, b, c, preset: kt.preset }); }

  // Sensores: nos exemplos com aplicação (alarme, caixa d'água, portão) o processo virtual comanda os sensores e
  // desfaz o acionamento manual — comportamento atual registrado na Parte B. Aqui: circuitos mínimos sem aplicação.
  for (const [type, na] of [['sensor', true], ['sensor_ind_nf', false], ['sensor_cap_na', true], ['boia_na', true], ['boia_nf', false], ['fim_curso_na', true], ['fim_curso_nf', false], ['fotocelula_na', true], ['fotocelula_nf', false]]) {
    va.stopSim(); va.load({ project: 'sensor ' + type, comps: [{ id: 'f', type: 'fase', x: 200, y: 80, tag: 'L' }, { id: 's', type, x: 200, y: 200, tag: 'B1' }, { id: 'h', type: 'sinaleiro', x: 200, y: 320, tag: 'H1' }, { id: 'n', type: 'neutro', x: 200, y: 440, tag: 'N' }],
      wires: [{ id: 'w1', a: { c: 'f', t: 'a' }, b: { c: 's', t: 'a' }, color: '#000', pts: [] }, { id: 'w2', a: { c: 's', t: 'b' }, b: { c: 'h', t: 'a' }, color: '#000', pts: [] }, { id: 'w3', a: { c: 'h', t: 'b' }, b: { c: 'n', t: 'a' }, color: '#000', pts: [] }] });
    va.startSim(); step(.1); const a0 = lit('H1'); toggle('B1'); step(.1); const a1 = lit('H1'); toggle('B1'); step(.1); const a2 = lit('H1');
    check('Sensor', `${type}: H1 ${na ? 'acende só com o sensor atuado' : 'apaga só com o sensor atuado'}`, na ? (!a0 && a1 && !a2) : (a0 && !a1 && a2), { a0, a1, a2 }); }

  load(10);  // estrela-triângulo
  { tap('S1'); const kt = va.doc().comps.find(c => c.type === 'temporizador'); const a = state(); step((+kt.preset || 0) + .5); const b = state();
    check('Estrela-triângulo', 'troca de contatores após o preset do temporizador', JSON.stringify(a.coils) !== JSON.stringify(b.coils) && b.motors.some(m => /run/.test(m)), { a: a.coils, b: b.coils, motors: b.motors }); }

  // circuitos sintéticos (falhas)
  va.stopSim(); va.load({ project: 'curto', comps: [{ id: 'c1', type: 'fase', x: 200, y: 100, tag: 'L' }, { id: 'c2', type: 'neutro', x: 200, y: 300, tag: 'N' }], wires: [{ id: 'w1', a: { c: 'c1', t: 'a' }, b: { c: 'c2', t: 'a' }, color: '#000', pts: [] }] });
  va.startSim(); check('Falha', 'curto-circuito fase-neutro sem carga detectado e simulação parada', !sim.running);
  load(1); tap('S1');
  { const d = va.doc(), m = d.comps.find(c => c.type === 'motor_3f'); d.wires = d.wires.filter(w => !((w.a.c === m.id && w.a.t === 'w') || (w.b.c === m.id && w.b.t === 'w'))); va.solve();
    check('Falha', 'falta de fase no motor detectada', !M().run && /fase/i.test(M().msg || ''), { msg: M().msg }); }
  load(0); { const d = va.doc(), k = d.comps.find(c => c.type === 'bobina'); d.wires = d.wires.filter(w => !((w.a.c === k.id && w.a.t === 'b') || (w.b.c === k.id && w.b.t === 'b'))); va.solve(); press('S1');
    check('Falha', 'bobina com A2 desligado (circuito aberto) não energiza', !sim.coils.K1); release(); }
  va.stopSim();

  // ---------------- Parte B: varredura dos exemplos elétricos ----------------
  const scan = {};
  va.EXAMPLES.forEach((ex, i) => {
    const d0 = ex.build(); if (d0.comps.some(c => /^clp/.test(c.type))) return;   // CLP congelado: fora desta baseline
    load(i); step(.2); const rec = { rest: state(), actions: [] };
    for (const c of va.doc().comps.slice().sort((a, b) => (a.tag || '').localeCompare(b.tag || '', 'pt', { numeric: true }))) {
      const T = va.TYPES[c.type]; if (!T || !T.inter) continue;
      load(i); step(.2);
      if (T.inter === 'push') { sim.pressed.add(c.id); va.solve(); step(.3); const a = state(); sim.pressed.clear(); va.solve(); step(.3); rec.actions.push({ tag: c.tag, type: c.type, kind: 'push', pressed: a, released: state() }); }
      else { va.interact(c); va.solve(); step(.3); const a = state(); va.interact(c); va.solve(); step(.3); rec.actions.push({ tag: c.tag, type: c.type, kind: T.inter, on: a, off: state() }); }
    }
    scan[`${String(i).padStart(2, '0')} ${ex.title || ex.name}`] = rec;
  });
  va.stopSim();
  return { checks, scan };
});
await browser.close();

let fail = 0;
for (const c of out.checks) { if (!c.ok) fail++; console.log(`${c.ok ? 'OK   ' : 'FALHA'} [${c.cenario}] ${c.passo}${c.ok ? '' : '  · observado: ' + c.obs}`); }

const snap = { note: 'Baseline elétrica (Etapa 1). Exemplos sem CLP; estado após cada entrada acionada/desacionada. Regravar só com decisão registrada.', examples: out.scan };
if (update || !existsSync(fixture)) { writeFileSync(fixture, JSON.stringify(snap, null, 1) + '\n'); console.log(`Fixture gravada: ${fixture}`); }
const ref = JSON.parse(readFileSync(fixture, 'utf8'));
let nB = 0, okB = 0;
for (const [k, v] of Object.entries(ref.examples)) {
  nB++; const got = out.scan[k];
  if (got && JSON.stringify(got) === JSON.stringify(v)) okB++;
  else { fail++; console.log(`FALHA [Parte B] ${k}: estado diferente da baseline`); if (got) { const a = JSON.stringify(v), b = JSON.stringify(got); let i = 0; while (a[i] === b[i]) i++; console.log('  baseline:', a.slice(Math.max(0, i - 80), i + 120)); console.log('  atual   :', b.slice(Math.max(0, i - 80), i + 120)); } }
}
const nAct = Object.values(out.scan).reduce((a, r) => a + r.actions.length, 0);
console.log(`Parte B: ${okB}/${nB} exemplos elétricos idênticos à baseline (${nAct} entradas acionadas)`);
if (errors.length) { fail++; console.log('Erros de página:', errors); }
console.log(`Baseline elétrica: ${out.checks.filter(c => c.ok).length}/${out.checks.length} cenários · ${okB}/${nB} exemplos`);
process.exit(fail ? 1 : 0);
