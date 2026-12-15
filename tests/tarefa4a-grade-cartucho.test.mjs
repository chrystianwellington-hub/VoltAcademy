// Tarefa 4 · fase T4-A — propriedades de folha e grade: réguas H/V independentes, moldura, margens da área,
// posição e dimensão do cartucho. (Equivalência byte a byte das folhas sem esses campos: tarefa3-area-trabalho A1.)
// Uso: node scripts/build-standalone.mjs && node tests/tarefa4a-grade-cartucho.test.mjs
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch();
const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const errors = [];
p.on('pageerror', e => errors.push(e.message));
await p.goto(pathToFileURL(join(here, '../dist/VoltAcademy-Comandos-Eletricos.html')).href);
await p.waitForFunction(() => window.__va && window.__va.EXAMPLES && window.__va.sheetTbOf);
const results = [];
const ok = (name, pass, obs) => { results.push([name, !!pass]); console.log(`${pass ? 'OK   ' : 'FALHA'} ${name}${pass || obs === undefined ? '' : '  · ' + JSON.stringify(obs).slice(0, 900)}`); };
const exIdx = await p.evaluate(() => window.__va.EXAMPLES.findIndex(e => e.build().comps.length >= 6));
const loadEx = () => p.evaluate(i => { const va = window.__va; va.load(va.EXAMPLES[i].build()); va.setView('diagram'); va.ui.sheet = va.doc().sheets[0].id; va.ui.sel = null; va.render(); }, exIdx);
const state = () => p.evaluate(() => { const va = window.__va, d = va.doc(); return JSON.stringify({ s: d.sheets[0], c: d.comps.map(c => [c.id, c.x, c.y]) }); });
const openProps = async () => { await p.evaluate(() => window.__va.runAction('sheet.props')); await p.waitForSelector('#dSRulH'); };
const rul = () => p.evaluate(() => { const va = window.__va, d = va.doc(), sh = d.sheets[0], f = va.frameSVG(d, sh), g = (f.match(/<g class="rul">[\s\S]*?<\/g>/) || [''])[0];
  const txt = [...g.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m => m[1]); return { cols: txt.filter(t => /^\d+$/.test(t)).length, rows: txt.filter(t => /^[A-Z]+$/.test(t)).length, frame: /<rect x="40" y="40"[^>]*stroke="none"/.test(f), sh }; });

// ---------- réguas e moldura (pelo diálogo) ----------
await loadEx();
await openProps(); await p.uncheck('#dSRulH'); await p.click('#dSave');
const r1 = await rul();
ok('R1 ocultar só a régua horizontal: sem números de coluna, letras de linha mantidas; grava noRulH', r1.cols === 0 && r1.rows === 6 && r1.sh.noRulH === true && !r1.sh.noRul, r1);
await openProps(); await p.check('#dSRulH'); await p.uncheck('#dSRulV'); await p.click('#dSave');
const r2 = await rul();
ok('R2 ocultar só a vertical: números de coluna mantidos, sem letras; grava noRulV', r2.cols === 12 && r2.rows === 0 && r2.sh.noRulV === true && !r2.sh.noRulH, r2);
await openProps(); await p.uncheck('#dSRulH'); await p.click('#dSave');
const r3 = await rul();
ok('R3 ocultar as duas grava noRul (entendido pelas versões anteriores) e nenhum campo H/V', r3.cols === 0 && r3.rows === 0 && r3.sh.noRul === true && !('noRulH' in r3.sh) && !('noRulV' in r3.sh), r3);
const refs = await p.evaluate(() => { const va = window.__va, d = va.doc(); return d.comps.map(c => va.gridLoc(c)).join('|'); });
await openProps(); await p.check('#dSRulH'); await p.check('#dSRulV'); await p.uncheck('#dSFrame'); await p.click('#dSave');
const r4 = await rul(), refs2 = await p.evaluate(() => { const va = window.__va, d = va.doc(); return d.comps.map(c => va.gridLoc(c)).join('|'); });
ok('R4 moldura oculta (contorno sem traço) e réguas de volta; referências iguais em todos os passos', r4.frame && r4.cols === 12 && r4.rows === 6 && !r4.sh.noRul && r4.sh.noFrame === true && refs === refs2, { r4, refs, refs2 });
const qx = await p.evaluate(() => { const va = window.__va; va.doc().sheets[0].noRulH = true; const x = va.qetExportDoc().xml; delete va.doc().sheets[0].noRulH; return (x.match(/<diagram[^>]*>/) || [''])[0]; });
ok('R5 .qet: régua horizontal oculta exporta displaycols="false" (vertical continua "true")', /displaycols="false"/.test(qx) && /displayrows="true"/.test(qx), qx.slice(0, 300));

