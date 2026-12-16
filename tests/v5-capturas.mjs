// V5 · capturas de evidência do ajuste automático da folha (docs/evidencias/v5). Uso: node scripts/build-standalone.mjs && node tests/v5-capturas.mjs
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..'), out = join(root, 'docs/evidencias/v5');
const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1500, height: 900 } })).newPage();
await p.goto(pathToFileURL(join(root, 'dist/VoltAcademy-Comandos-Eletricos.html')).href);
await p.waitForFunction(() => window.__va && window.__va.sheetFitPlan);
const load = async noFit => p.evaluate(nf => { const va = window.__va; va.setView('diagram'); const e = va.EXAMPLES.find(x => /Semáforo de cruzamento/.test(x.title)); const d = e.build(); if (nf) d.sheets.forEach(s => s.noFit = true); va.load(d); va.runAction('sheet.fit'); }, noFit);
await load(true); await p.waitForTimeout(800); await load(true); await p.waitForTimeout(800); await p.screenshot({ path: join(out, 'semaforo-antes-sem-ajuste.png') });
await load(false); await p.waitForTimeout(500); await p.screenshot({ path: join(out, 'semaforo-depois-ajuste-automatico.png') });
await p.evaluate(() => window.__va.sheetFitDialog()); await p.waitForTimeout(300); await p.screenshot({ path: join(out, 'dialogo-ajustar-folha.png') });
await b.close();
