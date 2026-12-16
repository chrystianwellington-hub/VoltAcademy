// Etapa 7 — ferramentas de edição QElectroTech na Web (identidade VoltAcademy).
//  1. preservação: atributos e blocos QET que o VoltAcademy não edita ficam no projeto (qx), sobrevivem a
//     salvar/autosave/reabrir/desfazer e voltam iguais no .qet exportado; a TAG alterada acompanha os textos do usuário;
//     fragmento inválido é descartado e contado (nunca em silêncio); projeto sem dados QET salva idêntico;
//  2. edição rápida no painel lateral: rotação, espelho, informações do elemento, dados QET do condutor,
//     nome/numeração da folha — cada edição com Desfazer/Refazer, autosave e exportação;
//  3. filtro de seleção (janela e Ctrl+A) e exclusão de vários condutores;
//  4. estado do diagrama (seleção, zoom, rolagem, folha, histórico) igual após abrir/fechar painéis e janelas;
//  5. atalhos e menu de contexto mapeados, testados tecla a tecla.
// O .qet de teste é gerado aqui a partir de um exemplo do próprio VoltAcademy (nenhum arquivo do QElectroTech é usado).
// Uso: node scripts/build-standalone.mjs && node tests/etapa7-editor-qet.test.mjs
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch();
const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
p.on('pageerror', e => errors.push(e.message));
await p.goto(pathToFileURL(join(here, '../dist/VoltAcademy-Comandos-Eletricos.html')).href);
await p.waitForFunction(() => window.__va && window.__va.EXAMPLES && window.__va.qxSan);
const results = [];
const ok = (name, pass, obs) => { results.push([name, !!pass]); console.log(`${pass ? 'OK   ' : 'FALHA'} ${name}${pass || obs === undefined ? '' : '  · ' + JSON.stringify(obs).slice(0, 900)}`); };

// ---------- projeto QET sintético com tudo o que o editor não edita ----------
const fx = await p.evaluate(() => {
  const va = window.__va, ex = va.EXAMPLES.find(e => { const d = e.build(); return d.comps.some(c => c.type === 'bobina') && d.wires.length >= 4 && !d.comps.some(c => /^clp/.test(c.type)); });
  va.load(ex.build()); va.setView('diagram');
  const xml = va.qetExportDoc().xml, D = new DOMParser().parseFromString(xml, 'application/xml'), pr = D.documentElement;
  const mk = s => new DOMParser().parseFromString(s, 'application/xml').documentElement;
  const add = (parent, s, before) => { const n = D.importNode(mk(s), true); before ? parent.insertBefore(n, before) : parent.appendChild(n); };
  pr.setAttribute('uuid', '{11111111-2222-3333-4444-555555555555}');
  add(pr, '<newdiagrams><border cols="20" colsize="60"/><conductors type="multi" function="Força"/></newdiagrams>', [...pr.children].find(k => k.tagName === 'diagram'));
  add(pr, '<titleblocktemplates><titleblocktemplate name="cartucho_va"><information>Cartucho de teste</information><grid rows="t;t"/></titleblocktemplate></titleblocktemplates>', [...pr.children].find(k => k.tagName === 'diagram'));
  pr.getElementsByTagName('properties')[0].appendChild(D.importNode(mk('<property name="obra">Obra 42</property>'), true));
  const dg = pr.getElementsByTagName('diagram')[0];
  dg.setAttribute('titleblocktemplate', 'cartucho_va'); dg.setAttribute('titleblocktemplateCollection', 'embedded'); dg.setAttribute('displayAt', 'bottom'); dg.setAttribute('uuid', '{aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee}'); dg.setAttribute('folio', 'F-01');
  add(dg, '<properties><property name="setor">Bombas</property></properties>');
  add(dg, '<images><image format="PNG" x="10" y="10" z="2" is_movable="true">iVBORw0KGgo=</image></images>');
  add(dg, '<tables><table x="0" y="0"><model/></table></tables>');
  dg.getElementsByTagName('shapes')[0].appendChild(D.importNode(mk('<shape type="Polygon" x1="0" y1="0" x2="10" y2="10" closed="true"><pen style="SolidLine" color="#000000" widthF="1"/><points><point x="0" y="0"/><point x="10" y="0"/><point x="5" y="9"/></points></shape>'), true));
  const els = [...dg.getElementsByTagName('elements')[0].children], tags = els.map(e => { const l = [...e.getElementsByTagName('elementInformation')].find(i => i.getAttribute('name') === 'label'); return l ? l.textContent : ''; });
  const ei = tags.findIndex(t => /^K/.test(t)), el = els[ei], tag0 = tags[ei];
  el.setAttribute('uuid', '{0f0f0f0f-1111-2222-3333-444444444444}'); el.setAttribute('freezeLabel', 'true'); el.setAttribute('prefix', 'KM'); el.setAttribute('z', '12');
  const dt = el.getElementsByTagName('dynamic_texts')[0];
  dt.appendChild(D.importNode(mk(`<dynamic_elmt_text text_from="UserText" uuid="{9a9a9a9a-1111-2222-3333-444444444444}" x="5" y="-12"><text>${tag0}</text><color>#000000</color></dynamic_elmt_text>`), true));
  dt.appendChild(D.importNode(mk('<dynamic_elmt_text text_from="ElementInfo" info_name="comment" x="5" y="30"><text/></dynamic_elmt_text>'), true));
  add(el, '<links_uuids><link_uuid uuid="{0f0f0f0f-aaaa-2222-3333-444444444444}"/></links_uuids>');
  add(el, '<properties><property name="estoque">A-12</property></properties>');
  const cd = dg.getElementsByTagName('conductor')[0];
  cd.setAttribute('function', 'Comando'); cd.setAttribute('tension_protocol', '24 Vcc'); cd.setAttribute('formula', '%F-%M'); cd.setAttribute('bicolor', 'true'); cd.setAttribute('color2', '#ffff00'); cd.setAttribute('dash-size', '2'); cd.setAttribute('uuid', '{c0c0c0c0-1111-2222-3333-444444444444}'); cd.setAttribute('num', 'X1-A');
  add(cd, '<sequentialNumbers><unit>7</unit></sequentialNumbers>');
  return { xml: new XMLSerializer().serializeToString(D), example: ex.title || ex.name, ei, tag0, nEl: els.length };
});

