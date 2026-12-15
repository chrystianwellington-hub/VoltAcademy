// Validação do importador/exportador .qet do VoltAcademy (V9.4) com projetos reais do QElectroTech.
// Uso: node scripts/build-standalone.mjs && node scripts/qet-validate.mjs --src <pasta com .qet> [--json relatorio.json]
// Os arquivos .qet NÃO fazem parte do repositório: aponte --src para um clone local (ex.: qelectrotech-source-mirror).
// Para cada projeto: importa, abre no editor, exporta .qet, valida o XML e reimporta comparando folhas,
// elementos (tipo, posição, rotação, espelho, TAG) e condutores. Só lê XML; nada do projeto é executado.
// Etapa 7: passa por salvar → reabrir e confere que atributos/blocos QET sem edição voltam no .qet exportado.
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
      va.load(va.serialize(), { keepHistory: true });   // Etapa 7: salvar → reabrir antes de exportar
      const ex = va.qetExportDoc(); const again0 = va.qetImportDoc(ex.xml, 'rt.qet').d; va.qetImportApply(again0, 'open'); const again = va.doc();   // reabre como o usuário faria (números por potencial normalizados)
      const xmlOk = !new DOMParser().parseFromString(ex.xml, 'application/xml').getElementsByTagName('parsererror').length;
      const same = again.sheets.length === dd.sheets.length && again.comps.length === dd.comps.length && again.wires.length === dd.wires.length
        && again.comps.every((c, i) => c.type === dd.comps[i].type && c.x === dd.comps[i].x && c.y === dd.comps[i].y && (c.rot || 0) === (dd.comps[i].rot || 0) && !!c.mx === !!dd.comps[i].mx && (c.tag || '') === (dd.comps[i].tag || ''))
        && again.wires.every((w, i) => w.a.t === dd.wires[i].a.t && w.b.t === dd.wires[i].b.t && String(w.no ?? '') === String(dd.wires[i].no ?? ''));
      // Etapa 7: tudo o que o editor não calcula (atributos e blocos filhos) precisa voltar igual no .qet exportado
      const CALC = { element: /^(type|x|y|orientation|mirror|uuid)$/, conductor: /^(terminal[12]|element[12](_label|_name|_linked)?|terminalname[12]|x|y)$/, diagram: /^(version|order|title|author|date|plant|locmach|indexrev|cols|colsize|rows|rowsize|height|folio)$/ };
      const KIDS = { element: /^(terminals|elementInformations)$/, conductor: /^segment$/, diagram: /^(elements|conductors|inputs|shapes)$/ };
      const bag = (xml) => { const m = new Map(), add = k => m.set(k, (m.get(k) || 0) + 1), D = new DOMParser().parseFromString(xml, 'application/xml');
        for (const tag of ['element', 'conductor', 'diagram']) for (const e of D.getElementsByTagName(tag)) { if (tag === 'element' && e.parentElement && e.parentElement.tagName !== 'elements') continue;
          for (const a of e.attributes) if (!CALC[tag].test(a.name) && a.value !== '' && !(tag === 'element' && /^(z|freezeLabel|prefix)$/.test(a.name) && ['10', 'false', ''].includes(a.value))) add(tag + '@' + a.name + '=' + a.value);
          for (const k of e.children) if (!KIDS[tag].test(k.tagName) && !(['inputs', 'dynamic_texts'].includes(k.tagName) && !k.children.length)) add(tag + '<' + k.tagName + '>' + k.children.length); }
        for (const sh of D.getElementsByTagName('shape')) add('shape:' + sh.getAttribute('type'));
        return m; };
      const A = bag(text), Bx = bag(ex.xml), lost = [];
      const dang = report.danglingConductors;   // condutor sem borne já é declarado no relatório de importação (não é perda silenciosa)
      for (const [k, n] of A) { const miss = n - (Bx.get(k) || 0); if (miss > 0 && !(k.startsWith('conductor') && miss <= dang)) lost.push(k + ' ×' + miss); }
      return { ok: 1, report, comps: dd.comps.length, wires: dd.wires.length, roundTrip: same, xmlOk, lost, qx: ex.stats.qxDropped };
    } catch (e) { return { ok: 0, error: String(e.message || e) }; } }, [readFileSync(f, 'utf8'), f.split('/').pop()]);
  const name = f.slice(SRC.length).replace(/^\//, '');
  if (!r.ok) { fail.push({ file: name, error: r.error }); continue; }
  rows.push({ file: name, version: r.report.version, sheets: r.report.sheets, elements: r.report.elements, comps: r.comps, conductors: r.report.conductors, wires: r.wires, dangling: r.report.danglingConductors, rerouted: r.report.rerouted, unsupported: r.report.unsupported, kept: r.report.kept || {}, preserved: r.report.preserved, lost: r.lost, qxDropped: r.qx, roundTrip: r.roundTrip, xmlOk: r.xmlOk });
}
await b.close();
const sum = k => rows.reduce((n, r) => n + r[k], 0);
const unsupported = {}; for (const r of rows) for (const [k, v] of Object.entries(r.unsupported)) unsupported[k] = (unsupported[k] || 0) + v;
const summary = { projects: files.length, imported: rows.length, failed: fail.length, sheets: sum('sheets'), elements: sum('elements'), conductors: sum('conductors'), wires: sum('wires'), dangling: sum('dangling'), rerouted: sum('rerouted'), roundTripEqual: rows.filter(r => r.roundTrip).length, xmlValid: rows.filter(r => r.xmlOk).length, unsupported, kept: rows.reduce((o, r) => { for (const [k, v] of Object.entries(r.kept)) o[k] = (o[k] || 0) + v; return o; }, {}), preservedFragments: rows.reduce((n, r) => n + (r.preserved ? r.preserved.frag : 0), 0), preservedEqual: rows.filter(r => !r.lost.length && !r.qxDropped).length, pageErrors };
for (const r of rows) console.log([r.file, r.version, r.sheets + ' folhas', r.elements + ' elem.', r.wires + '/' + r.conductors + ' cond.', r.roundTrip ? 'ida-volta OK' : 'ida-volta DIFERENTE', r.lost.length ? 'PERDIDO: ' + r.lost.slice(0, 6).join(', ') : 'preservação OK'].join(' | '));
for (const f of fail) console.log('FALHA', f.file, f.error);
console.log(JSON.stringify(summary));
if (OUT) writeFileSync(OUT, JSON.stringify({ summary, rows, fail }, null, 1) + '\n');
process.exit(fail.length || pageErrors.length || summary.roundTripEqual !== rows.length || summary.preservedEqual !== rows.length ? 1 : 0);
