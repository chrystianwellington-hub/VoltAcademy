// Etapa 1 (ciclo de critérios de aceite) — ampliação física da folha por colunas/linhas.
//  A. geometria: adicionar coluna/linha aumenta largura/altura física; células mantêm o tamanho; adições
//     sucessivas não comprimem; margens/moldura/carimbo coerentes; limites unificados;
//  B. preservação: coordenadas, dimensões dos símbolos, TAGs, bornes, condutores, referências (folha.coluna+linha
//     e referências cruzadas) e nenhuma colisão nova;
//  C. persistência: projeto antigo abre igual, salvar/reabrir (inclusive recarregando a página), desfazer/refazer,
//     duplicar folha, formato version 6 só com campos opcionais;
//  D. remoção segura: faixa vazia reduz; ocupada é bloqueada com motivo; mínimo do formato respeitado;
//  E. exportação: SVG com as dimensões resultantes; PDF Ajustar / 1:1 / Formato maior; sem esticar símbolos.
// Evidências (PNG antes/depois, PDFs, valores) são gravadas em EVID_DIR quando definido.
// Uso: node scripts/build-standalone.mjs && node tests/etapa1-ampliacao-folha.test.mjs
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const EVID = process.env.EVID_DIR || '';
if (EVID) mkdirSync(EVID, { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
const errors = [];
p.on('pageerror', e => errors.push(e.message));
const URL = pathToFileURL(join(here, '../dist/VoltAcademy-Comandos-Eletricos.html')).href;
await p.goto(URL);
await p.waitForFunction(() => window.__va && window.__va.EXAMPLES && window.__va.sheetZones);
const results = [];
const ok = (name, pass, obs) => { results.push([name, !!pass]); console.log(`${pass ? 'OK   ' : 'FALHA'} ${name}${pass || obs === undefined ? '' : '  · ' + JSON.stringify(obs).slice(0, 900)}`); };
const evid = {};

// Exemplo com bobina + contatos (referências cruzadas) e vários condutores.
const exIdx = await p.evaluate(() => { const va = window.__va; return va.EXAMPLES.findIndex(e => { const d = e.build(); return d.comps.some(c => c.type === 'bobina') && d.comps.some(c => va.TYPES[c.type].ref === 'coil') && d.wires.length >= 6; }); });
const loadEx = () => p.evaluate(i => { const va = window.__va; va.load(va.EXAMPLES[i].build()); va.setView('diagram'); va.ui.sheet = va.doc().sheets[0].id; va.ui.sel = null; va.ui.multi.clear(); va.render(); }, exIdx);
// Estado geométrico completo da folha atual (valores em px do desenho; MM = 4 px/mm).
const geo = () => p.evaluate(() => { const va = window.__va, d = va.doc(), sh = d.sheets.find(s => s.id === va.ui.sheet), [W, H] = va.sheetDims(sh), [cw, rh] = va.sheetCell(sh), G = va.sheetGeom(sh);
  const rul = [...document.querySelectorAll('#cv .rul line')].map(l => [+l.getAttribute('x1'), +l.getAttribute('y1'), +l.getAttribute('x2'), +l.getAttribute('y2')]);
  const vx = rul.filter(l => l[0] === l[2] && l[1] === 20).map(l => l[0]), hy = rul.filter(l => l[1] === l[3] && l[0] === 20).map(l => l[1]);
  return { W, H, cw, rh, cols: sh.cols, rows: sh.rows, xc: sh.xc || 0, xr: sh.xr || 0, mmW: W / 4, mmH: H / 4, G: { x0: G.x0, y0: G.y0, x1: G.x1, y1: G.y1, stamp: G.stamp }, vx, hy, fmt: va.sheetFmt(sh), info: va.sheetExtInfo(sh) }; });
const drawing = () => p.evaluate(() => { const va = window.__va, d = va.doc(), sid = va.ui.sheet, T = va.TYPES;
  const comps = d.comps.filter(c => c.sheet === sid).map(c => { const r = va.compRect(c); return { id: c.id, x: c.x, y: c.y, rot: c.rot || 0, tag: c.tag || '', w: +(r[2] - r[0]).toFixed(3), h: +(r[3] - r[1]).toFixed(3), loc: va.gridLoc(c), xr: va.crossRefs(d, c), terms: Object.keys(T[c.type].terms || {}).map(t => (va.termPos(c.id, t) || []).map(v => +v.toFixed(3))) }; });
  const wires = d.wires.filter(w => { const a = d.comps.find(c => c.id === w.a.c); return a && a.sheet === sid; }).map(w => ({ id: w.id, a: w.a, b: w.b, pts: w.pts || [], no: w.no, path: (va.points(w.id) || []).map(q => q.map(v => +(+v).toFixed(3))) }));
  const sh = d.sheets.find(s => s.id === sid);
  return JSON.stringify({ comps, wires, issues: [...va.sheetIssues(d, sh)].sort() }); });
const shot = async name => { if (!EVID) return; await p.evaluate(() => { window.__va.setView('diagram'); window.__va.runAction('sheet.fit'); }); await p.waitForTimeout(150); await p.locator('#cv').screenshot({ path: join(EVID, name) }); };

// ---------- A. geometria física ----------
await loadEx();
const g0 = await geo(), d0 = await drawing(); evid.antes = g0; await shot('folha-antes.png');
await p.evaluate(() => window.__va.runAction('sheet.addcol'));
const g1 = await geo();
await p.evaluate(() => window.__va.runAction('sheet.addrow'));
const g2 = await geo();
const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t;
ok('A1 adicionar coluna aumenta a largura física em exatamente uma célula (altura inalterada)', near(g1.W, g0.W + g0.cw) && near(g1.H, g0.H) && g1.cols === g0.cols + 1, { g0: [g0.W, g0.H, g0.cw], g1: [g1.W, g1.H] });
ok('A2 adicionar linha aumenta a altura física em exatamente uma célula (largura mantida)', near(g2.H, g1.H + g0.rh) && near(g2.W, g1.W) && g2.rows === g0.rows + 1, { g1: [g1.W, g1.H], g2: [g2.W, g2.H], rh: g0.rh });
ok('A3/A4 largura e altura das células existentes permanecem constantes', near(g1.cw, g0.cw) && near(g2.cw, g0.cw) && near(g1.rh, g0.rh) && near(g2.rh, g0.rh));
// adições sucessivas: +6 colunas, +4 linhas (total)
await p.evaluate(() => { for (let i = 0; i < 5; i++) window.__va.runAction('sheet.addcol'); for (let i = 0; i < 3; i++) window.__va.runAction('sheet.addrow'); });
const g3 = await geo(); evid.depois = g3; await shot('folha-depois.png');
const spacing = a => { const s = [...a].sort((x, y) => x - y), d = []; for (let i = 1; i < s.length; i++) d.push(s[i] - s[i - 1]); return d; };
const dx = spacing(g3.vx), dy = spacing(g3.hy);
ok('A5 adições sucessivas não comprimem nem distorcem a grade (régua: todas as colunas/linhas com o mesmo passo da célula original)',
  g3.cols === g0.cols + 6 && g3.rows === g0.rows + 4 && near(g3.W, g0.W + 6 * g0.cw, 1e-6) && near(g3.H, g0.H + 4 * g0.rh, 1e-6) && dx.length === g3.cols - 1 && dx.every(v => near(v, g0.cw, 1e-6)) && dy.length === g3.rows - 1 && dy.every(v => near(v, g0.rh, 1e-6)), { dx: dx.slice(0, 3), dy: dy.slice(0, 3), cw: g0.cw, rh: g0.rh });
ok('A6 margens, moldura e carimbo coerentes (margens 40/20 px, carimbo no canto inferior direito, mesmo tamanho; formato indicado como ampliado)',
  g3.G.x0 === 40 && g3.G.y0 === 40 && near(g3.G.x1, g3.W - 20) && near(g3.G.y1, g3.H - 20) && near(g3.G.stamp[2], g3.G.x1) && near(g3.G.stamp[3], g3.G.y1) && near(g3.G.stamp[2] - g3.G.stamp[0], g0.G.stamp[2] - g0.G.stamp[0]) && near(g3.G.stamp[3] - g3.G.stamp[1], g0.G.stamp[3] - g0.G.stamp[1]) && /ampliada/.test(g3.fmt)
  && await p.evaluate(() => /FORMATO AMPLIADO/.test(document.querySelector('#cv .stamp').textContent) && document.querySelector('#cv .stamp').textContent.includes(window.__va.sheetMMTxt(window.__va.doc().sheets.find(s => s.id === window.__va.ui.sheet)))), g3.fmt);
const lim = await p.evaluate(() => { const va = window.__va, sh = va.doc().sheets.find(s => s.id === va.ui.sheet);
  const mx = va.sheetResizeCheck({ ...sh, cols: va.SHEET_MAXC }, 1, 0), mr = va.sheetResizeCheck({ ...sh, rows: va.SHEET_MAXR }, 0, 1);
  const big = va.sheetResizeCheck({ ...sh, size: 'A0', orient: 'paisagem', cols: 50, xc: 38 }, 1, 0), mn = va.sheetResizeCheck({ ...sh, xc: 0 }, -1, 0);
  return { mx: mx.ok === false && /60 colunas/.test(mx.why), mr: mr.ok === false && /52 linhas/.test(mr.why), big: big.ok === false && /5000 mm/.test(big.why), mn: mn.ok === false && /mínimo/.test(mn.why),
    acts: ['sheet.addcol', 'sheet.addrow'].every(k => /SHEET_MAX/.test(String(va.ACTIONS ? va.ACTIONS.find(a => a.id === k).en : 'SHEET_MAX'))) }; });
ok('A7 limites unificados (60 colunas, 52 linhas, 5000 mm por lado, mínimo = formato-base), sempre com motivo', lim.mx && lim.mr && lim.big && lim.mn, lim);

// ---------- B. preservação do desenho ----------
const d3 = await drawing();
const A0 = JSON.parse(d0), A3 = JSON.parse(d3);
ok('B1 coordenadas dos componentes não mudam', A0.comps.every((c, i) => c.x === A3.comps[i].x && c.y === A3.comps[i].y && c.rot === A3.comps[i].rot));
ok('B2 dimensões dos símbolos não mudam', A0.comps.every((c, i) => c.w === A3.comps[i].w && c.h === A3.comps[i].h));
ok('B3 TAGs permanecem corretas', A0.comps.every((c, i) => c.tag === A3.comps[i].tag));
ok('B4 bornes permanecem nas posições originais', JSON.stringify(A0.comps.map(c => c.terms)) === JSON.stringify(A3.comps.map(c => c.terms)));
ok('B5 condutores permanecem conectados (mesmas extremidades, pontos e traçado)', JSON.stringify(A0.wires) === JSON.stringify(A3.wires) && A0.wires.length >= 6);
ok('B6 referências (folha.coluna+linha) e referências cruzadas permanecem corretas', A0.comps.every((c, i) => c.loc === A3.comps[i].loc && c.xr === A3.comps[i].xr) && A0.comps.some(c => /xref/.test(c.xr)));
ok('B7 a expansão não cria novas colisões (itens fora da moldura ou sob o carimbo)', A3.issues.every(k => A0.issues.includes(k)), { antes: A0.issues, depois: A3.issues });

// ---------- C. persistência e histórico ----------
const legacy = await p.evaluate(() => { const va = window.__va, out = [];
  // V5: um exemplo cujo diagrama já saía da folha (semáforo) é ampliado pelo ajuste automático — só ele pode ganhar xc/xr,
  // e nunca com deslocamento dos componentes; os demais continuam idênticos.
  const fitted = [];
  for (const e of va.EXAMPLES) { const raw = e.build(), need = raw.sheets.some(sh => va.sheetFitPlan(raw, sh).changed), c0 = JSON.stringify(raw.comps.map(c => [c.x, c.y]));
    va.load(raw); const s = va.serialize(), J = JSON.parse(s);
    if (need) { fitted.push(e.title); out.push(J.version === 6 && JSON.stringify(va.doc().comps.map(c => [c.x, c.y])) === c0); continue; }
    out.push(J.version === 6 && J.sheets.every(sh => !('xc' in sh) && !('xr' in sh)) && va.doc().sheets.every(sh => { const [W, H] = va.sheetDims(sh), [w0, h0] = va.sheetBaseDims(sh); return W === w0 && H === h0; })); }
  return { n: out.length, ok: out.every(Boolean) && fitted.length <= 1, fitted }; });
ok('C1 projetos antigos (todos os exemplos) abrem sem intervenção e com a geometria original; nenhum campo novo é gravado (exceto a ampliação V5 de quem transbordava, sem mover componentes)', legacy.ok && legacy.n > 10, legacy);
await loadEx(); await p.evaluate(() => { for (let i = 0; i < 3; i++) window.__va.runAction('sheet.addcol'); for (let i = 0; i < 2; i++) window.__va.runAction('sheet.addrow'); });
const gS = await geo(), dS = await drawing();
const reopen = await p.evaluate(() => { const va = window.__va, s = va.serialize(); va.load(JSON.parse(s)); va.setView('diagram'); va.render(); return s; });
const gR = await geo(), dR = await drawing();
// recarregar a página de verdade (autossalvamento local) e reabrir
await p.evaluate(() => window.__va.commitNow());
await p.reload(); await p.waitForFunction(() => window.__va && window.__va.sheetZones);
const gP = await p.evaluate(s => { const va = window.__va; va.load(JSON.parse(s)); va.setView('diagram'); va.ui.sheet = va.doc().sheets[0].id; va.render(); const sh = va.doc().sheets[0]; return [...va.sheetDims(sh), ...va.sheetCell(sh), sh.xc, sh.xr]; }, reopen);
ok('C2 projeto expandido salva e reabre com a mesma geometria e o mesmo desenho (inclusive após recarregar a página)',
  gR.W === gS.W && gR.H === gS.H && gR.cw === gS.cw && gR.xc === 3 && gR.xr === 2 && dR === dS && gP[0] === gS.W && gP[1] === gS.H && gP[2] === gS.cw && gP[4] === 3 && gP[5] === 2 && /"xc":3/.test(reopen), { gS: [gS.W, gS.H], gR: [gR.W, gR.H], gP });
await loadEx();
const h = await p.evaluate(() => { const va = window.__va, sh = () => va.doc().sheets.find(s => s.id === va.ui.sheet), dims = () => va.sheetDims(sh()).map(v => +v.toFixed(6));
  const a = dims(); va.runAction('sheet.addcol'); va.runAction('sheet.addrow'); const b = dims(); va.undo(); const c = dims(); va.undo(); const d0 = dims(); va.redo(); const e = dims(); va.redo(); const f = dims();
  return { a, b, c, d0, e, f }; });
ok('C3/C4 desfazer restaura o estado anterior; refazer restaura a expansão', JSON.stringify(h.d0) === JSON.stringify(h.a) && h.c[0] === h.b[0] && h.c[1] === h.a[1] && JSON.stringify(h.f) === JSON.stringify(h.b), h);
const dup = await p.evaluate(() => { const va = window.__va, cur = va.doc().sheets.find(s => s.id === va.ui.sheet), n = va.doc().sheets.length; document.querySelector('#sDup').click();
  const ns = va.doc().sheets.find(s => s.id === va.ui.sheet); return { more: va.doc().sheets.length === n + 1, diff: ns.id !== cur.id, same: JSON.stringify([va.sheetDims(ns), va.sheetCell(ns), ns.cols, ns.rows, ns.xc, ns.xr]) === JSON.stringify([va.sheetDims(cur), va.sheetCell(cur), cur.cols, cur.rows, cur.xc, cur.xr]), xc: ns.xc }; });
ok('C5 duplicar folha preserva a geometria ampliada', dup.more && dup.diff && dup.same && dup.xc === 1, dup);
const fmt = await p.evaluate(() => { const va = window.__va, J = JSON.parse(va.serialize()), extra = new Set();
  const base = new Set(['id', 'name', 'desc', 'size', 'w', 'h', 'folio', 'orient', 'cols', 'rows', 'rev', 'author', 'date', 'noGrid', 'noRul', 'noStamp', 'vars', 'qx']);
  for (const s of J.sheets) for (const k of Object.keys(s)) if (!base.has(k)) extra.add(k);
  // campos inválidos ou incoerentes são saneados ao abrir (nunca ultrapassam colunas/linhas − mínimo)
  va.load({ ...J, sheets: [{ id: 'z1', name: 'Z', size: 'A3', cols: 4, rows: 3, xc: 99, xr: -5 }] }); const z = va.doc().sheets[0];
  return { version: J.version, extra: [...extra].sort(), san: z.xc === 2 && !('xr' in z) }; });
ok('C6 sem alteração incompatível do formato: version 6, só campos opcionais xc/xr, saneados ao abrir', fmt.version === 6 && JSON.stringify(fmt.extra) === '["xc","xr"]' && fmt.san, fmt);

// ---------- D. remoção segura ----------
await loadEx();
const rm = await p.evaluate(() => { const va = window.__va, d = va.doc(), sh = d.sheets.find(s => s.id === va.ui.sheet), dims = () => va.sheetDims(sh);
  const nC = d.comps.length, nW = d.wires.length, r = {};
  va.runAction('sheet.addcol'); va.runAction('sheet.addcol'); va.runAction('sheet.addrow'); const big = dims(), [cw, rh] = va.sheetCell(sh);
  r.emptyCol = va.sheetZones(-1, 0) && Math.abs(dims()[0] - (big[0] - cw)) < 1e-6 && sh.xc === 1;
  // componente dentro da última coluna acrescentada → remover coluna bloqueado
  const c = d.comps.find(x => x.sheet === sh.id && x.type === 'lampada') || d.comps.find(x => x.sheet === sh.id && !va.TYPES[x.type].ann), x0 = c.x, y0 = c.y;
  const G = va.sheetGeom(sh); c.x = G.x1 - cw / 2 - 20; c.y = 120; va.commitNow(); const before = va.serialize(), hi = va.hist().idx;
  const blk = va.sheetResizeCheck(sh, -1, 0); r.busyCol = va.sheetZones(-1, 0) === false && blk.ok === false && /não está vazia/.test(blk.why) && blk.why.includes(c.tag) && sh.xc === 1;
  r.msgShown = !!document.querySelector('#e7sZoneMsg') && /não está vazia/.test(document.querySelector('#e7sZoneMsg').textContent) || /não está vazia/.test(va.ui.zoneMsg || '');
  r.untouched = va.serialize() === before && va.hist().idx === hi && d.comps.length === nC && d.wires.length === nW;
  c.x = x0; c.y = y0; va.commitNow();
  // linha acrescentada vazia → remove; depois mínimo do formato → bloqueado
  r.emptyRow = va.sheetZones(0, -1) && Math.abs(dims()[1] - (big[1] - rh)) < 1e-6 && !('xr' in sh);
  r.removeCol = va.sheetZones(-1, 0) && !('xc' in sh);
  const mn = va.sheetResizeCheck(sh, 0, -1); r.min = va.sheetZones(0, -1) === false && /mínimo do formato/.test(mn.why) && sh.rows === 6 && va.sheetDims(sh)[1] === va.sheetBaseDims(sh)[1];
  r.noLoss = d.comps.length === nC && d.wires.length === nW;
  // condutor passando pela faixa → também bloqueia
  va.runAction('sheet.addcol'); const w = d.wires.find(x => d.comps.find(y => y.id === x.a.c).sheet === sh.id); const G2 = va.sheetGeom(sh), pts0 = w.pts; w.pts = [[G2.x1 - 10, 100]]; va.commitNow();
  const bw = va.sheetResizeCheck(sh, -1, 0); r.wireBlock = bw.ok === false && bw.blockers.some(k => k === 'w:' + w.id); w.pts = pts0; va.commitNow(); va.sheetZones(-1, 0);
  return r; });
ok('D1 remover coluna/linha vazia reduz a folha exatamente uma célula', rm.emptyCol && rm.emptyRow && rm.removeCol, rm);
ok('D2 remover coluna ocupada (componente ou condutor na faixa) é bloqueado', rm.busyCol && rm.wireBlock, rm);
ok('D3 nenhum componente ou fio é apagado ou movido silenciosamente (projeto e histórico intactos no bloqueio)', rm.untouched && rm.noLoss, rm);
ok('D4 dimensão mínima (formato-base) respeitada', rm.min, rm);
ok('D5 o motivo do bloqueio é informado (mensagem com o item que impede)', rm.msgShown, rm);

// ---------- E. exportação ----------
await loadEx(); await p.evaluate(() => { for (let i = 0; i < 6; i++) window.__va.runAction('sheet.addcol'); for (let i = 0; i < 3; i++) window.__va.runAction('sheet.addrow'); });
const ex = await p.evaluate(async () => { const va = window.__va, sh = va.doc().sheets.find(s => s.id === va.ui.sheet), [W, H] = va.sheetDims(sh), r = { W, H };
  const svg = va.exportSheetSVG(), m = svg.match(/^<svg[^>]*\swidth="([\d.]+)"[^>]*\sheight="([\d.]+)"[^>]*viewBox="([^"]+)"/); r.svg = m ? [+m[1], +m[2], m[3]] : null;
  r.svgStamp = /FORMATO AMPLIADO/.test(svg) && svg.includes(va.sheetMMTxt(sh));
  const G = va.docFormat(), plans = {}; for (const f of ['fit', 'keep', 'large']) { const P = va.sheetPage(G, sh, { fit: f }); plans[f] = { W: P.W, H: P.H, scale: P.scale, cut: P.cut, vb: P.vb, mm: P.mm, page: P.page, note: (P.svg.match(/<text[^>]*>([^<]*)<\/text><\/svg>$/) || [])[1] || '', ar: /preserveAspectRatio="xMidYMid meet"/.test(P.svg) || P.svg === svg }; }
  r.plans = plans; r.G = { W: G.W, H: G.H, mm: G.mm, size: G.size };
  const pdfs = {}; for (const f of ['fit', 'keep', 'large']) { const b = await va.exportPDF({ which: 'sheet', dpi: 40, fit: f }), u = new Uint8Array(await b.arrayBuffer()), t = new TextDecoder('latin1').decode(u);
    pdfs[f] = { box: [...t.matchAll(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/g)].map(x => [+x[1], +x[2]]), b64: btoa(Array.from(u, c => String.fromCharCode(c)).join('')) }; }
  r.pdfs = pdfs; return r; });
const pt = mm => mm * 72 / 25.4;
ok('E1 SVG exportado representa as dimensões resultantes (largura/altura/viewBox = folha ampliada) e o carimbo indica a ampliação',
  ex.svg && near(ex.svg[0], ex.W, .51) && near(ex.svg[1], ex.H, .51) && ex.svg[2].split(/\s+/).map(Number).slice(2).every((v, i) => near(v, [ex.W, ex.H][i], .51)) && ex.svgStamp, { svg: ex.svg, W: ex.W, H: ex.H });
const F = ex.plans.fit, K = ex.plans.keep, L = ex.plans.large;
ok('E2/E3 PDF considera a folha expandida; Ajustar preserva proporção (escala uniforme) e não corta (folha inteira no viewBox, escala < 100%)',
  F.scale < 1 && F.cut === 0 && F.vb[0] <= 0 && F.vb[1] <= 0 && F.vb[2] >= ex.W - .5 && F.vb[3] >= ex.H - .5 && F.ar && /escala \d+%/.test(F.note), F);
ok('E4 Modo 1:1 preserva a escala e informa o risco de corte', K.scale === 1 && K.cut > 0 && /ATENÇÃO/.test(K.note) && /cortad/.test(K.note), K);
ok('E5 Modo Formato maior preserva a escala 1:1 e inclui todo o conteúdo (página ≥ folha ampliada)', L.scale === 1 && L.mm[0] * 4 >= ex.W - 4 && L.mm[1] * 4 >= ex.H - 4 && ex.pdfs.large.box.some(b => b[0] >= pt(ex.W / 4) - 2 && b[1] >= pt(ex.H / 4) - 2), { L, box: ex.pdfs.large.box });
ok('E6 nenhum símbolo é esticado (escala uniforme: preserveAspectRatio meet; páginas com a proporção da folha no Formato maior)', F.ar && K.ar && L.ar && near(L.W / L.H, ex.W / ex.H, .01), { r: [L.W / L.H, ex.W / ex.H] });
ok('E7 margens e carimbo corretos na exportação (carimbo no canto da folha ampliada)', await p.evaluate(() => { const va = window.__va, sh = va.doc().sheets.find(s => s.id === va.ui.sheet), G = va.sheetGeom(sh), [W, H] = va.sheetDims(sh), svg = va.exportSheetSVG();
  const m = svg.match(/<g class="stamp"><rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/); return !!m && Math.abs(+m[1] + +m[3] - (W - 20)) < .6 && Math.abs(+m[2] + +m[4] - (H - 20)) < .6 && G.x0 === 40 && G.y0 === 40; }));
// QET: exportar e reimportar a folha ampliada mantém o tamanho físico (mm inteiros) e as coordenadas
const q = await p.evaluate(() => { const va = window.__va, d = va.doc(), sh = d.sheets.find(s => s.id === va.ui.sheet), [W, H] = va.sheetDims(sh), pos = d.comps.filter(c => c.sheet === sh.id).map(c => [c.x, c.y]);
  const x = va.qetExportDoc().xml, R = va.qetImportDoc(x, 'ampliada.qet').d, s2 = R.sheets[0], [W2, H2] = va.sheetDims(s2);
  return { W, H, W2, H2, cols: [sh.cols, s2.cols], rows: [sh.rows, s2.rows], same: JSON.stringify(R.comps.filter(c => c.sheet === s2.id).map(c => [c.x, c.y])) === JSON.stringify(pos) }; });
ok('E8 .qet: a folha ampliada exporta cols×colsize e reimporta sem cortar (tamanho ≥ original, diferença < 3% pelo arredondamento inteiro de colsize/rowsize e cartucho QET) e com as mesmas coordenadas', q.W2 >= q.W && q.H2 >= q.H && q.W2 / q.W < 1.03 && q.H2 / q.H < 1.06 && q.cols[0] === q.cols[1] && q.rows[0] === q.rows[1] && q.same, q);
if (EVID) { await shot('folha-exportada-ampliada.png'); for (const f of ['fit', 'keep', 'large']) writeFileSync(join(EVID, `folha-ampliada-${f}.pdf`), Buffer.from(ex.pdfs[f].b64, 'base64'));
  evid.export = { W: ex.W, H: ex.H, svg: ex.svg, fit: { scale: F.scale, note: F.note }, keep: { cut: K.cut, note: K.note }, large: { mm: L.mm, page: L.page, box: ex.pdfs.large.box } };
  writeFileSync(join(EVID, 'valores.json'), JSON.stringify(evid, (k, v) => typeof v === 'number' ? +v.toFixed(4) : v, 2)); }

// ---------- F. cenários do prompt §9: formatos, orientações, 10 colunas/linhas, alternadas e simultâneas ----------
const fm = await p.evaluate(() => { const va = window.__va, out = [], near = (a, b) => Math.abs(a - b) < 1e-6;
  const cases = []; for (const size of ['A5', 'A4', 'A3', 'A2', 'A1', 'A0']) for (const orient of ['paisagem', 'retrato']) cases.push({ size, orient }); cases.push({ size: 'custom', w: 500, h: 350, orient: 'paisagem' }, { size: 'custom', w: 250, h: 600, orient: 'paisagem' });
  for (const f of cases) { const ex = va.EXAMPLES[0].build(); ex.comps = []; ex.wires = []; va.load(ex); va.setView('diagram'); const sh = va.doc().sheets[0];   // folha vazia: em A5 o desenho do exemplo ocuparia as faixas (bloqueio correto, coberto em D2) va.ui.sheet = sh.id; Object.assign(sh, f, { cols: 12, rows: 6 }); delete sh.xc; delete sh.xr; va.commitNow(); va.render();
    const m0 = va.sheetModel(sh), r = { f: f.size + (f.w ? f.w + 'x' + f.h : '') + ' ' + f.orient, steps: true };
    for (let i = 0; i < 10; i++) { const a = va.sheetModel(sh); va.sheetZones(1, 0); const b = va.sheetModel(sh); if (!(near(b.W, a.W + m0.cw) && near(b.H, a.H) && near(b.cw, m0.cw) && near(b.rh, m0.rh))) r.steps = false; }
    r.cols10 = sh.cols === 22 && near(va.sheetModel(sh).W, m0.W + 10 * m0.cw);
    for (let i = 0; i < 10; i++) { const a = va.sheetModel(sh); va.sheetZones(0, 1); const b = va.sheetModel(sh); if (!(near(b.H, a.H + m0.rh) && near(b.W, a.W) && near(b.cw, m0.cw) && near(b.rh, m0.rh))) r.steps = false; }
    r.rows10 = sh.rows === 16 && near(va.sheetModel(sh).H, m0.H + 10 * m0.rh);
    // régua renderizada (DOM) com o passo da célula em todas as faixas
    const vx = [...document.querySelectorAll('#cv .rul line')].filter(l => l.getAttribute('x1') === l.getAttribute('x2') && l.getAttribute('y1') === '20').map(l => +l.getAttribute('x1')).sort((x, y) => x - y);
    r.ruler = vx.length === 22 && vx.every((x, i) => !i || near(x - vx[i - 1], m0.cw));
    // alternadas e simultâneas
    for (let i = 0; i < 3; i++) { va.sheetZones(-1, 0); va.sheetZones(0, -1); va.sheetZones(1, 0); va.sheetZones(0, 1); }
    r.alt = sh.cols === 22 && sh.rows === 16;
    va.sheetZones(1, 1); va.sheetZones(1, 1); const s2 = va.sheetModel(sh); r.sim = sh.cols === 24 && sh.rows === 18 && near(s2.W, m0.W + 12 * m0.cw) && near(s2.H, m0.H + 12 * m0.rh) && near(s2.cw, m0.cw) && near(s2.rh, m0.rh);
    // remover tudo o que foi acrescentado volta exatamente ao formato-base
    let n = 0; while (va.sheetZones(-1, 0)) n++; while (va.sheetZones(0, -1)) n++; const e = va.sheetModel(sh);
    r.back = near(e.W, m0.W) && near(e.H, m0.H) && sh.cols === 12 && sh.rows === 6 && !('xc' in sh) && !('xr' in sh);
    // fonte única: sheetGeom/sheetDims/sheetCell/colOf/gridLoc/carimbo = sheetModel
    const g = va.sheetGeom(sh), d = va.sheetDims(sh), c = va.sheetCell(sh); r.single = g.W === e.W && d[0] === e.W && d[1] === e.H && c[0] === e.cw && JSON.stringify(g.stamp) === JSON.stringify(e.stamp);
    out.push(r); }
  return out; });
const fOk = k => fm.every(r => r[k]);
ok('F1 adicionar 10 colunas em A5…A0 (paisagem e retrato) e personalizados: cada passo soma uma célula; largura individual constante', fOk('cols10') && fOk('steps'), fm.filter(r => !r.cols10 || !r.steps));
ok('F2 adicionar 10 linhas em todos os formatos/orientações: cada passo soma uma célula; altura individual constante', fOk('rows10') && fOk('steps'), fm.filter(r => !r.rows10));
ok('F3 régua renderizada com o mesmo passo físico em todas as faixas (A5…A0, retrato, paisagem, personalizado)', fOk('ruler'), fm.filter(r => !r.ruler).map(r => r.f));
ok('F4 adições alternadas e simultâneas (coluna+linha no mesmo comando) mantêm célula e dimensões exatas', fOk('alt') && fOk('sim'), fm.filter(r => !r.alt || !r.sim).map(r => r.f));
ok('F5 remover todas as faixas acrescentadas volta exatamente ao formato-base (sem campos residuais)', fOk('back'), fm.filter(r => !r.back).map(r => r.f));
ok('F6 fonte única de geometria: sheetGeom, sheetDims, sheetCell e carimbo idênticos ao sheetModel em todos os formatos', fOk('single') && fm.length === 14, fm.length);
const qb = await p.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[0].build()); va.setView('diagram'); const sh = va.doc().sheets[0]; va.ui.sheet = sh.id; Object.assign(sh, { size: 'A0', orient: 'paisagem', cols: 12, rows: 6 }); va.commitNow();
  for (let i = 0; i < 10; i++) va.sheetZones(1, 0); const m = va.sheetModel(sh), pos = va.doc().comps.map(c => [c.x, c.y]);
  const R = va.qetImportDoc(va.qetExportDoc().xml, 'grande.qet').d, s2 = R.sheets[0]; va.load(R); const m2 = va.sheetModel(va.doc().sheets[0]);
  return { mm: m.mm[0], mm2: m2.mm[0], cols: [m.cols, m2.cols], xc2: m2.xc, cw: [m.cw, m2.cw], same: JSON.stringify(va.doc().comps.map(c => [c.x, c.y])) === JSON.stringify(pos) }; });
