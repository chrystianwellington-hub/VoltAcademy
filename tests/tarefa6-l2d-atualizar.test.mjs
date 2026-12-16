// Tarefa 6 · Lote 2 · L2-D — atualizar os símbolos do projeto a partir da coleção (Projeto › Atualizar símbolos a partir da coleção…).
// O projeto de teste embute definições antigas, alteradas de propósito a partir das da coleção (nenhum .elmt é versionado):
//   • botão NA com perfil de comportamento (S1): bornes em ordem invertida, deslocados e um traço a mais no desenho;
//   • bobina passiva com condutor (fora das famílias da Etapa 6, para não ganhar comportamento ao reabrir): bornes em ordem invertida e deslocados;
//   • bobina passiva com um borne extra (X9) que tem condutor e não existe na coleção → bloqueada;
//   • símbolo fora da coleção → não muda.
// Uso: node scripts/build-standalone.mjs && node tests/tarefa6-l2d-atualizar.test.mjs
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
const BTN = 'q5d5945b85c', COIL = 'q1040a21e1d', COIL2 = 'qcb09d394d6', FAKE = 'q0000000a01';
const abre = async () => { const p = await ctx.newPage(); p.on('pageerror', e => errors.push(e.message)); await p.goto(URL); await p.waitForFunction(() => window.__va && window.__va.symUpdatePlan); return p; };

// Página 1: lê as definições atuais da coleção e monta o projeto com as definições antigas embutidas.
const p1 = await abre();
const base = await p1.evaluate(async ([BTN, COIL, COIL2, FAKE]) => {
  const va = window.__va, L = va.QetLib; await L.loadIndex(); await L.ensure([BTN, COIL, COIL2]);
  const cur = id => { const { rs, _db, ...D } = L.defs.get(id); return JSON.parse(JSON.stringify(D)); };
  const nb = cur(BTN), nc = cur(COIL), nc2 = cur(COIL2);
  const shift = t => [t[0], t[1] + 5, t[2], t[3], t[4], t[5]];
  const ob = { ...nb, t: nb.t.slice().reverse().map(shift), p: [...nb.p, ['l', -10, 0, 10, 0, 'line-style:normal;line-weight:normal;filling:none;color:black']] };
  const oc = { ...nc, t: nc.t.slice().reverse().map(shift) };
  const oc2 = { ...nc2, t: [...nc2.t, ['X9', 10, 0, 'e', 'Generic', '{00000000-0000-4000-8000-000000000009}']] };
  const fake = { ...nc, n: { pt_BR: 'Símbolo fora da coleção' } };
  const d = va.EXAMPLES[0].build(); delete d.app; d.project = 'Atualizar símbolos';
  const sh = d.sheets[0].id, S1 = d.comps.find(c => c.tag === 'S1'), keys = Object.keys(va.TYPES_BASE[S1.type].terms);
  const e6 = va.E6_SYM[BTN][1];   // mapa da coleção (índices novos); nas definições antigas a ordem é invertida
  S1.sym = BTN; S1.smap = Object.fromEntries(keys.map((k, i) => [k, 1 - e6[i]]));
  d.comps.push({ id: 'pA', type: 'qet~' + COIL, x: 900, y: 300, rot: 0, tag: 'KA1', sheet: sh }, { id: 'pB', type: 'qet~' + COIL, x: 1000, y: 300, rot: 0, tag: 'KA2', sheet: sh },
    { id: 'pC', type: 'qet~' + COIL2, x: 1100, y: 300, rot: 0, tag: 'KA3', sheet: sh }, { id: 'pD', type: 'qet~' + FAKE, x: 1200, y: 300, rot: 0, tag: 'KA4', sheet: sh });
  d.wires.push({ id: 'wq1', a: { c: 'pA', t: 't1' }, b: { c: 'pB', t: 't0' }, pts: [] }, { id: 'wq2', a: { c: 'pC', t: 't2' }, b: { c: 'pB', t: 't1' }, pts: [] });
  d.symbols = { [BTN]: ob, [COIL]: oc, [COIL2]: oc2, [FAKE]: fake };
  return { json: JSON.stringify(d), nb, nc, nc2, ob, oc, oc2, fake, keys, e6 };
}, [BTN, COIL, COIL2, FAKE]);
await p1.close();

// Página 2: abre o projeto (as definições embutidas antigas entram em uso) e atualiza.
const p = await abre();
const sig = () => p.evaluate(() => { const va = window.__va, d = va.doc(), run = t => { for (let k = 0; k < t / 0.05; k++) va.simStep(0.05); }, on = () => Object.keys(va.sim.coils).filter(k => va.sim.coils[k]).sort().join(',');
  va.startSim(); run(.2); const a = on(); va.sim.pressed.add(d.comps.find(c => c.tag === 'S1').id); va.solve(); run(.3); va.sim.pressed.clear(); va.solve(); run(.3); const b = on(); va.stopSim(); return a + '>' + b; });
