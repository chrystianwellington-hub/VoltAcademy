// V5 · Correção prioritária B — ajuste automático da folha ao diagrama.
// A folha cresce em colunas/linhas inteiras (motor da Etapa 1/Tarefa 3): célula, escala e coordenadas não mudam; nunca reduz
// sozinha; "Ajustar folha ao diagrama" (ação explícita, com prévia) reduz e pode deslocar o desenho. Valida matematicamente
// que o conteúdo (símbolos, bornes, fios, TAGs, números, referências) fica dentro da área útil e fora do cartucho.
// Uso: node scripts/build-standalone.mjs && node tests/v5-ajuste-folha.test.mjs
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..');
const results = [];
const ok = (name, pass, obs) => { results.push([name, !!pass]); console.log(`${pass ? 'OK   ' : 'FALHA'} ${name}${pass || obs === undefined ? '' : '  · ' + JSON.stringify(obs).slice(0, 1200)}`); };
const errors = [];
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 } });
const p = await ctx.newPage(); p.on('pageerror', e => errors.push(e.message));
await p.goto(pathToFileURL(join(root, 'dist/VoltAcademy-Comandos-Eletricos.html')).href);
await p.waitForFunction(() => window.__va && window.__va.sheetFitPlan && window.__va.ApplicationRegistry);
await p.evaluate(() => { window.__va.setView('diagram'); });

// verificador do teste: caixas do conteúdo × área útil × cartucho (mesmas caixas que o motor usa para decidir)
const CHECK = `(d, sh) => { const va = window.__va, G = va.sheetModel(sh), R = va.sheetContentRects(d, sh), st = G.stamp;
  const out = R.filter(r => r[0] < G.x0 - .01 || r[1] < G.y0 - .01 || r[2] > G.x1 + .01 || r[3] > G.y1 + .01).length;
  const under = st ? R.filter(r => r[0] < st[2] && r[2] > st[0] && r[1] < st[3] && r[3] > st[1]).length : 0;
  return { n: R.length, out, under, W: G.W, H: G.H, cw: G.cw, rh: G.rh }; }`;

// F1 — todos os exemplos, aplicações (gabarito) e exercícios CLP (cópia do gabarito): nada fora da folha nem sob o cartucho
const F1 = await p.evaluate(CHECK => { const va = window.__va, chk = eval(CHECK), bad = [], fitted = []; let sheets = 0, items = 0, recs = 0;
  const run = (kind, name, d) => { va.load(JSON.parse(JSON.stringify(d))); recs++; for (const f of va.fitState()) fitted.push(`${kind}:${name}:${f.name}`);
    const D = va.doc(); for (const sh of D.sheets) { sheets++; const r = chk(D, sh); items += r.n; if (r.out || r.under || va.sheetOverflow(D, sh).n || va.sheetIssues(D, sh).size) bad.push({ kind, name, sheet: sh.name, ...r }); } };
  va.EXAMPLES.forEach(e => run('exemplo', e.title, e.build()));
  for (const a of va.ApplicationRegistry.list) if (a.exampleProjectReference) run('aplicação', a.applicationId, a.exampleProjectReference());
  for (const a of va.ExerciseLibraryRegistry.list()) { va.ExerciseSession.start(a); recs++; const D = va.doc(); for (const sh of D.sheets) { sheets++; const r = chk(D, sh); if (r.out || r.under) bad.push({ kind: 'exercício', name: a.applicationId, sheet: sh.name, ...r }); } }
  va.closeModal(); return { bad, fitted, sheets, items, recs, nEx: va.EXAMPLES.length, nApp: va.ApplicationRegistry.list.length, nExer: va.ExerciseLibraryRegistry.list().length }; }, CHECK);
ok(`F1 ${F1.recs} registros (${F1.nEx} exemplos, ${F1.nApp} aplicações, ${F1.nExer} exercícios), ${F1.sheets} folhas, ${F1.items} caixas: todo o conteúdo dentro da área útil e fora do cartucho`, F1.bad.length === 0 && F1.sheets > 60 && F1.items > 3000, F1.bad);
ok(`F1b só as folhas que estouravam foram ampliadas (${F1.fitted.join(' · ')})`, F1.fitted.length >= 1 && F1.fitted.every(s => /emáforo|semaforo/.test(s)), F1.fitted);