ok('F7 importação .qet inalterada nesta etapa (área protegida): folha QET > 2000 mm continua limitada ao formato personalizado máximo, sem ampliação automática; componentes não se movem', qb.mm > 2000 && qb.mm2 <= 2000 && !qb.xc2 && qb.cols[0] === qb.cols[1] && qb.same, qb);

// ---------- G. roadmap Etapa 1: zoom/enquadramento, hit-testing e impressão na folha ampliada ----------
await loadEx();
// L3-0: o Modo Foco recolhe a navegação inferior 3 s após abrir o diagrama (transição de 400 ms) e a área de desenho cresce ~71 px.
// Se o enquadramento caísse perto desse momento, G1 media a folha numa área maior que a do cálculo (falha ~1 em 3).
// Abrir a navegação pelo botão cancela o temporizador (override manual) e o teste espera a altura da área estabilizar.
const settle = async () => { let last = -1, same = 0; for (let i = 0; i < 60 && same < 4; i++) { await p.waitForTimeout(50); const h = await p.evaluate(() => Math.round(document.querySelector('#cv').getBoundingClientRect().height * 10)); same = h === last ? same + 1 : 0; last = h; } };
for (const want of ['false', 'true']) if ((await p.getAttribute('#navToggle', 'aria-expanded')) !== want) { await p.click('#navToggle'); await settle(); }
const z0 = await p.evaluate(() => { const va = window.__va; va.runAction('sheet.fit'); return va.ui.zoom; });
await p.evaluate(() => { for (let i = 0; i < 4; i++) window.__va.runAction('sheet.addcol'); for (let i = 0; i < 2; i++) window.__va.runAction('sheet.addrow'); window.__va.runAction('sheet.fit'); });
await settle();
const zf = await p.evaluate(() => { const va = window.__va, u = va.ui, sh = va.doc().sheets.find(s => s.id === u.sheet), M = va.sheetModel(sh), r = document.querySelector('#cv').getBoundingClientRect();
  return { zoom: u.zoom, w: M.W * u.zoom, h: M.H * u.zoom, rw: r.width, rh: r.height, px: u.px, py: u.py }; });
