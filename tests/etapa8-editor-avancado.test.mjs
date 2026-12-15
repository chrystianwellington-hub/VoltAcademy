// Etapa 8 — editor avançado e estabilização.
//  1. editor avançado em tela dedicada (elemento, condutor, folha): rascunho, Aplicar = 1 passo de Desfazer,
//     Cancelar/✕ descartam, retorno ao mesmo diagrama (seleção, zoom, rolagem, folha, histórico);
//  2. informações do elemento (inclusive novas), textos dinâmicos (texto livre, informação, composto; posição,
//     giro, tamanho; incluir/remover), bornes e ligações, referências cruzadas (TAG + links_uuids do QET),
//     atributos QET preservados (calculados recusados);
//  3. editor de símbolos: girar/espelhar/escalar o símbolo inteiro, tabela de pontos de conexão, verificação que
//     impede salvar símbolo inválido, pasta em "Meus componentes";
//  4. fluxo completo importar → editar → salvar → recarregar a página → reabrir → exportar → reimportar sem perda.
// O .qet de teste é gerado a partir de um exemplo do próprio VoltAcademy (nenhum arquivo do QElectroTech é usado).
// Uso: node scripts/build-standalone.mjs && node tests/etapa8-editor-avancado.test.mjs
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
const errors = [];
p.on('pageerror', e => errors.push(e.message));
const URL = pathToFileURL(join(here, '../dist/VoltAcademy-Comandos-Eletricos.html')).href;
await p.goto(URL);
await p.waitForFunction(() => window.__va && window.__va.EXAMPLES && window.__va.advOpen);
const results = [];
const ok = (name, pass, obs) => { results.push([name, !!pass]); console.log(`${pass ? 'OK   ' : 'FALHA'} ${name}${pass || obs === undefined ? '' : '  · ' + JSON.stringify(obs).slice(0, 900)}`); };

// ---------- projeto QET sintético ----------
const fx = await p.evaluate(() => {
  const va = window.__va, ex = va.EXAMPLES.find(e => { const d = e.build(); return d.comps.filter(c => c.type === 'bobina').length && d.comps.some(c => va.TYPES[c.type].ref === 'coil') && d.wires.length >= 4 && !d.comps.some(c => /^clp/.test(c.type)); });
  va.load(ex.build()); va.setView('diagram');
  const xml = va.qetExportDoc().xml, D = new DOMParser().parseFromString(xml, 'application/xml'), mk = s => D.importNode(new DOMParser().parseFromString(s, 'application/xml').documentElement, true);
  const dg = D.getElementsByTagName('diagram')[0], els = [...dg.getElementsByTagName('elements')[0].children];
  const info = (e, n) => { const l = [...e.getElementsByTagName('elementInformation')].find(i => i.getAttribute('name') === n); return l ? l.textContent : ''; };
  const ei = els.findIndex(e => info(e, 'voltacademy_type') === 'bobina'), el = els[ei], tag0 = info(el, 'label');
  const oi = els.findIndex((e, i) => i !== ei && info(e, 'label') === tag0);   // contato do mesmo dispositivo
  const U1 = '0f0f0f0f-1111-2222-3333-444444444444', U2 = '0f0f0f0f-aaaa-2222-3333-444444444444';
  el.setAttribute('uuid', `{${U1}}`); el.setAttribute('freezeLabel', 'false'); el.setAttribute('prefix', 'K');
  els[oi].setAttribute('uuid', `{${U2}}`);
  const dt = el.getElementsByTagName('dynamic_texts')[0];
  dt.appendChild(mk(`<dynamic_elmt_text text_from="UserText" uuid="{9a9a9a9a-1111-2222-3333-444444444444}" x="5" y="-12" rotation="0" font="Sans Serif,9,-1,5,50,0,0,0,0,0" Halignment="AlignLeft" Valignment="AlignTop" frame="false" text_width="-1" keep_visual_rotation="true"><text>Bomba principal</text></dynamic_elmt_text>`));
  dt.appendChild(mk('<dynamic_elmt_text text_from="ElementInfo" uuid="{9a9a9a9a-2222-2222-3333-444444444444}" x="5" y="30" rotation="0" font="Sans Serif,7,-1,5,50,0,0,0,0,0"><text/><info_name>comment</info_name></dynamic_elmt_text>'));
  el.appendChild(mk(`<links_uuids><link_uuid uuid="{${U2}}"/><link_uuid uuid="{0f0f0f0f-ffff-2222-3333-444444444444}"/></links_uuids>`));
  const cd = dg.getElementsByTagName('conductor')[0]; cd.setAttribute('bicolor', 'false'); cd.setAttribute('color2', '#000000');
  dg.setAttribute('titleblocktemplate', 'default');
  return { xml: new XMLSerializer().serializeToString(D), ei, oi, tag0, U1, U2 };
});
const open = async () => { await p.evaluate(({ xml }) => { const va = window.__va; va.qetImportApply(va.qetImportDoc(xml, 'teste-e8.qet').d, 'open'); va.setView('diagram'); }, fx); };
await open();
const ids = await p.evaluate(({ ei, oi }) => { const va = window.__va, cs = va.doc().comps.filter(c => !va.TYPES[c.type].ann); return { c: cs[ei].id, o: cs[oi].id, w: va.doc().wires[0].id, s: va.doc().sheets[0].id }; }, fx);
const snap = () => p.evaluate(() => { const va = window.__va, u = va.ui; return JSON.stringify({ sel: u.sel, multi: [...u.multi].sort(), zoom: +u.zoom.toFixed(4), px: Math.round(u.px), py: Math.round(u.py), sheet: u.sheet, hist: va.hist(), len: va.serialize().length }); });
const modalOpen = () => p.evaluate(() => !document.querySelector('#modal').hidden && !!document.querySelector('.msheet.adv'));

