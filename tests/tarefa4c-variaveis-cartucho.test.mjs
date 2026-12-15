// Tarefa 4 · fase T4-C — cliente e metadados por folha no cartucho, prévia ao vivo dos valores resolvidos.
// Uso: node scripts/build-standalone.mjs && node tests/tarefa4c-variaveis-cartucho.test.mjs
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
await p.waitForFunction(() => window.__va && window.__va.EXAMPLES && window.__va.tbPreviewHTML);
const results = [];
const ok = (name, pass, obs) => { results.push([name, !!pass]); console.log(`${pass ? 'OK   ' : 'FALHA'} ${name}${pass || obs === undefined ? '' : '  · ' + JSON.stringify(obs).slice(0, 900)}`); };
const exIdx = await p.evaluate(() => window.__va.EXAMPLES.findIndex(e => e.build().comps.length >= 6));
const load = model => p.evaluate(([i, m]) => { const va = window.__va, d = va.EXAMPLES[i].build(); d.meta = { client: 'Indústria ACME', plant: 'P1', drawing: 'DW-42' }; d.company = 'Volt Ltda'; if (m) va.sheetModelApply(d, d.sheets[0], m); va.load(d); va.setView('diagram'); va.ui.sheet = va.doc().sheets[0].id; va.render(); }, [exIdx, model]);
const tbv = k => p.evaluate(k => { const e = document.querySelector(`#dTbPrev [data-tbv="${k}"], #pmTbPrev [data-tbv="${k}"]`); return e && e.textContent; }, k);
const prevSvg = () => p.evaluate(() => { const e = document.querySelector('#dTbPrev svg, #pmTbPrev svg'); return e ? e.textContent : ''; });

// ---------- variáveis do projeto ----------
await load('inferior');
const v1 = await p.evaluate(() => { const va = window.__va, d = va.doc(), sh = d.sheets[0], V = va.tbVars(d, sh); return { client: V.client, drawing: V.drawing, plant: V.plant, help: Object.keys(va.TB_VAR_HELP).length }; });
ok('V1 cliente, nº do desenho e instalação vêm das Propriedades do projeto; 15 variáveis documentadas', v1.client === 'Indústria ACME' && v1.drawing === 'DW-42' && v1.plant === 'P1' && v1.help === 15, v1);

// ---------- prévia ao vivo na folha ----------
const before = await p.evaluate(() => window.__va.serialize());
await p.evaluate(() => window.__va.runAction('sheet.props')); await p.waitForSelector('#dTbPrev svg');
const p0 = { rev: await tbv('indexrev'), svg: await prevSvg() };
await p.fill('#dSRev', 'Q7'); await p.fill('#dDesc', 'Comando do motor M9'); await p.fill('#dSLoc', 'QD-77'); await p.fill('#dCompany', 'Nova Empresa SA');
const p1 = { rev: await tbv('indexrev'), loc: await tbv('locmach'), desc: await tbv('description'), comp: await tbv('company'), svg: await prevSvg() };
ok('P1 prévia ao vivo: revisão, descrição, localização da folha e empresa aparecem no cartucho da prévia enquanto se digita', p0.rev !== 'Q7' && p1.rev === 'Q7' && p1.loc === 'QD-77' && p1.desc === 'Comando do motor M9' && p1.comp === 'Nova Empresa SA' && /Q7/.test(p1.svg) && /Comando do motor M9/.test(p1.svg) && /Nova Empresa SA/.test(p1.svg), { p0, p1 });
const mid = await p.evaluate(() => window.__va.serialize());
ok('P2 a prévia não altera o projeto antes de salvar', mid === before);
await p.click('#sheet [data-close]'); await p.waitForTimeout(250);
const afterCancel = await p.evaluate(() => window.__va.serialize());
ok('P3 cancelar não altera nada', afterCancel === before);
await p.evaluate(() => window.__va.runAction('sheet.props')); await p.waitForSelector('#dTbPrev svg');
await p.fill('#dSPlant', 'P2<b>'); await p.fill('#dSLoc', 'QD-01'); await p.fill('#dSRev', 'C'); await p.click('#dSave'); await p.waitForTimeout(200);
const sv = await p.evaluate(() => { const va = window.__va, d = va.doc(), sh = d.sheets[0], f = va.frameSVG(d, sh), x = va.qetExportDoc().xml, dg = (x.match(/<diagram[^>]*>/) || [''])[0]; return { plant: sh.plant, loc: sh.loc, rev: sh.rev, inFrame: f.includes('P2b') && f.includes('>C<'), qet: /plant="P2b"/.test(dg) && /locmach="QD-01"/.test(dg) }; });
ok('S1 salvar grava instalação/localização da folha (sem < >), o cartucho mostra os valores e o .qet exporta plant/locmach da folha', sv.plant === 'P2b' && sv.loc === 'QD-01' && sv.rev === 'C' && sv.inFrame && sv.qet, sv);
await p.evaluate(() => window.__va.undo());
const un = await p.evaluate(() => { const sh = window.__va.doc().sheets[0]; return { plant: sh.plant, loc: sh.loc }; });
ok('S2 Ctrl+Z desfaz os metadados da folha', !un.plant && !un.loc, un);