const estado = () => p.evaluate(([BTN, COIL, COIL2, FAKE]) => { const va = window.__va, d = va.doc(), L = va.QetLib, S1 = d.comps.find(c => c.tag === 'S1');
  const nm = (c, t) => { const id = c.type.startsWith('qet~') ? c.type.slice(4) : c.sym, D = L.defs.get(id), i = +String(t).replace(/^t/, ''); return String((D.t[i] || [])[0] || '') + '@' + (D.t[i] || []).slice(1, 3).join(','); };
  const w = id => d.wires.find(x => x.id === id);
  return { defs: Object.fromEntries([BTN, COIL, COIL2, FAKE].map(id => [id, va.symCanon(L.defs.get(id))])), smap: S1.smap, wq1: [w('wq1').a.t, w('wq1').b.t], wq2: [w('wq2').a.t, w('wq2').b.t],
    wq1n: [nm(d.comps.find(c => c.id === 'pA'), w('wq1').a.t), nm(d.comps.find(c => c.id === 'pB'), w('wq1').b.t)], wq2n: nm(d.comps.find(c => c.id === 'pB'), w('wq2').b.t), s1n: Object.fromEntries(Object.entries(S1.smap).map(([k, i]) => [k, String(L.defs.get(BTN).t[i][0])])) }; }, [BTN, COIL, COIL2, FAKE]);
await p.evaluate(j => { const va = window.__va; va.load(JSON.parse(j)); va.setView('diagram'); va.render(); }, base.json);
const canon = o => p.evaluate(o => window.__va.symCanon(o), o);
const [cOB, cOC, cOC2, cFK, cNB, cNC, cNC2] = await Promise.all([base.ob, base.oc, base.oc2, base.fake, base.nb, base.nc, base.nc2].map(canon));
const e0 = await estado(), sig0 = await sig(), ser0 = await p.evaluate(() => window.__va.serialize());

// U1 — ao abrir, o projeto usa as definições que ele embutiu (antigas), não as da coleção
ok('U1 o projeto aberto usa as definições embutidas (antigas) dos símbolos; a simulação funciona (S1 liga K1 e o selo mantém)',
  e0.defs[BTN] === cOB && e0.defs[COIL] === cOC && e0.defs[COIL2] === cOC2 && e0.defs[FAKE] === cFK && sig0 === '>K1', { sig0 });

// U2 — diálogo pelo menu Projeto: lista só os diferentes, com prévia lado a lado e resumo; bloqueado com motivo; nada muda antes de aplicar
let U2;
{
  await p.click('#bMenu'); await p.waitForSelector('#gMenu:not([hidden])');
  const item = await p.evaluate(() => { const b = document.querySelector('#gMenu [data-gm="proj.symupdate"]'); return b && [b.textContent.trim(), b.closest('.mg').getAttribute('aria-label')]; });
  await p.click('#gMenu [data-gm="proj.symupdate"]'); await p.waitForSelector('#suDlg #suGo', { timeout: 20000 });
  U2 = await p.evaluate(() => ({ items: [...document.querySelectorAll('.suitem')].map(x => ({ id: x.dataset.suid, chk: x.querySelector('[data-su]').checked, dis: x.querySelector('[data-su]').disabled, svgs: x.querySelectorAll('svg.supv').length,
    sum: [...x.querySelectorAll('.susum li')].map(l => l.textContent), why: (x.querySelector('.suwhy') || {}).textContent || '' })), sum: document.querySelector('#suSum').textContent, go: document.querySelector('#suGo').textContent }));
  const same = await p.evaluate(s => window.__va.serialize() === s, ser0);
  const I = id => U2.items.find(x => x.id === id) || {};
  ok('U2 menu Projeto › "Atualizar símbolos a partir da coleção…": lista os 3 diferentes com prévia lado a lado e resumo (desenho, bornes movidos, ordem); fora da coleção não aparece; nada muda antes de aplicar',
    item && item[1] === 'Projeto' && U2.items.length === 3 && U2.items.every(x => x.svgs === 2) && I(BTN).sum.includes('desenho mudou') && I(BTN).sum.some(s => /2 borne\(s\) movido/.test(s)) && I(BTN).sum.includes('ordem dos bornes mudou')
    && I(COIL).chk && !I(COIL).dis && /1 fora da coleção/.test(U2.sum) && !U2.items.some(x => x.id === FAKE) && /Atualizar \(2\)/.test(U2.go) && same, { item, U2 });
  ok('U3 símbolo cujo borne com condutor não existe na coleção fica bloqueado, desmarcado e com o motivo (borne X9 de KA3)',
    I(COIL2).dis && !I(COIL2).chk && /X9/.test(I(COIL2).why) && /KA3/.test(I(COIL2).why) && I(COIL2).sum.some(s => /1 borne\(s\) removido/.test(s)), I(COIL2));
}

