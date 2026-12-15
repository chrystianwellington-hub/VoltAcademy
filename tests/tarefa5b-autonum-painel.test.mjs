// Tarefa 5 · fase T5-B — painel "Numeração" (encaixável, lembrado) e gerenciador de regras (criar, editar, duplicar, renomear,
// excluir, editor de partes com prévia, política, status). Nada é renumerado nesta fase.
// Uso: node scripts/build-standalone.mjs && node tests/tarefa5b-autonum-painel.test.mjs
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const URL = pathToFileURL(join(here, '../dist/VoltAcademy-Comandos-Eletricos.html')).href;
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
const errors = [];
p.on('pageerror', e => errors.push(e.message));
await p.goto(URL);
await p.waitForFunction(() => window.__va && window.__va.anManager);
const results = [];
const ok = (name, pass, obs) => { results.push([name, !!pass]); console.log(`${pass ? 'OK   ' : 'FALHA'} ${name}${pass || obs === undefined ? '' : '  · ' + JSON.stringify(obs).slice(0, 900)}`); };
const loadEx = (keepApp = false) => p.evaluate(k => { const va = window.__va, E = va.EXAMPLES.find(e => e.build().comps.length >= 8), d = E.build(); if (!k) delete d.app; va.load(d); va.setView('diagram'); va.render(); }, keepApp);
const snap = () => p.evaluate(() => { const d = window.__va.doc(); return { tags: d.comps.map(c => c.id + '=' + c.tag).join(','), wires: d.wires.map(w => w.id + '=' + w.no).join(','), folio: d.sheets.map(s => window.__va.__folio ? '' : s.folio || '').join(',') }; });
await p.evaluate(() => { try { localStorage.removeItem('va.an.panel'); } catch (e) {} });
await loadEx();
const before = await snap();

// B1 — menu Exibir abre/fecha o painel; preferência lembrada após recarregar
await p.click('#bMenu'); const item = await p.$('[data-gm="anpanel"]'); const chk0 = item && await item.getAttribute('aria-checked'); await item.click();
const vis1 = await p.isVisible('#anDock'); const pref1 = await p.evaluate(() => JSON.parse(localStorage.getItem('va.an.panel') || '{}'));
await p.click('#bMenu'); const chk1 = await p.getAttribute('[data-gm="anpanel"]', 'aria-checked'); await p.keyboard.press('Escape'); await p.evaluate(() => { const m = document.getElementById('gMenu'); if (m) m.hidden = true; });
await p.reload(); await p.waitForFunction(() => window.__va && window.__va.anManager); await loadEx();
const vis2 = await p.isVisible('#anDock');
await p.click('#anDock [data-anclose]'); const vis3 = await p.isVisible('#anDock'); const pref3 = await p.evaluate(() => JSON.parse(localStorage.getItem('va.an.panel')).open);
await p.evaluate(() => window.__va.anTogglePanel(true));
ok('B1 Exibir → Painel de numeração abre e fecha; marcado no menu; continua aberto após recarregar; botão × fecha', chk0 === 'false' && vis1 && pref1.open === true && chk1 === 'true' && vis2 && !vis3 && pref3 === false && await p.isVisible('#anDock'), { chk0, vis1, pref1, chk1, vis2, vis3, pref3 });

// B2 — encaixe à esquerda/direita, flutuante arrastável, posição lembrada
await p.click('#anDock [data-andock="left"]'); const L = await p.evaluate(() => { const r = document.getElementById('anDock').getBoundingClientRect(); return { d: document.getElementById('anDock').dataset.dock, x: r.left }; });
await p.click('#anDock [data-andock="float"]'); const h = await p.$('#anDock .anhead'), hb = await h.boundingBox();
await p.mouse.move(hb.x + 40, hb.y + 10); await p.mouse.down(); await p.mouse.move(hb.x + 380, hb.y + 210, { steps: 6 }); await p.mouse.up();
const Fl = await p.evaluate(() => { const r = document.getElementById('anDock').getBoundingClientRect(); return { d: document.getElementById('anDock').dataset.dock, x: Math.round(r.left), y: Math.round(r.top), pref: JSON.parse(localStorage.getItem('va.an.panel')) }; });
await p.evaluate(() => window.__va.render()); const Fl2 = await p.evaluate(() => { const r = document.getElementById('anDock').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)]; });
await p.click('#anDock [data-andock="right"]'); const R = await p.evaluate(() => { const r = document.getElementById('anDock').getBoundingClientRect(), rail = [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().left > innerWidth - 60 && b.offsetParent).map(b => b.getBoundingClientRect().left); return { d: document.getElementById('anDock').dataset.dock, right: r.right, rail: Math.min(...rail, innerWidth) }; });
ok('B2 encaixe esquerda/direita e flutuante arrastável; posição lembrada e mantida ao redesenhar; à direita não cobre a barra de ferramentas', L.d === 'left' && L.x < 200 && Fl.d === 'float' && Fl.pref.dock === 'float' && Math.abs(Fl.pref.x - Fl.x) <= 1 && Fl.x > hb.x + 300 && Fl.y > hb.y + 150 && Fl2[0] === Fl.x && Fl2[1] === Fl.y && R.d === 'right' && R.right <= R.rail, { L, Fl, Fl2, R, hb });