// ---------- cartucho: posição e dimensão ----------
await loadEx();
const s0 = await state();
await openProps(); await p.selectOption('#dTbPos', 'right'); await p.fill('#dTbW', '400'); await p.click('#dSave');
const blk = await p.evaluate(() => ({ msg: document.querySelector('#dMsg').textContent, open: !document.querySelector('#modal').hidden }));
const s1 = await state();
ok('C1 cartucho lateral de 400 mm cobriria componentes: bloqueado com motivo, nada alterado', blk.open && /cobriria \d+ item/.test(blk.msg) && s1 === s0, blk);
await p.fill('#dTbW', '60'); await p.click('#dSave');
const c2 = await p.evaluate(() => { const va = window.__va, d = va.doc(), sh = d.sheets[0], M = va.sheetModel(sh), f = va.frameSVG(d, sh), side = (f.match(/<g class="stamp side">[\s\S]*<\/g>/) || [''])[0];
  return { tb: sh.tbBox, st: M.stamp, x1: M.x1, y0: M.y0, y1: M.y1, n: (side.match(/class="sk"/g) || []).length, title: side.includes(sh.name), issues: [...va.sheetIssues(d, sh)].length }; });
ok('C2 faixa lateral 60 mm: ocupa a altura toda da moldura, 6 campos empilhados com o título da folha, nada sob o cartucho', c2.tb && c2.tb.pos === 'right' && c2.st[0] === c2.x1 - 240 && c2.st[1] === c2.y0 && c2.st[3] === c2.y1 && c2.n === 6 && c2.title && c2.issues === 0, c2);
await openProps(); await p.selectOption('#dTbPos', 'bottom'); await p.fill('#dTbH', '25'); await p.click('#dSave');
const c3 = await p.evaluate(() => { const va = window.__va, d = va.doc(), sh = d.sheets[0], M = va.sheetModel(sh); return { tb: sh.tbBox, st: M.stamp, x0: M.x0, x1: M.x1, y1: M.y1, svg: va.frameSVG(d, sh).includes('TÍTULO DA FOLHA') }; });
ok('C3 faixa inferior 25 mm: largura toda da moldura, 100 px de altura, layout padrão', c3.tb.pos === 'bottom' && c3.st[0] === c3.x0 && c3.st[2] === c3.x1 && c3.st[1] === c3.y1 - 100 && c3.svg, c3);
await openProps(); await p.selectOption('#dTbPos', 'br'); await p.fill('#dTbW', '170'); await p.fill('#dTbH', '21'); await p.click('#dSave');
const c4 = await p.evaluate(() => { const sh = window.__va.doc().sheets[0]; return { tb: sh.tbBox, keys: Object.keys(sh) }; });
ok('C4 voltar ao canto inferior direito 170×21 mm (padrão) remove tbBox: arquivo igual ao clássico', c4.tb === undefined && !c4.keys.includes('tbBox'), c4);
await p.evaluate(() => { window.__va.undo(); window.__va.undo(); });
const c5 = await p.evaluate(() => window.__va.doc().sheets[0].tbBox);
ok('C5 Ctrl+Z desfaz as mudanças do cartucho passo a passo (volta à faixa lateral)', c5 && c5.pos === 'right', c5);

