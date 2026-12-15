// Tarefa 5 · fase T5-E — folhas: %autonum pela regra, folhas novas, Numerar folhas com prévia, números digitados mantidos,
// recálculo ao adicionar/remover/reordenar (cartucho, índice do PDF, referências cruzadas), opção de referência pelo rótulo.
// Projeto sintético criado aqui. Uso: node scripts/build-standalone.mjs && node tests/tarefa5e-autonum-folhas.test.mjs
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
await p.waitForFunction(() => window.__va && window.__va.anFolioPlan);
const results = [];
const ok = (name, pass, obs) => { results.push([name, !!pass]); console.log(`${pass ? 'OK   ' : 'FALHA'} ${name}${pass || obs === undefined ? '' : '  · ' + JSON.stringify(obs).slice(0, 900)}`); };

// 3 folhas: bobina K1 na folha 1 (col. 2), contato K1 na folha 3 (col. 4); regra de folha "E-" + 2 dígitos
const synth = (rules = true) => p.evaluate(rules => { const va = window.__va;
  const C = (id, type, sheet, x, tag) => ({ id, type, sheet, x, y: 200, rot: 0, tag });
  va.load({ kind: 'comandos-eletricos', version: 6, project: 'Teste T5-E', sheets: [{ id: 's1', name: 'Força' }, { id: 's2', name: 'Comando' }, { id: 's3', name: 'Sinalização' }],
    comps: [C('a1', 'bobina', 's1', 460, 'K1'), C('a2', 'contato_na', 's3', 760, 'K1')], wires: [],
    ...(rules ? { autonum: { folio: { schemes: { e: { title: 'E-NN', parts: [{ t: 'string', v: 'E-' }, { t: 'ten', v: 1, inc: 1 }] }, x: { title: 'Pnn', parts: [{ t: 'string', v: 'P' }, { t: 'idfolio' }] } } } } } : {}) });
  va.setView('diagram'); va.ui.sheet = 's1'; va.render(); }, rules);
const labels = () => p.evaluate(() => { const va = window.__va, d = va.doc(); return d.sheets.map(s => va.folioLabel(d, s)).join(','); });

// E1 — sem regra: números iguais a antes (exemplos e projeto sintético); %autonum sem regra = posição
await synth(false);
const E1 = await p.evaluate(() => { const va = window.__va, d = va.doc(), r = { syn: d.sheets.map(s => va.folioLabel(d, s)).join(','), xref: va.refOf(d, d.comps[1]) };
  r.ex = va.EXAMPLES.every(E => { const x = E.build(); x.sheets = x.sheets || [{ id: 's1', name: 'F' }]; return x.sheets.every((s, i) => va.folioLabel(x, s) === (s.folio || (x.meta || {}).folio || '%id/%total').replace(/%id/g, i + 1).replace(/%total/g, x.sheets.length) || !!(s.folio || (x.meta || {}).folio)); });
  d.sheets[1].folio = '%autonum'; r.auto = va.folioLabel(d, d.sheets[1]); delete d.sheets[1].folio; return r; });
ok('E1 sem regra: folhas 1/3, 2/3, 3/3 como antes; referência cruzada "3.4" (posição); %autonum sem regra = posição da folha', E1.syn === '1/3,2/3,3/3' && /^3\.\d+$/.test(E1.xref) && E1.ex && E1.auto === '2', E1);

