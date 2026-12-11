// Validação do importador/exportador .qet do VoltAcademy (V9.4) com projetos reais do QElectroTech.
// Uso: node scripts/build-standalone.mjs && node scripts/qet-validate.mjs --src <pasta com .qet> [--json relatorio.json]
// Os arquivos .qet NÃO fazem parte do repositório: aponte --src para um clone local (ex.: qelectrotech-source-mirror).
// Para cada projeto: importa, abre no editor, exporta .qet, valida o XML e reimporta comparando folhas,
// elementos (tipo, posição, rotação, espelho, TAG) e condutores. Só lê XML; nada do projeto é executado.
import { createRequire } from 'node:module';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const SRC = arg('--src'), OUT = arg('--json');
if (!SRC) { console.error('Informe --src <pasta com projetos .qet>'); process.exit(2); }
const files = []; const walk = d => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f.endsWith('.qet')) files.push(p); } }; walk(SRC);
const page = pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), '../dist/VoltAcademy-Comandos-Eletricos.html')).href;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
const pageErrors = []; p.on('pageerror', e => pageErrors.push(e.message));
await p.goto(page); await p.waitForTimeout(600);
const rows = [], fail = [];
for (const f of files.sort()) {
  const r = await p.evaluate(([text, name]) => { const va = window.__va;
    try { const { d, report } = va.qetImportDoc(text, name); va.qetImportApply(d, 'open'); const dd = va.doc();
      const ex = va.qetExportDoc(); const again = va.qetImportDoc(ex.xml, 'rt.qet').d;
      const xmlOk = !new DOMParser().parseFromString(ex.xml, 'application/xml').getElementsByTagName('parsererror').length;
      const same = again.sheets.length === dd.sheets.length && again.comps.length === dd.comps.length && again.wires.length === dd.wires.length
        && again.comps.every((c, i) => c.type === dd.comps[i].type && c.x === dd.comps[i].x && c.y === dd.comps[i].y && (c.rot || 0) === (dd.comps[i].rot || 0) && !!c.mx === !!dd.comps[i].mx && (c.tag || '') === (dd.comps[i].tag || ''))
        && again.wires.every((w, i) => w.a.t === dd.wires[i].a.t && w.b.t === dd.wires[i].b.t && String(w.no ?? '') === String(dd.wires[i].no ?? ''));
      return { ok: 1, report, comps: dd.comps.length, wires: dd.wires.length, roundTrip: same, xmlOk };
    } catch (e) { return { ok: 0, error: String(e.message || e) }; } }, [readFileSync(f, 'utf8'), f.split('/').pop()]);
  const name = f.slice(SRC.length).replace(/^\//, '');
  if (!r.ok) { fail.push({ file: name, error: r.error }); continue; }
  rows.push({ file: name, version: r.report.version, sheets: r.report.sheets, elements: r.report.elements, comps: r.comps, conductors: r.report.conductors, wires: r.wires, dangling: r.report.danglingConductors, rerouted: r.report.rerouted, unsupported: r.report.unsupported, roundTrip: r.roundTrip, xmlOk: r.xmlOk });
}
await b.close();
const sum = k => rows.reduce((n, r) => n + r[k], 0);
const unsupported = {}; for (const r of rows) for (const [k, v] of Object.entries(r.unsupported)) unsupported[k] = (unsupported[k] || 0) + v;
const summary = { projects: files.length, imported: rows.length, failed: fail.length, sheets: sum('sheets'), elements: sum('elements'), conductors: sum('conductors'), wires: sum('wires'), dangling: sum('dangling'), rerouted: sum('rerouted'), roundTripEqual: rows.filter(r => r.roundTrip).length, xmlValid: rows.filter(r => r.xmlOk).length, unsupported, pageErrors };
for (const r of rows) console.log([r.file, r.version, r.sheets + ' folhas', r.elements + ' elem.', r.wires + '/' + r.conductors + ' cond.', r.roundTrip ? 'ida-volta OK' : 'ida-volta DIFERENTE'].join(' | '));
for (const f of fail) console.log('FALHA', f.file, f.error);
console.log(JSON.stringify(summary));
if (OUT) writeFileSync(OUT, JSON.stringify({ summary, rows, fail }, null, 1) + '\n');
process.exit(fail.length || pageErrors.length || summary.roundTripEqual !== rows.length ? 1 : 0);
