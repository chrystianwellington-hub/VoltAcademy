// Tarefa 6 · Lote 3 · L3-B — painel único de verificação do projeto (Projeto › Verificar projeto…).
// Categorias: TAGs, pontas abertas, renvois/cabos sem par, bornes sem condutor, sem número, fora da área, cores de potencial, elétrica/integração.
// Só lê o projeto; cada achado traz folha.coluna+linha e leva ao item.
// Uso: node scripts/build-standalone.mjs && node tests/tarefa6-l3b-verificar.test.mjs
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
await p.goto(URL); await p.waitForFunction(() => window.__va && window.__va.vpCheck);
const CATS = ['tag', 'open', 'pair', 'term', 'num', 'area', 'pot', 'elec'];

// V1 — projeto sem problemas: todos os exemplos de comando (sem o semáforo) dão "Nenhum problema encontrado"
{
  const r = await p.evaluate(() => { const va = window.__va, bad = {};
    va.EXAMPLES.forEach((e, i) => { if (/Semáforo/.test(e.title)) return; const d = e.build(); delete d.app; va.load(d); const X = va.vpCheck(); if (X.length) bad[i] = X.map(x => x.cat + ':' + x.msg); });
    const d = va.EXAMPLES[0].build(); delete d.app; va.load(d); va.setView('diagram'); va.render(); return bad; });
  await p.evaluate(() => window.__va.runAction('proj.check')); await p.waitForSelector('#vpDlg');
  const ui = await p.evaluate(() => ({ sum: document.querySelector('#vpSum').textContent, cats: [...document.querySelectorAll('#vpBody [data-vpcat]')].map(e => e.dataset.vpcat), rows: document.querySelectorAll('#vpBody [data-vpi]').length }));
  await p.click('#vpDone');
  ok('V1 projeto sem problemas: 26 exemplos limpos e o painel mostra as 8 categorias vazias com "Nenhum problema encontrado."',
    Object.keys(bad = r).length === 0 && ui.sum === 'Nenhum problema encontrado.' && JSON.stringify(ui.cats) === JSON.stringify(CATS) && ui.rows === 0, { r, ui });
}
var bad;

// Projeto com um caso por categoria (folha 2 = problemas de TAG/renvoi; folha 1 = os demais)
const monta = () => p.evaluate(() => { const va = window.__va, d = va.EXAMPLES[1].build(); delete d.app; va.load(d); va.setView('diagram');
  const D = va.doc(), s1 = D.sheets[0].id, s2 = D.sheets[1].id, A = (type, x, y, tag, sheet) => { const c = va.addComp(type, x, y, { sheet }); c.sheet = sheet; if (tag !== undefined) c.tag = tag; return c; };
  const W = (a, ta, b, tb, ex = {}) => { const w = { id: 'wt' + Math.random().toString(36).slice(2, 8), a: { c: a.id, t: ta }, b: { c: b.id, t: tb }, color: '#22231C', no: 'T' + D.wires.length, ...ex }; D.wires.push(w); return w; };
  const ids = {};
  const k1 = D.comps.find(c => c.type === 'bobina'); ids.k1dup = A('bobina', 300, 240, k1.tag, s2).id;          // tag: bobina repetida
  ids.orf = A('contato_na', 500, 240, 'K77', s2).id;                                                                 // tag: contato sem bobina
  ids.cout = A('cabo_out', 700, 240, 'W77', s2).id;                                                                  // pair: OUT sem IN
  const j = A('juncao', 300, 700, undefined, s1); ids.jun = j.id;                                                    // open: junção sem condutor
  const l = A('sinaleiro', 500, 700, 'H77', s1), j2 = A('juncao', 600, 640, undefined, s1); ids.ow = W(l, 'a', j2, 'a').id; ids.l = l.id;   // open: fio que chega a um único borne
  ids.x1 = A('borne', 800, 700, 'X1:', s1).id;                                                                       // term (sem condutor) + num (sem número)
  ids.out = A('botao_na', -400, 300, 'S77', s1).id;                                                                  // area: fora da folha
  const ph = D.comps.find(c => c.type === 'fonte_3f'), tgt = D.wires.find(w => w.a.c === ph.id || w.b.c === ph.id); tgt.color = '#2E8B57'; ids.pot = tgt.id;   // pot: verde numa fase
  va.commitNow(); va.ui.sheet = s1; va.render(); return { ids, s1, s2 }; });

