// Tarefa 4 · fase T4-D — editor de cartucho: operações de grade, histórico, área de transferência, logotipos, salvar/abrir, atalhos.
// Uso: node scripts/build-standalone.mjs && node tests/tarefa4d-editor-cartucho.test.mjs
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
await p.waitForFunction(() => window.__va && window.__va.EXAMPLES && window.__va.tbeOpen);
const results = [];
const ok = (name, pass, obs) => { results.push([name, !!pass]); console.log(`${pass ? 'OK   ' : 'FALHA'} ${name}${pass || obs === undefined ? '' : '  · ' + JSON.stringify(obs).slice(0, 900)}`); };
const exIdx = await p.evaluate(() => window.__va.EXAMPLES.findIndex(e => e.build().comps.length >= 6));
const load = model => p.evaluate(([i, m]) => { const va = window.__va, d = va.EXAMPLES[i].build(); d.meta = { client: 'Indústria ACME', plant: 'P1' }; d.company = 'Volt Ltda'; if (m) va.sheetModelApply(d, d.sheets[0], m); va.load(d); va.setView('diagram'); va.ui.sheet = va.doc().sheets[0].id; va.render(); }, [exIdx, model]);
const st = () => p.evaluate(() => { const E = window.__va.tbeState(); return E && { id: E.id, sel: E.sel, rows: E.T.rows.length, cols: E.T.cols.length, cells: E.T.cells.length, hist: E.hist.length, fut: E.fut.length, dirty: E.dirty, name: E.T.name }; });
const cellIdx = (r, c) => p.evaluate(([r, c]) => { const T = window.__va.tbeState().T; return T.cells.findIndex(x => x.r === r && x.c === c); }, [r, c]);
const clickCell = async (r, c, shift) => { const i = await cellIdx(r, c); await p.click(`#tbeCanvas [data-cell="${i}"]`, { modifiers: shift ? ['Shift'] : [], force: true }); };

// ---------- operações puras (invariante: cada posição coberta por exatamente uma célula) ----------
const ops = await p.evaluate(() => {
  const va = window.__va, cov = T => { const g = T.rows.map(() => T.cols.map(() => 0)); for (const c of T.cells) for (let r = c.r; r < c.r + c.rs; r++) for (let k = c.c; k < c.c + c.cs; k++) { if (!g[r] || g[r][k] === undefined) return false; g[r][k]++; } return g.every(r => r.every(v => v === 1)); };
  const base = () => va.tbNormalize(JSON.parse(JSON.stringify(va.TB_BUILTIN['va-padrao'])));
  const out = { base: cov(base()) };
  let R = va.tbInsRow(base(), 1); out.ins = R.T.rows.length === 3 && cov(R.T) && R.T.cells.find(c => c.kind === 'logo').rs === 3;   // logo de 2 linhas atravessa a inserção → 3 linhas
  R = va.tbDelRow(base(), 0); out.del = R.T.rows.length === 1 && cov(R.T) && R.T.cells.find(c => c.kind === 'logo').rs === 1 && R.T.cells.some(c => c.value === '%{title}');
  R = va.tbInsCol(base(), 2); out.insc = R.T.cols.length === 5 && cov(R.T) && R.T.cols[2].u === 'mm';
  R = va.tbDelCol(base(), 0); out.delc = R.T.cols.length === 3 && cov(R.T) && !R.T.cells.some(c => c.kind === 'logo');
  out.lastRow = !!va.tbDelRow(va.tbNormalize({ name: 'x', cols: [{ w: 10, u: 'mm' }], rows: [5], cells: [] }), 0).err;
  const big = va.tbNormalize({ name: 'x', cols: [{ w: 10, u: 'mm' }], rows: Array(va.TB_MAXR).fill(5), cells: [] }); out.limit = !!va.tbInsRow(big, 0).err;
  R = va.tbMerge(base(), { r0: 0, c0: 2, r1: 1, c1: 3 }); out.merge = cov(R.T) && R.T.cells.length === 4 && R.T.cells.some(c => c.r === 0 && c.c === 2 && c.rs === 2 && c.cs === 2 && c.value === '%{author}');
  const S = va.tbSplit(R.T, { r0: 0, c0: 2, r1: 0, c1: 2 }); out.split = cov(S.T) && S.T.cells.length === 7;
  out.expand = JSON.stringify(va.tbExpand(base(), { r0: 1, c0: 0, r1: 1, c1: 1 })) === JSON.stringify({ r0: 0, c0: 0, r1: 1, c1: 1 });   // logo mesclado puxa a linha de cima
  // fuzz determinístico: 300 operações aleatórias mantêm a grade íntegra e dentro dos limites
  let T = base(), seed = 7, bad = 0; const rnd = n => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % n; };
  for (let i = 0; i < 300; i++) { const s = va.tbExpand(T, { r0: rnd(T.rows.length), c0: rnd(T.cols.length), r1: rnd(T.rows.length), c1: rnd(T.cols.length) }), C = JSON.parse(JSON.stringify(T));
    const f = [() => va.tbInsRow(C, rnd(C.rows.length + 1)), () => va.tbDelRow(C, s.r0, s.r1), () => va.tbInsCol(C, rnd(C.cols.length + 1)), () => va.tbDelCol(C, s.c0, s.c1), () => va.tbMerge(C, s), () => va.tbSplit(C, s), () => va.tbClear(C, s)][rnd(7)]();
    if (!f.err) T = f.T; if (!cov(T) || T.rows.length > va.TB_MAXR || T.cols.length > 20 || T.cells.length > 120) bad++; }
  out.fuzz = bad === 0;
  const cp = va.tbCopy(base(), { r0: 0, c0: 1, r1: 0, c1: 1 }), P = va.tbPaste(base(), { r0: 0, c0: 3, r1: 1, c1: 3 }, cp);
  out.paste = P.n === 2 && P.T.cells.filter(c => c.c === 3).every(c => c.value === '%{projecttitle}' && c.label === 'PROJETO') && P.T.cols.length === 4;
  out.clear = va.tbClear(base(), { r0: 0, c0: 1, r1: 1, c1: 1 }).T.cells.filter(c => c.c === 1).every(c => c.kind === 'empty' && !c.value);
  return out; });