// ---------- 1. tela dedicada, cancelar, retorno ----------
await p.evaluate(ids => { const va = window.__va, u = va.ui; u.sel = { kind: 'comp', id: ids.c }; u.multi.clear(); u.zoom = 1.25; u.px = -80; u.py = 40; va.render(); }, ids);
const s0 = await snap(); const t1 = {};
t1.open = await p.evaluate(id => window.__va.runAction('comp.adv', { kind: 'comp', id }), ids.c) && await modalOpen();
t1.tabs = await p.evaluate(() => [...document.querySelectorAll('[data-advtab]')].map(b => b.dataset.advtab).join(','));
await p.fill('[data-advinfo="manufacturer"]', 'Descartar'); t1.dirtyBtn = await p.evaluate(() => !document.querySelector('#advApply').disabled);
await p.click('#advCancel'); await p.waitForTimeout(60);
t1.cancel = (await snap()) === s0 && await p.evaluate(id => !(window.__va.doc().comps.find(c => c.id === id).qinfo || {}).manufacturer, ids.c);
for (const [k, id] of [['wire', ids.w], ['sheet', ids.s]]) { await p.evaluate(([k, id]) => window.__va.advOpen(k, id), [k, id]); t1[k] = await modalOpen(); await p.click('#advX'); await p.waitForTimeout(40); t1[k + 'Back'] = (await snap()) === s0; }
t1.ctxWire = await p.evaluate(() => !!window.__va.ACTIONS.find(a => a.id === 'wire.adv') && !!window.__va.ACTIONS.find(a => a.id === 'sheet.adv'));
ok('Etapa 8-1 editor avançado em tela dedicada (elemento, condutor, folha) pelo menu de contexto/painel; Cancelar e ✕ descartam e devolvem o mesmo diagrama (seleção, zoom, rolagem, folha, histórico)',
  t1.open && t1.tabs === 'info,texts,terms,xref,attrs' && t1.dirtyBtn && t1.cancel && t1.wire && t1.wireBack && t1.sheet && t1.sheetBack && t1.ctxWire, t1);