// E2 — Numerar folhas (projeto) com a regra E-NN: prévia, Cancelar, Aplicar = 1 passo, cartucho e índice do PDF
await synth();
const s2 = await p.evaluate(() => { const va = window.__va; va.load(JSON.parse(va.serialize())); va.commitNow(); return [va.serialize(), va.histIdx()]; });
await p.evaluate(() => window.__va.anRenumberFolios());
await p.selectOption('#fnRule', 'e');
const v2 = await p.evaluate(() => ({ sum: document.getElementById('fnSum').textContent, rows: [...document.querySelectorAll('#fnTab tbody tr')].map(r => [...r.cells].map(c => c.textContent.trim()).join(' ')) }));
await p.click('#fnCancel'); const c2 = await p.evaluate(() => [window.__va.serialize(), window.__va.histIdx()]);
await p.evaluate(() => window.__va.anRenumberFolios()); await p.selectOption('#fnRule', 'e'); await p.click('#fnGo');
const a2 = await p.evaluate(() => { const va = window.__va, d = va.doc(); va.render();
  return { l: d.sheets.map(s => va.folioLabel(d, s)).join(','), f: d.sheets.map(s => s.folio + ':' + s.an).join(','), h: va.histIdx(), stamp: [...document.querySelectorAll('svg text')].some(t => t.textContent.trim() === 'E-01'),
    idx: va.planDocument().entries.filter(e => e.k === 'sheet').map(e => e.title).join(' | ') }; });
await p.evaluate(() => window.__va.undo()); const u2 = await p.evaluate(() => window.__va.serialize());
await p.evaluate(() => window.__va.redo()); const r2 = await labels();
ok('E2 Numerar folhas (E-NN): prévia 1/3 → E-01…; Cancelar não muda nada; Aplicar = 1 passo; cartucho mostra E-01; índice do PDF "Folha E-02 · Comando"; desfazer/refazer',
  v2.rows.length === 3 && v2.rows[0] === '1 · Força 1/3 → E-01' && c2[0] === s2[0] && c2[1] === s2[1] && a2.l === 'E-01,E-02,E-03' && a2.f === '%autonum:e,%autonum:e,%autonum:e' && a2.h === s2[1] + 1 && a2.stamp && /Folha E-02 · Comando/.test(a2.idx) && u2 === s2[0] && r2 === 'E-01,E-02,E-03', { v2, a2, r2 });

// E3 — reordenar, remover, adicionar e duplicar recalculam; folha nova recebe a regra escolhida
const E3 = await p.evaluate(() => { const va = window.__va, d = va.doc(), L = () => d.sheets.map(s => s.name + '=' + va.folioLabel(d, s)).join(','), r = {};
  d.autonum.folio.cur = 'e'; va.commitNow();
  r.idx0 = va.planDocument().entries.filter(e => e.k === 'sheet').map(e => e.title).join(' | ');
  d.sheets.splice(0, 0, d.sheets.splice(2, 1)[0]); va.commitNow(); r.move = L(); r.idx = va.planDocument().entries.filter(e => e.k === 'sheet').map(e => e.title).join(' | ');
  d.sheets.splice(1, 1); d.comps = d.comps.filter(c => c.sheet !== 's1'); va.commitNow(); r.del = L(); return r; });
await p.evaluate(() => document.getElementById('sNew').click()); await p.keyboard.press('Escape').catch(() => {});
const E3b = await p.evaluate(() => { const va = window.__va, d = va.doc(), last = d.sheets[d.sheets.length - 1]; return { add: d.sheets.map(s => va.folioLabel(d, s)).join(','), f: last.folio + ':' + last.an }; });
await p.evaluate(() => { window.__va.ui.sheet = window.__va.doc().sheets[0].id; }); await p.evaluate(() => document.getElementById('sDup').click()); await p.keyboard.press('Escape').catch(() => {});
const E3c = await labels();
ok('E3 reordenar (Sinalização vira E-01), remover (sequência fecha), adicionar (+ folha nova = %autonum/E-NN) e duplicar recalculam números e índice do PDF',
  E3.move === 'Sinalização=E-01,Força=E-02,Comando=E-03' && /Folha E-01 · Sinalização/.test(E3.idx) && E3.del === 'Sinalização=E-01,Comando=E-02' && E3b.add === 'E-01,E-02,E-03' && E3b.f === '%autonum:e' && E3c === 'E-01,E-02,E-03,E-04', { E3, E3b, E3c });

