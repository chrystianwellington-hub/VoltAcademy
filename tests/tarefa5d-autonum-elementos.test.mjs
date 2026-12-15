// Tarefa 5 · fase T5-D — elementos (TAGs): regra nos novos, aplicar aos selecionados, renumerar com prévia, grupos (bobina+contatos,
// cabo OUT+IN), congeladas, outra regra, CLP nunca renumerado. Projeto sintético criado aqui.
// Uso: node scripts/build-standalone.mjs && node tests/tarefa5d-autonum-elementos.test.mjs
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
await p.waitForFunction(() => window.__va && window.__va.anTagPlan);
const results = [];
const ok = (name, pass, obs) => { results.push([name, !!pass]); console.log(`${pass ? 'OK   ' : 'FALHA'} ${name}${pass || obs === undefined ? '' : '  · ' + JSON.stringify(obs).slice(0, 900)}`); };

// folha 1: S2 (col. 2), K7 bobina (col. 4), S9 (col. 6), H1 (col. 8), W1 OUT (col. 10) · folha 2: contato K7 (col. 2), W1 IN (col. 3), K3 bobina (col. 5) + contato K3 (col. 5)
const synth = () => p.evaluate(() => { const va = window.__va;
  const C = (id, type, sheet, x, y, tag) => ({ id, type, sheet, x, y, rot: 0, tag });
  va.load({ kind: 'comandos-eletricos', version: 6, project: 'Teste T5-D', sheets: [{ id: 's1', name: 'Comando' }, { id: 's2', name: 'Sinalização' }],
    comps: [C('a1', 'botao_na', 's1', 160, 200, 'S2'), C('a2', 'bobina', 's1', 460, 200, 'K7'), C('a3', 'botao_na', 's1', 760, 200, 'S9'), C('a4', 'sinaleiro', 's1', 1060, 200, 'H1'), C('a5', 'cabo_out', 's1', 1360, 200, 'W1'),
      C('b1', 'contato_na', 's2', 160, 200, 'K7'), C('b2', 'cabo_in', 's2', 330, 200, 'W1'), C('b3', 'bobina', 's2', 620, 200, 'K3'), C('b4', 'contato_nf', 's2', 620, 500, 'K3')], wires: [] });
  va.setView('diagram'); va.ui.sheet = 's1'; va.ui.sel = null; va.ui.multi.clear(); va.render(); });
const tags = () => p.evaluate(() => window.__va.doc().comps.map(c => c.id + '=' + c.tag).join(','));

// D1 — sem regra: o plano Padrão no projeto inteiro = "Renumerar TAGs" anterior (V9.4); grupos juntos
await synth();
const D1 = await p.evaluate(() => { const va = window.__va, d = va.doc(), s0 = va.serialize(); va.renumberTags(); const leg = d.comps.map(c => c.id + '=' + c.tag).join(','); va.undo();
  const P = va.anTagPlan({ scope: 'project' }); va.anTagApply(P); const now = d.comps.map(c => c.id + '=' + c.tag).join(','); va.undo(); return { leg, now, back: va.serialize() === s0, auton: /"an":|"nf"/.test(va.serialize()) }; });
ok('D1 sem regra: Numerar (projeto) = Renumerar TAGs anterior; bobina e contato em outra folha mudam juntos; cabo OUT/IN juntos; desfazer volta', D1.now === D1.leg && /a2=K1.*b1=K1/.test(D1.now) && /a5=W1.*b2=W1/.test(D1.now) && /a1=S1,.*a3=S2/.test(D1.now) && /b3=K2,b4=K2/.test(D1.now) && D1.back && !D1.auton, D1);

