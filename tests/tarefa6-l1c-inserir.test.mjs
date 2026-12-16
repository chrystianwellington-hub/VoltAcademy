// Tarefa 6 · Lote 1 · L1-C — inserir de novo o último símbolo (A), seletor de símbolos no cursor (Insert) e
// repetir o último comando (Enter), pelo registro de ações. Tudo pelo teclado/mouse reais do navegador.
// Uso: node scripts/build-standalone.mjs && node tests/tarefa6-l1c-inserir.test.mjs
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
  await p.goto(URL); await p.waitForFunction(() => window.__va && window.__va.pickerOpen);
  await p.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[1].build()); va.setView('diagram'); va.render(); });
  return p;
}
const st = p => p.evaluate(() => { const va = window.__va, d = va.doc(); return { n: d.comps.length, h: va.histIdx(), placing: va.ui.placing, mode: va.ui.mode, last: va.PK.last, tool: va.PK.tool, pop: !document.querySelector('#pkPop').hidden, ultimo: d.comps.at(-1) && { type: d.comps.at(-1).type, tag: d.comps.at(-1).tag, x: d.comps.at(-1).x, y: d.comps.at(-1).y } }; });

const p = await abrir();
await p.evaluate(() => { try { localStorage.removeItem('va.qet.recent'); localStorage.removeItem('va.qet.fav'); } catch (e) {} });
const box = await p.locator('#cv').boundingBox();
const mundo = (sx, sy) => p.evaluate(([x, y]) => { const svg = document.querySelector('#cv'), pt = svg.createSVGPoint(); pt.x = x; pt.y = y; const q = pt.matrixTransform(svg.getScreenCTM().inverse()), u = window.__va.ui; return [(q.x - u.px) / u.zoom, (q.y - u.py) / u.zoom]; }, [sx, sy]);

// C1 — sem nada inserido, A não faz nada (ação desabilitada)
{
  await p.mouse.move(box.x + 640, box.y + 360); await p.keyboard.press('a');
  const s = await st(p), en = await p.evaluate(() => window.__va.ACTIONS.find(a => a.id === 'sheet.insertlast').en());
  ok('C1 sem símbolo inserido e sem recentes, A não arma nada e "Inserir o último" fica desabilitado', !s.placing && s.last === null && en === false, { s, en });
}

// C2 — Insert abre o seletor no cursor; busca, setas e Enter inserem no ponto do cursor com TAG e um passo de desfazer
let ins;
{
  const sx = box.x + 700, sy = box.y + 420; await p.mouse.move(sx, sy); const w = await mundo(sx, sy);
  await p.keyboard.press('Insert'); await p.waitForSelector('#pkQ');
  const pos = await p.evaluate(() => { const r = document.querySelector('#pkPop').getBoundingClientRect(); return { x: r.left, y: r.top, foco: document.activeElement.id, vazio: document.querySelector('#pkL').textContent }; });
  await p.keyboard.type('bobina de contator'); await p.waitForTimeout(150);
  const lista = await p.evaluate(() => [...document.querySelectorAll('#pkL [data-pk]')].map(x => x.dataset.pk));
  const s0 = await st(p);
  await p.keyboard.press('Enter'); await p.waitForTimeout(300);
  const s1 = await st(p); ins = s1.ultimo;
  await p.evaluate(() => window.__va.undo()); const s2 = await st(p);
  await p.evaluate(() => window.__va.redo());
  ok('C2 Insert abre o seletor junto do cursor com a busca em foco; Enter insere a bobina no ponto do cursor com TAG automática; um Ctrl+Z desfaz',
    Math.abs(pos.x - sx) < 4 && Math.abs(pos.y - sy) < 4 && pos.foco === 'pkQ' && /Digite para buscar/.test(pos.vazio) && lista[0] === 'bobina'
    && s1.n === s0.n + 1 && s1.h === s0.h + 1 && ins.type === 'bobina' && /^K\d+$/.test(ins.tag) && Math.abs(ins.x - w[0]) <= 10 && Math.abs(ins.y - w[1]) <= 10 && !s1.pop && s1.last === 'bobina' && s2.n === s0.n,
    { pos, sx, sy, lista: lista.slice(0, 3), s0, s1, s2, w });
}