// B3 — linhas do painel: regra, atual, incremento, próximo (pula números/TAGs ocupados)
const B3 = await p.evaluate(() => { const va = window.__va, d = va.doc(), rows = [...document.querySelectorAll('#anDock .anrow')].map(r => ({ k: r.dataset.ankind, sel: r.querySelector('select').value, cur: r.querySelector('[data-anv="cur"]').textContent, inc: r.querySelector('[data-anv="inc"]').textContent, next: r.querySelector('[data-anv="next"]').textContent, cfg: !!r.querySelector('[data-ancfg]') }));
  const maxW = Math.max(0, ...d.wires.map(w => +w.no || 0)), tags = new Set(d.comps.map(c => c.tag)); let k = 1; while (tags.has('K' + k)) k++;
  return { rows, wantW: String(maxW + 1), wantK: 'K' + k, nS: String(d.sheets.length + 1) }; });
ok('B3 painel: Condutor/Elemento/Folha com regra, atual, incremento, próximo (fio = maior+1, TAG = primeira livre, folha = próxima) e Configurar', B3.rows.length === 3 && B3.rows.map(r => r.k).join() === 'cond,elem,folio' && B3.rows.every(r => r.sel === '' && r.cfg && r.cur === 'auto') && B3.rows[0].next === B3.wantW && B3.rows[1].next === B3.wantK && B3.rows[2].next === B3.nS, B3);

// B4 — gerenciador: Cancelar não muda nada
const h0 = await p.evaluate(() => [window.__va.histIdx(), JSON.stringify(window.__va.doc().autonum || null)]);
await p.click('#anDock [data-ancfg="cond"]'); await p.click('#anNew'); await p.fill('#anTitle', 'Lixo'); await p.dispatchEvent('#anTitle', 'change'); await p.click('#anAdd'); await p.click('#anCancel');
const h1 = await p.evaluate(() => [window.__va.histIdx(), JSON.stringify(window.__va.doc().autonum || null), document.getElementById('modal').hidden]);
ok('B4 Cancelar no gerenciador não altera o projeto nem cria passo de desfazer', h1[0] === h0[0] && h1[1] === h0[1] && h1[2], { h0, h1 });