ok('G1 enquadrar (zoom) usa a folha ampliada: folha inteira visível e centralizada, zoom menor que antes', zf.zoom < z0 && zf.w <= zf.rw - 23 && zf.h <= zf.rh - 23 && Math.abs(zf.px - (zf.rw - zf.w) / 2) < 1 && Math.abs(zf.py - (zf.rh - zf.h) / 2) < 1, { z0, zf });
// hit-testing: ponto vazio na faixa nova é área da folha; arrastar um componente com o mouse para a faixa nova funciona
const ht = await p.evaluate(() => { const va = window.__va, u = va.ui, sh = va.doc().sheets.find(s => s.id === u.sheet), M = va.sheetModel(sh), r = document.querySelector('#cv').getBoundingClientRect();
  const scr = (x, y) => [r.x + u.px + x * u.zoom, r.y + u.py + y * u.zoom], tx = M.x0 + (M.cols0 + 1.5) * M.cw, ty = M.y0 + 1.5 * M.rh, [sx, sy] = scr(tx, ty);
  const c = va.doc().comps.find(x => x.sheet === sh.id && x.type === 'lampada') || va.doc().comps.find(x => x.sheet === sh.id && !va.TYPES[x.type].ann), el = document.querySelector(`#cv [data-comp="${c.id}"]`), b = el.getBoundingClientRect();
  return { empty: va.sheetEmptyAt(sx, sy), target: [sx, sy], tx, ty, id: c.id, from: [b.x + b.width / 2, b.y + b.height / 2], x0: c.x, cols0: M.cols0 }; });
