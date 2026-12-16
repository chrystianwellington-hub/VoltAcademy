// Tarefa 6 · Lote 3 · L3-C — textos dinâmicos do elemento e variáveis de projeto/folha desenhados no esquema.
// <dynamic_texts> do elemento (texto livre, informação, composto com %{…}) aparece na tela, no SVG, na imagem e no PDF;
// legível com rotação/espelho; opção Exibir para ocultar na tela; .qet ida e volta.
// Uso: node scripts/build-standalone.mjs && node tests/tarefa6-l3c-textos.test.mjs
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
await p.goto(URL); await p.waitForFunction(() => window.__va && window.__va.dynTextsSVG);
await p.evaluate(() => { const o = JSON.parse(localStorage.getItem('va.ws.prefs') || '{}'); delete o.dynOff; localStorage.setItem('va.ws.prefs', JSON.stringify(o)); });

const DT = `<dynamic_texts>
 <dynamic_elmt_text x="30" y="-20" rotation="0" uuid="{11111111-1111-4111-8111-111111111111}" font="Sans Serif,9,-1,5,50,0,0,0,0,0" text_from="UserText" frame="false" text_width="-1"><text>Livre &lt;b&gt;x&lt;/b&gt;</text><color>#000000</color></dynamic_elmt_text>
 <dynamic_elmt_text x="30" y="0" rotation="0" uuid="{22222222-2222-4222-8222-222222222222}" font="Sans Serif,9,-1,5,50,0,0,0,0,0" text_from="ElementInfo" frame="false" text_width="-1"><text/><info_name>manufacturer</info_name><color>#1f4e9a</color></dynamic_elmt_text>
 <dynamic_elmt_text x="30" y="20" rotation="0" uuid="{33333333-3333-4333-8333-333333333333}" font="Sans Serif,9,-1,5,50,0,0,0,0,0" text_from="CompositeText" frame="false" text_width="-1"><text/><composite_text>%{label} · %{manufacturer_reference} · %{projecttitle} fl.%{folio-id} · %{area} · %{naoexiste}</composite_text><color>#000000</color></dynamic_elmt_text>
</dynamic_texts>`;
// projeto: exemplo 0 com textos dinâmicos na bobina K1, informações do elemento e variável de projeto "area"
const monta = (extra = {}) => p.evaluate(([DT, extra]) => { const va = window.__va, d = va.EXAMPLES[0].build(); delete d.app; d.project = 'Projeto L3C'; d.vars = { area: 'A10' };
  const k = d.comps.find(c => c.type === 'bobina'); k.qx = { x: [DT] }; k.qinfo = { manufacturer: 'Fabricante X', manufacturer_reference: 'REF-123' }; Object.assign(k, extra);
  va.load(d); va.setView('diagram'); va.render(); return va.doc().comps.find(c => c.type === 'bobina').id; }, [DT, extra]);
const texts = (root = '#cv') => p.evaluate(root => [...document.querySelectorAll(`${root} .dyntx text`)].map(t => t.textContent), root);

// D1 — projetos sem textos dinâmicos ficam idênticos (nenhum grupo .dyntx em nenhum exemplo)
{
  const r = await p.evaluate(() => { const va = window.__va; let n = 0; va.EXAMPLES.forEach(e => { const d = e.build(); delete d.app; va.load(d); va.setView('diagram'); for (const sh of va.doc().sheets) { va.ui.sheet = sh.id; if (/dyntx/.test(va.exportSheetSVG())) n++; } }); return n; });
  ok('D1 projetos sem textos dinâmicos ficam idênticos: nenhum dos 27 exemplos ganha textos', r === 0, r);
}

// D2 — texto livre, informação do elemento e texto composto resolvidos
const K = await monta();
const t0 = await texts();
ok('D2 texto livre, informação (fabricante) e texto composto (%{label}, %{manufacturer_reference}) desenhados com o valor resolvido',
  t0.length === 3 && t0[0] === 'Livre <b>x</b>' && t0[1] === 'Fabricante X' && t0[2].startsWith('K1 · REF-123 · '), t0);

// D3 — variáveis de projeto e de folha no texto composto; variável inexistente fica vazia
ok('D3 variáveis do projeto e da folha: %{projecttitle}, %{folio-id} e a variável de projeto %{area}; %{naoexiste} fica vazia',
  t0[2] === 'K1 · REF-123 · Projeto L3C fl.1 · A10 · ', t0[2]);