// C3 — A arma a inserção do último símbolo com o fantasma no cursor; cada clique insere com TAG nova; Esc sai
{
  await p.mouse.move(box.x + 520, box.y + 300); await p.keyboard.press('a');
  const a = await st(p), fant = await p.evaluate(() => !!window.__va.ui.cursor);
  await p.mouse.click(box.x + 520, box.y + 300); await p.waitForTimeout(80); const b1 = await st(p);
  await p.mouse.click(box.x + 600, box.y + 300); await p.waitForTimeout(80); const b2 = await st(p);
  await p.keyboard.press('Escape'); const c = await st(p);
  ok('C3 A arma "inserir bobina" com o fantasma no cursor; dois cliques = duas bobinas com TAGs novas, um passo de desfazer cada; Esc sai',
    a.placing === 'bobina' && fant && b1.n === a.n + 1 && b2.n === a.n + 2 && b1.h === a.h + 1 && b2.h === a.h + 2 && b1.ultimo.tag !== ins.tag && b2.ultimo.tag !== b1.ultimo.tag && b2.ultimo.type === 'bobina' && !c.placing,
    { a, b1: b1.ultimo, b2: b2.ultimo, c: c.placing });
}

// C4 — Enter repete o último comando: inserção, e depois a ferramenta fio
{
  await p.mouse.move(box.x + 560, box.y + 340); await p.keyboard.press('Enter'); const r1 = await st(p);
  await p.keyboard.press('Escape'); await p.keyboard.press('w'); const wv = await st(p); await p.keyboard.press('Escape');
  await p.evaluate(() => { window.__va.ui.mode = 'select'; window.__va.render(); });
  await p.keyboard.press('Enter'); const r2 = await st(p);
  await p.keyboard.press('Escape'); await p.evaluate(() => { window.__va.ui.mode = 'select'; window.__va.render(); });
  ok('C4 Enter depois de sair repete a última inserção (bobina); depois de usar a ferramenta fio, Enter volta à ferramenta fio',
    r1.placing === 'bobina' && wv.mode === 'wire' && r2.mode === 'wire' && !r2.placing && JSON.stringify(r2.tool) === '{"kind":"mode","mode":"wire"}', { r1: [r1.placing, r1.tool], wv: wv.mode, r2: [r2.mode, r2.tool] });
}

// C5 — o seletor busca e insere símbolo da coleção QElectroTech; Esc fecha sem inserir; clique fora fecha
{
  const sx = box.x + 820, sy = box.y + 260; await p.mouse.move(sx, sy); await p.keyboard.press('Insert'); await p.waitForSelector('#pkQ');
  await p.keyboard.type('thru left'); await p.waitForFunction(() => document.querySelector('#pkL [data-pk^="qet~"]'), null, { timeout: 15000 });
  const s0 = await st(p); await p.click('#pkL [data-pk^="qet~"]'); await p.waitForFunction(n => window.__va.doc().comps.length === n + 1, s0.n, { timeout: 15000 }); const s1 = await st(p);
  await p.keyboard.press('Insert'); await p.waitForSelector('#pkQ'); await p.keyboard.press('Escape'); const s2 = await st(p);
  await p.keyboard.press('Insert'); await p.waitForSelector('#pkQ'); await p.mouse.click(box.x + 200, box.y + 650); const s3 = await st(p);
  ok('C5 o seletor acha e insere um símbolo da coleção (Thru left) no cursor; Esc e clique fora fecham sem inserir',
    /^qet~/.test(s1.ultimo.type) && s1.n === s0.n + 1 && s1.h === s0.h + 1 && !s1.pop && !s2.pop && s2.n === s1.n && !s3.pop && s3.n === s1.n, { s0: s0.n, s1: s1.ultimo, s2: [s2.pop, s2.n], s3: [s3.pop, s3.n] });
  await p.keyboard.press('Escape'); await p.evaluate(() => { const va = window.__va; va.ui.mode = 'select'; va.ui.placing = null; va.ui.sel = null; va.ui.multi = new Set(); va.render(); });
}