// ---------- cartucho clássico também usa os metadados da folha ----------
await load('');
const lg = await p.evaluate(() => { const va = window.__va, d = va.doc(), sh = d.sheets[0]; const a = va.frameSVG(d, sh); sh.plant = 'PX'; sh.loc = 'LY'; const b = va.frameSVG(d, sh); return { a: a.includes('=P1'), b: b.includes('=PX') && b.includes('+LY') }; });
ok('L1 cartucho clássico: instalação/localização da folha têm prioridade sobre as do projeto', lg.a && lg.b, lg);

// ---------- prévia no diálogo do projeto ----------
await load('logo');
await p.evaluate(() => window.__va.projectPropsDialog()); await p.waitForSelector('#pmTbPrev svg');
await p.fill('#pm_client', 'Cliente Novo'); await p.click('#pmRevAdd');
const pp = { client: await tbv('client'), rev: await tbv('indexrev') };
ok('J1 Propriedades do projeto: prévia do cartucho atualiza com cliente digitado e nova revisão', pp.client === 'Cliente Novo' && pp.rev === 'A', pp);
await p.click('#pmSave'); await p.waitForTimeout(150);
const js = await p.evaluate(() => { const va = window.__va, d = va.doc(); return { c: d.meta.client, r: d.revs && d.revs[d.revs.length - 1].i, v: va.tbVars(d, d.sheets[0]).client }; });
ok('J2 salvar aplica cliente e revisão; variáveis do cartucho resolvem os valores novos', js.c === 'Cliente Novo' && js.r === 'A' && js.v === 'Cliente Novo', js);

// ---------- variável desconhecida e personalizada ----------
const uk = await p.evaluate(() => { const va = window.__va, d = va.doc(), sh = d.sheets[0]; va.sheetModelApply(d, sh, 'personalizado'); const T = d.tbt[sh.tb]; T.cells.find(c => c.label === 'AUTOR').value = '%{responsavel}';
  const a = va.tbPreviewHTML(d, sh); sh.vars = { responsavel: 'Eng. Ana' }; const b = va.tbPreviewHTML(d, sh), f = va.frameSVG(d, sh); return { warn: /Variável sem valor no modelo/.test(a) && a.includes('%{responsavel}'), ok: !/Variável sem valor/.test(b) && b.includes('Eng. Ana') && f.includes('Eng. Ana'), used: [...va.tbUsedVars(T)].includes('responsavel') }; });
ok('U1 variável usada no modelo e sem valor é avisada na prévia; ao definir na folha, resolve no cartucho', uk.warn && uk.ok && uk.used, uk);
const save = await p.evaluate(() => { const va = window.__va, j = JSON.parse(va.serialize()); va.load(j); const sh = va.doc().sheets[0]; return { v: j.version, vars: sh.vars, tb: sh.tb }; });
ok('U2 salvar/reabrir mantém modelo e variáveis; version 6', save.v === 6 && save.vars.responsavel === 'Eng. Ana' && /^custom-/.test(save.tb), save);

ok('T4-C sem erros de página', errors.length === 0, errors.slice(0, 5));
await browser.close();
const nOk = results.filter(r => r[1]).length;
console.log(`Variáveis do cartucho (T4-C): ${nOk}/${results.length} testes passaram`);
process.exit(nOk === results.length ? 0 : 1);