// V2 — cada categoria encontra o seu caso
const M = await monta();
const X = await p.evaluate(() => window.__va.vpCheck());
// condutor sem número (a numeração automática preenche ao gravar; verificado numa cópia com o número apagado)
const [nono, nonoId] = await p.evaluate(() => { const va = window.__va, d = JSON.parse(va.serialize()), w = d.wires[0]; w.no = ''; return [va.vpCheck(d).filter(x => x.cat === 'num'), w.id]; });
{
  const has = (cat, pred) => X.some(x => x.cat === cat && pred(x)), id = (x, k) => x.ref && x.ref.id === M.ids[k];
  const got = {
    tag: has('tag', x => id(x, 'k1dup') && /repetida/.test(x.msg)) && has('tag', x => id(x, 'orf') && /sem bobina/.test(x.msg)),
    open: has('open', x => id(x, 'jun') && /Junção com nenhum condutor/.test(x.msg)) && has('open', x => id(x, 'ow') && /único borne/.test(x.msg)) && has('open', x => id(x, 'out') && /sem nenhuma ligação/.test(x.msg)),
    pair: has('pair', x => id(x, 'cout') && /saída sem entrada/.test(x.msg)),
    term: has('term', x => id(x, 'x1')),
    num: has('num', x => id(x, 'x1') && /sem número/.test(x.msg)) && nono.some(x => x.ref && x.ref.k === 'w' && x.ref.id === nonoId && /Condutor sem número/.test(x.msg)),
    area: has('area', x => id(x, 'out')),
    pot: has('pot', x => id(x, 'pot') && /PE/.test(x.msg)),
  };
  ok('V2 cada categoria encontra o seu caso: TAG repetida e contato sem bobina, junção e fio que não levam a nada, OUT sem IN, borne sem condutor e sem número, condutor sem número, item fora da folha, verde numa fase',
    Object.values(got).every(Boolean), { got, X: X.map(x => x.cat + ':' + x.msg.slice(0, 50)) });
}

// V3 — elétrica e integração: sem alimentação e verificações de integração aparecem na categoria "elec"
{
  const r = await p.evaluate(() => { const va = window.__va, d = JSON.parse(va.serialize()); d.comps = d.comps.filter(c => !['fase', 'neutro', 'fonte_3f'].includes(c.type)); d.wires = d.wires.filter(w => d.comps.some(c => c.id === w.a.c) && d.comps.some(c => c.id === w.b.c));
    return va.vpCheck(d).filter(x => x.cat === 'elec').map(x => x.msg); });
  ok('V3 categoria elétrica/integração: projeto sem fonte recebe "Falta alimentação"', r.some(m => /Falta alimentação/.test(m)), r);
}

// V4 — localização folha.coluna+linha em cada achado com item; condutor usa o meio do trecho
{
  const locs = X.filter(x => x.ref).map(x => x.loc), re = /^\d+\.\d+[A-Z]+$/;
  const sh2 = X.find(x => x.ref && x.ref.id === M.ids.k1dup);
  ok('V4 cada achado com item mostra a posição folha.coluna+linha (ex. 2.3B); os da folha 2 começam com "2."',
    locs.length >= 10 && locs.every(l => re.test(l)) && /^2\./.test(sh2.loc), { locs: locs.slice(0, 12), sh2: sh2 && sh2.loc });
}