// ---------- 1. preservação ----------
const t1 = await p.evaluate(({ xml, ei, tag0 }) => {
  const va = window.__va, o = {};
  const { d, report } = va.qetImportDoc(xml, 'teste-e7.qet');
  o.report = { kept: report.kept, frag: report.preserved.frag, uns: report.unsupported };
  const div = document.createElement('div'); div.innerHTML = va.qetReportHTML(report); o.reportTxt = /Preservado sem edição/.test(div.textContent) && /imagem \(1\)/.test(div.textContent) && /tabela \(1\)/.test(div.textContent) && /forma Polygon \(1\)/.test(div.textContent);
  va.qetImportApply(d, 'open');
  const doc = va.doc(), comps = doc.comps.filter(c => !va.TYPES[c.type].ann), c = comps[ei], w = doc.wires[0];
  o.comp = { tag: c.tag, u: c.qx && c.qx.u, a: c.qx && c.qx.a, kids: (c.qx && c.qx.x || []).map(s => s.slice(0, 20)) };
  o.wire = { qfn: w.qfn, qtp: w.qtp, qfx: w.qfx, qn: w.qn, a: w.qx && w.qx.a, kids: (w.qx && w.qx.x || []).length };
  o.sheet = { folio: doc.sheets[0].folio, a: doc.sheets[0].qx && doc.sheets[0].qx.a, shapes: (doc.sheets[0].qx && doc.sheets[0].qx.shapes || []).length, kids: (doc.sheets[0].qx && doc.sheets[0].qx.x || []).map(s => s.slice(0, 12)) };
  o.proj = { u: doc.qx && doc.qx.a && doc.qx.a.uuid, p: doc.qx && doc.qx.p, kids: (doc.qx && doc.qx.x || []).map(s => s.slice(0, 16)) };
  // salvar (autosave) → reabrir → desfazer/refazer → exportar
  va.saveLocal(); const saved = localStorage.getItem(va.SAVE_KEY); o.savedQx = /"qx"/.test(saved) && /cartucho_va/.test(saved) && /links_uuids/.test(saved);
  va.load(saved, { keepHistory: false }); va.setView('diagram');
  const c2 = va.doc().comps.filter(x => !va.TYPES[x.type].ann)[ei]; c2.tag = 'KX9'; va.commitNow(); va.undo(); va.redo();
  const exp = va.qetExportDoc(), X = new DOMParser().parseFromString(exp.xml, 'application/xml'), P = X.documentElement;
  o.xmlOk = !X.getElementsByTagName('parsererror').length; o.stats = { qxDropped: exp.stats.qxDropped, qxUuid: exp.stats.qxUuid };
  const D2 = X.getElementsByTagName('diagram')[0], E = [...D2.getElementsByTagName('elements')[0].children][ei], C = D2.getElementsByTagName('conductor')[0];
  const at = (n, k) => n && n.getAttribute(k);
  o.out = {
    proj: [at(P, 'uuid'), !!P.getElementsByTagName('newdiagrams').length, !!P.querySelector('titleblocktemplates > titleblocktemplate[name="cartucho_va"]'), [...P.getElementsByTagName('property')].some(x => x.getAttribute('name') === 'obra' && x.textContent === 'Obra 42')],
    diag: [at(D2, 'titleblocktemplate'), at(D2, 'titleblocktemplateCollection'), at(D2, 'displayAt'), at(D2, 'uuid'), at(D2, 'folio'), !!D2.querySelector(':scope > images > image'), !!D2.querySelector(':scope > tables > table'), !!D2.querySelector('shape[type="Polygon"] points'), !!D2.querySelector(':scope > properties > property[name="setor"]')],
    el: [at(E, 'uuid'), at(E, 'freezeLabel'), at(E, 'prefix'), at(E, 'z'), !!E.querySelector('links_uuids > link_uuid'), !!E.querySelector(':scope > properties > property[name="estoque"]'),
      [...E.getElementsByTagName('dynamic_elmt_text')].filter(t => t.getAttribute('text_from') === 'UserText').map(t => t.getElementsByTagName('text')[0].textContent).join(','),
      [...E.getElementsByTagName('elementInformation')].find(i => i.getAttribute('name') === 'label').textContent],
    cd: [at(C, 'function'), at(C, 'tension_protocol'), at(C, 'formula'), at(C, 'bicolor'), at(C, 'color2'), at(C, 'dash-size'), at(C, 'uuid'), !!C.querySelector('sequentialNumbers > unit')]
  };
  // reimportação do exportado: mesmos dados preservados de novo
  const again = va.qetImportDoc(exp.xml, 'rt.qet'); o.again = again.report.preserved.frag === report.preserved.frag && JSON.stringify(again.report.kept) === JSON.stringify(report.kept);
  return o;
}, fx);
ok('Etapa 7-1 importação guarda atributos/blocos QET sem edição (elemento, condutor, folha, projeto) e o relatório os lista como "preservado sem edição" (imagem, tabela, forma Polygon — antes "não suportado")',
  t1.reportTxt && !Object.keys(t1.report.uns).length && t1.report.kept.imagem === 1 && t1.report.kept.tabela === 1 && t1.report.kept['forma Polygon'] === 1
  && t1.comp.u === '0f0f0f0f-1111-2222-3333-444444444444' && t1.comp.a.freezeLabel === 'true' && t1.comp.a.prefix === 'KM' && t1.comp.kids.some(k => k.startsWith('<links_uuids')) && t1.comp.kids.some(k => k.startsWith('<dynamic_texts'))
  && t1.wire.qfn === 'Comando' && t1.wire.qtp === '24 Vcc' && t1.wire.qfx === '%F-%M' && t1.wire.qn === 'X1-A' && t1.wire.a.bicolor === 'true' && t1.wire.kids === 1
  && t1.sheet.folio === 'F-01' && t1.sheet.a.titleblocktemplate === 'cartucho_va' && t1.sheet.shapes === 1 && t1.sheet.kids.some(k => k.startsWith('<images')) && t1.sheet.kids.some(k => k.startsWith('<tables'))
  && t1.proj.u && t1.proj.p.some(e => e[0] === 'obra') && t1.proj.kids.some(k => k.startsWith('<newdiagrams')) && t1.proj.kids.some(k => k.startsWith('<titleblocktem')), t1);