// ---------- 2. informações ----------
await p.evaluate(id => window.__va.advOpen('comp', id), ids.c);
const h0 = await p.evaluate(() => window.__va.hist().idx);
await p.fill('[data-advinfo="manufacturer"]', 'ACME'); await p.fill('[data-advinfo="comment"]', 'Partida da bomba');
await p.fill('#advNewInfo', 'cabo invalido'); await p.click('#advAddInfo'); const rej = await p.evaluate(() => /inválido/.test(document.querySelector('#advMsg').textContent));
await p.fill('#advNewInfo', 'plant'); await p.click('#advAddInfo'); await p.fill('[data-advinfo="plant"]', 'Estação 2');
const t2 = { rej, keep: await p.evaluate(() => document.querySelector('[data-advinfo="manufacturer"]').value) };
// ---------- 3. textos dinâmicos ----------
await p.click('[data-advtab="texts"]');
t2.keepTab = await p.evaluate(() => { const va = window.__va; return va.ADV.draft.qinfo.manufacturer === 'ACME' && va.ADV.draft.qinfo.plant === 'Estação 2'; });
const t3 = {};
t3.rows0 = await p.evaluate(() => window.__va.advTexts().map(r => r.from + ':' + r.val));
const iUser = t3.rows0.findIndex(r => r === 'UserText:Bomba principal'), iInfo = t3.rows0.findIndex(r => r === 'ElementInfo:comment');
t3.prevInfo = await p.evaluate(() => /Partida da bomba/.test(document.querySelector('.advprev').textContent));
await p.fill(`input[data-advtv="${iUser}"]`, 'Bomba P-101'); await p.fill(`[data-advtx="${iUser}"]`, '15'); await p.fill(`[data-advts="${iUser}"]`, '12'); await p.press(`[data-advts="${iUser}"]`, 'Tab');
await p.click('#advAddUser'); await p.selectOption(`[data-advtf="${t3.rows0.length}"]`, 'CompositeText'); await p.fill(`input[data-advtv="${t3.rows0.length}"]`, '%{label} / %{plant}'); await p.press(`input[data-advtv="${t3.rows0.length}"]`, 'Tab');
await p.click(`[data-advtdel="${iInfo}"]`);
t3.rows1 = await p.evaluate(() => window.__va.advTexts().map(r => [r.from, r.val, r.x, r.size].join(':')));
t3.prev = await p.evaluate(() => document.querySelector('.advprev').textContent);
// ---------- 4/5. bornes e referências ----------
await p.click('[data-advtab="terms"]');
t3.terms = await p.evaluate(id => { const va = window.__va, rows = document.querySelectorAll('#advBody tbody tr').length, n = Object.keys(va.TYPES[va.doc().comps.find(c => c.id === id).type].terms).length, links = document.querySelectorAll('[data-advgow]').length, nw = va.doc().wires.filter(w => w.a.c === id || w.b.c === id).length; return [rows, n, links, nw]; }, ids.c);
await p.click('[data-advtab="xref"]');
t3.xref = await p.evaluate(() => { const x = window.__va.advXref(window.__va.doc().comps.find(c => c.id === window.__va.ADV.id)); return { same: x.same.map(r => r.role), links: x.links.map(l => !!l.c), goDisabled: [...document.querySelectorAll('[data-advgo]')].every(b => b.disabled) }; });
// ---------- 6. atributos ----------
await p.click('[data-advtab="attrs"]');
await p.fill('[data-advattr="freezeLabel"]', 'true');
await p.fill('#advNewA', 'x'); await p.fill('#advNewV', '999'); await p.click('#advAddA'); const rejA = await p.evaluate(() => /calculado/.test(document.querySelector('#advMsg').textContent));
await p.fill('#advNewA', 'is_movable'); await p.fill('#advNewV', 'false'); await p.click('#advAddA');
await p.click('#advApply'); await p.waitForTimeout(60);
const t4 = await p.evaluate(({ id, h0 }) => { const va = window.__va, c = va.doc().comps.find(x => x.id === id); return { h: va.hist().idx - h0, closed: document.querySelector('#modal').hidden, qinfo: c.qinfo, a: c.qx.a, nf: !!c.nf, dt: (c.qx.x || []).find(f => f.startsWith('<dynamic_texts')), sel: va.ui.sel && va.ui.sel.id }; }, { id: ids.c, h0 });
ok('Etapa 8-2 informações do elemento: editar, incluir nova (nome inválido recusado), valores mantidos ao trocar de aba',
  t2.rej && t2.keep === 'ACME' && t2.keepTab && t4.qinfo.manufacturer === 'ACME' && t4.qinfo.comment === 'Partida da bomba' && t4.qinfo.plant === 'Estação 2', { t2, qinfo: t4.qinfo });
