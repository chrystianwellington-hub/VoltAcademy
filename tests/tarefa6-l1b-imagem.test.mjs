// Tarefa 6 · Lote 1 · L1-B — exportar a folha em PNG e JPEG (Ctrl+Shift+X, menu Projeto, Listas e relatórios).
// Lê os arquivos baixados: assinatura, tamanho em pixels pedido, conteúdo igual ao SVG da mesma folha, sem seleção/guias,
// preto e branco quando pedido, limite do canvas, projeto intocado.
// Uso: node scripts/build-standalone.mjs && node tests/tarefa6-l1b-imagem.test.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..');
const results = [];
const ok = (name, pass, obs) => { results.push([name, !!pass]); console.log(`${pass ? 'OK   ' : 'FALHA'} ${name}${pass || obs === undefined ? '' : '  · ' + JSON.stringify(obs).slice(0, 900)}`); };
const errors = [];
const browser = await chromium.launch();
const p = await (await browser.newContext({ viewport: { width: 1280, height: 800 }, acceptDownloads: true })).newPage();
p.on('pageerror', e => errors.push(e.message));
await p.goto(pathToFileURL(join(root, 'dist/VoltAcademy-Comandos-Eletricos.html')).href);
await p.waitForFunction(() => window.__va && window.__va.exportImageDialog);
await p.evaluate(() => { const va = window.__va; window.showSaveFilePicker = undefined; va.load(va.EXAMPLES[1].build()); va.setView('diagram'); va.render(); });
const antes = await p.evaluate(() => ({ s: window.__va.serialize(), h: window.__va.histIdx() }));

// dimensões lidas do próprio arquivo
const pngDims = b => b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) && b.slice(12, 16).toString() === 'IHDR' ? [b.readUInt32BE(16), b.readUInt32BE(20)] : null;
const jpgDims = b => { if (b[0] !== 0xff || b[1] !== 0xd8) return null; let i = 2; while (i < b.length) { if (b[i] !== 0xff) return null; const m = b[i + 1], L = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + L; } return null; };
async function baixar(fmt, scale, mono = false, custom) {
  await p.evaluate(() => window.__va.closeModal());
  await p.keyboard.press('Control+Shift+X'); await p.waitForSelector('#imGo');
  await p.selectOption('#imFmt', fmt);
  if (custom !== undefined) { await p.selectOption('#imScale', 'custom'); await p.fill('#imCustom', String(custom)); }
  else if (fmt !== 'svg') await p.selectOption('#imScale', String(scale));
  if (await p.isChecked('#imMono') !== mono) await p.click('#imMono');
  const info = await p.textContent('#imInfo');
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.click('#imGo')]);
  const buf = fs.readFileSync(await dl.path());
  return { buf, name: dl.suggestedFilename(), info, closed: await p.evaluate(() => document.querySelector('#modal').hidden) };
}
// compara a imagem baixada com o SVG da mesma folha rasterizado no mesmo tamanho (fração de pixels diferentes)
const comparar = (buf, mime, mono) => p.evaluate(async ([b64, mime, mono]) => {
  const va = window.__va, sh = va.doc().sheets.find(s => s.id === va.ui.sheet), load = src => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = src; });
  const a = await load(`data:${mime};base64,${b64}`), w = a.naturalWidth, h = a.naturalHeight;
  const px = img => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(img, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
  const A = px(a), B = px(await load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(va.sheetStandaloneSVG(sh, { mono }))));
  let diff = 0, cor = 0, escuro = 0; const tol = mime === 'image/jpeg' ? 48 : 0;
  for (let k = 0; k < A.length; k += 4) { if (Math.abs(A[k] - B[k]) + Math.abs(A[k + 1] - B[k + 1]) + Math.abs(A[k + 2] - B[k + 2]) > tol) diff++; if (Math.max(A[k], A[k + 1], A[k + 2]) - Math.min(A[k], A[k + 1], A[k + 2]) > 60) cor++; if (A[k] + A[k + 1] + A[k + 2] < 300) escuro++; }
  const n = A.length / 4; return { w, h, diff: diff / n, cor: cor / n, escuro: escuro / n };
}, [buf.toString('base64'), mime, mono]);