ok('Etapa 7-1 salvar (autosave) → reabrir → desfazer/refazer → exportar: tudo volta no .qet (uuid, links, cartucho, imagem, tabela, Polygon, propriedades, função/protocolo/fórmula/bicolor do condutor)',
  t1.savedQx && t1.xmlOk && t1.stats.qxDropped === 0 && t1.out.proj[0] === '{11111111-2222-3333-4444-555555555555}' && t1.out.proj.slice(1).every(Boolean)
  && t1.out.diag.join('|') === 'cartucho_va|embedded|bottom|{aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee}|F-01|true|true|true|true'
  && t1.out.el.slice(0, 6).join('|') === '{0f0f0f0f-1111-2222-3333-444444444444}|true|KM|12|true|true'
  && t1.out.cd.join('|') === 'Comando|24 Vcc|%F-%M|true|#ffff00|2|{c0c0c0c0-1111-2222-3333-444444444444}|true' && t1.again, t1.out);
ok('Etapa 7-1 TAG alterada no VoltAcademy acompanha o texto do usuário que repetia a TAG antiga (e a informação "label")', t1.out.el[6] === 'KX9' && t1.out.el[7] === 'KX9', { el: t1.out.el, tag0: fx.tag0 });

const t1b = await p.evaluate(() => {
  const va = window.__va, o = {};
  // fragmentos corrompidos/injetados: descartados e contados, XML final continua válido
  const d = va.doc(), c = d.comps.find(x => x.qx);
  c.qx.x.push('<a><b></a>', '</element><evil x="1"/>'); c.qx.a['bad name'] = 'x'; c.qx.a.ok = 'a"b<c>&';
  const q = va.qxSan(JSON.parse(JSON.stringify(c.qx))); o.san = !('bad name' in q.a) && q.x.length === c.qx.x.length - 1;
  const ex = va.qetExportDoc(), X = new DOMParser().parseFromString(ex.xml, 'application/xml');
  o.valid = !X.getElementsByTagName('parsererror').length; o.dropped = ex.stats.qxDropped; o.evil = X.getElementsByTagName('evil').length; o.okAttr = [...X.getElementsByTagName('element')].some(e => e.getAttribute('ok') === 'a"b<c>&');
  c.qx.x = c.qx.x.slice(0, -2); delete c.qx.a['bad name']; delete c.qx.a.ok;
  // cópia de componente com uuid preservado: a cópia recebe uuid novo e não leva links (sem uuid duplicado)
  va.ui.sel = { kind: 'comp', id: c.id }; va.ui.multi.clear(); const n0 = d.comps.length; va.runAction('comp.dup', { kind: 'comp', id: c.id });
  const ex2 = va.qetExportDoc(), X2 = new DOMParser().parseFromString(ex2.xml, 'application/xml'), us = [...X2.getElementsByTagName('element')].filter(e => e.parentElement.tagName === 'elements').map(e => e.getAttribute('uuid'));
  o.dup = va.doc().comps.length === n0 + 1 && new Set(us).size === us.length && ex2.stats.qxUuid === 1 && X2.getElementsByTagName('links_uuids').length === 1;
  va.undo();
  // projeto sem dados QET: salva idêntico ao formato anterior (sem campo qx)
  const ex0 = va.EXAMPLES[0].build(); va.load(ex0); const s1 = va.serialize(); va.load(s1); const s2 = va.serialize();
  o.legacy = !/"qx"/.test(s1) && s1 === s2;
  return o;
});
ok('Etapa 7-1 fragmento inválido ou injetado é descartado e contado no relatório; nome de atributo inválido é filtrado; valores escapados; XML exportado sempre válido', t1b.san && t1b.valid && t1b.dropped === 2 && t1b.evil === 0 && t1b.okAttr, t1b);
ok('Etapa 7-1 cópia de elemento com uuid preservado recebe uuid novo e não leva links (sem uuid duplicado no .qet)', t1b.dup, t1b);
ok('Etapa 7-1 projeto sem dados QET salva idêntico (formato version 6 sem campo novo)', t1b.legacy, t1b);