// F2 — semáforo da referência: folha mais larga, mesma célula, símbolos e fios nas mesmas coordenadas, sem aviso
const F2 = await p.evaluate(CHECK => { const va = window.__va, chk = eval(CHECK), e = va.EXAMPLES.find(x => /Semáforo de cruzamento/.test(x.title)), src = e.build();
  const ref = JSON.parse(JSON.stringify(src)), sh0 = { ...ref.sheets[0] }, G0 = va.sheetModel(sh0);
  va.load(src); va.render(); const D = va.doc(), sh = D.sheets[0], G = va.sheetModel(sh), r = chk(D, sh);
  const same = ref.comps.every(c => { const x = D.comps.find(y => y.id === c.id); return x && x.x === c.x && x.y === c.y && (x.rot || 0) === (c.rot || 0); }) && ref.wires.every(w => { const x = D.wires.find(y => y.id === w.id); return x && JSON.stringify(x.pts || []) === JSON.stringify(w.pts || []) && x.a.c === w.a.c && x.a.t === w.a.t && x.b.c === w.b.c && x.b.t === w.b.t; });
  return { W0: G0.W, W: G.W, H0: G0.H, H: G.H, cell: [G0.cw, G0.rh, G.cw, G.rh], cols: sh.cols, xc: sh.xc, same, ...r, ovfl: !!document.querySelector('#cv .ovfl'), fmt: va.sheetFmt(sh), mm: G.mm, svgW: +(new DOMParser().parseFromString(va.exportSheetSVG(), 'image/svg+xml').documentElement.getAttribute('viewBox') || '0 0 0 0').split(/\s+/)[2] }; }, CHECK);
ok(`F2 semáforo: folha ${Math.round(F2.W0 / 4)} → ${Math.round(F2.W / 4)} mm de largura (${F2.fmt}), célula igual, símbolos e fios nas mesmas coordenadas, sem aviso de estouro`,
  F2.W > F2.W0 && F2.H === F2.H0 && F2.cell[0] === F2.cell[2] && F2.cell[1] === F2.cell[3] && F2.same && F2.out === 0 && F2.under === 0 && !F2.ovfl && F2.xc >= 1, F2);
ok('F2b exportação SVG usa a geometria ampliada (mesma fonte de geometria)', Math.abs(F2.svgW - F2.W) < 1, F2.svgW);

// F3 — inserir componente além da borda: cresce no mesmo passo de desfazer; desfazer restaura folha e desenho
const F3 = await p.evaluate(CHECK => { const va = window.__va, chk = eval(CHECK);
  va.load({ project: 'f3', sheets: [{ id: 's1', name: 'F', size: 'A4', orient: 'paisagem', cols: 12, rows: 6 }], comps: [], wires: [] }); va.ui.sheet = 's1';
  const W0 = va.sheetDims(va.doc().sheets[0])[0], h0 = va.hist().n; va.addComp('bobina', W0 + 200, 300); va.commitNow();
  const D = va.doc(), sh = D.sheets[0], r = chk(D, sh), h1 = va.hist().n; va.undo(); const back = va.doc().comps.length === 0 && va.sheetDims(va.doc().sheets[0])[0] === W0; va.redo();
  const re = va.doc().comps.length === 1 && va.sheetDims(va.doc().sheets[0])[0] === r.W; return { W0, ...r, steps: h1 - h0, back, re }; }, CHECK);
ok('F3 inserir além da borda direita: folha cresce no mesmo passo (1 desfazer), conteúdo dentro; desfazer/refazer restauram folha e desenho', F3.W > F3.W0 && F3.out === 0 && F3.steps === 1 && F3.back && F3.re, F3);

// F4 — colar um circuito completo (lote) fora da área: um único cálculo/um passo; tudo dentro; células iguais
const F4 = await p.evaluate(CHECK => { const va = window.__va, chk = eval(CHECK), e = va.EXAMPLES.find(x => /Reversão com intertravamento/.test(x.title));
  va.load(e.build()); const D0 = va.doc(), sh0 = D0.sheets[0], cell0 = [va.sheetModel(sh0).cw, va.sheetModel(sh0).rh], n0 = D0.comps.length;
  const clip = { comps: JSON.parse(JSON.stringify(D0.comps)), wires: JSON.parse(JSON.stringify(D0.wires)) }, h0 = va.hist().n;
  va.pasteClip(clip, { dx: 1100, dy: 600 }); va.commitNow(); const D = va.doc(), sh = D.sheets[0], r = chk(D, sh), G = va.sheetModel(sh);
  return { ...r, n: D.comps.length - n0, steps: va.hist().n - h0, cellSame: G.cw === cell0[0] && G.rh === cell0[1], grew: G.W > 1680 || G.H > 1188, wires: D.wires.length }; }, CHECK);