ok('Etapa 8-3 textos dinâmicos: texto livre editado (conteúdo, X, tamanho), novo texto composto %{label}/%{plant}, texto de informação removido; pré-visualização resolve informações',
  iUser >= 0 && iInfo >= 0 && t3.prevInfo && t3.rows1.includes('UserText:Bomba P-101:15:12') && t3.rows1.some(r => r.startsWith('CompositeText:%{label} / %{plant}')) && !t3.rows1.some(r => r.startsWith('ElementInfo:comment')) && t3.prev.includes(`${fx.tag0} / Estação 2`) && t3.prev.includes('Bomba P-101'), t3);
ok('Etapa 8-4 bornes e ligações: um ponto de conexão por borne, com os fios ligados', t3.terms[0] === t3.terms[1] && t3.terms[2] === t3.terms[3] && t3.terms[3] > 0, t3.terms);
ok('Etapa 8-5 referências cruzadas: contatos do mesmo dispositivo e ligações QET (links_uuids) resolvidas; ligação para fora do projeto indicada; navegação bloqueada com alterações pendentes',
  t3.xref.same.includes('contato / escravo') && JSON.stringify(t3.xref.links) === '[true,false]' && t3.xref.goDisabled, t3.xref);
ok('Etapa 8-6 atributos QET: editar e incluir (freezeLabel = TAG congelada, T5); atributo calculado pelo editor (x) recusado; Aplicar grava tudo num único passo de Desfazer e devolve a seleção',
  rejA && t4.nf && !('freezeLabel' in t4.a) && t4.a.is_movable === 'false' && !('x' in t4.a) && t4.h === 1 && t4.closed && t4.sel === ids.c, t4);

const t5 = await p.evaluate(({ id, h0 }) => { const va = window.__va, g = () => JSON.stringify((va.doc().comps.find(x => x.id === id).qinfo || {}).plant || ''); const r = [g()]; va.undo(); r.push(g()); va.redo(); r.push(g()); return r; }, { id: ids.c, h0 });
ok('Etapa 8-6 Desfazer/Refazer do editor avançado', t5.join('|') === '"Estação 2"|""|"Estação 2"', t5);

// condutor e folha
await p.evaluate(id => window.__va.advOpen('wire', id), ids.w);
await p.fill('[data-advattr="bicolor"]', 'true'); await p.fill('[data-advattr="color2"]', '#ffcc00');
await p.click('[data-advtab="data"]'); await p.fill('[data-advw="qfn"]', 'Comando'); await p.fill('[data-advw="qtp"]', '24 Vcc'); await p.click('#advApply'); await p.waitForTimeout(40);
await p.evaluate(id => window.__va.advOpen('sheet', id), ids.s); await p.fill('[data-advattr="titleblocktemplate"]', 'cartucho_va'); await p.fill('#advNewA', 'displayAt'); await p.fill('#advNewV', 'right'); await p.click('#advAddA'); await p.click('#advApply'); await p.waitForTimeout(40);