// ---------- 2. edição rápida no painel lateral ----------
await p.evaluate(({ xml }) => { const va = window.__va; va.qetImportApply(va.qetImportDoc(xml, 'teste-e7.qet').d, 'open'); va.setView('diagram'); if (!va.ui.inspOpen) va.runAction('ui.insp'); }, fx);
const sel = (kind, id) => p.evaluate(([k, i]) => { const va = window.__va; va.ui.multi.clear(); va.ui.multiWires = new Set(); va.ui.sel = { kind: k, id: i }; va.ui.pmTab = 'props'; va.render(); }, [kind, id]);
const ids = await p.evaluate(ei => { const d = window.__va.doc(); return { c: d.comps.filter(c => !window.__va.TYPES[c.type].ann)[ei].id, w: d.wires[0].id }; }, fx.ei);
await sel('comp', ids.c);
const t2 = {};
t2.box = await p.evaluate(() => !!document.querySelector('#e7Comp') && !!document.querySelector('#e7Comp .qxbox') && /Propriedades QElectroTech preservadas/.test(document.querySelector('#e7Comp').textContent));
await p.evaluate(() => { document.querySelector('#e7Comp').open = true; });
await p.waitForTimeout(50);
const h0 = await p.evaluate(() => window.__va.hist().idx);
await p.fill('[data-e7info="manufacturer"]', 'Fabricante Teste'); await p.press('[data-e7info="manufacturer"]', 'Tab');
await p.fill('[data-e7info="location"]', 'Painel P1'); await p.press('[data-e7info="location"]', 'Tab');
t2.info = await p.evaluate(id => { const c = window.__va.doc().comps.find(x => x.id === id); return [c.qinfo && c.qinfo.manufacturer, c.qinfo && c.qinfo.location, window.__va.hist().idx, document.querySelector('#e7Comp').open]; }, ids.c);
await p.selectOption('#e7Rot', '90'); await p.waitForTimeout(30);
await p.check('#e7Mx'); await p.waitForTimeout(30);
t2.geo = await p.evaluate(id => { const c = window.__va.doc().comps.find(x => x.id === id); return [c.rot, c.mx, window.__va.hist().idx, !!document.querySelector('#e7Comp[open]')]; }, ids.c);
t2.list = await p.evaluate(() => { const va = window.__va; return JSON.stringify(va.doc().comps.find(c => c.qinfo && c.qinfo.manufacturer === 'Fabricante Teste') ? 1 : 0); });
t2.undo = await p.evaluate(id => { const va = window.__va, g = () => { const c = va.doc().comps.find(x => x.id === id); return [c.rot, !!c.mx, (c.qinfo || {}).location || '', (c.qinfo || {}).manufacturer || '']; };
  const r = [g()]; va.undo(); r.push(g()); va.undo(); r.push(g()); va.undo(); r.push(g()); va.undo(); r.push(g()); va.redo(); va.redo(); va.redo(); va.redo(); r.push(g()); return r; }, ids.c);