// D2 — regra com prefixo, coluna e contador de 2 dígitos; diálogo: prévia, Cancelar, Aplicar = 1 passo
await synth();
await p.evaluate(() => { const va = window.__va, d = va.doc(); d.autonum = { elem: { cur: 'e', schemes: { e: { title: 'Prefixo-NN', parts: [{ t: 'elementprefix' }, { t: 'string', v: '-' }, { t: 'ten', v: 1, inc: 1 }], perPrefix: true } } } }; va.load(JSON.parse(va.serialize())); va.commitNow(); });
const s2 = await p.evaluate(() => [window.__va.serialize(), window.__va.histIdx()]);
await p.evaluate(() => window.__va.anRenumberTags());
const v2 = await p.evaluate(() => ({ sc: document.querySelector('[name="tgScope"]:checked').value, rule: document.getElementById('tgRule').value, sum: document.getElementById('tgSum').textContent, rows: [...document.querySelectorAll('#tgTab tbody tr')].map(r => [...r.cells].map(c => c.textContent.trim()).join(' ')) }));
await p.click('#tgCancel'); const c2 = await p.evaluate(() => [window.__va.serialize(), window.__va.histIdx()]);
await p.evaluate(() => window.__va.anRenumberTags()); await p.click('#tgGo');
const a2 = await p.evaluate(() => { const va = window.__va, d = va.doc(); return { t: d.comps.map(c => c.id + '=' + c.tag).join(','), an: d.comps.every(c => c.an === 'e'), h: va.histIdx() }; });
await p.evaluate(() => window.__va.undo()); const u2 = await p.evaluate(() => window.__va.serialize());
ok('D2 regra "%prefix-%seqt_1" por prefixo: prévia antes→depois por grupo; Cancelar não muda nada; Aplicar = 1 passo (S-01,K-01,S-02,H-01,W-01; contato segue K-01); itens marcados com a regra; desfazer',
  v2.sc === 'project' && v2.rule === 'e' && v2.rows.length === 6 && v2.rows.some(r => /K7 → K-01 2$/.test(r)) && c2[0] === s2[0] && c2[1] === s2[1] && a2.t === 'a1=S-01,a2=K-01,a3=S-02,a4=H-01,a5=W-01,b1=K-01,b2=W-01,b3=K-02,b4=K-02' && a2.an && a2.h === s2[1] + 1 && u2 === s2[0], { v2, a2 });

// D3 — elementos novos pela regra (contato continua seguindo a bobina); políticas e congelar novos
const D3 = await p.evaluate(() => { const va = window.__va, d = va.doc(), r = {};
  const k = va.addComp('bobina', 900, 600); r.coil = [k.tag, k.an]; const ct = va.addComp('contato_na', 900, 800); r.contact = ct.tag; const s = va.addComp('botao_na', 300, 900); r.btn = s.tag;
  d.autonum.elem.policy = 'existing'; const z = va.addComp('botao_na', 200, 900); r.exist = z.tag;
  d.autonum.elem.policy = 'both'; d.autonum.elem.freezeNew = true; const f = va.addComp('sinaleiro', 200, 1000); r.frz = [f.tag, f.nf]; va.commitNow(); return r; });
ok('D3 bobina nova = K-01 com a regra (após desfazer, K-01 está livre); contato novo herda a TAG da bobina como antes; "Só existentes" usa a TAG padrão; "Congelar novos" congela', D3.coil[0] === 'K-01' && D3.coil[1] === 'e' && D3.contact === 'K-01' && D3.btn === 'S-01' && /^S\d+$/.test(D3.exist) && D3.frz[0] === 'H-01' && D3.frz[1] === true, D3);

// D4 — TAG digitada no inspetor fica congelada; Numerar mantém; caixa "TAG congelada" desfaz o congelamento do grupo
await synth();
await p.evaluate(() => { const va = window.__va; va.ui.sel = { kind: 'comp', id: 'a3' }; va.ui.inspOpen = true; va.render(); });
await p.fill('#fTag', 'S50'); await p.dispatchEvent('#fTag', 'change');
const D4 = await p.evaluate(() => { const va = window.__va, d = va.doc(), r = { nf: d.comps.find(c => c.id === 'a3').nf };
  const P = va.anTagPlan({ scope: 'project' }); r.kept = P.kept.map(k => k.tag + ':' + k.why).join(','); va.anTagApply(P); r.t = d.comps.map(c => c.id + '=' + c.tag).join(','); return r; });
