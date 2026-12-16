// Tarefa 6 · Lote 2 · L2-C — numeração automática de bornes (Projeto › Numerar bornes…): bornes de régua com TAG
// "régua:número" numerados pela posição, régua a régua, com prévia antes → depois; congelados e TAGs sem ":" mantidos.
// Uso: node scripts/build-standalone.mjs && node tests/tarefa6-l2c-bornes.test.mjs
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
await p.goto(URL); await p.waitForFunction(() => window.__va && window.__va.tnPlan);

// Projeto de teste (sem vínculo de aplicação): régua X1 com 5 bornes fora de ordem na folha 1 e 2 na folha 2; régua X2 com 3 bornes;
// um borne sem régua (TAG "X9") e um borne congelado X1:2.
const monta = () => p.evaluate(() => { const va = window.__va, d = va.EXAMPLES[1].build(); delete d.app; d.project = 'Bornes';
  if (d.sheets.length < 2) d.sheets.push({ id: 's2', name: 'Bornes', size: 'A4', orient: 'paisagem' });
  va.load(d); va.setView('diagram'); const D = va.doc(), s1 = D.sheets[0].id, s2 = D.sheets[1].id;
  D.comps = D.comps.filter(c => !/^borne/.test(c.type));
  const B = (x, y, tag, sheet, ex = {}) => { const c = va.addComp('borne', x, y, { tag, sheet, ...ex }); c.tag = tag; c.sheet = sheet; Object.assign(c, ex); return c.id; };
  const ids = {
    a: B(500, 600, 'X1:', s1), b: B(300, 600, 'X1:9', s1), c: B(700, 600, 'X1:', s1), fz: B(400, 600, 'X1:2', s1, { nf: true }), d: B(900, 600, 'X1:', s1),
    e: B(200, 300, 'X1:', s2), f: B(100, 300, 'X1:7', s2),
    g: B(300, 800, 'X2:', s1), h: B(200, 800, 'X2:', s1), i: B(100, 820, 'X2:', s1), solto: B(1000, 800, 'X9', s1) };
  va.commitNow(); va.ui.sheet = s1; va.render(); return ids; });
const tags = ids => p.evaluate(ids => { const D = window.__va.doc(); return Object.fromEntries(Object.entries(ids).map(([k, id]) => [k, (D.comps.find(c => c.id === id) || {}).tag])); }, ids);

// N1 — projeto sem bornes de régua: o comando existe no menu Projeto, o diálogo explica o formato e não deixa aplicar; nada muda
{
  await p.evaluate(() => { const va = window.__va, d = va.EXAMPLES[0].build(); delete d.app; va.load(d); va.setView('diagram'); va.render(); });
  const ser0 = await p.evaluate(() => window.__va.serialize());
  await p.click('#bMenu'); await p.waitForSelector('#gMenu:not([hidden])');
  const item = await p.evaluate(() => { const b = document.querySelector('#gMenu [data-gm="sheet.termnum"]'); return b && [b.textContent.trim(), b.closest('.mg').getAttribute('aria-label')]; });
  await p.click('#gMenu [data-gm="sheet.termnum"]'); await p.waitForSelector('#tnDlg');
  const r = await p.evaluate(() => ({ block: (document.querySelector('#tnBlock') || {}).textContent || '', dis: document.querySelector('#tnGo').disabled }));
  await p.click('#tnCancel'); const ser1 = await p.evaluate(() => window.__va.serialize());
  ok('N1 "Numerar bornes…" no menu Projeto; sem bornes régua:número o diálogo explica o formato (X1:1) e não aplica; projeto inalterado',
    item && /Numerar bornes/.test(item[0]) && item[1] === 'Projeto' && /régua:número/.test(r.block) && r.dis && ser0 === ser1 && !/"term"/.test(ser1), { item, r });
}

