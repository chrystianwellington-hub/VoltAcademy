// Tarefa 5 · fase T5-C — condutores por potencial: regra/política nos pontos novos, números congelados, Renumerar com escopo e prévia.
// Projeto sintético criado aqui (sem conteúdo de terceiros). Uso: node scripts/build-standalone.mjs && node tests/tarefa5c-autonum-condutores.test.mjs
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
await p.waitForFunction(() => window.__va && window.__va.anWirePlan);
const results = [];
const ok = (name, pass, obs) => { results.push([name, !!pass]); console.log(`${pass ? 'OK   ' : 'FALHA'} ${name}${pass || obs === undefined ? '' : '  · ' + JSON.stringify(obs).slice(0, 900)}`); };

// Projeto sintético: 2 folhas; o ponto C atravessa as folhas por um segmento de cabo (W1 OUT na folha 1, W1 IN na folha 2)
const synth = () => p.evaluate(() => { const va = window.__va;
  const C = (id, type, sheet, x, y, tag, extra = {}) => ({ id, type, sheet, x, y, rot: 0, tag, ...extra });
  const d = { kind: 'comandos-eletricos', version: 6, project: 'Teste T5-C', sheets: [{ id: 's1', name: 'Força' }, { id: 's2', name: 'Comando' }],
    comps: [C('c1', 'fase', 's1', 100, 120, '', { phase: 'L1' }), C('c2', 'borne', 's1', 260, 120, 'X1'), C('c3', 'botao_na', 's1', 420, 120, 'S1'), C('c4', 'cabo_out', 's1', 600, 120, 'W1'),
      C('c5', 'cabo_in', 's2', 100, 120, 'W1'), C('c6', 'borne', 's2', 260, 120, 'X3'), C('c7', 'borne', 's2', 420, 300, 'X4'), C('c8', 'fase', 's2', 600, 300, '', { phase: 'L2' })],
    wires: [['w1', 'c1', 'a', 'c2', 'a'], ['w2', 'c2', 'b', 'c3', 'a'], ['w3', 'c3', 'b', 'c4', 'a'], ['w4', 'c5', 'a', 'c6', 'a'], ['w5', 'c6', 'b', 'c7', 'a'], ['w6', 'c7', 'b', 'c8', 'a']].map(([id, a, ta, b, tb]) => ({ id, a: { c: a, t: ta }, b: { c: b, t: tb }, color: '#C0392B', pts: [] })) };
  va.load(d); va.setView('diagram'); va.ui.sheet = 's1'; va.render(); });
const nos = () => p.evaluate(() => Object.fromEntries(window.__va.doc().wires.map(w => [w.id, w.no])));
const netKey = () => p.evaluate(() => window.__va.wireNets().map(n => n.map(w => w.id).sort().join('+')).sort().join(' | '));

// C1 — sem regra: comportamento idêntico ao anterior (pontos novos = maior+1; Renumerar = antiga ordem 1..N)
await synth();
const C1 = await p.evaluate(() => { const va = window.__va, d = va.doc(), r = {};
  r.first = d.wires.map(w => w.no).join(',');
  d.comps.push({ id: 'c9', type: 'borne', sheet: 's2', x: 600, y: 500, rot: 0, tag: 'X9' }); d.comps.push({ id: 'c10', type: 'borne', sheet: 's2', x: 700, y: 600, rot: 0, tag: 'X10' });
  d.wires[0].no = 40; d.wires.push({ id: 'w7', a: { c: 'c9', t: 'a' }, b: { c: 'c9', t: 'b' }, color: '#C0392B', pts: [] }); d.wires.push({ id: 'w8', a: { c: 'c6', t: 'b' }, b: { c: 'c10', t: 'a' }, color: '#C0392B', pts: [] }); va.commitNow(); r.added = [d.wires.find(w => w.id === 'w7').no, d.wires.find(w => w.id === 'w8').no].join(',');
  const s0 = va.serialize(), h0 = va.histIdx(); va.renumberWiresLegacy(); const leg = d.wires.map(w => w.no).join(','); va.undo();
  const P = va.anWirePlan({ scope: 'project' }); va.anWireApply(P); r.same = d.wires.map(w => w.no).join(',') === leg; r.leg = leg; r.undo = (va.undo(), va.serialize() === s0);
  r.auton = /"autonum"|"nf"/.test(va.serialize()); return r; });