// C6 — teclas ignoradas: simulação, campo de texto em foco, diálogo aberto, botão focado; Ctrl+A continua selecionando tudo
{
  const n0 = (await st(p)).n;
  await p.evaluate(() => window.__va.startSim()); await p.mouse.move(box.x + 600, box.y + 300);
  for (const k of ['a', 'Insert', 'Enter']) await p.keyboard.press(k);
  const sim = await st(p); await p.evaluate(() => window.__va.stopSim());
  await p.evaluate(() => { const i = document.createElement('input'); i.id = 'tmpTxt'; i.style.cssText = 'position:fixed;left:10px;top:10px;z-index:99'; document.body.appendChild(i); i.focus(); }); await p.keyboard.type('a'); await p.keyboard.press('Insert'); await p.keyboard.press('Enter'); const txt = await st(p); await p.evaluate(() => document.querySelector('#tmpTxt').remove());
  await p.evaluate(() => window.__va.projectPropsDialog()); await p.keyboard.press('Insert'); const mod = await st(p); await p.evaluate(() => window.__va.closeModal());
  await p.evaluate(() => { const va = window.__va; va.ui.mode = 'select'; va.ui.placing = null; va.render(); });
  await p.focus('#bUndo'); await p.keyboard.press('Enter'); const btn = await st(p); await p.evaluate(() => document.activeElement.blur());
  await p.evaluate(() => { const va = window.__va; va.ui.placing = null; va.ui.mode = 'select'; va.render(); });
  await p.mouse.move(box.x + 600, box.y + 300); await p.keyboard.press('Control+a'); const all = await p.evaluate(() => ({ multi: window.__va.ui.multi.size, placing: window.__va.ui.placing }));
  await p.evaluate(() => { const va = window.__va; va.ui.multi = new Set(); va.ui.sel = null; va.render(); });
  ok('C6 ignoradas durante a simulação, com campo de texto em foco, com diálogo aberto e com Enter num botão; Ctrl+A segue "selecionar tudo"',
    !sim.placing && !sim.pop && sim.n === n0 && !txt.placing && !txt.pop && !mod.pop && !btn.placing && btn.mode === 'select' && all.multi > 1 && !all.placing,
    { sim: [sim.placing, sim.pop, sim.n, n0], txt: [txt.placing, txt.pop], mod: mod.pop, btn: [btn.placing, btn.mode], all });
}