// U4 — aplicar: definições trocadas, condutores e perfil seguem os bornes pelo identificador; bloqueado e fora da coleção intactos; 1 passo
let e1;
{
  const h0 = await p.evaluate(() => window.__va.histIdx());
  await p.click('#suGo'); await p.waitForTimeout(120);
  e1 = await estado(); const h1 = await p.evaluate(() => window.__va.histIdx());
  const sigK = Object.fromEntries(base.keys.map((k, i) => [k, base.e6[i]]));
  ok('U4 atualizar troca as definições escolhidas pelas da coleção; o bloqueado e o de fora da coleção ficam como estavam; um passo de desfazer',
    e1.defs[BTN] === cNB && e1.defs[COIL] === cNC && e1.defs[COIL2] === cOC2 && e1.defs[FAKE] === cFK && h1 === h0 + 1, { h0, h1 });
  ok('U5 condutores continuam nos mesmos bornes (A1/A2 casados pelo identificador, índices remapeados; a ponta no símbolo bloqueado não muda) e o perfil do S1 segue os bornes 13/14',
    JSON.stringify(e1.wq1n.map(s => s.split('@')[0])) === JSON.stringify(e0.wq1n.map(s => s.split('@')[0])) && e1.wq1.join() !== e0.wq1.join() && JSON.stringify(e1.s1n) === JSON.stringify(e0.s1n)
    && JSON.stringify(e1.smap) === JSON.stringify(sigK) && e1.wq2[0] === 't2' && e1.wq2n.split('@')[0] === e0.wq2n.split('@')[0] && e1.wq2[1] !== e0.wq2[1], { e0: { ...e0, defs: 0 }, e1: { ...e1, defs: 0 }, sigK });
  const s1 = await sig();
  ok('U6 a simulação do circuito com o símbolo atualizado não muda (S1 liga K1 e o selo mantém)', s1 === sig0, { sig0, s1 });
  const emb = await p.evaluate(([BTN, COIL]) => { const s = JSON.parse(window.__va.serialize()).symbols; return [window.__va.symCanon(s[BTN]), window.__va.symCanon(s[COIL])]; }, [BTN, COIL]);
  ok('U7 o arquivo salvo passa a embutir as definições novas', emb[0] === cNB && emb[1] === cNC);
}

// U8 — Ctrl+Z volta definições, condutores e perfil; Ctrl+Y refaz
{
  await p.evaluate(() => { const va = window.__va; va.undo(); va.render(); }); const u = await estado(); const ser = await p.evaluate(() => window.__va.serialize());
  await p.evaluate(() => { const va = window.__va; va.redo(); va.render(); }); const r = await estado();
  ok('U8 desfazer volta as definições antigas, os condutores e o perfil (projeto idêntico ao de antes); refazer aplica de novo',
    u.defs[BTN] === cOB && u.defs[COIL] === cOC && JSON.stringify(u.smap) === JSON.stringify(e0.smap) && u.wq1.join() === e0.wq1.join() && ser === ser0
    && r.defs[BTN] === cNB && r.defs[COIL] === cNC && JSON.stringify(r.smap) === JSON.stringify(e1.smap) && r.wq1.join() === e1.wq1.join(), { u: { ...u, defs: [u.defs[BTN] === cOB, u.defs[COIL] === cOC] }, r: { ...r, defs: [r.defs[BTN] === cNB, r.defs[COIL] === cNC] }, ser: ser === ser0 });
}

// U9 — depois de atualizar, o comando informa que está tudo igual (exceto o bloqueado); simulação ligada desativa o comando
{
  const P = await p.evaluate(async () => { const P = await window.__va.symUpdatePlan(); return { ids: P.items.map(i => i.id), same: P.same, outside: P.outside }; });
  const en = await p.evaluate(() => { const va = window.__va; va.startSim(); const e = va.ACTIONS.find(a => a.id === 'proj.symupdate').en(); va.stopSim(); return e; });
  ok('U9 após atualizar só o bloqueado continua diferente; com a simulação ligada o comando fica desativado', P.ids.join() === COIL2 && P.same >= 2 && P.outside === 1 && en === false, { P, en });
}

// U10 — casamento de bornes: por identificador, depois nome único, depois mesma posição; sem correspondência = borne removido
{
  const m = await p.evaluate(() => { const f = (a, b) => JSON.stringify([...window.__va.symTermMap(a, b)]);
    return [f([['', 0, 0, 'n', 'G', '{A}'], ['', 0, 9, 's', 'G', '{B}']], [['', 0, 9, 's', 'G', '{b}'], ['', 5, 5, 'n', 'G', '{a}']]),
      f([['13', 0, 0, 'n'], ['14', 0, 9, 's']], [['14', 1, 1, 's'], ['13', 2, 2, 'n']]),
      f([['', 0, 0, 'n'], ['', 0, 9, 's']], [['', 0, 9, 's'], ['', 7, 7, 'n']])]; });
  ok('U10 casamento de bornes: pelo identificador (uuid), pelo nome único e pela mesma posição; sem correspondência fica fora do mapa',
    m[0] === '[[0,1],[1,0]]' && m[1] === '[[0,1],[1,0]]' && m[2] === '[[1,0]]', m);
}

ok('U11 nenhum erro de página', errors.length === 0, errors);
await browser.close();
const falhas = results.filter(r => !r[1]).length;
console.log(`\nTarefa 6 · L2-D atualizar símbolos: ${results.length - falhas}/${results.length} aprovados${falhas ? ` · ${falhas} FALHA(S)` : ''}`);
process.exit(falhas ? 1 : 0);