ok('C1 sem regra: pontos novos = maior+1, ponto ligado a outro herda o número; Renumerar (projeto) = resultado antigo 1..N; desfazer volta', C1.first === '1,2,3,3,4,5' && C1.added === '41,4' && C1.same && C1.undo && !C1.auton, C1);

// C2 — regra escolhida: pontos novos pela regra; contador avança; fio ligado a ponto existente mantém o número
await synth();
const C2 = await p.evaluate(() => { const va = window.__va, d = va.doc();
  d.autonum = { cond: { cur: 'w', schemes: { w: { title: 'W', parts: [{ t: 'string', v: 'W' }, { t: 'idfolio' }, { t: 'string', v: '-' }, { t: 'ten', v: 1, inc: 1 }] } } } }; va.commitNow();
  const before = d.wires.map(w => w.no).join(',');
  d.comps.push({ id: 'c9', type: 'borne', sheet: 's2', x: 600, y: 500, rot: 0, tag: 'X9' }); d.wires.push({ id: 'w7', a: { c: 'c9', t: 'a' }, b: { c: 'c9', t: 'b' }, color: '#C0392B', pts: [] });
  d.wires.push({ id: 'w8', a: { c: 'c6', t: 'b' }, b: { c: 'c9', t: 'a' }, color: '#C0392B', pts: [] });
  d.comps.push({ id: 'c10', type: 'borne', sheet: 's2', x: 700, y: 600, rot: 0, tag: 'X10' }); d.wires.push({ id: 'w9', a: { c: 'c10', t: 'a' }, b: { c: 'c10', t: 'b' }, color: '#C0392B', pts: [] }); va.commitNow();
  return { before, w9: d.wires.find(w => w.id === 'w9').no, w7: d.wires.find(w => w.id === 'w7').no, w8: d.wires.find(w => w.id === 'w8').no, w5: d.wires.find(w => w.id === 'w5').no, v: d.autonum.cond.schemes.w.parts[3].v,
    nextPanel: va.anRowInfo('cond').next }; });
ok('C2 regra "W%id-%seqt_1": ponto novo na folha 2 recebe W2-01 e o contador avança; números existentes não mudam; fio que liga a ponto existente funde e herda um número só', C2.before === '1,2,3,3,4,5' && C2.v === 2 && C2.w9 === 'W2-01' && C2.w7 === 4 && C2.w8 === 4 && C2.w5 === 4 && C2.nextPanel === 'W1-02', C2);

// C3 — Renumerar pela regra, por potencial (ponto que atravessa folhas usa a folha do primeiro fio) e reinício por folha
await synth();
const C3 = await p.evaluate(() => { const va = window.__va, d = va.doc();
  d.autonum = { cond: { cur: 'f', schemes: { f: { title: 'Por folha', parts: [{ t: 'idfolio' }, { t: 'string', v: '.' }, { t: 'unitfolio', v: 1, inc: 1, init: 1 }] } } } }; va.commitNow();
  const P = va.anWirePlan({ scope: 'project' }); va.anWireApply(P); const by = id => d.wires.find(w => w.id === id).no;
  return { w1: by('w1'), w2: by('w2'), w3: by('w3'), w4: by('w4'), w5: by('w5'), w6: by('w6'), nets: va.wireNets().length }; });
ok('C3 Renumerar por folha: 1.1, 1.2, 1.3 (folha 1) e o ponto que segue pelo cabo W1 até a folha 2 mantém 1.3; folha 2 recomeça em 2.1', C3.w1 === '1.1' && C3.w2 === '1.2' && C3.w3 === '1.3' && C3.w4 === '1.3' && C3.w5 === '2.1' && C3.w6 === '2.2' && C3.nets === 5, C3);

// C4 — número digitado no diálogo do fio congela o ponto inteiro; Renumerar mantém e pula esse número
await synth();
await p.evaluate(() => { const va = window.__va; va.ui.sheet = 's2'; va.render(); va.openWireDialog('w4'); });
await p.fill('#wNo', '77'); const autoChk = await p.isChecked('#wFrz'); await p.click('#wSave');
const C4b = await p.evaluate(() => { const va = window.__va, d = va.doc(), net = va.wireNets().find(n => n.some(w => w.id === 'w4')); const r = { nf: net.map(w => !!w.nf).join(','), no: net.map(w => w.no).join(',') };
  d.wires.find(w => w.id === 'w1').no = 3; va.commitNow();
  const P = va.anWirePlan({ scope: 'project' }); r.kept = P.kept.map(k => k.no + ':' + k.why).join(','); va.anWireApply(P); r.after = d.wires.map(w => w.id + '=' + w.no).join(','); return r; });