// C7 — registro de ações, menu de contexto e tabela de atalhos
{
  const R = await p.evaluate(() => { const va = window.__va, A = id => va.ACTIONS.find(a => a.id === id);
    return { acts: ['sheet.insertlast', 'sheet.picker', 'sheet.repeat'].map(id => A(id) && [A(id).qet, A(id).key, A(id).ctx.join()]), keys: va.ACTION_KEYS, atalhos: va.WS_KEYS.some(([k]) => k === 'A · Insert · Enter') }; });
  const [sx, sy] = await p.evaluate(b => { for (let y = b.y + 120; y < b.y + b.height - 60; y += 23) for (let x = b.x + 120; x < b.x + b.width - 120; x += 29) {   // ponto vazio da folha (sem componente/condutor por perto)
    const ok = [[0, 0], [12, 0], [-12, 0], [0, 12], [0, -12]].every(([dx, dy]) => { const e = document.elementFromPoint(x + dx, y + dy); return e && e.closest('#cv') && !e.closest('[data-comp],[data-wire],[data-term]'); }); if (ok) return [x, y]; } return [b.x + 760, b.y + 480]; }, box);
  await p.evaluate(() => { const va = window.__va; va.ui.sel = null; va.ui.multi = new Set(); va.render(); });
  await p.waitForFunction(() => performance.now() - (window.__va.ui.placeCancelT || 0) > 900);   // o app ignora o botão direito por 800 ms depois de cancelar uma inserção
  await p.mouse.click(sx, sy, { button: 'right' }); await p.waitForSelector('#ctxMenu:not([hidden])', { timeout: 5000 }).catch(async () => console.log('DIAG', JSON.stringify(await p.evaluate(([x, y]) => { const va = window.__va, e = document.elementFromPoint(x, y); return { view: va.ui.view, v3: va.ui.v3on, modal: document.querySelector('#modal').hidden, sim: va.sim.running, cancelAge: performance.now() - (va.ui.placeCancelT || 0), el: e && (e.id || e.tagName) + '.' + (e.getAttribute('class') || ''), ctx: document.querySelector('#ctxMenu').hidden }; }, [sx, sy]))));
  const menu = await p.evaluate(() => [...document.querySelectorAll('#ctxMenu [data-cm]')].map(b => [b.dataset.cm, b.textContent, b.disabled]));
  const w = await mundo(sx, sy); await p.click('#ctxMenu [data-cm="sheet.picker"]'); await p.waitForSelector('#pkQ');
  const at = await p.evaluate(() => window.__va.PK.at); await p.keyboard.press('Escape');
  const mi = id => menu.find(m => m[0] === id);
  ok('C7 registro com insert_last_element (A), show_element_picker (Insert) e repeat_last_command (Enter); menu de contexto da folha mostra as três; "Inserir símbolo aqui" usa o ponto do clique; atalhos documentados',
    JSON.stringify(R.acts) === JSON.stringify([['diagrameditor.insert_last_element', 'A', 'sheet'], ['diagrameditor.show_element_picker', 'Insert', 'sheet'], ['diagrameditor.repeat_last_command', 'Enter', 'sheet']])
    && R.keys.a === 'sheet.insertlast' && R.keys.Insert === 'sheet.picker' && R.keys.Enter === 'sheet.repeat' && R.atalhos
    && mi('sheet.insertlast') && /Inserir de novo: /.test(mi('sheet.insertlast')[1]) && !mi('sheet.insertlast')[2] && mi('sheet.picker') && mi('sheet.repeat') && Math.abs(at[0] - w[0]) <= 40 && Math.abs(at[1] - w[1]) <= 40,
    { R, menu: menu.slice(0, 5), at, w });
}

// C8 — em outra sessão (página nova), A usa o último símbolo dos recentes; o projeto não guarda nada novo
{
  const q = await abrir(); const s0 = await q.evaluate(() => window.__va.serialize());
  const b2 = await q.locator('#cv').boundingBox(); await q.mouse.move(b2.x + 600, b2.y + 300); await q.keyboard.press('a'); await q.waitForFunction(() => window.__va.ui.placing, null, { timeout: 15000 }).catch(() => {});
  const r = await q.evaluate(() => ({ placing: window.__va.ui.placing, rec: window.__va.QetPrefs.get('recent')[0], same: true }));
  await q.keyboard.press('Escape'); const s1 = await q.evaluate(() => window.__va.serialize());
  ok('C8 página nova: A arma o último símbolo gravado nos recentes; armar e sair não altera o projeto (formato inalterado)', r.placing && r.placing === r.rec && s0 === s1, r);
  await q.close();
}

ok('L1-C sem erros de página', errors.length === 0, errors.slice(0, 5));
await browser.close();
const nOk = results.filter(r => r[1]).length;
console.log(`Inserir último/seletor/repetir (L1-C): ${nOk}/${results.length} testes passaram`);
process.exit(nOk === results.length ? 0 : 1);