// B5 — criar, editar partes, prévia, fórmula, salvar = um passo de desfazer
await p.click('#anDock [data-ancfg="cond"]');
await p.click('#anNew'); await p.fill('#anTitle', 'Fio W'); await p.dispatchEvent('#anTitle', 'change');
await p.click('#anAdd'); await p.selectOption('[data-anp="1|t"]', 'string'); await p.fill('[data-anp="1|v"]', 'W'); await p.dispatchEvent('[data-anp="1|v"]', 'change');
await p.click('[data-anmv="1|-1"]');   // texto antes do número
await p.selectOption('[data-anp="1|t"]', 'ten'); await p.fill('[data-anp="1|v"]', '7'); await p.dispatchEvent('[data-anp="1|v"]', 'change'); await p.fill('[data-anp="1|inc"]', '2'); await p.dispatchEvent('[data-anp="1|inc"]', 'change');
const prevA = await p.textContent('#anPrev'), fxA = await p.inputValue('#anFx');
await p.fill('[data-anp="1|fmt"]', '000'); await p.dispatchEvent('[data-anp="1|fmt"]', 'change'); const prevB = await p.textContent('#anPrev');
await p.click('#anUse'); const hs = await p.evaluate(() => window.__va.histIdx()); await p.click('#anSave');
const B5 = await p.evaluate(() => ({ h: window.__va.histIdx(), an: window.__va.doc().autonum, sel: document.getElementById('anPick_cond').value, next: document.querySelector('#anDock [data-ankind="cond"] [data-anv="next"]').textContent }));
await p.evaluate(() => window.__va.undo()); const und = await p.evaluate(() => [JSON.stringify(window.__va.doc().autonum || null), document.getElementById('anPick_cond').value]);
await p.evaluate(() => window.__va.redo()); const red = await p.evaluate(() => window.__va.doc().autonum && window.__va.doc().autonum.cond.cur);
const sc = B5.an && B5.an.cond && B5.an.cond.schemes[B5.an.cond.cur];
ok('B5 nova regra: texto + número, mover parte, incremento, máscara; prévia e fórmula ao vivo; Salvar = um passo de desfazer; desfazer/refazer',
  prevA === 'W07 · W09 · W11 · W13 · W15' && fxA === 'W%seqt_1' && prevB === 'W007 · W009 · W011 · W013 · W015' && B5.h === hs + 1 && sc && sc.title === 'Fio W' && B5.sel === B5.an.cond.cur && B5.next === 'W007' && und[0] === h0[1] && und[1] === '' && red === B5.an.cond.cur, { prevA, fxA, prevB, B5, und, red });

// B6 — duplicar, renomear (validação de nome vazio e repetido), montar pela fórmula, excluir com confirmação
await p.click('#anDock [data-ancfg="elem"]');
const tabs = await p.$$eval('.antabs [role="tab"]', bs => bs.map(b => b.getAttribute('aria-selected')));
await p.click('[data-ansel=""]'); await p.click('#anDup'); const dupTitle = await p.inputValue('#anTitle');
await p.fill('#anFx', '%prefix-%sequf_1.%seqa_1'); await p.click('#anFxGo');
const parts = await p.$$eval('[data-anp$="|t"]', ss => ss.map(s => s.value)); const prevE = await p.textContent('#anPrev');
await p.click('#anDup'); await p.fill('#anTitle', ''); await p.dispatchEvent('#anTitle', 'change'); await p.click('#anSave'); const e1 = await p.textContent('#anErr').catch(() => '');
await p.fill('#anTitle', dupTitle); await p.dispatchEvent('#anTitle', 'change'); await p.click('#anSave'); const e2 = await p.textContent('#anErr').catch(() => '');
await p.click('#anDel'); const msg = await p.textContent('#anDelMsg').catch(() => ''); await p.click('#anDel');
const n = await p.$$eval('#anList [role="option"]', o => o.length);
await p.click('#anSave');
const B6 = await p.evaluate(() => { const e = window.__va.doc().autonum.elem; return { n: Object.keys(e.schemes).length, t: Object.values(e.schemes).map(s => s.title), cur: e.cur }; });
ok('B6 abas; duplicar a padrão; montar pela fórmula; nome vazio e nome repetido recusados; excluir pede confirmação; salvo',
  tabs.join() === 'false,true,false' && dupTitle === 'Padrão (cópia)' && parts.join() === 'elementprefix,string,unitfolio,string,alpha' && /^K-1\.a · K-2\.b · S-1\.a · K-3\.c/.test(prevE) && /nome/.test(e1) && /Já existe/.test(e2) && /Clique de novo/.test(msg) && n === 2 && B6.n === 1 && B6.t[0] === 'Padrão (cópia)' && B6.cur === undefined, { tabs, dupTitle, parts, prevE, e1, e2, msg, n, B6 });

// B7 — política, congelar novos e status do projeto; sobrevivem a salvar/abrir
await p.click('#anDock [data-ancfg="cond"]'); await p.selectOption('#anPol', 'new'); await p.check('#anFrz'); await p.selectOption('#anStat', 'install'); const polTxt = await p.textContent('#anMgr'); await p.click('#anSave');
const B7 = await p.evaluate(() => { const va = window.__va, s = va.serialize(); va.load(JSON.parse(s)); va.setView('diagram'); va.render(); const a = va.doc().autonum; return { pol: a.cond.policy, frz: a.cond.freezeNew, st: a.status, panel: document.querySelector('#anDock [data-ankind="cond"] .anrh span').textContent }; });
ok('B7 política "Só novos", congelar novos e status "Instalando" salvos e reabertos; painel mostra a política', B7.pol === 'new' && B7.frz === true && B7.st === 'install' && B7.panel === 'Só novos' && /Só itens novos/.test(polTxt), B7);