ok('O1 inserir/remover linhas e colunas mantém a grade coberta e ajusta células mescladas que atravessam', ops.base && ops.ins && ops.del && ops.insc && ops.delc, ops);
ok('O2 limites: não remove a última linha e não passa do limite de linhas (40 desde a T4-E)', ops.lastRow && ops.limit, ops);
ok('O3 mesclar guarda o conteúdo da primeira célula preenchida; dividir restaura células unitárias; seleção não corta mesclagem', ops.merge && ops.split && ops.expand, ops);
ok('O4 300 operações aleatórias: grade sempre íntegra e dentro dos limites', ops.fuzz, ops);
ok('O5 copiar/colar e limpar mexem só no conteúdo (estrutura intacta)', ops.paste && ops.clear, ops);

// ---------- logotipos do modelo: saneamento e desenho ----------
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const lg = await p.evaluate(PNG => { const va = window.__va, T = JSON.parse(JSON.stringify(va.TB_BUILTIN['va-logo']));
  T.logos = JSON.parse(`{"marca":"${PNG}","__proto__":"${PNG}","mau":"javascript:alert(1)","toString":"${PNG}"}`); T.cells[0].logo = 'marca'; T.cells[1].logo = 'marca';
  const S = va.sanitizeTpl(T), d = va.doc(), sh = { ...d.sheets[0] }, svg = va.tbRenderSVG(d, sh, S, [0, 0, 600, 100]);
  const Z = va.sanitizeTpl({ ...T, logos: undefined }); Z.cells[0].logo = 'toString';
  return { names: Object.keys(S.logos).sort().join(','), proto: Object.getPrototypeOf(S.logos) === Object.prototype, cell0: S.cells[0].logo, cell1: 'logo' in S.cells[1], img: svg.includes(PNG), fallback: !va.tbRenderSVG(d, sh, Z, [0, 0, 600, 100]).includes('function') }; }, PNG);
ok('G1 logotipos do modelo: só imagens seguras e nomes válidos; célula de texto não guarda logotipo; o cartucho desenha a imagem do modelo', lg.names === 'marca,toString' && lg.proto && lg.cell0 === 'marca' && !lg.cell1 && lg.img && lg.fallback, lg);