// N2 — prévia antes → depois pela interface (eixo X, só números); cancelar não muda nada; aplicar numera e é um passo de desfazer
let ids = await monta(), N2;
{
  const ser0 = await p.evaluate(() => window.__va.serialize()), h0 = await p.evaluate(() => window.__va.histIdx());
  await p.click('#bMenu'); await p.waitForSelector('#gMenu:not([hidden])'); await p.click('#gMenu [data-gm="sheet.termnum"]'); await p.waitForSelector('#tnDlg #tnTab');
  const pv = await p.evaluate(() => ({ rows: [...document.querySelectorAll('#tnTab tbody tr')].map(r => [...r.cells].map(c => c.textContent.trim())), sum: document.querySelector('#tnSum').textContent, kept: (document.querySelector('#tnKept') || {}).textContent || '',
    blocks: [...document.querySelectorAll('[data-tnblk]')].map(x => x.dataset.tnblk + ':' + x.checked) }));
  const same = await p.evaluate(s => window.__va.serialize() === s, ser0);
  await p.click('#tnGo'); await p.waitForTimeout(80);
  const t = await tags(ids), h1 = await p.evaluate(() => window.__va.histIdx());
  N2 = { pv, t };
  ok('N2 prévia antes → depois por régua (X1: 1,3,4,5 na folha 1 pulando o congelado X1:2; 6,7 na folha 2; X2: 1,2,3); nada muda antes de aplicar; aplicar = 1 passo',
    same && pv.blocks.join() === 'X1:true,X2:true' && /X1:9/.test(pv.rows.map(r => r.join(' ')).join('|')) && /congelado/.test(pv.kept) && /sem régua/.test(pv.kept)
    && t.b === 'X1:1' && t.fz === 'X1:2' && t.a === 'X1:3' && t.c === 'X1:4' && t.d === 'X1:5' && t.f === 'X1:6' && t.e === 'X1:7' && t.i === 'X2:1' && t.h === 'X2:2' && t.g === 'X2:3' && t.solto === 'X9' && h1 === h0 + 1, N2);
  const u = await p.evaluate(s => { const va = window.__va; va.undo(); va.render(); return va.serialize() === s; }, ser0);
  ok('N3 Ctrl+Z desfaz toda a numeração de uma vez (projeto volta ao estado anterior)', u);
}

// N4 — prioridade do eixo Y: ordem de cima para baixo (na régua X2: g y=800, h y=800, i y=820 → h,g pelo x; depois i)
{
  ids = await monta();
  const t = await p.evaluate(() => { const va = window.__va, P = va.tnPlan({ ...va.tnOpts(), axis: 'y' }); va.tnApply(P, { ...va.tnOpts(), axis: 'y' }); return va.doc().autonum.term; });
  const r = await tags(ids);
  ok('N4 prioridade ao eixo Y numera de cima para baixo (X2: h=1, g=2, i=3) e grava a opção no projeto (autonum.term.axis = y)', r.h === 'X2:1' && r.g === 'X2:2' && r.i === 'X2:3' && t && t.axis === 'y', { r, t });
}

// N5 — "Só os sem número": bornes já numerados ficam e seus números são reservados
{
  ids = await monta();
  await p.evaluate(() => { const va = window.__va, o = { ...va.tnOpts(), scope: 'new' }; va.tnApply(va.tnPlan(o), o); });
  const r = await tags(ids);
  ok('N5 "Só os sem número": X1:9, X1:7 e o congelado X1:2 ficam; os vazios recebem 1, 3, 4, 5 pela posição', r.b === 'X1:9' && r.f === 'X1:7' && r.fz === 'X1:2' && r.a === 'X1:1' && r.c === 'X1:3' && r.d === 'X1:4' && r.e === 'X1:5', r);
}

// N6 — alfanumérica: letras mantidas por padrão; com "Numerar também as letras" recebem A, B…
{
  ids = await monta();
  const set = (o) => p.evaluate(([ids, o]) => { const va = window.__va, D = va.doc(); const T = id => D.comps.find(c => c.id === id);
    T(ids.a).tag = 'X1:C'; T(ids.c).tag = 'X1:Q'; va.commitNow(); const O = { ...va.tnOpts(), ...o }; va.tnApply(va.tnPlan(O), O); }, [ids, o]);
  await set({ mode: 'alnum' }); const r1 = await tags(ids);
  ids = await monta(); await set({ mode: 'alnum', letters: true }); const r2 = await tags(ids);
  ok('N6 alfanumérica: sem "numerar letras" X1:C e X1:Q ficam e os números seguem (b=1, d=3); com a opção as letras viram A e B pela posição',
    r1.a === 'X1:C' && r1.c === 'X1:Q' && r1.b === 'X1:1' && r1.d === 'X1:3' && r2.a === 'X1:A' && r2.c === 'X1:B' && r2.b === 'X1:1' && r2.d === 'X1:3', { r1, r2 });
}