await sel('wire', ids.w);
await p.evaluate(() => { document.querySelector('#e7Wire').open = true; });
await p.fill('#e7w_qfn', 'Sinalização'); await p.press('#e7w_qfn', 'Tab');
await p.fill('#e7w_qtp', '230 Vca'); await p.press('#e7w_qtp', 'Tab');
t2.wire = await p.evaluate(id => { const va = window.__va, w = va.doc().wires.find(x => x.id === id); const r = [w.qfn, w.qtp, !!document.querySelector('#e7Qn')]; va.undo(); r.push(va.doc().wires.find(x => x.id === id).qtp); va.redo(); r.push(va.doc().wires.find(x => x.id === id).qtp); return r; }, ids.w);
await p.evaluate(() => { const va = window.__va; va.ui.sel = null; va.ui.multi.clear(); va.render(); });
await p.fill('#e7sName', 'Comando principal'); await p.press('#e7sName', 'Tab');
await p.fill('#e7sFolio', 'C-07'); await p.press('#e7sFolio', 'Tab');
t2.sheet = await p.evaluate(() => { const va = window.__va, s = va.doc().sheets.find(x => x.id === va.ui.sheet); return [s.name, s.folio, document.querySelector('#tabs') ? /Comando principal/.test(document.querySelector('#tabs').textContent) : null, !!document.querySelector('#e7Sheet .qxbox')]; });
await p.click('#e7sProps'); await p.waitForTimeout(60);
t2.sheetDlg = await p.evaluate(() => !document.querySelector('#modal').hidden); await p.keyboard.press('Escape'); await p.waitForTimeout(60);
t2.persist = await p.evaluate(ids => { const va = window.__va; va.saveLocal(); va.load(localStorage.getItem(va.SAVE_KEY), { keepHistory: true }); const d = va.doc(), c = d.comps.find(x => x.id === ids.c), w = d.wires.find(x => x.id === ids.w), s = d.sheets[0];
  const X = new DOMParser().parseFromString(va.qetExportDoc().xml, 'application/xml'), E = [...X.getElementsByTagName('element')].find(e => [...e.getElementsByTagName('elementInformation')].some(i => i.getAttribute('name') === 'manufacturer' && i.textContent === 'Fabricante Teste'));
  const C = [...X.getElementsByTagName('conductor')].find(k => k.getAttribute('function') === 'Sinalização');
  return [c.qinfo.manufacturer, c.qinfo.location, c.rot, c.mx, w.qfn, w.qtp, s.name, s.folio, !!E, E && E.getAttribute('orientation'), E && E.getAttribute('mirror'), C && C.getAttribute('tension_protocol'), X.getElementsByTagName('diagram')[0].getAttribute('folio'), X.getElementsByTagName('diagram')[0].getAttribute('title')]; }, ids);
ok('Etapa 7-2 componente: painel mostra "Propriedades QElectroTech preservadas" (só leitura) e edita informações do elemento; o grupo aberto continua aberto após cada edição', t2.box && t2.info[0] === 'Fabricante Teste' && t2.info[1] === 'Painel P1' && t2.info[2] === h0 + 2 && t2.info[3], { box: t2.box, info: t2.info, h0 });
ok('Etapa 7-2 componente: rotação e espelho pelo painel; cada edição é um passo de Desfazer/Refazer', t2.geo[0] === 90 && t2.geo[1] === 1 && t2.geo[2] === h0 + 4 && t2.geo[3]
  && JSON.stringify(t2.undo) === JSON.stringify([[90, true, 'Painel P1', 'Fabricante Teste'], [90, false, 'Painel P1', 'Fabricante Teste'], [0, false, 'Painel P1', 'Fabricante Teste'], [0, false, '', 'Fabricante Teste'], [0, false, '', ''], [90, true, 'Painel P1', 'Fabricante Teste']]), { geo: t2.geo, undo: t2.undo });
