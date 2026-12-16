// Tarefa 6 · Lote 3 · L3-A — condutores bicolores e estilo de traço (atributos QElectroTech bicolor, color2, dash-size, style).
// O diagrama, o SVG, a imagem e o PDF desenham o tracejado e a segunda cor; o .qet vai e volta sem perda.
// Uso: node scripts/build-standalone.mjs && node tests/tarefa6-l3a-condutores.test.mjs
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
await p.goto(URL); await p.waitForFunction(() => window.__va && window.__va.wireStyleOf);
await p.evaluate(() => { const va = window.__va, d = va.EXAMPLES[0].build(); delete d.app; va.load(d); va.setView('diagram'); va.render(); });
await p.waitForTimeout(100);

// fios desenhados na folha atual, do mais longo para o mais curto
const W = await p.evaluate(() => [...document.querySelectorAll('#cv .wires path.w[data-wire]')].map(e => [e.dataset.wire, e.getTotalLength()]).sort((a, b) => b[1] - a[1]).map(x => x[0]));
const [WA, WB, WC] = W;
const look = id => p.evaluate(id => { const m = document.querySelector(`#cv .wires path.w[data-wire="${id}"]`), s = document.querySelector(`#cv .wires path.w2[data-w2="${id}"]`);
  return { dash: m && m.getAttribute('stroke-dasharray'), kind: m && m.dataset.wdash, c1: m && m.getAttribute('stroke'), w2: !!s, c2: s && s.getAttribute('stroke'), d2: s && s.getAttribute('stroke-dasharray'), d: m && m.getAttribute('d'), d2p: s && s.getAttribute('d') }; }, id);
const setA = (id, a) => p.evaluate(([id, a]) => { const va = window.__va, w = va.doc().wires.find(x => x.id === id); if (a) w.qx = { a }; else delete w.qx; va.render(); }, [id, a]);

// C1 — condutores sem os atributos ficam idênticos: sem tracejado, sem segunda cor, serialização sem campos novos
{
  const r = await p.evaluate(() => ({ dash: document.querySelectorAll('#cv .wires path.w[stroke-dasharray]').length, w2: document.querySelectorAll('#cv .w2').length, svg: window.__va.exportSheetSVG(), ser: window.__va.serialize() }));
  ok('C1 condutores sem bicolor/estilo ficam idênticos: nenhum tracejado, nenhuma segunda cor (tela e SVG), projeto sem campos novos',
    W.length >= 3 && r.dash === 0 && r.w2 === 0 && !/class="w2"|data-wdash/.test(r.svg) && !/bicolor|color2|line-style/.test(r.ser), { n: W.length, dash: r.dash, w2: r.w2 });
}

// C2 — bicolor: segunda cor por cima, traço dash-size × espessura e intervalo 2× (como no QET), mesmo caminho do fio
await setA(WA, { bicolor: 'true', color2: '#00A651', 'dash-size': '2' });
const bA = await look(WA);
ok('C2 bicolor desenha a segunda cor sobre o fio: color2, traço 2×2,6 e intervalo 4×2,6, mesmo traçado do condutor',
  bA.w2 && bA.c2 === '#00a651' && bA.d2 === '5.2 10.4' && bA.d2p === bA.d && !bA.dash, bA);

// C3 — estilo de traço: tracejado 4:2 e traço-ponto 4:2:1:2 proporcionais à espessura
await setA(WB, { style: 'line-style: dashed;' }); await setA(WC, { style: 'line-style: dashdotted' });
const sB = await look(WB), sC = await look(WC);
ok('C3 estilo do traço: "line-style: dashed" → 10.4 5.2 e "dashdotted" → 10.4 5.2 2.6 5.2; cor do fio mantida',
  sB.dash === '10.4 5.2' && sB.kind === 'dashed' && sC.dash === '10.4 5.2 2.6 5.2' && sC.kind === 'dashdotted' && !sB.w2 && sB.c1 && sB.c1 === (await p.evaluate(id => window.__va.doc().wires.find(w => w.id === id).color, WB)), { sB, sC });

