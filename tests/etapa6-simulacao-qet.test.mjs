// Etapa 6 — integração da simulação elétrica com símbolos QElectroTech (perfis por família, E6_SYM).
// O símbolo QET não tem motor próprio: é ligado ao tipo nativo (mesmo motor elétrico legado) pelo mapa de bornes.
//  1. mapa de bornes reproduzível (mesmo cálculo do gerador) e só pastas elétricas revisadas;
//  2. equivalência: cada circuito de referência (exemplos elétricos sem CLP + circuito mínimo por tipo) é refeito
//     trocando o componente nativo pelo símbolo QET ligado pelos bornes FÍSICOS do símbolo (como um usuário desenha
//     ou como chega de um .qet); a mesma sequência de acionamentos deve dar o mesmo estado em tudo: bobinas,
//     lâmpadas, temporizadores, motores, falhas, potencial/corrente de cada condutor e estado de cada componente;
//  3. comportamento real numa partida direta feita só com símbolos QET (contator, motor, lâmpada, proteção,
//     sensor, temporizador) com asserções explícitas;
//  4. desenho e condutores mudam pelo estado calculado; 5. inserção/abertura; 6. reversão; 7. dados legados.
// Uso: node scripts/build-standalone.mjs && node tests/etapa6-simulacao-qet.test.mjs [--write-manual]
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch();
const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
p.on('pageerror', e => errors.push(e.message));
await p.addInitScript(() => { window.__noRaf = true; });
await p.goto(pathToFileURL(join(here, '../dist/VoltAcademy-Comandos-Eletricos.html')).href);
await p.waitForFunction(() => window.__va && window.__va.EXAMPLES && window.__va.E6_SYM);
await p.evaluate(async () => { const va = window.__va; await va.QetLib.loadIndex(); await va.QetBehavior.load(); await va.QetLib.ensure(Object.keys(va.E6_SYM)); });

const results = [];
const ok = (name, pass, obs) => { results.push([name, !!pass]); console.log(`${pass ? 'OK   ' : 'FALHA'} ${name}${pass || obs === undefined ? '' : '  · ' + JSON.stringify(obs).slice(0, 900)}`); };

