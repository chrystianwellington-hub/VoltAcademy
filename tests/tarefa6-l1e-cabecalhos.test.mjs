// Tarefa 6 · Lote 1 · L1-E — cabeçalhos de colunas/linhas fixos ao rolar e limites das células (preferências de
// exibição só na tela: não entram no projeto, no SVG, no PDF, na imagem nem na impressão).
// Uso: node scripts/build-standalone.mjs && node tests/tarefa6-l1e-cabecalhos.test.mjs
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..');
const results = [];
const ok = (name, pass, obs) => { results.push([name, !!pass]); console.log(`${pass ? 'OK   ' : 'FALHA'} ${name}${pass || obs === undefined ? '' : '  · ' + JSON.stringify(obs).slice(0, 900)}`); };
const errors = [];
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const URL = pathToFileURL(join(root, 'dist/VoltAcademy-Comandos-Eletricos.html')).href;

async function abrir() {
  const p = await ctx.newPage(); p.on('pageerror', e => errors.push(e.message));
  await p.goto(URL); await p.waitForFunction(() => window.__va && window.__va.viewPref);
  await p.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[1].build()); va.setView('diagram'); va.render(); va.render(); });
  await p.waitForTimeout(100); await p.click('#bFit');
  return p;
}
const menu = async (p, k) => { await p.click('#bMenu'); await p.waitForSelector('#gMenu:not([hidden])'); const chk = await p.getAttribute(`#gMenu [data-gm="${k}"]`, 'aria-checked'); await p.click(`#gMenu [data-gm="${k}"]`); return chk; };
const estado = p => p.evaluate(() => { const va = window.__va, sh = va.doc().sheets.find(s => s.id === va.ui.sheet), M = va.sheetModel(sh), d = document.querySelector('#world .cellln path');
  return { linhas: !!d, d: d && d.getAttribute('d'), M: { x0: M.x0, y0: M.y0, x1: M.x1, y1: M.y1, cols: M.cols, rows: M.rows, cw: M.cw, rh: M.rh }, stk: [...document.querySelectorAll('#world .stkrul[data-axis]')].map(g => g.dataset.axis).join(),
    prefs: JSON.parse(localStorage.getItem('va.ws.prefs') || '{}') }; });

let p = await abrir();
await p.evaluate(() => { const o = JSON.parse(localStorage.getItem('va.ws.prefs') || '{}'); delete o.cellRul; delete o.cellLines; localStorage.setItem('va.ws.prefs', JSON.stringify(o)); window.__va.render(); });

// E1 — desligado por padrão
{
  await p.click('#bMenu'); await p.waitForSelector('#gMenu:not([hidden])');
  const m = await p.evaluate(() => ['view.cellrul', 'view.celllines'].map(k => { const b = document.querySelector(`#gMenu [data-gm="${k}"]`); return b && [b.textContent, b.getAttribute('aria-checked'), b.closest('.mg').getAttribute('aria-label')]; }));
  await p.keyboard.press('Escape'); const s = await estado(p);
  ok('E1 menu Exibir tem "Manter cabeçalhos visíveis" e "Mostrar limites das células", desligados por padrão; nada desenhado',
    m.every(x => x && x[1] === 'false' && x[2] === 'Exibir') && /Manter cabeçalhos visíveis/.test(m[0][0]) && /Mostrar limites das células/.test(m[1][0]) && !s.linhas && s.stk === '', { m, s });
}

const antes = await p.evaluate(() => { const va = window.__va, d = va.doc(); return { ser: va.serialize(), refs: d.comps.map(c => [c.id, va.gridLoc(c)]), svg: va.exportSheetSVG(), hist: va.histIdx() }; });

// E2 — limites das células: uma linha por divisão de coluna e de linha, nas posições da grade da moldura
{
  const chk = await menu(p, 'view.celllines'); await p.waitForTimeout(80); const s = await estado(p);
  const segs = (s.d || '').match(/M[^M]+/g) || [], vs = segs.filter(x => /V/.test(x)).map(x => +x.slice(1).split(' ')[0]), hs = segs.filter(x => /H/.test(x)).map(x => +x.match(/^M[\d.]+ ([\d.]+)H/)[1]);
  const M = s.M, okV = vs.length === M.cols - 1 && vs.every((x, i) => Math.abs(x - (M.x0 + (i + 1) * M.cw)) < 0.02), okH = hs.length === M.rows - 1 && hs.every((y, i) => Math.abs(y - (M.y0 + (i + 1) * M.rh)) < 0.02);
  const pe = await p.evaluate(() => getComputedStyle(document.querySelector('#world .cellln')).pointerEvents);
  ok('E2 "Mostrar limites das células" desenha uma linha em cada divisão de coluna e de linha da moldura, sem capturar o mouse; preferência local ligada',
    chk === 'false' && okV && okH && pe === 'none' && s.prefs.cellLines === true, { chk, n: [vs.length, hs.length], M, pe, prefs: s.prefs });
}