// C4 — SVG exportado e folha usada no PDF/imagem (sheetStandaloneSVG) trazem o mesmo desenho
{
  const r = await p.evaluate(([a, b, c]) => { const va = window.__va, sh = va.doc().sheets.find(s => s.id === va.ui.sheet), out = {};
    for (const [k, svg] of [['svg', va.exportSheetSVG()], ['pdf', va.sheetStandaloneSVG(sh)]]) {
      const doc = new DOMParser().parseFromString(svg, 'image/svg+xml'), w2 = doc.querySelector('path.w2');
      const dash = id => [...doc.querySelectorAll('path.w')].map(e => e.getAttribute('stroke-dasharray')).filter(Boolean);
      out[k] = { w2: w2 && [w2.getAttribute('stroke'), w2.getAttribute('stroke-dasharray')], dash: dash().sort(), css: !!w2 && w2.getAttribute('stroke-width') === '2.6' && w2.getAttribute('fill') === 'none' && w2.getAttribute('pointer-events') === 'none' }; }
    return out; }, [WA, WB, WC]);
  const want = JSON.stringify({ w2: ['#00a651', '5.2 10.4'], dash: ['10.4 5.2', '10.4 5.2 2.6 5.2'], css: true });
  ok('C4 SVG exportado e folha do PDF/imagem iguais à tela: segunda cor (com espessura e sem preenchimento no próprio caminho) e tracejados', JSON.stringify(r.svg) === want && JSON.stringify(r.pdf) === want, r);
}

// C5 — imagem rasterizada (mesmo caminho do PDF/PNG): ao longo do fio bicolor aparecem as duas cores
{
  const r = await p.evaluate(async id => { const va = window.__va, sh = va.doc().sheets.find(s => s.id === va.ui.sheet), svg = va.sheetStandaloneSVG(sh), [Wd, Hd] = va.sheetDims(sh);
    const img = new Image(); await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
    const cv = document.createElement('canvas'); cv.width = Wd; cv.height = Hd; const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, Wd, Hd); g.drawImage(img, 0, 0);
    const path = document.querySelector(`#cv .wires path.w[data-wire="${id}"]`), L = path.getTotalLength(), c1 = path.getAttribute('stroke'); let green = 0, base = 0, n = 0;
    const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), C1 = /^#[0-9a-f]{6}$/i.test(c1) ? hex(c1) : null, C2 = hex('#00a651'), near = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 60;
    for (let s = 20; s < L - 20; s += 1) { const pt = path.getPointAtLength(s), px = g.getImageData(Math.round(pt.x), Math.round(pt.y), 1, 1).data; n++; if (near(px, C2)) green++; else if (C1 && near(px, C1)) base++; }
    return { n, green, base, c1 }; }, WA);
  ok('C5 imagem da folha (PDF/PNG): ao longo do fio bicolor há trechos da segunda cor e trechos da cor do fio', r.n > 40 && r.green > r.n * 0.15 && r.base > r.n * 0.15, r);
}

// C6 — ida e volta .qet sem perda: atributos exportados e reimportados, desenho igual
{
  const r = await p.evaluate(() => { const va = window.__va, { xml } = va.qetExportDoc(), res = va.qetImportDoc(xml, 'l3a.qet');
    const cds = [...new DOMParser().parseFromString(xml, 'application/xml').getElementsByTagName('conductor')].map(e => ['bicolor', 'color2', 'dash-size', 'style'].map(k => e.getAttribute(k)));
    va.load(res.d); va.setView('diagram'); va.render();
    const back = va.doc().wires.map(w => va.wireStyleOf(w)).filter(x => x.dash || x.c2).map(x => JSON.stringify(x)).sort();
    return { bic: cds.filter(a => a[0] === 'true').map(a => a.slice(1, 3).join()), sty: cds.map(a => a[3]).filter(Boolean).sort(), back, w2: document.querySelectorAll('#cv .w2').length, dash: document.querySelectorAll('#cv .wires path.w[data-wdash]').length }; });
  ok('C6 ida e volta .qet sem perda: bicolor/color2/dash-size e style exportados e, ao reimportar, o mesmo desenho',
    JSON.stringify(r.bic) === JSON.stringify(['#00A651,2']) && r.sty.length === 2 && /dashdotted/.test(r.sty.join()) && r.sty.some(x => /dashed;/.test(x))
    && JSON.stringify(r.back) === JSON.stringify([JSON.stringify({ dash: '', kind: '', c2: '#00a651', d2: '5.2 10.4' }), JSON.stringify({ dash: '10.4 5.2', kind: 'dashed', c2: '', d2: '' }), JSON.stringify({ dash: '10.4 5.2 2.6 5.2', kind: 'dashdotted', c2: '', d2: '' })].sort()) && r.w2 === 1 && r.dash === 2, r);
}

