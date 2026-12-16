// Tarefa 6 · Lote 2 · L2-B — passo da grade (fina 5 / média 10 / grossa 20, Ctrl+Alt+1/2/3), encaixe na grade
// liga/desliga e "Alinhar seleção à grade". Bornes continuam na grade de 20: condutores não mudam.
// Uso: node scripts/build-standalone.mjs && node tests/tarefa6-l2b-grade.test.mjs
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..');
const results = [];
const ok = (name, pass, obs) => { results.push([name, !!pass]); console.log(`${pass ? 'OK   ' : 'FALHA'} ${name}${pass || obs === undefined ? '' : '  · ' + JSON.stringify(obs).slice(0, 900)}`); };
const errors = [];
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
const URL = pathToFileURL(join(root, 'dist/VoltAcademy-Comandos-Eletricos.html')).href;
const p = await ctx.newPage(); p.on('pageerror', e => errors.push(e.message));
await p.goto(URL); await p.waitForFunction(() => window.__va && window.__va.setGridStep);
await p.evaluate(() => { const o = JSON.parse(localStorage.getItem('va.ws.prefs') || '{}'); delete o.snapOff; localStorage.setItem('va.ws.prefs', JSON.stringify(o));
  const va = window.__va; va.load(va.EXAMPLES[1].build()); va.setView('diagram'); va.render(); });
await p.waitForTimeout(100); await p.click('#bFit'); await p.waitForTimeout(80);

const sheetOf = () => p.evaluate(() => { const va = window.__va, sh = va.doc().sheets.find(s => s.id === va.ui.sheet), r = document.querySelector('#world rect[fill^="url(#gridp"]');
  return { gstep: sh.gstep, step: va.sheetStep(sh), fill: r && r.getAttribute('fill'), pats: [...document.querySelectorAll('#cv > defs pattern[id^="gridp"]')].map(x => x.id + ':' + x.getAttribute('width')).join() }; });
const terminaisNa20 = () => p.evaluate(() => { const va = window.__va, bad = [];
  for (const c of va.doc().comps) { if (va.TYPES[c.type] && va.TYPES[c.type].ann) continue; for (const t of Object.keys(va.termsOf(c))) { const [x, y] = va.termPos(c.id, t); if (Math.abs(x / 20 - Math.round(x / 20)) > 1e-6 || Math.abs(y / 20 - Math.round(y / 20)) > 1e-6) bad.push([c.tag || c.type, t, x, y]); } }
  return bad; });

// G1 — projeto antigo: sem campo gstep, passo 20, padrão gridp, exportação e serialização idênticas após carregar/salvar
const base = await p.evaluate(() => { const va = window.__va; return { ser: va.serialize(), svg: va.exportSheetSVG(), hist: va.histIdx() }; });
{
  const s = await sheetOf(), ter = await terminaisNa20();
  const re = await p.evaluate(b => { const va = window.__va; va.load(JSON.parse(b)); va.render(); return va.serialize() === b && !/gstep/.test(b); }, base.ser);
  ok('G1 projeto antigo abre igual: sem campo gstep, passo 20 (padrão #gridp), bornes na grade de 20 e serialização idêntica',
    s.gstep === undefined && s.step === 20 && s.fill === 'url(#gridp)' && /gridp10:10/.test(s.pats) && /gridp5:5/.test(s.pats) && ter.length === 0 && re, { s, ter: ter.slice(0, 5), re });
}

// G2 — menu Exibir: grade fina/média/grossa (com Ctrl+Alt+1/2/3) e "Encaixe na grade"; grossa e encaixe marcados por padrão
{
  await p.click('#bMenu'); await p.waitForSelector('#gMenu:not([hidden])');
  const m = await p.evaluate(() => ['sheet.gfine', 'sheet.gmed', 'sheet.gcoarse', 'sheet.snap'].map(k => { const b = document.querySelector(`#gMenu [data-gm="${k}"]`); return b && [b.textContent.replace(/\s+/g, ' ').trim(), b.getAttribute('aria-checked'), b.closest('.mg').getAttribute('aria-label')]; }));
  await p.keyboard.press('Escape');
  ok('G2 menu Exibir tem Grade fina (5) Ctrl+Alt+1, média (10) Ctrl+Alt+2, grossa (20) Ctrl+Alt+3 e Encaixe na grade; grossa e encaixe marcados',
    m.every(x => x && x[2] === 'Exibir') && /Grade fina \(5\).*Ctrl\+Alt\+1/.test(m[0][0]) && /Grade média \(10\).*Ctrl\+Alt\+2/.test(m[1][0]) && /Grade grossa \(20\).*Ctrl\+Alt\+3/.test(m[2][0]) && /Encaixe na grade/.test(m[3][0])
    && m[0][1] === 'false' && m[1][1] === 'false' && m[2][1] === 'true' && m[3][1] === 'true', m);
}