// E3 — cabeçalhos fixos: com a régua visível nada muda; ao ampliar e rolar, as faixas mostram números/letras alinhados às colunas/linhas
let E3;
{
  await menu(p, 'view.cellrul'); await p.waitForTimeout(80); const s0 = await estado(p);
  const box = await p.locator('#cv').boundingBox();
  await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  for (let i = 0; i < 8; i++) { await p.mouse.wheel(0, -120); await p.waitForTimeout(30); }
  await p.waitForTimeout(100);
  E3 = await p.evaluate(() => { const va = window.__va, u = va.ui, sh = va.doc().sheets.find(s => s.id === u.sheet), M = va.sheetModel(sh), z = u.zoom;
    const cols = [...document.querySelectorAll('#world .stkrul[data-axis="h"] text')].map(t => [+t.dataset.col, +t.getAttribute('x'), +t.getAttribute('y')]);
    const rows = [...document.querySelectorAll('#world .stkrul[data-axis="v"] text')].map(t => [t.dataset.row, +t.getAttribute('x'), +t.getAttribute('y')]);
    const W = document.querySelector('#cv').clientWidth, H = document.querySelector('#cv').clientHeight;
    const colOk = cols.every(([c, x]) => { const a = u.px + (M.x0 + (c - 1) * M.cw) * z, b = a + M.cw * z; return x >= Math.max(a, 0) - 0.5 && x <= Math.min(b, W) + 0.5; });
    const rowOk = rows.every(([r, , y]) => { const idx = r.length === 1 ? r.charCodeAt(0) - 65 : r.charCodeAt(1) - 39; const a = u.py + (M.y0 + idx * M.rh) * z, b = a + M.rh * z; return y - 4 >= Math.max(a, 0) - 0.5 && y - 4 <= Math.min(b, H) + 0.5; });
    // coluna/linha sob o centro da tela = rótulo mais próximo do centro
    const cx = W / 2, cy = H / 2, colC = M.colAt((cx - u.px) / z), rowC = M.rowAt((cy - u.py) / z);
    return { zoom: z, rulTop: u.py + (M.y0 - 20) * z, cols, rows, colOk, rowOk, colC, rowC, temColC: cols.some(c => c[0] === colC), temRowC: rows.some(r => r[0] === String.fromCharCode(65 + rowC)) }; });
  const s1 = await estado(p);
  ok('E3 "Manter cabeçalhos visíveis": com a régua da folha visível não aparece faixa; ampliado (régua fora da tela) aparecem faixas de colunas e linhas na borda, com números/letras dentro das colunas/linhas reais e a coluna/linha do centro da tela',
    s0.stk === '' && s1.stk === 'h,v' && E3.rulTop < 0 && E3.cols.length >= 1 && E3.rows.length >= 1 && E3.colOk && E3.rowOk && E3.temColC && E3.temRowC && E3.cols.every(c => c[2] < 18), { s0: s0.stk, s1: s1.stk, E3 });
}

// E4 — rolar (arrastar com o botão do meio) mantém as faixas e atualiza os números
{
  const box = await p.locator('#cv').boundingBox(), before = E3.cols.map(c => c[0]).join();
  await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await p.mouse.down({ button: 'middle' }); await p.mouse.move(box.x + box.width / 2 - 500, box.y + box.height / 2 - 200, { steps: 6 }); await p.mouse.up({ button: 'middle' });
  await p.waitForTimeout(80);
  const r = await p.evaluate(() => ({ stk: [...document.querySelectorAll('#world .stkrul[data-axis]')].map(g => g.dataset.axis).join(), cols: [...document.querySelectorAll('#world .stkrul[data-axis="h"] text')].map(t => t.dataset.col).join(), px: window.__va.ui.px }));
  ok('E4 ao rolar a folha as faixas continuam na borda e os números acompanham as colunas visíveis', r.stk === 'h,v' && r.cols !== before && r.cols.length > 0, { before, r });
}