ok('C4 digitar 77 no fio marca "congelado" sozinho e congela o ponto inteiro (2 fios, 2 folhas); Renumerar mantém 77 (motivo: congelado) e numera os outros sem repetir', autoChk && C4b.nf === 'true,true' && C4b.no === '77,77' && C4b.kept === '77:congelado' && /w3=77/.test(C4b.after) && /w4=77/.test(C4b.after) && !/=77.*=77.*=77/.test(C4b.after) && /w1=1,w2=2/.test(C4b.after), { autoChk, C4b });

// C5 — diálogo: escopo (folhas De/Até, selecionados), prévia antes→depois, Cancelar não muda nada, Aplicar = 1 passo
await synth();
await p.evaluate(() => { const va = window.__va, d = va.doc(); for (const w of d.wires) w.no = { w1: 9, w2: 8, w3: 7, w4: 7, w5: 6, w6: 5 }[w.id]; va.commitNow(); va.ui.sel = null; va.ui.multi.clear(); va.render(); });
const s5 = await p.evaluate(() => [window.__va.serialize(), window.__va.histIdx()]);
await p.evaluate(() => window.__va.anRenumberWires());
const d0 = await p.evaluate(() => ({ sc: document.querySelector('[name="rnScope"]:checked').value, selDis: document.getElementById('rnScS').disabled, sum: document.getElementById('rnSum').textContent, rows: document.querySelectorAll('#rnTab tbody tr').length }));
await p.check('#rnScR'); await p.selectOption('#rnFrom', '2'); const d1 = await p.evaluate(() => ({ sum: document.getElementById('rnSum').textContent, rows: [...document.querySelectorAll('#rnTab tbody tr')].map(r => r.textContent.replace(/\s+/g, ' ').trim()) }));
await p.click('#rnCancel'); const c5 = await p.evaluate(() => [window.__va.serialize(), window.__va.histIdx()]);
await p.evaluate(() => { const va = window.__va; va.ui.sel = { kind: 'wire', id: 'w6' }; va.anRenumberWires(); });
const d2 = await p.evaluate(() => ({ sc: document.querySelector('[name="rnScope"]:checked').value, sum: document.getElementById('rnSum').textContent }));
await p.check('#rnScR'); await p.selectOption('#rnFrom', '2'); await p.click('#rnGo');
const a5 = await p.evaluate(() => { const va = window.__va, d = va.doc(); return { no: d.wires.map(w => w.id + '=' + w.no).join(','), h: va.histIdx(), modal: document.getElementById('modal').hidden }; });
await p.evaluate(() => window.__va.undo()); const u5 = await p.evaluate(() => window.__va.serialize());
ok('C5 diálogo: projeto por padrão; folhas 2–2 mostra só a folha 2 (antes → depois); Cancelar não muda nada; com seleção abre em "selecionados"; Aplicar = 1 passo; desfazer volta',
  d0.sc === 'project' && d0.selDis && /4.*ponto/.test(d0.sum) && c5[0] === s5[0] && c5[1] === s5[1] && d1.rows.length === 2 && d1.rows.every(r => /^Comando/.test(r)) && /fora do escopo/.test(d1.sum) && d2.sc === 'sel' && a5.h === s5[1] + 1 && a5.modal && /w1=9,w2=8,w3=7,w4=7,w5=1,w6=2/.test(a5.no) && u5 === s5[0], { d0, d1, d2, a5 });

// C6 — substituir congelados exige confirmação
await synth();
await p.evaluate(() => { const va = window.__va, d = va.doc(); for (const w of d.wires) { w.no = { w1: 30, w2: 31, w3: 32, w4: 32, w5: 33, w6: 34 }[w.id]; } d.wires[0].nf = true; va.commitNow(); va.anRenumberWires({ scope: 'project' }); });
const k6 = await p.evaluate(() => [document.getElementById('rnKept').textContent, document.getElementById('rnGo').textContent]);
await p.check('#rnFrz'); const g6 = await p.evaluate(() => [document.getElementById('rnGo').disabled, (document.getElementById('rnBlock') || {}).textContent]);
await p.check('#rnConf'); const g6b = await p.evaluate(() => document.getElementById('rnGo').disabled); await p.click('#rnGo');
const C6 = await p.evaluate(() => window.__va.doc().wires.map(w => w.no).join(','));
ok('C6 congelado aparece em "Mantidos"; marcar "substituir congelados" bloqueia até confirmar; confirmado, renumera tudo 1..5', /30 · folha Força · congelado/.test(k6[0]) && k6[1] === 'Aplicar (4)' && g6[0] && /confirmação/.test(g6[1]) && !g6b && C6 === '1,2,3,3,4,5', { k6, g6, g6b, C6 });