// G3 — Ctrl+Alt+1/2/3 trocam o passo da folha e o padrão desenhado; desfazer volta; bornes e condutores não mudam
let G3;
{
  const refs0 = await p.evaluate(() => JSON.stringify(window.__va.doc().comps.map(c => [c.id, c.x, c.y])) + JSON.stringify(window.__va.doc().wires));
  await p.locator('#cv').hover();
  await p.keyboard.press('Control+Alt+1'); await p.waitForTimeout(60); const s1 = await sheetOf();
  await p.keyboard.press('Control+Alt+2'); await p.waitForTimeout(60); const s2 = await sheetOf();
  await p.keyboard.press('Control+Alt+3'); await p.waitForTimeout(60); const s3 = await sheetOf();
  await p.keyboard.press('Control+Alt+1'); await p.waitForTimeout(60);
  const u = await p.evaluate(() => { const va = window.__va; va.undo(); va.render(); const sh = va.doc().sheets.find(s => s.id === va.ui.sheet); return va.sheetStep(sh); });
  await p.keyboard.press('Control+Alt+1'); await p.waitForTimeout(60); const s5 = await sheetOf();
  const refs1 = await p.evaluate(() => JSON.stringify(window.__va.doc().comps.map(c => [c.id, c.x, c.y])) + JSON.stringify(window.__va.doc().wires));
  G3 = { s1, s2, s3, u, s5 };
  ok('G3 Ctrl+Alt+1/2/3 trocam o passo (5/10/20) e o padrão da grade na tela; grossa remove o campo; desfazer volta; componentes e condutores intactos',
    s1.gstep === 5 && s1.fill === 'url(#gridp5)' && s2.gstep === 10 && s2.fill === 'url(#gridp10)' && s3.gstep === undefined && s3.fill === 'url(#gridp)' && u === 20 && s5.step === 5 && refs0 === refs1, G3);
}