await p.evaluate(() => { const va = window.__va; va.ui.sel = { kind: 'comp', id: 'a2' }; va.render(); });
await p.check('#fTagNf'); const g4 = await p.evaluate(() => window.__va.doc().comps.filter(c => c.tag === window.__va.doc().comps.find(x => x.id === 'a2').tag).map(c => !!c.nf).join(','));
await p.uncheck('#fTagNf'); const g4b = await p.evaluate(() => window.__va.doc().comps.some(c => c.nf && c.id !== 'a3'));
ok('D4 TAG digitada (S50) fica congelada e é mantida (motivo: congelada) sem repetir; "TAG congelada" marca/desmarca o grupo inteiro (bobina + contato)', D4.nf === true && D4.kept === 'S50:congelada' && /a3=S50/.test(D4.t) && /a1=S1,/.test(D4.t) && g4 === 'true,true' && !g4b, { D4, g4, g4b });

// D5 — outra regra / fora do padrão ficam de fora; incluir exige confirmação
await synth();
await p.evaluate(() => { const va = window.__va, d = va.doc(); d.autonum = { elem: { schemes: { o: { title: 'Outra', parts: [{ t: 'string', v: 'Q' }, { t: 'unit', v: 1, inc: 1 }] } } } }; d.comps.find(c => c.id === 'a4').an = 'o'; d.comps.find(c => c.id === 'a1').tag = 'BOT-A'; va.commitNow(); va.anRenumberTags({ scope: 'project' }); });
const k5 = await p.evaluate(() => document.getElementById('tgKept').textContent);
await p.check('#tgOth'); const b5 = await p.evaluate(() => [document.getElementById('tgGo').disabled, document.getElementById('tgBlock').textContent]);
await p.check('#tgConf'); await p.click('#tgGo'); const t5 = await tags();
ok('D5 TAG de outra regra (H1) e fora do padrão (BOT-A) mantidas com motivo; incluí-las pede confirmação; confirmado, entram na numeração', /H1 · folha Comando · segue outra regra/.test(k5) && /BOT-A · folha Comando · TAG fora do padrão/.test(k5) && b5[0] && /confirmação/.test(b5[1]) && /a1=S1,/.test(t5) && /a4=H1/.test(t5), { k5, b5, t5 });

// D6 — selecionados: o grupo inteiro muda (contato em outra folha avisado); folhas De/Até
await synth();
await p.evaluate(() => { const va = window.__va; va.ui.multi = new Set(['a2']); va.anRenumberTags(); });
const v6 = await p.evaluate(() => ({ sc: document.querySelector('[name="tgScope"]:checked').value, rows: [...document.querySelectorAll('#tgTab tbody tr')].map(r => [...r.cells].map(c => c.textContent.trim()).join(' ')) }));
await p.click('#tgGo'); const t6 = await tags();
await p.evaluate(() => { const va = window.__va; va.ui.multi.clear(); va.anRenumberTags({ scope: 'range' }); }); await p.selectOption('#tgFrom', '2');
const v6b = await p.evaluate(() => [...document.querySelectorAll('#tgTab tbody tr')].map(r => [...r.cells].map(c => c.textContent.trim()).join(' ')));
await p.click('#tgCancel');
ok('D6 só a bobina selecionada: grupo K7 inteiro vira K1 (contato da folha 2 avisado "+1 fora do escopo, mudam junto"); folhas 2–2: K1 (contato na folha 2) já está certo e K3 vira K2',
  v6.sc === 'sel' && v6.rows.length === 1 && /K7 → K1 \(\+1 fora do escopo, mudam junto\)/.test(v6.rows[0]) && /a2=K1,.*b1=K1/.test(t6) && /a1=S2/.test(t6) && v6b.length === 1 && /K3 → K2/.test(v6b[0]), { v6, t6, v6b });

// D7 — CLP, E/S, programa e IHM intocados (exemplo com CLP, sem bloqueio de exemplo)
const D7 = await p.evaluate(() => { const va = window.__va, E = va.EXAMPLES.find(e => e.build().comps.some(c => va.TYPES[c.type] && va.TYPES[c.type].plc)), d0 = E.build(); delete d0.app; va.load(d0); const d = va.doc();
  const plcJ = () => JSON.stringify(d.comps.filter(c => va.TYPES[c.type].plc)), hmi = JSON.stringify(d.hmi), p0 = plcJ();
  d.autonum = { elem: { cur: 'z', schemes: { z: { title: 'Z', parts: [{ t: 'string', v: 'Z' }, { t: 'unit', v: 1, inc: 1 }] } } } }; va.commitNow();
  const P = va.anTagPlan({ scope: 'project', other: true }); va.anTagApply(P);
  return { same: plcJ() === p0, hmi: JSON.stringify(d.hmi) === hmi, plc: P.plc, changed: P.changed, plcTag: d.comps.filter(c => va.TYPES[c.type].plc).map(c => c.tag).join(',') }; });
