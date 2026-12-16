// Tarefa 4 · fase T4-B — modelos de cartucho nativos, galeria de modelos de folha e troca de modelo numa folha existente.
// Uso: node scripts/build-standalone.mjs && node tests/tarefa4b-modelos-cartucho.test.mjs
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
await p.waitForFunction(() => window.__va && window.__va.EXAMPLES && window.__va.SHEET_MODELS);
const results = [];
const ok = (name, pass, obs) => { results.push([name, !!pass]); console.log(`${pass ? 'OK   ' : 'FALHA'} ${name}${pass || obs === undefined ? '' : '  · ' + JSON.stringify(obs).slice(0, 900)}`); };
const exIdx = await p.evaluate(() => window.__va.EXAMPLES.findIndex(e => e.build().comps.length >= 6));
const loadEx = () => p.evaluate(i => { const va = window.__va; va.load(va.EXAMPLES[i].build()); va.setView('diagram'); va.ui.sheet = va.doc().sheets[0].id; va.ui.sel = null; va.render(); }, exIdx);

// ---------- galeria no novo projeto ----------
await p.evaluate(() => window.__va.sheetDialog('new')); await p.waitForSelector('[data-smodel]');
const g = await p.evaluate(() => [...document.querySelectorAll('[data-smodel]')].map(b => ({ id: b.dataset.smodel, on: b.getAttribute('aria-checked'), svg: !!b.querySelector('svg.smthumb'), stamp: b.querySelectorAll('svg .stamp').length, rul: b.querySelectorAll('svg .rul').length })));
ok('G1 galeria com 8 modelos reais (V5: + Compacto) (miniaturas do mesmo renderizador): padrão marcado; simples sem régua/cartucho; réguas sem cartucho; os demais com cartucho', g.length === 8 && g[0].on === 'true' && g.every(x => x.svg) && g.find(x => x.id === 'simples').stamp === 0 && g.find(x => x.id === 'simples').rul === 0 && g.find(x => x.id === 'regua').stamp === 0 && g.find(x => x.id === 'regua').rul === 1 && ['padrao', 'inferior', 'lateral', 'logo', 'personalizado'].every(id => g.find(x => x.id === id).stamp === 1), g);
await p.click('[data-smodel="lateral"]'); await p.click('#dSave'); await p.waitForTimeout(300);
const np = await p.evaluate(() => { const va = window.__va, d = va.doc(); return { tb: d.sheets.map(s => s.tb), box: d.sheets.map(s => s.tbBox && s.tbBox.pos), tbt: Object.keys(d.tbt || {}), tpl: va.frameSVG(d, d.sheets[0]).includes('class="stamp tpl"'), size: d.sheets[0].size, pdf: d.pdfFmt }; });
ok('G2 criar projeto com "Cartucho lateral": todas as folhas usam o modelo, cópia do modelo no projeto, papel não escolhido', np.tb.every(t => t === 'va-lateral') && np.box.every(b => b === 'right') && np.tbt.join() === 'va-lateral' && np.tpl && np.size === 'A3' && !np.pdf, np);
await p.evaluate(() => window.__va.sheetDialog('new')); await p.waitForSelector('[data-smodel]'); await p.click('#dSave'); await p.waitForTimeout(300);
const pd = await p.evaluate(() => { const d = JSON.parse(window.__va.serialize()); return { tbt: 'tbt' in d, keys: d.sheets.map(s => Object.keys(s).filter(k => ['tb', 'tbBox', 'noRul', 'noStamp'].includes(k))) }; });
ok('G3 modelo padrão: projeto sem nenhum campo novo (igual ao clássico)', !pd.tbt && pd.keys.every(k => !k.length), pd);

// ---------- renderizador ----------
const lay = await p.evaluate(() => { const va = window.__va, out = [];
  for (const [id, T] of Object.entries(va.TB_BUILTIN)) for (const box of [[100, 200, 780, 284], [0, 0, 1600, 100], [3000, 40, 3240, 2300], [10, 10, 170, 60]]) {
    const L = va.tbLayout(T, box), sx = L.xs[L.xs.length - 1], sy = L.ys[L.ys.length - 1], mono = L.xs.every((v, i) => !i || v >= L.xs[i - 1] - 1e-9) && L.ys.every((v, i) => !i || v >= L.ys[i - 1] - 1e-9);
    out.push({ id, box, ok: Math.abs(sx - box[2]) < .01 && Math.abs(sy - box[3]) < .01 && mono }); }
  return out; });