// N7 — régua desmarcada na lista não muda; opções salvas no projeto, mantidas ao salvar/reabrir; opções padrão não gravam campo
{
  ids = await monta();
  await p.click('#bMenu'); await p.waitForSelector('#gMenu:not([hidden])'); await p.click('#gMenu [data-gm="sheet.termnum"]'); await p.waitForSelector('#tnDlg');
  await p.click('[data-tnblk="X2"]'); await p.waitForTimeout(40);
  const kept = await p.evaluate(() => (document.querySelector('#tnKept') || {}).textContent || '');
  await p.click('#tnGo'); await p.waitForTimeout(60);
  const r = await tags(ids);
  const re = await p.evaluate(() => { const va = window.__va, s = va.serialize(); va.load(JSON.parse(s)); return { term: va.doc().autonum.term, opts: va.tnOpts() }; });
  const def = await p.evaluate(() => { const va = window.__va; return [va.tnSan({ axis: 'x', mode: 'num', letters: false, scope: 'both', off: [] }), va.tnSan({ axis: 'z', mode: '<b>', off: ['<i>X3</i>', 'X3', 5] })]; });
  ok('N7 desmarcar a régua X2 a deixa intacta (X1 numerada); a opção fica no projeto e volta ao reabrir; opções padrão não gravam campo; valores inválidos são limpos',
    /régua excluída/.test(kept) && r.g === 'X2:' && r.b === 'X1:1' && re.term && re.term.off.join() === 'X2' && re.opts.off.join() === 'X2' && def[0] === undefined && def[1] && def[1].off.join() === 'iX3/i,X3,5' && !def[1].axis && !def[1].mode, { kept, r, re, def });
}

// N8 — mesmo borne em duas folhas (mesma TAG) recebe o mesmo número
{
  ids = await monta();
  const r = await p.evaluate(ids => { const va = window.__va, D = va.doc(), T = id => D.comps.find(c => c.id === id); T(ids.e).tag = 'X1:9'; va.commitNow();
    const o = va.tnOpts(); va.tnApply(va.tnPlan(o), o); return [T(ids.b).tag, T(ids.e).tag]; }, ids);
  ok('N8 a mesma TAG de borne em duas folhas é um só borne: as duas ocorrências recebem o mesmo número', r[0] === r[1] && r[0] === 'X1:1', r);
}

// N9 — .qet: o número sai no texto do borne e volta igual na importação
{
  ids = await monta();
  const r = await p.evaluate(() => { const va = window.__va, o = va.tnOpts(); va.tnApply(va.tnPlan(o), o);
    const xml = va.qetExportDoc().xml, R = va.qetImportDoc(xml, 'bornes.qet').d;
    const tg = d => d.comps.filter(c => /^X\d:/.test(c.tag || '')).map(c => c.tag).sort().join();
    return { inXml: /X1:3/.test(xml) && /X2:1/.test(xml), same: tg(R) === tg(va.doc()), list: tg(R) }; });
  ok('N9 exportação .qet leva a numeração no texto do borne (X1:3, X2:1) e a importação devolve as mesmas TAGs', r.inXml && r.same, r);
}

// N10 — exemplo/exercício e simulação bloqueiam; digitar "X1:" na TAG de um borne não o congela (outro componente congela, como antes)
{
  ids = await monta();
  const lk = await p.evaluate(() => { const va = window.__va; va.doc().app = 'x'; va.tnDialog(); const b = (document.querySelector('#tnBlock') || {}).textContent || '', d = document.querySelector('#tnGo').disabled; va.closeModal(); delete va.doc().app; return [b, d]; });
  const st = await p.evaluate(() => { const va = window.__va; va.startSim(); const A = va.ACTIONS.find(a => a.id === 'sheet.termnum'), en = A.en(); va.stopSim(); return en; });
  const fz = await p.evaluate(async ids => { const va = window.__va, D = va.doc(); const res = {};
    for (const [k, v] of [['a', 'X3:'], ['solto', 'K9']]) { const id = ids[k]; va.ui.multi = new Set([id]); va.ui.sel = { kind: 'comp', id }; va.ui.inspOpen = true; va.render();
      await new Promise(r => setTimeout(r, 60)); const i = document.querySelector('#fTag'); if (!i) { res[k] = 'sem campo'; continue; } i.value = v; i.dispatchEvent(new Event('change', { bubbles: true }));
      const c = D.comps.find(x => x.id === id); res[k] = [c.tag, !!c.nf]; }
    return res; }, ids);
  ok('N10 exemplo/exercício bloqueia (motivo na tela) e a simulação desativa o comando; digitar X3: num borne não congela, outra TAG digitada congela como antes',
    /Exemplo\/exercício/.test(lk[0]) && lk[1] && st === false && fz.a && fz.a[0] === 'X3:' && fz.a[1] === false && fz.solto && fz.solto[0] === 'K9' && fz.solto[1] === true, { lk, st, fz });
}

ok('N11 nenhum erro de página', errors.length === 0, errors);
await browser.close();
const falhas = results.filter(r => !r[1]).length;
console.log(`\nTarefa 6 · L2-C bornes: ${results.length - falhas}/${results.length} aprovados${falhas ? ` · ${falhas} FALHA(S)` : ''}`);
process.exit(falhas ? 1 : 0);
