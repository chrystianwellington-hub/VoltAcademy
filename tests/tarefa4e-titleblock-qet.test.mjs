// Tarefa 4 · fase T4-E — modelos de cartucho ⇄ .titleblock e modelos embutidos no .qet (importar desenhando, exportar nativos).
// Usa só um modelo de teste escrito aqui (nenhum arquivo de terceiros). Uso: node scripts/build-standalone.mjs && node tests/tarefa4e-titleblock-qet.test.mjs
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch();
const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true })).newPage();
const errors = [];
p.on('pageerror', e => errors.push(e.message));
await p.goto(pathToFileURL(join(here, '../dist/VoltAcademy-Comandos-Eletricos.html')).href);
await p.waitForFunction(() => window.__va && window.__va.EXAMPLES && window.__va.tbParseTitleblock);
const results = [];
const ok = (name, pass, obs) => { results.push([name, !!pass]); console.log(`${pass ? 'OK   ' : 'FALHA'} ${name}${pass || obs === undefined ? '' : '  · ' + JSON.stringify(obs).slice(0, 900)}`); };
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const TB = `<?xml version="1.0" encoding="UTF-8"?>
<titleblocktemplate name="teste-va">
 <information>Modelo de teste VoltAcademy</information>
 <logos>
  <logo name="marca.png" type="png" storage="base64">${PNG}</logo>
  <logo name="vetor.svg" type="svg" storage="xml"><svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="10" height="10" onload="alert(1)"><script>alert(2)</script><rect width="10" height="10" fill="red"/><image xlink:href="http://exemplo.invalid/x.png" width="5" height="5"/></svg></logo>
  <logo name="__proto__" type="png" storage="base64">${PNG}</logo>
 </logos>
 <grid cols="t30%;40px;r100%;" rows="20;30;">
  <logo row="0" col="0" rowspan="1" name="" resource="marca.png"/>
  <field row="0" col="1" colspan="1" name="autor" displaylabel="true" align="right" valign="top" hadjust="true" fontsize="8"><value><translation lang="en">%author</translation></value><label><translation lang="en">Author</translation><translation lang="pt_BR">Autor</translation></label></field>
  <field row="1" col="1" name="data" displaylabel="false" align="center" valign="bottom" fontsize="7"><value><translation lang="en">%{date} / %{folio-id}</translation></value><label/></field>
  <logo row="1" col="2" name="" resource="Sem logo"/>
 </grid>
</titleblocktemplate>`;
const exIdx = await p.evaluate(() => window.__va.EXAMPLES.findIndex(e => e.build().comps.length >= 6));
const load = model => p.evaluate(([i, m]) => { const va = window.__va, d = va.EXAMPLES[i].build(); d.company = 'Volt Ltda'; if (m) va.sheetModelApply(d, d.sheets[0], m); va.load(d); va.setView('diagram'); va.ui.sheet = va.doc().sheets[0].id; va.render(); }, [exIdx, model]);

// ---------- leitura do formato .titleblock ----------
const rd = await p.evaluate(TB => { const va = window.__va, { T, warn } = va.tbParseTitleblock(TB), at = (r, c) => T.cells.find(x => x.r === r && x.c === c);
  const svg = atob(T.logos['vetor.svg'].split(',')[1]), a = at(0, 1), dt = at(1, 1);
  return { name: T.name, qet: T.qet, info: T.info, cols: T.cols, rows: T.rows, n: T.cells.length, logoCell: at(0, 0) && at(0, 0).kind === 'logo' && at(0, 0).rs === 2 && at(0, 0).logo === 'marca.png',
    autor: a && a.cs === 2 && a.ha === 'r' && a.va === 't' && a.fs === 16 && a.label === 'Autor' && a.showLabel && a.value === '%{author}', data: dt && dt.ha === 'c' && dt.va === 'b' && dt.fs === 14 && dt.value === '%{date} / %{folio-id}' && !dt.showLabel,
    semLogo: at(1, 2) && at(1, 2).kind === 'empty', logos: Object.keys(T.logos).sort(), svgSafe: !/script|onload|exemplo\.invalid/.test(svg) && /<rect/.test(svg), warn: warn.length }; }, TB);
ok('R1 lê grade (% do total, px→mm, % do restante; linhas px→mm), vãos do QET, alinhamentos, fonte e rótulo em português', rd.name === 'teste-va' && rd.qet === 'teste-va' && rd.info === 'Modelo de teste VoltAcademy' && JSON.stringify(rd.cols) === JSON.stringify([{ w: 30, u: 't%' }, { w: 20, u: 'mm' }, { w: 100, u: 'r%' }]) && JSON.stringify(rd.rows) === '[10,15]' && rd.n === 4 && rd.logoCell && rd.autor && rd.data, rd);
ok('R2 variáveis na forma antiga (%author) viram %{author}; célula de logotipo sem imagem fica vazia (nunca o logotipo do VoltAcademy)', rd.autor && rd.semLogo, rd);
ok('R3 logotipos: PNG e SVG lidos; SVG sem script, eventos nem endereço externo; nome “__proto__” recusado', JSON.stringify(rd.logos) === '["marca.png","vetor.svg"]' && rd.svgSafe && rd.warn === 1, rd);
const bad = await p.evaluate(() => { const va = window.__va, t = x => { try { va.tbParseTitleblock(x); return 'aceitou'; } catch (e) { return e.message; } };
  return { root: t('<definition/>'), dtd: t('<!DOCTYPE x [<!ENTITY a "b">]><titleblocktemplate name="x"><grid cols="10px;" rows="10;"/></titleblocktemplate>'), grid: t('<titleblocktemplate name="x"><grid cols="abc;" rows="10;"/></titleblocktemplate>'), xml: t('<titleblocktemplate') }; });
