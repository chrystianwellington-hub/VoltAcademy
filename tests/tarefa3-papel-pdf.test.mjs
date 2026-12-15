// Tarefa 3 · fases T3-3/T3-4 — papel de saída do PDF e da impressão (papel, orientação, margens, ajustar / 1:1 / mosaico,
// prévia e legibilidade). Usa só exemplos do próprio app. Uso: node scripts/build-standalone.mjs && node tests/tarefa3-papel-pdf.test.mjs
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch();
const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true })).newPage();
const errors = [];
p.on('pageerror', e => errors.push(e.message));
await p.goto(pathToFileURL(join(here, '../dist/VoltAcademy-Comandos-Eletricos.html')).href);
await p.waitForFunction(() => window.__va && window.__va.EXAMPLES && window.__va.sheetOutPlan);
const results = [];
const ok = (name, pass, obs) => { results.push([name, !!pass]); console.log(`${pass ? 'OK   ' : 'FALHA'} ${name}${pass || obs === undefined ? '' : '  · ' + JSON.stringify(obs).slice(0, 900)}`); };
const loadEx = () => p.evaluate(() => { const va = window.__va, i = va.EXAMPLES.findIndex(e => e.build().comps.length >= 6), d = va.EXAMPLES[i].build(); delete d.pdfFmt; va.load(d); va.setView('diagram'); va.ui.sheet = va.doc().sheets[0].id; va.render(); });
await loadEx();

// P1 — sanitização: formato antigo idêntico, campos novos limitados, lixo descartado; versão anterior lê o arquivo novo sem erro
const P1 = await p.evaluate(() => { const va = window.__va, S = va.pdfFmtSan, J = JSON.stringify, oldSan = f => f && ({ A5: 1, A4: 1, A3: 1, A2: 1, A1: 1, A0: 1 })[f.size] ? { size: f.size, orient: f.orient === 'retrato' ? 'retrato' : 'paisagem' } : undefined;
  return { legacy: J(S({ size: 'A4', orient: 'retrato' })) === J({ size: 'A4', orient: 'retrato' }) && J(S({ size: 'A3', orient: 'x' })) === J({ size: 'A3', orient: 'paisagem' }) && S({ size: 'B9' }) === undefined && S(null) === undefined && S('A4') === undefined,
    clamp: J(S({ size: 'custom', w: 9, h: 99999, orient: 'auto', margin: 80, mode: 'tile', tile: 1000 })) === J({ size: 'custom', w: 50, h: 5000, orient: 'auto', mode: 'tile', margin: 50, tile: 400 }),
    junk: J(S({ mode: 'zz', margin: 5, size: 'custom', w: 'a', h: 2 })) === undefined && J(S({ mode: 'fit', margin: '' })) === J({ mode: 'fit' }) && !('evil' in (S({ mode: 'one', evil: 1 }) || {})),
    older: J(oldSan(S({ size: 'A2', orient: 'auto', mode: 'tile', margin: 5 }))) === J({ size: 'A2', orient: 'paisagem' }) && oldSan(S({ size: 'custom', w: 300, h: 200 })) === undefined }; });
ok('P1 doc.pdfFmt: formato antigo igual, campos novos limitados, lixo descartado e versão anterior continua lendo', P1.legacy && P1.clamp && P1.junk && P1.older, P1);

// P2 — ajustar: A5–A0 e personalizado × 3 orientações × margens 0/10/25: proporcional, centralizado, sem corte
const P2 = await p.evaluate(() => { const va = window.__va, sh = va.doc().sheets[0], bad = []; let n = 0;
  for (const size of ['A5', 'A4', 'A3', 'A2', 'A1', 'A0', 'custom']) for (const orient of ['auto', 'paisagem', 'retrato']) for (const margin of [0, 10, 25]) {
    const P = va.sheetOutPlan(sh, { size, w: 500, h: 350, orient, margin, mode: 'fit', tile: 100 }), g = P.pages[0], e = .6; n++;
    const land = P.mm[0] >= P.mm[1], wantLand = orient === 'auto' ? P.uw >= P.uh : orient === 'paisagem';
    const prop = Math.abs(g.w / g.h - P.uw / P.uh) < 1e-6, cen = Math.abs((g.x - P.m) - (P.m + P.aw - g.x - g.w)) < e && Math.abs((g.y - P.m) - (P.m + P.ah - g.y - g.h)) < e;
    const inside = g.x >= P.m - e && g.y >= P.m - e && g.x + g.w <= P.m + P.aw + e && g.y + g.h <= P.m + P.ah + e, touch = Math.abs(g.w - P.aw) < e || Math.abs(g.h - P.ah) < e;
    if (!(prop && cen && inside && touch && land === wantLand && P.n === 1 && !P.cut)) bad.push({ size, orient, margin, prop, cen, inside, touch, land }); }
  const same = va.sheetOutPages(sh, { size: '', orient: 'auto', margin: 0, mode: 'fit', tile: 100 })[0].svg === va.sheetStandaloneSVG(sh, {});
  return { n, bad, same }; });