// M1 — atalho Ctrl+Shift+X abre o diálogo; Ctrl+X continua recortando
{
  await p.keyboard.press('Control+Shift+X');
  const d = await p.evaluate(() => ({ open: !!document.querySelector('#imGo'), fmts: [...document.querySelectorAll('#imFmt option')].map(o => o.value), info: document.querySelector('#imInfo').textContent }));
  await p.evaluate(() => window.__va.closeModal());
  const cut = await p.evaluate(() => { const va = window.__va, c = va.doc().comps.find(x => x.sheet === va.ui.sheet); va.ui.multi = new Set([c.id]); va.ui.sel = { kind: 'comp', id: c.id }; return va.doc().comps.length; });
  await p.keyboard.press('Control+x');
  const depois = await p.evaluate(() => ({ n: window.__va.doc().comps.length, modal: !document.querySelector('#modal').hidden }));
  await p.evaluate(() => { window.__va.undo(); window.__va.ui.sel = null; window.__va.ui.multi = new Set(); window.__va.render(); });
  ok('M1 Ctrl+Shift+X abre "Exportar imagem da folha" (PNG, JPEG, SVG, DXF; 2× por padrão); Ctrl+X sem Shift continua recortando',
    d.open && JSON.stringify(d.fmts) === '["png","jpeg","svg","dxf"]' && /^\d+ × \d+ px$/.test(d.info) && depois.n === cut - 1 && !depois.modal, { d, cut, depois });
}

// M2 — PNG 2×: arquivo baixado com o tamanho pedido e igual ao SVG da folha
const plan2 = await p.evaluate(() => { const va = window.__va; return va.sheetImagePlan(va.doc().sheets.find(s => s.id === va.ui.sheet), 2); });
const P2 = await baixar('png', 2);
const d2 = pngDims(P2.buf), c2 = await comparar(P2.buf, 'image/png', false);
ok(`M2 PNG 2× baixado (${P2.name}): assinatura PNG, ${plan2.w} × ${plan2.h} px como mostrado no diálogo, conteúdo igual ao SVG da folha`,
  d2 && d2[0] === plan2.w && d2[1] === plan2.h && plan2.w === plan2.W * 2 && P2.info === `${plan2.w} × ${plan2.h} px` && /\.png$/.test(P2.name) && P2.closed && c2.diff < 0.001 && c2.escuro > 0.001, { d2, plan2, info: P2.info, c2 });

// M3 — JPEG 1×
const P1 = await baixar('jpeg', 1), d1 = jpgDims(P1.buf), c1 = await comparar(P1.buf, 'image/jpeg', false);
ok(`M3 JPEG 1× baixado (${P1.name}): assinatura JPEG, ${plan2.W} × ${plan2.H} px, fundo branco, conteúdo igual ao SVG (tolerância de compressão)`,
  d1 && d1[0] === plan2.W && d1[1] === plan2.H && /\.jpg$/.test(P1.name) && c1.diff < 0.01, { d1, c1 });

// M4 — seleção, fio selecionado, guias e simulação não entram na imagem
{
  await p.evaluate(() => { const va = window.__va, c = va.doc().comps.find(x => x.sheet === va.ui.sheet), w = va.doc().wires[0]; va.ui.multi = new Set([c.id]); va.ui.sel = { kind: 'wire', id: w.id }; va.ui.multiWires = new Set([w.id]); va.ui.guides = [{ x: 200 }, { y: 200 }]; va.render(); });
  const S = await baixar('png', 2), cS = await comparar(S.buf, 'image/png', false);
  const igual = Buffer.compare(S.buf, P2.buf) === 0;
  await p.evaluate(() => { const va = window.__va; va.ui.sel = null; va.ui.multi = new Set(); va.ui.multiWires = new Set(); va.ui.guides = null; va.render(); });
  ok('M4 com componente e fio selecionados e guias na tela, o PNG sai idêntico ao sem seleção (sem guias, seleção ou indicadores)', igual && cS.diff < 0.001, { igual, cS });
}