ok('R4 recusa arquivo que não é modelo, XML com DOCTYPE/ENTITY, grade inválida e XML quebrado (mensagem clara, nada muda)', /titleblocktemplate/.test(bad.root) && /DOCTYPE/.test(bad.dtd) && /grade/.test(bad.grid) && /XML/.test(bad.xml), bad);

// ---------- escrita e ida-e-volta ----------
const rt = await p.evaluate(PNG => { const va = window.__va, d = { ...va.doc(), logo: 'data:image/png;base64,' + PNG }, out = {};
  const key = (t, ref) => JSON.stringify({ cols: t.cols, rows: t.rows.map((v, i) => ref.rows[i] === 0 ? 0 : v), cells: t.cells.map(c => c.kind === 'empty' || (c.kind === 'text' && !c.value.trim() && !c.label.trim()) ? [c.r, c.c, c.rs, c.cs] : c.kind === 'logo' ? [c.r, c.c, c.rs, c.cs, 'logo'] : [c.r, c.c, c.rs, c.cs, c.label, c.showLabel, c.value, c.ha, c.va, Math.round(c.fs / 2)]) });
  for (const [id, T0] of Object.entries(va.TB_BUILTIN)) { const T = va.sanitizeTpl(va.tbNormalize(JSON.parse(JSON.stringify(T0)))), x = va.tbTitleblockFile(d, T), U = va.tbParseTitleblock(x).T; out[id] = key(T, T) === key(U, T) && /^<\?xml/.test(x) && (!!U.logos || !T.cells.some(c => c.kind === 'logo')); }   // V5: Compacto não tem célula de logotipo
  return out; }, PNG);
ok('W1 os 5 modelos VoltAcademy (V5: + Compacto, sem logotipo) saem em .titleblock (com o logotipo do projeto embutido) e voltam com a mesma grade, textos, variáveis, alinhamento e fonte (pt inteiro); altura flexível vira fixa', Object.values(rt).every(Boolean) && Object.keys(rt).length === 5, rt);

// ---------- editor: abrir e exportar .titleblock ----------
await load('personalizado');
await p.evaluate(() => { window.showSaveFilePicker = undefined; window.__va.runAction('sheet.tbedit'); }); await p.waitForSelector('#tbeCanvas svg [data-cell]');
await p.setInputFiles('#tbeTbFile', { name: 'teste-va.titleblock', mimeType: 'application/xml', buffer: Buffer.from(TB) });
await p.waitForFunction(() => window.__va.tbeState() && window.__va.tbeState().T.name === 'teste-va');
const ed = await p.evaluate(() => { const E = window.__va.tbeState(); return { id: E.id, n: E.T.cells.length, msg: document.querySelector('#tbeMsg').textContent, img: !!document.querySelector('#tbeCanvas image') }; });
ok('U1 editor: “Abrir .titleblock…” carrega o modelo do arquivo (como cópia nova) e mostra o logotipo', ed.id === null && ed.n === 4 && /teste-va/.test(ed.msg) && ed.img, ed);
await p.click('#tbeSave'); await p.waitForTimeout(150);
const sv = await p.evaluate(() => { const va = window.__va, d = va.doc(), sh = d.sheets[0], T = d.tbt[sh.tb]; return { id: sh.tb, qet: T.qet, logos: Object.keys(T.logos || {}).length, img: va.frameSVG(d, sh).includes('<image') }; });
ok('U2 salvar põe o modelo no projeto, na folha, com o logotipo do arquivo', /^custom-/.test(sv.id) && sv.qet === 'teste-va' && sv.logos === 2 && sv.img, sv);
const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#tbeRoot [data-tbe="exporttb"]')]);
const dtx = readFileSync(await dl.path(), 'utf8');
const back = await p.evaluate(x => { const T = window.__va.tbParseTitleblock(x).T; return { name: T.name, n: T.cells.length, logos: Object.keys(T.logos || {}).length }; }, dtx);
ok('U3 “Exportar .titleblock” baixa um arquivo válido que volta igual', /\.titleblock$/.test(dl.suggestedFilename()) && back.name === 'teste-va' && back.n === 4 && back.logos === 2, { f: dl.suggestedFilename(), back });
await p.click('#tbeRoot [data-tbe="close"]'); await p.waitForTimeout(250);