// ---------- 7. fluxo completo: salvar → recarregar página → reabrir → exportar → reimportar ----------
await p.evaluate(() => window.__va.saveLocal());
await p.reload(); await p.waitForFunction(() => window.__va && window.__va.advOpen);
const t7 = await p.evaluate(({ c, w, s }) => { const va = window.__va, saved = localStorage.getItem(va.SAVE_KEY); va.load(saved); va.setView('diagram');
  const X = new DOMParser().parseFromString(va.qetExportDoc().xml, 'application/xml'), D2 = X.getElementsByTagName('diagram')[0];
  const E = [...D2.getElementsByTagName('elements')[0].children].find(e => e.getAttribute('uuid') === '{0f0f0f0f-1111-2222-3333-444444444444}');
  const inf = n => ([...E.getElementsByTagName('elementInformation')].find(i => i.getAttribute('name') === n) || {}).textContent;
  const dts = [...E.getElementsByTagName('dynamic_elmt_text')].map(t => [t.getAttribute('text_from'), (t.getElementsByTagName('text')[0] || {}).textContent, (t.getElementsByTagName('composite_text')[0] || {}).textContent || '', t.getAttribute('x'), String(t.getAttribute('font')).split(',')[1]].join(':'));
  const wire = va.doc().wires.find(x => x.id === w), C = [...D2.getElementsByTagName('conductor')].find(k => k.getAttribute('function') === 'Comando');
  const again = va.qetImportDoc(new XMLSerializer().serializeToString(X), 'rt.qet').d, ca = again.comps.find(x => x.qx && x.qx.u === '0f0f0f0f-1111-2222-3333-444444444444');
  return { valid: !X.getElementsByTagName('parsererror').length, el: [E.getAttribute('freezeLabel'), E.getAttribute('is_movable'), inf('manufacturer'), inf('plant'), !!E.querySelector('links_uuids')], dts,
    cd: C ? [C.getAttribute('bicolor'), C.getAttribute('color2'), C.getAttribute('tension_protocol')] : null, dg: [D2.getAttribute('titleblocktemplate'), D2.getAttribute('displayAt')], wire: [wire.qfn, wire.qtp],
    again: ca ? [ca.qinfo.plant, ca.qx.a.freezeLabel, ca.qx.a.is_movable, (ca.qx.x || []).some(f => /Bomba P-101/.test(f) && /%\{label\} \/ %\{plant\}/.test(f))] : null }; }, ids);
ok('Etapa 8-7 importar → editar no editor avançado → salvar → recarregar a página → reabrir → exportar → reimportar: informações, textos dinâmicos, atributos, links, dados do condutor e cartucho sem perda',
  t7.valid && t7.el.join('|') === 'true|false|ACME|Estação 2|true' && t7.dts.some(d => d.startsWith('UserText:Bomba P-101::15:12')) && t7.dts.some(d => d.startsWith('CompositeText:') && d.includes('%{label} / %{plant}')) && !t7.dts.some(d => d.startsWith('ElementInfo'))
  && JSON.stringify(t7.cd) === '["true","#ffcc00","24 Vcc"]' && t7.dg.join('|') === 'cartucho_va|right' && t7.wire.join('|') === 'Comando|24 Vcc' && JSON.stringify(t7.again) === '["Estação 2","true","false",true]', t7);