ok('R1 layout dos 5 modelos embutidos (V5: + compacto) em 4 caixas (normal, faixa, coluna alta, minúscula): colunas e linhas preenchem a caixa exatamente, sem sobrepor', lay.every(x => x.ok), lay.filter(x => !x.ok));
const fit = await p.evaluate(() => { const va = window.__va, d = va.blankProject(), bad = [];
  d.project = 'Projeto com um nome extremamente longo para forçar o ajuste do texto dentro da célula'; d.company = 'Empresa Muito Grande de Engenharia Elétrica Ltda.';
  for (const id of Object.keys(va.TB_BUILTIN)) for (const box of [[0, 0, 680, 84], [0, 0, 300, 60], [0, 0, 240, 1100]]) {
    const svg = va.tbRenderSVG(d, d.sheets[0], va.TB_BUILTIN[id], box), el = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); el.setAttribute('width', 2000); el.setAttribute('height', 1200); el.innerHTML = svg; document.body.appendChild(el);
    const rects = [...el.querySelectorAll('rect[fill="none"]')].map(r => r.getBBox());
    for (const t of el.querySelectorAll('text')) { const b = t.getBBox(); if (!b.width) continue; const inside = rects.some(r => b.x >= r.x - 1 && b.x + b.width <= r.x + r.width + 1 && b.y >= r.y - 2 && b.y + b.height <= r.y + r.height + 2); if (!inside) bad.push({ id, box, t: t.textContent.slice(0, 30) }); }
    el.remove(); }
  return bad; });
ok('R2 textos longos ficam dentro da própria célula em todos os modelos e tamanhos (sem estourar nem cortar a moldura)', !fit.length, fit.slice(0, 6));

// ---------- variáveis ----------
await loadEx();
const vv = await p.evaluate(() => { const va = window.__va, d = va.doc(), sh = d.sheets[0]; va.sheetModelApply(d, sh, 'inferior'); d.company = 'ACME'; const a = va.frameSVG(d, sh);
  d.project = 'Projeto Renomeado'; sh.rev = 'C'; sh.desc = 'Força do motor'; d.sheets.push({ id: 'sx', name: 'Extra', desc: '', size: 'A3', orient: 'paisagem', cols: 12, rows: 6 }); const b = va.frameSVG(d, sh); d.sheets.pop();
  const V = va.tbVars(d, sh); return { a: a.includes('ACME'), b1: b.includes('Projeto Renomeado'), b2: b.includes('>C<'), b3: b.includes('Força do motor'), b4: b.includes('1 / 2'), keys: Object.keys(V) }; });
ok('V1 cartucho usa variáveis %{…} e atualiza ao mudar projeto, revisão, descrição e total de folhas', vv.a && vv.b1 && vv.b2 && vv.b3 && vv.b4 && ['projecttitle', 'title', 'description', 'author', 'company', 'client', 'date', 'folio', 'folio-id', 'folio-total', 'indexrev', 'plant', 'locmach', 'format'].every(k => vv.keys.includes(k)), vv);

// ---------- trocar modelo numa folha existente ----------
await loadEx();
const s0 = await p.evaluate(() => JSON.stringify(window.__va.doc().comps.map(c => [c.id, c.x, c.y, window.__va.gridLoc(c)])));
await p.evaluate(() => window.__va.runAction('sheet.model')); await p.waitForSelector('[data-smodel]');
const cur = await p.evaluate(() => document.querySelector('[data-smodel][aria-checked="true"]') && document.querySelector('[data-smodel][aria-checked="true"]').dataset.smodel);
await p.click('[data-smodel="logo"]'); await p.click('#smSave');
const t1 = await p.evaluate(() => { const va = window.__va, d = va.doc(), sh = d.sheets[0]; return { tb: sh.tb, of: va.sheetModelOf(sh), comps: JSON.stringify(d.comps.map(c => [c.id, c.x, c.y, va.gridLoc(c)])), closed: document.querySelector('#modal').hidden }; });
ok('T1 trocar para "Com logotipo": diálogo mostra o modelo atual (padrão), aplica, componentes e referências intactos', cur === 'padrao' && t1.tb === 'va-logo' && t1.of === 'logo' && t1.comps === s0 && t1.closed, { cur, t1 });
await p.evaluate(() => window.__va.undo());
const t2 = await p.evaluate(() => { const sh = window.__va.doc().sheets[0]; return { tb: sh.tb, box: sh.tbBox }; });
ok('T2 Ctrl+Z volta ao cartucho clássico', !t2.tb && !t2.box, t2);
await p.evaluate(() => { const va = window.__va, d = va.doc(), sh = d.sheets[0], M = va.sheetModel(sh), c = d.comps.find(x => x.sheet === sh.id && !va.TYPES[x.type].ann); c.x = M.x1 - 60; c.y = M.y0 + 300; va.render(); });
const b0 = await p.evaluate(() => JSON.stringify(window.__va.doc().sheets[0]));
await p.evaluate(() => window.__va.runAction('sheet.model')); await p.waitForSelector('[data-smodel]'); await p.click('[data-smodel="lateral"]'); await p.click('#smSave');
const t3 = await p.evaluate(() => ({ msg: document.querySelector('#smMsg').textContent, open: !document.querySelector('#modal').hidden, sh: JSON.stringify(window.__va.doc().sheets[0]) }));
ok('T3 cartucho lateral cobriria um componente (e seu fio): bloqueado com motivo, folha intacta', t3.open && /cobriria \d+ item/.test(t3.msg) && t3.sh === b0, t3);
await p.click('[data-smodel="personalizado"]'); await p.check('#smAll'); await p.click('#smSave');
const t4 = await p.evaluate(() => { const va = window.__va, d = va.doc(); va.runAction('sheet.model'); return { tb: d.sheets.map(s => s.tb), tbt: Object.keys(d.tbt) }; });
await p.waitForSelector('[data-smodel]'); await p.click('[data-smodel="personalizado"]'); await p.click('#smSave');
const t5 = await p.evaluate(() => { const d = window.__va.doc(); return { tb: d.sheets[0].tb, tbt: Object.keys(d.tbt), name: d.tbt[d.sheets[0].tb].name }; });
ok('T4 "Personalizado" cria cópias editáveis independentes no projeto (custom-1 para todas as folhas, depois custom-2)', t4.tb.every(t => t === 'custom-1') && t4.tbt.includes('custom-1') && t5.tb === 'custom-2' && t5.name === 'Personalizado 2', { t4, t5 });