// ---------- .qet: exportar modelo nativo, importar desenhando, preservar, editar ----------
await load('personalizado');
const q = await p.evaluate(() => { const va = window.__va, d = va.doc(), T = d.tbt[d.sheets[0].tb]; T.cells.find(c => c.label === 'AUTOR').value = '%{machine}';
  const x = va.qetExportDoc(d).xml, dg = (x.match(/<diagram[^>]*>/) || [''])[0];
  return { x, block: /<titleblocktemplates><titleblocktemplate name="voltacademy-custom-1"/.test(x), attr: /titleblocktemplate="voltacademy-custom-1"/.test(dg) && /titleblocktemplateCollection="embedded"/.test(dg), valid: !new DOMParser().parseFromString(x, 'application/xml').getElementsByTagName('parsererror').length }; });
ok('Q1 exportar .qet: o modelo da folha vai embutido no projeto e a folha aponta para ele (XML válido)', q.block && q.attr && q.valid, { ...q, x: undefined });
const xv = q.x.replace(/(<diagram[^>]*>)/, '$1<properties><property name="machine">M-01</property></properties>');
const im = await p.evaluate(x => { const va = window.__va, { d, report } = va.qetImportDoc(x, 'teste.qet'); va.load(d); const D = va.doc(), sh = D.sheets[0], T = D.tbt && D.tbt[sh.tb];
  return { tb: sh.tb, qet: T && T.qet, box: sh.tbBox, stable: T && va.tbHash(T) === T.qh, vars: sh.vars, frame: va.frameSVG(D, sh).includes('M-01'), rep: report.titleblocks, v: JSON.parse(va.serialize()).version }; }, xv);
ok('Q2 importar .qet: o modelo embutido é desenhado na folha (faixa inferior) e as variáveis da folha do QET resolvem', /^qet-/.test(im.tb) && im.qet === 'voltacademy-custom-1' && im.box.pos === 'bottom' && im.frame && im.vars.machine === 'M-01' && im.rep.templates === 1 && im.rep.sheets === 1 && im.v === 6, im);
const un = await p.evaluate(() => { const va = window.__va, D = va.doc(), j = JSON.parse(va.serialize()); va.load(j); const D2 = va.doc(), T = D2.tbt[D2.sheets[0].tb];
  const plan = va.tbQetPlan(D2, D2.qx), x = va.qetExportDoc(D2).xml, n = (x.match(/<titleblocktemplate name="voltacademy-custom-1"/g) || []).length;
  return { stable: va.tbHash(T) === T.qh, plan: plan.xml.size, n, attr: /titleblocktemplate="voltacademy-custom-1"/.test((x.match(/<diagram[^>]*>/) || [''])[0]) }; });
ok('Q3 sem alteração, salvar/reabrir mantém a impressão digital e o .qet reemite o modelo original preservado (uma vez só)', un.stable && un.plan === 0 && un.n === 1 && un.attr, un);
const edq = await p.evaluate(() => { const va = window.__va, D = va.doc(), T = D.tbt[D.sheets[0].tb]; T.cells.find(c => c.kind === 'text').value = 'EDITADO-VA';
  const x = va.qetExportDoc(D).xml, n = (x.match(/<titleblocktemplate name="voltacademy-custom-1"/g) || []).length, back = va.qetImportDoc(x, 'b.qet').d;
  return { n, has: x.includes('EDITADO-VA'), back: Object.values(back.tbt).some(t => t.cells.some(c => c.value === 'EDITADO-VA')) }; });
ok('Q4 modelo importado e editado: o .qet substitui o original (sem duplicar) e reimporta com a edição', edq.n === 1 && edq.has && edq.back, edq);
const cp = await p.evaluate(() => { const va = window.__va; va.runAction('sheet.tbedit'); return true; }); await p.waitForSelector('#tbeCanvas svg [data-cell]');
await p.click('#tbeRoot [data-tbe="dup"]'); await p.waitForTimeout(150);
const dup = await p.evaluate(() => { const va = window.__va, D = va.doc(), E = va.tbeState(), T = D.tbt[E.id]; return { id: E.id, qet: T.qet, qh: T.qh }; });
ok('Q5 Duplicar um modelo do .qet cria um modelo novo (não substitui o original na exportação)', cp && /^custom-/.test(dup.id) && !dup.qet && !dup.qh, dup);
await p.evaluate(() => { const va = window.__va; va.tbeState().dirty = false; va.closeModal(); });

// ---------- projetos sem modelo continuam iguais ----------
await load('');
const cl = await p.evaluate(() => { const va = window.__va, x = va.qetExportDoc().xml; return { block: /<titleblocktemplates/.test(x), def: /titleblocktemplate="default"/.test(x), vars: va.tbVars(va.doc(), va.doc().sheets[0]).filename === '' }; });
ok('C1 folha com o cartucho clássico: .qet sem bloco de modelos e com titleblocktemplate="default", como antes', !cl.block && cl.def && cl.vars, cl);

ok('T4-E sem erros de página', errors.length === 0, errors.slice(0, 5));
await browser.close();
const nOk = results.filter(r => r[1]).length;
console.log(`Cartucho .titleblock/.qet (T4-E): ${nOk}/${results.length} testes passaram`);
process.exit(nOk === results.length ? 0 : 1);