// C7 — políticas: "Só existentes" deixa ponto novo sem número (Renumerar numera); "Só novos"/"Desabilitado" desligam Renumerar; "Congelar novos"
await synth();
const C7 = await p.evaluate(() => { const va = window.__va, d = va.doc(), r = {};
  d.autonum = { cond: { policy: 'existing', schemes: {} } }; d.comps.push({ id: 'c9', type: 'borne', sheet: 's2', x: 600, y: 500, rot: 0, tag: 'X9' }); d.wires.push({ id: 'w7', a: { c: 'c9', t: 'a' }, b: { c: 'c9', t: 'b' }, color: '#C0392B', pts: [] }); va.commitNow();
  r.ex = d.wires.find(w => w.id === 'w7').no; const P = va.anWirePlan({ scope: 'project' }); r.exPlan = P.changes.find(c => c.n.net.some(w => w.id === 'w7')).after;
  d.autonum.cond.policy = 'new'; va.commitNow(); va.anRenumberWires(); r.newBlock = document.getElementById('rnGo').disabled && /desligada/.test(document.getElementById('rnBlock').textContent); document.querySelector('#rnCancel').click();
  d.autonum.cond.policy = 'off'; d.wires.find(w => w.id === 'w7').no = undefined; va.commitNow(); r.offNo = d.wires.find(w => w.id === 'w7').no;
  d.autonum.cond = { policy: 'both', freezeNew: true, schemes: {} }; d.wires.push({ id: 'w8', a: { c: 'c8', t: 'a' }, b: { c: 'c9', t: 'b' }, color: '#C0392B', pts: [] }); d.wires.find(w => w.id === 'w7').no = undefined;
  d.comps.push({ id: 'c10', type: 'borne', sheet: 's1', x: 700, y: 500, rot: 0, tag: 'X10' }); d.wires.push({ id: 'w9', a: { c: 'c10', t: 'a' }, b: { c: 'c10', t: 'b' }, color: '#C0392B', pts: [] }); va.commitNow();
  const w9 = d.wires.find(w => w.id === 'w9'); r.frz = [w9.no, !!w9.nf, !!d.wires.find(w => w.id === 'w1').nf]; return r; });
ok('C7 "Só existentes": ponto novo sem número e Renumerar numera; "Só novos" desliga Renumerar; "Desabilitado" não numera; "Congelar novos" congela só o ponto novo', C7.ex === undefined && C7.exPlan === 6 && C7.newBlock && C7.offNo === undefined && C7.frz[0] === 6 && C7.frz[1] && !C7.frz[2], C7);

// C8 — salvar/abrir preserva números e congelados; exemplo/exercício bloqueado
await synth();
const C8 = await p.evaluate(() => { const va = window.__va, d = va.doc(); d.wires[1].nf = true; d.wires[1].no = 'A7'; va.commitNow(); const s = va.serialize(); va.load(JSON.parse(s)); const e = va.doc().wires[1];
  va.doc().app = { id: 'exemplo', mode: 'example' }; va.anRenumberWires(); const lock = document.getElementById('rnGo').disabled && !!document.getElementById('rnBlock'); document.querySelector('#rnCancel').click(); va.doc().app = null;
  return { no: e.no, nf: e.nf, lock, apply: (va.doc().app = { id: 'x' }, va.anWireApply(va.anWirePlan({ scope: 'project' }))) }; });
await p.evaluate(() => { window.__va.doc().app = null; });
ok('C8 número de texto e congelado sobrevivem a salvar/abrir; em exemplo/exercício Renumerar fica bloqueado', C8.no === 'A7' && C8.nf === true && C8.lock && C8.apply === false, C8);