ok('Etapa 7-2 condutor: função e protocolo de tensão QET editáveis (Desfazer/Refazer); texto QET do condutor informado', t2.wire.join('|') === 'Sinalização|230 Vca|true|24 Vcc|230 Vca', t2.wire);
ok('Etapa 7-2 folha atual (nada selecionado): nome e numeração editáveis no painel; botão abre a janela da folha/cartucho; cartucho QET preservado listado', t2.sheet[0] === 'Comando principal' && t2.sheet[1] === 'C-07' && t2.sheet[3] && t2.sheetDlg, t2.sheet);
ok('Etapa 7-2 edições salvas (autosave), reabertas e exportadas no .qet (informações, orientação, espelho, função/protocolo, nome e folio)',
  t2.persist.join('|') === 'Fabricante Teste|Painel P1|90|1|Sinalização|230 Vca|Comando principal|C-07|true|1|true|230 Vca|C-07|Comando principal', t2.persist);

// ---------- 3. filtro de seleção ----------
const t3 = await p.evaluate(() => {
  const va = window.__va, ui = va.ui, d = va.doc(), sid = ui.sheet, o = {};
  va.insertAnnotation && va.insertAnnotation('ann_texto');
  const onSheet = d.comps.filter(c => c.sheet === sid), nAnn = onSheet.filter(c => va.TYPES[c.type].ann).length, nComp = onSheet.length - nAnn, nW = va.sheetWires().length;
  const run = f => { va.setSelFilter(f); va.selectAll(); return [ui.multi.size, (ui.multiWires || new Set()).size, ui.sel && ui.sel.kind]; };
  o.all = run('all'); o.comp = run('comp'); o.ann = run('ann'); o.wire = run('wire'); o.n = [nComp, nAnn, nW];
  // janela cobrindo a folha inteira
  va.setSelFilter('wire'); va.marqueeSelect({ x0: -5000, y0: -5000, x1: 9000, y1: 9000 }, false); o.mWire = [ui.multi.size, ui.multiWires.size];
  va.setSelFilter('comp'); va.marqueeSelect({ x0: -5000, y0: -5000, x1: 9000, y1: 9000 }, false); o.mComp = [ui.multi.size, ui.multiWires.size];
  o.stored = localStorage.getItem('voltacademy.ce.selFilter');
  va.setSelFilter('wire'); va.selectAll(); va.render(); o.insp = document.querySelector('#e7NW') ? document.querySelector('#e7NW').textContent : '';
  const w0 = d.wires.length; va.deleteSel(); o.del = [w0, va.doc().wires.length, va.doc().comps.length === d.comps.length]; va.undo(); o.undo = va.doc().wires.length === w0;
  va.setSelFilter('all'); va.clearSelection(); va.render();
  return o;
});
ok('Etapa 7-3 filtro de seleção: Ctrl+A e janela respeitam Tudo / Componentes / Condutores / Textos e formas; escolha lembrada',
  t3.all[0] === t3.n[0] + t3.n[1] && t3.comp[0] === t3.n[0] && t3.ann[0] === t3.n[1] && t3.n[1] >= 1 && t3.wire[0] === 0 && t3.wire[1] === t3.n[2] && t3.wire[2] === 'wire'
  && t3.mWire[0] === 0 && t3.mWire[1] === t3.n[2] && t3.mComp[0] === t3.n[0] && t3.mComp[1] === 0 && t3.stored === 'comp', t3);
ok('Etapa 7-3 vários condutores selecionados: painel informa a quantidade; Del exclui todos (componentes intactos) e Desfazer restaura', /condutores selecionados/.test(t3.insp) && t3.del[1] === t3.del[0] - t3.n[2] && t3.del[2] && t3.undo, t3);