ok('D7 com CLP: CLP/módulos (TAG, configuração, programa, E/S) e IHM idênticos após numerar o projeto inteiro; resumo informa os CLP', D7.same && D7.hmi && D7.plc >= 1 && D7.changed > 0, D7);

// D8 — políticas "Só novos"/"Desabilitado" desligam; exemplo/exercício bloqueado; salvar/abrir preserva an/nf
await synth();
const D8 = await p.evaluate(() => { const va = window.__va, d = va.doc(), r = {};
  d.autonum = { elem: { policy: 'new', schemes: {} } }; va.commitNow(); va.anRenumberTags(); r.newB = document.getElementById('tgGo').disabled && /desligada/.test(document.getElementById('tgBlock').textContent); document.getElementById('tgCancel').click();
  d.autonum.elem.policy = 'both'; d.comps[0].nf = true; d.comps[1].an = 'x1'; d.autonum.elem.schemes = { x1: { title: 'X', parts: [{ t: 'unit' }] } }; va.commitNow();
  va.load(JSON.parse(va.serialize())); r.keep = [va.doc().comps[0].nf, va.doc().comps[1].an];
  va.doc().app = { id: 'exemplo', mode: 'example' }; va.anRenumberTags(); r.lock = document.getElementById('tgGo').disabled; document.getElementById('tgCancel').click(); r.apply = va.anTagApply(va.anTagPlan({ scope: 'project' })); va.doc().app = null; return r; });
ok('D8 "Só novos" desliga a numeração; congelada e regra do item sobrevivem a salvar/abrir; exemplo/exercício bloqueado', D8.newB && D8.keep[0] === true && D8.keep[1] === 'x1' && D8.lock && D8.apply === false, D8);

// D9 — menu antigo "Renumerar TAGs", menu Projeto e painel abrem a prévia; celular; rótulos
await synth(); await p.evaluate(() => window.__va.anTogglePanel(true));
await p.click('#anDock [data-anrenum="elem"]'); const m1 = await p.isVisible('#tgDlg'); await p.click('#tgCancel');
await p.click('#bMenu'); await p.click('[data-gm="anrent"]'); const m2 = await p.isVisible('#tgDlg'); await p.click('#tgCancel');
await p.evaluate(() => window.__va.runAction ? null : null);
const lbl = await p.evaluate(() => { window.__va.anRenumberTags(); return [...document.querySelectorAll('#tgDlg select, #tgDlg input')].filter(e => !(e.id && document.querySelector(`label[for="${e.id}"]`)) && !e.closest('label') && !e.getAttribute('aria-label')).map(e => e.id); });
await p.screenshot({ path: join(here, '../docs/evidencias/tarefa5d-elementos/t5d-numerar.png') }).catch(() => {});
await p.setViewportSize({ width: 390, height: 844 });
const M = await p.evaluate(() => { const sh = document.getElementById('sheet').getBoundingClientRect(), out = [...document.querySelectorAll('#tgDlg *')].filter(e => !e.closest('.rntab') && e.getClientRects().length && e.getBoundingClientRect().right > sh.right + 1).map(e => e.id || e.tagName).slice(0, 5); return { sw: document.documentElement.scrollWidth, w: innerWidth, out }; });
await p.click('#tgCancel'); await p.setViewportSize({ width: 1440, height: 900 });
ok('D9 painel ("Numerar…") e Projeto → Numerar elementos abrem a prévia; todos os campos com rótulo; celular sem rolagem horizontal', m1 && m2 && !lbl.length && M.sw <= M.w && !M.out.length, { m1, m2, lbl, M });

ok('T5-D sem erros de página', errors.length === 0, errors.slice(0, 5));
await browser.close();
const nOk = results.filter(r => r[1]).length;
console.log(`Numeração automática — elementos (T5-D): ${nOk}/${results.length} testes passaram`);
process.exit(nOk === results.length ? 0 : 1);