// C9 — painel e menu levam ao diálogo; celular sem rolagem horizontal
await synth(); await p.evaluate(() => window.__va.anTogglePanel(true));
await p.click('#anDock [data-anrenum="cond"]'); const m1 = await p.isVisible('#rnDlg'); await p.click('#rnCancel');
await p.click('#bMenu'); await p.click('[data-gm="anrenw"]'); const m2 = await p.isVisible('#rnDlg');
await p.setViewportSize({ width: 390, height: 844 });
const M = await p.evaluate(() => { const sh = document.getElementById('sheet').getBoundingClientRect(), out = [...document.querySelectorAll('#rnDlg *')].filter(e => !e.closest('.rntab') && e.getClientRects().length && e.getBoundingClientRect().right > sh.right + 1).map(e => e.id || e.tagName).slice(0, 5);
  return { sw: document.documentElement.scrollWidth, w: innerWidth, out, cols: getComputedStyle(document.querySelector('.rngrid')).gridTemplateColumns.split(' ').length }; });
await p.screenshot({ path: join(here, '../docs/evidencias/tarefa5c-condutores/t5c-celular.png') }).catch(() => {});
await p.click('#rnCancel'); await p.setViewportSize({ width: 1440, height: 900 });
ok('C9 botão "Renumerar…" do painel e Projeto → Renumerar condutores abrem a prévia; celular 390 px em uma coluna, sem rolagem horizontal', m1 && m2 && M.sw <= M.w && !M.out.length && M.cols === 1, M);

// C10 — rótulos acessíveis no diálogo
await synth(); await p.evaluate(() => { const va = window.__va, d = va.doc(); for (const w of d.wires) w.no = { w1: 9, w2: 8, w3: 7, w4: 7, w5: 6, w6: 5 }[w.id]; d.wires[4].nf = true; va.commitNow(); va.anRenumberWires(); });
const C10 = await p.evaluate(() => [...document.querySelectorAll('#rnDlg select, #rnDlg input')].filter(e => !(e.id && document.querySelector(`label[for="${e.id}"]`)) && !e.closest('label') && !e.getAttribute('aria-label')).map(e => e.id));
await p.screenshot({ path: join(here, '../docs/evidencias/tarefa5c-condutores/t5c-renumerar.png') }).catch(() => {});
await p.click('#rnCancel');
ok('C10 todos os campos do diálogo têm rótulo', !C10.length, C10);

// C11 — aviso de pontos sem número (política "Só existentes"): painel e Listas mostram a contagem; Renumerar zera o aviso
await synth();
const C11 = await p.evaluate(() => { const va = window.__va, d = va.doc(), r = {};
  r.none0 = va.anUnnumbered(); va.anTogglePanel(true); r.panel0 = !!document.querySelector('#anDock [data-anv="unnum"]');
  d.autonum = { cond: { policy: 'existing', schemes: {} } };
  d.comps.push({ id: 'c9', type: 'borne', sheet: 's2', x: 600, y: 500, rot: 0, tag: 'X9' }, { id: 'c10', type: 'borne', sheet: 's2', x: 700, y: 600, rot: 0, tag: 'X10' });
  d.wires.push({ id: 'w7', a: { c: 'c9', t: 'a' }, b: { c: 'c9', t: 'b' }, color: '#C0392B', pts: [] }, { id: 'w8', a: { c: 'c10', t: 'a' }, b: { c: 'c10', t: 'b' }, color: '#C0392B', pts: [] }); va.commitNow(); va.render();
  r.n = va.anUnnumbered(); const el = document.querySelector('#anDock [data-anv="unnum"]'); r.panel = el ? el.textContent : '';
  va.setView('tags'); const L = document.getElementById('tUnnum'); r.list = L ? L.textContent : '';
  va.setView('diagram'); va.anWireApply(va.anWirePlan({ scope: 'project' })); va.render(); r.after = va.anUnnumbered(); r.panelAfter = !!document.querySelector('#anDock [data-anv="unnum"]');
  va.setView('tags'); r.listAfter = !!document.getElementById('tUnnum'); va.setView('diagram'); return r; });
ok('C11 "Só existentes": 2 pontos novos ficam sem número e o aviso aparece no painel e em Listas; após Renumerar o aviso some', C11.none0 === 0 && !C11.panel0 && C11.n === 2 && /2 pontos sem número/.test(C11.panel) && /2 pontos sem número/.test(C11.list) && C11.after === 0 && !C11.panelAfter && !C11.listAfter, C11);

ok('T5-C sem erros de página', errors.length === 0, errors.slice(0, 5));
await browser.close();
const nOk = results.filter(r => r[1]).length;
console.log(`Numeração automática — condutores (T5-C): ${nOk}/${results.length} testes passaram`);
process.exit(nOk === results.length ? 0 : 1);