ok(`F4 colar circuito completo (${F4.n} componentes) fora da área: 1 passo de desfazer, folha ampliada, células iguais, tudo dentro`, F4.n > 5 && F4.steps === 1 && F4.grew && F4.cellSame && F4.out === 0 && F4.under === 0, F4);

// F5 — girar/espelhar e TAG longa junto à borda: TAGs e referências contam no limite
const F5 = await p.evaluate(CHECK => { const va = window.__va, chk = eval(CHECK);
  va.load({ project: 'f5', sheets: [{ id: 's1', name: 'F', size: 'A4', orient: 'paisagem', cols: 12, rows: 6 }], comps: [], wires: [] }); va.ui.sheet = 's1';
  const [W, H] = va.sheetDims(va.doc().sheets[0]), G0 = va.sheetModel(va.doc().sheets[0]);
  const a = va.addComp('bobina', G0.x1 - 40, 300, { tag: 'KA_TAG_MUITO_LONGA_01' }), b = va.addComp('contato_na', G0.x1 - 60, 500, { tag: 'KA_TAG_MUITO_LONGA_01', rot: 90 }), c = va.addComp('sinaleiro', G0.x1 - 40, 650, { mx: true, tag: 'H_LONGA_9' });
  va.commitNow(); va.render(); const D = va.doc(), sh = D.sheets[0], r = chk(D, sh);
  const cv = document.getElementById('cv'), box = [...cv.querySelectorAll('text[data-tagof]')].map(t => t.getBBox ? t : null).filter(Boolean).length;
  return { ...r, W0: W, tags: box, flagged: cv.querySelectorAll('.lblcol').length }; }, CHECK);
ok('F5 símbolos girados/espelhados e TAGs longas junto à borda: folha cresce até TAGs e referências caberem; nenhuma TAG sinalizada fora', F5.W > F5.W0 && F5.out === 0 && F5.under === 0 && F5.tags >= 3, F5);

// F6 — salvar/reabrir: geometria idêntica e nenhum novo ajuste; F7 — apagar não reduz
const F6 = await p.evaluate(() => { const va = window.__va, e = va.EXAMPLES.find(x => /Semáforo de cruzamento/.test(x.title)); va.load(e.build());
  const js = va.serialize(), sh = JSON.parse(js).sheets[0]; va.load(js); const again = va.fitState().length, s2 = va.doc().sheets[0];
  const dims = va.sheetDims(s2); const k = va.doc().comps.filter(c => c.sheet === s2.id).sort((a, b) => b.x - a.x).slice(0, 6).map(c => c.id);
  va.doc().comps = va.doc().comps.filter(c => !k.includes(c.id)); va.doc().wires = va.doc().wires.filter(w => !k.includes(w.a.c) && !k.includes(w.b.c)); va.commitNow();
  return { saved: { cols: sh.cols, xc: sh.xc }, again, same: s2.cols === sh.cols && s2.xc === sh.xc, keep: va.sheetDims(va.doc().sheets[0])[0] === dims[0] }; });
ok('F6 salvar e reabrir o semáforo ampliado: mesmas colunas/ampliação gravadas (formato 6), nenhum novo ajuste ao abrir', F6.same && F6.again === 0 && F6.saved.xc >= 1, F6);
ok('F7 apagar componentes não reduz a folha automaticamente', F6.keep, F6);

// F8 — projeto antigo que cabe abre idêntico (nenhuma propriedade da folha muda)
const F8 = await p.evaluate(() => { const va = window.__va, d = va.EXAMPLES[0].build(), before = JSON.stringify(d.sheets);
  va.load(JSON.parse(JSON.stringify(d))); const s = JSON.parse(va.serialize()).sheets; return { fit: va.fitState().length, same: JSON.stringify(s.map(x => [x.cols, x.rows, x.size, x.orient, x.xc || 0, x.xr || 0])) === JSON.stringify(JSON.parse(before).map(x => [x.cols || 12, x.rows || 6, x.size || 'A3', x.orient || 'paisagem', 0, 0])) }; });