// ---------- 8. editor de símbolos ----------
const t8 = await p.evaluate(() => {
  const va = window.__va, o = {}, norm = D => JSON.stringify({ p: D.p.map(p => p[0] === 'a' ? [...p.slice(0, 5), ((p[5] % 360) + 360) % 360, ...p.slice(6)] : p), t: D.t });
  const id = [...va.QetLib.defs.keys()].find(k => { const D = va.QetLib.defs.get(k); return D && !D.missing && D.t.length >= 2 && D.p.some(p => p[0] === 'a') && D.p.some(p => p[0] === 'r'); }) || [...va.QetLib.defs.keys()].find(k => { const D = va.QetLib.defs.get(k); return D && !D.missing && D.t.length >= 2; });
  const D0 = JSON.parse(JSON.stringify(va.QetLib.defs.get(id))), base = norm(D0);
  let D = JSON.parse(JSON.stringify(D0)); for (let i = 0; i < 4; i++) va.seRotate(D); o.rot4 = norm(D) === base;
  D = JSON.parse(JSON.stringify(D0)); va.seRotate(D); o.rotOri = D0.t.map(t => t[3]).map(x => ({ n: 'e', e: 's', s: 'w', w: 'n' })[x]).join() === D.t.map(t => t[3]).join() && D.t.every((t, i) => t[1] === -D0.t[i][2] && t[2] === D0.t[i][1]);
  D = JSON.parse(JSON.stringify(D0)); va.seMirror(va.seMirror(D)); o.mir2 = norm(D) === base;
  D = JSON.parse(JSON.stringify(D0)); va.seMirror(D); o.mirOri = D.t.every((t, i) => t[1] === -D0.t[i][1] && t[3] === ({ e: 'w', w: 'e', n: 'n', s: 's' })[D0.t[i][3]]);
  D = JSON.parse(JSON.stringify(D0)); va.seScale(D, 2); o.scale = D.t.every(t => t[1] % 5 === 0 && t[2] % 5 === 0) && D.p.every((p, i) => p[0] !== 'r' || (p[3] === D0.p[i][3] * 2 && p[4] === D0.p[i][4] * 2));
  o.sym = id;
  // arco: o ponto inicial e o final giram/espelham como pontos comuns (ângulos Qt: 0 = 3 h, positivo = anti-horário)
  const ends = p => { const r = a => a * Math.PI / 180; return [[p[1] + p[3] * Math.cos(r(p[5])), p[2] - p[4] * Math.sin(r(p[5]))], [p[1] + p[3] * Math.cos(r(p[5] + p[6])), p[2] - p[4] * Math.sin(r(p[5] + p[6]))]]; };
  const near = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1]) < 0.05;
  const A = { n: { pt_BR: 'arco' }, p: [['a', 10, 5, 8, 4, 30, 100, 'line-style:normal']], t: [] }, e0 = ends(A.p[0]);
  const R = va.seRotate(JSON.parse(JSON.stringify(A))), eR = ends(R.p[0]); o.arcRot = near(eR[0], [-e0[0][1], e0[0][0]]) && near(eR[1], [-e0[1][1], e0[1][0]]);
  const M = va.seMirror(JSON.parse(JSON.stringify(A))), eM = ends(M.p[0]); o.arcMir = (near(eM[0], [-e0[0][0], e0[0][1]]) && near(eM[1], [-e0[1][0], e0[1][1]])) || (near(eM[1], [-e0[0][0], e0[0][1]]) && near(eM[0], [-e0[1][0], e0[1][1]]));
  // verificação
  const bad = { n: { pt_BR: 'Teste E8' }, p: [['l', 0, 0, 10, 0, 'line-style:normal']], t: [['1', 0, 0, 'n', 'Generic'], ['1', 0, 0, 's', 'Generic'], ['', 3, 0, 'e', 'Generic']], i: { label: 'X' } };
  const chk = va.seCheck(bad); o.chk = chk.map(r => r[0]);
  o.chkMsgs = chk.map(r => r[1]);
  return o;
});
ok('Etapa 8-8 símbolo inteiro: girar 4× e espelhar 2× voltam ao original; arcos conferidos ponto a ponto; bornes giram/espelham com a orientação; escalar mantém bornes na grade',
  t8.rot4 && t8.rotOri && t8.mir2 && t8.mirOri && t8.scale && t8.arcRot && t8.arcMir, t8);
ok('Etapa 8-8 verificação do símbolo: bornes na mesma posição (erro), nome repetido, sem nome e fora da grade (avisos)',
  t8.chk.includes('err') && t8.chkMsgs.some(m => /mesma posição/.test(m)) && t8.chkMsgs.some(m => /repetido/.test(m)) && t8.chkMsgs.some(m => /sem nome/.test(m)) && t8.chkMsgs.some(m => /fora da grade/.test(m)), t8);