// D4 — posição em relação ao ponto de inserção do elemento; cor do texto
{
  const r = await p.evaluate(id => { const c = window.__va.doc().comps.find(x => x.id === id), g = document.querySelector(`#cv [data-comp="${id}"]`), t = g.querySelectorAll('.dyntx text');
    const pt = el => { const b = el.getBBox(), m = el.getCTM(), w = document.querySelector('#cv g[transform]').getCTM().inverse().multiply(m); return [b.x * w.a + b.y * w.c + w.e, b.x * w.b + b.y * w.d + w.f]; };
    return { c: [c.x, c.y], p: [...t].map(pt).map(v => v.map(Math.round)), fill: [...t].map(e => e.getAttribute('fill')) }; }, K);
  const S = 2;   // escala QET → cena
  const dx = r.p.map(q => q[0] - r.c[0]), dy = r.p.map(q => q[1] - r.c[1]);
  ok('D4 posição relativa ao elemento como no QET (x crescente para a direita, y = −20, 0, +20 em ordem) e cor do texto',
    dx.every(v => Math.abs(v - 34 * S) < 12) && dy[0] < dy[1] && dy[1] < dy[2] && Math.abs((dy[2] - dy[0]) - 40 * S) < 6 && r.fill[1] === '#1f4e9a', { r, dx, dy });
}

// D5 — legível com rotação e espelho: o texto continua horizontal e não espelhado
{
  const r = [];
  for (const ex of [{ rot: 90 }, { rot: 180, mx: true }, { rot: 270 }]) {
    await monta(ex);
    r.push(await p.evaluate(() => [...document.querySelectorAll('#cv .dyntx text')].map(t => { const m = t.getCTM(), w = document.querySelector('#cv g[transform]').getCTM().inverse().multiply(m); return [Math.round(w.a * 100) / 100, Math.round(w.b * 100) / 100, Math.round(w.d * 100) / 100]; })));
  }
  ok('D5 elemento girado 90°/270° ou girado e espelhado: os textos continuam horizontais e não espelhados (matriz identidade de rotação)', r.every(L => L.length === 3 && L.every(([a, b, d]) => a === 1 && b === 0 && d === 1)), r);
}

// D6 — SVG exportado e folha do PDF/imagem com os mesmos textos da tela
{
  await monta();
  const r = await p.evaluate(() => { const va = window.__va, sh = va.doc().sheets.find(s => s.id === va.ui.sheet), f = svg => [...new DOMParser().parseFromString(svg, 'image/svg+xml').querySelectorAll('.dyntx text')].map(t => t.textContent);
    return { scr: [...document.querySelectorAll('#cv .dyntx text')].map(t => t.textContent), svg: f(va.exportSheetSVG()), pdf: f(va.sheetStandaloneSVG(sh)) }; });
  ok('D6 SVG exportado e folha usada no PDF/imagem trazem os mesmos textos da tela', r.scr.length === 3 && JSON.stringify(r.svg) === JSON.stringify(r.scr) && JSON.stringify(r.pdf) === JSON.stringify(r.scr), r);
}

// D7 — Exibir › Textos dinâmicos: oculta só na tela (preferência local); exportação continua com os textos
{
  await p.click('#bMenu'); await p.waitForSelector('#gMenu:not([hidden])');
  const m0 = await p.evaluate(() => { const b = document.querySelector('#gMenu [data-gm="view.dyntext"]'); return b && [b.textContent.replace(/\s+/g, ' ').trim(), b.getAttribute('aria-checked'), b.closest('.mg') && b.closest('.mg').getAttribute('aria-label')]; });
  await p.click('#gMenu [data-gm="view.dyntext"]'); await p.waitForTimeout(60);
  const off = await p.evaluate(() => ({ n: document.querySelectorAll('#cv .dyntx').length, svg: (window.__va.exportSheetSVG().match(/class="dyntx"/g) || []).length, pref: JSON.parse(localStorage.getItem('va.ws.prefs') || '{}').dynOff, ser: /dynOff/.test(window.__va.serialize()) }));
  await p.evaluate(() => window.__va.runAction('view.dyntext')); await p.waitForTimeout(60);
  const on = await p.evaluate(() => document.querySelectorAll('#cv .dyntx').length);
  ok('D7 menu Exibir › "Textos dinâmicos dos elementos" (marcado por padrão) oculta os textos só na tela; o SVG exportado continua com eles; preferência local, fora do projeto',
    m0 && /Textos dinâmicos/.test(m0[0]) && m0[1] === 'true' && /Exibir/.test(m0[2] || '') && off.n === 0 && off.svg === 1 && off.pref === true && !off.ser && on === 1, { m0, off, on });
}