// B8 — escolher regra no painel e restaurar contadores (um passo cada)
const h8 = await p.evaluate(() => window.__va.histIdx());
const cid = await p.evaluate(() => Object.keys(window.__va.doc().autonum.cond.schemes)[0]);
await p.selectOption('#anPick_cond', ''); const a8 = await p.evaluate(() => [window.__va.histIdx(), window.__va.doc().autonum.cond.cur]);
await p.selectOption('#anPick_cond', cid);
await p.evaluate(() => { const va = window.__va, d = va.doc(), s = d.autonum.cond.schemes[d.autonum.cond.cur]; s.parts[1].v = 41; va.commitNow(); va.render(); });
const curA = await p.textContent('#anDock [data-ankind="cond"] [data-anv="cur"]'); await p.click('#anDock [data-anreset="cond"]');
const B8 = await p.evaluate(() => ({ h: window.__va.histIdx(), v: window.__va.doc().autonum.cond.schemes[window.__va.doc().autonum.cond.cur].parts[1].v, cur: document.querySelector('#anDock [data-ankind="cond"] [data-anv="cur"]').textContent, rd: document.querySelector('#anDock [data-anreset="elem"]').disabled }));
ok('B8 trocar a regra no painel (um passo) e Restaurar volta o contador ao valor inicial; Restaurar desativado na regra padrão', a8[0] === h8 + 1 && a8[1] === undefined && curA === '041' && B8.v === 1 && B8.cur === '001' && B8.h === h8 + 4 && B8.rd, { h8, a8, curA, B8 });

// B9 — excluir regra usada por uma folha: referência removida ao salvar; desfazer devolve
const B9 = await p.evaluate(() => { const va = window.__va, d = va.doc(); d.autonum.folio = { cur: 'f1', schemes: { f1: { title: 'Folha E', parts: [{ t: 'string', v: 'E-' }, { t: 'ten', v: 1, inc: 1 }] } } }; d.sheets[0].an = 'f1'; va.commitNow(); va.render(); return va.histIdx(); });
await p.click('#anDock [data-ancfg="folio"]'); const fopts = await p.$$eval('[data-anp="0|t"] option', o => o.map(x => x.value)); await p.click('[data-ansel="f1"]'); await p.click('#anDel'); const fmsg = await p.textContent('#anDelMsg'); await p.click('#anDel'); await p.click('#anSave');
const B9b = await p.evaluate(() => { const va = window.__va, d = va.doc(), r = [d.sheets[0].an, d.autonum.folio]; va.undo(); return [...r, va.doc().sheets[0].an, va.histIdx()]; });
ok('B9 excluir regra de folha em uso avisa "1 folha(s)…", remove a referência ao salvar e desfazer devolve; folha não oferece partes de elemento', /1 folha\(s\)/.test(fmsg) && B9b[0] === undefined && B9b[1] === undefined && B9b[2] === 'f1' && B9b[3] === B9 && !fopts.includes('elementprefix') && !fopts.includes('unitfolio'), { fmsg, B9b, fopts });

// B10 — exemplo/exercício: só consulta
await loadEx(); await p.evaluate(() => { const va = window.__va, A = va.ApplicationRegistry, id = null; va.doc().app = { id: id || 'exemplo', mode: 'example' }; va.render(); va.anManager('elem'); });
const B10 = await p.evaluate(() => ({ app: !!window.__va.doc().app, pick: document.getElementById('anPick_cond').disabled, lock: !!document.getElementById('anLock'), save: document.getElementById('anSave').disabled, nw: document.getElementById('anNew').disabled, set: window.__va.anSetCur('cond', '') }));
await p.click('#anCancel');
ok('B10 exemplo/exercício: painel e gerenciador ficam só para consulta (seleção, Nova e Salvar desativados)', B10.app && B10.pick && B10.lock && B10.save && B10.nw && B10.set === false, B10);