// ---------- margens (área de trabalho) ----------
await loadEx();
const m0 = await p.evaluate(() => { const va = window.__va, M = va.sheetModel(va.doc().sheets[0]); return { x0: M.x0, W: M.W }; });
await p.evaluate(() => window.__va.runAction('sheet.area')); await p.waitForSelector('#aMl');
await p.fill('#aMl', '20'); await p.fill('#aMr', '10');
const mi = await p.evaluate(() => ({ info: document.querySelector('#aInfo').textContent, dis: document.querySelector('#aSave').disabled }));
await p.click('#aSave');
const m1 = await p.evaluate(() => { const va = window.__va, d = va.doc(), sh = d.sheets[0], M = va.sheetModel(sh), f = va.frameSVG(d, sh); return { area: sh.area, x0: M.x0, W: M.W, x1: M.x1, cw: M.cw, rul: f.includes(`<rect x="${M.x0 - 20}" y="20"`), comps: d.comps.map(c => [c.id, c.x, c.y]) }; });
ok('M1 margens esq. 20 / dir. 10 mm: moldura começa em 80 px, folha 60 px mais larga, célula igual, régua acompanha', m1.area && m1.area.m && m1.area.m.l === 20 && m1.x0 === 80 && m1.W === m0.W + 60 && m1.cw === 135 && m1.rul, { m0, m1 });
ok('M2 prévia avisa as referências que mudam e nenhum componente se move', /mudam de referência|Nenhuma referência/.test(mi.info) && JSON.stringify(m1.comps) === JSON.stringify(JSON.parse(s0).c), mi);
const san = await p.evaluate(() => { const va = window.__va, b = va.blankProject();
  b.sheets = [{ id: 'a', name: 'a', cols: 4, rows: 2, tbBox: { pos: 'topo', w: 50, h: 20 }, area: { cw: 30, rh: 30, m: { l: 1, t: 10, r: 5, b: 5 } } },
    { id: 'b', name: 'b', cols: 12, rows: 6, tbBox: { pos: 'right', w: 9999, h: 20 }, noRulH: true, noFrame: 'sim' }];
  va.load(b); return va.doc().sheets.map(s => ({ tb: s.tbBox, m: s.area && s.area.m, rh: s.noRulH, fr: s.noFrame })); });
ok('S1 sanitização: posição inválida e margem fora da faixa descartadas; largura fora da faixa vira padrão (60 mm); flags só booleanas', !san[0].tb && !san[0].m && san[1].tb.pos === 'right' && san[1].tb.w === 60 && san[1].rh === true && san[1].fr === undefined, san);
const per = await p.evaluate(() => { const va = window.__va, sh = va.doc().sheets[1]; sh.noRulV = true; const j = JSON.parse(va.serialize()); va.load(j); const s2 = va.doc().sheets[1]; return { tb: s2.tbBox, v: s2.noRulV, ver: j.version }; });
ok('S2 salvar/reabrir mantém cartucho e réguas; version 6', per.tb.pos === 'right' && per.v === true && per.ver === 6, per);

// ---------- exportação em papéis diferentes: sem corte nem distorção ----------
const ex = await p.evaluate(() => { const va = window.__va, out = [];
  for (const [pos, w, h] of [['right', 60, 21], ['bottom', 170, 30], ['br', 200, 25]]) for (const fmt of [{ size: 'A4', orient: 'retrato' }, { size: 'A3', orient: 'paisagem' }, { size: 'A0', orient: 'paisagem' }]) {
    const b = va.blankProject(); b.pdfFmt = fmt; b.sheets = [{ id: 's1', name: 'Folha com título longo para testar', desc: '', size: 'A3', orient: 'paisagem', cols: 16, rows: 8, area: { cw: 30, rh: 35 }, tbBox: { pos, w, h } }];
    va.load(b); va.ui.sheet = 's1'; const sh = va.doc().sheets[0], M = va.sheetModel(sh), svg = va.exportSheetSVG(), vb = (svg.match(/viewBox="([^"]+)"/) || [])[1].split(/\s+/).map(Number);
    const pl = va.planDocument(), pg = va.sheetPagePlan(pl.G, sh, 'fit'), st = M.stamp;
    out.push({ pos, fmt: fmt.size, inside: st[0] >= M.x0 && st[1] >= M.y0 && st[2] <= M.x1 && st[3] <= M.y1, vb: vb[2] === M.W && vb[3] === M.H, scale: pg.scale, fitW: M.W * pg.scale <= pl.G.W + .5 && M.H * pg.scale <= pl.G.H + .5 }); }
  return out; });
ok('E1 3 posições de cartucho × A4/A3/A0: cartucho dentro da moldura, SVG do tamanho da área, PDF "Ajustar" com escala única que cabe na página', ex.length === 9 && ex.every(e => e.inside && e.vb && e.scale > 0 && e.fitW), ex.filter(e => !(e.inside && e.vb && e.fitW)));

ok('T4-A sem erros de página', errors.length === 0, errors.slice(0, 5));
await browser.close();
const nOk = results.filter(r => r[1]).length;
console.log(`Grade e cartucho (T4-A): ${nOk}/${results.length} testes passaram`);
process.exit(nOk === results.length ? 0 : 1);