// ---------- 4. estado preservado ao abrir/fechar painéis e janelas ----------
const snap = () => p.evaluate(() => { const va = window.__va, u = va.ui; return JSON.stringify({ sel: u.sel, multi: [...u.multi].sort(), mw: [...(u.multiWires || [])].sort(), zoom: +u.zoom.toFixed(4), px: Math.round(u.px), py: Math.round(u.py), sheet: u.sheet, view: u.view, hist: va.hist(), rev: va.serialize().length }); });
await p.evaluate(ids => { const va = window.__va, u = va.ui; u.sel = { kind: 'comp', id: ids.c }; u.multi = new Set([ids.c, va.doc().comps.find(c => c.id !== ids.c && c.sheet === u.sheet && !va.TYPES[c.type].ann).id]); u.zoom = 1.37; u.px = -123; u.py = 77; va.render(); }, ids);
const s0 = await snap(); const t4 = {};
const closeEsc = async () => { await p.keyboard.press('Escape'); await p.waitForTimeout(80); return p.evaluate(() => document.querySelector('#modal').hidden); };
const step = async (name, open) => { await p.evaluate(open, ids); await p.waitForTimeout(120); const opened = await p.evaluate(() => !document.querySelector('#modal').hidden); const closed = await closeEsc(); t4[name] = [opened, closed, (await snap()) === s0]; };
await step('folha', () => window.__va.runAction('sheet.props'));
await step('projeto', () => window.__va.projectPropsDialog());
await step('condutor', ids => window.__va.openWireDialog(ids.w));
await step('listas', () => window.__va.reportsDialog('cond'));
await step('simbolos', () => window.__va.symbolEditor());
await p.evaluate(() => window.__va.runAction('ui.insp')); await p.waitForTimeout(60); await p.evaluate(() => window.__va.runAction('ui.insp')); await p.waitForTimeout(60);
t4.insp = (await snap()) === s0;
await p.evaluate(() => { const va = window.__va; va.ui.pmTab = 'proj'; va.render(); va.ui.pmTab = 'props'; va.render(); }); t4.tabs = (await snap()) === s0;
ok('Etapa 7-4 abrir e fechar (Esc) janelas de folha/cartucho, projeto, condutor, listas e editor de símbolos e alternar o painel lateral devolvem o mesmo diagrama: seleção, zoom, rolagem, folha e histórico',
  Object.values(t4).every(v => v === true || (Array.isArray(v) && v.every(Boolean))), { t4, s0 });