// M5 — preto e branco
{
  const M = await baixar('png', 1, true), cm = await comparar(M.buf, 'image/png', true), cc = await comparar(P2.buf, 'image/png', false), cx = await comparar(P2.buf, 'image/png', true);   // cx: controle — colorida × SVG mono tem de diferir
  ok('M5 "Preto e branco" gera a impressão técnica: sem pixels coloridos, igual ao SVG monocromático; a colorida tem cor', cm.diff < 0.001 && cm.cor === 0 && cc.cor > 0 && cx.diff > 0.001, { cm: { diff: cm.diff, cor: cm.cor }, cc: cc.cor, cx: cx.diff });
}

// M6 — escala personalizada e limite do canvas
{
  const C = await baixar('png', 0, false, 1.5), dc = pngDims(C.buf);
  const lim = await p.evaluate(async () => { const va = window.__va, sh = va.doc().sheets.find(s => s.id === va.ui.sheet), L = va.sheetImagePlan(sh, 8), I = va.IMG_OUT;
    va.exportImageDialog(); document.querySelector('#imScale').value = 'custom'; const inp = document.querySelector('#imCustom'); inp.hidden = false; inp.value = '8'; inp.dispatchEvent(new Event('input'));
    const txt = document.querySelector('#imInfo').textContent; va.closeModal();
    return { L, txt, okLim: L.capped && L.w <= I.maxSide && L.h <= I.maxSide && L.w * L.h <= I.maxPx && L.scale < 8, low: va.sheetImagePlan(sh, 0.01).scale, bad: va.sheetImagePlan(sh, 'x').scale }; });
  ok('M6 escala personalizada 1,5× vale no arquivo; 8× é reduzida ao limite do navegador e o diálogo avisa; escala inválida volta ao padrão',
    dc && dc[0] === Math.round(plan2.W * 1.5) && dc[1] === Math.round(plan2.H * 1.5) && lim.okLim && /reduzida para/.test(lim.txt) && lim.low === 0.25 && lim.bad === 2, { dc, lim });
}

// M7 — SVG pelo mesmo diálogo = SVG da exportação existente
{
  const V = await baixar('svg'), ref = await p.evaluate(() => { const va = window.__va; return '<?xml version="1.0" encoding="UTF-8"?>\n' + va.sheetStandaloneSVG(va.doc().sheets.find(s => s.id === va.ui.sheet), { mono: va.ui.vmode === 'tech' }); });
  ok('M7 formato SVG no diálogo baixa o mesmo arquivo da exportação SVG existente', V.buf.toString('utf8') === ref && /\.svg$/.test(V.name) && /Vetorial/.test(V.info), { name: V.name, n: V.buf.length, ref: ref.length });
}

// M8 — menu Projeto e Listas e relatórios
{
  const m = await p.evaluate(() => { const va = window.__va, it = va.wsMenuItems().flatMap(g => g[1]).find(x => x[0] === 'img'); return { it, svg: va.wsMenuItems().flatMap(g => g[1]).some(x => x[0] === 'svg') }; });
  await p.evaluate(() => window.__va.V94_CMDS.img()); const viaMenu = await p.evaluate(() => !!document.querySelector('#imGo'));
  await p.evaluate(() => { window.__va.closeModal(); window.__va.reportsDialog('comp'); }); await p.click('#rpImg'); const viaListas = await p.evaluate(() => !!document.querySelector('#imGo'));
  await p.evaluate(() => window.__va.closeModal());
  ok('M8 menu Projeto tem "Exportar imagem da folha (PNG, JPEG)…" (Ctrl+Shift+X) ao lado do SVG; Listas e relatórios também abre o diálogo',
    m.it && m.it[2] === 'Ctrl+Shift+X' && m.it[3] === true && m.svg && viaMenu && viaListas, { m, viaMenu, viaListas });
}

// M9 — exportar não altera o projeto nem o histórico
{
  const depois = await p.evaluate(() => ({ s: window.__va.serialize(), h: window.__va.histIdx() }));
  ok('M9 exportar imagens não altera o projeto nem o histórico de desfazer', depois.s === antes.s && depois.h === antes.h, { h: [antes.h, depois.h] });
}

ok('L1-B sem erros de página', errors.length === 0, errors.slice(0, 5));
await browser.close();
const nOk = results.filter(r => r[1]).length;
console.log(`Imagem da folha PNG/JPEG (L1-B): ${nOk}/${results.length} testes passaram`);
process.exit(nOk === results.length ? 0 : 1);