ok(`P2 Ajustar em ${P2.n} combinações (A5–A0 + personalizado, 3 orientações, margens 0/10/25): proporcional, centralizado, sem corte; formato da folha sem margem = SVG da folha idêntico`, P2.n === 63 && !P2.bad.length && P2.same, P2);

// P3 — 1:1: não cabe → avisa (nunca corta em silêncio); papel automático cresce para caber
const P3 = await p.evaluate(() => { const va = window.__va, sh = va.doc().sheets[0], C = { orient: 'auto', margin: 10, mode: 'one', tile: 100 };
  const a4 = va.sheetOutPlan(sh, { ...C, size: 'A4' }), a2 = va.sheetOutPlan(sh, { ...C, size: 'A2' }), au = va.sheetOutPlan(sh, { ...C, size: '' }), svg = va.sheetOutPages(sh, { ...C, size: 'A4' })[0].svg;
  return { a4: [a4.cut, a4.scale], a2: [a2.cut, a2.scale], au: [au.cut, au.mm, au.uw / 4 + 20, au.uh / 4 + 20], note: /ATENÇÃO: folha 1 .* não cabe em 1:1/.test(svg) }; });
ok('P3 1:1: folha A3 em A4 marcada como cortada com aviso na própria página; em A2 cabe; papel automático = folha + margens', P3.a4[0] === 1 && P3.a4[1] === 1 && P3.a2[0] === 0 && P3.au[0] === 0 && Math.abs(P3.au[1][0] - P3.au[2]) < .2 && Math.abs(P3.au[1][1] - P3.au[3]) < .2 && P3.note, P3);

// P4 — mosaico: contagem, sobreposição de 10 mm, cobertura total, rótulos e marcas de corte
const P4 = await p.evaluate(() => { const va = window.__va, sh = va.doc().sheets[0], o = {};
  for (const [size, tile] of [['A4', 100], ['A4', 200], ['A2', 100], ['A5', 150]]) { const C = { size, orient: 'auto', margin: 10, mode: 'tile', tile }, P = va.sheetOutPlan(sh, C), s = P.scale, pg = P.pages, U = P.U, e = .01;
    const step = (P.aw - P.ov) / s, ovOk = pg.every(g => g.i === 0 || Math.abs(g.vb[0] - pg.find(h => h.j === g.j && h.i === g.i - 1).vb[0] - step) < e) && Math.abs(P.ov / 4 - 10) < e;
    const cover = Math.abs(pg[0].vb[0] - U[0]) < e && Math.abs(pg[0].vb[1] - U[1]) < e && Math.max(...pg.map(g => g.vb[0] + g.vb[2])) >= U[2] - e && Math.max(...pg.map(g => g.vb[1] + g.vb[3])) >= U[3] - e;
    const need = (len, a) => len * s <= a + 1 ? 1 : Math.ceil((len * s - P.ov) / (a - P.ov) - 1e-6), cnt = P.nx === need(P.uw, P.aw) && P.ny === need(P.uh, P.ah) && pg.length === P.nx * P.ny && (P.nx - 1) * (P.aw - P.ov) < P.uw * s;
    const pages = va.sheetOutPages(sh, C), lab = pages.every((x, k) => x.svg.includes(`página ${k + 1}/${P.n}`) && /colunas? \d+(–\d+)?, linhas? [A-Z](–[A-Z])?/.test(x.svg) && (x.svg.match(/<line /g) || []).length >= 8 && x.svg.includes('sobreposição 10 mm'));
    o[size + '@' + tile] = { n: P.n, nx: P.nx, ny: P.ny, ovOk, cover, cnt, lab }; }
  return o; });