// ---------- 1. mapa de bornes ----------
const t1 = await p.evaluate(() => {
  const va = window.__va, L = va.QetLib, o = { n: 0, fam: {}, bad: [], paths: [] };
  for (const [id, [type, sm, fam, conf]] of Object.entries(va.E6_SYM)) {
    o.n++; o.fam[fam] = (o.fam[fam] || 0) + 1; const D = L.defs.get(id), r = va.qbMap(D, type), keys = Object.keys(va.TYPES_BASE[type].terms);
    const same = r.smap && keys.every((k, i) => r.smap[k] === sm[i]) && r.conf === conf;
    const path = D.path || '';
    if (r.st !== va.QB.V || !same) o.bad.push(['mapa', id, type, r.why]);
    if (!/^10_electric\/(10_allpole|11_singlepole|91_en_60617)\//.test(path) || /395_electronics|pneumat|hydraul|20_manufacturers|98_graphics/.test(path)) o.bad.push(['pasta', id, path]);
    if (va.FEATURES.hwQetConvert || /plc|automat/i.test(path)) o.bad.push(['clp', id, path]);
    // nomes dos bornes iguais à numeração normativa quando o mapa é "por número"
    if (conf === 'número do borne') for (const k of keys) { const n = String((va.TYPES_BASE[type].nums || {})[k] || ''), q = String((D.t[r.smap[k]] || [])[0] || ''); if (n && n.toUpperCase().replace(/[^0-9A-Z]/g, '') !== q.toUpperCase().replace(/[^0-9A-Z]/g, '')) o.bad.push(['borne', id, k, n, q]); }
  }
  o.trafo = Object.values(va.E6_SYM).filter(r => /trafo|fonte/.test(r[0])).length;
  return o;
});
ok('Etapa 6-1 perfis por família: mapa de bornes de cada símbolo recalculado igual à tabela (número/simetria/colunas, nunca por posição)', t1.n >= 90 && !t1.bad.length, t1);
ok('Etapa 6-1 só símbolos elétricos revisados: nada de eletrônica, pneumática, hidráulica, fabricantes ou CPU/E-S; transformadores e fontes ficam fora (sem modelo)', !t1.bad.some(b => b[0] !== 'mapa' && b[0] !== 'borne') && t1.trafo === 0, t1.fam);

// ---------- 2. equivalência nos circuitos de referência ----------
const t2 = await p.evaluate(() => {
  window.requestAnimationFrame = () => 0;
  const va = window.__va, sim = va.sim, TB = va.TYPES_BASE;
  const step = (s, dt = .05) => { for (let t = 0; t < s - 1e-9; t += dt) va.simStep(dt); };
  const on = o => Object.entries(o || {}).filter(([, v]) => v).map(([k]) => k).sort();
  const state = () => { const d = va.doc(); return JSON.stringify({
    coils: on(sim.coils), lamps: on(sim.lamps), timers: on(sim.timerDone), tOn: on(sim.timerOn),
    motors: Object.entries(sim.motors || {}).map(([id, m]) => `${id}:${m.run ? 'run:' + (m.dir || '') + ':' + (m.mode || '') : 'stop'}`).sort(),
    faults: Object.keys(sim.faults || {}).sort(), tripped: [...sim.tripped].sort(), short: !!sim.short, running: !!sim.running,
    wires: d.wires.map(w => w.id + '=' + va.netInfo(w.a.c, w.a.t) + '/' + va.netInfo(w.b.c, w.b.t)),
    comps: d.comps.map(c => { const s = va.compState(c, true); return c.id + '=' + (s.on ? 1 : 0) + (s.act ? 1 : 0) + (s.motor && s.motor.run ? 1 : 0); }) }); };
  const scan = json => {
    const L = () => { va.stopSim(); va.load(JSON.parse(json)); va.startSim(); };
    L(); step(.2); const rec = [state()];
    const ids = va.doc().comps.filter(c => (va.TYPES[c.type] || {}).inter).sort((a, b) => (a.tag || '').localeCompare(b.tag || '', 'pt', { numeric: true }) || (a.id < b.id ? -1 : 1)).map(c => c.id);
    for (const id of ids) { L(); step(.2); const c = va.doc().comps.find(x => x.id === id), T = va.TYPES[c.type];
      if (T.inter === 'push') { sim.pressed.add(c.id); va.solve(); step(.3); rec.push(state()); sim.pressed.clear(); va.solve(); step(.3); rec.push(state()); }
      else { va.interact(c); va.solve(); step(.3); rec.push(state()); step(1.2); rec.push(state()); va.interact(c); va.solve(); step(.3); rec.push(state()); step(1.2); rec.push(state()); } }
    va.stopSim(); return rec; };
  // troca o tipo nativo pelo símbolo QET com os condutores nos bornes físicos do símbolo (sem comportamento: como no desenho/.qet)
  const convert = (json, type, id) => { const d = JSON.parse(json), P = va.e6Profile(id), ids = new Set();
    for (const c of d.comps) if (c.type === type) { c.type = 'qet~' + id; ids.add(c.id); }
    for (const w of d.wires) for (const e of [w.a, w.b]) if (ids.has(e.c)) e.t = 't' + P.smap[e.t];
    return { json: JSON.stringify(d), ids }; };
  // circuito mínimo por tipo (referência nativa)
  let wn = 0; const W = (a, ta, b, tb) => ({ id: 'w' + (++wn), a: { c: a, t: ta }, b: { c: b, t: tb }, color: '#000', pts: [] });
  const k0 = t => Object.keys(TB[t].terms);
  const poles = t => { const ks = k0(t), nums = TB[t].nums || {}, num = ks.map(k => [k, parseInt(nums[k], 10)]);
    if (ks.length === 1) return [[ks[0], ks[0]]];
    if (num.every(([, n]) => Number.isFinite(n))) { const by = new Map(num.map(([k, n]) => [n, k])); return num.filter(([, n]) => n % 2 === 1 && by.has(n + 1)).map(([k, n]) => [k, by.get(n + 1)]); }
    return ks.length === 2 ? [[ks[0], ks[1]]] : []; };
  const MASTER = { contato_na: 'bobina', contato_nf: 'bobina', contator_forca: 'bobina', temp_na: 'temporizador', temp_nf: 'temporizador' };
  const synth = type => { wn = 0; const T0 = TB[type], comps = [{ id: 'L', type: 'fase', x: 80, y: 60, tag: '', phase: 'L1' }, { id: 'N', type: 'neutro', x: 80, y: 700, tag: '' }], wires = [];
    const lamp = (i, from) => { comps.push({ id: 'H' + i, type: 'sinaleiro', x: 300 + i * 120, y: 520, tag: 'H' + (i + 1), color: 'verde' }); wires.push(W(from[0], from[1], 'H' + i, 'a'), W('H' + i, 'b', 'N', 'a')); };
    const sel = () => { comps.push({ id: 'S', type: 'seletora', x: 200, y: 160, tag: 'S1' }); wires.push(W('L', 'a', 'S', k0('seletora')[0])); return ['S', k0('seletora')[1]]; };
    if (type === 'motor_6p' || type === 'motor_3f') {
      comps.push({ id: 'F', type: 'fonte_3f', x: 80, y: 200, tag: 'X9' }, { id: 'K', type: 'bobina', x: 200, y: 400, tag: 'K1' }, { id: 'KM', type: 'contator_forca', x: 400, y: 200, tag: 'K1' }, { id: 'X', type, x: 400, y: 400, tag: 'M1' });
      const s = sel(); wires.push(W(s[0], s[1], 'K', 'a'), W('K', 'b', 'N', 'a')); const km = k0('contator_forca'), fk = k0('fonte_3f').slice(0, 3), mk = k0(type);
      for (let i = 0; i < 3; i++) wires.push(W('F', fk[i], 'KM', km[i]), W('KM', km[i + 3], 'X', mk[i]));
      if (type === 'motor_6p') { const n = TB.motor_6p.nums, key = v => mk.find(k => n[k] === v); for (const [a, b] of [['U1', 'W2'], ['V1', 'U2'], ['W1', 'V2']]) wires.push(W('X', key(a), 'X', key(b))); }
      return JSON.stringify({ project: 'ref ' + type, comps, wires }); }
    if (type === 'cabo_out' || type === 'cabo_in') { comps.push({ id: 'X', type: 'cabo_out', x: 200, y: 200, tag: 'W9' }, { id: 'Y', type: 'cabo_in', x: 500, y: 200, tag: 'W9' }); const s = sel(); wires.push(W(s[0], s[1], 'X', 'a')); lamp(0, ['Y', 'a']); return JSON.stringify({ project: 'ref ' + type, comps, wires }); }
    if (T0.loads) { comps.push({ id: 'X', type, x: 300, y: 320, tag: type.startsWith('temporizador') ? 'KT1' : T0.loads[0][2] === 'coil' ? 'K1' : 'H9', ...(type.startsWith('temporizador') ? { preset: .6 } : {}) });
      const s = sel(), [a, b] = k0(type); wires.push(W(s[0], s[1], 'X', a), W('X', b, 'N', 'a'));
      if (type.startsWith('temporizador')) { comps.push({ id: 'C', type: 'temp_na', x: 500, y: 200, tag: 'KT1' }); wires.push(W('L', 'a', 'C', k0('temp_na')[0])); lamp(0, ['C', k0('temp_na')[1]]); }
      if (type === 'bobina') { comps.push({ id: 'C', type: 'contato_na', x: 500, y: 200, tag: 'K1' }); wires.push(W('L', 'a', 'C', k0('contato_na')[0])); lamp(0, ['C', k0('contato_na')[1]]); }
      return JSON.stringify({ project: 'ref ' + type, comps, wires }); }
    const m = MASTER[type], tag = m === 'temporizador' ? 'KT1' : m ? 'K1' : (T0.pre || 'X') + '1';
    if (m) { comps.push({ id: 'K', type: m, x: 200, y: 400, tag, ...(m === 'temporizador' ? { preset: .6 } : {}) }); const s = sel(); wires.push(W(s[0], s[1], 'K', 'a'), W('K', 'b', 'N', 'a')); }
    comps.push({ id: 'X', type, x: 400, y: 260, tag });
    const src = !m && !T0.inter ? sel() : ['L', 'a'];   // passivo (borne, junção): a seletora a montante faz o estado mudar
    poles(type).forEach(([a, b], i) => { wires.push(W(src[0], src[1], 'X', a)); lamp(i, ['X', b]); });
    return JSON.stringify({ project: 'ref ' + type, comps, wires }); };
  // referências
  const ex = va.EXAMPLES.map((e, i) => { const d = e.build(); return { i, name: e.title || e.name, d }; }).filter(e => !e.d.comps.some(c => /^clp/.test(c.type)));
  const types = [...new Set(Object.values(va.E6_SYM).map(r => r[0]))].sort();
  const refs = {}; for (const t of types) { refs[t] = [{ name: 'mínimo ' + t, json: synth(t) }]; for (const e of ex) if (refs[t].length < 4 && e.d.comps.some(c => c.type === t)) refs[t].push({ name: e.name, json: JSON.stringify(e.d) }); }
  const base = new Map(), out = { runs: 0, symbols: 0, refs: 0, diffs: [], notBound: [], noPoles: [], noEffect: [], fam: {} };
  for (const t of types) for (const r of refs[t]) {
    if (!base.has(r.json)) { base.set(r.json, scan(r.json)); out.refs++; }
    if (r.name.startsWith('mínimo') && !poles(t).length && !TB[t].loads && !/^cabo|^motor/.test(t)) out.noPoles.push(t);
    const b = base.get(r.json); if (r.name.startsWith('mínimo') && new Set(b).size < 2) out.noEffect.push(t);   // a referência precisa mudar de estado
  }
  for (const [id, [t, , fam]] of Object.entries(va.E6_SYM)) {
    out.symbols++; out.fam[fam] = (out.fam[fam] || 0) + 1;
    for (const r of refs[t]) {
      const cv = convert(r.json, t, id); va.stopSim(); va.load(JSON.parse(cv.json));
      const bad = va.doc().comps.filter(c => cv.ids.has(c.id) && (c.type !== t || c.sym !== id)); if (bad.length) { out.notBound.push([id, t, r.name, bad.map(c => c.type)]); continue; }
      const a = base.get(r.json), b = scan(cv.json); out.runs++;
      // ids dos componentes e condutores são os mesmos; os bornes voltam a ter o nome da função do perfil
      if (JSON.stringify(a) !== JSON.stringify(b)) { let k = 0; while (k < a.length && a[k] === b[k]) k++; const x = a[k] || '', y = b[k] || ''; let j = 0; while (x[j] === y[j]) j++;
        out.diffs.push({ id, t, ref: r.name, step: k, nat: x.slice(Math.max(0, j - 60), j + 80), qet: y.slice(Math.max(0, j - 60), j + 80) }); }
    }
  }
  out.types = types.length; out.exNames = ex.length;
  return out;
});
ok(`Etapa 6-2 circuitos de referência: ${t2.symbols} símbolos × referências (${t2.runs} execuções, ${t2.refs} circuitos) reproduzem exatamente o estado do componente nativo`, t2.symbols >= 90 && !t2.diffs.length && !t2.notBound.length && t2.runs >= t2.symbols * 2, { diffs: t2.diffs.slice(0, 4), notBound: t2.notBound.slice(0, 5), runs: t2.runs });
ok('Etapa 6-2 cada referência mínima muda de estado com o acionamento (equivalência não é trivial) e todos os polos do tipo são exercitados', !t2.noEffect.length && !t2.noPoles.length, { noEffect: t2.noEffect, noPoles: t2.noPoles });
ok('Etapa 6-2 condutores: potencial e corrente de cada condutor iguais ao circuito nativo em todos os passos (estado calculado, não decorativo)', !t2.diffs.some(d => /wires/.test(d.nat + d.qet)) && t2.runs > 0);

// ---------- 3. comportamento real: partida direta só com símbolos QET ----------
const built = await p.evaluate(() => {
  window.requestAnimationFrame = () => 0;
  const va = window.__va, sim = va.sim, E = va.E6_SYM, step = (s, dt = .05) => { for (let t = 0; t < s - 1e-9; t += dt) va.simStep(dt); };
  const pick = (type, prefer) => { const ids = Object.keys(E).filter(id => E[id][0] === type); return prefer && ids.includes(prefer) ? prefer : ids[0]; };
  const S = { q3: pick('disjuntor_tm3', 'q03d8301c83'), km: pick('contator_forca', 'q41508bd124'), ft: pick('rele_termico', 'qb396de3114'), m: pick('motor_6p'), q1: pick('disjuntor', 'qf6bfed90c6'),
    ftc: pick('ft_nf', 'q177343b213'), s0: pick('botao_nf', 'q6a52977a60'), s1: pick('botao_na', 'q4ab2a4adf5'), k: pick('bobina', 'q6e85289982'), na: pick('contato_na', 'q1f1cacf432'),
    h: pick('sinaleiro', 'qea4096d873'), fc: pick('fim_curso_na'), h2: pick('sinaleiro', 'qea4096d873'), kt: pick('temporizador', 'qd03de16db3'), tna: pick('temp_na', 'qd4d756699d'), h3: pick('sinaleiro', 'qea4096d873') };
  let wn = 0; const P = id => va.e6Profile(id), T = (id, k) => 't' + P(id).smap[k];
  const C = (id, sym, x, y, tag, sheet, ex = {}) => ({ id, type: 'qet~' + sym, x, y, rot: 0, tag, sheet, ...ex });
  const N = (id, type, x, y, tag, sheet, ex = {}) => ({ id, type, x, y, rot: 0, tag, sheet, ...ex });
  const W = (a, ta, b, tb) => ({ id: 'w' + (++wn), a: { c: a, t: ta }, b: { c: b, t: tb }, color: '#C0392B', pts: [] });
  const kk = (t, n) => Object.keys(va.TYPES_BASE[t].terms).find(k => va.TYPES_BASE[t].nums[k] === n);
  const comps = [N('F', 'fonte_3f', 120, 100, 'X1', 'p'), C('Q3', S.q3, 300, 160, 'Q1', 'p'), C('KM', S.km, 300, 360, 'K1', 'p'), C('FT', S.ft, 300, 540, 'FT1', 'p'), C('M', S.m, 300, 740, 'M1', 'p'),
    N('L', 'fase', 100, 80, '', 'c', { phase: 'L1' }), N('NN', 'neutro', 100, 760, '', 'c'), C('Q1', S.q1, 220, 140, 'Q2', 'c'), C('FTC', S.ftc, 220, 240, 'FT1', 'c'), C('S0', S.s0, 220, 330, 'S0', 'c'), C('S1', S.s1, 220, 430, 'S1', 'c'),
    C('KA', S.na, 380, 430, 'K1', 'c'), C('K1', S.k, 220, 600, 'K1', 'c'), C('H1', S.h, 520, 600, 'H1', 'c', { color: 'verde' }),
    C('B1', S.fc, 680, 330, 'FC1', 'c'), C('KT', S.kt, 680, 600, 'KT1', 'c', { preset: 2 }), C('TA', S.tna, 840, 330, 'KT1', 'c'), C('H3', S.h3, 840, 600, 'H3', 'c', { color: 'amarelo' })];
  const f = Object.keys(va.TYPES_BASE.fonte_3f.terms), km = Object.keys(va.TYPES_BASE.contator_forca.terms), q3 = Object.keys(va.TYPES_BASE.disjuntor_tm3.terms), ft = Object.keys(va.TYPES_BASE.rele_termico.terms), mk = Object.keys(va.TYPES_BASE.motor_6p.terms);
  const wires = [];
  for (let i = 0; i < 3; i++) wires.push(W('F', f[i], 'Q3', T(S.q3, q3[i])), W('Q3', T(S.q3, q3[i + 3]), 'KM', T(S.km, km[i])), W('KM', T(S.km, km[i + 3]), 'FT', T(S.ft, ft[i])), W('FT', T(S.ft, ft[i + 3]), 'M', T(S.m, mk[i])));
  const m6 = v => T(S.m, kk('motor_6p', v)); for (const [a, b] of [['U1', 'W2'], ['V1', 'U2'], ['W1', 'V2']]) wires.push(W('M', m6(a), 'M', m6(b)));
  const two = id => Object.keys(va.TYPES_BASE[E[id][0]].terms);
  wires.push(W('L', 'a', 'Q1', T(S.q1, two(S.q1)[0])), W('Q1', T(S.q1, two(S.q1)[1]), 'FTC', T(S.ftc, two(S.ftc)[0])), W('FTC', T(S.ftc, two(S.ftc)[1]), 'S0', T(S.s0, two(S.s0)[0])),
    W('S0', T(S.s0, two(S.s0)[1]), 'S1', T(S.s1, two(S.s1)[0])), W('S1', T(S.s1, two(S.s1)[1]), 'K1', T(S.k, 'a')), W('K1', T(S.k, 'b'), 'NN', 'a'),
    W('S0', T(S.s0, two(S.s0)[1]), 'KA', T(S.na, two(S.na)[0])), W('KA', T(S.na, two(S.na)[1]), 'K1', T(S.k, 'a')), W('K1', T(S.k, 'a'), 'H1', T(S.h, 'a')), W('H1', T(S.h, 'b'), 'NN', 'a'),
    W('Q1', T(S.q1, two(S.q1)[1]), 'B1', T(S.fc, two(S.fc)[0])), W('B1', T(S.fc, two(S.fc)[1]), 'KT', T(S.kt, 'a')), W('KT', T(S.kt, 'b'), 'NN', 'a'),
    W('Q1', T(S.q1, two(S.q1)[1]), 'TA', T(S.tna, two(S.tna)[0])), W('TA', T(S.tna, two(S.tna)[1]), 'H3', T(S.h3, 'a')), W('H3', T(S.h3, 'b'), 'NN', 'a'));
  const json = JSON.stringify({ version: 6, project: 'Etapa 6 — partida direta com símbolos da biblioteca', author: '', sheets: [{ id: 'p', name: 'Força', desc: '' }, { id: 'c', name: 'Comando', desc: '' }], comps, wires });
  va.stopSim(); va.load(JSON.parse(json)); const d = va.doc(), by = id => d.comps.find(c => c.id === id);
  const o = { bound: d.comps.filter(c => c.sym).length, qet: d.comps.filter(c => String(c.type).startsWith('qet~')).length, types: Object.fromEntries(d.comps.filter(c => c.sym).map(c => [c.id, c.type])) };
  const M = () => sim.motors.M || {}, lit = id => !!sim.lamps[id];
  const motorWires = () => d.wires.filter(w => (w.a.c === 'FT' && w.b.c === 'M')).map(w => va.netInfo(w.a.c, w.a.t));
  va.startSim(); step(.3);
  o.rest = { K1: !!sim.coils.K1, M: !!M().run, H1: lit('H1'), mw: motorWires() };
  sim.pressed.add('S1'); va.solve(); step(.3); o.press = { K1: !!sim.coils.K1, M: !!M().run, H1: lit('H1'), KM: !!va.compState(by('KM'), true).act, mw: motorWires() };
  sim.pressed.clear(); va.solve(); step(.3); o.seal = { K1: !!sim.coils.K1, M: !!M().run };
  sim.pressed.add('S0'); va.solve(); step(.3); o.stop = { K1: !!sim.coils.K1, M: !!M().run, H1: lit('H1'), mw: motorWires() }; sim.pressed.clear(); va.solve(); step(.3);
  sim.pressed.add('S1'); va.solve(); step(.3); sim.pressed.clear(); va.solve(); step(.3); sim.tripped.add('FT1'); va.solve(); step(.3); o.trip = { K1: !!sim.coils.K1, M: !!M().run }; sim.tripped.clear(); va.solve(); step(.3); o.rearm = { K1: !!sim.coils.K1 };
  va.interact(by('Q3')); va.solve(); sim.pressed.add('S1'); va.solve(); step(.3); sim.pressed.clear(); va.solve(); step(.3); o.q3open = { K1: !!sim.coils.K1, M: !!M().run, mw: motorWires() }; va.interact(by('Q3')); va.solve(); step(.3); o.q3close = { M: !!M().run };
  sim.pressed.add('S0'); va.solve(); step(.3); sim.pressed.clear(); va.solve(); step(.3);
  o.sens0 = { KT: !!sim.timerOn.KT1, H3: lit('H3') }; va.interact(by('B1')); va.solve(); step(.5); o.sens1 = { KT: !!sim.timerOn.KT1, H3: lit('H3') }; step(2); o.sens2 = { H3: lit('H3') };
  va.interact(by('B1')); va.solve(); step(.3); o.sens3 = { KT: !!sim.timerOn.KT1, H3: lit('H3') };
  // 4. desenho pelo estado: realce do símbolo e condutores com corrente
  sim.pressed.add('S1'); va.solve(); step(.3); sim.pressed.clear(); va.solve(); step(.3);
  va.ui.vmode = 'sim'; va.ui.sheet = 'c'; va.setView('diagram'); va.render();
  const q = id => document.querySelector(`#cv [data-comp="${id}"]`), plate = id => !!(q(id) && q(id).querySelector('.vp-plate.on'));
  o.drawOn = { K1: plate('K1'), H1: plate('H1'), H3: plate('H3'), KT: plate('KT') }; o.flowOn = document.querySelectorAll('#cv .wflow').length;
  va.ui.sheet = 'p'; va.render(); o.motorOn = plate('M'); o.flowP = document.querySelectorAll('#cv .wflow').length;
  sim.pressed.add('S0'); va.solve(); step(.3); sim.pressed.clear(); va.solve(); step(.3); va.render(); o.motorOff = plate('M'); o.flowPoff = document.querySelectorAll('#cv .wflow').length;
  va.ui.sheet = 'c'; va.render(); o.drawOff = { K1: plate('K1'), H1: plate('H1') };
  va.stopSim(); va.render(); o.stopped = document.querySelectorAll('#cv .vp-plate.on, #cv .wflow').length;
  o.json = json; o.S = S; return o;
});
const b = built;
ok('Etapa 6-3 projeto só com símbolos da biblioteca: todos ligados ao motor elétrico ao abrir (tipo nativo + símbolo), nenhum ficou só desenho', b.qet === 0 && b.bound === 15, b.types);
ok('Etapa 6-3 contator: botão liga a bobina, contatos de força e de selo comutam; motor gira só alimentado e comandado; lâmpada acende com a bobina', !b.rest.K1 && !b.rest.M && !b.rest.H1 && b.press.K1 && b.press.KM && b.press.M && b.press.H1 && b.seal.K1 && b.seal.M && !b.stop.K1 && !b.stop.M && !b.stop.H1, { rest: b.rest, press: b.press, seal: b.seal, stop: b.stop });
ok('Etapa 6-3 proteção: relé térmico desarma (contato NF abre a bobina, motor para, não religa sozinho); disjuntor aberto impede o motor', !b.trip.K1 && !b.trip.M && !b.rearm.K1 && b.q3open.K1 && !b.q3open.M, { trip: b.trip, rearm: b.rearm, q3: b.q3open });
ok('Etapa 6-3 sensor e temporizador: fim de curso alimenta o TON; contato temporizado fecha só após o tempo e abre ao desatuar', !b.sens0.KT && b.sens1.KT && !b.sens1.H3 && b.sens2.H3 && !b.sens3.KT && !b.sens3.H3, { s0: b.sens0, s1: b.sens1, s2: b.sens2, s3: b.sens3 });
ok('Etapa 6-4 condutores do motor: com corrente só com o motor girando; sem potencial com o disjuntor aberto', b.press.mw.every(x => /flow/.test(x)) && b.rest.mw.every(x => !/flow/.test(x)) && b.stop.mw.every(x => !/flow/.test(x)) && b.q3open.mw.every(x => x === ''), { rest: b.rest.mw, press: b.press.mw, q3: b.q3open.mw });
ok('Etapa 6-4 desenho pelo estado calculado: bobina, lâmpada, temporizador e motor realçados só quando energizados; animação de corrente só nos condutores com corrente; nada após parar',
  b.drawOn.K1 && b.drawOn.H1 && !b.drawOn.KT && !b.drawOn.H3 && b.flowOn > 0 && b.motorOn && b.flowP > 0 && !b.motorOff && b.flowPoff === 0 && !b.drawOff.K1 && !b.drawOff.H1 && b.stopped === 0,
  { on: b.drawOn, off: b.drawOff, flow: [b.flowOn, b.flowP, b.flowPoff], motor: [b.motorOn, b.motorOff], stopped: b.stopped });
if (process.argv.includes('--write-manual')) { writeFileSync(join(here, '../docs/etapa6-validacao-manual.json'), JSON.stringify(JSON.parse(b.json), null, 1) + '\n'); console.log('docs/etapa6-validacao-manual.json gravado'); }

// ---------- 5/6/7. inserção, status, reversão, legado ----------
const t5 = await p.evaluate(async () => {
  const va = window.__va, I = va.QetLib.idx, o = {};
  const blank = () => { va.stopSim(); va.load({ project: 'ins', comps: [], wires: [] }); };
  // símbolo com perfil V9.9 verificado fora das famílias revisadas (capacitor → "sensor")
  const nonE6 = I.e.map(r => r[0]).find(id => { const B = va.QetBehavior.of(id); return B.verified && B.type === 'sensor' && !va.E6_SYM[id] && !Object.values(va.LIB_PRINCIPAL).includes(id); });
  await va.QetLib.ensure([nonE6, 'qf6bfed90c6', 'q2a35840b92']); o.nonE6Path = va.QetLib.defs.get(nonE6).path;
  const e6Ids = Object.keys(va.E6_SYM).filter(id => !Object.values(va.LIB_PRINCIPAL).includes(id)); const fc = e6Ids.find(id => va.E6_SYM[id][0] === 'fim_curso_na'); await va.QetLib.ensure([fc]);
  blank(); const a = va.addComp('qet~' + fc, 300, 300); va.qetAutoBind(a, { retag: true }); o.ins = { type: a.type, sym: a.sym, tag: a.tag };
  const bnon = va.addComp('qet~' + nonE6, 500, 300); va.qetAutoBind(bnon, { retag: true }); o.non = { type: bnon.type };
  o.stFc = va.simStatusOfKey('qet~' + fc); o.stNon = va.simStatusOfKey('qet~' + nonE6); o.stComp = va.simStatusOfComp(a);
  o.txt = va.simStatusText(o.stFc);
  // filtro "Simuláveis": símbolos revisados com tipo nativo validado entram; os demais não
  const keys = I.e.map(r => 'qet~' + r[0]); o.okQet = keys.filter(k => va.simStatusOfKey(k).st === 'ok').length;
  o.okE6 = keys.filter(k => va.simStatusOfKey(k).st === 'ok' && va.E6_SYM[k.slice(4)]).length; o.okPrin = keys.filter(k => va.simStatusOfKey(k).st === 'ok' && Object.values(va.LIB_PRINCIPAL).includes(k.slice(4))).length;
  o.okOther = keys.filter(k => va.simStatusOfKey(k).st === 'ok' && !va.E6_SYM[k.slice(4)] && !Object.values(va.LIB_PRINCIPAL).includes(k.slice(4))).length;
  o.devE6 = Object.entries(va.E6_SYM).filter(([id, r]) => va.simStatusOfType(r[0]).st !== 'ok').map(([, r]) => r[0]).filter((v, i, s) => s.indexOf(v) === i).sort();
  o.devE6ok = Object.entries(va.E6_SYM).every(([id, r]) => va.simStatusOfKey('qet~' + id).st === va.simStatusOfType(r[0]).st);
  // reversão: chave qetE6=false volta à regra V9.9 (perfil verificado liga ao inserir)
  va.FEATURES.qetE6 = false; blank(); const r1 = va.addComp('qet~' + nonE6, 300, 300); va.qetAutoBind(r1, { retag: true }); o.rollback = r1.type; va.FEATURES.qetE6 = true;
  // legado: componente já salvo ligado pela regra V9.9 (fora das famílias) abre e salva igual e continua simulando; status "em desenvolvimento"
  const B = va.QetBehavior.of(nonE6), legacy = { version: 6, project: 'legado V9.9', sheets: [{ id: 's1', name: 'F1', desc: '' }], comps: [{ id: 'L', type: 'fase', x: 80, y: 60, rot: 0, tag: '', sheet: 's1', phase: 'L1' }, { id: 'N', type: 'neutro', x: 80, y: 600, rot: 0, tag: '', sheet: 's1' },
    { id: 'B', type: 'sensor', sym: nonE6, smap: B.smap, x: 300, y: 200, rot: 0, tag: 'B1', sheet: 's1' }, { id: 'H', type: 'sinaleiro', x: 300, y: 400, rot: 0, tag: 'H1', sheet: 's1', color: 'verde' }],
    wires: [{ id: 'w1', a: { c: 'L', t: 'a' }, b: { c: 'B', t: 'a' }, color: '#000', pts: [] }, { id: 'w2', a: { c: 'B', t: 'b' }, b: { c: 'H', t: 'a' }, color: '#000', pts: [] }, { id: 'w3', a: { c: 'H', t: 'b' }, b: { c: 'N', t: 'a' }, color: '#000', pts: [] }] };
  va.load(JSON.parse(JSON.stringify(legacy))); const lc = va.doc().comps.find(c => c.id === 'B'); o.legacy = { type: lc.type, sym: lc.sym === nonE6, st: va.simStatusOfComp(lc).st, note: va.simStatusOfComp(lc).note };
  va.startSim(); va.interact(lc); va.solve(); for (let i = 0; i < 4; i++) va.simStep(.05); o.legacyRun = !!va.sim.lamps.H; va.stopSim();
  const saved = JSON.parse(va.serialize()); const sc = saved.comps.find(c => c.id === 'B'); o.legacySaved = sc.type === 'sensor' && sc.sym === nonE6 && JSON.stringify(sc.smap) === JSON.stringify(B.smap);
  // .qet / projeto com símbolo fora das famílias abre como desenho (não inventa comportamento)
  va.load({ version: 6, project: 'q', sheets: [{ id: 's1', name: 'F1', desc: '' }], comps: [{ id: 'X', type: 'qet~' + nonE6, x: 300, y: 300, rot: 0, tag: 'E1', sheet: 's1' }, { id: 'Y', type: 'qet~' + fc, x: 500, y: 300, rot: 0, tag: 'E2', sheet: 's1' }], wires: [] });
  o.open = va.doc().comps.map(c => c.type.startsWith('qet~') ? 'qet' : c.type).join(','); o.openTags = va.doc().comps.map(c => c.tag).join(',');
  o.unsupported = va.simUnsupported(va.doc());
  return o;
});
ok('Etapa 6-5 inserir símbolo de família revisada (fim de curso) liga ao motor com o tipo da função real e TAG do tipo', t5.ins.type === 'fim_curso_na' && /^FC\d+$/.test(t5.ins.tag), t5.ins);
ok('Etapa 6-5 símbolo com perfil V9.9 fora das famílias (capacitor como "sensor") fica só desenho ao inserir e ao abrir; aviso de simulação o lista', t5.non.type.startsWith('qet~') && t5.open === 'qet,fim_curso_na' && t5.openTags === 'E1,E2' && t5.unsupported.dev.concat(t5.unsupported.gfx).includes('E1'), { non: t5.non, path: t5.nonE6Path, open: t5.open, u: t5.unsupported });
ok('Etapa 6-6 indicadores: família revisada com tipo validado = "Simulação validada" com evidência da Etapa 6; tipo nativo em desenvolvimento continua em desenvolvimento; nenhum outro símbolo QET validado',
  t5.stFc.st === 'ok' && t5.stFc.ev === 'e6' && t5.stComp.st === 'ok' && /Etapa 6/.test(t5.txt) && /Sensores/.test(t5.txt) && t5.stNon.st === 'dev' && t5.stNon.note === 'qnoe6' && t5.okOther === 0 && t5.okQet === t5.okE6 && t5.okPrin === 20 && t5.devE6ok,
  { fc: t5.stFc, non: t5.stNon, counts: [t5.okQet, t5.okE6, t5.okPrin, t5.okOther], devTypes: t5.devE6 });
ok('Etapa 6-7 reversão: chave qetE6=false restaura a ligação V9.9 na inserção', t5.rollback === 'sensor', t5.rollback);
ok('Etapa 6-7 dados preservados: componente legado já ligado (fora das famílias) abre, simula e salva idêntico; marcado "em desenvolvimento"', t5.legacy.type === 'sensor' && t5.legacy.sym && t5.legacy.st === 'dev' && t5.legacyRun && t5.legacySaved, { legacy: t5.legacy, run: t5.legacyRun, saved: t5.legacySaved });
console.log('Etapa 6 fixtures:', JSON.stringify({ t1: { n: t1.n, fam: t1.fam }, t2: { symbols: t2.symbols, runs: t2.runs, refs: t2.refs, types: t2.types, ex: t2.exNames, fam: t2.fam }, okQet: [t5.okQet, t5.okE6, t5.okPrin], devTypes: t5.devE6 }));
ok('Etapa 6 sem erros de página', errors.length === 0, errors.slice(0, 5));
await browser.close();
const nOk = results.filter(r => r[1]).length;
console.log(`Etapa 6: ${nOk}/${results.length} testes passaram`);
process.exit(nOk === results.length ? 0 : 1);