// V5 — painel: contagem por categoria igual à lista; menu Projeto › Verificar projeto…
{
  await p.click('#bMenu'); await p.waitForSelector('#gMenu:not([hidden])');
  const mi = await p.evaluate(() => { const b = document.querySelector('#gMenu [data-gm="proj.check"]'); return b && [b.textContent.replace(/\s+/g, ' ').trim(), b.closest('.mg') && b.closest('.mg').getAttribute('aria-label')]; });
  await p.click('#gMenu [data-gm="proj.check"]'); await p.waitForSelector('#vpDlg');
  const ui = await p.evaluate(() => ({ n: Object.fromEntries([...document.querySelectorAll('[data-vpn]')].map(e => [e.dataset.vpn, +e.textContent])), rows: Object.fromEntries([...document.querySelectorAll('[data-vpcat]')].map(e => [e.dataset.vpcat, e.querySelectorAll('[data-vpi]').length])), sum: document.querySelector('#vpSum').textContent }));
  const cnt = Object.fromEntries(CATS.map(k => [k, X.filter(x => x.cat === k).length]));
  ok('V5 menu Projeto › "Verificar projeto…" abre o painel; contagem de cada categoria igual às linhas e à verificação; resumo com o total',
    mi && /Verificar projeto/.test(mi[0]) && /Projeto/.test(mi[1] || '') && JSON.stringify(ui.n) === JSON.stringify(cnt) && JSON.stringify(ui.rows) === JSON.stringify(cnt) && ui.sum.startsWith(`${X.length} achados`), { mi, ui, cnt });
}

// V6 — clicar numa linha leva ao item: troca de folha, seleciona e fecha o painel
{
  const before = await p.evaluate(() => window.__va.ui.sheet);
  const i = X.findIndex(x => x.ref && x.ref.id === M.ids.cout);
  await p.click(`#vpBody [data-vpi="${i}"]`); await p.waitForTimeout(80);
  const r = await p.evaluate(() => { const u = window.__va.ui; return { sheet: u.sheet, sel: u.sel, modal: document.querySelector('#modal').hidden }; });
  ok('V6 clicar no achado (OUT sem IN na folha 2) fecha o painel, abre a folha 2 e seleciona o componente', before === M.s1 && r.sheet === M.s2 && r.sel && r.sel.kind === 'comp' && r.sel.id === M.ids.cout && r.modal, r);
  // condutor
  await p.evaluate(() => window.__va.runAction('proj.check')); await p.waitForSelector('#vpDlg');
  const k = (await p.evaluate(() => window.__va.vpCheck())).findIndex(x => x.ref && x.ref.k === 'w' && x.cat === 'pot');
  await p.click(`#vpBody [data-vpi="${k}"]`); await p.waitForTimeout(80);
  const w = await p.evaluate(() => { const u = window.__va.ui; return { sheet: u.sheet, sel: u.sel }; });
  ok('V6b clicar num achado de condutor seleciona o condutor na folha dele', w.sel && w.sel.kind === 'wire' && w.sel.id === M.ids.pot && w.sheet === M.s1, w);
}

// V7 — nada é alterado: verificar e abrir o painel não muda o projeto nem o histórico
{
  const r = await p.evaluate(() => { const va = window.__va, s0 = va.serialize(), h0 = va.histIdx(); va.vpCheck(); va.runAction('proj.check'); document.querySelector('#vpRefresh').click(); const s1 = va.serialize(), h1 = va.histIdx(); va.closeModal(); return { same: s0 === s1, h0, h1 }; });
  ok('V7 verificar e atualizar não alteram o projeto nem o histórico de desfazer', r.same && r.h0 === r.h1, r);
}

// V8 — "Atualizar" refaz a verificação depois de uma correção
{
  await p.evaluate(() => window.__va.runAction('proj.check')); await p.waitForSelector('#vpDlg');
  const n0 = await p.evaluate(() => +document.querySelector('[data-vpn="pair"]').textContent);
  await p.evaluate(s2 => { const va = window.__va, c = va.addComp('cabo_in', 900, 240, { sheet: s2 }); c.sheet = s2; c.tag = 'W77'; va.commitNow(); }, M.s2);
  const n1 = await p.evaluate(() => +document.querySelector('[data-vpn="pair"]').textContent);
  await p.click('#vpRefresh');
  const n2 = await p.evaluate(() => +document.querySelector('[data-vpn="pair"]').textContent);
  await p.click('#vpDone');
  ok('V8 depois de colocar o IN W77, "Atualizar" tira o achado de renvoi sem par (1 → 0)', n0 === 1 && n1 === 1 && n2 === 0, { n0, n1, n2 });
}