await p.mouse.move(ht.from[0], ht.from[1]); await p.mouse.down(); await p.mouse.move((ht.from[0] + ht.target[0]) / 2, (ht.from[1] + ht.target[1]) / 2, { steps: 4 }); await p.mouse.move(ht.target[0], ht.target[1], { steps: 6 }); await p.mouse.up();
const ht2 = await p.evaluate(id => { const va = window.__va, c = va.doc().comps.find(x => x.id === id); return { x: c.x, y: c.y, col: va.gridLoc(c) }; }, ht.id);
ok('G2 hit-testing na faixa nova: ponto vazio é área da folha e o arraste com o mouse leva o componente para a coluna acrescentada (não fica preso na borda antiga)', ht.empty && ht2.x > ht.x0 && Math.abs(ht2.x - ht.tx) < 60 && +ht2.col.split('.')[1].match(/\d+/)[0] > ht.cols0, { ht, ht2 });
await p.evaluate(() => window.__va.undo());
const pr = await p.evaluate(() => { const va = window.__va, sh = va.doc().sheets.find(s => s.id === va.ui.sheet), M = va.sheetModel(sh), h = va.printSheetsHTML ? va.printSheetsHTML() : '';
  const vbs = [...h.matchAll(/<svg[^>]*viewBox="([^"]+)"/g)].map(m => m[1].split(/\s+/).map(Number)); return { has: !!h, vb: vbs[va.doc().sheets.indexOf(sh)], W: M.W, H: M.H, keep: /max-width:100%;max-height:100%;width:auto;height:auto/.test(h) }; });
ok('G3 impressão usa a geometria ampliada (viewBox = folha ampliada) e preserva a proporção (largura/altura automáticas)', pr.has && pr.vb && Math.abs(pr.vb[2] - pr.W) < .6 && Math.abs(pr.vb[3] - pr.H) < .6 && pr.keep, pr);

ok('Etapa 1 (ampliação) sem erros de página', errors.length === 0, errors.slice(0, 5));
await browser.close();
const nOk = results.filter(r => r[1]).length;
console.log(`Ampliação da folha: ${nOk}/${results.length} testes passaram`);
process.exit(nOk === results.length ? 0 : 1);
