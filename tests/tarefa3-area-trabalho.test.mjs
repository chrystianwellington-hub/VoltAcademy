// Tarefa 3 · fase T3-1 — área de trabalho independente do papel (sheet.area = célula em mm).
//  A. equivalência: sem `area`, o desenho (frame + SVG da folha) é idêntico ao da versão anterior (dist do commit 268abf5, Tarefa 1, antes da T3);
//  B. modelo: área = margens + cols·célula; +Coluna/+Linha nunca encolhem a célula; limites;
//  C. migração: adotar a célula atual não move nada (geometria e referências iguais); campos de compatibilidade coerentes;
//  D. diálogo "Área de trabalho": prévia de referências, bloqueio de itens fora, aplicar, desfazer;
//  E. persistência e sanitização; exportação SVG/PDF/.qet com a área.
// Uso: node scripts/build-standalone.mjs && node tests/tarefa3-area-trabalho.test.mjs  (OLD_DIST = dist anterior, opcional)
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { existsSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..');
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
const errors = [];
p.on('pageerror', e => errors.push(e.message));
await p.goto(pathToFileURL(join(root, 'dist/VoltAcademy-Comandos-Eletricos.html')).href);
await p.waitForFunction(() => window.__va && window.__va.EXAMPLES && window.__va.sheetModel);
const results = [];
const ok = (name, pass, obs) => { results.push([name, !!pass]); console.log(`${pass ? 'OK   ' : 'FALHA'} ${name}${pass || obs === undefined ? '' : '  · ' + JSON.stringify(obs).slice(0, 900)}`); };

// Folhas de referência: A5–A0 × retrato/paisagem, com e sem ampliação, e personalizada.
const SHEETS = (() => { const L = []; let n = 0;
  for (const size of ['A5', 'A4', 'A3', 'A2', 'A1', 'A0']) for (const orient of ['paisagem', 'retrato']) for (const [xc, xr] of [[0, 0], [3, 2]]) L.push({ id: 'q' + (++n), name: `${size} ${orient}`, desc: '', size, orient, cols: 12 + xc, rows: 6 + xr, ...(xc ? { xc, xr } : {}) });
  L.push({ id: 'q' + (++n), name: 'pers', desc: '', size: 'custom', w: 777, h: 333, orient: 'paisagem', cols: 9, rows: 5 }); return L; })();
const snapshot = pg => pg.evaluate(SH => { const va = window.__va, out = {};
  va.EXAMPLES.forEach((e, i) => { va.load(e.build()); va.setView('diagram'); const d = va.doc(); out['ex' + i] = d.sheets.map(sh => { va.ui.sheet = sh.id; return va.frameSVG(d, sh) + va.exportSheetSVG(); }).join('\n'); });
  const b = va.blankProject(); b.sheets = SH; va.load(b); const d = va.doc(); out.formatos = d.sheets.map(sh => va.frameSVG(d, sh)).join('\n'); return out; }, SHEETS);

// ---------- A. equivalência com a versão anterior ----------
let old = process.env.OLD_DIST || '';
if (!old) { try { const dir = mkdtempSync(join(tmpdir(), 't3-')); old = join(dir, 'old.html'); writeFileSync(old, execFileSync('git', ['show', (process.env.T3_BASE || '268abf5') + ':dist/VoltAcademy-Comandos-Eletricos.html'], { cwd: root, maxBuffer: 64 << 20 })); } catch { old = ''; } }
if (old && existsSync(old)) {
  const q = await ctx.newPage(); await q.goto(pathToFileURL(old).href); await q.waitForFunction(() => window.__va && window.__va.EXAMPLES);
  // V5: o semáforo de cruzamento mudou de propósito (folha ampliada para caber o diagrama; H2/H5 desenhados uma vez só) — fica fora desta comparação.
  const v5 = await p.evaluate(() => window.__va.EXAMPLES.map((e, i) => /^Semáforo de cruzamento/.test(e.title) ? 'ex' + i : null).filter(Boolean));
  const A = await snapshot(q), B = await snapshot(p), diff = Object.keys(A).filter(k => A[k] !== B[k] && !v5.includes(k));
  ok(`A1 sem área: moldura, régua, carimbo e SVG idênticos à versão anterior (${Object.keys(A).length - 1 - v5.length} exemplos + ${SHEETS.length} formatos; V5: semáforo alterado de propósito)`, Object.keys(A).length > 2 && v5.length === 1 && !diff.length, diff);
  await q.close();
} else ok('A1 equivalência com a versão anterior (dist base indisponível)', false, 'sem OLD_DIST e sem git');

// ---------- C. migração não move nada ----------
const mig = await p.evaluate(SH => { const va = window.__va, bad = [];
  for (const s0 of SH) { const s = JSON.parse(JSON.stringify(s0)), a = va.sheetModel(s); va.sheetAreaMigrate(s); const b = va.sheetModel(s);
    const near = (x, y) => Math.abs(x - y) < 0.05, xs = [...Array(400)].map((_, i) => 40 + i * a.W / 400), ys = [...Array(200)].map((_, i) => 40 + i * a.H / 200);
    const refs = xs.every(x => a.colAt(x) === b.colAt(x) || Math.abs(((x - a.x0) / a.cw) % 1) < 1e-3) && ys.every(y => a.rowAt(y) === b.rowAt(y) || Math.abs(((y - a.y0) / a.rh) % 1) < 1e-3);
    const legacy = { size: 'custom', w: s.w, h: s.h, cols: s.cols, rows: s.rows }, L = va.sheetModel(legacy);   // como uma versão anterior lê o arquivo
    if (!(b.area && near(a.W, b.W) && near(a.H, b.H) && near(a.cw, b.cw) && near(a.rh, b.rh) && refs && s.size === 'custom' && !('xc' in s) && Math.abs(L.cw - b.cw) < 2 && Math.abs(L.rh - b.rh) < 2)) bad.push({ s0: s0.name, a: [a.W, a.H, a.cw, a.rh], b: [b.W, b.H, b.cw, b.rh], L: [L.cw, L.rh], refs }); }
  return bad; }, SHEETS);
ok(`C1 migração para área: ${SHEETS.length} formatos mantêm tamanho, célula e referências; arquivo lido pela fórmula antiga dá a mesma célula (< 0,5 mm)`, !mig.length, mig);

// ---------- B. modelo ----------
const mod = await p.evaluate(() => { const va = window.__va, b = va.blankProject(); b.sheets = [{ id: 's1', name: 'Área', desc: '', size: 'A3', orient: 'paisagem', cols: 4, rows: 2, area: { cw: 30, rh: 40 } }];
  va.load(b); va.setView('diagram'); va.ui.sheet = 's1'; va.render(); const sh = va.doc().sheets[0], m0 = va.sheetModel(sh), seq = [];
  for (let i = 0; i < 10; i++) { va.sheetZones(1, 0); va.sheetZones(0, 1); const m = va.sheetModel(sh); seq.push([m.W, m.H, m.cw, m.rh, sh.w, sh.h]); }
  const m1 = va.sheetModel(sh); return { m0: [m0.W, m0.H, m0.cw, m0.rh, m0.area], seq, cols: sh.cols, rows: sh.rows, m1: [m1.W, m1.H], fmt: va.sheetFmt(sh), info: va.sheetExtInfo(sh), stamp: va.frameSVG(va.doc(), sh).includes(va.sheetMMTxt(sh)), size: sh.size, xc: 'xc' in sh }; });
ok('B1 área 4×2 de 30×40 mm = 60+4·120 × 60+2·160 px (sem papel)', mod.m0[0] === 540 && mod.m0[1] === 380 && mod.m0[2] === 120 && mod.m0[3] === 160 && mod.m0[4], mod.m0);
ok('B2 10× (+Coluna, +Linha): célula nunca encolhe, área cresce 1 célula por vez; compatibilidade w/h acompanha', mod.seq.every((r, i) => r[2] === 120 && r[3] === 160 && r[0] === 540 + 120 * (i + 1) && r[1] === 380 + 160 * (i + 1) && r[4] === Math.round(r[0] / 4) && r[5] === Math.round(r[1] / 4)) && mod.cols === 14 && mod.rows === 12 && mod.size === 'custom' && !mod.xc, mod);
ok('B3 texto da folha e carimbo mostram a área real', /^Área /.test(mod.fmt) && /Área de trabalho livre: 14×12 células de 30×40 mm/.test(mod.info) && mod.stamp, mod);
const lim = await p.evaluate(() => { const va = window.__va, sh = va.doc().sheets[0];
  while (sh.cols > 2) if (!va.sheetZones(-1, 0)) break; while (sh.rows > 2) if (!va.sheetZones(0, -1)) break;
  const r1 = va.sheetResizeCheck(sh, -1, 0), big = va.areaCheck(sh, { cw: 90, rh: 40, cols: 60, rows: 2 }), okBig = va.areaCheck(sh, { cw: 80, rh: 90, cols: 60, rows: 52 });
  return { cols: sh.cols, rows: sh.rows, r1, big: [big.ok, big.big], okBig: [okBig.ok, okBig.mm] }; });
ok('B4 remoção até 2 células; abaixo disso bloqueada com motivo', lim.cols === 2 && lim.rows === 2 && !lim.r1.ok && /mínimo/.test(lim.r1.why), lim);
ok('B5 limites: 60 colunas de 90 mm (> 5000 mm) bloqueado; 60×52 de 80×90 mm aceito', !lim.big[0] && lim.big[1] && lim.okBig[0], lim);

// ---------- D. diálogo ----------
await p.evaluate(i => { const va = window.__va; va.load(va.EXAMPLES[i].build()); va.setView('diagram'); va.ui.sheet = va.doc().sheets[0].id; va.render(); }, await p.evaluate(() => window.__va.EXAMPLES.findIndex(e => e.build().comps.length >= 6)));
const before = await p.evaluate(() => { const va = window.__va, d = va.doc(); return JSON.stringify({ s: d.sheets[0], c: d.comps.map(c => [c.id, c.x, c.y]) }); });
await p.evaluate(() => window.__va.runAction('sheet.area'));
await p.waitForSelector('#aCw');
const d1 = await p.evaluate(() => ({ cw: +document.querySelector('#aCw').value, rh: +document.querySelector('#aRh').value, info: document.querySelector('#aInfo').textContent }));
ok('D1 diálogo abre com a célula atual (33,75×47 mm) e "nenhuma referência muda"', d1.cw === 33.75 && d1.rh === 47 && /Nenhuma referência muda/.test(d1.info), d1);
await p.fill('#aCw', '20'); await p.fill('#aRh', '20');
const d2 = await p.evaluate(() => ({ info: document.querySelector('#aInfo').textContent, dis: document.querySelector('#aSave').disabled }));
ok('D2 célula menor com a mesma grade: prévia bloqueia (itens fora da área) e não altera nada', d2.dis && /Bloqueado/.test(d2.info), d2);
await p.fill('#aCw', '40'); await p.fill('#aCols', '14');
const d3 = await p.evaluate(() => ({ info: document.querySelector('#aInfo').textContent, dis: document.querySelector('#aSave').disabled }));
await p.fill('#aRh', '47');
const d3b = await p.evaluate(() => ({ info: document.querySelector('#aInfo').textContent, dis: document.querySelector('#aSave').disabled }));
ok('D3 célula maior: prévia informa quantos componentes mudam de referência e permite aplicar', !d3b.dis && /\d+ componente\(s\) mudam de referência/.test(d3b.info), { d3, d3b });
await p.selectOption('#aPaper', 'A2|paisagem'); await p.click('#aPaperGo');
const d4 = await p.evaluate(() => ({ cw: +document.querySelector('#aCw').value, rh: +document.querySelector('#aRh').value }));
ok('D4 "Começar com o tamanho de um papel" (A2, 14×6) preenche a célula equivalente', d4.cw === Math.round((594 * 4 - 60) / 14 / 4 * 100) / 100 && d4.rh === Math.round((420 * 4 - 60) / 6 / 4 * 100) / 100, d4);
await p.fill('#aCw', '40'); await p.fill('#aRh', '47'); await p.click('#aSave');
const after = await p.evaluate(() => { const va = window.__va, sh = va.doc().sheets[0], m = va.sheetModel(sh); return { area: sh.area, cols: sh.cols, W: m.W, modal: document.querySelector('#modal').hidden, comps: va.doc().comps.map(c => [c.id, c.x, c.y]) }; });
ok('D5 aplicar: área 40×47 mm em 14 colunas; nenhum componente se move', after.area && after.area.cw === 40 && after.cols === 14 && after.W === 60 + 14 * 160 && after.modal && JSON.stringify(after.comps) === JSON.stringify(JSON.parse(before).c), after);
await p.evaluate(() => window.__va.undo());
const und = await p.evaluate(() => { const va = window.__va, d = va.doc(); return JSON.stringify({ s: d.sheets[0], c: d.comps.map(c => [c.id, c.x, c.y]) }); });
ok('D6 Ctrl+Z desfaz a mudança de área (folha volta exatamente ao formato anterior)', und === before, { und: und.slice(0, 300), before: before.slice(0, 300) });
await p.evaluate(() => window.__va.redo());
await p.evaluate(() => window.__va.runAction('sheet.area')); await p.waitForSelector('#aCw'); await p.click('#aSave');
const noop = await p.evaluate(() => { const va = window.__va; return { cw: va.doc().sheets[0].area.cw, modal: document.querySelector('#modal').hidden }; });
ok('D7 refazer reaplica a área; aplicar sem mudanças fecha sem alterar', noop.cw === 40 && noop.modal, noop);

// ---------- E. persistência, sanitização, exportação ----------
const per = await p.evaluate(() => { const va = window.__va, txt = va.serialize(), j = JSON.parse(txt); va.load(j); const sh = va.doc().sheets[0], m = va.sheetModel(sh);
  return { kind: j.kind, version: j.version, area: sh.area, W: m.W, saved: j.sheets[0].area, keys: Object.keys(j.sheets[0]) }; });
ok('E1 salvar/reabrir mantém a área; formato version 6 só com campos opcionais', per.kind === 'comandos-eletricos' && per.version === 6 && per.area.cw === 40 && per.W === 60 + 14 * 160 && per.saved.rh === 47, per);
const san = await p.evaluate(() => { const va = window.__va, b = va.blankProject();
  b.sheets = [{ id: 'a', name: 'x', cols: 12, rows: 6, area: { cw: 5, rh: 40 } }, { id: 'b', name: 'y', cols: 12, rows: 6, area: { cw: '<b>', rh: 40 } }, { id: 'c', name: 'z', cols: 12, rows: 6, xc: 3, area: { cw: 25.123, rh: 30 } }];
  va.load(b); return va.doc().sheets.map(s => ({ area: s.area, xc: s.xc })); });
ok('E2 sanitização: célula fora de 10–200 mm ou não numérica é descartada; válida guardada (0,0001 mm) e xc ignorado', !san[0].area && !san[1].area && san[2].area.cw === 25.123 && san[2].xc === undefined, san);
const ex = await p.evaluate(() => { const va = window.__va, b = va.blankProject(); b.sheets = [{ id: 's1', name: 'Área', desc: '', size: 'A4', orient: 'retrato', cols: 30, rows: 4, area: { cw: 25, rh: 50 } }]; va.load(b); va.ui.sheet = 's1';
  const m = va.sheetModel(va.doc().sheets[0]), svg = va.exportSheetSVG(), vb = (svg.match(/viewBox="([^"]+)"/) || [])[1];
  const x = va.qetExportDoc().xml, cs = +(x.match(/colsize="(\d+)"/) || [])[1], R = va.qetImportDoc(x, 'area.qet').d, s2 = R.sheets[0], m2 = va.sheetModel(s2);
  const pl = va.planDocument(), pg = va.sheetPagePlan(pl.G, va.doc().sheets[0], 'fit');
  return { W: m.W, H: m.H, vb, cs, cw: m.cw, cols2: s2.cols, cw2: m2.cw, pgScale: pg.scale, pgW: pg.W, Gw: pl.G.W }; });
ok('E3 SVG da folha tem o tamanho da área (790 mm de largura, não A4)', ex.vb && ex.vb.split(/\s+/).map(Number)[2] === ex.W && ex.W === 60 + 30 * 100, ex);
ok('E4 .qet: colsize = célula; reimportação mantém grade e célula', ex.cs > 0 && ex.cols2 === 30 && Math.abs(ex.cw2 - ex.cw) < 4, ex);
ok('E5 PDF "Ajustar" reduz a área inteira para a página, sem corte', ex.pgScale > 0 && ex.pgScale < 1, ex);

ok('Tarefa 3 (área de trabalho) sem erros de página', errors.length === 0, errors.slice(0, 5));
await browser.close();
const nOk = results.filter(r => r[1]).length;
console.log(`Área de trabalho (T3-1): ${nOk}/${results.length} testes passaram`);
process.exit(nOk === results.length ? 0 : 1);