// V9 — verificações específicas do QET abrem o painel numa categoria (fios abertos, TAGs duplicadas, potencial)
{
  const r = [];
  for (const [id, cat] of [['proj.checkopen', 'open'], ['proj.checkdup', 'tag'], ['proj.checkpot', 'pot']]) {
    await p.evaluate(id => window.__va.runAction(id), id); await p.waitForSelector('#vpDlg');
    r.push(await p.evaluate(cat => ({ cats: [...document.querySelectorAll('[data-vpcat]')].map(e => e.dataset.vpcat).join(), all: !!document.querySelector('#vpAll'), qet: window.__va.ACTIONS.find(a => a.run && a.id && document && true) && true }), cat));
    await p.click('#vpDone');
  }
  const qet = await p.evaluate(() => Object.fromEntries(['proj.check', 'proj.checkopen', 'proj.checkdup', 'proj.checkpot'].map(id => [id, (window.__va.ACTIONS.find(a => a.id === id) || {}).qet])));
  ok('V9 "fios abertos", "TAGs duplicadas" e "tipos de potencial" do QET abrem o painel só na categoria, com botão "Todas as verificações"',
    r[0].cats === 'open' && r[1].cats === 'tag' && r[2].cats === 'pot' && r.every(x => x.all) && qet['proj.check'] === 'diagrameditor.check_project' && qet['proj.checkopen'] === 'diagrameditor.check_open_wire_ends' && qet['proj.checkdup'] === 'diagrameditor.find_duplicate_labels' && qet['proj.checkpot'] === 'diagrameditor.check_potential_types', { r, qet });
}

// V10 — durante a simulação o painel continua só leitura e inclui os alertas do motor elétrico
{
  const r = await p.evaluate(() => { const va = window.__va, d = va.EXAMPLES[0].build(); delete d.app; va.load(d); va.setView('diagram'); va.startSim(); for (let i = 0; i < 4; i++) va.simStep(0.05);
    const s0 = va.serialize(); va.runAction('proj.check'); const ok1 = !!document.querySelector('#vpDlg'), sum = document.querySelector('#vpSum').textContent; va.closeModal(); const same = s0 === va.serialize(); va.stopSim(); return { ok1, sum, same }; });
  ok('V10 com a simulação rodando o painel abre, não altera o projeto e o exemplo continua sem problemas', r.ok1 && r.same && r.sum === 'Nenhum problema encontrado.', r);
}

// V11 — textos do projeto são escapados no painel (TAG com marcação não vira HTML)
{
  const r = await p.evaluate(() => { const va = window.__va, d = va.EXAMPLES[0].build(); delete d.app; va.load(d); va.setView('diagram');
    const c = va.addComp('contato_na', 400, 400, { sheet: va.doc().sheets[0].id }); c.sheet = va.doc().sheets[0].id; c.tag = '<img src=x onerror=alert(1)>'; va.commitNow();
    va.runAction('proj.check'); const imgs = document.querySelectorAll('#vpBody img').length, txt = document.querySelector('#vpBody').textContent.includes('<img src=x'); va.closeModal(); return { imgs, txt }; });
  ok('V11 TAG com marcação aparece como texto no painel (sem elemento criado)', r.imgs === 0 && r.txt, r);
}

ok('V12 nenhum erro de página', errors.length === 0, errors);
await browser.close();
const falhas = results.filter(r => !r[1]).length;
console.log(`\nTarefa 6 · L3-B verificar projeto: ${results.length - falhas}/${results.length} aprovados${falhas ? ` · ${falhas} FALHA(S)` : ''}`);
process.exit(falhas ? 1 : 0);