// editor de símbolos na interface: pontos de conexão, verificação bloqueando salvar, pasta
await p.evaluate(() => { const va = window.__va; va.symbolEditor(); va.SE.D.n = { pt_BR: 'Sensor E8' }; va.SE.D.p.push(['r', -10, -10, 20, 20, 0, 0, 'line-style:normal;line-weight:normal;filling:none;color:black']); va.SE.D.t.push(['1', 0, -10, 'n', 'Generic'], ['2', 0, -10, 's', 'Generic']); va.symbolEditor && document.querySelector('#seRot') && document.querySelector('#seRot').click(); document.querySelector('#seRot').click(); document.querySelector('#seRot').click(); document.querySelector('#seRot').click(); });
const t9 = {};
t9.blocked = await p.evaluate(() => { const va = window.__va, n = Object.keys(va.UserLib.all()).length; const r = va.seSave(false); return r === null && Object.keys(va.UserLib.all()).length === n && /mesma posição/.test(document.querySelector('#seChk').textContent); });
await p.fill('[data-sety="1"]', '10'); await p.press('[data-sety="1"]', 'Tab'); await p.waitForTimeout(30);
t9.table = await p.evaluate(() => { const va = window.__va; return va.SE.D.t[1][2] === 10 && !/mesma posição/.test(document.querySelector('#seChk').textContent); });
await p.fill('#seFolder', 'Sensores da planta');
t9.saved = await p.evaluate(() => { const va = window.__va, id = va.seSave(false); return id ? [id, va.UserLib.folderOf(id), va.UserLib.folders()] : null; });
await p.evaluate(() => window.__va.closeModal());
t9.lib = await p.evaluate(id => { const va = window.__va; const html = va.libUserRows(va.UserLib.keys()); return /Sensores da planta/.test(html) && html.includes('data-lnode="user/Sensores da planta"'); }, t9.saved && t9.saved[0]);
await p.reload(); await p.waitForFunction(() => window.__va && window.__va.UserLib);
t9.persist = await p.evaluate(id => window.__va.UserLib.folderOf(id) === 'Sensores da planta' && !!window.__va.UserLib.all()[id], t9.saved && t9.saved[0]);
ok('Etapa 8-9 editor de símbolos: verificação impede salvar símbolo inválido; tabela de pontos de conexão corrige o borne; salvo na pasta escolhida de "Meus componentes", que aparece na biblioteca e persiste após recarregar',
  t9.blocked && t9.table && t9.saved && t9.saved[1] === 'Sensores da planta' && t9.lib && t9.persist, t9);

// ---------- 10. projeto legado: abrir/cancelar no editor avançado não altera nada ----------
const t10 = await p.evaluate(() => { const va = window.__va, out = [];
  for (const e of va.EXAMPLES.slice(0, 6)) { va.load(e.build()); va.setView('diagram'); const s1 = va.serialize(), h = va.hist().idx, c = va.doc().comps.find(x => !va.TYPES[x.type].ann);
    va.advOpen('comp', c.id); document.querySelector('#advCancel').click(); va.advOpen('sheet', va.ui.sheet); document.querySelector('#advX').click();
    out.push(va.serialize() === s1 && va.hist().idx === h && !/"qx"/.test(s1)); }
  return out; });
ok('Etapa 8-10 projetos legados (exemplos): abrir e cancelar o editor avançado não altera o projeto nem o histórico', t10.every(Boolean), t10);

ok('Etapa 8 sem erros de página', errors.length === 0, errors.slice(0, 5));
await browser.close();
const nOk = results.filter(r => r[1]).length;
console.log(`Etapa 8: ${nOk}/${results.length} testes passaram`);
process.exit(nOk === results.length ? 0 : 1);