// E4 — número digitado é mantido; outra regra é mantida; incluir pede confirmação
await synth();
await p.evaluate(() => { const va = window.__va, d = va.doc(); d.sheets[1].folio = 'ANEXO'; d.sheets[2].folio = '%autonum'; d.sheets[2].an = 'x'; va.commitNow(); va.anRenumberFolios(); });
await p.selectOption('#fnRule', 'e');
const k4 = await p.evaluate(() => [document.getElementById('fnKept').textContent, [...document.querySelectorAll('#fnTab tbody tr')].length]);
await p.check('#fnMan'); await p.check('#fnOth'); const b4 = await p.evaluate(() => [document.getElementById('fnGo').disabled, document.getElementById('fnBlock').textContent]);
await p.check('#fnConf'); await p.click('#fnGo'); const t4 = await labels();
ok('E4 número digitado (ANEXO) e folha de outra regra (P3) mantidos com motivo; incluí-los pede confirmação; confirmado, tudo segue E-NN',
  /ANEXO · número digitado/.test(k4[0]) && /P3 · segue outra regra/.test(k4[0]) && k4[1] === 1 && b4[0] && /confirmação/.test(b4[1]) && t4 === 'E-01,E-02,E-03', { k4, b4, t4 });

// E5 — folhas De/Até; Padrão volta ao automático do projeto
await synth();
await p.evaluate(() => { window.__va.anRenumberFolios({ scope: 'range' }); });
await p.selectOption('#fnRule', 'e'); await p.selectOption('#fnFrom', '2'); await p.click('#fnGo'); const t5 = await labels();
await p.evaluate(() => { window.__va.anRenumberFolios({ scope: 'project' }); }); await p.selectOption('#fnRule', ''); const k5 = await p.evaluate(() => document.getElementById('fnGo').disabled); await p.check('#fnOth'); await p.check('#fnConf'); await p.click('#fnGo');
const t5b = await p.evaluate(() => { const va = window.__va, d = va.doc(); return d.sheets.map(s => va.folioLabel(d, s) + (s.folio || s.an ? '*' : '')).join(','); });
ok('E5 folhas 2–3: 1/3, E-01, E-02 (sequência conta só as folhas da regra); Padrão: folhas da regra E-NN contam como outra regra (bloqueado até incluir/confirmar); depois volta a 1/3, 2/3, 3/3 sem campos extras', t5 === '1/3,E-01,E-02' && k5 && t5b === '1/3,2/3,3/3', { t5, k5, t5b });

// E6 — referências cruzadas: posição (padrão) ou rótulo da folha (opção no gerenciador)
await synth();
await p.evaluate(() => { const va = window.__va; va.anFolioApply(va.anFolioPlan({ scope: 'project', rule: 'e' })); va.anManager('folio'); });
const x6a = await p.evaluate(() => window.__va.refOf(window.__va.doc(), window.__va.doc().comps[1]));
await p.selectOption('#anXref', 'folio'); await p.click('#anSave');
const x6 = await p.evaluate(() => { const va = window.__va, d = va.doc(); va.ui.sheet = 's1'; va.render(); return { ref: va.refOf(d, d.comps[1]), xr: d.autonum.xref, svg: [...document.querySelectorAll('svg text')].some(t => /E-03\.\d/.test(t.textContent)) }; });
await p.evaluate(() => window.__va.undo()); const x6u = await p.evaluate(() => window.__va.refOf(window.__va.doc(), window.__va.doc().comps[1]));
ok('E6 referência cruzada padrão "3.c"; opção "Número da folha" → "E-03.c" na bobina; salvar = 1 passo (desfazer volta)', /^3\.\d+$/.test(x6a) && /^E-03\.\d+$/.test(x6.ref) && x6.xr === 'folio' && x6.svg && x6u === x6a, { x6a, x6, x6u });

