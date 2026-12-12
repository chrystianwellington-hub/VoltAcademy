// V9.7 — Implantação Web: serve www/ por HTTP com os cabeçalhos gerados (www/_headers) e verifica, num navegador real,
// que a aplicação funciona sem instalação local, sob CSP estrita, sem violações nem recursos externos obrigatórios.
// Uso: npm run build:web && node tests/web-deploy.test.mjs
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..'), www = join(root, 'www');
if (!existsSync(join(www, 'index.html')) || !existsSync(join(www, '_headers'))) { console.error('Rode antes: npm run build:web'); process.exit(1); }
// interpreta o _headers (formato Netlify/Cloudflare Pages) para servir exatamente o que será implantado
const rules = []; let cur = null;
for (const ln of readFileSync(join(www, '_headers'), 'utf8').split('\n')) { if (!ln.trim() || ln.startsWith('#')) continue; if (!/^\s/.test(ln)) { cur = { pat: ln.trim(), h: {} }; rules.push(cur); } else if (cur) { const i = ln.indexOf(':'); cur.h[ln.slice(0, i).trim()] = ln.slice(i + 1).trim(); } }
const match = (pat, p) => pat === p || (pat.endsWith('*') && p.startsWith(pat.slice(0, -1)));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };
const hits = new Map();
const srv = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p === '/') p = '/index.html';
  const f = normalize(join(www, p)); if (!f.startsWith(www) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  const h = { 'Content-Type': MIME[extname(f)] || 'application/octet-stream' }; for (const r of rules) if (match(r.pat, p)) Object.assign(h, r.h);
  hits.set(p, h); res.writeHead(200, h); res.end(readFileSync(f));
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${srv.address().port}/`;
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch(), results = [], errors = [], violations = [], external = new Set();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addInitScript(() => document.addEventListener('securitypolicyviolation', e => (window.__csp = window.__csp || []).push(e.violatedDirective + ' ' + (e.blockedURI || '').slice(0, 80))));
const w = await ctx.newPage();
w.on('pageerror', e => errors.push(e.message));
w.on('console', m => { if (/Content Security Policy|Refused to/i.test(m.text())) violations.push(m.text().slice(0, 200)); });
await w.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => { external.add(new URL(r.request().url()).host); r.abort(); });   // sem rede externa
const t0 = Date.now(); await w.goto(base); await w.waitForFunction(() => !!window.__va); const loadMs = Date.now() - t0;
const head = hits.get('/index.html') || {};
results.push(['Servido por HTTP com CSP sem unsafe-inline em scripts, nosniff, no-referrer e frame-ancestors', /script-src 'self' 'sha256-/.test(head['Content-Security-Policy'] || '') && !/script-src[^;]*unsafe-inline/.test(head['Content-Security-Policy']) && head['X-Content-Type-Options'] === 'nosniff' && head['Referrer-Policy'] === 'no-referrer' && /frame-ancestors 'self'/.test(head['Content-Security-Policy'])]);
results.push([`Aplicação inicia no navegador sem instalação local (${loadMs} ms, sem rede externa)`, await w.evaluate(() => !!window.__va && !!window.__VOLT_BUILD)]);
// biblioteca sob demanda (index + shards), busca e inserção de símbolo QET
await w.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[1].build()); va.setView('diagram'); });
await w.evaluate(() => document.querySelector('[data-folder="Biblioteca"]').click()); await w.waitForTimeout(1200);
await w.evaluate(() => { const va = window.__va; va.LibUI.open.add('el'); va.LibUI.open.add('el.rel'); va.setActiveCategory('Biblioteca'); }); await w.waitForTimeout(1500);
const lib = await w.evaluate(async () => { const va = window.__va, n = document.querySelectorAll('#folders [data-part^="qet~"]').length, s = va.qetSearch('contacteur').length; const k = document.querySelector('#folders [data-part^="qet~"]').dataset.part; await va.QetLib.ensure([k.slice(4)]); const c = va.addComp(k, 600, 300); va.render(); return { n, s, placed: !!document.querySelector(`#world [data-comp="${c.id}"]`), shards: va.QetLib.shards.size }; });
results.push([`Biblioteca QElectroTech por HTTP: índice e ${lib.shards} shard(s) sob demanda, busca e inserção`, lib.n > 0 && lib.s > 0 && lib.placed && lib.shards >= 1 && /max-age/.test((hits.get('/qet-lib/index.js') || {})['Cache-Control'] || '')]);
// simulação, 3D (WebGL), exportações e impressão sob a mesma CSP
const ops = await w.evaluate(async () => { const va = window.__va, o = {}; va.load(va.v95AcceptanceDoc()); va.setView('diagram'); va.startSim(); for (let i = 0; i < 50; i++) va.simStep(0.02); va.TagRegistry.write('T:D:S1', true); for (let i = 0; i < 10; i++) va.simStep(0.02); va.TagRegistry.write('T:D:S1', false); for (let i = 0; i < 30; i++) va.simStep(0.02); o.k1 = !!va.sim.coils.K1;
  va.set3D && va.set3D(true); await new Promise(r => setTimeout(r, 400)); o.gl = !!document.querySelector('canvas'); va.set3D && va.set3D(false); va.stopSim();
  o.svg = va.sheetStandaloneSVG(va.doc().sheets[0]).length > 1000; const fr = document.createElement('iframe'); document.body.appendChild(fr); fr.contentWindow.document.open(); fr.contentWindow.document.write(va.printSheetsHTML()); fr.contentWindow.document.close(); await new Promise(r => setTimeout(r, 300)); o.print = fr.contentWindow.document.querySelectorAll('svg').length > 0; fr.remove();
  for (const v of ['operate', 'tags', 'monitor', 'ladder', 'home', 'lab', 'diagram']) { va.setView(v); await new Promise(r => setTimeout(r, 60)); } return o; });
results.push(['Simulação CLP/HMI, vista 3D, exportação SVG, impressão e todas as áreas funcionam sob a CSP', ops.k1 && ops.gl && ops.svg && ops.print]);
const csp = await w.evaluate(() => window.__csp || []);
results.push([`Nenhuma violação de CSP (${csp.length + violations.length}) e nenhum erro de JavaScript (${errors.length})`, csp.length === 0 && violations.length === 0 && errors.length === 0]);
results.push([`Recursos externos apenas opcionais (fontes): ${[...external].join(', ') || 'nenhum'}`, [...external].every(h => /^fonts\.(googleapis|gstatic)\.com$/.test(h))]);
await browser.close(); srv.close();
for (const [n, ok] of results) console.log(ok ? 'ok   ' : 'FALHA', n);
if (csp.length || violations.length || errors.length) console.log([...csp, ...violations, ...errors].slice(0, 10));
const fail = results.filter(r => !r[1]).length; console.log(`${results.length - fail}/${results.length} verificações de implantação Web`); process.exit(fail ? 1 : 0);