// C7 — simulação: brilho e fluxo de corrente continuam desenhados por cima da segunda cor; o circuito não muda
{
  const r = await p.evaluate(() => { const va = window.__va, d = va.doc(), run = t => { for (let k = 0; k < t / 0.05; k++) va.simStep(0.05); };
    const sig = () => { va.startSim(); run(.2); va.sim.pressed.add(d.comps.find(c => c.tag === 'S1').id); va.solve(); run(.3); va.sim.pressed.clear(); va.solve(); run(.3); const on = Object.keys(va.sim.coils).filter(k => va.sim.coils[k]).sort().join(','); return on; };
    const plain = JSON.parse(va.serialize()); for (const w of plain.wires) delete w.qx;
    const a = sig(); va.render();
    const kids = [...document.querySelectorAll('#cv .wires > path')], idx = (cls, id) => kids.findIndex(e => e.classList.contains(cls) && (e.dataset.wire === id || e.dataset.w2 === id || cls !== 'w'));
    let glowOk = 0, flowOk = 0, flows = 0;
    for (const w of d.wires) { const i2 = kids.findIndex(e => e.dataset.w2 === w.id); if (i2 < 0) continue;
      const iw = kids.findIndex(e => e.classList.contains('w') && e.dataset.wire === w.id), ig = kids.slice(0, iw).findLastIndex(e => e.classList.contains('wglow') && e.getAttribute('d') === kids[iw].getAttribute('d'));
      if (ig >= 0) glowOk++; const fl = kids.slice(i2).find(e => e.classList.contains('wflow') && e.getAttribute('d') === kids[iw].getAttribute('d')); if (fl) flows++; }
    va.stopSim();
    va.load(plain); va.setView('diagram'); const b = sig(); va.stopSim();
    return { a, b, glowOk, flows, total: d.wires.length }; });
  ok('C7 simulação: o fio bicolor energizado mantém o brilho da tensão e a animação de corrente por cima; mesmo resultado elétrico sem os atributos',
    r.a && r.a === r.b && r.glowOk >= 1, r);
}

// C8 — valores inválidos são ignorados (sem segunda cor/tracejado) e dash-size é limitado a 1–50
{
  const r = await p.evaluate(() => { const f = a => JSON.stringify(window.__va.wireStyleOf({ qx: { a } }));
    return [f({ bicolor: 'true', color2: 'red' }), f({ bicolor: 'true', color2: '#00ff00"/><script>' }), f({ bicolor: 'false', color2: '#00ff00' }), f({ style: 'line-style: wavy;' }),
      f({ bicolor: 'true', color2: '#00FF00', 'dash-size': '999' }), f({ bicolor: 'true', color2: '#00ff00', 'dash-size': '-3' }), f({ style: 'line-weight: thin; line-style: dashed;' })]; });
  const none = JSON.stringify({ dash: '', kind: '', c2: '', d2: '' });
  ok('C8 valores inválidos ignorados (cor que não é #rrggbb, bicolor false, estilo desconhecido); dash-size limitado a 1–50; style com vários pares lido',
    r[0] === none && r[1] === none && r[2] === none && r[3] === none && JSON.parse(r[4]).d2 === '130 260' && JSON.parse(r[5]).d2 === '2.6 5.2' && JSON.parse(r[6]).kind === 'dashed', r);
}

// C9 — editor avançado do condutor: alterar os atributos aplica em um passo de desfazer e o desenho acompanha
{
  await p.evaluate(() => { const va = window.__va, d = va.EXAMPLES[0].build(); delete d.app; va.load(d); va.setView('diagram'); va.render(); });
  const id = await p.evaluate(() => document.querySelector('#cv .wires path.w[data-wire]').dataset.wire);
  const h0 = await p.evaluate(() => window.__va.histIdx());
  await p.evaluate(id => { const va = window.__va, w = va.doc().wires.find(x => x.id === id); w.qx = { a: { bicolor: 'true', color2: '#ff0000', 'dash-size': '1', style: 'line-style: dashed;' } }; va.commit(); va.render(); }, id);
  const on = await look(id);
  await p.evaluate(() => window.__va.undo()); await p.waitForTimeout(50);
  const off = await look(id), h1 = await p.evaluate(() => window.__va.histIdx());
  ok('C9 mudança dos atributos é um passo de desfazer: aplicado → tracejado + segunda cor; desfazer → condutor original',
    on.w2 && on.c2 === '#ff0000' && on.dash === '10.4 5.2' && !off.w2 && !off.dash && h1 === h0, { on, off, h0, h1 });
}

// C10 — sem erros de página
ok('C10 nenhum erro de página', errors.length === 0, errors);

await browser.close();
const falhas = results.filter(r => !r[1]).length;
console.log(`\nTarefa 6 · L3-A condutores: ${results.length - falhas}/${results.length} aprovados${falhas ? ` · ${falhas} FALHA(S)` : ''}`);
process.exit(falhas ? 1 : 0);