// ---------- persistência, sanitização, mesclar, exportação ----------
const per = await p.evaluate(() => { const va = window.__va, j = JSON.parse(va.serialize()); va.load(j); const d = va.doc(); return { tb: d.sheets[0].tb, tbt: Object.keys(d.tbt), v: j.version, same: JSON.stringify(d.tbt['custom-2']) === JSON.stringify(j.tbt['custom-2']) }; });
ok('P1 salvar/reabrir mantém os modelos do projeto e a folha; version 6', per.tb === 'custom-2' && per.tbt.includes('custom-1') && per.same && per.v === 6, per);
const san = await p.evaluate(() => { const va = window.__va, bad = { 'ok-1': { name: '<img onerror=x>', cols: [{ w: 50, u: 't%' }, { w: 9e9, u: 'px' }], rows: [10, -5], cells: [{ r: 0, c: 0, value: '<script>x</script>%{title}', kind: 'html', fs: 999 }, { r: 9, c: 0, value: 'fora' }] }, 'x y': { cols: [{ w: 1 }], rows: [1], cells: [] }, semGrade: { cols: [], rows: [], cells: [] } };
  const R = va.sanitizeTbt(bad), t = R && R['ok-1']; return { ids: Object.keys(R || {}), name: t && t.name, cols: t && t.cols, rows: t && t.rows, cells: t && t.cells }; });
ok('P2 sanitização: id inválido e modelo sem grade descartados; texto sem < > " \'; unidades/limites corrigidos; célula fora da grade descartada', san.ids.join() === 'ok-1' && !/[<>]/.test(san.name) && san.cols[1].u === 'mm' && san.cols[1].w === 1000 && san.rows[1] === 0 && san.cells.length === 1 && san.cells[0].kind === 'text' && san.cells[0].fs === 40 && !/[<>]/.test(san.cells[0].value), san);
const mg = await p.evaluate(() => { const va = window.__va, cur = va.doc(), src = JSON.parse(va.serialize()); src.tbt['custom-2'].name = 'Outro conteúdo';
  const n0 = cur.sheets.length; va.mergeProject(JSON.stringify(src)); const d = va.doc(), news = d.sheets.slice(n0); return { tb: news.map(s => s.tb), name: d.tbt[news[0].tb] && d.tbt[news[0].tb].name, kept: d.tbt['custom-2'].name }; });
ok('P3 mesclar projeto com modelo de mesmo id e conteúdo diferente: renomeia o modelo importado, sem trocar o existente', mg.tb[0] === 'custom-2-2' && mg.name === 'Outro conteúdo' && mg.kept === 'Personalizado 2', mg);
const ex = await p.evaluate(() => { const va = window.__va, out = [];
  for (const m of ['inferior', 'lateral', 'logo']) for (const fmt of [{ size: 'A4', orient: 'retrato' }, { size: 'A0', orient: 'paisagem' }]) {
    const b = va.blankProject(); b.pdfFmt = fmt; b.project = 'Teste'; va.sheetModelApply(b, b.sheets[0], m); va.load(b); va.ui.sheet = va.doc().sheets[0].id;
    const sh = va.doc().sheets[0], svg = va.exportSheetSVG(), pl = va.planDocument(), pg = va.sheetPagePlan(pl.G, sh, 'fit'), M = va.sheetModel(sh), x = va.qetExportDoc().xml;
    out.push({ m, fmt: fmt.size, svg: svg.includes('stamp tpl') && svg.includes('Teste'), fits: M.W * pg.scale <= pl.G.W + .5 && M.H * pg.scale <= pl.G.H + .5, qet: /titleblocktemplate="default"/.test(x) }); }
  return out; });
ok('E1 3 modelos × A4/A0: SVG da folha traz o cartucho do modelo com valores resolvidos; PDF "Ajustar" cabe na página; .qet continua válido', ex.every(e => e.svg && e.fits && e.qet), ex);

ok('T4-B sem erros de página', errors.length === 0, errors.slice(0, 5));
await browser.close();
const nOk = results.filter(r => r[1]).length;
console.log(`Modelos de cartucho (T4-B): ${nOk}/${results.length} testes passaram`);
process.exit(nOk === results.length ? 0 : 1);