// ---------- editor na interface ----------
await load('personalizado');
const before = await p.evaluate(() => window.__va.serialize());
ok('A1 entradas: botão no painel Folha atual e ação registrada', await p.evaluate(() => !!document.querySelector('#e7sTbEd') && !!window.__va.ACTIONS.find(a => a.id === 'sheet.tbedit')));
await p.evaluate(() => window.__va.runAction('sheet.tbedit')); await p.waitForSelector('#tbeCanvas svg [data-cell]');
const s0 = await st();
ok('A2 abre o modelo da folha (do projeto) em grade, com a primeira célula selecionada', /^custom-/.test(s0.id) && s0.cells === 7 && s0.rows === 2 && s0.cols === 4, s0);
await clickCell(0, 2); await clickCell(1, 3, true);
const s1 = await st();
ok('E1 clique seleciona; Shift+clique estende a seleção retangular', JSON.stringify(s1.sel) === JSON.stringify({ r0: 0, c0: 2, r1: 1, c1: 3 }), s1);
await p.click('#tbeRoot [data-tbe="merge"]');
const s2 = await st();
ok('E2 Mesclar pelo botão: 4 células viram 1 (7 → 4), histórico com 1 passo', s2.cells === 4 && s2.hist === 1 && s2.dirty, s2);
await p.focus('#tbeCanvas'); await p.keyboard.press('Control+z');
const s3 = await st(); await p.keyboard.press('Control+y'); const s4 = await st();
ok('E3 Ctrl+Z / Ctrl+Y no editor desfazem e refazem a mesclagem', s3.cells === 7 && s3.fut === 1 && s4.cells === 4, { s3, s4 });
const projSame = await p.evaluate(b => window.__va.serialize() === b, before);
ok('E4 nada muda no projeto enquanto não salvar (atalhos não vazam para o diagrama)', projSame);
await clickCell(0, 1);
await p.click('#tbeValue'); await p.keyboard.press('End'); await p.keyboard.type(' — rev');
const s5 = await st(), live = await p.evaluate(() => document.querySelector('#tbeCanvas svg').textContent);
ok('E5 digitar no valor atualiza a grade ao vivo e conta como um só passo de histórico', s5.hist === s4.hist + 1 && /— rev/.test(live), { s5, live: live.slice(0, 200) });
await p.selectOption('#tbeVar', 'client');
const v1 = await p.evaluate(() => { const E = window.__va.tbeState(); return window.__va.tbCellAt(E.T, 0, 1).value; });
ok('E6 inserir variável coloca %{client} no ponto do cursor do valor', /%\{client\}$/.test(v1), v1);
await p.click('#tbeRoot [data-tbe="rowBelow"]'); await p.click('#tbeRoot [data-tbe="colRight"]');
const s6 = await st();
await p.fill('#tbeRowH', '7'); await p.locator('#tbeRowH').blur();
const rh = await p.evaluate(() => { const E = window.__va.tbeState(); return E.T.rows[E.sel.r0]; });
ok('E7 + linha abaixo, + coluna à direita e altura da linha editável', s6.rows === 3 && s6.cols === 5 && rh === 7, { s6, rh });
await p.evaluate(() => { const T = window.__va.tbeState().T; T.cells.find(c => c.r === 2 && c.c === 1).value = 'Um texto bem comprido que não cabe de jeito nenhum nesta célula do cartucho %{naoexiste}'; });
await clickCell(2, 1);
const ck = await p.evaluate(() => document.querySelector('#tbeCheck').textContent);
ok('E8 verificação avisa texto cortado e variável sem valor', /cortado/.test(ck) && /naoexiste/.test(ck), ck);
await p.click('#tbeRoot [data-tbe="real"]');
const zr = await p.evaluate(() => document.querySelector('#tbeCanvas svg').style.width);
await p.click('#tbeRoot [data-tbe="zoomIn"]'); const zi = await p.evaluate(() => [window.__va.tbeState().zoom, document.querySelector('#tbeZoomLbl').textContent]);
await p.click('#tbeRoot [data-tbe="fit"]'); const zf = await p.evaluate(() => document.querySelector('#tbeCanvas svg').style.width);
ok('Z1 zoom: escala real em mm, aumentar em %, enquadrar ajusta à janela', /mm$/.test(zr) && typeof zi[0] === 'number' && /%$/.test(zi[1]) && zf === '100%', { zr, zi, zf });