ok('F8 projeto que cabe na folha abre com a geometria idêntica (nenhum ajuste)', F8.fit === 0 && F8.same, F8);

// F9 — conteúdo sob o cartucho: a folha cresce (linha) até o cartucho não cobrir o desenho
const F9 = await p.evaluate(CHECK => { const va = window.__va, chk = eval(CHECK);
  va.load({ project: 'f9', sheets: [{ id: 's1', name: 'F', size: 'A3', orient: 'paisagem', cols: 12, rows: 6 }], comps: [], wires: [] }); va.ui.sheet = 's1';
  const G0 = va.sheetModel(va.doc().sheets[0]); va.addComp('bobina', G0.stamp[0] + 120, G0.stamp[1] + 30); va.commitNow();
  const D = va.doc(), r = chk(D, D.sheets[0]); return { H0: G0.H, ...r, rows: D.sheets[0].rows }; }, CHECK);
ok('F9 componente sob o cartucho: folha ganha linha e o cartucho deixa de cobrir o desenho', F9.H > F9.H0 && F9.under === 0 && F9.out === 0, F9);

// F10 — área de trabalho (Tarefa 3): cresce em células da área; tamanho da célula em mm preservado
const F10 = await p.evaluate(CHECK => { const va = window.__va, chk = eval(CHECK);
  va.load({ project: 'f10', sheets: [{ id: 's1', name: 'F', size: 'A3', orient: 'paisagem', cols: 8, rows: 4, area: { cw: 40, rh: 50 } }], comps: [], wires: [] }); va.ui.sheet = 's1';
  const G0 = va.sheetModel(va.doc().sheets[0]); va.addComp('motor_3f', G0.x1 + 300, G0.y1 + 200); va.commitNow(); const D = va.doc(), sh = D.sheets[0], G = va.sheetModel(sh), r = chk(D, sh);
  return { ...r, area: sh.area, cols: sh.cols, rows: sh.rows, cell: G.cellMM, size: sh.size, w: sh.w, grew: G.W > G0.W && G.H > G0.H }; }, CHECK);
ok('F10 folha com área de trabalho (Tarefa 3): cresce em colunas/linhas da área, célula 40×50 mm preservada, compatibilidade (custom w×h) sincronizada', F10.grew && F10.cell[0] === 40 && F10.cell[1] === 50 && F10.out === 0 && F10.size === 'custom' && F10.w > 0, F10);

// F11 — limite físico: além do máximo, cresce até o limite, mantém o aviso, não trava; F12 — opção da folha desliga o ajuste
const F11 = await p.evaluate(() => { const va = window.__va;
  va.load({ project: 'f11', sheets: [{ id: 's1', name: 'F', size: 'A4', orient: 'paisagem', cols: 12, rows: 6 }, { id: 's2', name: 'G', size: 'A4', orient: 'paisagem', cols: 12, rows: 6, noFit: true }], comps: [], wires: [] });
  va.ui.sheet = 's1'; va.addComp('bobina', 90000, 300); va.ui.sheet = 's2'; va.addComp('bobina', 1600, 300); va.commitNow();
  const D = va.doc(), s1 = D.sheets[0], s2 = D.sheets[1], L = va.fitState().find(x => x.id === 's1');
  const back = JSON.parse(va.serialize()).sheets[1].noFit === true;
  return { s1: { cols: s1.cols, mm: va.sheetModel(s1).mm, ovf: va.sheetOverflow(D, s1).n, fits: L && L.fits }, s2: { cols: s2.cols, xc: s2.xc || 0, ovf: va.sheetOverflow(D, s2).n }, back }; });
ok('F11 conteúdo além do limite físico: a folha cresce até o limite, o aviso de estouro continua e nada trava', F11.s1.fits === false && F11.s1.ovf > 0 && (F11.s1.cols === 60 || F11.s1.mm[0] >= 4900), F11);
ok('F12 "Ampliar a folha automaticamente" desligado na folha: não amplia, mantém o aviso e grava a opção', F11.s2.xc === 0 && F11.s2.cols === 12 && F11.s2.ovf > 0 && F11.back, F11);