// ---------- 5. atalhos e menu de contexto mapeados ----------
const t5 = {};
const fresh = async () => { await p.evaluate(({ xml }) => { const va = window.__va; va.qetImportApply(va.qetImportDoc(xml, 'teste-e7.qet').d, 'open'); va.setView('diagram'); va.clearSelection(); va.render(); }, fx); };
await fresh();
const pickC = () => p.evaluate(ei => { const va = window.__va, c = va.doc().comps.filter(x => !va.TYPES[x.type].ann)[ei]; va.clearSelection(); va.ui.sel = { kind: 'comp', id: c.id }; va.render(); document.activeElement && document.activeElement.blur && document.activeElement.blur(); return c.id; }, fx.ei);
const cid = await pickC(); const get = () => p.evaluate(id => { const va = window.__va, c = va.doc().comps.find(x => x.id === id); return c ? { rot: c.rot || 0, mx: !!c.mx, n: va.doc().comps.length, h: va.hist().idx } : null; }, cid);
let g0 = await get(); await p.keyboard.press('r'); let g1 = await get(); t5.R = g1.rot === (g0.rot + 90) % 360;
await p.keyboard.press('m'); g1 = await get(); t5.M = g1.mx !== g0.mx;
await p.keyboard.press('Control+z'); g1 = await get(); t5.CtrlZ = g1.mx === g0.mx;
await p.keyboard.press('Control+y'); g1 = await get(); t5.CtrlY = g1.mx !== g0.mx;
t5.undoKeepsSel = await p.evaluate(id => { const u = window.__va.ui; return !!u.sel && u.sel.id === id; }, cid);   // Desfazer/Refazer mantiveram a seleção
g0 = await get(); await p.keyboard.press('Control+d'); g1 = await get(); t5.CtrlD = g1.n === g0.n + 1;
await pickC(); g0 = await get(); await p.keyboard.press('Control+c'); await p.keyboard.press('Control+v'); g1 = await get(); t5.CtrlCV = g1.n === g0.n + 1;
await pickC(); g0 = await get(); await p.keyboard.press('Control+x'); g1 = await get(); t5.CtrlX = !g1; await p.keyboard.press('Control+z');
await pickC(); g0 = await get(); await p.keyboard.press('Delete'); g1 = await get(); t5.Del = !g1; await p.keyboard.press('Control+z'); t5.DelUndo = !!(await get());
await p.evaluate(() => window.__va.setSelFilter('comp')); await p.keyboard.press('Control+a'); t5.CtrlA = await p.evaluate(() => { const va = window.__va; return va.ui.multi.size === va.doc().comps.filter(c => c.sheet === va.ui.sheet && !va.TYPES[c.type].ann).length; }); await p.evaluate(() => window.__va.setSelFilter('all'));
await pickC(); await p.keyboard.press('F2'); await p.waitForTimeout(60); t5.F2 = await p.evaluate(() => document.activeElement && document.activeElement.id === 'fTag'); await p.evaluate(() => document.activeElement.blur());
await p.evaluate(() => { window.__va.clearSelection(); window.__va.render(); }); await p.keyboard.press('Shift+F2'); await p.waitForTimeout(80); t5.ShiftF2 = await p.evaluate(() => !document.querySelector('#modal').hidden); await closeEsc();
const insp0 = await p.evaluate(() => !!window.__va.ui.inspOpen); await p.keyboard.press('Control+j'); await p.waitForTimeout(40); t5.CtrlJ = await p.evaluate(v => !!window.__va.ui.inspOpen !== v, insp0); await p.keyboard.press('Control+j');
{ // L1-C: Insert (seletor no cursor), A (inserir o último), Enter (repetir) — tecla a tecla
  const bx = await p.locator('#cv').boundingBox(); await p.mouse.move(bx.x + bx.width * .55, bx.y + bx.height * .5);
  const n0 = await p.evaluate(() => window.__va.doc().comps.length);
  await p.keyboard.press('Insert'); await p.waitForTimeout(60); const pop = await p.evaluate(() => !document.querySelector('#pkPop').hidden && document.activeElement.id === 'pkQ');
  await p.keyboard.type('bobina de contator'); await p.keyboard.press('Enter'); await p.waitForTimeout(150);
  t5.Insert = pop && await p.evaluate(n => window.__va.doc().comps.length === n + 1 && window.__va.doc().comps.at(-1).type === 'bobina', n0);
  await p.keyboard.press('a'); await p.waitForTimeout(40); t5.A = await p.evaluate(() => window.__va.ui.placing === 'bobina'); await p.keyboard.press('Escape');
  await p.keyboard.press('Enter'); await p.waitForTimeout(40); t5.Enter = await p.evaluate(() => window.__va.ui.placing === 'bobina'); await p.keyboard.press('Escape');
  await p.evaluate(() => { window.__va.undo(); window.__va.clearSelection(); window.__va.render(); });
}
{ // L2-B: Ctrl+Alt+1/2/3 = passo da grade fina/média/grossa — tecla a tecla, depois volta ao passo padrão
  const st = () => p.evaluate(() => { const va = window.__va; return va.sheetStep(va.doc().sheets.find(s => s.id === va.ui.sheet)); });
  await p.keyboard.press('Control+Alt+1'); t5.CtrlAlt1 = await st() === 5;
  await p.keyboard.press('Control+Alt+2'); t5.CtrlAlt2 = await st() === 10;
  await p.keyboard.press('Control+Alt+3'); t5.CtrlAlt3 = await st() === 20;
}
// tabela de ações: toda ação com tecla declarada tem prova acima
const keyed = await p.evaluate(() => window.__va.ACTIONS.filter(a => a.key && !/clique/.test(a.key)).map(a => [a.id, a.key]));
const proven = { R: t5.R, M: t5.M, 'Ctrl+C': t5.CtrlCV, 'Ctrl+V': t5.CtrlCV, 'Ctrl+X': t5.CtrlX, 'Ctrl+D': t5.CtrlD, Del: t5.Del, 'Ctrl+A': t5.CtrlA, 'Ctrl+Z': t5.CtrlZ, 'Ctrl+Y': t5.CtrlY, 'Ctrl+J': t5.CtrlJ, F2: t5.F2, 'Shift+F2': t5.ShiftF2, A: t5.A, Insert: t5.Insert, Enter: t5.Enter, 'Ctrl+Alt+1': t5.CtrlAlt1, 'Ctrl+Alt+2': t5.CtrlAlt2, 'Ctrl+Alt+3': t5.CtrlAlt3 };
t5.unmapped = keyed.filter(([, k]) => !(k in proven));
// menu de contexto da folha: filtro de seleção
t5.ctx = await p.evaluate(() => { const va = window.__va; va.clearSelection(); va.setSelFilter('all'); const A = va.ACTIONS.find(a => a.id === 'sheet.selfilter'); const l0 = typeof A.label === 'function' ? A.label() : A.label; va.runAction('sheet.selfilter', null); const r = [l0, va.ui.selFilter]; va.setSelFilter('all'); return r; });
ok('Etapa 7-5 atalhos testados tecla a tecla: R, M, Del, Ctrl+Z/Y, Ctrl+C/V, Ctrl+X, Ctrl+D, Ctrl+A (com filtro), F2, Shift+F2, Ctrl+J, Insert, A, Enter, Ctrl+Alt+1/2/3; Desfazer/Refazer mantêm a seleção; toda ação com tecla no registro tem prova', Object.entries(t5).filter(([k]) => !['unmapped', 'ctx'].includes(k)).every(([, v]) => v === true) && !t5.unmapped.length, t5);
ok('Etapa 7-5 menu de contexto da folha: "Filtro de seleção" troca o filtro (Tudo → Componentes)', /Filtro de seleção: Tudo/.test(t5.ctx[0]) && t5.ctx[1] === 'comp', t5.ctx);

ok('Etapa 7 sem erros de página', errors.length === 0, errors.slice(0, 5));
await browser.close();
const nOk = results.filter(r => r[1]).length;
console.log(`Etapa 7: ${nOk}/${results.length} testes passaram`);
process.exit(nOk === results.length ? 0 : 1);