// guarda de alterações não salvas
await p.focus('#tbeCanvas'); await p.keyboard.press('Escape'); await p.waitForTimeout(250);
const g1 = await p.evaluate(() => ({ open: !document.querySelector('#modal').hidden, msg: document.querySelector('#tbeMsg').textContent }));
ok('D1 Esc com alterações não salvas não fecha: avisa e pede para repetir', g1.open && /não salvas/.test(g1.msg), g1);

// salvar (Ctrl+S salva o modelo, não o arquivo do projeto)
const tbBefore = await p.evaluate(() => JSON.stringify(window.__va.doc().tbt));
await p.focus('#tbeCanvas'); await p.keyboard.press('Control+s'); await p.waitForTimeout(200);
const sv = await p.evaluate(() => { const va = window.__va, d = va.doc(), sh = d.sheets[0], E = va.tbeState(), T = d.tbt[sh.tb]; return { id: sh.tb, eid: E.id, dirty: E.dirty, rows: T.rows.length, cols: T.cols.length, frame: (f => /— rev/.test(f) && !f.includes('%{client}') && /Ind/.test(f))(va.frameSVG(d, sh)), open: !document.querySelector('#modal').hidden }; });
ok('S1 Ctrl+S salva o modelo no projeto e a folha passa a mostrar o novo cartucho (variável do cliente resolvida)', sv.id === sv.eid && !sv.dirty && sv.rows === 3 && sv.cols === 5 && sv.frame && sv.open, sv);
await p.click('#tbeRoot [data-tbe="close"]'); await p.waitForTimeout(250);
await p.evaluate(() => window.__va.undo());
const un = await p.evaluate(() => JSON.stringify(window.__va.doc().tbt));
ok('S2 um único Ctrl+Z do projeto desfaz o salvamento do modelo', un === tbBefore);
await p.evaluate(() => window.__va.redo());
const rt = await p.evaluate(() => { const va = window.__va, j = JSON.parse(va.serialize()); va.load(j); const d = va.doc(), sh = d.sheets[0]; return { v: j.version, kind: j.kind, rows: d.tbt[sh.tb].rows.length }; });
ok('S3 salvar/reabrir o projeto mantém o modelo editado; formato kind/version 6', rt.v === 6 && rt.kind === 'comandos-eletricos' && rt.rows === 3, rt);

