// Regressão da linha de base V8 (checkpoint V9.1).
// Congela o que a integração QElectroTech (V9) não pode alterar sem decisão explícita:
//   - formato salvo de cada exemplo embutido (hash do serialize);
//   - catálogo de tipos de componente, instruções Ladder e registros de aplicações;
//   - estado elétrico em repouso de cada exemplo (bobinas e sinaleiros após solve).
// Uso: node scripts/build-standalone.mjs && node tests/baseline-v8.test.mjs
//      node tests/baseline-v8.test.mjs --update   (regrava a fixture; só com decisão registrada em PROJECT_STATE.md)
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

const here = dirname(fileURLToPath(import.meta.url));
const fixture = join(here, 'baseline/v8-baseline.json');
const page = pathToFileURL(join(here, '../dist/VoltAcademy-Comandos-Eletricos.html')).href;
const sha = s => createHash('sha256').update(s).digest('hex').slice(0, 16);

const browser = await chromium.launch();
const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
p.on('pageerror', e => errors.push(e.message));
await p.goto(page);
await p.waitForTimeout(600);

const raw = await p.evaluate(() => {
  const va = window.__va, out = { examples: {} };
  const ids = o => (o && typeof o.list === 'function' ? o.list() : o && Array.isArray(o.list) ? o.list : Array.isArray(o) ? o : Object.values(o || {})).map(a => a.applicationId || a.id || a.title).filter(Boolean).sort();
  out.types = Object.keys(va.TYPES_BASE).sort();
  out.ladOps = Object.keys(va.LAD_OPS).sort();
  out.applications = ids(va.ApplicationRegistry);
  out.exampleLib = ids(va.ExampleLibraryRegistry);
  out.exerciseLib = ids(va.ExerciseLibraryRegistry);
  va.EXAMPLES.forEach((ex, i) => {
    va.load(ex.build());
    const json = va.serialize();
    va.startSim(); va.solve();
    const on = o => Object.entries(o || {}).filter(([, v]) => v).map(([k]) => k).sort();
    const tagOf = id => (va.doc().comps.find(c => c.id === id) || {}).tag || id;
    out.examples[(ex.id || ex.title || ex.name || 'ex') + '#' + i] = {
      json, comps: va.doc().comps.length, wires: va.doc().wires.length,
      coils: on(va.sim.coils), lamps: on(va.sim.lamps).map(tagOf).sort(),
    };
    va.stopSim();
  });
  return out;
});
await browser.close();

const snap = { types: raw.types, ladOps: raw.ladOps, applications: raw.applications, exampleLib: raw.exampleLib, exerciseLib: raw.exerciseLib, examples: {} };
// Os ids de degraus/elementos Ladder são aleatórios a cada build do exemplo: troca por ids sequenciais
// (mesma ordem de aparição) para que o hash reflita só o formato e o conteúdo.
const stable = json => {
  const d = JSON.parse(json), map = new Map();
  const walk = o => { if (Array.isArray(o)) return o.forEach(walk); if (!o || typeof o !== 'object') return;
    for (const [k, v] of Object.entries(o)) { if (k === 'id' && typeof v === 'string') { if (!map.has(v)) map.set(v, 'i' + map.size); o[k] = map.get(v); } else walk(v); } };
  for (const c of d.comps || []) if (c.plc) walk(c.plc);
  return JSON.stringify(d);
};
for (const [k, v] of Object.entries(raw.examples)) snap.examples[k] = { format: sha(stable(v.json)), comps: v.comps, wires: v.wires, coils: v.coils, lamps: v.lamps };

if (process.argv.includes('--update') || !existsSync(fixture)) {
  writeFileSync(fixture, JSON.stringify(snap, null, 1) + '\n');
  console.log(`Fixture gravada: ${Object.keys(snap.examples).length} exemplos, ${snap.types.length} tipos, ${snap.ladOps.length} instruções.`);
  process.exit(errors.length ? 1 : 0);
}

const base = JSON.parse(readFileSync(fixture, 'utf8'));
const fails = [];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// Tipos/instruções/aplicações: V9 pode ACRESCENTAR, nunca remover.
for (const key of ['types', 'ladOps', 'applications', 'exampleLib', 'exerciseLib']) {
  const missing = base[key].filter(x => !snap[key].includes(x));
  if (missing.length) fails.push(`${key}: removidos ${missing.join(', ')}`);
}
for (const [k, b] of Object.entries(base.examples)) {
  const n = snap.examples[k];
  if (!n) { fails.push(`exemplo ausente: ${k}`); continue; }
  for (const f of ['format', 'comps', 'wires', 'coils', 'lamps']) if (!same(b[f], n[f])) fails.push(`${k}.${f}: ${JSON.stringify(b[f])} → ${JSON.stringify(n[f])}`);
}
if (errors.length) fails.push('erros na página: ' + errors.join(' | '));
const total = Object.keys(base.examples).length * 5 + 5 + 1;
console.log(fails.length ? `FALHOU ${fails.length} verificação(ões) de ${total}:\n- ` + fails.join('\n- ') : `Linha de base V8: ${total}/${total} verificações aprovadas.`);
process.exit(fails.length ? 1 : 0);
