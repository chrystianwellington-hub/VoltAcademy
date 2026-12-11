// Validação da biblioteca QElectroTech importada (V9.2), no navegador, sobre dist/qet-lib:
//   todos os símbolos carregam (lazy) · renderização SVG válida · bornes = coordenadas originais × escala ·
//   orientação dos bornes · geometria dentro do retângulo declarado · cache IndexedDB · licença presente.
// Uso: node scripts/build-standalone.mjs && node tests/qet-library.test.mjs
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url)), libDir = join(here, '../dist/qet-lib');
const results = [];
const check = (n, ok, extra = '') => results.push([n, !!ok, extra]);
check('Licença CC-BY e atribuição publicadas junto da biblioteca', existsSync(join(libDir, 'LICENSE-ELEMENTS.txt')) && /CC-BY|Creative Commons/i.test(readFileSync(join(libDir, 'LICENSE-ELEMENTS.txt'), 'utf8')) && /CC-BY|Creative Commons/.test(readFileSync(join(libDir, 'NOTICE.md'), 'utf8')));
const rep = JSON.parse(readFileSync(join(libDir, 'import-report.json'), 'utf8'));
check(`Relatório: fonte ${rep.sourceCount} = importados ${rep.imported}, falhas ${rep.failed}`, rep.sourceCount === rep.imported && rep.failed === 0);

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const p = await ctx.newPage(), errors = [];
p.on('pageerror', e => errors.push(e.message));
const url = pathToFileURL(join(here, '../dist/VoltAcademy-Comandos-Eletricos.html')).href;
await p.goto(url); await p.waitForTimeout(600);
const r = await p.evaluate(async () => {
  const va = window.__va, L = va.QetLib, S = va.QET_S;
  const t0 = performance.now(); await L.loadIndex(); const tIndex = performance.now() - t0;
  const before = L.defs.size;
  const ids = L.idx.e.map(e => e[0]);
  await L.ensure(ids);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('width', '2000'); svg.setAttribute('height', '2000');
  svg.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden'; document.body.appendChild(svg);
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); svg.appendChild(g);
  const bad = { parse: [], term: [], dir: [], nan: [], box: [] }; let terms = 0;
  const DIR = { n: '0,-1', s: '0,1', e: '1,0', w: '-1,0' };
  for (const id of ids) {
    const T0 = va.TYPES['qet~' + id], D = L.defs.get(id);
    if (!T0 || !D) { bad.parse.push(id); continue; }
    const s = T0.draw({ tag: 'X1' });
    if (/NaN|undefined|Infinity/.test(s)) bad.nan.push(D.path);
    const doc = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${s}</svg>`, 'image/svg+xml');
    if (doc.querySelector('parsererror')) { bad.parse.push(D.path); continue; }
    D.t.forEach((t, i) => { terms++; const [x, y] = T0.terms['t' + i];
      if (Math.abs(x - t[1] * S) > 1e-6 || Math.abs(y - t[2] * S) > 1e-6) bad.term.push(D.path);
      if (T0.tdirs['t' + i].join(',') !== DIR[t[3]]) bad.dir.push(D.path); });
    // geometria (sem textos, cujo tamanho depende da fonte) dentro do retângulo declarado ± 1 passo de grade
    g.innerHTML = s.replace(/<text[\s\S]*?<\/text>/g, '');
    const b = g.childNodes.length ? g.getBBox() : { x: 0, y: 0, width: 0, height: 0 }, tol = 10 * S + 6;
    const x0 = -D.hx * S - tol, y0 = -D.hy * S - tol, x1 = (D.w - D.hx) * S + tol, y1 = (D.h - D.hy) * S + tol;
    if (b.width + b.height > 0 && (b.x < x0 || b.y < y0 || b.x + b.width > x1 || b.y + b.height > y1)) bad.box.push(D.path);
  }
  svg.remove();
  return { n: ids.length, loaded: L.defs.size - before, shards: L.shards.size, nShards: L.idx.shards, terms, tIndex, stats: { ...L.stats }, bad: Object.fromEntries(Object.entries(bad).map(([k, v]) => [k, { n: v.length, ex: v.slice(0, 8) }])) };
});
check(`Índice e todos os ${r.nShards} shards carregados sob demanda (${r.loaded} definições)`, r.loaded === r.n && r.shards === r.nShards);
check(`Renderização SVG válida para ${r.n} símbolos`, r.bad.parse.n === 0 && r.bad.nan.n === 0, JSON.stringify([r.bad.parse, r.bad.nan]));
check(`Bornes: ${r.terms} coordenadas = original × escala`, r.bad.term.n === 0, JSON.stringify(r.bad.term));
check('Bornes: orientação n/s/e/w preservada', r.bad.dir.n === 0, JSON.stringify(r.bad.dir));
const boxPct = r.bad.box.n / r.n;
check(`Geometria dentro do retângulo declarado (fora: ${r.bad.box.n})`, boxPct < 0.02, JSON.stringify(r.bad.box));
// cache: ao recarregar, os shards vêm do IndexedDB
await p.waitForTimeout(2500); await p.reload(); await p.waitForTimeout(600);
const c2 = await p.evaluate(async () => { const L = window.__va.QetLib; await L.loadIndex(); await L.ensure(L.idx.e.slice(0, 400).map(e => e[0])); return { ...L.stats }; });
check(`Cache: recarga usa IndexedDB (cache ${c2.cache}, rede ${c2.script})`, c2.cache > 0 && c2.script === 0);
check('Sem erros de JavaScript', errors.length === 0, errors.join(' | '));
await browser.close();
let ok = 0; for (const [n, v, x] of results) { console.log(`${v ? 'OK  ' : 'FALHA'} ${n}${!v && x ? ' → ' + x : ''}`); ok += v; }
console.log(`\n${ok}/${results.length} verificações da biblioteca passaram · índice em ${Math.round(r.tIndex)} ms · fora do retângulo: ${JSON.stringify(r.bad.box)}`);
process.exit(ok === results.length ? 0 : 1);