// E5 — só na tela: projeto, histórico, referências, SVG, PDF, imagem e impressão iguais
{
  const depois = await p.evaluate(async () => { const va = window.__va, d = va.doc(), sh = d.sheets.find(s => s.id === va.ui.sheet);
    const pdf = va.sheetOutPages(sh, va.pdfCfg(), {}).map(x => typeof x === 'string' ? x : JSON.stringify(x)).join('');
    const img = await va.sheetImage(sh.id, { fmt: 'png', scale: 1 }).catch(e => 'erro ' + e.message);
    return { ser: va.serialize(), refs: d.comps.map(c => [c.id, va.gridLoc(c)]), svg: va.exportSheetSVG(), hist: va.histIdx(), pdf: /cellln|stkrul/.test(pdf), print: /cellln|stkrul/.test(va.printSheetsHTML()), img: !!img && !(typeof img === 'string' && /^erro/.test(img)) }; });
  ok('E5 só na tela: arquivo do projeto, histórico e referências (folha.coluna+linha) iguais; SVG idêntico; PDF e impressão sem as linhas/faixas; imagem gerada',
    depois.ser === antes.ser && depois.hist === antes.hist && JSON.stringify(depois.refs) === JSON.stringify(antes.refs) && depois.svg === antes.svg && !/cellln|stkrul/.test(depois.svg) && !depois.pdf && !depois.print && depois.img, { ...depois, ser: depois.ser === antes.ser, svg: depois.svg === antes.svg, refs: undefined });
}

// E6 — registro de ações (ids QET), menu de contexto da folha e persistência após recarregar
{
  const reg = await p.evaluate(() => { const va = window.__va, A = id => va.ACTIONS.find(a => a.id === id); return ['view.cellrul', 'view.celllines'].map(id => A(id) && [A(id).qet, A(id).ctx.join(), A(id).key]); });
  await p.close(); p = await abrir(); await p.waitForTimeout(100);
  const s = await estado(p);
  const box = await p.locator('#cv').boundingBox(), pt = [box.x + box.width * 0.04, box.y + box.height * 0.5];   // margem da folha: área vazia
  await p.waitForTimeout(900); await p.mouse.click(pt[0], pt[1], { button: 'right' }); await p.waitForTimeout(80);
  const cm = await p.evaluate(() => { const m = document.querySelector('#ctxMenu'); return { open: !m.hidden, it: [...m.querySelectorAll('[data-cm]')].filter(b => /^view\.cell/.test(b.dataset.cm)).map(b => b.dataset.cm + ':' + b.textContent) }; });
  if (cm.open) await p.click('#ctxMenu [data-cm="view.celllines"]'); await p.waitForTimeout(80);
  const s2 = await estado(p);
  ok('E6 ações view.cellrul/view.celllines no registro (ids QET cell_rulers/cell_lines, sem tecla); após recarregar as preferências continuam; menu de contexto da folha alterna os limites',
    JSON.stringify(reg) === JSON.stringify([['diagrameditor.cell_rulers', 'sheet', ''], ['diagrameditor.cell_lines', 'sheet', '']]) && s.linhas && s.prefs.cellRul === true && cm.open && cm.it.length === 2 && /Ocultar limites das células/.test(cm.it.join()) && !s2.linhas && s2.prefs.cellLines === false, { reg, s: { linhas: s.linhas, prefs: s.prefs }, cm, s2: s2.prefs });
}

// E7 — folha com régua oculta: sem faixa naquele eixo; desligar pelo menu remove tudo
{
  const r = await p.evaluate(() => { const va = window.__va, sh = va.doc().sheets.find(s => s.id === va.ui.sheet); sh.noRulH = true; va.ui.zoom = 3; va.ui.px = -2000; va.ui.py = -1200; va.render();
    const a = [...document.querySelectorAll('#world .stkrul[data-axis]')].map(g => g.dataset.axis).join(); delete sh.noRulH; va.render(); return a; });
  await menu(p, 'view.cellrul'); await p.waitForTimeout(80); const s = await estado(p);
  ok('E7 folha com a régua horizontal oculta não ganha faixa de colunas (só a de linhas); desligar pelo menu remove as faixas',
    r === 'v' && s.stk === '' && s.prefs.cellRul === false, { r, s: s.stk, prefs: s.prefs });
}

ok('E8 sem erros de página', errors.length === 0, errors.slice(0, 5));
await p.evaluate(() => { const o = JSON.parse(localStorage.getItem('va.ws.prefs') || '{}'); delete o.cellRul; delete o.cellLines; localStorage.setItem('va.ws.prefs', JSON.stringify(o)); });
await browser.close();
const bad = results.filter(r => !r[1]).length;
console.log(`\nL1-E cabeçalhos fixos e limites das células: ${results.length - bad}/${results.length} aprovados`);
process.exit(bad ? 1 : 0);