// G4 — exportação: a grade exibida não é exportada; com grade pedida, sai no passo da folha
{
  const e = await p.evaluate(() => { const va = window.__va, sh = va.doc().sheets.find(s => s.id === va.ui.sheet), a = va.sheetStandaloneSVG(sh), b = va.sheetStandaloneSVG(sh, { grid: true });
    return { semGrade: !/<circle cx="0" cy="0" r="[\d.]+" fill="#D9D4C6"/.test(a), refA: /url\(#gridp5\)/.test(a), pat5: /<pattern id="gridp5" width="5" height="5"[^>]*><circle/.test(b) && /url\(#gridp5\)/.test(b) }; });
  ok('G4 exportação não leva a grade exibida (padrão vazio); exportação com grade usa o passo da folha (gridp5)', e.semGrade && e.pat5, e);
}

// G5 — anotação (texto) arrastada com o mouse encaixa no passo da folha (5); componente elétrico continua na grade de 20
const scr = (x, y) => p.evaluate(([x, y]) => { const u = window.__va.ui, r = document.querySelector('#cv').getBoundingClientRect(); return [r.x + u.px + x * u.zoom, r.y + u.py + y * u.zoom]; }, [x, y]);
const arrasta = async (id, ddx, ddy) => {
  const c = await p.evaluate(i => { const el = document.querySelector(`#cv [data-comp="${i}"]`), b = el.getBoundingClientRect(), u = window.__va.ui; return { from: [b.x + b.width / 2, b.y + b.height / 2], z: u.zoom }; }, id);
  await p.mouse.move(c.from[0], c.from[1]); await p.mouse.down(); await p.mouse.move(c.from[0] + ddx * c.z / 2, c.from[1] + ddy * c.z / 2, { steps: 3 }); await p.mouse.move(c.from[0] + ddx * c.z, c.from[1] + ddy * c.z, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(80);
};
let annId, G5;
{
  annId = await p.evaluate(() => { const va = window.__va, sh = va.doc().sheets.find(s => s.id === va.ui.sheet), M = va.sheetModel(sh); const c = va.addComp('ann_texto', 400, 300, { text: 'Nota' }); va.commitNow(); va.render(); return c.id; });
  const a0 = await p.evaluate(i => { const c = window.__va.doc().comps.find(x => x.id === i); return [c.x, c.y]; }, annId);
  await arrasta(annId, 37, 23);
  const a1 = await p.evaluate(i => { const c = window.__va.doc().comps.find(x => x.id === i); return [c.x, c.y]; }, annId);
  const elId = await p.evaluate(() => { const va = window.__va; const c = va.doc().comps.find(x => x.sheet === va.ui.sheet && !va.TYPES[x.type].ann && x.type === 'lampada') || va.doc().comps.find(x => x.sheet === va.ui.sheet && !va.TYPES[x.type].ann && Object.keys(va.termsOf(x)).length); return c.id; });
  const e0 = await p.evaluate(i => { const c = window.__va.doc().comps.find(x => x.id === i); return [c.x, c.y]; }, elId);
  await arrasta(elId, 37, 23);
  const e1 = await p.evaluate(i => { const c = window.__va.doc().comps.find(x => x.id === i); return [c.x, c.y]; }, elId);
  const ter = await terminaisNa20();
  const dA = [a1[0] - a0[0], a1[1] - a0[1]], dE = [e1[0] - e0[0], e1[1] - e0[1]];
  G5 = { a0, a1, dA, e0, e1, dE, ter: ter.slice(0, 4) };
  ok('G5 com grade fina, texto arrastado move em múltiplos de 5 (não de 20); componente elétrico move em múltiplos de 20 e todos os bornes ficam na grade de 20',
    dA.some(v => v) && dA.every(v => v % 5 === 0) && dA.some(v => v % 20 !== 0) && dE.some(v => v) && dE.every(v => v % 20 === 0) && ter.length === 0, G5);
}

// G6 — encaixe desligado (menu Exibir): texto move livremente (passo 1); componente continua na grade de 20; religar volta
{
  await p.click('#bMenu'); await p.waitForSelector('#gMenu:not([hidden])'); await p.click('#gMenu [data-gm="sheet.snap"]'); await p.waitForTimeout(60);
  const pref = await p.evaluate(() => JSON.parse(localStorage.getItem('va.ws.prefs') || '{}').snapOff);
  const a0 = await p.evaluate(i => { const c = window.__va.doc().comps.find(x => x.id === i); return [c.x, c.y]; }, annId);
  await arrasta(annId, 13, 7);
  const a1 = await p.evaluate(i => { const c = window.__va.doc().comps.find(x => x.id === i); return [c.x, c.y]; }, annId);
  const dA = [a1[0] - a0[0], a1[1] - a0[1]];
  const ter = await terminaisNa20();
  const st = await p.evaluate(() => { const va = window.__va; return va.dragStep({ orig: va.doc().comps.filter(c => c.sheet === va.ui.sheet && !va.TYPES[c.type].ann).slice(0, 1).map(c => [c.id, c.x, c.y]) }); });
  await p.click('#bMenu'); await p.waitForSelector('#gMenu:not([hidden])'); await p.click('#gMenu [data-gm="sheet.snap"]'); await p.waitForTimeout(60);
  const pref2 = await p.evaluate(() => JSON.parse(localStorage.getItem('va.ws.prefs') || '{}').snapOff);
  ok('G6 "Encaixe na grade" desligado: texto move fora da grade (passo livre); componente elétrico segue na grade de 20; preferência local, religar volta',
    pref === true && dA.some(v => v % 5 !== 0) && st === 20 && ter.length === 0 && pref2 === false, { pref, dA, st, pref2 });
}

// G7 — Alinhar seleção à grade (menu de contexto do componente): texto fora da grade volta ao passo; um único desfazer
{
  const r = await p.evaluate(i => { const va = window.__va, c = va.doc().comps.find(x => x.id === i); c.x += 3; c.y += 2; va.commitNow(); va.render();
    va.ui.multi = new Set([i]); va.ui.sel = { kind: 'comp', id: i }; va.render(); return [c.x, c.y, va.histIdx()]; }, annId);
  const box = await p.evaluate(i => { const b = document.querySelector(`#cv [data-comp="${i}"]`).getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }, annId);
  await p.mouse.click(box[0], box[1], { button: 'right' }); await p.waitForTimeout(100);
  const item = await p.evaluate(() => { const b = document.querySelector('#ctxMenu:not([hidden]) [data-cm="comp.snapgrid"]'); return b ? b.textContent.trim() : null; });
  if (item) await p.click('#ctxMenu [data-cm="comp.snapgrid"]');
  await p.waitForTimeout(60);
  const a = await p.evaluate(i => { const va = window.__va, c = va.doc().comps.find(x => x.id === i); return [c.x, c.y, va.histIdx()]; }, annId);
  const und = await p.evaluate(i => { const va = window.__va; va.undo(); va.render(); const c = va.doc().comps.find(x => x.id === i); return [c.x, c.y]; }, annId);
  ok('G7 "Alinhar seleção à grade" no menu de contexto do componente leva o texto ao passo da folha (5) com um único desfazer',
    !!item && /Alinhar seleção à grade/.test(item) && a[0] % 5 === 0 && a[1] % 5 === 0 && (r[0] % 5 || r[1] % 5) && a[2] === r[2] + 1 && und[0] === r[0] && und[1] === r[1], { r, item, a, und });
}

// G8 — alinhar componente nativo e símbolo QET fora da grade: bornes voltam à grade de 20, condutores continuam ligados aos mesmos bornes
{
  const r = await p.evaluate(() => { const va = window.__va, D = va.doc(), cs = D.comps.filter(c => c.sheet === va.ui.sheet && !va.TYPES[c.type].ann && Object.keys(va.termsOf(c)).length).slice(0, 3);
    const w0 = JSON.stringify(D.wires.map(w => [w.id, w.a, w.b]));
    for (const c of cs) { c.x += 7; c.y -= 3; } va.ui.multi = new Set(cs.map(c => c.id)); va.ui.sel = { kind: 'comp', id: cs[0].id };
    const n = va.snapSelToGrid(); return { n, k: cs.length, w: JSON.stringify(D.wires.map(w => [w.id, w.a, w.b])) === w0 }; });
  const ter = await terminaisNa20();
  ok('G8 alinhar componentes fora da grade devolve todos os bornes à grade de 20; condutores continuam nos mesmos bornes', r.n === r.k && r.w && ter.length === 0, { r, ter: ter.slice(0, 4) });
}

// G9 — salvar/reabrir mantém o passo; campo inválido é descartado na sanitização
{
  const r = await p.evaluate(() => { const va = window.__va, ser = va.serialize(), o = JSON.parse(ser); const sid = va.ui.sheet;
    o.sheets[0].gstep = 7; if (o.sheets[1]) o.sheets[1].gstep = '10';
    va.load(o); const D = va.doc(); const g0 = D.sheets[0].gstep, g1 = D.sheets[1] && D.sheets[1].gstep;
    va.load(JSON.parse(ser)); const keep = va.doc().sheets.find(s => s.id === sid).gstep;
    return { g0, g1, keep }; });
  ok('G9 salvar/reabrir mantém o passo da folha (5); valor inválido (7) é descartado e "10" vira 10', r.keep === 5 && r.g0 === undefined && (r.g1 === undefined || r.g1 === 10), r);
}

// G10 — passo padrão: exportação SVG idêntica à de antes (nenhuma mudança na saída de projetos antigos)
{
  const r = await p.evaluate(b => { const va = window.__va; va.load(JSON.parse(b.ser)); va.render(); return va.exportSheetSVG() === b.svg; }, base);
  ok('G10 com o passo padrão, a exportação SVG do projeto é idêntica à de antes', r);
}

// G11 — sem erros de página
ok('G11 nenhum erro de página', errors.length === 0, errors);

await browser.close();
const falhas = results.filter(r => !r[1]).length;
console.log(`\nTarefa 6 · L2-B grade: ${results.length - falhas}/${results.length} aprovados${falhas ? ` · ${falhas} FALHA(S)` : ''}`);
process.exit(falhas ? 1 : 0);
