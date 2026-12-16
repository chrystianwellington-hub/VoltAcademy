// Tarefa 6 · Lote 3 · L3-F — exportar a folha em DXF (gerador próprio, ASCII R12, milímetros, 5 camadas).
// O teste tem o próprio leitor de DXF (pares código/valor) e confere estrutura, camadas, coordenadas e textos.
// Uso: node scripts/build-standalone.mjs && node tests/tarefa6-l3f-dxf.test.mjs
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..');
const results = [];
const ok = (name, pass, obs) => { results.push([name, !!pass]); console.log(`${pass ? 'OK   ' : 'FALHA'} ${name}${pass || obs === undefined ? '' : '  · ' + JSON.stringify(obs).slice(0, 900)}`); };
const errors = [];
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, acceptDownloads: true });
const URL = pathToFileURL(join(root, 'dist/VoltAcademy-Comandos-Eletricos.html')).href;
const p = await ctx.newPage(); p.on('pageerror', e => errors.push(e.message));
await p.goto(URL); await p.waitForFunction(() => window.__va && window.__va.sheetDXF);

// ---- leitor DXF do teste: pares (código, valor) → seções, tabelas e entidades ----
function parseDXF(txt) {
  const L = txt.split(/\r?\n/); if (L[L.length - 1] === '') L.pop();
  if (L.length % 2) throw new Error('número ímpar de linhas');
  const pairs = []; for (let i = 0; i < L.length; i += 2) { const c = L[i].trim(); if (!/^-?\d+$/.test(c)) throw new Error(`código inválido na linha ${i + 1}: ${c}`); pairs.push([+c, L[i + 1]]); }
  const out = { sections: [], header: {}, layers: {}, styles: [], ents: [], eof: pairs.length && pairs[pairs.length - 1][0] === 0 && pairs[pairs.length - 1][1] === 'EOF' };
  let i = 0; const next = () => pairs[i++];
  while (i < pairs.length) { const [c, v] = next(); if (c !== 0) continue; if (v === 'EOF') break; if (v !== 'SECTION') throw new Error('esperado SECTION, veio ' + v);
    const [, name] = next(); out.sections.push(name);
    if (name === 'HEADER') { let key = null; while (!(pairs[i][0] === 0 && pairs[i][1] === 'ENDSEC')) { const [c2, v2] = next(); if (c2 === 9) { key = v2; out.header[key] = {}; } else if (key) out.header[key][c2] = v2; } next(); }
    else if (name === 'TABLES') { while (!(pairs[i][0] === 0 && pairs[i][1] === 'ENDSEC')) { const [c2, v2] = next(); if (c2 === 0 && v2 === 'LAYER') { const e = {}; while (pairs[i][0] !== 0) { const [c3, v3] = next(); e[c3] = v3; } out.layers[e[2]] = e; } else if (c2 === 0 && v2 === 'STYLE') { const e = {}; while (pairs[i][0] !== 0) { const [c3, v3] = next(); e[c3] = v3; } out.styles.push(e[2]); } } next(); }
    else if (name === 'ENTITIES') { while (!(pairs[i][0] === 0 && pairs[i][1] === 'ENDSEC')) { const [c2, v2] = next(); if (c2 !== 0) throw new Error('entidade sem código 0'); const e = { type: v2, g: [] }; while (pairs[i][0] !== 0) e.g.push(next()); out.ents.push(e); } next(); }
    else { while (!(pairs[i][0] === 0 && pairs[i][1] === 'ENDSEC')) next(); next(); } }
  // monta POLYLINE + VERTEX + SEQEND
  const E = [], f = (e, c) => { const x = e.g.find(q => q[0] === c); return x ? x[1] : undefined; }, n = (e, c) => +f(e, c);
  for (let k = 0; k < out.ents.length; k++) { const e = out.ents[k];
    if (e.type === 'POLYLINE') { const pts = []; k++; while (out.ents[k] && out.ents[k].type === 'VERTEX') { pts.push([n(out.ents[k], 10), n(out.ents[k], 20)]); k++; } if (!out.ents[k] || out.ents[k].type !== 'SEQEND') throw new Error('POLYLINE sem SEQEND'); E.push({ type: 'POLYLINE', layer: f(e, 8), closed: (n(e, 70) & 1) === 1, pts }); }
    else if (e.type === 'LINE') E.push({ type: 'LINE', layer: f(e, 8), pts: [[n(e, 10), n(e, 20)], [n(e, 11), n(e, 21)]] });
    else if (e.type === 'CIRCLE') E.push({ type: 'CIRCLE', layer: f(e, 8), pts: [[n(e, 10), n(e, 20)]], r: n(e, 40) });
    else if (e.type === 'TEXT') E.push({ type: 'TEXT', layer: f(e, 8), pts: [[n(e, 10), n(e, 20)]], h: n(e, 40), s: f(e, 1), rot: n(e, 50) || 0 });
    else E.push({ type: e.type, layer: f(e, 8), pts: [] }); }
  out.E = E; return out;
}
const dec = s => String(s).replace(/\\U\+([0-9A-Fa-f]{4,6})/g, (_, h) => String.fromCodePoint(parseInt(h, 16)));