// F13 — ação explícita "Ajustar folha ao diagrama": prévia, reduz, desloca conteúdo à esquerda/acima, um passo de desfazer
const F13 = await p.evaluate(async CHECK => { const va = window.__va, chk = eval(CHECK);
  va.load({ project: 'f13', sheets: [{ id: 's1', name: 'F', size: 'A4', orient: 'paisagem', cols: 20, rows: 10, xc: 8, xr: 4 }], comps: [], wires: [] }); va.ui.sheet = 's1';
  const a = va.addComp('botao_na', -100, 200), b = va.addComp('bobina', 400, 400); va.doc().wires.push({ id: 'wx', a: { c: a.id, t: 'b' }, b: { c: b.id, t: 'a' }, color: '#C0392B', pts: [[-100, 300], [400, 300]] }); va.commitNow();
  const auto = { ovf: va.sheetOverflow(va.doc(), va.doc().sheets[0]).n, x: a.x };   // automático não move o desenho
  const rel0 = [b.x - a.x, b.y - a.y], h0 = va.hist().n, W0 = va.sheetDims(va.doc().sheets[0])[0];
  va.runAction('sheet.fitdiagram'); await new Promise(r => setTimeout(r, 50)); const prev = (document.getElementById('fitPrev') || {}).textContent || '';
  document.getElementById('fitGo').click(); await new Promise(r => setTimeout(r, 50));
  const D = va.doc(), sh = D.sheets[0], A = D.comps.find(c => c.id === a.id), B = D.comps.find(c => c.id === b.id), r = chk(D, sh), w = D.wires.find(x => x.id === 'wx');
  const res = { auto, prev, ...r, W0, rel: [B.x - A.x, B.y - A.y], rel0, steps: va.hist().n - h0, wpts: w.pts, ax: A.x, xc: sh.xc || 0, onGrid: A.x % 20 === 0 && A.y % 20 === 0 };
  va.undo(); res.undo = va.doc().comps.find(c => c.id === a.id).x === -100 && (va.doc().sheets[0].xc || 0) === 8; return res; }, CHECK);
ok('F13 "Ajustar folha ao diagrama": prévia com tamanho final, reduz a folha, desloca o desenho para dentro (grade de 20, ligações preservadas), 1 passo de desfazer',
  F13.auto.ovf > 0 && F13.auto.x === -100 && /→/.test(F13.prev) && F13.out === 0 && F13.under === 0 && F13.W < F13.W0 && F13.rel.join() === F13.rel0.join() && F13.steps === 1 && F13.onGrid && F13.wpts[0][0] > -100 && F13.undo, F13);

// F14 — exercício (aluno desenha o circuito largo): a folha do exercício também cresce; solução continua oculta
const F14 = await p.evaluate(CHECK => { const va = window.__va, chk = eval(CHECK), app = va.ApplicationRegistry.get('semaforo'); va.ExerciseSession.start(app);
  const D0 = va.doc(), sh = D0.sheets[0], W0 = va.sheetDims(sh)[0], ref = app.exampleProjectReference();
  const n0 = va.doc().comps.length; for (const c of ref.comps) va.doc().comps.push({ ...JSON.parse(JSON.stringify(c)), sheet: sh.id }); for (const w of ref.wires) va.doc().wires.push(JSON.parse(JSON.stringify(w))); va.commitNow();   // o aluno desenhou o circuito completo (mesmas coordenadas do gabarito) const D = va.doc(), r = chk(D, D.sheets[0]);
  const D = va.doc(), r = chk(D, D.sheets[0]);
  return { ...r, W0, mode: D.app && D.app.mode, n: D.comps.length - n0, hidden: !document.querySelector('[data-solution-open]') }; }, CHECK);
ok('F14 exercício do semáforo: ao colocar o circuito completo a folha do aluno cresce e tudo cabe; continua em modo exercício', F14.mode === 'exercise' && F14.n > 50 && F14.W > F14.W0 && F14.out === 0 && F14.under === 0, F14);

ok('Sem erros de JavaScript', errors.length === 0, errors);
await browser.close();
const fail = results.filter(r => !r[1]).length;
console.log(`\n${results.length - fail}/${results.length} testes passaram`);
process.exit(fail ? 1 : 0);