ok(`P4 Mosaico: páginas = ${Object.entries(P4).map(([k, v]) => `${k}→${v.n}`).join(', ')}; sobreposição de 10 mm, cobertura total, rótulo "página k/n · colunas · linhas" e marcas de corte`, Object.values(P4).every(v => v.ovOk && v.cover && v.cnt && v.lab) && P4['A4@100'].n > 1 && P4['A4@200'].n > P4['A4@100'].n && P4['A2@100'].n === 1, P4);

// P5 — PDF real: páginas, tamanhos e índice coerentes no mosaico; limite de 48 páginas bloqueia
const P5 = await p.evaluate(async () => { const va = window.__va, C = { size: 'A4', orient: 'auto', margin: 10, mode: 'tile', tile: 100 }, pl = va.sheetOutPlan(va.doc().sheets[0], C);
  const b = await va.exportPDF({ dpi: 30, out: C }), t = new TextDecoder('latin1').decode(await b.arrayBuffer()), boxes = [...t.matchAll(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/g)].map(m => Math.round(m[1] / 72 * 25.4) + 'x' + Math.round(m[2] / 72 * 25.4));
  const e = b.meta.entries.find(x => x.k === 'sheet'), next = b.meta.entries[b.meta.entries.indexOf(e) + 1];
  let lim = ''; try { await va.exportPDF({ dpi: 20, out: { ...C, size: 'A5', tile: 400 } }); } catch (er) { lim = er.message; }
  return { total: b.meta.total, n: (t.match(/\/Type \/Page\b/g) || []).length, boxes: [...new Set(boxes)], en: e.n, pl: pl.n, next: next.page - e.page, lim, over: va.sheetOutPlan(va.doc().sheets[0], { ...C, size: 'A5', tile: 400 }).n }; });
ok(`P5 PDF em mosaico: ${P5.total} páginas A4 (folha em ${P5.en}), índice coerente; ${P5.over} páginas bloqueia acima do limite de 48`, P5.total === P5.n && P5.boxes.join() === '297x210' && P5.en === P5.pl && P5.next === P5.pl && /limite 48/.test(P5.lim) && P5.over > 48, P5);

// P6 — legibilidade: menor texto medido; aviso com sugestão de papel e de mosaico quando < 1,8 mm
const P6 = await p.evaluate(() => { const va = window.__va, sh = va.doc().sheets[0], t = va.sheetMinText(sh), C = { orient: 'auto', margin: 10, mode: 'fit', tile: 100 };
  const a5 = va.pdfLegib(sh, { ...C, size: 'A5' }), a3 = va.pdfLegib(sh, { ...C, size: 'A3' }), sug = a5 && a5.paper && va.pdfLegib(sh, { ...C, size: a5.paper });
  const tl = a5 && va.pdfLegib(sh, { ...C, size: a5.tilePaper, mode: 'tile', tile: a5.tileScale });
  return { t, a5: a5 && { ok: a5.ok, now: a5.now, paper: a5.paper, tiles: a5.tiles, tilePaper: a5.tilePaper }, a3: a3 && a3.ok, sugOk: sug && sug.ok, tileOk: tl && tl.ok }; });
ok(`P6 Legibilidade: menor texto ${P6.t} mm em 1:1; em A5 fica ${P6.a5 && P6.a5.now.toFixed(2)} mm → aviso; sugestões (${P6.a5 && P6.a5.paper}, mosaico ${P6.a5 && P6.a5.tiles} páginas) resolvem`, P6.t > 1.8 && P6.t < 5 && P6.a5 && !P6.a5.ok && P6.a5.now < 1.8 && P6.a3 && P6.sugOk && P6.tileOk, P6);

