#!/usr/bin/env node
// V9.9 · Inventário de comportamento da coleção QElectroTech + verificação por simulação.
// Uso: node scripts/qet-behavior-coverage.mjs --src <clone de qelectrotech-elements> [--out dist/qet-lib]
// 1. lê kindInformation (state NO/NC/SW/Other) dos .elmt originais (o importador V9.2 guarda só kind.type);
// 2. classifica cada definição com o mesmo classificador do app (qetBehaviorOf);
// 3. cada candidato a VALIDATED é ligado ao perfil nativo e posto num circuito mínimo no simulador do app
//    (fase/neutro, carga, bobina de comando); só quem passa vira VALIDATED. Falha → PARTIAL com o motivo.
// Saída: <out>/behavior.js (tabela carregada pelo app) e <out>/behavior-report.json.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const SRC = arg('--src'), OUT = arg('--out') || 'dist/qet-lib';
if (!SRC || !existsSync(join(SRC, '10_electric'))) { console.error('Informe --src <clone de qelectrotech-elements>'); process.exit(2); }
const git = (...a) => execFileSync('git', ['-C', SRC, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
const COMMIT = git('rev-parse', 'HEAD').trim();
const ELMTS = git('ls-files', '-z').split('\0').filter(f => f.endsWith('.elmt'));
const idOf = path => 'q' + createHash('sha1').update(path).digest('hex').slice(0, 10);   // igual a scripts/qet-import.mjs
const meta = {};
for (const f of ELMTS) {
  const x = readFileSync(join(SRC, f), 'utf8'), m = /<kindInformation[^>]*name="state"[^>]*>([^<]*)</.exec(x);
  if (m) meta[idOf(f)] = { state: m[1].trim() };
}
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch(); const page = await browser.newPage(); const errs = [];
page.on('pageerror', e => errs.push(String(e)));
await page.goto(pathToFileURL(join(process.cwd(), 'dist/VoltAcademy-Comandos-Eletricos.html')).href);
await page.waitForFunction(() => window.__va && window.__va.qetBehaviorOf);
const res = await page.evaluate(async META => {
  const va = window.__va, L = va.QetLib, TB = va.TYPES_BASE, QB = va.QB;
  await L.loadIndex(); for (let n = 0; n < L.idx.shards; n++) await L.loadShard(n);
  const key = (type, num) => Object.keys(TB[type].terms).find(k => String((TB[type].nums || {})[k]) === String(num)) || num;
  // ---- circuito mínimo ----
  let wn = 0; const W = (a, ta, b, tb) => ({ id: 'w' + (wn++), a: { c: a, t: ta }, b: { c: b, t: tb }, color: '#000000', pts: [] });
  function harness(id, B) {
    const type = B.type, T0 = TB[type], keys = Object.keys(T0.terms), q = k => 't' + B.smap[k];   // borne do símbolo para o papel k
    const base = () => ({ version: 6, project: 'harness', sheets: [{ id: 's1', name: 'H' }], comps: [{ id: 'L', type: 'fase', x: 40, y: 40, sheet: 's1', tag: '', phase: 'L1' }, { id: 'N', type: 'neutro', x: 40, y: 600, sheet: 's1', tag: '' }], wires: [] });
    const sym = (d, tag, x = 300, y = 300) => { const c = { id: 'X', type: 'qet~' + id, x, y, rot: 0, sheet: 's1', tag }; d.comps.push(c); return c; };
    const lamp = (d, i, x) => { d.comps.push({ id: 'H' + i, type: 'sinaleiro', x, y: 500, rot: 0, sheet: 's1', tag: 'H' + (90 + i), color: 'verde' }); d.wires.push(W('H' + i, key('sinaleiro', 'X2'), 'N', 'a')); return 'H' + i; };
    const run = (d, act, secs = .2) => { const c = d.comps.find(x => x.id === 'X'); const r = va.bindBehavior(c, type, B.smap, d); if (!r.ok) return { err: r.err };
      va.load(JSON.parse(JSON.stringify(d))); va.startSim(); for (let i = 0; i < 4; i++) va.simStep(.05);
      const s0 = snap(); if (act) { act(); for (let t = 0; t < secs; t += .05) va.simStep(.05); } const s1 = snap(); va.stopSim(); return { s0, s1 }; };
    const snap = () => ({ lamps: { ...va.sim.lamps }, coils: { ...va.sim.coils }, timer: { ...va.sim.timerOn }, motors: Object.fromEntries(Object.entries(va.sim.motors).map(([k, m]) => [k, !!m.run])) });
    const cid = id2 => va.doc().comps.find(x => x.id === id2);
    const actOn = cId => { const c = cid(cId), I = TB[c.type].inter; if (I === 'push') { va.sim.pressed.add(c.id); va.solve(); } else va.interact(c); };
    const fam = B.fam;
    // bobinas / sinalização: entre L e N; aberta continua desligada
    if (['coil', 'timer', 'signal'].includes(fam)) {
      const a = keys[0], b = keys[1], tag = fam === 'signal' ? 'H1' : fam === 'timer' ? 'KT1' : 'K1';
      const d = base(); sym(d, tag); d.wires.push(W('L', 'a', 'X', q(a)), W('X', q(b), 'N', 'a')); if (fam === 'timer') d.comps.find(x => x.id === 'X').preset = .1;
      const r = run(d); if (r.err) return r.err;
      const on = fam === 'signal' ? r.s0.lamps.X : fam === 'timer' ? r.s0.timer[tag] : r.s0.coils[tag]; if (!on) return 'não energizou ligado entre fase e neutro';
      const d2 = base(); sym(d2, tag); d2.wires.push(W('L', 'a', 'X', q(a))); const r2 = run(d2); if (r2.err) return r2.err;
      const on2 = fam === 'signal' ? r2.s0.lamps.X : fam === 'timer' ? r2.s0.timer[tag] : r2.s0.coils[tag]; if (on2) return 'energizou com um borne aberto';
      return '';
    }
    // contatos comandados (auxiliar, temporizado, força, relé térmico)
    if (['contact', 'tcontact', 'power', 'overload'].includes(fam) && type !== 'rele_termico') {
      const d = base(), tm = fam === 'tcontact', ov = fam === 'overload', ctag = ov ? 'FT9' : tm ? 'KT9' : 'K9';
      if (!ov) { d.comps.push({ id: 'S', type: 'seletora', x: 600, y: 100, rot: 0, sheet: 's1', tag: 'S9' }, { id: 'C', type: tm ? 'temporizador' : 'bobina', x: 600, y: 300, rot: 0, sheet: 's1', tag: ctag, ...(tm ? { preset: .1 } : {}) });
        d.wires.push(W('L', 'a', 'S', key('seletora', '13')), W('S', key('seletora', '14'), 'C', 'a'), W('C', 'b', 'N', 'a')); }
      sym(d, ctag);
      const poles = type === 'contator_forca' ? [['1', '2'], ['3', '4'], ['5', '6']] : type === 'contato_comum' ? [['11', '14'], ['11', '12']] : [[T0.nums[keys[0]], T0.nums[keys[1]]]];
      const want = type === 'contato_comum' ? [[false, true], [true, false]] : poles.map(() => /_nf$/.test(type) ? [true, false] : [false, true]);
      const used = new Set(); poles.forEach(([x, y], i) => { const kx = key(type, x), ky = key(type, y); if (!used.has(kx)) { d.wires.push(W('L', 'a', 'X', q(kx))); used.add(kx); } const h = lamp(d, i, 200 + i * 100); d.wires.push(W('X', q(ky), h, key('sinaleiro', 'X1'))); });
      const r = run(d, () => actOn(ov ? 'X' : 'S'), tm ? .4 : .1); if (r.err) return r.err;
      for (let i = 0; i < poles.length; i++) { const a = !!r.s0.lamps['H' + i], b = !!r.s1.lamps['H' + i]; if (a !== want[i][0] || b !== want[i][1]) return `polo ${poles[i].join('-')}: repouso ${a ? 'fechado' : 'aberto'}, acionado ${b ? 'fechado' : 'aberto'} (esperado ${want[i].map(v => v ? 'fechado' : 'aberto').join('/')})`; }
      return '';
    }
    // dispositivos de comando e proteção em série com uma lâmpada; acionar inverte o estado
    if (['push', 'estop', 'selector', 'limit', 'sensor', 'protection', 'terminal', 'overload'].includes(fam)) {
      const d = base(); sym(d, fam === 'terminal' ? '' : 'Z1');
      const poles = type === 'juncao' ? [['a', 'a']] : ['disjuntor_tm3', 'disjuntor_motor', 'fusiveis_3', 'rele_termico'].includes(type) ? [['1', '2'], ['3', '4'], ['5', '6']] : type === 'disjuntor_bi' ? [['1', '2'], ['3', '4']]
        : type === 'pulsador_na_nf' ? [['13', '14'], ['21', '22']] : type === 'pulsador_comum' ? [['11', '14'], ['11', '12']] : [[T0.nums[keys[0]], T0.nums[keys[1]]]];
      const nc = /_nf$|^emergencia$|^disjuntor|^fusiv|^borne|^juncao|^rele_termico/.test(type);
      // fusiveis_3 nativo: a falha simulada queima só o fusível central (falta de fase) — polos 1-2 e 5-6 seguem fechados
      const want = type === 'pulsador_na_nf' || type === 'pulsador_comum' ? [[false, true], [true, false]] : type === 'fusiveis_3' ? [[true, true], [true, false], [true, true]] : poles.map(() => nc ? [true, false] : [false, true]);
      const used = new Set(); poles.forEach(([x, y], i) => { const kx = type === 'juncao' ? 'a' : key(type, x), ky = type === 'juncao' ? 'a' : key(type, y); if (!used.has(kx)) { d.wires.push(W('L', 'a', 'X', q(kx))); used.add(kx); } const h = lamp(d, i, 200 + i * 100); d.wires.push(W('X', q(ky), h, key('sinaleiro', 'X1'))); });
      const fixed = fam === 'terminal' || type === 'rele_termico' || !TB[type].inter;
      const r = run(d, fixed ? null : () => actOn('X')); if (r.err) return r.err;
      for (let i = 0; i < poles.length; i++) { const a = !!r.s0.lamps['H' + i], b = !!r.s1.lamps['H' + i]; if (a !== want[i][0] || (!fixed && b !== want[i][1])) return `polo ${poles[i].join('-')}: repouso ${a ? 'fechado' : 'aberto'}${fixed ? '' : `, acionado ${b ? 'fechado' : 'aberto'}`}`; }
      return '';
    }
    if (fam === 'report') {   // renvoi: par OUT/IN com a mesma TAG transmite o potencial
      const d = base(), out = type === 'cabo_out'; sym(d, 'W9');
      d.comps.push({ id: 'P', type: out ? 'cabo_in' : 'cabo_out', x: 600, y: 300, rot: 0, sheet: 's1', tag: 'W9' });
      const h = lamp(d, 0, 300);
      if (out) d.wires.push(W('L', 'a', 'X', q('a')), W('P', 'a', h, key('sinaleiro', 'X1'))); else d.wires.push(W('L', 'a', 'P', 'a'), W('X', q('a'), h, key('sinaleiro', 'X1')));
      const r = run(d); if (r.err) return r.err; return r.s0.lamps.H0 ? '' : 'par OUT/IN com a mesma TAG não transmitiu';
    }
    if (fam === 'motor' && type === 'motor_3f') {
      const d = base(); d.comps.push({ id: 'F', type: 'fonte_3f', x: 40, y: 200, rot: 0, sheet: 's1', tag: 'X9' }); sym(d, 'M1');
      for (const [s, m] of [['l1', 'U'], ['l2', 'V'], ['l3', 'W']]) d.wires.push(W('F', s, 'X', q(key('motor_3f', m))));
      const r = run(d); if (r.err) return r.err; return r.s0.motors.X ? '' : 'motor não girou com as três fases';
    }
    if (fam === 'motor' && type === 'motor_6p') {   // ligação triângulo: U1-W2, V1-U2, W1-V2
      const d = base(); d.comps.push({ id: 'F', type: 'fonte_3f', x: 40, y: 200, rot: 0, sheet: 's1', tag: 'X9' }); sym(d, 'M1');
      for (const [s, m] of [['l1', 'U1'], ['l2', 'V1'], ['l3', 'W1']]) d.wires.push(W('F', s, 'X', q(key('motor_6p', m))));
      for (const [a, b] of [['U1', 'W2'], ['V1', 'U2'], ['W1', 'V2']]) d.wires.push(W('X', q(key('motor_6p', a)), 'X', q(key('motor_6p', b))));
      const r = run(d); if (r.err) return r.err; return r.s0.motors.X ? '' : 'motor 6 pontas não girou em triângulo';
    }
    return 'sem circuito de teste para o perfil ' + type;
  }
  const out = {}, fails = [];
  for (const r of L.idx.e) {
    const id = r[0], D = L.defs.get(id), B = va.qetBehaviorOf(D, META[id]);
    let st = B.st, why = B.why;
    if (st === QB.V) { let e; try { e = harness(id, B); } catch (x) { e = 'erro no teste: ' + x.message; } if (e) { st = QB.P; why += ' · teste automático: ' + e; fails.push([id, B.type, e]); } else why += ' · teste automático aprovado'; }
    out[id] = { st, fam: B.fam, type: B.type || '', smap: B.smap, why, path: D.path, lt: D.lt || 'simple', k: D.k || '', nT: (D.t || []).length };
  }
  return { out, fails, n: L.idx.e.length };
}, meta);
await browser.close();
const code = { VALIDATED_SIMULATABLE: 'V', PARTIAL: 'P', GRAPHICAL_ONLY: 'G', UNMAPPED: 'U' };
const m = {}, count = { V: 0, P: 0, G: 0, U: 0 }, byFam = {}, whyU = {};
for (const [id, e] of Object.entries(res.out)) {
  const c = code[e.st]; count[c]++; (byFam[e.fam] = byFam[e.fam] || { V: 0, P: 0, G: 0, U: 0 })[c]++;
  if (c === 'U' || c === 'G') { const w = e.why.replace(/\d+ bornes?/g, 'N bornes').split(' · ')[0].slice(0, 120); whyU[c + ' ' + w] = (whyU[c + ' ' + w] || 0) + 1; }
  if (c === 'V' || (c === 'P' && e.type)) m[id] = [c, e.type, e.smap ? Object.keys(e.smap).map(k => e.smap[k]) : 0, e.why];
}
const LIBV = (readFileSync(join(OUT, 'index.js'), 'utf8').match(/"v":"([0-9a-f]+)"/) || [])[1];
const r = { source: 'qelectrotech-elements', commit: COMMIT, libVersion: LIBV, total: res.n, count, byFam, reasons: Object.entries(whyU).sort((a, b) => b[1] - a[1]), harnessFailures: res.fails.length, pageErrors: errs };
writeFileSync(join(OUT, 'behavior.js'), `window.__qetLib&&window.__qetLib.behavior&&window.__qetLib.behavior(${JSON.stringify({ v: LIBV, r: { count, total: res.n }, m })});\n`);
writeFileSync(join(OUT, 'behavior-report.json'), JSON.stringify({ ...r, failures: res.fails, entries: Object.fromEntries(Object.entries(res.out).map(([id, e]) => [id, [code[e.st], e.fam, e.type, e.path, e.why]])) }, null, 0) + '\n');
console.log(JSON.stringify({ total: res.n, count, byFam, harnessFailures: res.fails.length, pageErrors: errs.length }));
if (errs.length) console.log(errs.slice(0, 5));