// D1 — estrutura e cabeçalho
const ex0 = await p.evaluate(() => { const va = window.__va, d = va.EXAMPLES[0].build(); delete d.app; va.load(d); va.setView('diagram'); va.render();
  const D = va.doc(), sh = D.sheets[0], k1 = D.comps.find(c => c.type === 'bobina'), on = id => { const c = D.comps.find(x => x.id === id); return c && c.sheet === sh.id; };
  const w = D.wires.find(w => (w.pts || []).length === 0 && on(w.a.c) && on(w.b.c)) || D.wires.find(w => on(w.a.c) && on(w.b.c));
  const ta = va.termPos(w.a.c, w.a.t), tb = va.termPos(w.b.c, w.b.t);
  return { dxf: va.sheetDXF(sh), dims: va.sheetDims(sh), k1: k1.tag, ta, tb, wno: String(w.no), proj: D.project, sheet: sh.name, nComp: D.comps.filter(c => c.sheet === sh.id).length };
});
let X = null; try { X = parseDXF(ex0.dxf); } catch (e) { X = { err: e.message }; }
const W = ex0.dims[0] / 4, H = ex0.dims[1] / 4;
ok('D1 DXF ASCII válido pelo leitor do teste: HEADER, TABLES, ENTITIES e EOF; versão AC1009 (R12); unidades em mm ($INSUNITS 4)', X && !X.err && X.eof && X.sections.join() === 'HEADER,TABLES,ENTITIES' && X.header.$ACADVER[1] === 'AC1009' && X.header.$INSUNITS[70] === '4', X && (X.err || X.sections));
ok('D2 limites da folha em mm ($EXTMAX = largura × altura da folha A3 paisagem)', X && X.header.$EXTMAX && Math.abs(+X.header.$EXTMAX[10] - W) < .01 && Math.abs(+X.header.$EXTMAX[20] - H) < .01 && Math.abs(W - 420) < .5 && Math.abs(H - 297) < .5, X && X.header.$EXTMAX);
// D3 — camadas
{
  const names = Object.keys(X.layers || {}), used = new Set(X.E.map(e => e.layer));
  ok('D3 5 camadas (MOLDURA, CARTUCHO, SIMBOLOS, CONDUTORES, TEXTOS) declaradas e todas usadas; nenhuma entidade em camada não declarada', names.join() === 'MOLDURA,CARTUCHO,SIMBOLOS,CONDUTORES,TEXTOS' && names.every(n => used.has(n)) && [...used].every(n => names.includes(n)), { names, used: [...used] });
}
// D4 — tipos de entidade e coordenadas dentro da folha
{
  const types = [...new Set(X.E.map(e => e.type))].sort(), all = X.E.flatMap(e => e.pts), out = all.filter(q => !(q[0] >= -0.01 && q[0] <= W + 0.01 && q[1] >= -0.01 && q[1] <= H + 0.01));
  ok('D4 entidades LINE, POLYLINE, CIRCLE e TEXT; todas as coordenadas finitas e dentro da folha (0–420 × 0–297 mm)', ['CIRCLE', 'LINE', 'POLYLINE', 'TEXT'].every(t => types.includes(t)) && all.length > 100 && all.every(q => q.every(Number.isFinite)) && out.length === 0, { types, n: all.length, out: out.slice(0, 5) });
}
// D5 — condutor: coordenadas do fio = bornes convertidos (mm, y para cima)
{
  const mm = q => [q[0] / 4, H - q[1] / 4], A = mm(ex0.ta), B = mm(ex0.tb), near = (q, r) => Math.hypot(q[0] - r[0], q[1] - r[1]) < 0.3;
  const hit = X.E.filter(e => e.layer === 'CONDUTORES' && e.pts.length >= 2 && near(e.pts[0], A) && near(e.pts[e.pts.length - 1], B) || e.layer === 'CONDUTORES' && e.pts.length >= 2 && near(e.pts[0], B) && near(e.pts[e.pts.length - 1], A));
  const num = X.E.some(e => e.type === 'TEXT' && e.s === ex0.wno);
  ok('D5 condutor na camada CONDUTORES começa e termina nos bornes do diagrama convertidos para mm (eixo Y para cima), e o número do fio sai como TEXT', hit.length >= 1 && num, { A, B, wno: ex0.wno, cands: X.E.filter(e => e.layer === 'CONDUTORES').slice(0, 3).map(e => e.pts.slice(0, 2)) });
}
// D6 — textos: TAG do componente, carimbo com nome do projeto, acentos codificados
{
  const T = X.E.filter(e => e.type === 'TEXT'), tags = T.filter(e => e.s === ex0.k1), carimbo = X.E.filter(e => e.layer === 'CARTUCHO').length, acc = T.filter(e => /\\U\+/.test(e.s));
  const byte = ex0.dxf.split('').every(ch => ch.charCodeAt(0) < 256), cp = X.header.$DWGCODEPAGE && X.header.$DWGCODEPAGE[3];
  ok('D6 TAG da bobina como TEXT na camada TEXTOS (altura > 0); página de código ANSI_1252: acentos latinos em 1 byte (TÍTULO) e o que não cabe como \\U+XXXX (setas, travessão)', tags.length >= 1 && tags.every(e => e.layer === 'TEXTOS' && e.h > 0) && carimbo > 0 && byte && cp === 'ANSI_1252' && T.some(e => /[À-ÿ]/.test(e.s)) && acc.length > 0 && acc.every(e => !/\\U\+00[A-F]/.test(e.s)), { tags: tags.length, carimbo, cp, acc: acc.slice(0, 3).map(e => e.s) });
}
// D7 — moldura: retângulo da folha fechado
{
  const rects = X.E.filter(e => e.layer === 'MOLDURA' && e.type === 'POLYLINE' && e.closed && e.pts.length === 4), big = rects.filter(e => { const xs = e.pts.map(q => q[0]), ys = e.pts.map(q => q[1]); return Math.max(...xs) - Math.min(...xs) > W * .9 && Math.max(...ys) - Math.min(...ys) > H * .85; });
  ok('D7 moldura: retângulo fechado (POLYLINE com 4 vértices) cobrindo a folha na camada MOLDURA', big.length >= 1, { rects: rects.length });
}
// D8 — elemento girado: TEXT com rotação e símbolo QET com curvas viram polilinhas
{
  const r = await p.evaluate(() => { const va = window.__va, d = va.EXAMPLES[0].build(); delete d.app; const c = d.comps.find(c => c.type === 'bobina'); c.rot = 90; va.load(d);
    const E = va.sheetDXFEntities(va.doc().sheets[0]).ents; return { rotTxt: E.filter(e => e.t === 'text' && e.rot).length, sub: va.dxfPathSubs('M0 0 L10 0 l0 10 H0 z M5 5 v3'), curve: va.dxfPathSubs('M0 0 C 1 1 2 2 3 3') }; });
  ok('D8 trechos retos de caminho viram polilinhas exatas (fechadas com Z) e caminhos com curva são amostrados; transformação de rotação aplicada (sem erro)', r.sub.length === 2 && r.sub[0].closed && r.sub[0].pts.length === 4 && JSON.stringify(r.sub[1].pts) === '[[5,5],[5,8]]' && r.curve === null, r);
}
// D9 — exemplo com 2 folhas: cada folha exporta a própria geometria
{
  const r = await p.evaluate(() => { const va = window.__va, d = va.EXAMPLES[1].build(); delete d.app; va.load(d); const D = va.doc(); return D.sheets.map(sh => va.sheetDXF(sh)); });
  const P = r.map(parseDXF), n = P.map(x => x.E.length);
  ok('D9 projeto com 2 folhas: cada folha gera seu DXF válido, com conteúdo diferente', P.every(x => x.eof && x.E.length > 50) && r[0] !== r[1], n);
}
// D10 — interface: diálogo de imagem com DXF e menu Projeto; arquivo baixado
{
  await p.evaluate(() => { const va = window.__va; window.showSaveFilePicker = undefined; const d = va.EXAMPLES[0].build(); delete d.app; va.load(d); va.setView('diagram'); va.render(); });
  const m = await p.evaluate(() => JSON.stringify(window.__va.wsMenuItems()).includes('"proj.dxf"'));
  await p.evaluate(() => window.__va.exportImageDialog());
  await p.selectOption('#imFmt', 'dxf'); const info = await p.textContent('#imInfo'), sc = await p.evaluate(() => document.querySelector('#imScW').hidden);
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 15000 }), p.click('#imGo')]);
  const path = await dl.path(), txt = readFileSync(path, 'latin1'); let okp = false; try { okp = parseDXF(txt).eof; } catch (e) {}
  const [dl2] = await Promise.all([p.waitForEvent('download', { timeout: 15000 }), p.evaluate(() => window.__va.runAction('proj.dxf'))]);
  ok('D10 Exportar imagem › formato DXF (sem escala, informa mm e camadas) baixa um .dxf válido; Projeto › Exportar folha em DXF também', m && /DXF R12 em milímetros/.test(info) && sc && /\.dxf$/.test(dl.suggestedFilename()) && okp && /\.dxf$/.test(dl2.suggestedFilename()), { m, info, sc, name: dl.suggestedFilename() });
}
// D11 — a exportação não altera o projeto nem a tela
{
  const r = await p.evaluate(() => { const va = window.__va, s0 = va.serialize(), h0 = va.histIdx(), n0 = document.querySelectorAll('#cv').length; va.sheetDXF(va.doc().sheets[0]);
    return { same: va.serialize() === s0, h: va.histIdx() === h0, cv: document.querySelectorAll('#cv').length === n0 && !document.querySelector('.dxfsrc') }; });
  ok('D11 exportar não altera o projeto nem o histórico e não deixa elementos na página', r.same && r.h && r.cv, r);
}
ok('D12 nenhum erro de página', errors.length === 0, errors);
await browser.close();
const falhas = results.filter(r => !r[1]).length;
console.log(`\nTarefa 6 · L3-F DXF: ${results.length - falhas}/${results.length} aprovados${falhas ? ` · ${falhas} FALHA(S)` : ''}`);
process.exit(falhas ? 1 : 0);