// P7 — diálogo: campos, prévia, avisos, sugestões clicáveis; gerar salva a preferência sem tocar nas folhas (desfazer volta)
await p.evaluate(() => { window.showSaveFilePicker = undefined; window.__va.openPdfDialog(); });
await p.waitForSelector('#xMode');
const D1 = await p.evaluate(() => ({ opts: [...document.querySelectorAll('#xMode option')].map(o => o.value).join(), paper: [...document.querySelectorAll('#xPaper option')].map(o => o.value).join(), margin: document.getElementById('xMargin').value, orientDis: document.getElementById('xOrient').disabled, wh: document.querySelector('[data-xc]').hidden }));
await p.waitForFunction(() => document.querySelector('#xPrev img'));
await p.selectOption('#xPaper', 'A4'); await p.selectOption('#xMode', 'one');
await p.waitForFunction(() => /cortada/.test(document.getElementById('xWarn').textContent));
const D2 = await p.evaluate(() => ({ warn: document.getElementById('xWarn').textContent, sug: [...document.querySelectorAll('#xSug button')].map(b => b.textContent), info: document.getElementById('xInfo').textContent }));
await p.click('#xSug button:first-child');
await p.waitForFunction(() => !/cortada/.test(document.getElementById('xWarn').textContent));
const D3 = await p.evaluate(() => ({ paper: document.getElementById('xPaper').value, warn: document.getElementById('xWarn').textContent }));
await p.selectOption('#xPaper', 'A5'); await p.selectOption('#xMode', 'fit');
await p.waitForFunction(() => /textos ficarão/.test(document.getElementById('xWarn').textContent));
const D4 = await p.evaluate(() => ({ warn: document.getElementById('xWarn').textContent, sug: [...document.querySelectorAll('#xSug button')].map(b => b.textContent) }));
await p.selectOption('#xPaper', 'A4'); await p.selectOption('#xMode', 'tile'); await p.fill('#xTile', '400'); await p.selectOption('#xPaper', 'A5');
await p.waitForFunction(() => document.getElementById('xGo').disabled);
const D5 = await p.evaluate(() => ({ warn: document.getElementById('xWarn').textContent, go: document.getElementById('xGo').disabled, pr: document.getElementById('xPrint').disabled }));
await p.fill('#xTile', '100'); await p.selectOption('#xMode', 'fit'); await p.selectOption('#xPaper', 'custom'); await p.fill('#xPw', '300'); await p.fill('#xPh', '250'); await p.fill('#xMargin', '12');
await p.waitForFunction(() => !document.getElementById('xGo').disabled && /Personalizado/.test(document.getElementById('xInfo').textContent));
const before = await p.evaluate(() => { const o = JSON.parse(window.__va.serialize()); delete o.pdfFmt; return JSON.stringify(o); });
await p.selectOption('#xDpi', '110');
const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 180000 }), p.click('#xGo')]);
const D6 = await p.evaluate(() => { const va = window.__va, o = JSON.parse(va.serialize()), f = o.pdfFmt; delete o.pdfFmt; return { f, after: JSON.stringify(o), meta: window.__lastPdfMeta && { fit: window.__lastPdfMeta.fit, out: window.__lastPdfMeta.out, total: window.__lastPdfMeta.total } }; });
const D7 = await p.evaluate(() => { const va = window.__va, s = va.serialize(); va.undo(); const undone = JSON.stringify(va.doc().pdfFmt); va.load(JSON.parse(s)); return { again: JSON.stringify(va.doc().pdfFmt), undone }; });
ok('P7 Diálogo: papel (auto, A5–A0, personalizado), orientação, margens 10 mm, escala ajustar/1:1/mosaico e prévia da página', D1.opts === 'fit,one,tile' && D1.paper === ',A5,A4,A3,A2,A1,A0,custom' && D1.margin === '10' && D1.orientDis && D1.wh, D1);
ok('P7 1:1 que não cabe: aviso "seria cortada" e sugestões "Usar papel …" / "Usar mosaico 1:1"; a sugestão resolve', /não cabe em 1:1 .*cortada/.test(D2.warn) && D2.sug.some(t => /^Usar papel A\d$/.test(t)) && D2.sug.includes('Usar mosaico 1:1') && /^A\d$/.test(D3.paper) && !/cortada/.test(D3.warn), { D2, D3 });
ok('P7 Legibilidade no diálogo (A5) com sugestões; mosaico acima de 48 páginas desativa Gerar e Imprimir', /textos ficarão com .* mm .*Sugestão: A\d, ou mosaico em \d+ páginas/.test(D4.warn) && D4.sug.length >= 2 && /acima do limite de 48/.test(D5.warn) && D5.go && D5.pr, { D4, D5 });
ok('P7 Gerar PDF: arquivo baixado, preferência salva em doc.pdfFmt (personalizado 300×250, margem 12) e o resto do projeto idêntico (JSON)', !!dl && D6.f && D6.f.size === 'custom' && D6.f.w === 300 && D6.f.h === 250 && D6.f.margin === 12 && D6.f.mode === 'fit' && D6.after === before && D6.meta.fit === 'fit' && D6.meta.out.size === 'custom', D6);
ok('P7 Preferência sobrevive a salvar/abrir; desfazer volta a preferência anterior', D7.again === JSON.stringify(D6.f) && D7.undone !== D7.again, D7);