// D8 — modos Técnico, Didático e Simulação: textos presentes e traçado (bornes, condutores) igual
{
  const r = await p.evaluate(() => { const va = window.__va, out = {};
    for (const m of ['tech', 'edu', 'sim']) { va.setVisualMode(m); va.render(); out[m] = { n: document.querySelectorAll('#cv .dyntx text').length, w: [...document.querySelectorAll('#cv .wires path.w')].map(e => e.getAttribute('d')).join('|'), t: [...document.querySelectorAll('#cv circle.term')].map(e => e.getAttribute('cx') + ',' + e.getAttribute('cy')).join('|') }; }
    va.setVisualMode('tech'); va.render(); return out; });
  ok('D8 modos Técnico, Didático e Simulação: os 3 textos aparecem e o traçado de condutores e bornes não muda', ['tech', 'edu', 'sim'].every(m => r[m].n === 3 && r[m].w === r.tech.w && r[m].t === r.tech.t), Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v.n])));
}

// D9 — TAG alterada atualiza %{label}; .qet ida e volta preserva e desenha os textos
{
  const r = await p.evaluate(id => { const va = window.__va, c = va.doc().comps.find(x => x.id === id); c.tag = 'K9'; va.commitNow(); va.render();
    const lab = [...document.querySelectorAll('#cv .dyntx text')].map(t => t.textContent)[2];
    const { xml } = va.qetExportDoc(), res = va.qetImportDoc(xml, 'l3c.qet'); va.load(res.d); va.setView('diagram'); va.render();
    return { lab, xmlHas: /text_from="CompositeText"/.test(xml), back: [...document.querySelectorAll('#cv .dyntx text')].map(t => t.textContent) }; }, K);
  ok('D9 mudar a TAG atualiza %{label}; ida e volta .qet preserva os textos dinâmicos e eles continuam desenhados',
    r.lab.startsWith('K9 · ') && r.xmlHas && r.back.length === 3 && r.back[0] === 'Livre <b>x</b>' && r.back[1] === 'Fabricante X' && r.back[2].startsWith('K9 · REF-123'), r);
}

// D10 — valores com marcação viram texto (sem elementos criados); XML inválido é ignorado sem erro
{
  const r = await p.evaluate(() => { const va = window.__va, d = va.EXAMPLES[0].build(); delete d.app; const k = d.comps.find(c => c.type === 'bobina');
    k.qx = { x: ['<dynamic_texts><dynamic_elmt_text x="0" y="0" text_from="UserText"><text>&lt;img src=x onerror=alert(1)&gt;</text></dynamic_elmt_text></dynamic_texts>'] }; va.load(d); va.setView('diagram'); va.render();
    const a = { img: document.querySelectorAll('#cv .dyntx img, #cv img').length, txt: [...document.querySelectorAll('#cv .dyntx text')].map(t => t.textContent) };
    const c = va.doc().comps.find(x => x.type === 'bobina'); c.qx = { x: ['<dynamic_texts><dynamic_elmt_text'] }; va.render(); a.bad = document.querySelectorAll('#cv .dyntx').length; return a; });
  ok('D10 texto com marcação aparece como texto (sem elemento criado) e bloco XML inválido é ignorado', r.img === 0 && r.txt[0] === '<img src=x onerror=alert(1)>' && r.bad === 0, r);
}

ok('D11 nenhum erro de página', errors.length === 0, errors);
await browser.close();
const falhas = results.filter(r => !r[1]).length;
console.log(`\nTarefa 6 · L3-C textos dinâmicos: ${results.length - falhas}/${results.length} aprovados${falhas ? ` · ${falhas} FALHA(S)` : ''}`);
process.exit(falhas ? 1 : 0);