// E7 — políticas: Só novos/Desabilitado bloqueiam; Só existentes não numera folhas novas; exemplo bloqueado
await synth();
const E7 = await p.evaluate(() => { const va = window.__va, d = va.doc(), r = {};
  d.autonum.folio.cur = 'e'; d.autonum.folio.policy = 'off'; va.commitNow(); va.anRenumberFolios(); r.off = document.getElementById('fnGo').disabled && /desligada/.test(document.getElementById('fnBlock').textContent); document.getElementById('fnCancel').click();
  d.autonum.folio.policy = 'existing'; va.commitNow(); document.getElementById('sNew').click(); r.exist = d.sheets[d.sheets.length - 1].folio || ''; va.closeModal && va.closeModal();
  d.autonum.folio.policy = 'new'; va.commitNow(); document.getElementById('sNew').click(); const L = d.sheets[d.sheets.length - 1]; r.nw = L.folio + ':' + L.an + ':' + va.folioLabel(d, L);
  d.app = { id: 'exemplo', mode: 'example' }; r.lock = va.anFolioApply(va.anFolioPlan({ scope: 'project', rule: 'e' })) === false; d.app = null; return r; });
ok('E7 "Desabilitado" bloqueia Numerar; "Só existentes" não numera folha nova; "Só novos" numera folha nova (E-01); exemplo/exercício bloqueado', E7.off && E7.exist === '' && E7.nw === '%autonum:e:E-01' && E7.lock, E7);
await p.keyboard.press('Escape').catch(() => {});

// E8 — salvar/abrir e .qet preservam folio/an/xref
await synth();
const E8 = await p.evaluate(() => { const va = window.__va; va.anFolioApply(va.anFolioPlan({ scope: 'project', rule: 'e' })); const d0 = va.doc(); d0.autonum.xref = 'folio'; va.commitNow();
  va.load(JSON.parse(va.serialize())); const d = va.doc(); return { l: d.sheets.map(s => va.folioLabel(d, s)).join(','), xr: d.autonum.xref, an: d.sheets.map(s => s.an).join(',') }; });
ok('E8 salvar e abrir mantêm %autonum, regra de cada folha e opção de referência', E8.l === 'E-01,E-02,E-03' && E8.xr === 'folio' && E8.an === 'e,e,e', E8);

// E9 — painel, menu Projeto, rótulos, celular
await synth(); await p.evaluate(() => { const b = document.querySelector('#modal [data-close]'); if (b) b.click(); window.__va.anTogglePanel(true); });
await p.click('#anDock [data-anrenum="folio"]'); const m1 = await p.isVisible('#fnDlg'); await p.click('#fnCancel');
await p.click('#bMenu'); await p.click('[data-gm="anrenf"]'); const m2 = await p.isVisible('#fnDlg');
await p.selectOption('#fnRule', 'e');
const lbl = await p.evaluate(() => [...document.querySelectorAll('#fnDlg select, #fnDlg input')].filter(e => !(e.id && document.querySelector(`label[for="${e.id}"]`)) && !e.closest('label') && !e.getAttribute('aria-label')).map(e => e.id));
await p.screenshot({ path: join(here, '../docs/evidencias/tarefa5e-folhas/t5e-numerar.png') }).catch(() => {});
await p.setViewportSize({ width: 390, height: 844 });
const M = await p.evaluate(() => { const sh = document.getElementById('sheet').getBoundingClientRect(), out = [...document.querySelectorAll('#fnDlg *')].filter(e => !e.closest('.rntab') && e.getClientRects().length && e.getBoundingClientRect().right > sh.right + 1).map(e => e.id || e.tagName).slice(0, 5); return { sw: document.documentElement.scrollWidth, w: innerWidth, out }; });
await p.click('#fnCancel'); await p.setViewportSize({ width: 1440, height: 900 });
ok('E9 painel ("Numerar…" em Folha) e Projeto → Numerar folhas abrem a prévia; campos com rótulo; celular sem rolagem horizontal', m1 && m2 && !lbl.length && M.sw <= M.w && !M.out.length, { m1, m2, lbl, M });

ok('T5-E sem erros de página', errors.length === 0, errors.slice(0, 5));
await browser.close();
const nOk = results.filter(r => r[1]).length;
console.log(`Numeração automática — folhas (T5-E): ${nOk}/${results.length} testes passaram`);
process.exit(nOk === results.length ? 0 : 1);