// abrir modelo VoltAcademy, salvar como, duplicar, biblioteca, logotipo
await p.evaluate(() => window.__va.runAction('sheet.tbedit')); await p.waitForSelector('#tbeCanvas svg [data-cell]');
await p.selectOption('#tbeOpenSel', 'b:va-inferior'); await p.click('#tbeRoot [data-tbe="open"]');
const o1 = await st();
await p.click('#tbeSave'); await p.waitForTimeout(150);
const o2 = await p.evaluate(() => { const va = window.__va, d = va.doc(); return { id: va.tbeState().id, n: Object.keys(d.tbt).length, sheet: d.sheets[0].tb, name: d.tbt[va.tbeState().id].name }; });
ok('F1 abrir um modelo VoltAcademy edita uma cópia; salvar cria um modelo novo no projeto e aplica na folha', o1.id === null && /^custom-/.test(o2.id) && o2.sheet === o2.id, { o1, o2 });
await p.click('#tbeRoot [data-tbe="dup"]'); await p.waitForTimeout(150);
const o3 = await p.evaluate(() => { const va = window.__va, d = va.doc(), E = va.tbeState(); return { id: E.id, n: Object.keys(d.tbt).length, name: d.tbt[E.id].name }; });
ok('F2 Duplicar cria uma cópia no projeto (nome “(cópia)”) e passa a editá-la', o3.n === o2.n + 1 && o3.id !== o2.id && /\(cópia\)/.test(o3.name), { o2, o3 });
await p.click('#tbeRoot [data-tbe="lib"]');
const lib = await p.evaluate(() => Object.values(window.__va.tbLib()).map(t => t.name));
await p.click('#tbeRoot [data-tbe="new"]'); const nb = await st();
const libOpt = await p.evaluate(() => [...document.querySelectorAll('#tbeOpenSel option')].find(o => o.value.startsWith('u:'))?.value);
await p.selectOption('#tbeOpenSel', libOpt); await p.click('#tbeRoot [data-tbe="open"]'); const fromLib = await st();
ok('F3 biblioteca do navegador: salvar, Novo em branco e reabrir de lá', lib.some(n => /\(cópia\)/.test(n)) && nb.rows === 2 && nb.cols === 3 && fromLib.name === lib[0] && fromLib.id === null, { lib, nb, fromLib });
await clickCell(0, 0); await p.selectOption('#tbeKind', 'logo');
await p.setInputFiles('#tbeLogoFile', { name: 'marca-cliente.png', mimeType: 'image/png', buffer: Buffer.from(PNG.split(',')[1], 'base64') });
await p.waitForFunction(() => { const T = window.__va.tbeState().T; return T.logos && Object.keys(T.logos).length === 1; });
const lo = await p.evaluate(() => { const E = window.__va.tbeState(), c = window.__va.tbCellAt(E.T, 0, 0); return { names: Object.keys(E.T.logos), cell: c.logo, img: !!document.querySelector('#tbeCanvas image') }; });
ok('L1 adicionar logotipo ao modelo: vira PNG, a célula de logotipo selecionada passa a usá-lo e a grade mostra a imagem', lo.names[0] === 'marca-cliente' && lo.cell === 'marca-cliente' && lo.img, lo);
await p.click('#tbeRoot [data-tbe="saveas"]'); await p.waitForTimeout(150);
const ls = await p.evaluate(() => { const va = window.__va, d = va.doc(), sh = d.sheets[0], j = JSON.parse(va.serialize()); va.load(j); const d2 = va.doc(); return { logo: !!d2.tbt[d2.sheets[0].tb].logos, img: va.frameSVG(d2, d2.sheets[0]).includes('<image') }; });
ok('L2 Salvar como guarda o logotipo dentro do modelo; reabrir o projeto mantém e desenha', ls.logo && ls.img, ls);

// atalhos não vazam e simulação bloqueia
await load('personalizado');
await p.evaluate(() => window.__va.runAction('sheet.tbedit')); await p.waitForSelector('#tbeCanvas svg [data-cell]');
const nComps = await p.evaluate(() => window.__va.doc().comps.length);
await p.evaluate(() => { const va = window.__va; va.ui.sel = { kind: 'comp', id: va.doc().comps[0].id }; });
await p.focus('#tbeCanvas'); await p.keyboard.press('Delete'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('Shift+ArrowDown');
const k1 = await p.evaluate(() => ({ n: window.__va.doc().comps.length, sel: window.__va.tbeState().sel }));
ok('K1 Delete/setas agem no editor (limpa célula, move e estende seleção) sem apagar componentes do diagrama', k1.n === nComps && k1.sel.c0 === 1 && k1.sel.r1 === 1, { k1, nComps });
await p.click('#tbeRoot [data-tbe="close"]'); await p.waitForTimeout(100); await p.click('#tbeRoot [data-tbe="close"]'); await p.waitForTimeout(300);
ok('K2 Fechar com alterações exige confirmação (segundo clique) e então fecha', await p.evaluate(() => document.querySelector('#modal').hidden && !window.__va.tbeState()));
const blocked = await p.evaluate(() => { const va = window.__va; va.sim.running = true; va.tbeOpen(); const o = !!document.querySelector('#tbeRoot') && !document.querySelector('#modal').hidden; va.sim.running = false; return o; });
ok('K3 com a simulação rodando o editor não abre', !blocked);

ok('T4-D sem erros de página', errors.length === 0, errors.slice(0, 5));
await browser.close();
const nOk = results.filter(r => r[1]).length;
console.log(`Editor de cartucho (T4-D): ${nOk}/${results.length} testes passaram`);
process.exit(nOk === results.length ? 0 : 1);