// B11 — nenhuma TAG, número de fio ou folha mudou em todo o percurso
await loadEx(); const after = await snap();
const B11 = await p.evaluate(() => { const va = window.__va, d = va.doc(); d.autonum = { cond: { cur: 'x', schemes: { x: { title: 'X', parts: [{ t: 'string', v: 'Z' }, { t: 'unit', v: 90, inc: 1 }] } } } }; va.commitNow(); va.render(); return d.wires.map(w => w.id + '=' + w.no).join(','); });
ok('B11 nesta fase nada é renumerado: TAGs, números de fio e folhas iguais mesmo com regra escolhida', after.tags === before.tags && after.wires === before.wires && B11 === before.wires, { before, after });

// B12 — celular (390 px): painel embaixo, sem rolagem horizontal; gerenciador em uma coluna
await p.setViewportSize({ width: 390, height: 844 }); await p.evaluate(() => { window.__va.anPanelPrefs({ dock: 'float', x: 900, y: 50 }); window.__va.render(); });
const M1 = await p.evaluate(() => { const r = document.getElementById('anDock').getBoundingClientRect(); return { l: r.left, r: r.right, b: r.bottom, w: innerWidth, h: innerHeight, sw: document.documentElement.scrollWidth }; });
await p.evaluate(() => window.__va.anManager('cond'));
const M2 = await p.evaluate(() => { const g = document.querySelector('.anmgr'), cols = getComputedStyle(g).gridTemplateColumns.split(' ').length, sh = document.getElementById('sheet').getBoundingClientRect(); const out = [...document.querySelectorAll('#anMgr *')].filter(e => !e.closest('.antbl') && e.getClientRects().length && e.getBoundingClientRect().right > sh.right + 1).map(e => e.id || e.className || e.tagName).slice(0, 5); return { cols, sw: document.documentElement.scrollWidth, sheetR: sh.right, w: innerWidth, out }; });
await p.screenshot({ path: join(here, '../docs/evidencias/tarefa5b-numeracao/t5b-celular.png') }).catch(() => {});
await p.click('#anCancel');
ok('B12 celular 390 px: painel ocupa a largura embaixo (mesmo se estava flutuante), sem rolagem horizontal; gerenciador em uma coluna', M1.l >= 0 && M1.r <= M1.w && M1.b <= M1.h && M1.sw <= M1.w && M2.cols === 1 && M2.sw <= M2.w && M2.sheetR <= M2.w + 1 && !M2.out.length, { M1, M2 });

// B13 — acessibilidade básica: rótulos, papéis e teclado
await p.setViewportSize({ width: 1440, height: 900 }); await p.evaluate(() => { window.__va.anPanelPrefs({ dock: 'right' }); window.__va.render(); window.__va.anManager('cond'); });
const B13 = await p.evaluate(() => { const unl = [...document.querySelectorAll('#anDock select, #anMgr select, #anMgr input')].filter(e => !e.getAttribute('aria-label') && !(e.id && document.querySelector(`label[for="${e.id}"]`)) && !e.closest('label')).map(e => e.id || e.dataset.anp);
  return { unl, role: document.getElementById('anDock').getAttribute('role'), tabs: document.querySelectorAll('.antabs [role="tab"]').length, lb: !!document.querySelector('[role="listbox"] [role="option"][aria-selected="true"]'), icons: [...document.querySelectorAll('#anDock .anhead button')].every(b => b.getAttribute('aria-label')) }; });
await p.focus('#anNew'); await p.keyboard.press('Enter'); const kb = await p.evaluate(() => [document.activeElement && document.activeElement.id, document.querySelectorAll('#anList [role="option"]').length]);
await p.click('#anCancel');
ok('B13 todos os campos com rótulo; painel com papel e botões nomeados; abas e lista com papéis; Enter em "Nova" cria e mantém o foco', !B13.unl.length && B13.role === 'complementary' && B13.tabs === 3 && B13.lb && B13.icons && kb[0] === 'anNew' && kb[1] === 3, { B13, kb });

ok('T5-B sem erros de página', errors.length === 0, errors.slice(0, 5));
await browser.close();
const nOk = results.filter(r => r[1]).length;
console.log(`Numeração automática — painel e gerenciador (T5-B): ${nOk}/${results.length} testes passaram`);
process.exit(nOk === results.length ? 0 : 1);