// P8 — impressão: mesmo plano de páginas, @page com o papel escolhido; sem preferência, impressão antiga inalterada
const P8 = await p.evaluate(() => { const va = window.__va, d = va.doc(); d.pdfFmt = undefined;
  const legacy = va.printSheetsHTML(), C = { size: 'A4', orient: 'auto', margin: 10, mode: 'tile', tile: 100 }, h = va.printSheetsHTML(C), n = d.sheets.reduce((a, s) => a + va.sheetOutPlan(s, C).n, 0);
  d.pdfFmt = va.pdfFmtSan(C); const viaDoc = va.printSheetsHTML(); d.pdfFmt = undefined;
  return { legacy: /@page\{margin:8mm\}/.test(legacy) && !/@page p0/.test(legacy), page: /@page p0\{size:297mm 210mm;margin:0\}/.test(h), n, pgs: (h.match(/<div class="pg p\d+">/g) || []).length, viaDoc: viaDoc === h }; });
ok(`P8 Imprimir usa o mesmo plano do PDF (@page 297×210 mm, ${P8.pgs} páginas = ${P8.n}); sem preferência salva a impressão antiga não muda`, P8.legacy && P8.page && P8.n === P8.pgs && P8.viaDoc, P8);

// P9 — Propriedades do projeto: trocar o formato preserva margens/escala escolhidas no PDF; docFormat segue personalizado e orientação automática
const P9 = await p.evaluate(() => { const va = window.__va, d = va.doc(); d.pdfFmt = { size: 'custom', w: 300, h: 250, orient: 'auto', margin: 7, mode: 'tile', tile: 150 };
  const G = va.docFormat(); va.sheetDialog('config'); const keepOpt = document.querySelector('#dPdf option[value="keep"]'), sel = keepOpt && keepOpt.selected; document.getElementById('dPdf').value = 'A4|retrato'; document.getElementById('dSave').click();
  return { G: [G.mm.join('x'), G.label], sel, f: va.doc().pdfFmt }; });
ok('P9 Propriedades do projeto: mostra o papel personalizado, e trocar para A4 retrato mantém margem/escala/mosaico; documento segue papel personalizado', P9.sel && P9.G[0] === '300x250' && /^Personalizado paisagem/.test(P9.G[1]) && P9.f.size === 'A4' && P9.f.orient === 'retrato' && P9.f.margin === 7 && P9.f.mode === 'tile' && P9.f.tile === 150, P9);

// P10 — o modo antigo (Etapa 4) continua igual quando chamado sem papel de saída
const P10 = await p.evaluate(async () => { const va = window.__va; va.doc().pdfFmt = undefined; const G = va.docFormat(), sh = va.doc().sheets[0];
  const a = va.sheetPage(G, sh, { fit: 'fit' }).svg === va.sheetStandaloneSVG(sh, {}), b = await va.exportPDF({ dpi: 20, which: 'sheet' }); return { a, fit: b.meta.fit, out: b.meta.out }; });
ok('P10 exportPDF sem papel de saída mantém os modos da Etapa 4 (ajustar/manter/formato maior)', P10.a && P10.fit === 'fit' && P10.out === undefined, P10);

ok('T3-3/T3-4 sem erros de página', errors.length === 0, errors.slice(0, 5));
await browser.close();
const nOk = results.filter(r => r[1]).length;
console.log(`Papel de saída do PDF (T3-3/T3-4): ${nOk}/${results.length} testes passaram`);
process.exit(nOk === results.length ? 0 : 1);
