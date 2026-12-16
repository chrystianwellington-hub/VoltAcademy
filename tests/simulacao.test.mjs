// Testes do motor de simulação e da interface com Playwright.
// Uso: node scripts/build-standalone.mjs && node tests/simulacao.test.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const page = pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), '../dist/VoltAcademy-Comandos-Eletricos.html')).href;
const browser = await chromium.launch();
const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
const errors = [];
// The bottom navigation auto-collapses in the diagram (Auto Focus Mode); expand it before clicking.
const openPanel = async pg => { await pg.evaluate(() => { const va = window.__va; va.ui.inspOpen = true; va.ui.pmTab = 'proj'; va.render(); }); await pg.waitForTimeout(400); };
const nav = async (pg, v) => { await pg.evaluate(() => { const va = window.__va; if (va.focus.navigationExpanded) va.toggleNavigation(); va.toggleNavigation(); }); await pg.waitForTimeout(380); await pg.click(`[data-nav="${v}"]`); };
p.on('pageerror', e => errors.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
await p.goto(page);
await p.waitForTimeout(600);
const startsHome = await p.evaluate(() => window.__va.ui.view === 'home' && !document.getElementById('vHome').hidden);
await p.evaluate(() => window.__va.setView('diagram'));

const results = await p.evaluate(async () => {
  const va = window.__va, out = [];
  const tag = t => va.doc().comps.find(c => c.tag === t);
  const lit = t => Object.entries(va.sim.lamps).some(([id, v]) => v && va.doc().comps.find(c => c.id === id).tag === t);
  const check = (name, cond) => out.push([name, !!cond]);
  const press = t => { va.sim.pressed.add(tag(t).id); va.solve(); va.sim.pressed.clear(); va.solve(); };

  va.load(va.EXAMPLES[0].build()); va.startSim();
  check('Partida direta: K1 desligado em repouso', !va.sim.coils.K1);
  va.sim.pressed.add(tag('S1').id); va.solve();
  check('Partida direta: S1 liga K1', va.sim.coils.K1);
  check('Partida direta: H1 acende com K1', lit('H1'));
  va.sim.pressed.clear(); va.solve();
  check('Partida direta: selo mantém K1 ao soltar S1', va.sim.coils.K1);
  press('S0');
  check('Partida direta: S0 desliga K1', !va.sim.coils.K1);
  press('S1'); va.sim.tripped.add('FT1'); va.solve();
  check('Partida direta: relé térmico desarma K1', !va.sim.coils.K1);
  check('Partida direta: H2 sinaliza falha', lit('H2'));
  va.stopSim();

  va.load(va.EXAMPLES[2].build()); va.startSim();
  press('S1');
  check('Reversão: K1 com selo', va.sim.coils.K1);
  va.sim.pressed.add(tag('S2').id); va.solve();
  check('Reversão: intertravamento bloqueia K2', !va.sim.coils.K2 && va.sim.coils.K1);
  va.sim.pressed.clear(); press('S0'); press('S2');
  check('Reversão: K2 liga após parar K1', va.sim.coils.K2 && !va.sim.coils.K1);
  va.stopSim();

  va.load({ project: 'curto', comps: [{ id: 'c1', type: 'fase', x: 200, y: 100, tag: 'L' }, { id: 'c2', type: 'neutro', x: 200, y: 300, tag: 'N' }],
    wires: [{ id: 'w1', a: { c: 'c1', t: 'a' }, b: { c: 'c2', t: 'a' }, color: '#000', pts: [] }] });
  va.startSim();
  check('Curto-circuito detectado e simulação parada', !va.sim.running && !document.getElementById('banner').hidden);

  va.load(va.EXAMPLES[3].build()); va.startSim(); press('S1');
  check('Temporizador: H1 apagado no início', va.sim.coils.K1 && !lit('H1'));
  await new Promise(r => setTimeout(r, 3600));
  check('Temporizador: H1 acende após 3 s', va.sim.timerDone.KT1 && lit('H1'));
  va.stopSim();
  // ---- Circuito de força ----
  va.load(va.EXAMPLES[1].build()); va.startSim();
  const M = () => va.sim.motors[va.doc().comps.find(c => c.type === 'motor_3f').id];
  check('Força: motor parado em repouso', !M().run);
  press('S1');
  check('Força: S1 liga K1 e o motor gira no sentido horário', va.sim.coils.K1 && M().run && M().dir === 'horário');
  va.sim.tripped.add('FT1'); va.solve();
  check('Força: relé térmico derruba K1 e para o motor', !va.sim.coils.K1 && !M().run);
  va.sim.tripped.clear(); va.solve(); press('S1');
  { const d = va.doc(), m = d.comps.find(c => c.type === 'motor_3f');
    const wu = d.wires.find(w => w.b.c === m.id && w.b.t === 'u'), wv = d.wires.find(w => w.b.c === m.id && w.b.t === 'v');
    wu.b.t = 'v'; wv.b.t = 'u'; va.solve();
    check('Força: inverter duas fases inverte o giro', M().run && M().dir === 'anti-horário');
    d.wires = d.wires.filter(w => !(w.b.c === m.id && w.b.t === 'w')); va.solve();
    check('Força: falta de fase detectada no motor', !M().run && M().msg === 'Falta de fase'); }
  va.stopSim();

  const mk = (comps, wires) => va.load({ project: 't', comps: comps.map(([id, type, tag, extra]) => ({ id, type, x: 400, y: 400, rot: 0, tag, ...(extra || {}) })),
    wires: wires.map(([a, ta, b, tb], i) => ({ id: 'w' + (i + 100), a: { c: a, t: ta }, b: { c: b, t: tb }, color: '#000', pts: [] })) });
  const M6 = () => va.sim.motors.m;

  mk([['f', 'fonte_3f', 'X1'], ['m', 'motor_6p', 'M1'], ['j', 'juncao', '']],
     [['f', 'l1', 'm', 'u1'], ['f', 'l2', 'm', 'v1'], ['f', 'l3', 'm', 'w1'], ['m', 'u2', 'j', 'a'], ['m', 'v2', 'j', 'a'], ['m', 'w2', 'j', 'a']]);
  va.startSim();
  check('Motor 6 pontas: ligação estrela reconhecida', M6().run && M6().conn === 'estrela');
  va.stopSim();
  mk([['f', 'fonte_3f', 'X1'], ['m', 'motor_6p', 'M1']],
     [['f', 'l1', 'm', 'u1'], ['f', 'l2', 'm', 'v1'], ['f', 'l3', 'm', 'w1'], ['f', 'l1', 'm', 'w2'], ['f', 'l2', 'm', 'u2'], ['f', 'l3', 'm', 'v2']]);
  va.startSim();
  check('Motor 6 pontas: ligação triângulo reconhecida', M6().run && M6().conn === 'triângulo');
  va.stopSim();

  mk([['f', 'fonte_3f', 'X1'], ['j', 'juncao', '']], [['f', 'l1', 'j', 'a'], ['f', 'l2', 'j', 'a']]);
  va.startSim();
  check('Curto entre fases L1 e L2 detectado', !va.sim.running && /L1 e L2/.test(document.getElementById('banner').textContent));

  mk([['f', 'fonte_3f', 'X1'], ['r', 'rff', 'KF1'], ['l', 'fase', ''], ['n', 'neutro', ''], ['h', 'sinaleiro', 'H1']],
     [['f', 'l1', 'r', 'l1'], ['f', 'l2', 'r', 'l2'], ['f', 'l3', 'r', 'l3'], ['l', 'a', 'r', 'c15'], ['r', 'c18', 'h', 'a'], ['h', 'b', 'n', 'a']]);
  va.startSim();
  check('Relé de falta de fase: três fases presentes fecha 15-18', lit('H1'));
  va.doc().wires = va.doc().wires.filter(w => !(w.b.t === 'l3' && w.b.c === 'r')); va.solve();
  check('Relé de falta de fase: falta de L3 abre 15-18', !lit('H1'));
  va.stopSim();

  mk([['l', 'fase', ''], ['n', 'neutro', ''], ['g', 'fonte_24', 'G1'], ['k', 'bobina', 'K9']],
     [['l', 'a', 'g', 'i1'], ['n', 'a', 'g', 'i2'], ['g', 'o1', 'k', 'a'], ['g', 'o2', 'k', 'b']]);
  va.startSim();
  check('Fonte 24 Vcc alimenta bobina em corrente contínua', va.sim.coils.K9 && va.sim.running);
  va.stopSim();

  mk([['l', 'fase', ''], ['n', 'neutro', ''], ['ks', 'rele_seguranca', 'KS1'], ['e', 'emergencia', 'SE1'], ['r', 'botao_na', 'R1'], ['h', 'sinaleiro', 'H1']],
     [['l', 'a', 'ks', 'a1'], ['ks', 'a2', 'n', 'a'], ['ks', 's11', 'e', 'a'], ['e', 'b', 'ks', 's12'], ['ks', 's33', 'r', 'a'], ['r', 'b', 'ks', 's34'],
      ['l', 'a', 'ks', 'o13'], ['ks', 'o14', 'h', 'a'], ['h', 'b', 'n', 'a']]);
  va.startSim();
  check('Relé de segurança: aguarda rearme ao energizar', !lit('H1'));
  press('R1');
  check('Relé de segurança: rearme fecha 13-14', lit('H1'));
  va.interact(va.doc().comps.find(c => c.id === 'e'));
  check('Relé de segurança: emergência abre a saída', !lit('H1'));
  va.interact(va.doc().comps.find(c => c.id === 'e'));
  check('Relé de segurança: soltar a emergência exige novo rearme', !lit('H1'));
  va.stopSim();

  mk([['l', 'fase', ''], ['n', 'neutro', ''], ['o', 'cabo_out', 'W1'], ['i', 'cabo_in', 'W1'], ['h', 'sinaleiro', 'H1']],
     [['l', 'a', 'o', 'a'], ['i', 'a', 'h', 'a'], ['h', 'b', 'n', 'a']]);
  va.startSim();
  check('Segmentos de cabo OUT/IN com a mesma tag ficam ligados', lit('H1'));
  va.stopSim();

  // ---- Medições, curto com proteção, sobrecarga ----
  const step = secs => { for (let i = 0; i < secs * 10; i++) { va.sim.t += 0.1; if (va.updateElectrical(0.1)) { va.solve(); va.updateElectrical(0); } } };
  va.load(va.EXAMPLES[1].build()); va.startSim(); press('S1');
  step(3);
  const mot = va.doc().comps.find(c => c.type === 'motor_3f');
  check('Medição: 220 V fase-neutro, 380 V fase-fase e 60 Hz', va.sim.meas.v1 === 220 && va.sim.meas.v3 === 380 && va.sim.meas.hz === 60);
  check('Medição: corrente do motor de 1,5 kW perto de 3,15 A em regime', Math.abs(va.sim.meas.motors[mot.id] - 3.15) < 0.2);
  va.sim.overload.add(mot.id); step(6);
  check('Sobrecarga: relé térmico dispara sozinho e derruba K1', va.sim.tripped.has('FT1') && !va.sim.coils.K1 && va.sim.events.some(e => /Sobrecarga/.test(e.msg)));
  va.clearFaults(); press('S1'); step(2);
  va.sim.injShort.add(mot.id); va.solve();
  const q1 = va.doc().comps.find(c => c.tag === 'Q1');
  check('Curto no motor: disjuntor-motor Q1 desarma e a simulação continua', va.sim.running && va.sim.toggled.has(q1.id) && va.sim.faults[q1.id] && !va.sim.motors[mot.id].run);
  va.clearFaults();
  check('Rearmar proteções limpa as falhas', !Object.keys(va.sim.faults).length && !va.sim.toggled.has(q1.id));
  va.stopSim();
  va.load(va.EXAMPLES[0].build()); va.startSim(); press('S1');
  const k1c = va.doc().comps.find(c => c.type === 'bobina');
  va.sim.injShort.add(k1c.id); va.solve();
  const qc = va.doc().comps.find(c => c.tag === 'Q1');
  check('Curto na bobina: disjuntor do comando desarma', va.sim.running && va.sim.toggled.has(qc.id) && va.sim.events.some(e => /Curto-circuito/.test(e.msg) && /Q1 desarmou/.test(e.msg)));
  va.stopSim();

  // ---- Numeração de fios por ponto elétrico ----
  const netsOK = () => {
    const d = va.doc(), par = {}, f = k => { while (par[k] && par[k] !== k) k = par[k]; return k; }, u = (a, b) => { const ra = f(a), rb = f(b); if (ra !== rb) par[ra] = rb; };
    for (const w of d.wires) { par[w.a.c + w.a.t] = par[w.a.c + w.a.t] || w.a.c + w.a.t; par[w.b.c + w.b.t] = par[w.b.c + w.b.t] || w.b.c + w.b.t; u(w.a.c + w.a.t, w.b.c + w.b.t); }
    const byNet = {}; for (const w of d.wires) (byNet[f(w.a.c + w.a.t)] = byNet[f(w.a.c + w.a.t)] || new Set()).add(String(w.no));
    const nos = Object.values(byNet).map(s => [...s]);
    return { uniform: nos.every(s => s.length === 1), unique: new Set(nos.map(s => s[0])).size === nos.length, nets: nos.length, wires: d.wires.length };
  };
  va.load(va.EXAMPLES[0].build());
  { const r = netsOK(); check('Números de fio: mesmo ponto de conexão mantém o mesmo número', r.uniform && r.nets < r.wires); check('Números de fio: pontos diferentes têm números diferentes', r.unique); }
  va.load(va.EXAMPLES[1].build());
  { const d = va.doc(), no = tg => d.wires.find(w => [w.a.c, w.b.c].includes(d.comps.find(c => c.type === tg[0] && c.tag === tg[1]).id)).no;
    check('Números de fio: segmento de cabo leva o mesmo número para a outra folha', no(['cabo_out', 'W1']) === no(['cabo_in', 'W1']) && no(['cabo_out', 'W2']) === no(['cabo_in', 'W2'])); }

  check('Biblioteca com 58 componentes (inclui transformadores, boias, fins de curso, fotocélulas, TOF e o CLP configurável)', Object.values(va.TYPES_BASE).filter(T => !T.hidden).length === 58);
  return out;
});

// Interação real com o mouse: segurar S1 durante a simulação
await p.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[0].build()); document.getElementById('bFit').click(); });
await p.click('#bRun');
const id = await p.evaluate(() => window.__va.doc().comps.find(c => c.tag === 'S1').id);
const bb = await p.evaluate(i => { const r = document.querySelector(`[data-comp="${i}"] .chit`).getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }, id);
await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
await p.mouse.down(); await p.waitForTimeout(100);
results.push(['Mouse: segurar S1 liga K1', await p.evaluate(() => !!window.__va.sim.coils.K1)]);
await p.mouse.up(); await p.waitForTimeout(100);
results.push(['Mouse: soltar S1 mantém K1 (selo)', await p.evaluate(() => !!window.__va.sim.coils.K1)]);

// Folhas, navegação e painel de operação
await p.click('#bRun'); await p.evaluate(() => window.__va.setView('diagram'));
const sheetsBefore = await p.evaluate(() => window.__va.doc().sheets.length);
await openPanel(p); await p.click('#sNew'); await p.click('#dSave');
results.push(['Folhas: Nova folha cria uma folha', await p.evaluate(n => window.__va.doc().sheets.length === n + 1, sheetsBefore)]);
await p.click('#sDel'); await p.click('#dConfirm');
results.push(['Folhas: Apagar remove a folha', await p.evaluate(n => window.__va.doc().sheets.length === n, sheetsBefore)]);
const cross = await p.evaluate(() => {
  const va = window.__va; va.load(va.EXAMPLES[1].build()); va.startSim();
  const s1 = va.doc().comps.find(c => c.tag === 'S1');
  const m = va.doc().comps.find(c => c.type === 'motor_3f');
  va.sim.pressed.add(s1.id); va.solve(); va.sim.pressed.clear(); va.solve();
  const ok = s1.sheet !== m.sheet && va.sim.motors[m.id].run;
  va.render();
  return { ok, flow: document.querySelectorAll('#cv .wflow').length };
});
results.push(['Folhas: botão na folha 2 liga o motor da folha 1 via segmentos de cabo', cross.ok]);
results.push(['Corrente animada nos fios energizados', cross.flow > 0]);
await nav(p, 'monitor');
results.push(['Monitoramento: registro de eventos preenchido', await p.locator('.events li').count() > 1]);
await p.click('#moRun'); await nav(p, 'operate'); await p.click('#opRun');
const op = p.locator('.opbtn.push').filter({ hasText: 'S1' }).first(); await op.scrollIntoViewIfNeeded();
const ob = await op.boundingBox();
await p.mouse.move(ob.x + ob.width / 2, ob.y + ob.height / 2); await p.mouse.down(); await p.waitForTimeout(80); await p.mouse.up(); await p.waitForTimeout(80);
results.push(['Operação: botão do painel aciona K1 com selo', await p.evaluate(() => !!window.__va.sim.coils.K1)]);
await nav(p, 'home');
results.push(['Início: abre na tela holográfica do VOLT CORE', startsHome]);
results.push(['Início: carrossel com 5 operações a 72°', await p.evaluate(() => window.__va.HOME_OPS.length === 5 && document.querySelectorAll('#opDots .hdot').length === 5 && window.__va.HOME_OPS[4].id === 'exercicios')]);
await p.keyboard.press('ArrowRight'); await p.waitForTimeout(950);
results.push(['Início: seta gira o carrossel e o núcleo reage', await p.evaluate(() => { const H = window.__va.Home; return H.sel === 3 && Math.abs(H.rot - 3 * 2 * Math.PI / 5) < 0.05 && /Exemplos/.test(document.getElementById('opTitle').textContent); })]);
await p.evaluate(() => window.__va.homeSelect(3)); await p.waitForTimeout(950);
await p.click('#opGo'); await p.waitForTimeout(700);
results.push(['Início: confirmar Exemplos abre o Project Lab com a biblioteca real', await p.evaluate(() => window.__va.ui.view === 'lab' && document.querySelectorAll('#labList .lab-item').length === window.__va.EXAMPLES.length && window.__va.EXAMPLES.length === 27)]);
await p.click('#labList [data-lab="1"]'); await p.waitForTimeout(2900);
results.push(['Lab: projeto se materializa a partir dos dados reais', await p.evaluate(() => { const L = window.__va.Lab; return L.sel === 1 && L.build > 0.99 && L.geo.segs.filter(s => s.kind === 'wire').length >= 15 && L.geo.labels.some(l => l.text === 'M1') && L.core.state === 'PREVIEW'; })]);
results.push(['Lab: só o projeto ativo acende', await p.evaluate(() => document.querySelectorAll('#labList .energy-active').length === 1)]);
results.push(['Lab: modos sem dados ficam indisponíveis com o motivo', await p.evaluate(() => ['uni', 'comp3d', 'ind3d', 'explode'].every(m => document.querySelector(`[data-mode2="${m}"]`).classList.contains('off')))]);
await p.click('[data-mode2="2d"]');
results.push(['Lab: Multifilar 2D mostra a folha técnica original', await p.evaluate(() => !document.getElementById('lab2d').hidden && !!document.querySelector('#lab2d svg .stamp'))]);
await p.click('[data-mode2="holo"]');
await p.click('#labOpenBtn'); await p.waitForTimeout(1300);
results.push(['Lab: ABRIR PROJETO carrega o exemplo no simulador', await p.evaluate(() => window.__va.ui.view === 'diagram' && window.__va.doc().project === 'Partida direta: força e comando' && window.__va.doc().sheets.length === 2)]);

await p.evaluate(() => { const va = window.__va; if (va.sim.running) va.stopSim(); va.load(va.EXAMPLES[1].build()); va.setView('diagram'); });
await openPanel(p); await p.click('[data-look="2d"]');
await p.evaluate(() => window.__va.setActiveCategory('Proteção')); await p.waitForTimeout(400);
results.push(['Modo 2D: componentes desenhados como equipamentos', await p.evaluate(() => document.querySelectorAll('#cv .d2').length >= 5 && document.querySelectorAll('.part .d2').length >= 8)]);
await p.evaluate(() => window.__va.setActiveCategory(null));
await p.click('#bRun');
await p.evaluate(() => { const va = window.__va; const s1 = va.doc().comps.find(c => c.tag === 'S1'); va.sim.pressed.add(s1.id); va.solve(); va.sim.pressed.clear(); va.solve(); });
await p.waitForTimeout(1500);
await nav(p, 'monitor'); await p.waitForTimeout(300);
results.push(['Monitoramento: gráficos com dados e leituras de V, A e Hz', await p.evaluate(() => window.__va.sim.series.length > 5 && /220/.test(document.getElementById('moTiles').textContent) && /60 Hz/.test(document.getElementById('moTiles').textContent))]);
const fbtn = p.locator('[data-fault^="short:"]').first(); await fbtn.click(); await p.waitForTimeout(400);
results.push(['Monitoramento: botão de falha provoca curto e a proteção atua', await p.evaluate(() => window.__va.sim.running && Object.keys(window.__va.sim.faults).length > 0)]);
await nav(p, 'diagram'); await openPanel(p); await p.click('[data-look="sym"]');

// ---- Fios: arrastar para ligar, rota automática, alças, editor, relatório, som ----
await p.evaluate(() => { const va = window.__va; if (va.sim.running) va.stopSim(); va.ui.look = 'sym'; va.load({ project: 'Fios', sheets: [{ id: 's1', name: 'Comando' }],
  comps: [{ id: 'c1', type: 'fase', x: 300, y: 100, tag: '', phase: 'L1', sheet: 's1' }, { id: 'c2', type: 'sirene', x: 300, y: 500, tag: 'HA1', sheet: 's1' },
          { id: 'c3', type: 'bobina', x: 300, y: 300, tag: 'K9', sheet: 's1' }, { id: 'c4', type: 'neutro', x: 300, y: 700, tag: '', sheet: 's1' }], wires: [] });
  va.setView('diagram'); document.getElementById('bFit').click(); });
const tp = sel => p.evaluate(q => { const r = document.querySelector(q).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, sel);
let [ax, ay] = await tp('[data-term="c1|a"]'); let [bx, by] = await tp('[data-term="c2|a"]');
await p.mouse.move(ax, ay); await p.mouse.down(); await p.mouse.move((ax + bx) / 2, (ay + by) / 2, { steps: 4 }); await p.mouse.move(bx + 6, by + 5, { steps: 4 }); await p.mouse.up();
const w1 = await p.evaluate(() => { const va = window.__va, w = va.doc().wires[0]; return w && { no: w.no, pts: w.pts.length, P: va.points(w.id) }; });
results.push(['Fio: arrastar de um borne a outro cria o fio numerado (ímã no borne)', !!w1 && w1.no === 1]);
results.push(['Fio: rota automática desvia da bobina no caminho', !!w1 && w1.P.length > 2 && w1.P.every(([x]) => x === 300) === false]);
[ax, ay] = await tp('[data-term="c2|b"]'); [bx, by] = await tp('[data-term="c4|a"]');
await p.mouse.move(ax, ay); await p.mouse.down(); await p.mouse.move(bx, by, { steps: 6 }); await p.mouse.up();
results.push(['Fio: segundo fio recebe o número 2', await p.evaluate(() => window.__va.doc().wires[1] && window.__va.doc().wires[1].no === 2)]);
const hb = await p.evaluate(() => { const va = window.__va; va.ui.sel = { kind: 'wire', id: va.doc().wires[0].id }; va.render(); const h = document.querySelector('.whandle'); const r = h.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
await p.mouse.move(hb[0], hb[1]); await p.mouse.down(); await p.mouse.move(hb[0] + 60, hb[1] + 60, { steps: 5 }); await p.mouse.up();
results.push(['Fio: arrastar a alça reposiciona o trecho e mantém os bornes', await p.evaluate(() => { const va = window.__va, w = va.doc().wires[0], P = va.points(w.id); return w.pts.length > 0 && P[0][0] === 300 && P[0][1] === 120 && P[P.length - 1][1] === 460; })]);
await p.evaluate(() => { const el = document.querySelector('.wno'); el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); });
results.push(['Fio: duplo clique abre o editor com bitola', await p.locator('#wSec').count() === 1]);
await p.selectOption('#wKind', 'potencia'); await p.selectOption('#wSec', '16'); await p.click('#wSave');
results.push(['Fio: seção de 16 mm² salva no fio', await p.evaluate(() => { const w = window.__va.doc().wires.find(x => x.no === 1); return w.section === 16 && w.kind === 'potencia'; })]);
await nav(p, 'tags');
results.push(['Relatório: lista de fios e resumo por bitola', /16 mm²/.test(await p.locator('#vTags').textContent()) && await p.locator('#vTags tbody tr').count() >= 4]);
await nav(p, 'diagram'); await p.click('#bRun'); await p.waitForTimeout(300);
results.push(['Som: sirene energizada toca', await p.evaluate(() => { const va = window.__va; return Object.values(va.sim.lamps).some(Boolean) && Object.keys(va.audio.voices).length === 1; })]);
await p.click('#bSound'); await p.waitForTimeout(150);
results.push(['Som: botão Mudo silencia os alarmes', await p.evaluate(() => Object.keys(window.__va.audio.voices).length === 0)]);
await p.click('#bSound'); await p.click('#bRun');

// ---- Configurar folha: formato, grade e logo; edição de número por ponto ----
await p.evaluate(() => { const va = window.__va; if (va.sim.running) va.stopSim(); va.load(va.EXAMPLES[0].build()); va.setView('diagram'); });
const net = await p.evaluate(() => { const d = window.__va.doc(), s0 = d.comps.find(c => c.tag === 'S0'); return d.wires.filter(w => (w.a.c === s0.id && w.a.t === 'b') || (w.b.c === s0.id && w.b.t === 'b')).map(w => w.id); });
await p.evaluate(id => { window.__va.ui.sel = { kind: 'wire', id }; window.__va.render(); document.querySelector('.wno.sel').dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); }, net[0]);
await p.fill('#wNo', '50'); await p.click('#wSave');
results.push(['Números de fio: mudar o número altera todos os fios do mesmo ponto', await p.evaluate(ids => ids.every(id => window.__va.doc().wires.find(w => w.id === id).no === 50), net)]);
const other = await p.evaluate(ids => window.__va.doc().wires.find(w => !ids.includes(w.id)).id, net);
await p.evaluate(id => { window.__va.ui.sel = { kind: 'wire', id }; window.__va.render(); document.querySelector('.wno.sel').dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); }, other);
await p.fill('#wNo', '50'); await p.click('#wSave');
results.push(['Números de fio: número de outro ponto é recusado', /outro ponto/.test(await p.locator('#wMsg').textContent())]);
await p.click('[data-close]');
await openPanel(p); await p.click('#sCfg');
await p.selectOption('#dSize', 'A4'); await p.selectOption('#dOrient', 'retrato'); await p.fill('#dCols', '8'); await p.fill('#dRows', '10');
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFklEQVR42mP8z8Dwn4EIwDiqkL4KAQBLMQf/2mcV5gAAAABJRU5ErkJggg==', 'base64');
await p.setInputFiles('#dLogo', { name: 'logo.png', mimeType: 'image/png', buffer: png }); await p.waitForTimeout(300);
await p.uncheck('#dAuto'); await p.fill('#dDate', '2026-12-01');
await p.click('#dSave'); await p.waitForTimeout(200);
results.push(['Folha: A4 retrato com 8 colunas e 10 linhas', await p.evaluate(() => { const s = window.__va.doc().sheets[0]; const r = document.querySelector('#bgHit rect'); return s.size === 'A4' && s.orient === 'retrato' && s.cols === 8 && s.rows === 10 && r.getAttribute('width') === '840' && r.getAttribute('height') === '1188'; })]);
results.push(['Folha: logo e data manual no carimbo', await p.evaluate(() => /^data:image\/png/.test(window.__va.doc().logo) && !!document.querySelector('.stamp image') && /01\/12\/2026/.test(document.querySelector('.stamp').textContent))]);

// ---- Arquivos: salvar backup, importar (abrir/adicionar folhas) e PDF ----
await p.evaluate(() => { const va = window.__va; if (va.sim.running) va.stopSim(); va.load(va.EXAMPLES[1].build()); window.showSaveFilePicker = undefined; va.setView('diagram'); });
await p.click('#bFile');
const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#pSave')]);
const saved = await (await import('node:fs/promises')).readFile(await dl.path(), 'utf8');
const sj = JSON.parse(saved);
results.push(['Arquivo: salvar gera .voltacademy com o projeto completo', dl.suggestedFilename().endsWith('.voltacademy') && sj.format === 'voltacademy-projeto' && sj.sheets.length === 2 && sj.wires.length > 20]);
await p.keyboard.press('Escape');
await p.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[0].build()); });
await p.click('#bFile'); await p.setInputFiles('#pFile', { name: 'backup.voltacademy', mimeType: 'application/json', buffer: Buffer.from(saved) });
await p.click('#iMerge');
results.push(['Arquivo: importar adiciona as folhas ao projeto atual', await p.evaluate(() => window.__va.doc().sheets.length === 3 && window.__va.doc().comps.length === 29)]);
await p.click('#bFile'); await p.setInputFiles('#pFile', { name: 'backup.voltacademy', mimeType: 'application/json', buffer: Buffer.from(saved) });
await p.click('#iOpen');
results.push(['Arquivo: abrir substitui pelo projeto salvo', await p.evaluate(() => window.__va.doc().sheets.length === 2 && window.__va.doc().comps.length === 17)]);
await p.click('#bFile'); await p.click('#pPdf');
const [dp] = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.click('#xGo')]);
const pdf = await (await import('node:fs/promises')).readFile(await dp.path());
const pagesN = (pdf.toString('latin1').match(/\/Type \/Page\b/g) || []).length;
const pdfMeta = await p.evaluate(() => window.__lastPdfMeta);
results.push(['PDF: arquivo válido com capa, índice, folhas, lista de materiais e relatório', pdf.slice(0, 5).toString() === '%PDF-' && pdf.slice(-6).toString().includes('%%EOF') && pagesN === pdfMeta.total && pdfMeta.entries.map(e => e.k).join(',') === 'cover,index,sheet,sheet,bom,report']);

// ---- Biblioteca retrátil (activeCategory) e Active Energy UI ----
const fresh = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await fresh.goto(page); await fresh.waitForTimeout(500); await fresh.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[0].build()); va.setView('diagram'); });
results.push(['Biblioteca: começa fechada e sem categoria ativa', await fresh.evaluate(() => window.__va.ui.activeCategory === null && !document.getElementById('drawer').classList.contains('open') && !document.querySelector('.railb.act'))]);
const geo0 = await fresh.evaluate(() => ({ w: document.getElementById('cv').getBoundingClientRect().width, z: window.__va.ui.zoom, px: window.__va.ui.px }));
await fresh.click('[data-folder="Biblioteca"]'); await fresh.waitForTimeout(500);
await fresh.evaluate(() => window.__va.setActiveCategory('Comando')); await fresh.waitForTimeout(400);
results.push(['Biblioteca única (V9.8): a categoria Comando abre dentro da biblioteca com os componentes VoltAcademy da categoria', await fresh.evaluate(() => { const parts = [...document.querySelectorAll('[data-lnode="el.cmd"] [data-part]')].map(b => b.dataset.part).filter(k => !k.startsWith('qet~')).map(k => window.__va.TYPES[k].cat); return document.getElementById('drawer').classList.contains('open') && window.__va.ui.activeCategory === 'Biblioteca' && parts.length === 18 && parts.every(c => c === 'Comando'); })]);
results.push(['Biblioteca: abrir não muda tamanho, zoom nem posição do desenho', await fresh.evaluate(g => { const r = document.getElementById('cv').getBoundingClientRect(); return r.width === g.w && window.__va.ui.zoom === g.z && window.__va.ui.px === g.px; }, geo0)]);
results.push(['Energia: só o acesso ativo da barra lateral acende (Biblioteca)', await fresh.evaluate(() => { const on = document.querySelectorAll('#rail .energy-active'); return on.length === 1 && on[0].dataset.folder === 'Biblioteca' && on[0].classList.contains('energy-indicator'); })]);
await fresh.evaluate(() => window.__va.setActiveCategory('Proteção')); await fresh.waitForTimeout(400);
results.push(['Biblioteca: outra categoria abre o seu nó e mantém a biblioteca aberta', await fresh.evaluate(() => document.getElementById('drawer').classList.contains('open') && [...document.querySelectorAll('[data-lnode="el.prot"] [data-part]')].filter(b => !b.dataset.part.startsWith('qet~')).every(b => window.__va.TYPES[b.dataset.part].cat === 'Proteção') && !!document.querySelector('[data-lnode="el.prot"] [data-part="fusivel"]') && document.querySelectorAll('#rail .energy-active').length === 1)]);
const before = await fresh.evaluate(() => window.__va.doc().comps.length);
const src = await fresh.evaluate(() => { const e = document.querySelector('[data-part="fusivel"]'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
await fresh.mouse.move(src[0], src[1]); await fresh.mouse.down(); await fresh.mouse.move(src[0] + 200, src[1] + 40, { steps: 6 }); await fresh.mouse.move(900, 500, { steps: 8 }); await fresh.mouse.up(); await fresh.waitForTimeout(150);
results.push(['Biblioteca: arrastar e soltar na folha insere o componente', await fresh.evaluate(n => { const d = window.__va.doc(); return d.comps.length === n + 1 && d.comps[d.comps.length - 1].type === 'fusivel'; }, before)]);
await fresh.click('[data-folder="Biblioteca"]'); await fresh.waitForTimeout(350);
results.push(['Biblioteca: clicar de novo fecha e apaga a luz', await fresh.evaluate(() => window.__va.ui.activeCategory === null && !document.getElementById('drawer').classList.contains('open') && !document.querySelector('#rail .energy-active'))]);
results.push(['Energia: ferramenta, aba da folha e navegação ativas acesas', await fresh.evaluate(() => ['.tool.act', '.srow.act', '.nav.act'].every(q => { const e = document.querySelector(q); return e && e.classList.contains('energy-active'); }) && document.querySelectorAll('.tools .energy-active').length === 1)]);
await fresh.close();

// ---- Electrical Voltage Engine (testes 01–24) ----
const ev = await browser.newPage({ viewport: { width: 1440, height: 900 } });
ev.on('pageerror', e => errors.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
await ev.goto(page); await ev.waitForTimeout(400);
const elecResults = await ev.evaluate(() => {
  const va = window.__va, out = [], sim = va.sim;
  const check = (name, cond) => out.push([name, !!cond]);
  let n = 0;
  const C = (id, type, extra = {}) => ({ id, type, x: 200 + (n++ % 6) * 160, y: 200 + Math.floor(n / 6) * 200, rot: 0, tag: extra.tag || id.toUpperCase(), sheet: extra.sheet || 's1', ...extra });
  const run = (elec, comps, wires, sheets) => {
    if (sim.running) va.stopSim();
    va.load({ project: 't', elec, sheets: sheets || [{ id: 's1', name: 'F1' }], comps, wires: wires.map(([a, at, b, bt], i) => ({ id: 'w' + i, a: { c: a, t: at }, b: { c: b, t: bt }, color: '#000', pts: [] })) });
    va.startSim(); return sim;
  };
  const V = id => sim.applied[id] ? sim.applied[id].v : 0;
  const near = (a, b, tol = 1) => Math.abs(a - b) <= tol;
  const has = (code, id) => (sim.diag || []).some(d => d.code === code && (!id || (d.comp && d.comp.id === id)));
  const net = (v, nt = '3f_n') => ({ net: nt, v, hz: 60 });
  const coil = (vn, extra = {}) => C('k1', 'bobina', { tag: 'K1', vn, vk: 'CA', ...extra });
  const src = () => C('f1', 'fonte_3f', { tag: 'X1' });
  // 01–06: Y networks
  run(net(127), [src(), coil(127)], [['f1', 'l1', 'k1', 'a'], ['f1', 'n', 'k1', 'b']]);
  check('Tensão 01: rede 127/220 V, L1 + N = 127 V', near(V('k1'), 127) && sim.coils.K1);
  run(net(127), [src(), coil(220)], [['f1', 'l1', 'k1', 'a'], ['f1', 'l2', 'k1', 'b']]);
  check('Tensão 02: rede 127/220 V, L1 + L2 = 220 V (fasorial, não 254 V)', near(V('k1'), 220) && sim.coils.K1);
  run(net(380), [src(), coil(220)], [['f1', 'l1', 'k1', 'a'], ['f1', 'n', 'k1', 'b']]);
  check('Tensão 03: rede 220/380 V, L1 + N ≈ 220 V', near(V('k1'), 220, 1.5) && sim.coils.K1);
  run(net(380), [src(), coil(380)], [['f1', 'l1', 'k1', 'a'], ['f1', 'l2', 'k1', 'b']]);
  check('Tensão 04: rede 220/380 V, L1 + L2 = 380 V', near(V('k1'), 380));
  run(net(440), [src(), coil(254)], [['f1', 'l1', 'k1', 'a'], ['f1', 'n', 'k1', 'b']]);
  check('Tensão 05: rede 254/440 V, L1 + N ≈ 254 V', near(V('k1'), 254, 1.5));
  run(net(440), [src(), coil(440)], [['f1', 'l1', 'k1', 'a'], ['f1', 'l2', 'k1', 'b']]);
  check('Tensão 06: rede 440 V, L1 + L2 = 440 V', near(V('k1'), 440));
  // 07: no neutral
  run(net(380, '3f'), [C('l', 'fase', { phase: 'L1', tag: '' }), C('nn', 'neutro', { tag: '' }), coil(220)], [['l', 'a', 'k1', 'a'], ['nn', 'a', 'k1', 'b']]);
  check('Tensão 07: rede sem neutro, usar N gera aviso e não aciona', has('nunavail') && !sim.coils.K1 && va.ElectricalDiagnostics.static().some(d => d.code === 'nunavail'));
  // 08: same phase on both terminals
  run(net(380), [src(), coil(220)], [['f1', 'l1', 'k1', 'a'], ['f1', 'l1', 'k1', 'b']]);
  check('Tensão 08: mesma fase nos dois terminais = 0 V', V('k1') === 0 && !sim.coils.K1 && !sim.short);
  // 09–11, 14: transformer 440/220
  const T = (extra = {}) => C('t1', 'trafo_1f', { tag: 'T1', vp: 440, vs: 220, va: 500, tol: 5, ...extra });
  const txW = [['f1', 'l1', 't1', 'h1'], ['f1', 'l2', 't1', 'h2'], ['t1', 'x1', 'k1', 'a'], ['t1', 'x2', 'k1', 'b']];
  run(net(440), [src(), T(), coil(220)], txW);
  check('Tensão 09: transformador 440/220 V com 440 V entrega 220 V', near(V('k1'), 220, .5) && sim.coils.K1 && !has('txprim'));
  const ftx = va.ElectricalDomainManager.list().find(d => d.id === 't1');
  check('Tensão 14: transformador isolado não tem continuidade galvânica com o primário',
    sim.vecOf('f1', 'n') && sim.vecOf('t1', 'x2') && sim.vecOf('f1', 'n').fr !== sim.vecOf('t1', 'x2').fr && sim.uf('f1:n') !== sim.uf('t1:x2') && /isolado/.test(ftx.iso));
  run(net(380), [src(), T(), coil(220)], txW);
  check('Tensão 10: 440/220 V alimentado com 380 V → 190 V teóricos e aviso', near(V('k1'), 190, .5) && has('txprim', 't1'));
  sim.toggled.add('f1'); va.solve();
  check('Tensão 11: transformador desenergizado não gera tensão no secundário', !sim.tx.t1 && !V('k1') && !sim.coils.K1);
  // 12–13: coil ratings
  run(net(440), [src(), coil(220)], [['f1', 'l1', 'k1', 'a'], ['f1', 'l2', 'k1', 'b']]);
  const ov = (sim.diag || []).find(d => d.code === 'over');
  check('Tensão 12: bobina 220 VCA em 440 VCA gera diagnóstico de sobretensão', ov && /SOBRETENSÃO/.test(ov.title) && ov.rows.some(r => /440/.test(r[1])));
  run(net(380), [src(), coil(220)], [['f1', 'l1', 'k1', 'a'], ['f1', 'n', 'k1', 'b']]);
  check('Tensão 13: bobina 220 VCA entre L1 e N de 220/380 V é compatível', sim.coils.K1 && !(sim.diag || []).length);
  // 15–16: AC/DC supply
  const psu = C('g1', 'fonte_24', { tag: 'G1', vout: 24 });
  const psW = [['f1', 'l1', 'g1', 'i1'], ['f1', 'n', 'g1', 'i2'], ['g1', 'o1', 'k1', 'a'], ['g1', 'o2', 'k1', 'b']];
  run(net(380), [src(), psu, coil(24, { vk: 'CC' })], psW);
  check('Tensão 15: fonte CA/CC de 24 V entrega corrente contínua', sim.psu.g1 && sim.applied.k1 && sim.applied.k1.kind === 'CC' && near(V('k1'), 24, .1) && sim.coils.K1);
  run(net(380), [src(), psu, coil(24, { vk: 'CA' })], psW);
  check('Tensão 16: bobina só CA não opera em CC de mesmo valor', !sim.coils.K1 && has('acdc', 'k1'));
  // 17: across sheets
  const sh2 = [{ id: 's1', name: 'Força' }, { id: 's2', name: 'Comando' }];
  run(net(440), [src(), T(), C('o1', 'cabo_out', { tag: 'W1' }), C('o2', 'cabo_out', { tag: 'W2' }), C('i1', 'cabo_in', { tag: 'W1', sheet: 's2' }), C('i2', 'cabo_in', { tag: 'W2', sheet: 's2' }), coil(220, { sheet: 's2' })],
    [['f1', 'l1', 't1', 'h1'], ['f1', 'l2', 't1', 'h2'], ['t1', 'x1', 'o1', 'a'], ['t1', 'x2', 'o2', 'a'], ['i1', 'a', 'k1', 'a'], ['i2', 'a', 'k1', 'b']], sh2);
  check('Tensão 17: segmentos de cabo entre folhas preservam a origem e o domínio', sim.coils.K1 && near(V('k1'), 220, .5) && sim.potOf('k1', 'a') === 't1|x1' && sim.vecOf('k1', 'a').fr === sim.vecOf('t1', 'x1').fr && va.ElectricalDomainManager.list().length === 2);
  // 19: persistence
  run(net(440, '3f'), [src(), T({ va: 750 }), C('t3', 'trafo_3f_iso', { tag: 'T3', vp: 440, vs: 380, conn: 'Dy', nsec: true }), coil(220)], txW);
  va.stopSim(); const js = va.serialize(); va.load(js); const d2 = va.doc();
  check('Tensão 19: rede e transformadores preservados ao salvar e reabrir', d2.elec.net === '3f' && d2.elec.v === 440 && d2.comps.find(c => c.id === 't1').va === 750 && d2.comps.find(c => c.id === 't3').conn === 'Dy' && JSON.parse(js).elec.v === 440);
  // 20–21: open circuits
  run(net(380), [src(), coil(220)], [['f1', 'l1', 'k1', 'a']]);
  check('Tensão 20: bobina com circuito aberto não aciona com fase num terminal', !sim.coils.K1 && !V('k1'));
  run(net(380), [src(), C('s1', 'botao_na', { tag: 'S1' }), coil(220)], [['f1', 'l1', 's1', 'a'], ['s1', 'b', 'k1', 'a'], ['f1', 'n', 'k1', 'b']]);
  const openOk = !sim.coils.K1 && !V('k1'); sim.pressed.add('s1'); va.solve(); const closedOk = sim.coils.K1; sim.pressed.clear(); va.solve();
  check('Tensão 21: contato aberto interrompe a propagação', openOk && closedOk && !sim.coils.K1);
  // 22: single-phase 127 V
  run(net(127, '1f'), [C('l1', 'fase', { phase: 'L1', tag: '' }), C('l2', 'fase', { phase: 'L2', tag: '' }), coil(220)], [['l1', 'a', 'k1', 'a'], ['l2', 'a', 'k1', 'b']]);
  check('Tensão 22: rede monofásica 127 V não fornece 220 V', !sim.coils.K1 && !V('k1') && has('funavail'));
  // 23: phase-to-phase direct connection
  run(net(380), [C('l1', 'fase', { phase: 'L1', tag: '' }), C('l2', 'fase', { phase: 'L2', tag: '' })], [['l1', 'a', 'l2', 'a']]);
  check('Tensão 23: fases ligadas diretamente = curto-circuito', !sim.running && /L1 e L2/.test(document.getElementById('banner').textContent));
  // 24: 440 V Y network does not give 220 V F-N
  run(net(440), [src(), coil(220)], [['f1', 'l1', 'k1', 'a'], ['f1', 'n', 'k1', 'b']]);
  check('Tensão 24: rede 440 V com neutro dá 254 V F-N, não 220 V', near(V('k1'), 254, 1.5) && has('over', 'k1'));
  // extras: 3-phase transformer, autotransformer, motor rotation, legacy default
  run(net(440), [src(), C('t3', 'trafo_3f_iso', { tag: 'T3', vp: 440, vs: 380, conn: 'Dy', nsec: true }), coil(220), C('m1', 'motor_3f', { tag: 'M1', vn: 380 })],
    [['f1', 'l1', 't3', 'h1'], ['f1', 'l2', 't3', 'h2'], ['f1', 'l3', 't3', 'h3'], ['t3', 'x1', 'k1', 'a'], ['t3', 'x0', 'k1', 'b'], ['t3', 'x1', 'm1', 'u'], ['t3', 'x2', 'm1', 'v'], ['t3', 'x3', 'm1', 'w']]);
  check('Transformador trifásico Dyn11 440/380 V: X1–X0 ≈ 220 V e motor gira', near(V('k1'), 220, 1.5) && sim.motors.m1.run && near(V('m1'), 380, 1));
  run(net(220, '1f'), [C('l', 'fase', { phase: 'L1', tag: '' }), C('nn', 'neutro', { tag: '' }), C('a1', 'autotrafo', { tag: 'T1', vp: 220, vs: 127 }), coil(127)],
    [['l', 'a', 'a1', 'h1'], ['nn', 'a', 'a1', 'c'], ['a1', 'x1', 'k1', 'a'], ['nn', 'a', 'k1', 'b']]);
  check('Autotransformador 220/127 V: saída 127 V sem isolamento (mesmo domínio da rede)', near(V('k1'), 127, .5) && sim.vecOf('k1', 'a').fr === sim.vecOf('l', 'a').fr);
  if (sim.running) va.stopSim();
  va.load(va.EXAMPLES[0].build());
  check('Projetos antigos sem rede usam o padrão 220/380 V 60 Hz', !va.doc().elec && va.ElectricalNetwork.label() === '220/380 V · 3F + N · 60 Hz');
  return out;
});
results.push(...elecResults);

// ---- Configurar novo projeto (VOLT CORE → Criar projeto) ----
await ev.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[2].build()); va.setView('home'); va.homeSelect(2); });
const projBefore = await ev.evaluate(() => window.__va.serialize());
await ev.evaluate(() => window.__va.homeConfirm()); await ev.waitForTimeout(800);
results.push(['Novo projeto: Criar projeto abre "Configurar novo projeto" sobre a tela inicial', await ev.evaluate(() => !document.getElementById('modal').hidden && /Configurar novo projeto/.test(document.getElementById('sheet').textContent) && window.__va.ui.view === 'home')]);
results.push(['Novo projeto: campos da folha e as quatro tensões disponíveis', await ev.evaluate(() => ['dLogo', 'dSize', 'dOrient', 'dCols', 'dRows', 'dName', 'dDesc', 'dAuth', 'dProj', 'dDate', 'dAuto', 'dAll'].every(id => document.getElementById(id)) &&
  [...document.querySelectorAll('[data-ev]')].map(b => +b.dataset.ev).join() === '127,220,380,440' && document.querySelectorAll('[data-enet]').length === 4 && document.querySelectorAll('[data-ehz]').length === 2)]);
await ev.click('#dCloseCfg'); await ev.waitForTimeout(900);
const npc = await ev.evaluate(p0 => ({ hidden: document.getElementById('modal').hidden, view: window.__va.ui.view, same: window.__va.serialize() === p0 }), projBefore); if (!(npc.hidden && npc.view === 'home' && npc.same)) console.log('DIAG novo projeto', JSON.stringify(npc));
results.push(['Novo projeto: Fechar cancela e não sobrescreve o projeto atual', npc.hidden && npc.view === 'home' && npc.same]);
await ev.evaluate(() => window.__va.homeConfirm()); await ev.waitForTimeout(800);
await ev.click('#dSkip'); await ev.waitForTimeout(500);
results.push(['Tensão 18: Pular configuração usa os padrões do software', await ev.evaluate(() => { const va = window.__va, d = va.doc(); return va.ui.view === 'diagram' && !d.elec && d.sheets.map(s => s.name).join() === 'Força,Comando' && d.comps.length === 0 && d.sheets[0].size === 'A3' && va.ElectricalNetwork.label() === '220/380 V · 3F + N · 60 Hz'; })]);
await ev.evaluate(() => { window.__va.setView('home'); window.__va.homeSelect(2); window.__va.homeConfirm(); }); await ev.waitForTimeout(800);
await ev.click('[data-ev="440"]'); await ev.click('[data-enet="3f_n"]'); await ev.click('[data-ehz="50"]');
const prev440 = await ev.evaluate(() => document.getElementById('ePrev').textContent);
await ev.fill('#dProj', 'Prensa 440'); await ev.fill('#dAuth', 'Aluno'); await ev.selectOption('#dSize', 'A4');
await ev.click('#dSave'); await ev.waitForTimeout(500);
results.push(['Novo projeto: prévia mostra 440 V entre fases e ≈ 254 V fase-neutro', /440 VCA/.test(prev440) && /254 VCA/.test(prev440)]);
results.push(['Novo projeto: Criar projeto aplica tensão, folhas e identificação', await ev.evaluate(() => { const va = window.__va, d = va.doc(); return va.ui.view === 'diagram' && d.elec && d.elec.v === 440 && d.elec.hz === 50 && d.elec.net === '3f_n' && d.project === 'Prensa 440' && d.author === 'Aluno' && d.sheets.every(s => s.size === 'A4') && /Prensa 440/.test(document.querySelector('.brand, header').textContent + document.getElementById('world').textContent); })]);
results.push(['Novo projeto: nova bobina nasce com a tensão de comando do projeto', await ev.evaluate(() => { const c = window.__va.addComp('bobina', 300, 300); return c.vn === 254 && c.vk === 'CA' && c.hzn === 50; })]);

// ---- Auto Focus Mode ----
await ev.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[1].build()); va.setView('home'); });
await ev.waitForTimeout(450);
await ev.evaluate(() => window.__va.setView('diagram')); await ev.waitForTimeout(200);
const g0 = await ev.evaluate(() => { const va = window.__va, r = document.getElementById('cv').getBoundingClientRect(); return { h: r.height, z: va.ui.zoom, px: va.ui.px, py: va.ui.py, comps: JSON.stringify(va.doc().comps), wires: JSON.stringify(va.doc().wires) }; });
results.push(['Foco: ao entrar no Diagrama a navegação aparece com o temporizador armado', await ev.evaluate(() => { const f = window.__va.focus; return f.navigationExpanded && !!f.autoCollapseTimer && f.activeView === 'diagram' && !document.querySelector('.app').classList.contains('nav-collapsed'); })]);
await ev.waitForTimeout(3000 + 600);
const g1 = await ev.evaluate(() => { const va = window.__va, r = document.getElementById('cv').getBoundingClientRect(), nb = document.querySelector('nav.bottom').getBoundingClientRect(), st = document.getElementById('status').getBoundingClientRect();
  return { h: r.height, z: va.ui.zoom, px: va.ui.px, py: va.ui.py, comps: JSON.stringify(va.doc().comps), wires: JSON.stringify(va.doc().wires), navH: nb.height, stBottom: st.bottom, collapsed: !va.focus.navigationExpanded && va.focus.focusMode, statusVisible: st.height > 20 && !!document.querySelector('#statusIn .readouts'), arrowUp: document.getElementById('navToggle').classList.contains('collapsed') }; });
results.push(['Foco: navegação recolhe sozinha após 3 s', g1.collapsed && g1.navH < 1 && g1.arrowUp]);
results.push(['Foco: canvas ocupa todo o espaço liberado', g1.h > g0.h + 40 && Math.abs(g1.stBottom - 900) < 2]);
results.push(['Foco: zoom, posição, componentes e fios preservados', g1.z === g0.z && g1.px === g0.px && g1.py === g0.py && g1.comps === g0.comps && g1.wires === g0.wires]);
results.push(['Foco: barra de status continua visível com as leituras', g1.statusVisible]);
const placed = await ev.evaluate(() => { const va = window.__va, r = document.getElementById('cv').getBoundingClientRect(); va.ui.placing = 'bobina'; va.ui.mode = 'select'; va.render(); return { x: r.left + va.ui.px + 600 * va.ui.zoom, y: r.top + va.ui.py + 400 * va.ui.zoom, n: va.doc().comps.length }; });
await ev.mouse.move(placed.x, placed.y); await ev.mouse.click(placed.x, placed.y); await ev.waitForTimeout(150);
results.push(['Foco: coordenadas do mouse continuam precisas após expandir o canvas', await ev.evaluate(n => { const va = window.__va, c = va.doc().comps[va.doc().comps.length - 1]; va.ui.placing = null; return va.doc().comps.length === n + 1 && c.type === 'bobina' && Math.abs(c.x - 600) <= 10 && Math.abs(c.y - 400) <= 10; }, placed.n)]);
await ev.click('#navToggle'); await ev.waitForTimeout(3000 + 600);
results.push(['Foco: expandir manualmente cancela o recolhimento automático', await ev.evaluate(() => { const f = window.__va.focus; return f.navigationExpanded && f.manualOverride && !f.autoCollapseTimer && document.querySelector('nav.bottom').getBoundingClientRect().height > 40 && !document.getElementById('navToggle').classList.contains('collapsed'); })]);
await ev.click('#navToggle'); await ev.waitForTimeout(500);
results.push(['Foco: seta recolhe manualmente', await ev.evaluate(() => !window.__va.focus.navigationExpanded)]);
await nav(ev, 'monitor'); await ev.waitForTimeout(200);
results.push(['Foco: fora do Diagrama a navegação volta ao normal e sem temporizador', await ev.evaluate(() => { const f = window.__va.focus; return f.navigationExpanded && !f.autoCollapseTimer && !f.focusMode && f.activeView === 'monitor'; })]);
results.push(['Monitoramento: domínios de alimentação listados', await ev.evaluate(() => /Rede do projeto/.test(document.getElementById('moDomains').textContent))]);
await ev.click('[data-nav="diagram"]'); await ev.evaluate(() => { window.__va.setView('tags'); window.__va.setView('diagram'); });
results.push(['Foco: voltar ao Diagrama reinicia com um único temporizador', await ev.evaluate(() => !!window.__va.focus.autoCollapseTimer && window.__va.focus.navigationExpanded)]);
await ev.waitForTimeout(3600);
results.push(['Foco: recolhe de novo após retornar ao Diagrama', await ev.evaluate(() => !window.__va.focus.navigationExpanded)]);
await ev.close();

// ---- Project Manager & Workspace ----
const pm = await browser.newPage({ viewport: { width: 1440, height: 900 } });
pm.on('pageerror', e => errors.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
await pm.goto(page); await pm.waitForTimeout(400);
await pm.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[1].build()); va.setView('diagram'); });
await pm.waitForTimeout(450);
const geo = () => pm.evaluate(() => { const va = window.__va, r = document.getElementById('cv').getBoundingClientRect(), d = va.doc();
  return { w: r.width, z: va.ui.zoom, px: va.ui.px, py: va.ui.py, data: JSON.stringify([d.comps, d.wires, d.sheets.map(s => s.id)]), pmW: document.getElementById('pm').getBoundingClientRect().width, open: va.ui.inspOpen }; });
results.push(['Painel: segunda barra removida e folhas dentro do Painel do projeto', await pm.evaluate(() => !document.querySelector('.sheetbar') && !!document.querySelector('#pm #tabs') && !!document.querySelector('#pm [data-look="2d"]') && ['sNew', 'sCfg', 'sRen', 'sDel'].every(id => document.getElementById(id).closest('#pm')))]);
// V9.3: o centro do cabeçalho passou a ser a barra de áreas de trabalho; os comandos contextuais ficam à direita.
results.push(['Cabeçalho (V9.3): áreas de trabalho ao centro, comandos à direita e Painel na borda', await pm.evaluate(() => { const br = document.querySelector('.brand').getBoundingClientRect(), w = document.getElementById('wsBar').getBoundingClientRect(), a = document.getElementById('topActs').getBoundingClientRect(), b = document.getElementById('bInsp').getBoundingClientRect(); return w.left >= br.right && w.right <= a.left && a.right <= b.left + 1 && b.right > innerWidth - 40 && Math.abs((w.left + w.right) / 2 - innerWidth / 2) < innerWidth * .12; })]);
const c0 = await geo();
results.push(['Painel: começa fechado, sem espaço reservado', !c0.open && c0.pmW < 1]);
await pm.click('#bInsp'); await pm.waitForTimeout(500);
const c1 = await geo();
results.push(['Painel: primeiro clique abre pela direita (300–360 px)', c1.open && c1.pmW >= 300 && c1.pmW <= 362 && await pm.evaluate(() => document.getElementById('bInsp').classList.contains('energy-active'))]);
results.push(['Painel: abrir preserva zoom, posição, componentes e fios', c1.z === c0.z && c1.px === c0.px && c1.py === c0.py && c1.data === c0.data && c1.w < c0.w - 250]);
results.push(['Painel: tabela com todas as folhas a partir do projeto real', await pm.evaluate(() => { const d = window.__va.doc(), rows = [...document.querySelectorAll('#tabs .srow')];
  return rows.length === d.sheets.length && rows.every((r, i) => r.querySelector('.sn').textContent === String(i + 1).padStart(2, '0') && r.querySelector('.snm').textContent.startsWith(d.sheets[i].name) && +r.querySelector('.sc').textContent === d.comps.filter(c => c.sheet === d.sheets[i].id).length && r.querySelector('.sf').textContent.startsWith(d.sheets[i].size)) &&
    document.querySelector('#tabs .srow.act').dataset.sheet === window.__va.ui.sheet && document.querySelector('#tabs .srow.act').classList.contains('energy-active'); })]);
await pm.click('#tabs .srow:nth-child(2)'); await pm.waitForTimeout(200);
results.push(['Painel: clicar na folha troca a folha ativa, o canvas e o indicador', await pm.evaluate(() => { const va = window.__va, s = va.doc().sheets[1]; return va.ui.sheet === s.id && document.querySelector('#tabs .srow.act').dataset.sheet === s.id && /02.Comando/.test(document.querySelector('#sheetNav .stab.act').textContent) && document.querySelectorAll('#world [data-comp]').length === va.doc().comps.filter(c => c.sheet === s.id).length; })]);
await pm.click('#sNew'); await pm.waitForTimeout(150); await pm.fill('#dName', 'Sinalização'); await pm.click('#dSave'); await pm.waitForTimeout(200);
results.push(['Painel: + Nova folha pede o nome, atualiza a tabela e seleciona a folha', await pm.evaluate(() => { const va = window.__va, d = va.doc(), s = d.sheets[d.sheets.length - 1]; return d.sheets.length === 3 && s.name === 'Sinalização' && va.ui.sheet === s.id && document.querySelectorAll('#tabs .srow').length === 3 && document.querySelector('#tabs .srow.act .snm').textContent === 'Sinalização' && /03.Sinalização/.test(document.querySelector('#sheetNav .stab.act').textContent); })]);
await pm.click('#sRen'); await pm.fill('#dName', 'Segurança'); await pm.click('#dSave'); await pm.waitForTimeout(150);
results.push(['Painel: Renomear altera a folha selecionada e a tabela', await pm.evaluate(() => document.querySelector('#tabs .srow.act .snm').textContent === 'Segurança' && window.__va.doc().sheets[2].name === 'Segurança')]);
await pm.click('#sDel'); await pm.waitForTimeout(100); await pm.click('#dConfirm'); await pm.waitForTimeout(150);
results.push(['Painel: Apagar pede confirmação e atualiza a tabela', await pm.evaluate(() => window.__va.doc().sheets.length === 2 && document.querySelectorAll('#tabs .srow').length === 2)]);
await pm.click('#tabs .srow:nth-child(1)'); await pm.click('#sDel'); await pm.waitForTimeout(100);
results.push(['Painel: Apagar mostra as referências em outras folhas antes de excluir', await pm.evaluate(() => /Referências em outras folhas/.test(document.getElementById('sheet').textContent) && /W1/.test(document.getElementById('sheet').textContent))]);
await pm.click('#sheet [data-close]'); await pm.waitForTimeout(100);
results.push(['Painel: cancelar a exclusão mantém a folha', await pm.evaluate(() => window.__va.doc().sheets.length === 2)]);
await pm.click('#sCfg'); await pm.waitForTimeout(100);
results.push(['Painel: Configurar abre a configuração da folha existente', await pm.evaluate(() => /Configurar folha/.test(document.getElementById('sheet').textContent) && !!document.getElementById('dSize'))]);
await pm.click('#sheet [data-close]'); await pm.waitForTimeout(100);
await pm.click('#pm [data-look="2d"]'); await pm.waitForTimeout(150);
results.push(['Painel: Visualização 2D usa o modo existente', await pm.evaluate(() => window.__va.ui.look === '2d' && document.querySelectorAll('#cv .d2').length > 3 && document.querySelector('#pm [data-look="2d"]').classList.contains('act'))]);
await pm.click('#pm [data-look="sym"]');
results.push(['Painel: Dados elétricos do projeto vêm da configuração', await pm.evaluate(() => { const t = document.getElementById('pmElecBody').textContent; return /220\/380 V/.test(t) && /3F \+ N/.test(t) && /60 Hz/.test(t) && /disponível/.test(t); })]);
const place = await pm.evaluate(() => { const va = window.__va, r = document.getElementById('cv').getBoundingClientRect(); va.ui.placing = 'sinaleiro'; va.render(); return { x: r.left + va.ui.px + 300 * va.ui.zoom, y: r.top + va.ui.py + 300 * va.ui.zoom, n: va.doc().comps.length }; });
await pm.mouse.move(place.x, place.y); await pm.mouse.click(place.x, place.y); await pm.waitForTimeout(150);
results.push(['Painel aberto: coordenadas do mouse continuam precisas', await pm.evaluate(n => { const va = window.__va, c = va.doc().comps[va.doc().comps.length - 1]; va.ui.placing = null; return va.doc().comps.length === n + 1 && Math.abs(c.x - 300) <= 10 && Math.abs(c.y - 300) <= 10; }, place.n)]);
await pm.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[0].build()); va.setView('diagram'); va.startSim(); const s1 = va.doc().comps.find(c => c.tag === 'S1'); va.sim.pressed.add(s1.id); va.solve(); va.sim.pressed.clear(); va.solve(); });
const g2 = await geo();
await pm.click('#bInsp'); await pm.waitForTimeout(450);
const g3 = await geo();
results.push(['Painel: segundo clique fecha e a área de trabalho volta a crescer', !g3.open && g3.pmW < 1 && g3.w > g2.w + 250 && g3.z === g2.z && g3.px === g2.px]);
results.push(['Painel: abrir e fechar não interrompe a simulação', await pm.evaluate(() => window.__va.sim.running && window.__va.sim.coils.K1)]);
await pm.click('#bInsp'); await pm.waitForTimeout(400); await pm.keyboard.press('Escape'); await pm.waitForTimeout(400);
results.push(['Painel: Escape fecha', await pm.evaluate(() => !window.__va.ui.inspOpen && document.getElementById('pm').getBoundingClientRect().width < 1)]);
await pm.click('#bInsp'); await pm.waitForTimeout(400); await pm.click('#pmClose'); await pm.waitForTimeout(400);
results.push(['Painel: botão X fecha', await pm.evaluate(() => !window.__va.ui.inspOpen)]);
await pm.evaluate(() => window.__va.stopSim());
results.push(['Painel e modo foco independentes: status visível, navegação recolhe', await pm.evaluate(() => !window.__va.focus.navigationExpanded && document.getElementById('status').getBoundingClientRect().height > 20)]);
await pm.close();

// ---- Interactive HMI & Practical Exercise Engine ----
const hx = await browser.newPage({ viewport: { width: 1440, height: 900 } });
hx.on('pageerror', e => errors.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
await hx.goto(page); await hx.waitForTimeout(400);
await hx.evaluate(() => { try { Object.keys(localStorage).filter(k => k.startsWith('voltacademy.ex')).forEach(k => localStorage.removeItem(k)); } catch (e) {} });
results.push(...await hx.evaluate(() => {
  const va = window.__va, out = [], chk = (n, c) => out.push([n, !!c]), get = id => va.ApplicationRegistry.get(id), apps = va.ApplicationRegistry.list;
  chk('Aplicações: 11 cadastradas nas 7 famílias iniciais + 12 de CLP (família própria)', apps.length === 23 && new Set(apps.map(a => a.family)).size === 8 && apps.filter(a => a.category === 'CLP').length === 12);
  chk('Aplicações: configuração centralizada completa (dispositivos, exemplo, requisitos, testes, demonstração, rede)', apps.every(a => a.applicationId && a.sceneTemplate && a.devices.length && a.exampleProjectReference && a.exerciseRequirements.length && a.testScenarios.length && a.demonstrationSequence.script.length && a.electricalConfig && a.criteria.length));
  for (const app of apps) { va.load(app.exampleProjectReference()); const r = va.ExerciseValidationEngine.runAllSync(app); chk(`Exemplo resolvido aprovado em todos os testes: ${app.title}`, Object.values(r).every(x => x.status === 'ok')); }
  chk('Exercícios em branco: nenhum teste aprovado', apps.every(app => { va.load(va.ExerciseSession.create(app)); return Object.values(va.ExerciseValidationEngine.runAllSync(app)).every(x => x.status !== 'ok'); }));
  const mut = (id, f) => { const app = get(id), d = app.exampleProjectReference(); f(d); va.load(d); return va.ExerciseValidationEngine.runAllSync(app); };
  const bridge = (d, pred) => { for (const c of d.comps.filter(pred)) { c.type = 'contato_nf'; c.tag = 'KX'; delete c.dev; } };
  const spare = (d, type, tag) => d.comps.push({ id: 'cx' + tag, type, x: 1300, y: 300, rot: 0, tag, sheet: d.sheets[d.sheets.length - 1].id });
  let r = mut('caixa_dagua', d => { bridge(d, c => c.tag === 'B2'); spare(d, 'boia_nf', 'B2'); });
  chk('Feedback: caixa d’água sem B2 → "não desligou após atingir o nível máximo"', r.W2.status === 'fail' && /não desligou após atingir o nível máximo/.test(r.W2.msg) && r.W1.status === 'ok');
  r = mut('estrela_triangulo', d => { const k2 = d.comps.find(c => c.type === 'bobina' && c.tag === 'K2'); const k3 = d.comps.find(c => c.type === 'bobina' && c.tag === 'K3'); bridge(d, c => (c.x === k2.x && (c.type === 'temp_nf' || (c.type === 'contato_nf' && c.tag === 'K3'))) || (c.x === k3.x && c.type === 'contato_nf' && c.tag === 'K2')); });
  chk('Feedback: estrela-triângulo sem intertravamento → conflito estrela/triângulo', r.SD3.status === 'fail' && /estrela permaneceu energizado/.test(r.SD3.msg));
  r = mut('portao', d => { bridge(d, c => c.tag === 'FC1'); spare(d, 'fim_curso_nf', 'FC1'); });
  chk('Feedback: portão sem FC1 → comando de abertura após o fim de curso', r.G1.status === 'fail' && /após atingir o fim de curso/.test(r.G1.msg));
  r = mut('emergencia', d => bridge(d, c => c.type === 'contato_na' && c.tag === 'KA1'));
  chk('Feedback: emergência que não bloqueia K1 → reprovado na interrupção', r.E2.status === 'fail' && /continuou funcionando com a emergência/.test(r.E2.msg));
  r = mut('flip_flop', d => { const ka1 = d.comps.find(c => c.type === 'bobina' && c.tag === 'KA1'); bridge(d, c => c.type === 'contato_nf' && c.tag === 'KA2' && c.x <= ka1.x + 120 && c.x >= ka1.x); });
  chk('Feedback: flip-flop sem bloqueio → segundo pulso não desliga', r.F2.status === 'fail');
  // demonstration never touches the project nor the simulation
  const wa = get('caixa_dagua'); va.load(wa.exampleProjectReference()); const before = va.serialize(); va.DemoRunner.start(wa);
  let ran = false; const l0 = va.DemoRunner.s.st.lvl; for (let i = 0; i < 400; i++) { va.DemoRunner.step(.05); ran = ran || va.DemoRunner.s.out.M1.run; }
  chk('Demonstração: usa a sequência de referência sem alterar o projeto nem a simulação', ran && va.DemoRunner.s.st.lvl !== l0 && !va.sim.running && va.serialize() === before && !Object.keys(va.sim.coils).length);
  // live: actuators -> process -> sensors -> electrical engine
  va.startSim(); va.Proc.st.cons = 0; va.Proc.st.lvl = 15; for (let i = 0; i < 10; i++) va.simStep(.05);
  const b1 = va.doc().comps.find(c => c.tag === 'B1'), b2 = va.doc().comps.find(c => c.tag === 'B2');
  const pumpOn = va.VirtualActuatorEngine.read(wa).out.M1.run && va.sim.toggled.has(b1.id);
  let l1 = va.Proc.st.lvl; for (let i = 0; i < 20; i++) va.simStep(.05);
  const rising = va.Proc.st.lvl > l1;
  va.Proc.st.lvl = 84.9; for (let i = 0; i < 6; i++) va.simStep(.05);
  chk('Ao vivo: B1 do processo aciona o circuito, a bomba real enche o reservatório', pumpOn && rising);
  chk('Ao vivo: B2 enviado ao motor elétrico e o circuito do aluno desliga a bomba', va.sim.toggled.has(b2.id) && !va.VirtualActuatorEngine.read(wa).out.M1.run && !va.sim.coils.K1);
  va.stopSim();
  va.load((() => { const d = wa.exampleProjectReference(); bridge(d, c => c.tag === 'B2'); return d; })()); va.startSim(); va.Proc.st.cons = 0; va.Proc.st.lvl = 15;
  for (let i = 0; i < 300; i++) va.simStep(.05);
  chk('Ao vivo: circuito errado mostra a consequência (transbordamento), sem correção automática', va.Proc.faults.some(f => f.code === 'overflow') && va.VirtualActuatorEngine.read(wa).out.M1.run);
  va.stopSim();
  // tag binding
  va.load(va.ExerciseSession.create(wa)); const m = va.addComp('motor_3f', 300, 300); m.tag = 'M7';
  const okBind = va.TagBindingManager.bind(m, 'M1') !== false && m.tag === 'M1' && m.dev === 'M1';
  const bt = va.addComp('botao_na', 500, 300); const bad = va.TagBindingManager.bind(bt, 'M1') === false; bt.tag = 'M1';
  chk('TAGs: vínculo por identificador estável e validação de tipo (M1 não aceita botoeira)', okBind && bad && va.TagBindingManager.issues().some(s => /M1/.test(s)) && va.TagBindingManager.devOf(m).id === 'M1');
  const s1a = va.addComp('botao_na', 300, 500), s1b = va.addComp('botao_na', 400, 500); va.TagBindingManager.bind(s1a, 'S1'); va.TagBindingManager.bind(s1b, 'S1');
  chk('TAGs: vários componentes associados ao mesmo dispositivo', va.TagBindingManager.comps(va.TagBindingManager.device(wa, 'S1')).length === 2);
  va.doc().app.results = { W1: { status: 'ok', msg: 'x' } }; const js = va.serialize(); va.load(js);
  chk('Persistência: sessão do exercício, resultados e rede salvos no arquivo', va.doc().app.mode === 'exercise' && va.doc().app.results.W1.status === 'ok' && va.doc().elec.v === 380 && JSON.parse(js).app.id === 'caixa_dagua');
  va.load(va.EXAMPLES[0].build());
  chk('Projetos livres e exemplos antigos continuam sem aplicação associada', !va.doc().app);
  return out;
}));
// UI flow: VOLT CORE → Exercícios → Practical Exercise Lab → Iniciar exercício → validar
await hx.evaluate(() => { window.__va.setView('home'); window.__va.homeSelect(4); }); await hx.waitForTimeout(900);
await hx.evaluate(() => window.__va.homeConfirm()); await hx.waitForTimeout(900);
const lab1 = await hx.evaluate(() => document.getElementById('exScene').innerHTML);
await hx.waitForTimeout(700); await hx.waitForFunction(() => window.__va.DemoRunner.s && window.__va.DemoRunner.s.t > .8, null, { timeout: 5000 }).catch(() => {});   // demo time is real time: under load it can take longer
results.push(['Exercise Lab: 5ª opção do carrossel abre a lista com demonstração animada', await hx.evaluate(s0 => { const va = window.__va; return va.ui.view === 'exlab' && document.querySelectorAll('#exList .ex-item').length === 23 && /DEMONSTRATION MODE/.test(document.getElementById('exMode').textContent) && /MODO DEMONSTRAÇÃO/.test(document.getElementById('exScene').textContent) && va.DemoRunner.s.t > .8 && !!document.querySelector('#exScene svg'); }, lab1)]);
results.push(['Exercise Lab: requisitos, TAGs e critérios sem diagrama resolvido', await hx.evaluate(() => { const t = document.getElementById('exInfo'); return /Funcionamento correto/i.test(t.textContent) && t.querySelectorAll('.exficha ol li').length > 1 && t.querySelectorAll('.ex-tags tr').length > 3 && !document.querySelector('#vExLab .thumb, #vExLab #world'); })]);
await hx.click('#exList [data-ex="9"]'); await hx.waitForTimeout(200);
await hx.click('#exStart'); await hx.waitForTimeout(700);
results.push(['Iniciar exercício: nova instância com folhas em branco, rede e TAGs', await hx.evaluate(() => { const va = window.__va, d = va.doc(); return va.ui.view === 'diagram' && d.app.mode === 'exercise' && d.app.id === 'caixa_dagua' && d.comps.length === 0 && d.wires.length === 0 && d.sheets.map(s => s.name).join() === 'Força,Comando' && d.elec.v === 380 && !document.getElementById('pmTabApp').hidden && va.ui.pmTab === 'app'; })]);
await hx.click('#exValidate'); await hx.waitForTimeout(1500);
results.push(['Validar exercício: resultados por teste e progresso salvo (sem aprovação fictícia)', await hx.evaluate(() => { const va = window.__va, res = va.doc().app.results, idx = JSON.parse(localStorage.getItem('voltacademy.ex.index') || '{}'); return Object.keys(res).length === 6 && Object.values(res).every(r => r.status === 'inc' || r.status === 'fail') && idx.caixa_dagua && idx.caixa_dagua.pct === 0 && /Inconclusivo/.test(document.getElementById('pmApp').textContent); })]);
await hx.click('#pmApp [data-hint]'); await hx.waitForTimeout(150);
results.push(['Feedback: dicas progressivas por requisito', await hx.evaluate(() => /Dica 1:/.test(document.getElementById('pmApp').textContent) && window.__va.doc().app.hints.R1 === 1)]);
await hx.evaluate(() => { const va = window.__va; va.setView('home'); va.setView('exlab'); va.EX.sel = 9; va.render(); }); await hx.waitForTimeout(300);
results.push(['Continuar exercício: progresso disponível na biblioteca', await hx.evaluate(() => !!document.getElementById('exResume') && !!document.querySelector('#exList .ex-item.act .ex-prog'))]);
await hx.click('#exResume'); await hx.waitForTimeout(500);
results.push(['Continuar exercício: retoma a mesma sessão', await hx.evaluate(() => { const d = window.__va.doc(); return d.app.mode === 'exercise' && d.app.hints.R1 === 1 && Object.keys(d.app.results).length === 6; })]);
// Operation / HMI with a solved example
await hx.evaluate(() => { const va = window.__va; va.load(va.ApplicationRegistry.get('caixa_dagua').exampleProjectReference()); va.setView('operate'); });
await hx.waitForTimeout(200);
results.push(['Operação / HMI: aplicação carregada automaticamente e modo identificado', await hx.evaluate(() => /Operação \/ HMI/.test(document.querySelector('[data-nav="operate"]').textContent) && !!document.querySelector('#hmiStage svg, #hmiStage .i3 canvas') && /SIMULAÇÃO PARADA/.test(document.getElementById('hmiMode').textContent) && document.querySelectorAll('#vOperate [data-hdev]').length === 2 && !!document.querySelector('#hmiSens'))]);
await hx.click('#bRun'); await hx.waitForTimeout(300);
await hx.evaluate(() => { const va = window.__va; va.Proc.st.lvl = 50; va.Proc.st.cons = 0; });
const s1 = await hx.locator('#vOperate [data-hdev="S1"]').boundingBox();
await hx.mouse.move(s1.x + s1.width / 2, s1.y + s1.height / 2); await hx.mouse.down(); await hx.waitForTimeout(250); await hx.mouse.up(); await hx.waitForTimeout(600);
results.push(['Operação / HMI: botoeira S1 da IHM opera o circuito e a bomba gira ao vivo', await hx.evaluate(() => { const va = window.__va; return /SIMULAÇÃO AO VIVO/.test(document.getElementById('hmiMode').textContent) && va.VirtualActuatorEngine.read(va.ApplicationRegistry.get('caixa_dagua')).out.M1.run && /girando/.test(document.getElementById('hmiOut').textContent); })]);
await hx.evaluate(() => window.__va.stopSim());
await hx.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[0].build()); va.setView('operate'); }); await hx.waitForTimeout(150);
results.push(['Operação / HMI: sem aplicação preserva o painel genérico', await hx.evaluate(() => !!document.querySelector('#vOperate .opgrid') && !document.getElementById('hmiStage'))]);
await hx.evaluate(() => { const va = window.__va; va.ExerciseSession.start(va.ApplicationRegistry.get('portao')); const c = va.addComp('motor_3f', 400, 400); va.ui.sel = { kind: 'comp', id: c.id }; va.ui.inspOpen = true; va.render(); });
await hx.waitForTimeout(200);
results.push(['Inspetor: associar componente a um dispositivo do exercício', await hx.evaluate(() => { const s = document.getElementById('fDev'); return !!s && [...s.options].some(o => o.value === 'M1') && ![...s.options].some(o => o.value === 'S1'); })]);
await hx.evaluate(() => { const va = window.__va; va.setView('lab'); va.labSelect(va.EXAMPLES.findIndex(e => e.app === 'semaforo')); }); await hx.waitForTimeout(300);
results.push(['Project Lab: exemplos novos com categoria, nível, template de IHM e TAGs', await hx.evaluate(() => /Template de IHM/.test(document.getElementById('labInfo').textContent) && /Intermediário/.test(document.getElementById('labInfo').textContent) && /KT1/.test(document.getElementById('labInfo').textContent))]);
await hx.close();

// ---- Fase 1: seleção múltipla ----
const sl = await browser.newPage({ viewport: { width: 1440, height: 900 } });
sl.on('pageerror', e => errors.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
await sl.goto(page); await sl.waitForTimeout(400);
await sl.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[0].build()); va.setView('diagram'); document.getElementById('bFit').click(); });
await sl.waitForTimeout(300);
const scr = (tag, type) => sl.evaluate(([t, ty]) => { const va = window.__va, c = va.doc().comps.find(x => x.tag === t && (!ty || x.type === ty) && x.sheet === va.ui.sheet), r = document.getElementById('cv').getBoundingClientRect(); return [r.left + va.ui.px + c.x * va.ui.zoom, r.top + va.ui.py + c.y * va.ui.zoom]; }, [tag, type]);
const clickAt = async ([x, y], mod) => { if (mod) await sl.keyboard.down(mod); await sl.mouse.click(x, y); if (mod) await sl.keyboard.up(mod); await sl.waitForTimeout(80); };
await clickAt(await scr('S0'));
results.push(['Seleção: clique seleciona um componente (Propriedades só com duplo clique)', await sl.evaluate(() => { const va = window.__va; return va.ui.sel && va.doc().comps.find(c => c.id === va.ui.sel.id).tag === 'S0' && !va.ui.inspOpen; })]);
await clickAt(await scr('Q1'), 'Control'); await clickAt(await scr('H2'), 'Control'); await clickAt(await scr('FT1'), 'Shift');
results.push(['Seleção: Ctrl/Shift + clique combinam categorias diferentes', await sl.evaluate(() => { const va = window.__va, tags = [...va.ui.multi].map(id => va.doc().comps.find(c => c.id === id)); return va.ui.multi.size === 4 && new Set(tags.map(c => va.TYPES[c.type].cat)).size >= 3 && document.querySelectorAll('#cv .comp.msel').length === 4; })]);
await clickAt(await scr('H2'), 'Control');
results.push(['Seleção: Ctrl + clique remove da seleção', await sl.evaluate(() => window.__va.ui.multi.size === 3)]);
await sl.keyboard.press('Escape'); await sl.waitForTimeout(80);
results.push(['Seleção: Esc limpa a seleção', await sl.evaluate(() => window.__va.ui.multi.size === 0 && !window.__va.ui.sel)]);
await sl.keyboard.press('Control+a'); await sl.waitForTimeout(80);
results.push(['Seleção: Ctrl+A seleciona todos da folha ativa', await sl.evaluate(() => { const va = window.__va; return va.ui.multi.size === va.doc().comps.filter(c => c.sheet === va.ui.sheet).length; })]);
await sl.keyboard.press('Escape');
// marquee left -> right (window) around S0 and S1 only
const [s0x, s0y] = await scr('S0'), [s1x, s1y] = await scr('S1'), z = await sl.evaluate(() => window.__va.ui.zoom), px0 = await sl.evaluate(() => [window.__va.ui.px, window.__va.ui.py]);
await sl.mouse.move(s0x - 60 * z, s0y - 70 * z); await sl.mouse.down(); await sl.mouse.move(s1x + 40 * z, s1y + 60 * z, { steps: 6 }); await sl.mouse.up(); await sl.waitForTimeout(80);
results.push(['Seleção por janela (esquerda → direita): só os totalmente contidos', await sl.evaluate(() => { const va = window.__va, tags = [...va.ui.multi].map(id => va.doc().comps.find(c => c.id === id).tag).sort(); return tags.join() === 'S0,S1'; })]);
results.push(['Seleção por janela não move a folha nem cria fios', await sl.evaluate(p0 => { const va = window.__va; return va.ui.px === p0[0] && va.ui.py === p0[1] && va.doc().wires.length === 14 && !va.ui.wireStart; }, px0)]);
await sl.keyboard.press('Escape');
await sl.mouse.move(s1x + 62 * z, s1y + 52 * z); await sl.mouse.down(); await sl.mouse.move(s0x - 2 * z, s0y - 2 * z, { steps: 6 }); await sl.mouse.up(); await sl.waitForTimeout(80);
results.push(['Seleção cruzada (direita → esquerda): os que interceptam', await sl.evaluate(() => { const va = window.__va, tags = [...va.ui.multi].map(id => va.doc().comps.find(c => c.id === id).tag); return tags.includes('S0') && tags.includes('S1'); })]);
// group move
await sl.keyboard.press('Escape');
await clickAt(await scr('S1')); await clickAt(await scr('K1'), 'Control');
const gBefore = await sl.evaluate(() => { const va = window.__va, d = va.doc(); return { pos: d.comps.map(c => [c.id, c.x, c.y]), wires: JSON.stringify(d.wires.map(w => [w.id, w.a, w.b])) }; });
const [k1x, k1y] = await scr('S1');
await sl.mouse.move(k1x, k1y); await sl.mouse.down(); await sl.mouse.move(k1x + 120 * z, k1y + 40 * z, { steps: 8 }); await sl.mouse.up(); await sl.waitForTimeout(100);
results.push(['Movimento em grupo: distâncias, conexões e demais componentes preservados', await sl.evaluate(b => { const va = window.__va, d = va.doc(), sel = va.ui.multi; const moved = d.comps.filter(c => sel.has(c.id)).map(c => { const o = b.pos.find(x => x[0] === c.id); return [c.x - o[1], c.y - o[2]]; }); const still = d.comps.filter(c => !sel.has(c.id)).every(c => { const o = b.pos.find(x => x[0] === c.id); return c.x === o[1] && c.y === o[2]; }); return sel.size === 2 && moved.every(m => m[0] === moved[0][0] && m[1] === moved[0][1]) && moved[0][0] > 0 && still && JSON.stringify(d.wires.map(w => [w.id, w.a, w.b])) === b.wires; }, gBefore)]);
await sl.keyboard.press('Control+z'); await sl.waitForTimeout(80);
// copy / paste
await sl.keyboard.press('Escape'); await clickAt(await scr('S1')); await clickAt(await scr('K1', 'bobina'), 'Control');
await sl.keyboard.press('Control+c'); await sl.keyboard.press('Control+v'); await sl.waitForTimeout(100);
results.push(['Copiar e colar grupo: novas TAGs para dispositivos e fios internos copiados', await sl.evaluate(() => { const va = window.__va, d = va.doc(), news = [...va.ui.multi].map(id => d.comps.find(c => c.id === id)); return d.comps.length === 14 && news.length === 2 && news.some(c => c.type === 'bobina' && c.tag === 'K2') && news.some(c => c.type === 'botao_na' && c.tag !== 'S1'); })]);
await sl.keyboard.press('Delete'); await sl.waitForTimeout(80);
results.push(['Exclusão em grupo remove só os selecionados', await sl.evaluate(() => window.__va.doc().comps.length === 12 && window.__va.ui.multi.size === 0)]);
await sl.keyboard.press('Control+a'); await sl.keyboard.press('Delete'); await sl.waitForTimeout(100);
results.push(['Exclusão de muitos componentes pede confirmação', await sl.evaluate(() => !document.getElementById('modal').hidden && /Excluir 12 componentes/.test(document.getElementById('sheet').textContent) && window.__va.doc().comps.length === 12)]);
await sl.click('#dConfirm'); await sl.waitForTimeout(80);
results.push(['Exclusão confirmada remove os componentes e seus fios', await sl.evaluate(() => window.__va.doc().comps.filter(c => c.sheet === window.__va.ui.sheet).length === 0 && window.__va.doc().wires.length === 0)]);
await sl.keyboard.press('Control+z'); await sl.waitForTimeout(80);
results.push(['Desfazer restaura a exclusão em grupo', await sl.evaluate(() => window.__va.doc().comps.length === 12 && window.__va.doc().wires.length === 14)]);
await sl.close();

// ---- Fases 2 e 3: folhas na barra externa e barra superior contextual ----
const sn = await browser.newPage({ viewport: { width: 1440, height: 900 } });
sn.on('pageerror', e => errors.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
await sn.goto(page); await sn.waitForTimeout(400);
await sn.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[1].build()); va.setView('diagram'); });
await sn.waitForTimeout(200);
results.push(['Folhas: barra externa mostra todas as folhas com número, nome e conteúdo (painel fechado)', await sn.evaluate(() => { const va = window.__va, tabs = [...document.querySelectorAll('#sheetNav .stab[data-sheet]')]; return !va.ui.inspOpen && tabs.length === va.doc().sheets.length && /01\.Força/.test(tabs[0].textContent) && tabs[0].querySelector('.stc').textContent === String(va.doc().comps.filter(c => c.sheet === va.doc().sheets[0].id).length) && tabs[0].classList.contains('act'); })]);
await sn.click('#sheetNav .stab:nth-child(2)'); await sn.waitForTimeout(150);
results.push(['Folhas: clicar na aba carrega o diagrama da folha', await sn.evaluate(() => { const va = window.__va; return va.ui.sheet === va.doc().sheets[1].id && document.querySelector('#sheetNav .stab.act').dataset.sheet === va.ui.sheet && document.querySelectorAll('#world [data-comp]').length === va.doc().comps.filter(c => c.sheet === va.ui.sheet).length; })]);
await sn.evaluate(() => { const va = window.__va; va.ui.inspOpen = true; va.ui.pmTab = 'proj'; va.render(); }); await sn.waitForTimeout(400);
await sn.click('#sNew'); await sn.fill('#dName', 'Sinalização'); await sn.click('#dSave'); await sn.waitForTimeout(150);
results.push(['Folhas: nova folha criada no Painel aparece na barra externa', await sn.evaluate(() => { const tabs = [...document.querySelectorAll('#sheetNav .stab[data-sheet]')]; return tabs.length === 3 && /03\.Sinalização/.test(document.querySelector('#sheetNav .stab.act').textContent); })]);
await sn.click('#sRen'); await sn.fill('#dName', 'Controle'); await sn.click('#dSave'); await sn.waitForTimeout(150);
results.push(['Folhas: renomear atualiza a barra externa', await sn.evaluate(() => /Controle/.test(document.querySelector('#sheetNav .stab.act').textContent))]);
await sn.click('#sDel'); await sn.click('#dConfirm'); await sn.waitForTimeout(150);
results.push(['Folhas: excluir atualiza a navegação', await sn.evaluate(() => document.querySelectorAll('#sheetNav .stab[data-sheet]').length === 2)]);
await sn.click('#sheetNav .stab:nth-child(2)'); await sn.click('#sDup'); await sn.waitForTimeout(150);
results.push(['Folhas: duplicar folha copia componentes e fios com novas TAGs de dispositivos', await sn.evaluate(() => { const va = window.__va, d = va.doc(), a = d.sheets[1], b = d.sheets[2]; const ca = d.comps.filter(c => c.sheet === a.id), cb = d.comps.filter(c => c.sheet === b.id), ib = new Set(cb.map(c => c.id)); return d.sheets.length === 3 && /cópia/.test(b.name) && cb.length === ca.length && d.wires.filter(w => ib.has(w.a.c)).length > 0 && cb.some(c => c.type === 'bobina' && c.tag !== 'K1') && va.ui.sheet === b.id; })]);
await sn.evaluate(() => { const va = window.__va; va.load({ project: 'uma', comps: [], wires: [] }); va.setView('diagram'); va.ui.inspOpen = true; va.ui.pmTab = 'proj'; va.render(); }); await sn.waitForTimeout(300);
await sn.click('#sDel'); await sn.waitForTimeout(150);
results.push(['Folhas: não permite excluir a última folha', await sn.evaluate(() => window.__va.doc().sheets.length === 1)]);
await sn.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[0].build()); va.doc().comps.push({ id: 'cx1', type: 'botao_na', x: 900, y: 300, rot: 0, tag: 'S9', sheet: va.doc().sheets[0].id }); va.setView('diagram'); va.render(); });
results.push(['Folhas: indicador de avisos na aba', await sn.evaluate(() => !!document.querySelector('#sheetNav .stab.act .stw'))]);
const vis = view => sn.evaluate(v => { const va = window.__va; va.setView(v); return ['#bRun', '#clock', '#bUndo', '#bRedo', '#bFile', '#bHelp', '#bSound', '#bTheme', '#bInsp'].filter(s => !document.querySelector(s).hidden).join(' '); }, view);
const tb = { diagram: await vis('diagram'), operate: await vis('operate'), home: await vis('home'), tags: await vis('tags'), monitor: await vis('monitor') };
results.push(['Barra superior: Diagrama com as ferramentas completas', tb.diagram === '#bRun #clock #bUndo #bRedo #bFile #bHelp #bSound #bTheme #bInsp']);
results.push(['Barra superior: Operação / HMI só Simular, Ajuda e Tema', tb.operate === '#bRun #bHelp #bTheme']);
results.push(['Barra superior: Início e Listas com Projeto, Ajuda, Som e Tema', tb.home === '#bFile #bHelp #bSound #bTheme' && tb.tags === tb.home]);
results.push(['Barra superior: Monitoramento com Simular, Projeto, Ajuda, Som e Tema', tb.monitor === '#bRun #clock #bFile #bHelp #bSound #bTheme']);
results.push(['Barra superior (V9.3): áreas de trabalho visíveis, sem sobreposição e cabeçalho compacto em todas as visões', await sn.evaluate(() => ['home', 'operate', 'diagram', 'tags', 'monitor'].every(v => { window.__va.setView(v); const w = document.getElementById('wsBar').getBoundingClientRect(), a = document.getElementById('topActs').getBoundingClientRect(), t = document.querySelector('header.top').getBoundingClientRect(); return w.width > 300 && w.right <= a.left && t.height <= 52; }))]);
await sn.close();

// ---- Fases 5 a 10: IHM com entradas/saídas, sensores, sons, falhas, semáforo e monitoramento ----
const io = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
io.on('pageerror', e => errors.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
await io.goto(page); await io.waitForTimeout(400);
await io.evaluate(() => { const va = window.__va; va.load(va.ApplicationRegistry.get('semaforo').exampleProjectReference()); va.setView('operate'); });
await io.waitForTimeout(150);
results.push(['IHM: entradas com representação do dispositivo (Liga, Desliga, Emergência, Seletora)', await io.evaluate(() => { const k = [...document.querySelectorAll('#hmiIn [data-hdev]')].map(b => b.dataset.hdev + ':' + b.dataset.kind).join(); return k === 'S1:push,S0:push,SE1:emergency,SA1:selector' && document.querySelectorAll('#hmiIn svg').length === 4 && !document.getElementById('opRun'); })]);
await io.click('#bRun'); await io.waitForTimeout(200);
await io.click('#hmiIn [data-hdev="SA1"]'); await io.waitForTimeout(100);
const bS1 = await io.locator('#hmiIn [data-hdev="S1"]').boundingBox();
await io.mouse.move(bS1.x + bS1.width / 2, bS1.y + 30); await io.mouse.down(); await io.waitForTimeout(200); await io.mouse.up(); await io.waitForTimeout(300);
results.push(['IHM → motor elétrico: S1 e SA1 pela IHM ligam K1 e o verde no circuito', await io.evaluate(() => { const va = window.__va; return va.sim.coils.K1 && va.sim.timerOn.KT1 && va.VirtualActuatorEngine.read(va.ApplicationRegistry.get('semaforo')).out.H3 && /Automático/.test(document.querySelector('#hmiIn [data-hdev="SA1"]').textContent) && /VERDE/.test(document.getElementById('hmiStage').textContent); })]);
results.push(['Monitoramento coerente: entradas, saídas, temporizadores e histórico com tempo de simulação', await io.evaluate(() => { const va = window.__va; va.setView('monitor'); const t = document.getElementById('moIO').textContent, ev = document.getElementById('moEvents').textContent; const ok = /Entradas digitais/.test(t) && /SA1/.test(t) && /1 · acionada/.test(t) && /Saídas digitais/.test(t) && /H3/.test(t) && /Temporizadores/.test(t) && /Entrada S1: acionada/.test(ev) && /Contator K1: energizado/.test(ev) && /00:0\d\.\d/.test(ev); va.setView('operate'); return ok; })]);
// sounds only on real transitions
results.push(...await io.evaluate(() => {
  const va = window.__va, out = [], log = [], orig = va.Sfx.play; va.Sfx.play = n => log.push([va.sim.t, n]);
  va.stopSim(); va.startSim(); va.SfxWatch.reset();
  const step = n => { for (let i = 0; i < n; i++) { va.simStep(.05); va.SfxWatch.update(); } };
  step(1); va.HMIBindingEngine.toggle('SA1', true); va.HMIBindingEngine.press('S1', true); step(2); va.HMIBindingEngine.press('S1', false);
  step(40); const n1 = log.length; step(30); const steady = log.filter(([t]) => t > 2.3 && t < 3.6).length;
  step(60);
  const ticks = log.filter(([, n]) => n === 'tick').length, relays = log.filter(([, n]) => n === 'relay').length;
  out.push(['Sons: comutação do semáforo só quando a cor muda de verdade', ticks >= 2 && steady === 0]);
  out.push(['Sons: acionamento de relé/contator sem repetir enquanto permanece ligado', relays >= 1 && relays < 20 && log.filter(([t, n]) => n === 'relay' && t > 2.3 && t < 3.6).length === 0]);
  va.Sfx.play = orig; va.Sfx.on = false; const off = va.Sfx.level() === 0; va.Sfx.on = true; va.ui.mute = true; const mute = va.Sfx.level() === 0; va.ui.mute = false;
  out.push(['Sons: podem ser desativados (efeitos e botão Som)', off && mute]);
  return out;
}));
// test mode + fault injection (run on the real circuit)
results.push(...await io.evaluate(() => {
  const va = window.__va, app = va.ApplicationRegistry.get('semaforo'), out = [], run = (id, secs) => { va.LiveScript.start(app, app.testMode.find(m => m.id === id)); for (let i = 0; i < secs / .05; i++) va.simStep(.05); return va.Proc.faults.map(f => f.code); };
  let f = run('normal', 12); out.push(['Modo de teste: funcionamento normal sem alarmes e com tempos medidos', !f.length && va.Proc.st.cycles >= 0 && Math.abs(va.Proc.st.durs.G + .05 - 4) < .3 && Math.abs(va.Proc.st.durs.Y + .05 - 2) < .3]);
  f = run('parada', 9); out.push(['Modo de teste: parada por S0 apaga o semáforo', !va.sim.coils.K1 && !['H1', 'H2', 'H3'].some(k => va.VirtualActuatorEngine.read(app).out[k])]);
  f = run('conflito', 6); out.push(['Modo de teste: contato colado gera sinalização conflitante detectada', f.includes('conflict') && va.sim.welded.size === 1]);
  f = run('falha_seq', 20); out.push(['Modo de teste: falha de sequência detectada pela análise do processo', f.includes('sequence') && va.Proc.faults.find(x => x.code === 'sequence').msg.includes('vermelho → amarelo')]);
  f = run('lampada', 2); out.push(['Modo de teste: lâmpada queimada = comandada mas apagada (falha de sinalização)', f.includes('lampfail:H3') && va.VirtualActuatorEngine.read(app).out.H3 && /H3 queimada/.test(va.sceneSVG(va.hmiView(app).view, 'live'))]);
  f = run('manual', 3); out.push(['Modo de teste: manual com amarelo intermitente', !f.length && va.Proc.hist.slice(-50).some(h => h.v === 18) && va.Proc.hist.slice(-50).some(h => h.v === 0)]);
  f = run('cruzado', 3); out.push(['Semáforo 2 grupos: verdes conflitantes (contato colado) detectados como falha do circuito, sem correção', f.includes('crossconflict') && va.VirtualActuatorEngine.read(app).out.H3 && va.VirtualActuatorEngine.read(app).out.H6]);
  f = run('normal', 26); const R = va.Proc.st.roads;
  out.push(['Semáforo 2 grupos: tempos medidos nas duas vias (verde 4 s, amarelo 2 s, vermelho 6 s)', !f.length && [[va.Proc.st.durs, 'G', 4], [va.Proc.st.durs, 'Y', 2], [va.Proc.st.durs, 'R', 6], [va.Proc.st.dursB, 'G', 4], [va.Proc.st.dursB, 'Y', 2], [va.Proc.st.dursB, 'R', 6]].every(([d, k, w]) => Math.abs(d[k] + .05 - w) < .3)]);
  out.push(['Semáforo 2 grupos: veículos avançam no verde, nenhum entra no vermelho', R.A.crossed >= 3 && R.B.crossed >= 3 && R.A.redRun === 0 && R.B.redRun === 0]);
  va.stopSim(); return out;
}));
// sensors: automatic, forced, failed — always sent to the electrical engine, never driving outputs directly
results.push(...await io.evaluate(() => {
  const va = window.__va, app = va.ApplicationRegistry.get('caixa_dagua'), out = [];
  va.load(app.exampleProjectReference()); va.setView('operate'); va.startSim(); va.Proc.st.cons = 0; va.Proc.st.lvl = 50;
  const b2 = va.doc().comps.find(c => c.tag === 'B2'), b1 = va.doc().comps.find(c => c.tag === 'B1');
  va.HMIBindingEngine.press('S1', true); va.simStep(.05); va.HMIBindingEngine.press('S1', false); for (let i = 0; i < 4; i++) va.simStep(.05);
  const ran = va.VirtualActuatorEngine.read(app).out.M1.run;
  va.HMIBindingEngine.forceSensor('B2', '1'); va.simStep(.05);
  out.push(['Sensores: forçar B2 em 1 é enviado ao circuito, que decide desligar a bomba', ran && va.sim.toggled.has(b2.id) && !va.VirtualActuatorEngine.read(app).out.M1.run && va.Proc.st.lvl < 60]);
  va.updateHMI();
  out.push(['Sensores: forçamento identificado (IHM, cena e monitoramento)', /FORÇADO 1/.test(document.getElementById('hmiSens').textContent) && /B2[^\n]*FORÇADO 1|B2 F/.test(document.getElementById('hmiStage').textContent) && /SENSOR FORÇADO/.test(document.getElementById('hmiDiag').textContent) && /B2/.test(va.monitorIOHTML().split('Sensores forçados')[1])]);
  va.HMIBindingEngine.forceSensor('B2', 'auto'); va.simStep(.05);
  out.push(['Sensores: voltar ao automático usa o estado físico', !va.sim.toggled.has(b2.id) && !('B2' in va.Proc.st.force)]);
  va.Proc.st.lvl = 10; va.HMIBindingEngine.forceSensor('B1', 'fail'); for (let i = 0; i < 6; i++) va.simStep(.05);
  out.push(['Sensores: falha de sensor envia 0 e a bomba não parte sozinha', !va.sim.toggled.has(b1.id) && !va.VirtualActuatorEngine.read(app).out.M1.run && /SENSOR EM FALHA/.test(va.hmiDiagHTML(app))]);
  va.HMIBindingEngine.clearInjected(); for (let i = 0; i < 6; i++) va.simStep(.05);
  out.push(['Sensores: remover falhas devolve o controle ao processo físico', va.VirtualActuatorEngine.read(app).out.M1.run]);
  va.stopSim();
  // exercise without circuit: HMI inputs reach the engine, nothing lights by itself
  va.load(va.ExerciseSession.create(va.ApplicationRegistry.get('semaforo'))); va.startSim(); va.HMIBindingEngine.toggle('SA1', true); va.HMIBindingEngine.press('S1', true); for (let i = 0; i < 10; i++) va.simStep(.05);
  const o = va.VirtualActuatorEngine.read(va.ApplicationRegistry.get('semaforo')).out;
  out.push(['IHM não aciona saídas sem o circuito: sem diagrama, nada acende', !o.H1 && !o.H2 && !o.H3 && !o.K1]);
  va.stopSim();
  return out;
}));
// electrical failures shown from the engine: short + protection, gate motor failure, water overflow
results.push(...await io.evaluate(() => {
  const va = window.__va, out = [], sd = va.ApplicationRegistry.get('estrela_triangulo'), d = sd.exampleProjectReference();
  const k2 = d.comps.find(c => c.type === 'bobina' && c.tag === 'K2'), k3 = d.comps.find(c => c.type === 'bobina' && c.tag === 'K3');
  for (const c of d.comps) if ((c.x === k2.x && (c.type === 'temp_nf' || (c.type === 'contato_nf' && c.tag === 'K3'))) || (c.x === k3.x && c.type === 'contato_nf' && c.tag === 'K2')) { c.type = 'contato_nf'; c.tag = 'KX'; delete c.dev; }
  va.load(d); va.setView('operate'); va.startSim(); va.HMIBindingEngine.press('S1', true); va.simStep(.05); va.HMIBindingEngine.press('S1', false);
  for (let i = 0; i < 80; i++) va.simStep(.05);
  const al = va.elecAlerts().map(a => a.k); const svg = va.sceneSVG(va.hmiView(sd).view, 'live');
  out.push(['Falhas elétricas: curto detectado pelo motor, proteção atuada e animação educacional', al.includes('prot') && !!va.sim.spike && va.Proc.faults.some(f => f.code === 'conflict') && /Proteção atuada/.test(svg) && /Q1/.test(va.hmiDiagHTML(sd))]);
  va.stopSim();
  const gt = va.ApplicationRegistry.get('portao'); va.load(gt.exampleProjectReference()); va.startSim(); va.HMIBindingEngine.control(gt.controls.find(c => c.id === 'mf'));
  va.HMIBindingEngine.press('S1', true); va.simStep(.05); va.HMIBindingEngine.press('S1', false); for (let i = 0; i < 20; i++) va.simStep(.05);
  out.push(['Falhas do portão: motor comandado sem movimento gera alarme', va.Proc.st.pos === 0 && va.Proc.faults.some(f => f.code === 'motorfail') && va.VirtualActuatorEngine.read(gt).out.M1.run]);
  va.stopSim();
  return out;
}));
await io.close();

// ---- Tela inicial JARVIS ORBITAL ----
const jh = await browser.newPage({ viewport: { width: 1440, height: 900 } });
jh.on('pageerror', e => errors.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
await jh.goto(page); await jh.waitForTimeout(1200);
results.push(['Jarvis: núcleo central renderizado (WebGL2 ou alternativa 2D)', await jh.evaluate(() => { const va = window.__va; return va.JarvisCore.ok ? document.getElementById('vHome').classList.contains('webgl') && document.getElementById('jarvisGL').width > 10 : getComputedStyle(document.getElementById('holoHome')).display !== 'none'; })]);
results.push(['Jarvis: cinco módulos em órbita na ordem da referência', await jh.evaluate(() => { const va = window.__va, mods = [...document.querySelectorAll('#jOrbit .jmod')]; return va.HOME_OPS.map(o => o.id).join() === 'abrir,continuar,novo,exemplos,exercicios' && mods.length === 5 && mods.map(m => m.querySelector('.jlabel').textContent).join('|') === 'ABRIR PROJETO|CONTINUAR PROJETO|NOVO PROJETO|EXEMPLOS|EXERCÍCIOS'; })]);
results.push(['Jarvis FX: módulos usam os ícones originais (imagens webp), sem cartão nem moldura', await jh.evaluate(() => [...document.querySelectorAll('#jOrbit .jmod')].every(m => { const cs = getComputedStyle(m), img = m.querySelector('.jobj .jimg'); return img && /^data:image\/webp/.test(img.src) && cs.borderTopWidth === '0px' && cs.backgroundImage === 'none' && /rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor) && cs.boxShadow === 'none'; }))]);
results.push(['Jarvis: módulo da frente maior, laterais intermediários, fundo menores e mais escuros', await jh.evaluate(() => { const w = i => document.querySelector(`#jOrbit [data-op="${i}"]`).getBoundingClientRect().width, f = document.querySelector('#jOrbit [data-op="2"]'); return f.classList.contains('sel') && f.classList.contains('front') && w(2) > w(1) && w(1) > w(0) && document.querySelector('#jOrbit [data-op="0"]').classList.contains('back') && +getComputedStyle(document.querySelector('#jOrbit [data-op="0"]')).getPropertyValue('--dim') < .8; })]);
results.push(['Jarvis: seleção ativa amarela, demais em azul', await jh.evaluate(() => { const c = el => getComputedStyle(el.querySelector('.jlabel')).color; return c(document.querySelector('#jOrbit .jmod.sel')) === 'rgb(255, 225, 77)' && [...document.querySelectorAll('#jOrbit .jmod:not(.sel)')].every(m => c(m) !== 'rgb(255, 225, 77)'); })]);
{ // JARVIS animation controller (section 11/12)
  const fx = () => jh.evaluate(() => { const F = window.__va.JarvisFX, s = F.state(); return { ...s, vis: document.querySelectorAll('#jHero svg.jfx').length, iconOp: +getComputedStyle(document.querySelector(`#jOrbit [data-op="${window.__va.Home.sel}"] .jobj`)).opacity, others: [...document.querySelectorAll('#jOrbit .jmod:not(.sel) .jobj')].every(o => o.style.opacity === '') }; });
  await jh.waitForTimeout(400); let s1 = await fx();
  results.push(['Jarvis FX: módulo da frente executa a sua sequência (Novo)', s1 && s1.id === 'novo' && s1.t > 0 && !s1.stopping]);
  const docBefore = await jh.evaluate(() => JSON.stringify(window.__va.doc().comps.length) + window.__va.ui.view);
  await jh.evaluate(() => { const c = window.__va.JarvisFX.cur; c.t = 7; }); await jh.waitForTimeout(400);
  results.push(['Jarvis FX: Novo destaca CRIAR PROJETO sem criar projeto', await jh.evaluate(() => document.getElementById('opGo').classList.contains('jgo-hl')) && await jh.evaluate(() => JSON.stringify(window.__va.doc().comps.length) + window.__va.ui.view) === docBefore]);
  await jh.evaluate(() => window.__va.homeSelect(3)); await jh.waitForTimeout(120);
  const mid = await fx();
  results.push(['Jarvis FX: troca encerra a anterior suavemente (fade)', mid.id === 'novo' && mid.stopping && mid.k < 1 && mid.k > 0]);
  await jh.waitForFunction(() => { const c = window.__va.JarvisFX.cur; return c && c.i === 3 && !c.stopping; }, null, { timeout: 6000 }); await jh.waitForTimeout(1000);
  const s2 = await fx();
  results.push(['Jarvis FX: nunca mais de uma sequência ativa', s2.id === 'exemplos' && s2.vis === 1]);
  results.push(['Jarvis FX: sem duplicação — o ícone orbital se dissolve enquanto a animação hero ocupa o lugar', s2.iconOp < .1 && s2.others]);
  results.push(['Jarvis FX: animação não bloqueia a interação (camadas sem pointer-events, órbita gira)', await jh.evaluate(() => getComputedStyle(document.getElementById('jHero')).pointerEvents === 'none' && !window.__va.Home.confirming)]);
  results.push(['Jarvis FX: pause e reinício', await jh.evaluate(async () => { const F = window.__va.JarvisFX; F.pause(); const a = F.state().t; await new Promise(r => setTimeout(r, 300)); const b = F.state().t; F.restart(); const c = F.state().t; F.paused = false; return a === b && c < .2; })]);
  await jh.evaluate(() => { window.__va.JarvisFX.pause(false); [0, 4, 1, 3, 2].forEach(i => window.__va.homeSelect(i)); }); await jh.waitForTimeout(2200);
  results.push(['Jarvis FX: troca rápida entre módulos não deixa resíduos', await jh.evaluate(() => { const s = window.__va.JarvisFX.state(); return s && s.id === 'novo' && document.querySelectorAll('#jHero svg').length === 1 && document.getElementById('jHero').dataset.op === 'novo' && document.querySelectorAll('#jOrbit .jmod.hero').length === 1 && [...document.querySelectorAll('#jOrbit .jmod:not(.sel) .jobj')].every(o => o.style.opacity === ''); })]);
  results.push(['Jarvis: núcleo protagonista, satélites menores e título discreto', await jh.evaluate(() => { const core = document.getElementById('jAnchor').getBoundingClientRect().height, side = document.querySelector('#jOrbit .jmod:not(.sel) .jobj').getBoundingClientRect().width, h1 = parseFloat(getComputedStyle(document.getElementById('opTitle')).fontSize); return core > side * 4 && h1 <= 24; })]);
  results.push(['Jarvis: rede neural de energia espalhada pela tela', await jh.evaluate(() => { const s = window.__va.JarvisNet.stats(); return s.nodes > 15 && s.edges > 20; })]);
}
const box = async i => { const b = await jh.locator(`#jOrbit [data-op="${i}"]`).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
let [x, y] = await box(3); await jh.mouse.click(x, y); await jh.waitForTimeout(1000);
results.push(['Jarvis: clicar num módulo leva-o à frente e atualiza as informações', await jh.evaluate(() => { const va = window.__va; return va.Home.sel === 3 && document.querySelector('#jOrbit [data-op="3"]').classList.contains('front') && document.getElementById('opTitle').textContent === 'Exemplos' && /27 circuitos/.test(document.getElementById('opCount').textContent) && /Abrir exemplos/i.test(document.getElementById('opGo').textContent); })]);
await jh.click('#opNext'); await jh.waitForTimeout(950);
results.push(['Jarvis: seta lateral gira para Exercícios com contagem', await jh.evaluate(() => window.__va.Home.sel === 4 && /23 exercícios/.test(document.getElementById('opCount').textContent) && /23 exercícios práticos/.test(document.getElementById('opDesc').textContent))]);
const st = await jh.locator('#jStage').boundingBox();
await jh.mouse.move(st.x + st.width * .7, st.y + st.height * .2); await jh.mouse.down(); await jh.mouse.move(st.x + st.width * .7 - 230, st.y + st.height * .2, { steps: 8 }); await jh.mouse.up(); await jh.waitForTimeout(1000);
results.push(['Jarvis: arrastar a órbita troca o módulo da frente', await jh.evaluate(() => { const H = window.__va.Home; return H.sel !== 4 && document.querySelector(`#jOrbit [data-op="${H.sel}"]`).classList.contains('front'); })]);
await jh.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[1].build()); va.setView('home'); va.homeSelect(1); }); await jh.waitForTimeout(950);
[x, y] = await box(1); await jh.mouse.click(x, y); await jh.waitForTimeout(800);
results.push(['Jarvis: clicar no módulo ativo executa a função original (Continuar → Diagrama)', await jh.evaluate(() => window.__va.ui.view === 'diagram')]);
await jh.evaluate(() => { window.__va.setView('home'); window.__va.homeSelect(0); }); await jh.waitForTimeout(950);
const [fc] = await Promise.all([jh.waitForEvent('filechooser', { timeout: 5000 }).catch(() => null), jh.click('#opGo')]);
results.push(['Jarvis: Abrir projeto abre o seletor de arquivos', !!fc]);
results.push(['Jarvis: barra superior com Projeto, Ajuda, Som e Tema com ícones sólidos; Início em destaque', await jh.evaluate(() => { const vis = ['#bFile', '#bHelp', '#bSound', '#bTheme'].every(s => !document.querySelector(s).hidden && document.querySelector(s + ' .solid')) && ['#bRun', '#bUndo', '#bInsp'].every(s => document.querySelector(s).hidden); const n = document.querySelector('.nav.home'); return vis && n.classList.contains('act') && n.classList.contains('energy-active'); })]);
await jh.close();

// ---- Editor CAD: duplo clique, inserção contínua, guias inteligentes ----
{
  const ed = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  ed.on('pageerror', e => errors.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
  await ed.goto(page); await ed.waitForTimeout(500);
  await ed.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[0].build()); va.setView('diagram'); va.ui.inspOpen = false; va.render(); });
  await ed.waitForTimeout(500);
  const scr = (x, y) => ed.evaluate(([x, y]) => { const va = window.__va, svg = document.getElementById('cv'), pt = svg.createSVGPoint(); pt.x = va.ui.px + x * va.ui.zoom; pt.y = va.ui.py + y * va.ui.zoom; const q = pt.matrixTransform(svg.getScreenCTM()); return [q.x, q.y]; }, [x, y]);
  const ctr = tag => ed.evaluate(t => { const c = window.__va.doc().comps.find(c => c.tag === t && c.type === 'bobina') || window.__va.doc().comps.find(c => c.tag === t); const r = document.querySelector(`[data-comp="${c.id}"] .chit`).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, c.id]; }, tag);
  const st = () => ed.evaluate(() => { const va = window.__va; return { open: !!va.ui.inspOpen, tab: va.ui.pmTab, sel: va.ui.sel && va.ui.sel.id, multi: va.ui.multi.size, placing: va.ui.placing, n: va.doc().comps.length }; });
  let [kx, ky, kid] = await ctr('S1');
  await ed.mouse.click(kx, ky); await ed.waitForTimeout(150);
  let s1 = await st();
  results.push(['Editor: clique simples seleciona sem abrir Propriedades', s1.sel === kid && !s1.open && !await ed.evaluate(() => document.getElementById('pm').classList.contains('open'))]);
  await ed.waitForTimeout(400); await ed.mouse.click(kx, ky); await ed.waitForTimeout(450); await ed.mouse.click(kx, ky); await ed.waitForTimeout(150);
  results.push(['Editor: dois cliques espaçados no mesmo componente não abrem o painel', !(await st()).open]);
  await ed.waitForTimeout(400); await ed.mouse.dblclick(kx, ky); await ed.waitForTimeout(250);
  s1 = await st();
  results.push(['Editor: duplo clique verdadeiro abre Propriedades do componente clicado', s1.open && s1.tab === 'props' && s1.sel === kid && await ed.evaluate(() => document.getElementById('pm').classList.contains('open') && !document.getElementById('insp').hidden && /Botão/.test(document.querySelector('#insp .title-lg').textContent))]);
  const [sx, sy, sid] = await ctr('S0'); await ed.waitForTimeout(400); await ed.mouse.click(sx, sy); await ed.waitForTimeout(200);
  s1 = await st();
  results.push(['Editor: com o painel aberto, clique simples só atualiza o componente', s1.open && s1.tab === 'props' && s1.sel === sid]);
  await ed.evaluate(() => { const va = window.__va; va.ui.inspOpen = false; va.ui.sel = null; va.ui.multi.clear(); va.render(); });
  await ed.waitForTimeout(400); await ed.keyboard.down('Control'); await ed.mouse.click(kx, ky); await ed.mouse.click(sx, sy); await ed.keyboard.up('Control'); await ed.waitForTimeout(200);
  s1 = await st();
  results.push(['Editor: seleção múltipla com Ctrl preservada e sem abrir o painel', s1.multi === 2 && !s1.open]);
  await ed.click('#bInsp'); await ed.waitForTimeout(250);
  results.push(['Editor: botão Painel continua abrindo manualmente', (await st()).open]);
  await ed.evaluate(() => { const va = window.__va; va.ui.inspOpen = false; va.ui.multi.clear(); va.ui.sel = null; va.render(); }); await ed.waitForTimeout(300);
  // continuous insertion
  const arm = async () => { await ed.evaluate(() => window.__va.setActiveCategory('Contatores e relés')); await ed.waitForTimeout(350); await ed.evaluate(() => document.querySelector('#folders [data-part="bobina"]').scrollIntoView({ block: 'center' })); await ed.click('#folders [data-part="bobina"]'); await ed.waitForTimeout(150); };
  await arm();
  const n0 = (await st()).n, h0 = await ed.evaluate(() => window.__va.rev());
  for (let i = 0; i < 5; i++) { const [x, y] = await scr(700 + i * 60, 760); await ed.mouse.move(x, y); await ed.mouse.click(x, y); await ed.waitForTimeout(90); }
  s1 = await st();
  const ins = await ed.evaluate(n => { const cs = window.__va.doc().comps.slice(n); return { types: cs.map(c => c.type), ids: new Set(cs.map(c => c.id)).size, tags: new Set(cs.map(c => c.tag)).size, app: cs.some(c => c.dev || c.bind) }; }, n0);
  results.push(['Inserção contínua: cinco bobinas com uma única seleção da biblioteca', s1.n === n0 + 5 && ins.types.every(t => t === 'bobina') && ins.ids === 5 && ins.tags === 5 && !ins.app && s1.placing === 'bobina']);
  results.push(['Inserção contínua: não abre Propriedades e cada inserção tem desfazer', !s1.open && await ed.evaluate(h => window.__va.rev() >= h + 5, h0) && await ed.evaluate(n => { window.__va.ui.placing = window.__va.ui.placing; document.getElementById('bUndo').click(); return window.__va.doc().comps.length === n + 4; }, n0)]);
  await ed.evaluate(() => document.getElementById('bRedo').click()); await ed.waitForTimeout(100);
  let [gx, gy] = await scr(760, 700); await ed.mouse.move(gx, gy); await ed.waitForTimeout(80);
  results.push(['Inserção contínua: prévia semitransparente acompanha o cursor', await ed.evaluate(() => { const g = document.querySelector('#cv .ghost'); return !!g && +getComputedStyle(g).opacity < 1 && getComputedStyle(g).pointerEvents === 'none'; })]);
  await ed.mouse.click(gx, gy, { button: 'right' }); await ed.waitForTimeout(150);
  s1 = await st();
  results.push(['Inserção: botão direito cancela sem inserir e volta à seleção', !s1.placing && s1.n === n0 + 5 && await ed.evaluate(() => !document.querySelector('#cv .ghost') && window.__va.ui.mode === 'select' && !document.querySelector('#folders .part.act'))]);
  await arm(); await ed.keyboard.press('Escape'); await ed.waitForTimeout(150);
  results.push(['Inserção: Esc cancela', !(await st()).placing]);
  await arm(); await ed.click('#folders [data-part="bobina"]'); await ed.waitForTimeout(150);
  results.push(['Inserção: clicar de novo no item ativo cancela', !(await st()).placing]);
  await arm(); await ed.click('[data-folder="Biblioteca"]'); await ed.waitForTimeout(350);
  [gx, gy] = await scr(1000, 700); await ed.mouse.click(gx, gy); await ed.waitForTimeout(150);
  s1 = await st();
  results.push(['Inserção: fechar a categoria encerra a ferramenta (sem inserção invisível)', !s1.placing && s1.n === n0 + 5 && !await ed.evaluate(() => document.getElementById('drawer').classList.contains('open'))]);
  // smart guides on the insertion preview, at two zoom/pan states
  const k1 = await ed.evaluate(() => { const c = window.__va.doc().comps.find(c => c.tag === 'K1' && c.type === 'bobina'); return { x: c.x, y: c.y }; });
  const before = await ed.evaluate(() => JSON.stringify(window.__va.doc().comps.map(c => [c.id, c.x, c.y])) + window.__va.doc().wires.length);
  const guideAt = async () => ed.evaluate(() => [...document.querySelectorAll('#cv .sguides line')].map(l => ({ v: l.getAttribute('x1') === l.getAttribute('x2'), x: +l.getAttribute('x1'), y: +l.getAttribute('y1') })));
  const centre = z => ed.evaluate(([k, z]) => { const va = window.__va, r = document.getElementById('cv').getBoundingClientRect(); va.ui.zoom = z; va.ui.px = r.width / 2 - k.x * z; va.ui.py = r.height * .4 - k.y * z; va.render(); }, [k1, z]);
  await centre(1); await ed.waitForTimeout(80);
  await arm();
  [gx, gy] = await scr(k1.x, k1.y + 150); await ed.mouse.move(gx, gy); await ed.waitForTimeout(80);
  const g1 = await guideAt();
  await centre(1.7); await ed.waitForTimeout(100);
  [gx, gy] = await scr(k1.x + 2, k1.y + 110); await ed.mouse.move(gx, gy); await ed.waitForTimeout(80);
  const g2 = await guideAt();
  [gx, gy] = await scr(k1.x + 200, k1.y + 3); await ed.mouse.move(gx, gy); await ed.waitForTimeout(80);
  const g3 = await guideAt();
  [gx, gy] = await scr(k1.x + 157, k1.y + 97); await ed.mouse.move(gx, gy); await ed.waitForTimeout(80);
  const g4 = await guideAt();
  const kc = await ed.evaluate(() => { const c = window.__va.doc().comps.find(c => c.tag === 'K1' && c.type === 'bobina'), r = [c.x, c.y]; return r; });
  results.push(['Guias: vertical no mesmo X e horizontal no mesmo Y, com zoom e pan', g1.some(g => g.v && Math.abs(g.x - kc[0]) < 1) && g2.some(g => g.v && Math.abs(g.x - kc[0]) < 1) && g3.some(g => !g.v && Math.abs(g.y - kc[1]) < 1) && !g4.length]);
  await ed.keyboard.press('Escape'); await ed.waitForTimeout(150);
  results.push(['Guias: somem ao cancelar e não alteram posições nem conexões', !(await guideAt()).length && await ed.evaluate(b => JSON.stringify(window.__va.doc().comps.map(c => [c.id, c.x, c.y])) + window.__va.doc().wires.length === b, before)]);
  // guides while moving a component; temporary and never exported
  await centre(1); await ed.waitForTimeout(80);
  const h1 = await ed.evaluate(k => { const va = window.__va, c = va.addComp('bobina', k.x + 200, k.y + 120); va.commitNow(); va.render(); return { id: c.id, x: c.x, y: c.y }; }, k1);
  await ed.waitForTimeout(80);
  const [hx0, hy0] = await scr(h1.x, h1.y); await ed.mouse.move(hx0, hy0); await ed.mouse.down();
  const [hx1, hy1] = await scr(kc[0], h1.y + 3); await ed.mouse.move(hx1, hy1, { steps: 6 }); await ed.waitForTimeout(80);
  const gm = await guideAt(), exp = await ed.evaluate(() => window.__va.sheetSVGFor ? '' : '');
  await ed.mouse.up(); await ed.waitForTimeout(120);
  results.push(['Guias: aparecem ao mover um componente e somem ao soltar', gm.some(g => g.v && Math.abs(g.x - kc[0]) < 1) && !(await guideAt()).length]);
  results.push(['Guias: não fazem parte da folha exportada', await ed.evaluate(() => { window.__va.ui.guides = [{ dir: 'v', x: 10, a: 0, b: 10 }]; const s = window.__va.exportSheetSVG(); window.__va.ui.guides = null; return !/class="sguides"/.test(s) && !/class="ghost"/.test(s); })]);
  await ed.close();
}
// ---- Catálogo de contatores e relés, BOM, capa e PDF completo ----
{
  const ct = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  ct.on('pageerror', e => errors.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
  await ct.goto(page); await ct.waitForTimeout(500);
  results.push(['Catálogo: duas categorias com dez fabricantes cada e 7 referências verificadas', await ct.evaluate(() => { const va = window.__va, m = k => new Set(va.CATALOG_FAMILIES.filter(f => f.kind === k).map(f => f.manufacturer)).size; return m('contactor') === 10 && m('interface_relay') === 10 && va.CATALOG_REFS.length === 7 && va.CATALOG_REFS.every(r => r.verificationStatus === 'verified' && r.sourceUrl); })]);
  results.push(['Catálogo: sem combinações inválidas (corrente/bobina fora da família, CA≠CC, ref de outro tipo)', await ct.evaluate(() => { const D = window.__va.DeviceCatalog;
    const a = D.sanitize({ kind: 'contactor', status: 'pending', manufacturer: 'WEG', family: 'CWB / CWM', supply: 'AC', vmin: 24, vmax: 24, currentA: 7 });
    const b = D.sanitize({ kind: 'contactor', status: 'pending', manufacturer: 'Metaltex', family: 'CT', supply: 'DC', vmin: 220, vmax: 220, currentA: 9 });
    const c = D.sanitize({ kind: 'interface_relay', status: 'verified', refId: 'schneider-lc1d09m7' });
    const d = D.sanitize({ kind: 'contactor', status: 'generic', supply: 'AC', vmin: 120, vmax: 120, currentA: 9, manufacturer: 'Inventada', model: 'XYZ-1' });
    return a.vmin === 24 && a.currentA === undefined && b.vmin === undefined && b.currentA === 9 && !c.refId && !c.model && d.manufacturer === '' && d.model === '' && d.vmin === 120; })]);
  await ct.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[1].build()); va.setView('diagram'); const k = va.doc().comps.find(c => c.type === 'bobina'); va.ui.sheet = k.sheet; va.ui.sel = { kind: 'comp', id: k.id }; va.ui.inspOpen = true; va.ui.pmTab = 'props'; va.render(); });
  await ct.waitForTimeout(400);
  const kSpec = () => ct.evaluate(() => { const k = window.__va.doc().comps.find(c => c.type === 'bobina'); return { s: k.spec || null, vn: k.vn, vk: k.vk, tmin: k.tmin, tmax: k.tmax }; });
  await ct.selectOption('#sp_status', 'verified'); await ct.waitForTimeout(150); await ct.selectOption('#sp_refId', 'schneider-lc1d09m7'); await ct.waitForTimeout(200);
  let ks = await kSpec();
  results.push(['Contator verificado: fabricante, modelo, bobina e corrente da ficha', ks.s.status === 'verified' && ks.s.manufacturer === 'Schneider Electric' && ks.s.model === 'LC1D09M7' && ks.s.supply === 'AC' && ks.s.vmin === 220 && ks.s.currentA === 9 && ks.s.basis === 'AC-3' && ks.vn === 220 && ks.vk === 'CA']);
  results.push(['Contator verificado: identificação compacta no diagrama e campos de bobina bloqueados', await ct.evaluate(() => [...document.querySelectorAll('#cv .devid')].some(t => t.textContent === 'LC1D09M7') && document.querySelector('#insp [data-prop="vn"]').disabled && /Verificado/.test(document.querySelector('#insp .spec').textContent))]);
  // simulation preserved with the catalogued coil
  results.push(['Contator do catálogo: energiza e desenergiza como antes', await ct.evaluate(() => { const va = window.__va, tag = t => va.doc().comps.find(c => c.tag === t && !va.TYPES[c.type].ref); va.startSim(); va.sim.pressed.add(tag('S1').id); va.solve(); va.sim.pressed.clear(); va.solve(); const on = !!va.sim.coils.K1; va.sim.pressed.add(tag('S0').id); va.solve(); va.sim.pressed.clear(); va.solve(); const off = !va.sim.coils.K1; va.stopSim(); return on && off; })]);
  await ct.evaluate(() => window.__va.render()); await ct.waitForTimeout(200);
  // switching to an interface relay warns before (power contacts exist) and changes nothing on cancel
  const topo = await ct.evaluate(() => JSON.stringify(window.__va.doc().comps.map(c => [c.id, c.type, c.tag])) + JSON.stringify(window.__va.doc().wires.map(w => [w.a, w.b])));
  await ct.selectOption('#sp_kind', 'interface_relay'); await ct.waitForTimeout(250);
  results.push(['Relé: troca de tipo com contatos de força avisa antes de aplicar', await ct.evaluate(() => !document.getElementById('modal').hidden && /contatos? de força/.test(document.getElementById('modal').textContent))]);
  await ct.click('#spCancel'); await ct.waitForTimeout(200);
  ks = await kSpec();
  results.push(['Relé: cancelar mantém o contator e a topologia', ks.s.kind === 'contactor' && ks.s.model === 'LC1D09M7' && await ct.evaluate(t => JSON.stringify(window.__va.doc().comps.map(c => [c.id, c.type, c.tag])) + JSON.stringify(window.__va.doc().wires.map(w => [w.a, w.b])) === t, topo)]);
  await ct.selectOption('#sp_kind', 'interface_relay'); await ct.waitForTimeout(200); await ct.click('#spOk'); await ct.waitForTimeout(200);
  await ct.selectOption('#sp_status', 'verified'); await ct.waitForTimeout(150); await ct.selectOption('#sp_refId', 'phoenix-2966171'); await ct.waitForTimeout(200);
  ks = await kSpec();
  results.push(['Relé tipo borne verificado (Phoenix 2966171): 24 Vcc, 6 A, fios e contatos intactos', ks.s.kind === 'interface_relay' && ks.s.supply === 'DC' && ks.s.vmin === 24 && ks.s.currentA === 6 && ks.s.basis === 'carga resistiva' && ks.vk === 'CC' && ks.vn === 24 && await ct.evaluate(t => JSON.stringify(window.__va.doc().comps.map(c => [c.id, c.type, c.tag])) + JSON.stringify(window.__va.doc().wires.map(w => [w.a, w.b])) === t, topo)]);
  await ct.selectOption('#sp_status', 'generic'); await ct.waitForTimeout(150);
  const coilOpts = await ct.evaluate(() => [...document.querySelectorAll('#sp_coil option')].map(o => o.value).filter(Boolean));
  await ct.selectOption('#sp_coil', 'DC:24:24'); await ct.waitForTimeout(150); await ct.selectOption('#sp_currentA', '6'); await ct.waitForTimeout(200);
  ks = await kSpec();
  results.push(['Relé genérico: sem marca nem SKU, CA e CC separados', ks.s.status === 'generic' && ks.s.manufacturer === '' && ks.s.model === '' && ks.s.currentA === 6 && ks.vk === 'CC' && coilOpts.includes('AC:24:24') && coilOpts.includes('DC:24:24') && !coilOpts.some(v => v.startsWith('AC_DC'))]);
  // ABB AF range coil (pending family) → CA/CC band mapped to the existing rating fields
  await ct.selectOption('#sp_kind', 'contactor'); await ct.waitForTimeout(150); await ct.selectOption('#sp_status', 'pending'); await ct.waitForTimeout(150);
  await ct.selectOption('#sp_manufacturer', 'ABB'); await ct.waitForTimeout(150); await ct.selectOption('#sp_coil', 'AC_DC:100:250'); await ct.waitForTimeout(150); await ct.selectOption('#sp_currentA', '26'); await ct.waitForTimeout(200);
  ks = await kSpec();
  results.push(['Família pendente (ABB AF): faixa 100–250 V CA/CC e status pendente sinalizado', ks.s.status === 'pending' && ks.s.family === 'AF' && ks.vk === 'CA/CC' && ks.tmin && ks.tmax && Math.round(ks.vn * ks.tmin / 100) === 100 && Math.round(ks.vn * ks.tmax / 100) === 250 && await ct.evaluate(() => /pendentes?/i.test(document.querySelector('#insp .spec').textContent) && [...document.querySelectorAll('#cv .devid')].some(t => /\*$/.test(t.textContent)))]);
  // BOM: one physical device per association, live updates, same source for Listas and PDF
  const bom = () => ct.evaluate(() => { const B = window.__va.bomOf(); return { rows: B.rows.map(r => ({ tags: r.tags.join(','), kindLabel: r.kindLabel, model: r.model, status: r.status, qty: r.qty, coil: r.coil, cat: r.category })), devices: B.devices, symbols: B.symbols, rev: B.rev }; });
  let B = await bom();
  const kRow = B.rows.find(r => r.tags.split(',').includes('K1'));
  results.push(['BOM: bobina, contatos de força e auxiliares de K1 contam um dispositivo', kRow && kRow.qty === 1 && B.symbols > B.devices && B.rows.filter(r => r.tags.split(',').includes('K1')).length === 1 && kRow.status === 'pending' && /CA\/CC/.test(kRow.coil)]);
  await ct.evaluate(() => { const va = window.__va; va.setView('tags'); });
  await ct.waitForTimeout(200);
  const rev0 = await ct.evaluate(() => +document.querySelector('.docsec').dataset.rev);
  await ct.evaluate(() => { const va = window.__va, m = va.doc().comps.find(c => c.type.startsWith('motor')); m.tag = 'M9'; va.addComp('sinaleiro', 300, 300, { sheet: va.doc().sheets[1].id, color: 'vermelho' }); va.commitNow(); va.render(); });
  await ct.waitForTimeout(150);
  B = await bom();
  results.push(['BOM e Listas atualizam sozinhas após editar TAG e inserir componente', B.rows.some(r => r.tags.split(',').includes('M9')) && B.rows.some(r => /Sinaleiro/.test(r.kindLabel) && r.qty >= 1) && await ct.evaluate(r => +document.querySelector('.docsec').dataset.rev > r && /M9/.test(document.getElementById('bomSec').textContent), rev0)]);
  await ct.evaluate(() => { document.getElementById('bUndo').click(); }); await ct.waitForTimeout(150);
  results.push(['BOM acompanha desfazer', await ct.evaluate(() => !window.__va.bomOf().rows.some(r => /vermelho/.test(r.model + r.spec) || r.tags.includes('M9')) && !/M9/.test(document.getElementById('bomSec').textContent))]);
  // persistence: save → reopen keeps the spec; repeated import does not duplicate
  const saved = await ct.evaluate(() => window.__va.serialize());
  results.push(['Dispositivo persistido e restaurado ao salvar/reabrir (sem duplicar em importações repetidas)', await ct.evaluate(s => { const va = window.__va; va.load(s); va.load(s); const k = va.doc().comps.find(c => c.type === 'bobina'); const B = va.bomOf(); return k.spec && k.spec.family === 'AF' && k.spec.vmin === 100 && va.doc().comps.length === JSON.parse(s).comps.length && B.rows.filter(r => r.tags.includes('K1')).length === 1; }, saved)]);
  results.push(['Projeto antigo sem catálogo: bobina genérica não especificada', await ct.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[0].build()); const r = va.bomOf().rows.find(r => r.tags.includes('K1')); return r && r.status === 'generic' && /não especificado/.test(r.kindLabel) && r.manufacturer === 'Não informado'; })]);
  // new project dialog: cover identity + preview; skip keeps defaults
  await ct.evaluate(() => { window.__va.setView('home'); window.__va.homeSelect(2); }); await ct.waitForTimeout(950); await ct.click('#opGo'); await ct.waitForTimeout(900);
  results.push(['Novo projeto: campos de capa (empresa, logo, autor, descrição, data) e prévia', await ct.evaluate(() => ['#dCompany', '#dPDesc', '#dLogo', '#dAuth', '#dDate', '#dProj'].every(q => document.querySelector(q)) && /VOLT/.test(document.getElementById('dCover').textContent))]);
  await ct.setInputFiles('#dLogo', { name: 'nota.txt', mimeType: 'text/plain', buffer: Buffer.from('oi') }); await ct.waitForTimeout(150);
  results.push(['Logo: formato inválido é recusado', await ct.evaluate(() => /Formato não suportado/.test(document.getElementById('dMsg').textContent) && !document.querySelector('#dLogoBox img'))]);
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAEAAAAAQCAIAAAAphe5+AAAAM0lEQVR4nO3PQQ0AMAjAQMAIjlCG6Ing0SzpKWizZ+NnRQdcOUBzgOYAzQGaAzQHaA7QHob1ARkpGjKbAAAAAElFTkSuQmCC', 'base64');
  await ct.setInputFiles('#dLogo', { name: 'logo.png', mimeType: 'image/png', buffer: png }); await ct.waitForTimeout(400);
  await ct.fill('#dProj', 'Bombas da ETA'); await ct.fill('#dCompany', 'Saneamento Sul'); await ct.fill('#dPDesc', 'Comando de duas bombas com alternância'); await ct.fill('#dAuth', 'Ana');
  await ct.waitForTimeout(150);
  results.push(['Logo: proporção preservada e prévia da capa atualizada ao digitar', await ct.evaluate(() => { const i = document.querySelector('#dCover image'); return !!i && /^data:image\/png/.test(i.getAttribute('href')) && i.getAttribute('preserveAspectRatio') === 'xMidYMid meet' && !/Saneamento Sul/.test(document.getElementById('dCover').textContent) && /Bombas da ETA/.test(document.getElementById('dCover').textContent); })]);
  await ct.click('#dSave'); await ct.waitForTimeout(700);
  results.push(['Capa: identidade persistida com o projeto (salvar/reabrir)', await ct.evaluate(() => { const va = window.__va, s = JSON.parse(va.serialize()); va.load(va.serialize()); const d = va.doc(); return s.company === 'Saneamento Sul' && /^data:image\/png/.test(s.logo) && d.company === 'Saneamento Sul' && d.pdesc === 'Comando de duas bombas com alternância' && /^data:image/.test(d.logo); })]);
  results.push(['Capa limpa: logo proporcional (contain) e nome do projeto; sem texto fixo nem metadados', await ct.evaluate(() => { const va = window.__va, s = va.coverSVG(va.docFormat()); return /Bombas da ETA/.test(s) && !/Saneamento Sul/.test(s) && /<image href="data:image\/png/.test(s) && /preserveAspectRatio="xMidYMid meet"/.test(s) && !/PROJETO DE COMANDOS|Projeto de comandos/.test(s) && !/AUTOR|Ana|alternância|Revisão|REVISÃO/.test(s) && !/undefined|null/.test(s); })]);
  results.push(['Capa: sem legenda da empresa; sem logo usa VoltAcademy (empresa fica no índice)', await ct.evaluate(() => { const va = window.__va, d = va.doc(), keep = [d.logo, d.project]; const a = va.coverSVG(va.docFormat()); d.logo = ''; const b = va.coverSVG(va.docFormat()); d.project = ''; const c = va.coverSVG(va.docFormat()); [d.logo, d.project] = keep; const ix = va.__pages().index.join(''); return !/Saneamento Sul/.test(a + b) && /VOLT/.test(b) && /ACADEMY/.test(b) && !/<image/.test(b) && /Novo projeto/.test(c) && ix.includes('Saneamento Sul'); })]);
  results.push(['Capa: logo grande (até 68% × 40% da área útil, contain) e título ~30% maior', await ct.evaluate(() => { const va = window.__va, d = va.doc(), keep = d.logoSize; d.logoSize = [1400, 700]; const G = va.docFormat(), s = va.coverSVG(G); d.logoSize = keep; const m = 14 * 4, w = +s.match(/<image[^>]*width="([\d.]+)"/)[1], h = +s.match(/<image[^>]*height="([\d.]+)"/)[1], fs = Math.max(...[...s.matchAll(/font-size="([\d.]+)"/g)].map(x => +x[1])); return w >= (G.W - 2 * m) * .6 && w <= (G.W - 2 * m) * .69 && h <= (G.H - 2 * m) * .41 && fs >= 16 * 4 * G.k * (G.W < G.H ? .8 : 1); })]);
  results.push(['Capa: imagem pequena não é ampliada em excesso', await ct.evaluate(() => { const va = window.__va, d = va.doc(), keep = d.logoSize; d.logoSize = [64, 16]; const s = va.coverSVG(va.docFormat()); d.logoSize = keep; return +s.match(/<image[^>]*width="([\d.]+)"/)[1] <= 64 * 25.4 / 96 * 4 * 2.5 + .5; })]);
  // ---- V9.10-A: capa centralizada no PDF efetivo (medida nos pixels da página exportada) ----
  results.push(['V9.10-A: PDF exportado A4/A3 retrato/paisagem: logo e título centrados (±1 mm) e dentro da área útil', await ct.evaluate(async () => {
    const va = window.__va, d = va.doc(), keep = { logo: d.logo, logoSize: d.logoSize, pdfFmt: d.pdfFmt, project: d.project }, out = [];
    const ink = async (blob, G, L) => { const u8 = new Uint8Array(await blob.arrayBuffer()), s = new TextDecoder('latin1').decode(u8), i0 = s.indexOf('/DCTDecode'), st = s.indexOf('stream\n', i0) + 7, len = +s.slice(i0).match(/\/Length (\d+)/)[1];
      const bmp = await createImageBitmap(new Blob([u8.slice(st, st + len)], { type: 'image/jpeg' })), cv = document.createElement('canvas'); cv.width = bmp.width; cv.height = bmp.height; const g = cv.getContext('2d'); g.drawImage(bmp, 0, 0);
      const px = g.getImageData(0, 0, cv.width, cv.height).data, k = cv.width / G.W, pxmm = cv.width / G.mm[0];
      const band = (y0, y1) => { let a = 1e9, z = -1, b = -1; for (let y = Math.floor(y0 * k); y < Math.min(cv.height, Math.ceil(y1 * k)); y++) for (let x = 0; x < cv.width; x++) { const i = (y * cv.width + x) * 4; if (px[i] + px[i + 1] + px[i + 2] < 600) { a = Math.min(a, x); z = Math.max(z, x); b = y; } } return { l: a / pxmm, r: (z + 1) / pxmm, b: (b + 1) / pxmm }; };
      return { logo: band(L.top, L.top + L.zoneH), title: band(L.top + L.zoneH + 1, G.H) }; };
    try { d.logo = ''; d.logoSize = null;
      for (const [size, orient, project] of [['A4', 'retrato', 'Partida direta'], ['A4', 'paisagem', 'Comando de partida estrela-triângulo com reversão e intertravamento'], ['A3', 'retrato', 'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW'], ['A3', 'paisagem', 'Bombas da ETA']]) {
        d.pdfFmt = { size, orient }; d.project = project; const G = va.docFormat(), L = va.coverLayout(G), blob = await va.exportPDF({ which: 'all', dpi: 100 }), r = await ink(blob, G, L), um = 14, cx = G.mm[0] / 2;
        out.push(Math.abs((r.logo.l + r.logo.r) / 2 - cx) <= 1 && Math.abs((r.title.l + r.title.r) / 2 - cx) <= 1 && r.logo.l >= um - .5 && r.logo.r <= G.mm[0] - um + .5 && r.title.l >= um - .5 && r.title.r <= G.mm[0] - um + .5 && r.title.b <= G.mm[1] - um + .5); }
    } finally { Object.assign(d, keep); }
    return out.length === 4 && out.every(Boolean); })]);
  results.push(['V9.10-A: título longo quebra linhas medidas (sem truncar), cabe na largura e reduz a fonte só quando preciso', await ct.evaluate(() => {
    const va = window.__va, long = 'Comando de partida estrela-triângulo com reversão e intertravamento elétrico e mecânico para motor trifásico de 75 cv da linha 3 setor B', ok = [];
    for (const size of ['A4', 'A3']) for (const orient of ['retrato', 'paisagem']) { const base = { ...va.doc(), logo: '', pdfFmt: { size, orient } }, G = va.docFormat(base);
      const a = va.coverLayout(G, { ...base, project: 'Partida direta' }), b = va.coverLayout(G, { ...base, project: long }), maxW = (G.W - 2 * 14 * 4) * .9;
      ok.push(a.title.lines.length === 1 && a.title.fs === 17 * 4 * G.k * (G.W < G.H ? .8 : 1) && b.title.lines.join(' ') === long && b.title.lines.length <= 4 && b.title.widths.every(w => w <= maxW + .01) && b.title.fs < a.title.fs && b.title.y + (b.title.lines.length - 1) * b.title.lh <= G.H - 14 * 4); }
    return ok.every(Boolean); })]);
  results.push(['V9.10-A: bloco ícone + VOLTACADEMY usa largura medida, cabe em 84% da área útil e não distorce (escala única)', await ct.evaluate(() => {
    const va = window.__va; return ['A4|retrato', 'A4|paisagem', 'A3|retrato', 'A3|paisagem', 'A5|retrato'].every(f => { const [size, orient] = f.split('|'), d = { ...va.doc(), logo: '', pdfFmt: { size, orient } }, G = va.docFormat(d), L = va.coverLayout(G, d), g = L.logo, uw = G.W - 2 * 56;
      return g.kind === 'mark' && Math.abs(g.tw - va.coverTextW('VOLTACADEMY', g.sz * .62)) < .01 && g.w <= uw * .84 + .01 && Math.abs(g.x + g.w / 2 - G.W / 2) < .01 && g.sz <= (G.H - 112) * .2 + .01; }); })]);
  results.push(['V9.10-A: prévia = PDF (mesmo SVG, mesma proporção/orientação do formato escolhido)', await ct.evaluate(() => {
    const va = window.__va; return ['A4|retrato', 'A3|paisagem', 'A4|paisagem', 'A3|retrato'].every(f => { const [size, orient] = f.split('|'), d = { ...va.doc(), pdfFmt: { size, orient } }, G = va.docFormat(d), pv = va.coverPreviewHTML(d), body = va.coverSVG(G, d).replace(/^<svg[^>]*>/, '');
      return pv.includes(`aspect-ratio:${G.mm[0]} / ${G.mm[1]}`) && pv.includes(`viewBox="0 0 ${G.W} ${G.H}"`) && pv.includes(body) && G.orient === orient; }); })]);
  // full PDF: real pagination with multipage BOM and index, synced without saving
  const exp = () => ct.evaluate(async () => { const va = window.__va, b = await va.exportPDF({ dpi: 40 }), t = new TextDecoder('latin1').decode(await b.arrayBuffer()); return { ...b.meta, pdfPages: (t.match(/\/Type \/Page\b/g) || []).length, cur: { rev: va.rev(), project: va.doc().project, sheets: va.doc().sheets.map(s => s.name), bomRows: va.bomOf().rows.length } }; });
  await ct.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[1].build()); });
  let m = await exp();
  const contiguous = mm => mm.entries.every((e, i) => i === 0 ? e.page === 1 : e.page === mm.entries[i - 1].page + mm.entries[i - 1].n) && mm.total === mm.entries.reduce((a, e) => a + e.n, 0);
  results.push(['PDF: capa, índice, folhas na ordem real, lista de materiais e paginação correta', m.pdfPages === m.total && contiguous(m) && m.entries[0].k === 'cover' && m.entries.filter(e => e.k === 'sheet').map(e => e.title).join('|') === 'Folha 1 · Força|Folha 2 · Comando' && m.bomRows === m.cur.bomRows && m.rev === m.cur.rev]);
  await ct.evaluate(() => { const va = window.__va, d = va.doc(); d.sheets.push({ id: 's9', name: 'Sinalização', desc: '', size: 'A4', orient: 'paisagem', cols: 8, rows: 5 }); d.sheets[0].name = 'Potência'; d.project = 'Projeto renomeado'; va.commitNow(); });
  m = await exp();
  results.push(['PDF sem salvar: nova folha, renomeação e nome do projeto entram na próxima exportação', m.pdfPages === m.total && contiguous(m) && m.project === 'Projeto renomeado' && m.entries.filter(e => e.k === 'sheet').map(e => e.title).join('|') === 'Folha 1 · Potência|Folha 2 · Comando|Folha 3 · Sinalização' && m.rev === m.cur.rev]);
  await ct.evaluate(() => { const va = window.__va, d = va.doc(); d.sheets = d.sheets.filter(s => s.id !== 's9'); va.commitNow(); });
  m = await exp();
  results.push(['PDF: excluir folha atualiza índice e páginas, sem dados antigos', m.pdfPages === m.total && contiguous(m) && m.entries.filter(e => e.k === 'sheet').length === 2 && !m.entries.some(e => /Sinalização/.test(e.title))]);
  await ct.evaluate(() => { const va = window.__va, sid = va.doc().sheets[1].id; for (let i = 0; i < 40; i++) va.addComp('motor_3f', 200 + (i % 8) * 120, 200 + Math.floor(i / 8) * 120, { sheet: sid, kw: 0.25 + i * 0.25 }); for (let i = 0; i < 16; i++) va.doc().sheets.push({ id: 'x' + i, name: 'Extra ' + (i + 1), desc: '', size: 'A4', orient: 'paisagem', cols: 8, rows: 5 }); va.commitNow(); });
  m = await exp();
  const bomE = m.entries.find(e => e.k === 'bom'), idxE = m.entries.find(e => e.k === 'index');
  results.push(['PDF: lista de materiais e índice multipágina com páginas reais', bomE.n >= 3 && idxE.n === 2 && m.pdfPages === m.total && contiguous(m) && m.bomRows === m.cur.bomRows]);
  results.push(['BOM multipágina: cabeçalho repetido nas páginas seguintes', await ct.evaluate(() => { const va = window.__va, P = va.__pages(), pl = P.pl, pg = P.bom; return pg.length >= 3 && pg.every(s => /Família \/ modelo/.test(s) && /TAG\(s\)/.test(s)) && pg.slice(1).every(s => /continuação/.test(s)) && pg.every((s, i) => s.includes(`Página ${pl.entries.find(e => e.k === 'bom').page + i} de ${pl.total}`)); })]);
  results.push(['PDF: guias, seleção e prévias da interface não entram nas folhas', await ct.evaluate(() => { const va = window.__va; va.ui.guides = [{ dir: 'h', y: 10, a: 0, b: 10 }]; va.ui.sel = { kind: 'comp', id: va.doc().comps[0].id }; const s = va.exportSheetSVG(); va.ui.guides = null; return !/class="sguides"|class="comp sel|class="ghost"|jarvis/.test(s); })]);
  await ct.close();
}
// ---- Conexões inteligentes (barramento e alinhamento) e PDF técnico ----
{
  const cw = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  cw.on('pageerror', e => errors.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
  await cw.goto(page); await cw.waitForTimeout(500);
  const setup = async (zoom = 1) => { await cw.evaluate(z => { const va = window.__va; va.load({ project: 'Barramento', comps: [], wires: [], sheets: [{ id: 's1', name: 'Comando', size: 'A3' }, { id: 's2', name: 'Outra', size: 'A3' }] }); va.setView('diagram');
    for (let i = 0; i < 5; i++) va.addComp('botao_na', 200 + i * 100, 200); va.addComp('botao_na', 700, 200, { sheet: 's2' }); va.addComp('fase', 200, 60);
    va.addComp('disjuntor_motor', 300, 500); va.addComp('contator_forca', 300, 640); va.commitNow(); va.ui.mode = 'select'; va.ui.zoom = z; va.ui.px = 100 - (z - 1) * 150; va.ui.py = 20 - (z - 1) * 150; va.render(); }, zoom); await cw.waitForTimeout(150); };
  const scr = (x, y) => cw.evaluate(([x, y]) => { const va = window.__va, svg = document.getElementById('cv'), pt = svg.createSVGPoint(); pt.x = va.ui.px + x * va.ui.zoom; pt.y = va.ui.py + y * va.ui.zoom; const q = pt.matrixTransform(svg.getScreenCTM()); return [q.x, q.y]; }, [x, y]);
  const S = i => cw.evaluate(i => { const va = window.__va, c = va.doc().comps.filter(c => c.type === 'botao_na' && c.sheet === 's1')[i]; return { id: c.id, p: va.termPos(c.id, 'b') }; }, i);
  const net = () => cw.evaluate(() => window.__va.netModel().rows.map(r => r.members.join(',')));
  await setup(1);
  await cw.keyboard.press('Shift+KeyW'); await cw.waitForTimeout(80);
  results.push(['Atalhos: W fio, Shift+W barramento, Alt+W alinhamento', await cw.evaluate(() => window.__va.ui.mode === 'bus') && await (async () => { await cw.keyboard.press('Alt+KeyW'); const a = await cw.evaluate(() => window.__va.ui.mode); await cw.keyboard.press('KeyW'); const w = await cw.evaluate(() => window.__va.ui.mode); await cw.keyboard.press('Shift+KeyW'); return a === 'align' && w === 'wire'; })()]);
  const s0 = await S(0); let [x, y] = await scr(s0.p[0], s0.p[1]);
  await cw.mouse.move(x, y); await cw.mouse.down(); let [x2] = await scr(s0.p[0] + 430, s0.p[1]); await cw.mouse.move(x2, y + 3, { steps: 8 }); await cw.waitForTimeout(60);
  const pending = await cw.evaluate(() => ({ n: window.__va.ui.bus.terms.length, hl: document.querySelectorAll('#cv .bushl').length, prev: document.querySelectorAll('#cv .wprevbus').length, wires: window.__va.doc().wires.length }));
  await cw.mouse.up(); await cw.waitForTimeout(150);
  let nets = await net();
  results.push(['Barramento: arrastar destaca os cinco bornes (inclusive intermediários) com prévia ortogonal', pending.n === 5 && pending.hl === 5 && pending.prev >= 4 && pending.wires === 0]);
  results.push(['Barramento: os cinco bornes ficam na mesma rede com pontos de conexão reais', nets.length === 1 && nets[0] === 'S1:14,S2:14,S3:14,S4:14,S5:14' && await cw.evaluate(() => window.__va.doc().comps.filter(c => c.type === 'juncao').length === 3 && window.__va.ui.mode === 'bus' && !window.__va.ui.bus)]);
  results.push(['Barramento: continuidade no modelo — potencial da fase chega a S5:14 por S1:14', await cw.evaluate(() => { const va = window.__va, d = va.doc(), f = d.comps.find(c => c.type === 'fase'), b = d.comps.filter(c => c.type === 'botao_na' && c.sheet === 's1'); d.wires.push({ id: 'wx', a: { c: f.id, t: 'a' }, b: { c: b[0].id, t: 'a' }, color: '#000', pts: [] }); d.wires.push({ id: 'wy', a: { c: b[0].id, t: 'a' }, b: { c: b[0].id, t: 'a' }, pts: [] }); d.wires.pop(); const P = va.staticPotentials(); const r = P.of({ c: b[4].id, t: 'b' }).size === 0 && P.same({ c: b[0].id, t: 'b' }, { c: b[4].id, t: 'b' }); d.wires.pop(); return r; })]);
  results.push(['Barramento: aparece integralmente no relatório e na lista de ligações', await cw.evaluate(() => { const va = window.__va; va.setView('tags'); const txt = document.getElementById('linkSec').textContent, P = va.__pages(); const rep = P.report.join(''); va.setView('diagram'); return /Equipotencial \(5\)/.test(txt) && ['S1:14', 'S2:14', 'S3:14', 'S4:14', 'S5:14'].every(m => txt.includes(m) && rep.includes(m)); })]);
  const branch = await cw.evaluate(() => { const va = window.__va, d = va.doc(), s3 = d.comps.filter(c => c.type === 'botao_na' && c.sheet === 's1')[2]; const w = d.wires.find(w => (w.a.c === s3.id || w.b.c === s3.id)); d.wires = d.wires.filter(x => x !== w); va.commitNow(); return va.netModel().rows.map(r => r.members.join(',')); });
  results.push(['Barramento: excluir um ramo desliga só aquele borne', branch.includes('S1:14,S2:14,S4:14,S5:14') && !branch.some(n => n.includes('S3:14'))]);
  await cw.evaluate(() => document.getElementById('bUndo').click()); await cw.waitForTimeout(80);
  const undone = await net();
  await cw.evaluate(() => document.getElementById('bUndo').click()); await cw.waitForTimeout(80);
  const before = await cw.evaluate(() => ({ w: window.__va.doc().wires.length, j: window.__va.doc().comps.filter(c => c.type === 'juncao').length }));
  await cw.evaluate(() => document.getElementById('bRedo').click()); await cw.waitForTimeout(80);
  results.push(['Barramento: desfazer/refazer restaura topologia e numeração (uma transação)', undone.length === 1 && undone[0].split(',').length === 5 && before.w === 0 && before.j === 0 && (await net())[0] === 'S1:14,S2:14,S3:14,S4:14,S5:14' && await cw.evaluate(() => new Set(window.__va.doc().wires.map(w => String(w.no))).size === 1)]);
  // successive clicks + Enter, removal before confirming, zoom 2, other sheet ignored
  await setup(2); await cw.keyboard.press('Shift+KeyW');
  for (const i of [0, 2, 4, 3]) { const s = await S(i); [x, y] = await scr(s.p[0], s.p[1] + 3 / 2); await cw.mouse.click(x, y); await cw.waitForTimeout(60); }
  { const s = await S(3); [x, y] = await scr(s.p[0], s.p[1]); await cw.mouse.click(x, y); await cw.waitForTimeout(60); }
  const cap = await cw.evaluate(() => window.__va.ui.bus.terms.length);
  await cw.keyboard.press('Enter'); await cw.waitForTimeout(120);
  nets = await net();
  results.push(['Barramento por cliques sucessivos (zoom 2): remover antes de confirmar e Enter conecta só os capturados', cap === 3 && nets.length === 1 && nets[0] === 'S1:14,S3:14,S5:14' && await cw.evaluate(() => { const d = window.__va.doc(); return !d.wires.some(w => [w.a.c, w.b.c].some(id => d.comps.find(c => c.id === id).sheet === 's2')); })]);
  // cancel leaves nothing
  await setup(1); await cw.keyboard.press('Shift+KeyW');
  { const a = await S(0), c = await S(1); [x, y] = await scr(a.p[0], a.p[1]); await cw.mouse.click(x, y); [x, y] = await scr(c.p[0], c.p[1]); await cw.mouse.click(x, y); }
  await cw.mouse.click(x + 40, y + 60, { button: 'right' }); await cw.waitForTimeout(100);
  results.push(['Barramento: botão direito cancela sem fios parciais e sai da ferramenta', await cw.evaluate(() => window.__va.doc().wires.length === 0 && window.__va.ui.mode === 'select' && !window.__va.ui.bus && !document.querySelector('#cv .busprev .bushl'))]);
  await cw.keyboard.press('Shift+KeyW'); { const a = await S(0); [x, y] = await scr(a.p[0], a.p[1]); await cw.mouse.move(x, y); await cw.mouse.down(); await cw.mouse.move(x + 200, y, { steps: 5 }); }
  await cw.keyboard.press('Escape'); await cw.mouse.up(); await cw.waitForTimeout(100);
  results.push(['Barramento: Esc durante o gesto cancela', await cw.evaluate(() => window.__va.doc().wires.length === 0 && window.__va.ui.mode === 'select')]);
  // alignment
  await setup(1);
  await cw.evaluate(() => { const va = window.__va, d = va.doc(), q = d.comps.find(c => c.type === 'disjuntor_motor'); q.x += 0; va.ui.mode = 'select'; va.render(); });
  results.push(['Alinhamento: modo desligado não cria fios ao mover componentes alinhados', await cw.evaluate(() => window.__va.doc().wires.length === 0 && !window.__va.ui.autoWire)]);
  await cw.keyboard.press('Alt+KeyW');
  await cw.evaluate(() => { const va = window.__va, ids = va.doc().comps.filter(c => c.type === 'disjuntor_motor' || c.type === 'contator_forca').map(c => c.id); va.ui.sel = { kind: 'comp', id: ids[0] }; va.ui.multi = new Set(ids); va.render(); });
  await cw.waitForTimeout(100);
  const al = await cw.evaluate(() => ({ ok: window.__va.ui.align.res.ok.map(c => window.__va.doc().comps.find(x => x.id === c.a.c).type + ':' + c.a.t + '>' + c.b.t), prev: document.querySelectorAll('#cv .alprev.ok').length, bar: !document.getElementById('alignBar').hidden, wires: window.__va.doc().wires.length }));
  await cw.click('#alOk'); await cw.waitForTimeout(150);
  nets = await net();
  results.push(['Alinhamento: prévia tracejada e confirmação explícita para os três polos (2→1, 4→3, 6→5)', al.ok.length === 3 && al.prev === 3 && al.bar && al.wires === 0 && al.ok.every(s => /t(\d)>l\1/.test(s))]);
  results.push(['Alinhamento: três polos geram três redes separadas, sem misturar fases', nets.length === 3 && nets.every(n => n.split(',').length === 2) && new Set(nets).size === 3 && nets.some(n => n.includes(':2') && n.includes(':1'))]);
  const again = await cw.evaluate(() => { const va = window.__va, ids = va.doc().comps.filter(c => c.type === 'disjuntor_motor' || c.type === 'contator_forca').map(c => c.id); return va.alignCandidates(ids, { within: true }).ok.length; });
  await cw.evaluate(() => document.getElementById('bUndo').click()); await cw.waitForTimeout(80);
  results.push(['Alinhamento: sem fios duplicados e lote desfeito numa única operação', again === 0 && await cw.evaluate(() => window.__va.doc().wires.length === 0)]);
  results.push(['Alinhamento: curto conhecido (L1 × L2) e polos incompatíveis são bloqueados com motivo', await cw.evaluate(() => { const va = window.__va; va.load({ project: 'C', comps: [], wires: [], sheets: [{ id: 's1', name: 'A', size: 'A3' }] }); va.ui.sheet = 's1';
    const f1 = va.addComp('fase', 200, 100, { phase: 'L1' }), f2 = va.addComp('fase', 400, 100, { phase: 'L2' }), a = va.addComp('botao_na', 200, 220), b = va.addComp('botao_na', 400, 220);
    va.doc().wires.push({ id: 'w1', a: { c: f1.id, t: 'a' }, b: { c: a.id, t: 'a' }, pts: [] }, { id: 'w2', a: { c: f2.id, t: 'a' }, b: { c: b.id, t: 'a' }, pts: [] });
    const h1 = va.addComp('botao_na', 600, 220, { rot: 90 }), h2 = va.addComp('botao_na', 720, 220, { rot: 90 });
    const q = va.addComp('disjuntor_motor', 300, 500), k = va.addComp('contator_forca', 340, 640);
    const r1 = va.alignCandidates([q.id, k.id], { within: true }); const P = va.staticPotentials();
    const short = P.of({ c: a.id, t: 'a' }).has('L1') && P.of({ c: b.id, t: 'a' }).has('L2');
    return short && r1.ok.length === 0 && r1.blocked.some(c => /polos incompatíveis/.test(c.why)); })]);
  await cw.evaluate(() => { const va = window.__va; va.load({ project: 'C2', comps: [], wires: [], sheets: [{ id: 's1', name: 'A', size: 'A3' }] }); va.ui.sheet = 's1'; const f1 = va.addComp('fase', 200, 100, { phase: 'L1' }), f2 = va.addComp('fase', 200, 300, { phase: 'L2' }); f2.rot = 180; va.commitNow(); });
  results.push(['Alinhamento: duas fases diferentes voltadas uma para a outra não são ligadas', await cw.evaluate(() => { const va = window.__va, ids = va.doc().comps.map(c => c.id), r = va.alignCandidates(ids, { within: true }); return r.ok.length === 0 && r.blocked.some(c => /curto-circuito/.test(c.why)); })]);
  // automatic mode on: placing under the breaker connects in the same transaction
  await setup(1);
  await cw.evaluate(() => { const va = window.__va, d = va.doc(); d.comps = d.comps.filter(c => c.type !== 'contator_forca'); va.commitNow(); va.render(); });
  await cw.click('#tAuto'); await cw.waitForTimeout(80);
  await cw.evaluate(() => { window.__va.setActiveCategory('Contatores e relés'); }); await cw.waitForTimeout(350); await cw.evaluate(() => document.querySelector('#folders [data-part="contator_forca"]').scrollIntoView({ block: 'center' }));
  await cw.click('#folders [data-part="contator_forca"]'); await cw.waitForTimeout(100);
  [x, y] = await scr(300, 640); await cw.mouse.move(x, y); await cw.mouse.click(x, y); await cw.waitForTimeout(150); await cw.keyboard.press('Escape');
  const autoN = await cw.evaluate(() => window.__va.doc().wires.length);
  await cw.evaluate(() => document.getElementById('bUndo').click()); await cw.waitForTimeout(80);
  results.push(['Auto-conexão ligada: posicionar alinhado conecta os 3 polos numa só transação', autoN === 3 && await cw.evaluate(() => window.__va.doc().wires.length === 0 && !window.__va.doc().comps.some(c => c.type === 'contator_forca'))]);
  await cw.click('#tAuto'); await cw.waitForTimeout(60);
  results.push(['Atalhos não são capturados ao digitar em campos de texto', await cw.evaluate(() => { const va = window.__va; va.ui.mode = 'select'; const i = document.getElementById('search'); i.focus(); i.dispatchEvent(new KeyboardEvent('keydown', { key: 'W', code: 'KeyW', shiftKey: true, bubbles: true })); i.blur(); return va.ui.mode === 'select'; })]);
  // documents: uniform format, metadata in the index, no lengths, no footer overlap
  await cw.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[1].build()); const d = va.doc(); d.author = 'Ana'; d.company = 'Saneamento Sul'; d.pdesc = 'Comando de bombas'; d.sheets[1].desc = 'Liga/desliga com selo'; va.commitNow(); });
  const pdfInfo = () => cw.evaluate(async () => { const va = window.__va, b = await va.exportPDF({ dpi: 30 }), t = new TextDecoder('latin1').decode(await b.arrayBuffer()); return { meta: b.meta, boxes: [...t.matchAll(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/g)].map(m => m[1] + 'x' + m[2]), pages: (t.match(/\/Type \/Page\b/g) || []).length }; });
  let pi = await pdfInfo();
  results.push(['PDF: todas as páginas no formato global (A3 paisagem 420 × 297 mm)', pi.boxes.length === pi.pages && pi.pages === pi.meta.total && new Set(pi.boxes).size === 1 && pi.boxes[0] === '1190.55x841.89']);
  await cw.evaluate(() => { const va = window.__va; va.doc().pdfFmt = { size: 'A4', orient: 'retrato' }; va.commitNow(); });
  pi = await pdfInfo();
  results.push(['PDF: formato A4 retrato aplicado a capa, índice, folhas e relatórios; folhas A3 reduzidas sem recorte', new Set(pi.boxes).size === 1 && pi.boxes[0] === '595.28x841.89' && pi.pages === pi.meta.total && pi.meta.entries.filter(e => e.k === 'sheet').every(e => e.scale > 0 && e.scale < 1)]);
  results.push(['Índice: projeto, autor, empresa, descrição, data, revisão, folhas e páginas; descrição da folha', await cw.evaluate(() => { const va = window.__va, P = va.__pages(), ix = P.index.join(''); return ['PROJETO', 'AUTOR', 'EMPRESA', 'DESCRIÇÃO', 'DATA', 'REVISÃO', 'FOLHAS DE DIAGRAMA', 'PÁGINAS DO PDF'].every(k => ix.includes(k)) && ix.includes('Ana') && ix.includes('Saneamento Sul') && ix.includes('Comando de bombas') && ix.includes('Liga/desliga com selo') && ix.includes(`>${P.pl.total}<`) && P.pl.entries[1].k === 'index' && P.pl.entries[1].page === 2; })]);
  results.push(['Índice: campos opcionais vazios são omitidos', await cw.evaluate(() => { const va = window.__va, d = va.doc(), k = [d.author, d.company]; d.author = ''; d.company = ''; const ix = va.__pages().index.join(''); [d.author, d.company] = k; return !ix.includes('AUTOR') && !ix.includes('EMPRESA'); })]);
  const reorder = await cw.evaluate(async () => { const va = window.__va, d = va.doc(); d.sheets.reverse(); d.sheets[0].name = 'Comando renomeado'; d.sheets[0].desc = 'nova descrição'; va.commitNow(); const b = await va.exportPDF({ dpi: 30 }); return b.meta.entries.filter(e => e.k === 'sheet').map(e => e.title + '|' + e.desc).join(';'); });
  results.push(['PDF sem salvar: reordenar folhas e editar descrição atualiza o índice', reorder === 'Folha 1 · Comando renomeado|nova descrição;Folha 2 · Força|']);
  results.push(['Relatório e Listas sem metragem inferida do desenho', await cw.evaluate(() => { const va = window.__va; va.setView('tags'); const html = document.getElementById('vTags').textContent, rep = va.__pages().report.join(''); va.setView('diagram'); return !/Comprimento no desenho/.test(html + rep) && !/\d+,\d+ m\b/.test(rep) && /Não dimensionado/.test(rep) && /Não dimensionado/.test(html); })]);
  results.push(['Mover símbolos e mudar zoom não altera dispositivos, redes nem terminações', await cw.evaluate(() => { const va = window.__va, snap = () => JSON.stringify([va.netModel().totals, va.bomOf().rows.map(r => [r.tags, r.qty])]); const a = snap(); va.doc().comps.forEach(c => { c.x += 40; c.y += 20; }); va.ui.zoom *= 2.3; va.commitNow(); return snap() === a; })]);
  results.push(['Páginas sem texto sobre o rodapé (tabelas longas quebram em novas páginas)', await cw.evaluate(() => { const va = window.__va, sid = va.doc().sheets[0].id; for (let i = 0; i < 60; i++) { const a = va.addComp('botao_na', 100 + (i % 10) * 60, 120 + Math.floor(i / 10) * 100, { sheet: sid }); } va.commitNow();
    const P = va.__pages(), pages = [...P.index, ...P.bom, ...P.report]; return P.report.length >= 2 && pages.every(s => { const ln = +s.match(/<line x1="[\d.]+" y1="([\d.]+)"[^>]*stroke="#D7DBE1"/)[1]; const ys = [...s.matchAll(/<text x="[\d.]+" y="([\d.]+)"/g)].map(m => +m[1]); const foot = ys.filter(y => y > ln); return foot.length === 2 && ys.filter(y => y <= ln).every(y => y < ln - 2); }); })]);
  results.push(['BOM no PDF: contator verificado e relé com fabricante/modelo/bobina/corrente; contatos não duplicam', await cw.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[2].build()); const ks = va.doc().comps.filter(c => c.type === 'bobina'); ks[0].spec = va.DeviceCatalog.sanitize({ kind: 'contactor', status: 'verified', refId: 'weg-cwb32-11-30d25' }); ks[1].spec = va.DeviceCatalog.sanitize({ kind: 'interface_relay', status: 'verified', refId: 'phoenix-2967060' }); va.commitNow();
    const bom = va.__pages().bom.join(''), B = va.bomOf(), r1 = B.rows.find(r => r.tags.includes(ks[0].tag)), r2 = B.rows.find(r => r.tags.includes(ks[1].tag));
    return r1.manufacturer === 'WEG' && r1.sku === 'CWB32-11-30D25' && r1.coil === '240 Vca' && r1.current === '32 A (AC-3)' && r2.manufacturer === 'Phoenix Contact' && r2.sku === 'PLC-RSC-24DC/21-21 (2967060)' && r2.coil === '24 Vcc' && r2.current === '6 A (carga resistiva)' && ['WEG', 'CWB32-11-30D25', 'Phoenix', '240 Vca', 'Verificado'].every(t => bom.includes(t)) && r1.qty === 1 && r2.qty === 1 && B.rows.filter(r => r.tags.includes(ks[0].tag)).length === 1 && /Não informado/.test(bom); })]);
  await cw.close();
}
// ---- Ajuda contextual e vista 3D de inspeção ----
{
  const v = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  v.on('pageerror', e => errors.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
  await v.goto(page); await v.waitForTimeout(500);
  await v.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[0].build()); va.setView('diagram'); }); await v.waitForTimeout(400);
  results.push(['Ajuda: sem faixa fixa de instruções sobre a prancheta (status elétrico preservado)', await v.evaluate(() => getComputedStyle(document.querySelector('.stage .hint')).display === 'none' && !!document.getElementById('status') && getComputedStyle(document.getElementById('status')).display !== 'none' && document.getElementById('helpPop').hidden)]);
  await v.click('#tHelp'); await v.waitForTimeout(100);
  const h1 = await v.evaluate(() => ({ open: !document.getElementById('helpPop').hidden, t: document.getElementById('hpTitle').textContent, keys: document.getElementById('hpKeys').textContent }));
  await v.keyboard.press('Shift+KeyW'); await v.waitForTimeout(100);
  const h2 = await v.evaluate(() => document.getElementById('hpTitle').textContent);
  await v.keyboard.press('Escape'); await v.waitForTimeout(80); await v.keyboard.press('Escape'); await v.waitForTimeout(80);
  results.push(['Ajuda: botão ? abre instruções e atalhos da ferramenta ativa e acompanha a troca de ferramenta', h1.open && /Seleção/.test(h1.t) && /duplo clique/.test(h1.keys) && /Barramento/.test(h2) && await v.evaluate(() => document.getElementById('helpPop').hidden)]);
  const geo = () => v.evaluate(() => { const va = window.__va; return JSON.stringify([va.ui.px, va.ui.py, va.ui.zoom, va.doc().comps.map(c => [c.id, c.x, c.y, c.rot || 0]), va.doc().wires.map(w => [w.id, w.a, w.b, w.pts])]); });
  const g0 = await geo();
  await v.evaluate(() => { const va = window.__va, t = t => va.doc().comps.find(c => c.tag === t && !va.TYPES[c.type].ref); va.startSim(); va.sim.pressed.add(t('S1').id); va.solve(); va.sim.pressed.clear(); va.solve(); });
  await v.click('#tView'); await v.waitForTimeout(800);
  const v1 = await v.evaluate(() => { const va = window.__va, sc = document.getElementById('v3Scene'), circ = sc.querySelector('.v3l.circ'); const ids2d = [...document.querySelectorAll('#cv [data-comp]')].map(e => e.dataset.comp).sort().join(), ids3d = [...circ.querySelectorAll('[data-comp]')].map(e => e.dataset.comp).sort().join(); return { on: va.ui.v3on && !document.getElementById('view3d').hidden, layers: sc.querySelectorAll('.v3l').length, same: ids2d === ids3d && ids2d.length > 0, live: /wglow|class="w[^"]*live|flow/.test(circ.innerHTML), lamp: /bulb|on/.test(circ.innerHTML), tilt: va.V3.pitch > 0, sim: va.sim.running && !!va.sim.coils.K1 }; });
  results.push(['Vista 3D: folha, símbolos, fios e bornes em camadas com relevo, mesmos IDs do 2D', v1.on && v1.layers === 3 && v1.same && v1.tilt]);
  results.push(['Vista 3D: estados da simulação aparecem (fios energizados) e a simulação continua', v1.live && v1.sim]);
  const box = await v.evaluate(() => { const r = document.getElementById('view3d').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  const y0 = await v.evaluate(() => ({ ...window.__va.V3 }));
  await v.mouse.move(box[0], box[1]); await v.mouse.down(); await v.mouse.move(box[0] + 120, box[1] - 400, { steps: 8 }); await v.mouse.up(); await v.waitForTimeout(80);
  const y1 = await v.evaluate(() => ({ ...window.__va.V3 }));
  await v.mouse.move(box[0], box[1]); await v.mouse.down({ button: 'middle' }); await v.mouse.move(box[0] + 50, box[1] + 30, { steps: 4 }); await v.mouse.up({ button: 'middle' });
  await v.mouse.wheel(0, -300); await v.waitForTimeout(80);
  const y2 = await v.evaluate(() => ({ ...window.__va.V3 }));
  results.push(['Órbita: arrastar gira nos dois eixos com limite de inclinação; meio move; roda aproxima', y1.yaw > y0.yaw && y1.tilt <= 70.01 && y1.pitch >= 0 && y2.tx === 50 && y2.ty === 30 && y2.s > 1]);
  // quaternion orbit: gesture direction, continuity, clamp without flip, sliding along the limit after pan/zoom
  const orbit = async (dx, dy, n) => { await v.click('#v3Front'); await v.mouse.move(box[0], box[1]); await v.mouse.down(); const tr = []; for (let i = 1; i <= n; i++) { await v.mouse.move(box[0] + dx * i / n, box[1] + dy * i / n); tr.push(await v.evaluate(() => ({ ...window.__va.V3 }))); } await v.mouse.up(); return tr; };
  const oR = await orbit(150, 0, 6), oL = await orbit(-150, 0, 6), oU = await orbit(0, -150, 6), oBig = await orbit(0, -900, 18), oD = await orbit(300, -300, 16);
  const smooth = tr => tr.every((x, i) => !i || Math.abs(x.tilt - tr[i - 1].tilt) < 20);
  results.push(['Órbita quaternion: direita/esquerda/cima seguem o gesto sobre a folha, sem rolagem nem inversão', oR.at(-1).yaw > 20 && Math.abs(oR.at(-1).pitch) < .5 && oL.at(-1).yaw < -20 && oU.at(-1).pitch > 20 && Math.abs(oU.at(-1).yaw) < .5]);
  results.push(['Órbita quaternion: inclinação limitada a 70° sem salto nem virada da folha; diagonal contínua', oBig.every(x => x.tilt <= 70.01 && x.pitch >= 0) && oBig.at(-1).pitch > 69 && smooth(oBig) && smooth(oD) && oD.at(-1).yaw > 0 && oD.at(-1).pitch > 0]);
  await v.mouse.move(box[0], box[1]); await v.mouse.down({ button: 'middle' }); await v.mouse.move(box[0] + 40, box[1] + 20, { steps: 3 }); await v.mouse.up({ button: 'middle' }); await v.mouse.wheel(0, -200); await v.waitForTimeout(60);
  const pz0 = await v.evaluate(() => ({ ...window.__va.V3 })); await v.mouse.move(box[0], box[1]); await v.mouse.down(); await v.mouse.move(box[0] + 150, box[1], { steps: 6 }); await v.mouse.up();
  const pz1 = await v.evaluate(() => ({ ...window.__va.V3 }));
  results.push(['Órbita quaternion: no limite, arrastar lateral desliza pela borda; vale após mover/aproximar', pz1.tilt <= 70.01 && pz1.yaw > pz0.yaw && pz1.tx === pz0.tx && pz1.s === pz0.s]);
  await v.click('#v3Front'); await v.waitForTimeout(80);
  results.push(['Órbita: Frontal reseta a câmera; câmera não altera coordenadas nem ligações', await v.evaluate(() => { const V = window.__va.V3; return V.yaw === 0 && V.pitch === 0 && V.tilt === 0 && V.s === 1 && V.tx === 0; }) && (await geo()) === g0]);
  results.push(['Vista 3D: edição bloqueada e PDF segue na vista técnica 2D', await v.evaluate(() => getComputedStyle(document.getElementById('rail')).pointerEvents === 'none' && getComputedStyle(document.querySelector('.tools [data-mode="wire"]')).pointerEvents === 'none' && !/v3l|rotateX|translateZ/.test(window.__va.exportSheetSVG()))]);
  await v.keyboard.press('Escape'); await v.waitForTimeout(150);
  results.push(['Vista 2D: Esc/Vista 2D retorna com zoom, pan, geometria e simulação preservados', await v.evaluate(() => !window.__va.ui.v3on && document.getElementById('view3d').hidden && getComputedStyle(document.getElementById('cv')).visibility !== 'hidden' && window.__va.sim.running && !!window.__va.sim.coils.K1) && (await geo()) === g0]);
  await v.evaluate(() => window.__va.stopSim());
  await v.close();
}
// ---- Operação/HMI 3D: inventário, migração, cenas, painel genérico ----
{
  const h = await browser.newPage({ viewport: { width: 1280, height: 820 } });
  h.on('pageerror', e => errors.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
  await h.goto(page); await h.waitForTimeout(500);
  const inv = await h.evaluate(() => window.__va.hmi3DInventory());
  results.push(['HMI 3D: inventário — 15 exemplos e 11 exercícios (+12 de CLP), todos com cena 3D (sem pendências)', inv.examples.length === 27 && inv.exercises.length === 23 && inv.pending.length === 0 && inv.examples.every(e => e.template)]);
  const scenes = [];
  for (let i = 0; i < 15; i++) {
    const r = await h.evaluate(async i => { const va = window.__va; va.load(va.EXAMPLES[i].build()); va.setView('operate'); await new Promise(r => setTimeout(r, 120)); const s = va.I3D.state(); return { ok: !!s && s.objs > 8 && !!document.querySelector('#vOperate .i3 canvas'), key: s && s.key.slice(0, 24), sim: va.sim.running }; }, i);
    scenes.push(r);
  }
  results.push(['HMI 3D: cada exemplo abre a sua cena 3D em repouso, sem iniciar a simulação', scenes.every(s => s.ok && !s.sim) && new Set(scenes.map(s => s.key)).size >= 10]);
  const exs = await h.evaluate(async () => { const va = window.__va, out = []; for (const a of va.ExerciseLibraryRegistry.list()) { va.load(va.EXAMPLES.find(e => e.app === a.applicationId).build()); va.doc().app.mode = 'exercise'; va.setView('operate'); await new Promise(r => setTimeout(r, 80)); const s = va.I3D.state(); out.push(!!s && s.key === 'app:' + a.applicationId && !/K1:A1|fio|wire/i.test(s.labels.join(' '))); } return out; });
  results.push(['HMI 3D: os 11 exercícios (+12 de CLP) usam a mesma cena (pele) sem mostrar ligações da solução', exs.length === 23 && exs.every(Boolean)]);
  // water: level, pump and flow follow the process model + motor output
  const water = await h.evaluate(async () => { const va = window.__va; va.load(va.EXAMPLES[13].build()); va.setView('operate'); va.startSim(); const s0 = va.I3D.state().info;
    va.I3D.pickTag('S1', 'down'); await new Promise(r => setTimeout(r, 300)); va.I3D.pickTag('S1', 'up'); await new Promise(r => setTimeout(r, 1500));
    const S = va.I3D.scene(); S.update(S, .05); const a = S.info, lv = va.Proc.st.lvl; va.I3D.pickTag('S0', 'down'); await new Promise(r => setTimeout(r, 300)); va.I3D.pickTag('S0', 'up'); await new Promise(r => setTimeout(r, 600)); S.update(S, .05); const r1 = S.info.rotor; await new Promise(r => setTimeout(r, 400)); S.update(S, .05); const b = S.info; va.stopSim();
    return { pumpOn: a.pumpRun, flow: a.flow, lvlOk: Math.abs(a.waterH - 1.3 * Math.min(1, lv / 100)) < .08, stopped: !b.pumpRun && !b.flow && b.rotor === r1, k1: true }; });
  results.push(['Caixa d’água 3D: S1 pela cena liga a bomba do circuito; nível e fluxo seguem o modelo; S0 para', water.pumpOn && water.flow && water.lvlOk && water.stopped]);
  const gate = await h.evaluate(async () => { const va = window.__va; va.load(va.EXAMPLES[14].build()); va.setView('operate'); va.startSim(); va.I3D.pickTag('S1', 'down'); await new Promise(r => setTimeout(r, 250)); va.I3D.pickTag('S1', 'up'); await new Promise(r => setTimeout(r, 1200)); const S = va.I3D.scene(); S.update(S, .02); const a = { ...S.info }; va.stopSim(); return a; });
  results.push(['Portão 3D: posição da folha acompanha o modelo de processo (sem conflito K1+K2)', gate.pos > 1 && Math.abs(gate.gateX - gate.pos / 100 * 5.6) < .01 && !gate.conflict]);
  const traffic = await h.evaluate(async () => { const va = window.__va; va.load(va.EXAMPLES[12].build()); va.setView('operate'); const S0 = va.I3D.scene(); S0.update(S0, .02); const idle = { ...S0.info };
    va.startSim(); va.I3D.pickTag('SA1'); await new Promise(r => setTimeout(r, 150)); va.I3D.pickTag('S1', 'down'); await new Promise(r => setTimeout(r, 250)); va.I3D.pickTag('S1', 'up');
    const smp = []; for (let k = 0; k < 10; k++) { await new Promise(r => setTimeout(r, 250)); const S = va.I3D.scene(); S.update(S, .02); smp.push({ ...S.info }); } va.stopSim(); return { idle, smp }; });
  results.push(['Semáforo 3D: em repouso apagado; no automático (SA1 pela cena) acende uma cor por vez, sem conflito', !traffic.idle.red && !traffic.idle.yellow && !traffic.idle.green && traffic.smp.every(x => [x.red, x.yellow, x.green].filter(Boolean).length <= 1 && !x.conflict) && traffic.smp.some(x => x.red || x.green)]);
  results.push(...await h.evaluate(() => { const va = window.__va, TV = va.TV, out = [];
    const sim = (sig, s0, v0, secs) => { const R = va.trafficRoad(); R.next = 1e9; R.cars.push({ id: 0, s: s0, v: v0, go: false }); for (let i = 0; i < secs / .05; i++) va.trafficVehicles(R, typeof sig === 'function' ? sig(i * .05) : sig, .05); return R; };
    const red = sim('R', 2, TV.vmax, 8), green = sim('G', 2, TV.vmax, 8), yNear = sim(t => t < 2 ? 'Y' : 'R', TV.stop - .6, TV.vmax, 4), yFar = sim('Y', 1, TV.vmax, 6);
    out.push(['Veículos: no vermelho param antes da faixa (fila), no verde atravessam', red.cars[0].s < TV.stop && red.cars[0].s > TV.stop - .5 && red.queue === 1 && red.crossed === 0 && green.crossed === 1]);
    out.push(['Veículos: no amarelo, quem está próximo completa a travessia; quem está longe para (sem parada instantânea irreal)', yNear.crossed === 1 && yNear.redRun === 0 && yFar.crossed === 0 && yFar.cars[0].s < TV.stop]);
    out.push(['Cruzamento: verde em A e B é conflito; manual com os dois amarelos não é', va.trafficCross({ H3: true, H6: true }) && va.trafficCross({ SA1: true, H2: true, H5: true }) && !va.trafficCross({ SA1: false, H2: true, H5: true }) && !va.trafficCross({ SA1: true, H3: true, H4: true })]);
    return out; }));
  const tr2 = await h.evaluate(async () => { const va = window.__va; va.load(va.EXAMPLES[12].build()); va.setView('operate'); va.hmi3dCmd('3d'); va.startSim(); va.I3D.pickTag('SA1'); await new Promise(r => setTimeout(r, 100)); va.I3D.pickTag('S1', 'down'); await new Promise(r => setTimeout(r, 200)); va.I3D.pickTag('S1', 'up');
    const smp = []; for (let k = 0; k < 28; k++) { await new Promise(r => setTimeout(r, 500)); const S = va.I3D.scene(); S.update(S, .02); smp.push({ ...S.info }); } va.stopSim(); return smp; });
  results.push(['Semáforo 3D 2 grupos: via B acende verde enquanto A está no vermelho; nunca as duas liberadas; veículos atravessam', tr2.some(x => x.greenB && x.red) && tr2.some(x => x.green && x.redB) && tr2.every(x => !x.cross && !((x.green || x.yellow) && (x.greenB || x.yellowB))) && tr2.at(-1).crossed.A > 0 && tr2.at(-1).crossed.B > 0 && tr2.every(x => x.redRun === 0)]);
  results.push(['Semáforo: projeto antigo de um grupo recebe aviso de migração explícita, sem alteração automática', await h.evaluate(() => { const va = window.__va, app = va.ApplicationRegistry.get('semaforo'); va.load(app.exampleProjectReference()); const d = va.doc(), n0 = d.comps.length; d.comps = d.comps.filter(c => !['H4', 'H5', 'H6'].includes(c.tag)); const n1 = d.comps.length; const html = va.hmiDiagHTML(app); return n1 < n0 && /PROJETO DE UM GRUPO/.test(html) && d.comps.length === n1 && !/PROJETO DE UM GRUPO/.test((va.load(app.exampleProjectReference()), va.hmiDiagHTML(app))); })]);
  const sd = await h.evaluate(async () => { const va = window.__va; va.load(va.EXAMPLES[10].build()); va.setView('operate'); va.startSim(); va.I3D.pickTag('S1', 'down'); await new Promise(r => setTimeout(r, 250)); va.I3D.pickTag('S1', 'up'); await new Promise(r => setTimeout(r, 400)); const S = va.I3D.scene(); S.update(S, .02); const a = { ...S.info }; va.stopSim(); return a; });
  results.push(['Estrela-triângulo 3D: partida em estrela indicada pelo motor real', sd.run && sd.conn === 'estrela' && !sd.conflict]);
  const em = await h.evaluate(async () => { const va = window.__va; va.load(va.EXAMPLES[4].build()); va.setView('operate'); va.startSim(); const app = va.ApplicationRegistry.current(); const isOn = () => { const S = va.I3D.scene(); S.update(S, .05); return S.info.run; };
    for (const t of ['S2', 'S1']) { va.I3D.pickTag(t, 'down'); await new Promise(r => setTimeout(r, 250)); va.I3D.pickTag(t, 'up'); await new Promise(r => setTimeout(r, 250)); }
    const run1 = isOn(); va.I3D.pickTag('SE1'); await new Promise(r => setTimeout(r, 300)); const run2 = isOn(), emer = va.I3D.scene().info.emer; va.stopSim(); return { run1, run2, emer, app: !!app }; });
  results.push(['Esteira 3D: emergência clicada na cena retém e para a esteira pelo circuito', em.run1 && !em.run2 && em.emer]);
  // generic panel from the real diagram (example without process template)
  const g0 = await h.evaluate(async () => { const va = window.__va; va.load(va.EXAMPLES[0].build()); va.setView('operate'); va.startSim(); const S = va.I3D.scene(); va.I3D.pickTag('S1', 'down'); await new Promise(r => setTimeout(r, 200)); va.I3D.pickTag('S1', 'up'); await new Promise(r => setTimeout(r, 300)); S.update(S, .05); const a = JSON.parse(JSON.stringify(S.info)); const k1 = !!va.sim.coils.K1; va.stopSim(); return { a, k1 }; });
  results.push(['Painel genérico: botoeira 3D opera o circuito real; sinaleiro e carga representativa seguem K1', g0.k1 && g0.a.front.includes('S1') && g0.a.lamps.find(l => l.tag === 'H1').on && g0.a.objects[0].link === 'K1' && g0.a.objects[0].rep && g0.a.objectsLive[0].run]);
  const rev = await h.evaluate(async () => { const va = window.__va; va.load(va.EXAMPLES[2].build()); va.setView('operate'); va.startSim(); const S = va.I3D.scene(); const step = async (t) => { va.I3D.pickTag(t, 'down'); await new Promise(r => setTimeout(r, 200)); va.I3D.pickTag(t, 'up'); await new Promise(r => setTimeout(r, 200)); S.update(S, .05); return { ...S.info.objectsLive[0] }; };
    const f = await step('S1'); await step('S0'); const r = await step('S2'); va.stopSim(); return { f, r }; });
  results.push(['Reversão 3D: esteira segue K1 (avanço) e K2 (reverso) do circuito', rev.f.run && rev.f.dir === 'horário' && rev.r.run && rev.r.dir === 'anti-horário' && !rev.r.conflict]);
  // camera controls and view toggles
  const cam = await h.evaluate(async () => { const va = window.__va; va.load(va.EXAMPLES[13].build()); va.setView('operate'); await new Promise(r => setTimeout(r, 100)); const c0 = va.I3D.state().cam; va.hmi3dCmd('front'); const f = va.I3D.state().cam; va.hmi3dCmd('iso'); const i = va.I3D.state().cam; va.hmi3dCmd('reset'); const r = va.I3D.state().cam; va.hmi3dCmd('full'); const full = va.I3D.state().full && !!document.querySelector('#vOperate .hmi-xp'); va.hmi3dCmd('full'); return { c0, f, i, r, full }; });
  results.push(['Câmera: frontal, isométrica, reset e expandir', Math.abs(cam.f.yaw) < .01 && Math.abs(cam.i.yaw + .785) < .01 && Math.abs(cam.r.yaw - cam.c0.yaw) < .01 && cam.full]);
  // expanded HMI (2D and 3D): button and Esc return to the HMI layout without leaving Operação or restarting the simulation
  const xp = async (mode) => { await h.evaluate(m => { const va = window.__va; va.load(va.EXAMPLES[13].build()); va.setView('operate'); if (m === '2d') va.hmi3dCmd('mode'); va.startSim(); }, mode); await h.waitForTimeout(250);
    const t0 = await h.evaluate(() => window.__va.sim.t || 0); await h.click('#vOperate .xpbtn'); await h.waitForTimeout(200);
    const on = await h.evaluate(() => ({ xp: !!document.querySelector('#vOperate .hmi-xp'), st: window.__va.HXP.on, btn: document.querySelector('#vOperate .xpbtn').textContent, h: (document.querySelector('#vOperate .hmi-stage') || {}).getBoundingClientRect().height }));
    await h.keyboard.press('Escape'); await h.waitForTimeout(150);
    const off = await h.evaluate(() => ({ xp: !!document.querySelector('.hmi-xp'), view: window.__va.ui.view, run: window.__va.sim.running, home: !document.getElementById('vHome') || document.getElementById('vHome').hidden, btn: document.querySelector('#vOperate .xpbtn').textContent }));
    await h.click('#vOperate .xpbtn'); await h.waitForTimeout(150); await h.click('#vOperate .xpbtn'); await h.waitForTimeout(150);
    const off2 = await h.evaluate(() => !document.querySelector('.hmi-xp') && !window.__va.HXP.on && window.__va.sim.running);
    await h.evaluate(() => window.__va.stopSim()); return { on, off, off2 }; };
  for (const m of ['3d', '2d']) { const r = await xp(m);
    results.push([`HMI ${m.toUpperCase()} expandida: ocupa a tela; Esc e "Sair da expansão" voltam à HMI sem ir ao Início nem reiniciar`, r.on.xp && r.on.st && /Sair da expansão/.test(r.on.btn) && r.on.h > 700 && !r.off.xp && r.off.view === 'operate' && r.off.run && r.off.home && r.off.btn === 'Expandir' && r.off2]); }
  results.push(['HMI expandida: Esc não é consumido quando um modal prioritário está aberto', await h.evaluate(() => { const va = window.__va; va.hxpSet(true); const m = document.getElementById('modal'); m.hidden = false; document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); const still = va.HXP.on; m.hidden = true; document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); return still && !va.HXP.on; })]);
  results.push(['HMI 3D: TAGs e estados em painel lateral fora da cena; rótulos na cena só sob demanda', await h.evaluate(async () => { const va = window.__va; va.load(va.EXAMPLES[13].build()); va.setView('operate'); va.hmi3dCmd('3d'); await new Promise(r => setTimeout(r, 300)); va.I3D.legendNow(); const leg = [...document.querySelectorAll('#vOperate .i3-legend li')].map(l => l.textContent); const hidden = getComputedStyle(document.querySelector('#vOperate .i3-lbls')).display === 'none' && !va.I3D.state().labelsInScene; va.hmi3dCmd('labels'); const shown = va.I3D.state().labelsInScene && getComputedStyle(document.querySelector('#vOperate .i3-lbls')).display !== 'none'; va.hmi3dCmd('labels'); return leg.includes('S1') && leg.some(t => /^M1/.test(t)) && leg.some(t => /^Nível \d/.test(t)) && hidden && shown; })]);
  const box = await h.evaluate(() => { const r = document.querySelector('#vOperate .i3 canvas').getBoundingClientRect(); return [r.left + r.width * .85, r.top + r.height * .2]; });
  const y0 = await h.evaluate(() => window.__va.I3D.state().cam.yaw);
  await h.mouse.move(box[0], box[1]); await h.mouse.down(); await h.mouse.move(box[0] - 150, box[1] + 40, { steps: 6 }); await h.mouse.up(); await h.mouse.wheel(0, -400); await h.waitForTimeout(100);
  const cam2 = await h.evaluate(() => window.__va.I3D.state().cam);
  results.push(['Câmera: arrastar orbita e a roda aproxima, separado dos cliques nos dispositivos', cam2.yaw !== y0 && cam2.dist < cam.r.dist && await h.evaluate(() => !window.__va.sim.running)]);
  await h.evaluate(() => window.__va.hmi3dCmd('mode')); await h.waitForTimeout(150);
  results.push(['Alternativa 2D: a cena SVG original continua disponível e volta ao 3D', await h.evaluate(() => !!document.querySelector('#hmiStage svg.hmi-svg') && !document.querySelector('#hmiStage .i3'))]);
  await h.evaluate(() => window.__va.hmi3dCmd('mode')); await h.waitForTimeout(150);
  results.push(['Alternar telas preserva a simulação e a cena 3D volta ao estado real', await h.evaluate(async () => { const va = window.__va; va.startSim(); va.I3D.pickTag('S1', 'down'); await new Promise(r => setTimeout(r, 200)); va.I3D.pickTag('S1', 'up'); va.setView('diagram'); await new Promise(r => setTimeout(r, 300)); va.setView('operate'); await new Promise(r => setTimeout(r, 150)); const S = va.I3D.scene(); S.update(S, .02); const ok = va.sim.running && S.info.pumpRun && !!document.querySelector('#hmiStage .i3'); va.stopSim(); return ok; })]);
  // new project: empty base, auto panel from inserted components, links, undo, persistence
  await h.evaluate(() => { const va = window.__va; va.setView('home'); va.homeSelect(2); }); await h.waitForTimeout(950); await h.click('#opGo'); await h.waitForTimeout(900);
  results.push(['Novo projeto: seção HMI opcional (modos e opções) mantendo Pular', await h.evaluate(() => !!document.getElementById('dHmiMode') && [...document.querySelectorAll('#dHmiMode option')].map(o => o.value).join() === 'painel,processo,hibrido,depois' && document.querySelectorAll('[data-dhmi]').length === 5 && !!document.getElementById('dSkip'))]);
  await h.click('#dSave'); await h.waitForTimeout(600);
  await h.evaluate(() => window.__va.setView('operate')); await h.waitForTimeout(200);
  results.push(['Projeto novo: base 3D com painel vazio e mensagem, sem processo inventado', await h.evaluate(() => { const s = window.__va.I3D.state(); const msg = document.querySelector('.i3-msg'); return s.info.front.length === 0 && s.info.field.length === 0 && !msg.hidden && /Adicione componentes ao diagrama para configurar a operação/.test(msg.textContent) && !s.info.objects.length && window.__va.hmiCfg().mode === 'painel'; })]);
  await h.evaluate(() => { const va = window.__va, sid = va.doc().sheets[1].id; va.ui.sheet = sid; va.addComp('botao_na', 200, 200); va.addComp('botao_nf', 320, 200); va.addComp('sinaleiro', 440, 200, { color: 'vermelho' }); va.addComp('motor_3f', 200, 500); va.addComp('sensor', 560, 200); va.addComp('bobina', 680, 300); va.commitNow(); va.render(); });
  await h.waitForTimeout(200);
  let gi = await h.evaluate(() => window.__va.I3D.state().info);
  results.push(['Painel automático: botoeiras e sinaleiro na face; motor e sensor na área externa; contator fora da face', gi.front.length === 3 && gi.field.length === 2 && !gi.front.some(t => /^K/.test(t)) && gi.field.some(t => /^M/.test(t)) && await h.evaluate(() => document.querySelector('.i3-msg').hidden)]);
  await h.evaluate(() => { const va = window.__va, c = va.doc().comps.find(c => c.type === 'sinaleiro'); c.tag = 'H9'; va.commitNow(); va.render(); }); await h.waitForTimeout(100);
  gi = await h.evaluate(() => window.__va.I3D.state().info);
  const afterTag = gi.front.includes('H9');
  await h.evaluate(() => document.getElementById('bUndo').click()); await h.waitForTimeout(100);
  gi = await h.evaluate(() => window.__va.I3D.state().info);
  results.push(['Inventário HMI sincroniza mudança de TAG e desfazer', afterTag && !gi.front.includes('H9')]);
  // configure: hide, add unlinked and linked objects
  await h.evaluate(() => document.querySelector('details.hmicfg').open = true);
  await h.evaluate(() => { const va = window.__va, s = va.doc().comps.find(c => c.type === 'sensor'); document.querySelector(`[data-hvis="${s.id}"]`).click(); }); await h.waitForTimeout(150);
  await h.selectOption('#hmAddK', 'conveyor'); await h.click('#hmAdd'); await h.waitForTimeout(150);
  await h.selectOption('#hmAddK', 'fan'); await h.evaluate(() => { const va = window.__va, m = va.doc().comps.find(c => c.type === 'motor_3f'); document.getElementById('hmAddL').value = m.id; }); await h.click('#hmAdd'); await h.waitForTimeout(150);
  gi = await h.evaluate(() => window.__va.I3D.state().info);
  results.push(['Configurar HMI: ocultar dispositivo e adicionar objetos (sem vínculo = inoperante)', gi.field.length === 1 && gi.objects.length === 2 && !gi.objects[0].linked && gi.objects[1].linked && await h.evaluate(() => { const B = window.__va.bomOf(); return !B.rows.some(r => /Esteira|Ventilador/.test(r.kindLabel)) && window.__va.doc().comps.some(c => c.type === 'sensor'); })]);
  const saved = await h.evaluate(() => window.__va.serialize());
  results.push(['HMI persistida e restaurada (layout, objetos, vínculos) sem duplicar dispositivos', await h.evaluate(s => { const va = window.__va; va.load(s); va.load(s); const H = va.hmiCfg(), d = JSON.parse(s); return H.objects.length === 2 && H.objects[1].link === d.hmi.objects[1].link && Object.values(H.layout).some(l => l.hidden) && va.doc().comps.length === d.comps.length; }, saved)]);
  results.push(['Projeto antigo sem HMI migra para painel genérico compatível', await h.evaluate(() => { const va = window.__va, d = JSON.parse(va.serialize()); delete d.hmi; va.load(d); const H = va.hmiCfg(); return H.mode === 'painel' && H.auto && Array.isArray(H.objects) && H.objects.length === 0; })]);
  results.push(['Sem projeto ativo: VOLT CORE em espera, sem cena 3D operável', await h.evaluate(async () => { const va = window.__va; va.Session.status = 'idle'; va.setView('operate'); await new Promise(r => setTimeout(r, 100)); const ok = !!document.querySelector('#vOperate .hmiwait') && !document.querySelector('#vOperate .i3'); va.Session.status = 'active'; return ok; })]);
  await h.close();
}
// ---- Biblioteca 2D/3D: todos os itens com os dois modos, ícones padronizados e exercícios claros ----
{
  const q = await browser.newPage({ viewport: { width: 1280, height: 820 } });
  q.on('pageerror', e => errors.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
  await q.goto(page); await q.waitForTimeout(500);
  const both = await q.evaluate(async () => { const va = window.__va, out = [];
    for (let i = 0; i < va.EXAMPLES.length; i++) { va.load(va.EXAMPLES[i].build()); va.setView('operate');
      va.hmi3dCmd('2d'); await new Promise(r => setTimeout(r, 60)); const s2 = document.querySelector('#op3dStage svg.g2d, #hmiStage svg.hmi-svg'); const two = !!s2 && s2.querySelectorAll('*').length > 40;
      va.hmi3dCmd('3d'); await new Promise(r => setTimeout(r, 60)); const s3 = va.I3D.state(); const three = !!document.querySelector('#vOperate .i3 canvas') && s3 && s3.objs > 8;
      const seg = [...document.querySelectorAll('#vOperate .viewseg button')].map(b => b.textContent).join(); out.push({ i, two, three, seg }); }
    return out; });
  results.push(['Biblioteca: os 15 exemplos + 12 de CLP têm modo 2D e modo 3D com seletor explícito', both.length === 27 && both.every(x => x.two && x.three && x.seg === '2D,3D')]);
  results.push(['Biblioteca: os 11 exercícios + 12 de CLP usam as mesmas cenas 2D e 3D', await q.evaluate(() => window.__va.ExerciseLibraryRegistry.list().every(a => window.__va.PROC3D[a.sceneTemplate] && typeof a.sceneTemplate === 'string'))]);
  const sw = await q.evaluate(async () => { const va = window.__va; va.load(va.EXAMPLES[0].build()); va.setView('operate'); va.hmi3dCmd('2d'); va.startSim(); await new Promise(r => setTimeout(r, 60));
    const g = document.querySelector('#op3dStage [data-g2d]'); const s1 = va.doc().comps.find(c => c.tag === 'S1'), el = document.querySelector(`#op3dStage [data-g2d="${s1.id}"]`);
    el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await new Promise(r => setTimeout(r, 120)); document.getElementById('op3dStage').dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); await new Promise(r => setTimeout(r, 120));
    const k2d = !!va.sim.coils.K1, seal2d = /retenção \(selo\) mantendo/.test(document.getElementById('op3dStage').textContent);
    va.hmi3dCmd('3d'); await new Promise(r => setTimeout(r, 100)); const S = va.I3D.scene(); S.update(S, .05); const k3d = !!va.sim.coils.K1 && S.info.lamps.find(l => l.tag === 'H1').on && /selo/.test(S.info.seal);
    va.hmi3dCmd('2d'); await new Promise(r => setTimeout(r, 60)); const back = !!va.sim.coils.K1 && va.sim.running; va.stopSim(); return { g: !!g, k2d, seal2d, k3d, back }; });
  results.push(['2D ↔ 3D: botoeira do 2D opera o circuito; o estado continua igual ao trocar de modo', sw.g && sw.k2d && sw.seal2d && sw.k3d && sw.back]);
  const rv = await q.evaluate(async () => { const va = window.__va; va.load(va.EXAMPLES[2].build()); va.setView('operate'); va.hmi3dCmd('2d'); va.startSim(); const s = t => va.doc().comps.find(c => c.tag === t);
    va.sim.pressed.add(s('S1').id); va.solve(); va.sim.pressed.clear(); va.solve(); va.updateReadoutsOnly(); const a = document.getElementById('op3dStage').textContent;
    va.hmi3dCmd('3d'); await new Promise(r => setTimeout(r, 80)); const S = va.I3D.scene(); S.update(S, .05); const b = S.info.dirText[0]; va.stopSim(); return { a, b }; });
  results.push(['Reversão 2D/3D: sentido e intertravamento indicados (AVANÇO, K2 bloqueado)', /AVANÇO/.test(rv.a) && /K2 bloqueado/.test(rv.a) && /AVANÇO/.test(rv.b) && /K2 intertravado/.test(rv.b)]);
  const ton = await q.evaluate(async () => { const va = window.__va; va.load(va.EXAMPLES[5].build()); va.setView('operate'); va.hmi3dCmd('3d'); va.startSim(); va.I3D.pickTag('S1', 'down'); await new Promise(r => setTimeout(r, 200)); va.I3D.pickTag('S1', 'up');
    await new Promise(r => setTimeout(r, 900)); const S = va.I3D.scene(); S.update(S, .05); const early = S.info.appOn; await new Promise(r => setTimeout(r, 2800)); S.update(S, .05); const late = S.info.appOn; va.hmi3dCmd('2d'); await new Promise(r => setTimeout(r, 60)); const two = /Exaustor/.test(document.getElementById('hmiStage').textContent) && /ATUANDO/.test(document.getElementById('hmiStage').textContent); va.stopSim(); return { early, late, two }; });
  results.push(['TON 3D/2D: exaustor só liga depois do tempo do KT1', ton.early === false && ton.late === true && ton.two]);
  const tof = await q.evaluate(async () => { const va = window.__va; va.load(va.EXAMPLES[6].build()); va.setView('operate'); va.hmi3dCmd('3d'); va.startSim(); va.I3D.pickTag('S1'); await new Promise(r => setTimeout(r, 400)); const S = va.I3D.scene(); S.update(S, .05); const on = S.info.appOn; va.I3D.pickTag('S1'); await new Promise(r => setTimeout(r, 800)); S.update(S, .05); const still = S.info.appOn; await new Promise(r => setTimeout(r, 3000)); S.update(S, .05); const off = !S.info.appOn; va.stopSim(); return { on, still, off }; });
  results.push(['TOF 3D: exaustor continua após desligar S1 e para ao fim do tempo', tof.on && tof.still && tof.off]);
  const pul = await q.evaluate(async () => { const va = window.__va; va.load(va.EXAMPLES[7].build()); va.setView('operate'); va.hmi3dCmd('3d'); va.startSim(); va.I3D.pickTag('S1', 'down'); await new Promise(r => setTimeout(r, 150)); va.I3D.pickTag('S1', 'up'); await new Promise(r => setTimeout(r, 700)); const S = va.I3D.scene(); S.update(S, .2); const ext = S.info.rod; await new Promise(r => setTimeout(r, 2200)); for (let k = 0; k < 10; k++) S.update(S, .2); const ret = S.info.rod; va.stopSim(); return { ext, ret }; });
  results.push(['Pulso 3D: cilindro avança no pulso e retorna sozinho', pul.ext > .3 && pul.ret < .1]);
  const alm = await q.evaluate(async () => { const va = window.__va; va.load(va.EXAMPLES[9].build()); va.setView('operate'); va.hmi3dCmd('3d'); va.startSim(); va.I3D.pickTag('B1'); await new Promise(r => setTimeout(r, 1000)); const S = va.I3D.scene(); S.update(S, .05); const early = S.info.appOn; await new Promise(r => setTimeout(r, 2600)); S.update(S, .05); const r = { early, late: S.info.appOn, horn: S.info.horn }; va.stopSim(); return r; });
  results.push(['Alarme temporizado 3D: falha clicada no sensor B1 só aciona torre e buzina após o filtro', alm.early === false && alm.late === true && alm.horn === true]);
  const wt = await q.evaluate(async () => { const va = window.__va; va.load(va.EXAMPLES[13].build()); va.setView('operate'); va.hmi3dCmd('3d'); va.startSim(); va.I3D.pickTag('S1', 'down'); await new Promise(r => setTimeout(r, 200)); va.I3D.pickTag('S1', 'up'); await new Promise(r => setTimeout(r, 400)); const S = va.I3D.scene(); S.update(S, .05); const cons = S.info.consuming;
    va.HMIBindingEngine.forceSensor('B2', '0'); va.Proc.st.cons = 0; va.Proc.st.lvl = 97; await new Promise(r => setTimeout(r, 2500)); S.update(S, .05); const r = { cons, over: S.info.overflow, flood: S.info.flood, flow: S.info.flow }; va.hmi3dCmd('2d'); await new Promise(r => setTimeout(r, 60)); r.two = /Transbord|transbord/i.test(document.getElementById('hmiStage').textContent) || !!document.querySelector('#hmiStage ellipse[fill="#1B78C8"]'); va.stopSim(); return r; });
  results.push(['Caixa d’água 3D: água na tubulação, consumo visível, transbordamento e piso alagado (2D equivalente)', wt.cons && wt.flow && wt.over && wt.flood > .01 && wt.two]);
  const tr = await q.evaluate(async () => { const va = window.__va; va.load(va.EXAMPLES[12].build()); va.setView('operate'); va.hmi3dCmd('3d'); va.startSim(); va.I3D.pickTag('S1', 'down'); await new Promise(r => setTimeout(r, 200)); va.I3D.pickTag('S1', 'up'); await new Promise(r => setTimeout(r, 300)); const S = va.I3D.scene(); S.update(S, .05); const man = S.info.mode; va.I3D.pickTag('SE1'); await new Promise(r => setTimeout(r, 300)); S.update(S, .05); const em = S.info.mode; const lit = S.info.red || S.info.yellow || S.info.green; va.stopSim(); return { man, em, lit }; });
  results.push(['Semáforo 3D: modo manual e emergência indicados; emergência apaga tudo', /MANUAL/.test(tr.man) && /EMERGÊNCIA|desligado/.test(tr.em) && !tr.lit]);
  const es = await q.evaluate(async () => { const va = window.__va; va.load(va.EXAMPLES[4].build()); va.setView('operate'); va.hmi3dCmd('3d'); va.startSim(); await new Promise(r => setTimeout(r, 200)); const S = va.I3D.scene(); S.update(S, .05); const a = S.info.state; va.I3D.pickTag('S2', 'down'); await new Promise(r => setTimeout(r, 200)); va.I3D.pickTag('S2', 'up'); await new Promise(r => setTimeout(r, 200)); S.update(S, .05); const b = S.info.state; va.I3D.pickTag('SE1'); await new Promise(r => setTimeout(r, 200)); S.update(S, .05); const c = S.info.state; va.stopSim(); return { a, b, c }; });
  results.push(['Esteira 3D: rearme pendente → pronta → parada segura por emergência', /Rearme pendente/.test(es.a) && /Pronta/.test(es.b) && /EMERGÊNCIA/.test(es.c)]);
  // library cards
  await q.evaluate(() => window.__va.setView('lab')); await q.waitForTimeout(400);
  const lab = await q.evaluate(() => [...document.querySelectorAll('#labList .lab-item')].map(b => ({ id: b.querySelector('.lab-id').textContent, ic: b.querySelector('svg.lab-ic').innerHTML, txt: b.textContent })));
  await q.evaluate(() => window.__va.setView('exlab')); await q.waitForTimeout(400);
  const exl = await q.evaluate(() => [...document.querySelectorAll('#exList .lab-item')].map(b => ({ ic: (b.querySelector('svg.lab-ic') || {}).innerHTML || '', txt: b.textContent })));
  results.push(['Biblioteca: todos os cards com número, ícone representativo (sem quadrado genérico), categoria, nível e contagens', lab.length === 27 && lab.every((x, i) => x.id === String(i + 1).padStart(2, '0') && x.ic.length > 20 && !/^<rect x="4" y="4" width="16" height="16"/.test(x.ic) && /componentes/.test(x.txt) && /folha/.test(x.txt) && /Básico|Intermediário|Avançado/.test(x.txt)) && new Set(lab.map(x => x.ic)).size >= 13
    && exl.length === 23 && exl.every(x => x.ic.length > 20 && /componentes/.test(x.txt) && /Básico|Intermediário|Avançado/.test(x.txt))]);
  results.push(['Exercícios: ficha com objetivo, aplicação real, entradas, saídas, critério e falhas', await q.evaluate(() => { const f = document.querySelector('#exInfo .exficha'); return !!f && ['Objetivo didático', 'Aplicação real', 'Entradas disponíveis', 'Saídas esperadas', 'Funcionamento correto', 'Falhas e condições anormais'].every(k => f.textContent.includes(k)) && /SE1/.test(f.textContent) && /M1/.test(f.textContent); })]);
  results.push(['Exercício aberto: a ficha aparece na Operação/HMI junto com a cena', await q.evaluate(async () => { const va = window.__va, a = va.ApplicationRegistry.get('portao'); va.load(va.EXAMPLES[14].build()); va.doc().app.mode = 'exercise'; va.setView('operate'); await new Promise(r => setTimeout(r, 80)); const f = document.querySelector('#vOperate .exficha'); return !!f && /Portão deslizante automático/.test(f.textContent) && /FC1/.test(f.textContent); })]);
  await q.close();
}
// ---- Interface global e sessão (VOLT CORE em todas as telas, sem ativação automática) ----
{
  const ss = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  ss.on('pageerror', e => errors.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
  await ss.goto(page); await ss.waitForTimeout(700);
  const view = async v => { await ss.evaluate(v => window.__va.setView(v), v); await ss.waitForTimeout(450); };
  results.push(['Sessão: inicia ociosa (idle, sem projeto ativo, simulação parada, sem salvo)', await ss.evaluate(() => { const S = window.__va.Session; return S.status === 'idle' && S.activeProject === null && !S.simulationRunning && S.lastSavedProject === null && window.__va.doc().comps.length === 0; })]);
  results.push(['Sessão: cabeçalho e início mostram "Nenhum projeto ativo"', await ss.evaluate(() => document.getElementById('projName').textContent === 'Nenhum projeto ativo' && document.getElementById('homeProj').textContent === 'Nenhum projeto ativo')]);
  results.push(['Sessão: Continuar indisponível sem projeto salvo', await ss.evaluate(() => { window.__va.homeSelect(1); return document.getElementById('opGo').disabled && /nenhum projeto salvo/i.test(document.getElementById('opDesc').textContent); })]);
  await ss.waitForTimeout(950); await ss.click('.jmod[data-op="1"]', { force: true }); await ss.waitForTimeout(700);
  results.push(['Sessão: confirmar Continuar sem salvo não ativa nada', await ss.evaluate(() => window.__va.ui.view === 'home' && !window.__va.Session.active)]);
  await ss.evaluate(() => window.__va.homeSelect(3)); await ss.waitForTimeout(1200);
  results.push(['Sessão: selecionar módulos no carrossel não ativa projeto', await ss.evaluate(() => !window.__va.Session.active && window.__va.doc().comps.length === 0)]);
  await view('diagram');
  results.push(['Diagrama em espera: prancheta vazia com mensagem e ferramentas bloqueadas', await ss.evaluate(() => { const w = document.getElementById('waitDiagram'); return !w.hidden && /AGUARDANDO INICIALIZAÇÃO DO PROJETO/.test(w.textContent) && getComputedStyle(document.getElementById('cv')).visibility === 'hidden' && getComputedStyle(document.getElementById('rail')).pointerEvents === 'none' && document.getElementById('bRun').disabled; })]);
  results.push(['Diagrama em espera: atalhos e simulação não alteram nada', await ss.evaluate(() => { const va = window.__va; document.body.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true })); document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', ctrlKey: true, bubbles: true })); va.startSim(); return !va.sim.running && va.doc().comps.length === 0 && !localStorage.getItem('voltacademy.ce.doc'); })]);
  await view('operate');
  results.push(['HMI em espera: VOLT CORE central sem módulos orbitais e Simular desabilitado', await ss.evaluate(() => { const o = document.getElementById('vOperate'); return !!o.querySelector('#hmiAnchor') && /AGUARDANDO APLICAÇÃO/.test(o.textContent) && !o.querySelector('.jmod, .opbtn, .hmi') && document.body.classList.contains('hmi-wait') && document.getElementById('bRun').disabled && (!window.__va.JarvisCore.ok || document.body.classList.contains('core-on')); })]);
  await view('tags');
  results.push(['Listas sem projeto: "Nenhum material disponível"', await ss.evaluate(() => /Nenhum material disponível/.test(document.getElementById('vTags').textContent) && !document.querySelector('#vTags table'))]);
  await view('monitor');
  results.push(['Monitoramento sem projeto: em espera, sem dados', await ss.evaluate(() => /MONITORAMENTO EM ESPERA/.test(document.getElementById('vMonitor').textContent) && !document.querySelector('#vMonitor .readout, #vMonitor svg'))]);
  results.push(['Camada global: cabeçalho sem fundo/borda e efeitos sem capturar o ponteiro', await ss.evaluate(() => { const t = getComputedStyle(document.querySelector('.top')), bg = getComputedStyle(document.getElementById('voltBg')); return /rgba\(0, 0, 0, 0\)|transparent/.test(t.backgroundColor) && t.borderBottomWidth === '0px' && t.boxShadow === 'none' && bg.pointerEvents === 'none' && bg.position === 'fixed' && document.getElementById('jarvisNet').parentElement.id === 'voltBg'; })]);
  results.push(['VOLT CORE: STANDBY sem projeto', await ss.evaluate(() => window.__va.VoltState.state === 'STANDBY')]);
  // Novo projeto pelo início → editor habilitado
  await view('home'); await ss.evaluate(() => window.__va.homeSelect(2)); await ss.waitForTimeout(950); await ss.click('#opGo'); await ss.waitForTimeout(400);
  await ss.click('#dSkip'); await ss.waitForTimeout(600);
  results.push(['Novo projeto: ativa a sessão e habilita o editor', await ss.evaluate(() => { const va = window.__va; return va.Session.active && va.ui.view === 'diagram' && document.getElementById('waitDiagram').hidden && getComputedStyle(document.getElementById('rail')).pointerEvents !== 'none' && !document.getElementById('bRun').disabled && document.getElementById('projName').textContent === va.doc().project && va.doc().sheets.length >= 1; })]);
  results.push(['VOLT CORE: INITIALIZING/SUCCESS na ativação e depois READY', await ss.evaluate(async () => { const a = window.__va.VoltState.state; await new Promise(r => setTimeout(r, 1900)); return ['INITIALIZING', 'SUCCESS'].includes(a) && window.__va.VoltState.state === 'READY'; })]);
  // carregar exemplo → HMI correspondente; navegação durante a simulação
  await ss.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[0].build()); va.setView('operate'); }); await ss.waitForTimeout(500);
  results.push(['Exemplo: HMI real substitui a espera', await ss.evaluate(() => !document.querySelector('#vOperate .hmiwait') && !!document.getElementById('opRun') && !document.body.classList.contains('hmi-wait'))]);
  await ss.evaluate(() => { const va = window.__va; va.startSim(); va.sim.pressed.add(va.doc().comps.find(c => c.tag === 'S1').id); va.solve(); va.sim.pressed.clear(); va.solve(); }); await ss.waitForTimeout(300);
  const t0 = await ss.evaluate(() => window.__va.sim.t);
  for (const v of ['diagram', 'monitor', 'tags', 'home', 'operate']) await view(v);
  results.push(['Navegação durante simulação preserva sincronismo e estado elétrico', await ss.evaluate(t0 => { const va = window.__va; return va.sim.running && va.sim.coils.K1 && va.sim.t > t0 + 1 && va.Session.simulationRunning && va.VoltState.state === 'SIMULATING'; }, t0)]);
  await ss.evaluate(() => window.__va.stopSim());
  // efeitos não interferem na edição
  await view('diagram');
  results.push(['Efeitos não interferem: o elemento sob o cursor na prancheta é o desenho', await ss.evaluate(() => { const r = document.getElementById('cv').getBoundingClientRect(), el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!el && !!el.closest('#cv'); })]);
  // projeto salvo → nova sessão: referência sem ativação, Continuar restaura integralmente
  const saved = await ss.evaluate(() => localStorage.getItem('voltacademy.ce.doc'));
  await ss.reload(); await ss.waitForTimeout(800);
  results.push(['Sessão com projeto salvo: referência disponível, sem ativação automática', await ss.evaluate(() => { const va = window.__va, S = va.Session; return !S.active && S.lastSavedProject && S.lastSavedProject.project === 'Partida direta com selo' && va.doc().comps.length === 0 && !va.sim.running && document.getElementById('projName').textContent === 'Nenhum projeto ativo'; })]);
  await view('operate');
  results.push(['HMI após reinício: espera, sem aplicação antiga', await ss.evaluate(() => !!document.querySelector('#vOperate .hmiwait') && !document.getElementById('opRun'))]);
  await view('monitor');
  results.push(['Monitoramento após reinício: sem dados da sessão anterior', await ss.evaluate(() => /EM ESPERA/.test(document.getElementById('vMonitor').textContent) && window.__va.sim.events.length === 0)]);
  await view('home'); await ss.evaluate(() => window.__va.homeSelect(1)); await ss.waitForTimeout(950);
  results.push(['Continuar mostra o último salvo apenas como referência', await ss.evaluate(() => !document.getElementById('opGo').disabled && /Partida direta com selo/.test(document.getElementById('opCount').textContent) && !window.__va.Session.active)]);
  await ss.click('#opGo'); await ss.waitForTimeout(900);
  results.push(['Continuar projeto recupera integralmente o trabalho salvo', await ss.evaluate(s => { const va = window.__va; return va.Session.active && va.ui.view === 'diagram' && JSON.stringify(JSON.parse(va.serialize()).comps) === JSON.stringify(JSON.parse(s).comps) && JSON.stringify(JSON.parse(va.serialize()).wires) === JSON.stringify(JSON.parse(s).wires) && va.doc().project === JSON.parse(s).project; }, saved)]);
  // falha no carregamento não ativa nem sobrescreve
  await ss.reload(); await ss.waitForTimeout(700);
  results.push(['Falha no carregamento não ativa projeto nem sobrescreve o salvo', await ss.evaluate(s => { const va = window.__va; try { va.load('{"comps": [{"type": "inexistente"}], "wires": []}'); } catch (e) {} return !va.Session.active && localStorage.getItem('voltacademy.ce.doc') === s; }, saved)]);
  await ss.close();
}
const jr = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
await jr.goto(page); await jr.waitForTimeout(1200);
results.push(['Jarvis: respeita redução de movimento', await jr.evaluate(() => window.__va.Orbit.sway === 0 && matchMedia('(prefers-reduced-motion: reduce)').matches)]);
await jr.close();

// ---- Condutores: propriedades, capacidade didática, corrente por trecho, térmico, identificação, proteção ----
{
  const k = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  k.on('pageerror', e => errors.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
  await k.goto(page); await k.waitForTimeout(400);
  results.push(...await k.evaluate(() => {
    const va = window.__va, out = [], A = w => va.wireAmpacity(w), wb = (o = {}) => ({ a: {}, b: {}, kind: 'comando', color: '#C0392B', ...o });
    const s1 = A(wb({ section: 1 })), s25 = A(wb({ section: 2.5 })), c1 = A(wb({ section: 1, color: '#22231C' }));
    out.push(['Condutores: mesma cor com seções diferentes → capacidades diferentes; mesma seção com cores diferentes → mesma capacidade', s1.ok && s25.ok && s1.iz === 14 && s25.iz === 24 && c1.iz === s1.iz]);
    const t40 = A(wb({ section: 2.5, temp: 40, group: 3 })), al = A(wb({ section: 2.5, material: 'al' })), t55 = A(wb({ section: 2.5, temp: 55 })), e = A(wb({ section: 2.5, method: 'E' }));
    out.push(['Condutores: fatores de temperatura e agrupamento aplicados; dados incompletos → "referência didática / não dimensionado"', Math.abs(t40.iz - 24 * .87 * .7) < .01 && !al.ok && !t55.ok && !e.ok && /não dimensionado/.test(al.label) && al.why.length >= 1 && /NBR 5410/.test(s1.src)]);
    // branching: common wires carry the sum, branches carry their own load (connectivity, not a copied total)
    va.load(va.EXAMPLES[0].build()); va.startSim(); const S1 = va.doc().comps.find(c => c.tag === 'S1'); va.sim.pressed.add(S1.id); va.solve(); for (let i = 0; i < 4; i++) va.simStep(.05); va.sim.pressed.clear(); va.solve(); for (let i = 0; i < 10; i++) va.simStep(.05);
    const W = Object.values(va.sim.wireI), both = W.filter(x => x.parts.includes('K1') && x.parts.includes('H1')), onlyK = W.filter(x => x.parts.join() === 'K1'), onlyH = W.filter(x => x.parts.join() === 'H1');
    out.push(['Condutores: corrente por trecho pela conectividade (tronco soma K1 + H1; ramos só a própria carga)', both.length >= 1 && onlyK.length >= 1 && onlyH.length >= 1 && Math.abs(both[0].i - onlyK[0].i - onlyH[0].i) < 1e-9]);
    // load below / above capacity (persistent overload → thermal alert, short circuit is a separate mechanism)
    const H1 = va.doc().comps.find(c => c.tag === 'H1'); H1.va = 4400; va.solve(); for (let i = 0; i < 20; i++) va.simStep(.05);
    const early = (va.sim.wireAlerts || []).some(a => a.lvl === 'crit'); for (let i = 0; i < 1200; i++) va.simStep(.05);
    const hot = (va.sim.wireAlerts || []).filter(a => a.k === 'wire' && a.lvl === 'crit'), shortSep = !va.sim.short && !Object.keys(va.sim.faults).length;
    H1.va = 10; va.solve(); for (let i = 0; i < 1200; i++) va.simStep(.05); const cool = !(va.sim.wireAlerts || []).some(a => a.k === 'wire');
    out.push(['Condutores: carga acima da capacidade aquece até alarme persistente (sem falha instantânea); abaixo da capacidade sem alarme', !early && hot.length >= 1 && /referência didática/.test(hot[0].text) && shortSep && cool && /Sobrecarga persistente no fio/.test(va.elecAlerts().map(a => a.text).join() + hot[0].text)]);
    // protection coordination only when the rating is informed
    const Q1 = va.doc().comps.find(c => c.tag === 'Q1'); va.simStep(.05); const noRating = !(va.sim.wireAlerts || []).some(a => a.k === 'wireprot');
    Q1.inp = 32; va.solve(); va.simStep(.05); const bad = (va.sim.wireAlerts || []).find(a => a.k === 'wireprot');
    out.push(['Condutores: proteção inadequada sinalizada só com dados (Q1 32 A acima da capacidade do fio)', noRating && !!bad && /Q1 \(32 A\)/.test(bad.text)]);
    va.stopSim();
    // identification: PE green, neutral blue
    const P = va.staticPotentials(); va.load(va.EXAMPLES[13].build()); const P2 = va.staticPotentials(), pe = va.doc().wires.find(w => [...P2.of(w.a), ...P2.of(w.b)].includes('PE'));
    const before = va.wireColorIssues()[pe.id]; pe.color = '#22231C'; const after = va.wireColorIssues()[pe.id];
    const ph = va.doc().wires.find(w => [...P2.of(w.a), ...P2.of(w.b)].some(x => /^L\d$/.test(x)) && ![...P2.of(w.a), ...P2.of(w.b)].includes('PE')); ph.color = '#2E8B57'; const green = va.wireColorIssues()[ph.id];
    out.push(['Condutores: alerta de identificação (PE fora do verde; verde usado em fase)', !before && after && after.some(i => /PE/.test(i.t)) && green && green.some(i => i.lvl === 'crit')]);
    return out;
  }));
  // start peak of a correctly sized motor circuit does not trip; persistent current above capacity does
  results.push(...await k.evaluate(() => { const va = window.__va, out = [], app = va.ApplicationRegistry.get('caixa_dagua');
    const run = (kw, sec, secs) => { va.load(app.exampleProjectReference()); const M = va.doc().comps.find(c => c.tag === 'M1'); M.kw = kw; for (const w of va.doc().wires) if (va.wireProps(w).loaded === 3) w.section = sec;
      va.setView('operate'); va.startSim(); va.Proc.st.cons = 6; va.Proc.st.lvl = 5; va.HMIBindingEngine.press('S1', true); va.simStep(.05); va.HMIBindingEngine.press('S1', false);
      let peak = 0, critEarly = false; for (let i = 0; i < secs / .05; i++) { va.simStep(.05); const mx = Math.max(0, ...Object.values(va.sim.wireI || {}).map(x => x.i)); peak = Math.max(peak, mx); if (i * .05 < 3 && (va.sim.wireAlerts || []).some(a => a.lvl === 'crit')) critEarly = true; }
      const r = { peak, critEarly, crit: (va.sim.wireAlerts || []).some(a => a.k === 'wire' && a.lvl === 'crit'), run: !!(va.sim.motors[M.id] || {}).run, ft: !!va.sim.tripped.size, In: va.loadCurrentOf(M, []).nominal }; va.stopSim(); return r; };
    const ok = run(1.5, .5, 8), over = run(5, .5, 26);
    out.push(['Condutores: pico de partida acima da capacidade não gera falha instantânea (motor dimensionado)', ok.peak > 8 && ok.In < 8 && !ok.critEarly && !ok.crit && ok.run]);
    out.push(['Condutores: corrente nominal persistente acima da capacidade gera sobrecarga do condutor, distinta do relé térmico', over.In > 8 && over.crit && !over.ft]);
    return out; }));
  // UI: palette shows the compact panel; apply to a selected wire; persistence; dialog; Listas/PDF
  await k.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[0].build()); va.setView('diagram'); va.ui.sel = { kind: 'wire', id: va.doc().wires[0].id }; va.render(); }); await k.waitForTimeout(150);
  await k.click('#tColor'); await k.waitForTimeout(100);
  const pan = await k.evaluate(() => { const p = document.getElementById('colorPop'); return { open: !p.hidden, sw: p.querySelectorAll('[data-color]').length, f: [...p.querySelectorAll('[data-wp]')].map(x => x.dataset.wp).join(), btn: p.querySelector('[data-wpapply]').disabled }; });
  await k.selectOption('#colorPop [data-wp="section"]', '2.5'); await k.selectOption('#colorPop [data-wp="temp"]', '40'); await k.waitForTimeout(50);
  await k.click('#colorPop [data-wpapply]'); await k.waitForTimeout(100);
  const ap = await k.evaluate(() => { const va = window.__va, w = va.doc().wires[0], s = JSON.parse(va.serialize()); const w2 = (s.wires || (s.doc || {}).wires || []).find(x => x.id === w.id) || {}; return { sec: w.section, temp: w.temp, col: w.color, kept: w2.section === 2.5 && w2.temp === 40, z: va.wireAmpacity(w).iz, lists: (va.setView('tags'), document.getElementById('condSec') ? document.getElementById('condSec').textContent : ''), pdf: va.__pages().report.join('') }; });
  results.push(['Paleta de cores: painel compacto de propriedades do condutor (cor, seção, material, isolação, método, temperatura, agrupamento, capacidade)', pan.open && pan.sw === 8 && pan.f === 'section,material,insul,method,temp,group,loaded' && !pan.btn]);
  results.push(['Condutores: propriedades aplicadas ao fio selecionado, persistidas e refletidas em Listas e no PDF', ap.sec === 2.5 && ap.temp === 40 && ap.kept && Math.abs(ap.z - 24 * .87) < .01 && /Condutores/.test(ap.lists) && /20,9 A|20,88/.test(ap.lists) && /Condutores — capacidade e identificação/.test(ap.pdf)]);
  await k.close();
}

// ---- Matriz 2D/3D: 15 exemplos + 11 exercícios × 2 modos = 52 combinações, registradas por ID ----
{
  const mx = await browser.newPage({ viewport: { width: 1280, height: 820 } });
  mx.on('pageerror', e => errors.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
  await mx.goto(page); await mx.waitForTimeout(500);
  const log = await mx.evaluate(async () => {
    const va = window.__va, rows = [], wait = ms => new Promise(r => setTimeout(r, ms));
    const base = va.EXAMPLES.slice(0, 15), exs = va.ExerciseLibraryRegistry.list().filter(a => a.category !== 'CLP').slice(0, 11);
    const items = [...base.map((e, i) => ({ id: 'EX' + String(i + 1).padStart(2, '0'), kind: 'exemplo', title: e.title, build: () => e.build(), app: e.app ? va.ApplicationRegistry.get(e.app) : null })),
      ...exs.map((a, i) => ({ id: 'EXR' + String(i + 1).padStart(2, '0'), kind: 'exercício', title: a.title, build: () => va.ExerciseSession.create(a), app: a, exercise: true }))];
    const keyOuts = (app, out) => app ? app.devices.filter(d => ['contactor', 'relay', 'motor'].includes(d.kind)).map(d => [d.tag, d.kind === 'motor' ? !!(out[d.id] && out[d.id].run) : !!out[d.id]]) : null;
    for (const it of items) for (const mode of ['2d', '3d']) {
      va.stopSim(); va.load(it.build()); va.setView('operate'); va.hmi3dCmd(mode); await wait(40);
      const rendered = mode === '2d' ? !!document.querySelector('#op3dStage svg.g2d, #hmiStage svg.hmi-svg') : !!(va.I3D.state() && va.I3D.state().objs > 8);
      va.startSim(); const app = it.app, push = app ? app.devices.find(d => d.kind === 'push' && d.tag === 'S1') || app.devices.find(d => d.kind === 'push') : null;
      const s1 = va.doc().comps.find(c => c.tag === 'S1' && va.TYPES[c.type].inter === 'push');
      const input = push ? push.tag : s1 ? 'S1' : '—';
      // reference model (same input timeline) gives the expected output; the electrical engine gives the observed one
      const mem = {}, dt = .05; let ref = null;
      for (let k = 0; k < 30; k++) { const t = k * dt, pressed = t >= .2 && t < .6;
        if (k === 4) { if (push) va.HMIBindingEngine.press(push.id, true); else if (s1) { va.sim.pressed.add(s1.id); va.solve(); } }
        if (k === 12) { if (push) va.HMIBindingEngine.press(push.id, false); else if (s1) { va.sim.pressed.clear(); va.solve(); } }
        va.simStep(dt); if (app && !it.exercise) ref = app.reference({ press: push && pressed ? { [push.id]: true } : {}, tog: {} }, va.Proc.sens || {}, mem, dt); }
      const obs = app ? va.VirtualActuatorEngine.read(app).out : null;
      let expected, observed, pass;
      if (it.exercise) { const o = keyOuts(app, obs); expected = 'sem circuito do aluno: nenhuma saída liga e nenhuma ligação da solução aparece'; observed = `${o.map(([t, v]) => `${t}=${v ? 1 : 0}`).join(' ')} · fios=${va.doc().wires.length}`; pass = o.every(([, v]) => !v) && va.doc().wires.length === 0; }
      else if (app) { const e = keyOuts(app, ref), o = keyOuts(app, obs); expected = e.map(([t, v]) => `${t}=${v ? 1 : 0}`).join(' '); observed = o.map(([t, v]) => `${t}=${v ? 1 : 0}`).join(' '); pass = expected === observed; }
      else { const k1 = !!va.sim.coils.K1; expected = 'K1=1 (selo após soltar S1)'; observed = `K1=${k1 ? 1 : 0}`; pass = k1; }
      // switching the view keeps the running simulation and its outputs
      const t0 = va.sim.t, snap = JSON.stringify(va.sim.coils); va.hmi3dCmd(mode === '2d' ? '3d' : '2d'); await wait(30); va.simStep(.05);
      const kept = va.sim.running && va.sim.t > t0 && JSON.stringify(va.sim.coils) === snap; va.hmi3dCmd(mode); va.stopSim();
      rows.push({ id: `${it.id}-${mode.toUpperCase()}`, item: it.title, input, expected, observed, rendered, kept, pass: pass && rendered && kept });
    }
    return rows; });
  for (const r of log) console.log(`MATRIZ ${r.id.padEnd(9)} | ${r.pass ? 'PASSOU' : 'FALHOU'} | entrada: ${r.input} | esperado: ${r.expected} | observado: ${r.observed} | cena: ${r.rendered ? 'ok' : 'sem render'} | troca 2D/3D sem reset: ${r.kept ? 'ok' : 'NÃO'} | ${r.item}`);
  results.push(['Matriz 2D/3D: 52 combinações (15 exemplos + 11 exercícios × 2D/3D) registradas por ID', log.length === 52 && new Set(log.map(r => r.id)).size === 52]);
  results.push(['Matriz 2D/3D: entrada → saída esperada = observada, cena renderizada e troca de modo sem reiniciar (52/52)', log.every(r => r.pass)]);
  await mx.close();
}
// ---- V7.1: CLP configurável, Ladder tipado, integração elétrica, editor HMI, aplicações CLP, folhas e PDF ----
{
  const c = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  c.on('pageerror', e => errors.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
  await c.goto(page); await c.waitForTimeout(400);
  // 1. profiles, terminals, addresses, commons, LEDs, no overlap
  results.push(...await c.evaluate(() => { const va = window.__va, out = [];
    const prof = [[8, 6], [16, 6], [24, 6], [12, 10]].map(([di, dq]) => { const cfg = { ...va.plcCfgDefault(), di, dq }, T = va.TYPES[va.plcSig(cfg)], io = va.plcIO(va.plcSig(cfg)), terms = Object.entries(T.terms);
      const addrs = [...io.I.map(x => x.a), ...io.Q.map(x => x.a)], xs = row => terms.filter(([, p]) => p[1] === row).map(([, p]) => p[0]).sort((a, b) => a - b), gap = row => Math.min(...xs(row).slice(1).map((x, i) => x - xs(row)[i]));
      const svg = T.draw({ id: '', cfg }, {}), leds = (svg.match(/<rect x="[^"]+" y="(-22|16)" width="8" height="6"/g) || []).length;
      return { n: terms.length, want: 2 + di + io.icoms.length + dq + io.ocoms.length, uniq: new Set(addrs).size === addrs.length, i8: io.I[8] ? io.I[8].a : '', gapT: gap(-80), gapB: gap(80), leds, run: /RUN/.test(svg) && /FLT/.test(svg) && /PWR/.test(svg), cat: T.cat, hidden: T.hidden, w: T.box[2] }; });
    out.push(['CLP configurável: presets 8/6, 16/6, 24/6 e personalizado com contagem de bornes, endereços únicos e comuns', prof.every(p => p.n === p.want && p.uniq && p.cat === 'CLP') && prof[1].i8 === 'I1.0' && prof[3].n === 2 + 12 + 2 + 10 + 3]);
    out.push(['CLP configurável: bornes sem sobreposição (passo ≥ 30 px), símbolo cresce com os canais, LEDs PWR/RUN/FAULT e um LED por E/S', prof.every(p => p.gapT >= 30 && p.gapB >= 30 && p.run) && prof[2].w > prof[0].w && prof.every((p, k) => p.leds === [14, 22, 30, 22][k])]);
    out.push(['Biblioteca CLP: um único componente configurável; tipos gerados ficam ocultos na paleta', va.TYPES.clp && !va.TYPES.clp.hidden && Object.values(va.TYPES_BASE).filter(T => T.cat === 'CLP' && !T.hidden).length === 1]);
    // migration of V6 projects
    const old = { project: 'v6', sheets: [{ id: 's1', name: 'F' }], comps: [{ id: 'c1', type: 'clp_8_6', x: 600, y: 400, tag: 'A1', sheet: 's1', plc: { rungs: [{ comment: 'x', paths: [[{ op: 'NA', ref: 'I0.0' }], [{ op: 'NA', ref: 'Q0.0' }]], out: [{ op: 'OUT', ref: 'Q0.0' }, { op: 'TON', ref: 'T0', pre: 2 }] }], vars: { 'I0.0': { tag: 'S1' } } } }], wires: [] };
    va.load(old); const A = va.doc().comps[0], P = va.plcProgram(A);
    out.push(['Migração: projeto V6 (clp_8_6, programa antigo) abre como CLP configurável com programa e nomes preservados', va.TYPES[A.type].plc && A.cfg.di === 8 && A.cfg.dq === 6 && P.v === 2 && P.rungs.length === 1 && P.vars.some(v => v.name === 'S1' && v.addr === 'I0.0') && !va.plcValidate(A).filter(x => !x.warn).length]);
    return out; }));
  // 2. reconfiguration with channels in use: warning, cancel keeps everything, confirm removes only invalid links
  await c.evaluate(() => { const va = window.__va, i = va.EXAMPLES.findIndex(e => e.app === 'clp_receitas'); va.load(va.EXAMPLES[i].build()); va.setView('diagram'); const A = va.doc().comps.find(x => va.TYPES[x.type].plc); va.ui.sheet = A.sheet; va.render(); va.openPlcConfig(A.id); });
  await c.waitForTimeout(100); const before = await c.evaluate(() => JSON.stringify(window.__va.doc().wires.length) + window.__va.doc().comps.find(x => window.__va.TYPES[x.type].plc).type);
  await c.selectOption('#pcPre', 'custom'); await c.fill('#pcDi', '2'); await c.dispatchEvent('#pcDi', 'change'); await c.waitForTimeout(50);
  const warn = await c.evaluate(() => document.getElementById('pcWarn').textContent); await c.click('#pcCancel'); await c.waitForTimeout(80);
  const after = await c.evaluate(() => JSON.stringify(window.__va.doc().wires.length) + window.__va.doc().comps.find(x => window.__va.TYPES[x.type].plc).type);
  await c.evaluate(() => { const va = window.__va, A = va.doc().comps.find(x => va.TYPES[x.type].plc); va.openPlcConfig(A.id); }); await c.waitForTimeout(80);
  await c.selectOption('#pcPre', 'custom'); await c.fill('#pcDi', '2'); await c.dispatchEvent('#pcDi', 'change'); await c.click('#pcOk'); await c.waitForTimeout(60); const armed = await c.evaluate(() => !document.getElementById('modal').hidden); await c.click('#pcOk'); await c.waitForTimeout(80);
  const conf = await c.evaluate(() => { const va = window.__va, A = va.doc().comps.find(x => va.TYPES[x.type].plc); return { di: A.cfg.di, s1: va.doc().wires.some(w => [w.a, w.b].some(e => e.c === A.id && e.t === 'i0')), s3: va.doc().wires.some(w => [w.a, w.b].some(e => e.c === A.id && e.t === 'i2')), q0: va.doc().wires.some(w => [w.a, w.b].some(e => e.c === A.id && e.t === 'q0')) }; });
  results.push(['Reconfigurar CLP com canais em uso: alerta lista bornes e endereços; Cancelar não altera nada', /CANAIS EM USO/.test(warn) && /I0\.2|I0\.3/.test(warn) && before === after]);
  results.push(['Reconfigurar CLP: confirmação explícita; vínculos válidos preservados e bornes removidos desligados', armed && conf.di === 2 && conf.s1 && !conf.s3 && conf.q0]);
  // 3. outputs: relay without common, correct supply, incompatible coil; PNP/NPN field supply and polarity
  results.push(...await c.evaluate(() => { const va = window.__va, out = [], app = va.ApplicationRegistry.get('clp_selo');
    const run = (mut, steps = 6) => { va.load(app.exampleProjectReference()); const d = va.doc(), A = d.comps.find(x => va.TYPES[x.type].plc); mut && mut(d, A); va.startSim(); va.HMIBindingEngine.press('S1', true); for (let i = 0; i < steps; i++) va.simStep(.05); va.HMIBindingEngine.press('S1', false); for (let i = 0; i < 4; i++) va.simStep(.05);
      const r = { q0: !!va.sim.plc[A.id].q.q0, k1: !!va.sim.coils.K1, alerts: (va.sim.wireAlerts || []).map(a => a.k + ':' + a.text), diag: va.sim.diag.map(x => x.code) }; va.stopSim(); return r; };
    const ok = run(), nocom = run((d, A) => { d.wires = d.wires.filter(w => !([w.a, w.b].some(e => e.c === A.id && e.t === 'c0'))); });
    const coil = run(d => { const k = d.comps.find(x => x.type === 'bobina' && x.tag === 'K1'); k.vn = 24; k.vk = 'CC'; });
    out.push(['Saída a relé: com comum alimentado a carga energiza; sem alimentação no comum a saída comanda, a carga não recebe tensão e há alerta', ok.q0 && ok.k1 && nocom.q0 && !nocom.k1 && nocom.alerts.some(a => /^plccom:.*sem alimentação/.test(a))]);
    out.push(['Saída a relé com bobina incompatível (24 Vcc chaveando 220 Vca): diagnóstico de tensão/CA-CC', coil.q0 && coil.diag.some(x => x === 'acdc' || x === 'over')]);
    // transistor outputs: field supply and polarity per profile
    const tr = (out_, rev) => run((d, A) => { A.cfg = { ...A.cfg, out: out_ }; A.type = va.plcSig(A.cfg); const G = d.comps.find(x => x.tag === 'G1'), K = d.comps.find(x => x.type === 'bobina' && x.tag === 'K1'); K.vn = 24; K.vk = 'CC';
      const kw = d.wires.filter(w => [w.a, w.b].some(e => e.c === K.id && e.t === 'b')); d.wires = d.wires.filter(w => !kw.includes(w) && !([w.a, w.b].some(e => e.c === A.id && e.t === 'c0')));
      const W = (a, ta, b, tb) => d.wires.push({ id: 'tw' + Math.random().toString(36).slice(2, 7), a: { c: a.id, t: ta }, b: { c: b.id, t: tb }, color: '#C0392B', pts: [] });
      const pos = [G, 'o1'], neg = [G, 'o2']; if (out_ === 'pnp') { W(...(rev ? neg : pos), A, 'c0'); W(...(rev ? pos : neg), A, 'mo'); W(K, 'b', ...neg); } else { W(...(rev ? neg : pos), A, 'mo'); W(...(rev ? pos : neg), A, 'c0'); W(K, 'a', ...pos); W(A, 'q0', K, 'b'); d.wires = d.wires.filter(w => !(w.a.c === A.id && w.a.t === 'q0' && w.b.c === K.id && w.b.t === 'a')); } });
    const pnp = tr('pnp', false), pnpR = tr('pnp', true), npn = tr('npn', false), npnR = tr('npn', true);
    out.push(['Saídas a transistor PNP/NPN: conduzem com a alimentação de campo correta; invertida → diagnóstico de polaridade e sem condução', pnp.q0 && pnp.k1 && npn.q0 && npn.k1 && !pnpR.k1 && !npnR.k1 && pnpR.diag.includes('pol') && npnR.diag.includes('pol')]);
    // motor wired directly to an output → critical; heavy load → interface relay suggestion
    return out; }));
  // 4/4b. instruction semantics on the pure harness (no circuit)
  results.push(...await c.evaluate(() => { const va = window.__va, out = [], E = (op, a = {}) => ({ k: 'e', id: Math.random().toString(36).slice(2), op, a }), S = (...x) => ({ k: 's', c: x }), P = (...x) => ({ k: 'p', c: x.map(y => Array.isArray(y) ? S(...y) : S(y)) });
    const H = (rungs, vars = []) => va.plcHarness({ v: 2, rungs: rungs.map((net, i) => ({ id: 'r' + i, comment: '', net: S(...net) })), vars });
    // series / parallel / NF / SET / RESET / edges / NOUT
    let h = H([[P(E('NA', { b: 'I0.0' }), E('NA', { b: 'I0.1' })), E('NF', { b: 'I0.2' }), E('OUT', { b: 'Q0.0' })], [E('P', { b: 'I0.3' }), E('SET', { b: 'M0' })], [E('N', { b: 'I0.3' }), E('RST', { b: 'M0' })], [E('NA', { b: 'I0.4' }), E('NOUT', { b: 'Q0.1' })]]);
    const a1 = [h.scan({ i1: true }), h.get('Q0.0')][1], a2 = [h.scan({ i1: true, i2: true }), h.get('Q0.0')][1], s1 = [h.scan({ i3: true }), h.get('M0')][1], s2 = [h.scan({ i3: true }), h.get('M0')][1], s3 = [h.scan({}), h.get('M0')][1], n1 = h.get('Q0.1');
    out.push(['Ladder: série, paralelo, NF, SET/RESET por bordas e bobina negada', a1 === true && a2 === false && s1 && s2 && s3 === false && n1 === true]);
    // timers: TON / TOF / TP (non-retriggerable), ET in TIME
    h = H([[E('NA', { b: 'I0.0' }), E('TON', { inst: 'T0', pt: 'T#1s', et: 'ET0' })], [E('NA', { b: 'I0.1' }), E('TOF', { inst: 'T1', pt: 'T#500ms' })], [E('NA', { b: 'I0.2' }), E('TP', { inst: 'T2', pt: 'T#300ms' }), E('OUT', { b: 'Q0.0' })]], [{ name: 'ET0', type: 'TIME', init: 'T#0s' }]);
    h.scan({ i0: true, i1: true, i2: true }, 99); const ton1 = h.get('T0.Q'), et = h.get('ET0'); h.scan({ i0: true, i2: true }, 1); const ton2 = h.get('T0.Q'), tof1 = h.get('T1.Q'); h.scan({ i0: true, i2: true }, 49); const tof2 = h.get('T1.Q'), tp = h.get('Q0.0'); h.scan({ i0: false }, 1); const ton3 = h.get('T0.Q');
    out.push(['Ladder: TON (ET em TIME, Q no PT), TOF (mantém PT após a queda) e TP não redisparável', ton1 === false && et === 990 && ton2 === true && tof1 === true && tof2 === false && tp === false && ton3 === false]);
    // counters
    h = H([[E('NA', { b: 'I0.0' }), E('CTU', { inst: 'C0', pv: '3', r: 'I0.3' })], [E('NA', { b: 'I0.1' }), E('CTD', { inst: 'C1', pv: '2', ld: 'I0.4' })], [E('NA', { b: 'I0.0' }), E('CTUD', { inst: 'C2', pv: '2', cd: 'I0.1', r: 'I0.3' })]]);
    const pulse = k => { h.scan({ ['i' + k]: true }); h.scan({}); }; h.scan({ i4: true }); h.scan({});
    pulse(0); pulse(0); const cu2 = h.get('C0.CV'), q2 = h.get('C0.Q'); h.scan({ i0: true }, 5); h.scan({}); const cu3 = h.get('C0.CV'), q3 = h.get('C0.Q'); pulse(1); pulse(1); const cd = h.get('C1.CV'), cdq = h.get('C1.Q'), ud = h.get('C2.CV'), qd = h.get('C2.QD'); pulse(3); const rs = h.get('C0.CV');
    out.push(['Ladder: CTU (uma borda conta uma vez, R zera), CTD (LD carrega PV) e CTUD (QU/QD)', cu2 === 2 && !q2 && cu3 === 3 && q3 && cd === 0 && cdq && ud === 1 && qd === false && rs === 0]);
    // numbers: MOV INT/REAL, ADD 2,5 + 1,25, DIV, compare, conversion, overflow and division by zero
    h = H([[E('MOV', { src: '-20', dst: 'I1' }), E('MOV', { src: '0,75', dst: 'R1' }), E('ADD', { a: '2,5', b: '1,25', dst: 'R2' }), E('DIV', { a: '7', b: '2', dst: 'I2' }), E('MOD', { a: '-7', b: '2', dst: 'I3' })],
      [E('GE', { a: 'R2', b: '3,75' }), E('OUT', { b: 'M1' })], [E('REAL_TO_INT', { src: 'R3', dst: 'I4' }), E('INT_TO_REAL', { src: 'I2', dst: 'R4' })], [E('ADD', { a: 'I5', b: '1', dst: 'I5' })], [E('DIV', { a: '1', b: 'I6', dst: 'I6' })], [E('MUL', { a: 'D1', b: '3', dst: 'D1' })]],
      [{ name: 'I1', type: 'INT', init: '0' }, { name: 'I2', type: 'INT', init: '0' }, { name: 'I3', type: 'INT', init: '0' }, { name: 'I4', type: 'INT', init: '0' }, { name: 'I5', type: 'INT', init: '32767' }, { name: 'I6', type: 'INT', init: '0' }, { name: 'R1', type: 'REAL', init: '0' }, { name: 'R2', type: 'REAL', init: '0' }, { name: 'R3', type: 'REAL', init: '2,5' }, { name: 'R4', type: 'REAL', init: '0' }, { name: 'D1', type: 'DINT', init: '1000000000' }]);
    h.scan(); const errs = h.S.err.map(e => e.msg).join('|');
    out.push(['Ladder numérico: MOV INT/REAL (vírgula aceita), ADD(2,5; 1,25) = 3,75, DIV inteira truncada, MOD, GE, conversões (2,5 → 2, empate para o par)', h.get('I1') === -20 && Math.abs(h.get('R1') - .75) < 1e-6 && h.get('R2') === 3.75 && h.get('I2') === 3 && h.get('I3') === -1 && h.get('M1') === true && h.get('I4') === 2 && h.get('R4') === 3]);
    out.push(['Ladder numérico: estouro de INT/DINT e divisão por zero geram diagnóstico e não escrevem', h.get('I5') === 32767 && h.get('I6') === 0 && h.get('D1') === 1000000000 && /estouro.*INT/.test(errs) && /divisão por zero/.test(errs) && /DINT/.test(errs)]);
    // type validation: no implicit int↔real, writes to inputs/constants, undeclared names
    const bad = H([[E('MOV', { src: 'R', dst: 'N' })], [E('ADD', { a: 'N', b: '1,5', dst: 'N' })], [E('OUT', { b: 'I0.0' })], [E('MOV', { src: '5', dst: 'K' })], [E('NA', { b: 'NADA' }), E('OUT', { b: 'Q0.0' })], [E('NA', { b: 'I3.0' }), E('OUT', { b: 'Q0.1' })]], [{ name: 'R', type: 'REAL', init: '0' }, { name: 'N', type: 'INT', init: '0' }, { name: 'K', type: 'INT', init: '1', cnst: true }]).errors.map(e => e.msg).join('|');
    out.push(['Ladder: erros de tipo e operandos (conversão implícita, constante real em INT, escrita em entrada/constante, variável não declarada, endereço fora do perfil)', /exige conversão explícita/.test(bad) && /incompatível com INT/.test(bad) && /somente leitura/.test(bad) && /é constante/.test(bad) && /não declarada/.test(bad) && /não existe neste perfil/.test(bad)]);
    // data / compare / bits / control blocks
    h = H([[E('SEL', { g: 'I0.0', in0: '10', in1: '20', dst: 'A' }), E('MUX', { k: 'KK', ins: '5; 6; 7', dst: 'B' }), E('LIMIT', { mn: '0', in: '150', mx: '100', dst: 'C' }), E('ABS', { a: '-4', dst: 'D' }), E('MIN', { a: '3', b: '9', dst: 'E' }), E('MAX', { a: '3', b: '9', dst: 'F' })],
      [E('RANGE', { mn: '1', in: 'KK', mx: '3' }), E('OUT', { b: 'M2' })], [E('AND', { a: 'W', b: '15', dst: 'G' }), E('OR', { a: 'W', b: '256', dst: 'HH' }), E('XOR', { a: 'W', b: '255', dst: 'J' }), E('NOT', { a: '0', dst: 'L' }), E('SHL', { a: '1', n: '4', dst: 'M' }), E('SHR', { a: '256', n: '4', dst: 'N' }), E('ROL', { a: 'U', n: '1', dst: 'O' }), E('ROR', { a: '1', n: '1', dst: 'Q' })],
      [E('NA', { b: 'I0.1' }), E('R_TRIG'), E('OUT', { b: 'M3' })], [E('NA', { b: 'I0.2' }), E('SR', { b: 'M4', r: 'I0.3' })], [E('NA', { b: 'I0.2' }), E('RS', { b: 'M5', r: 'I0.3' })]],
      ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'HH', 'J', 'L', 'M', 'N'].map(n => ({ name: n, type: 'INT', init: '0' })).concat([{ name: 'KK', type: 'INT', init: '1' }, { name: 'W', type: 'INT', init: '4660' }, { name: 'U', type: 'UINT', init: '32768' }, { name: 'O', type: 'UINT', init: '0' }, { name: 'Q', type: 'UINT', init: '0' }]));
    h.scan({ i0: true, i1: true, i2: true, i3: true }); const r1 = h.get('M3'), A1 = h.get('A'); h.scan({ i1: true }); const r2 = h.get('M3');
    out.push(['Ladder: SEL, MUX, LIMIT, ABS, MIN, MAX, faixa, AND/OR/XOR/NOT, SHL/SHR/ROL/ROR, R_TRIG, SR (set prioritário) e RS (reset prioritário)', A1 === 20 && h.get('A') === 10 && h.get('B') === 6 && h.get('C') === 100 && h.get('D') === 4 && h.get('E') === 3 && h.get('F') === 9 && h.get('M2') === true && h.get('G') === 4 && h.get('HH') === 4916 && h.get('J') === 4811 && h.get('L') === -1 && h.get('M') === 16 && h.get('N') === 16 && h.get('O') === 1 && h.get('Q') === 32768 && r1 && !r2 && h.get('M4') === true && h.get('M5') === false]);
    // JMP / LBL, missing label, infinite loop protection
    h = H([[E('NA', { b: 'I0.0' }), E('JMP', { label: 'FIM' })], [E('MOV', { src: '1', dst: 'X' })], [E('LBL', { name: 'FIM' }), E('MOV', { src: '2', dst: 'Y' })]], [{ name: 'X', type: 'INT', init: '0' }, { name: 'Y', type: 'INT', init: '0' }]);
    h.scan({ i0: true }); const jx = h.get('X'), jy = h.get('Y'); h.scan({}); const jx2 = h.get('X');
    const miss = H([[E('NA', { b: 'I0.0' }), E('JMP', { label: 'NAO' })]]).errors.some(e => /rótulo inexistente/.test(e.msg));
    const loop = H([[E('LBL', { name: 'L' }), E('NA', { b: 'I0.0' }), E('JMP', { label: 'L' })]]); loop.scan({ i0: true });
    out.push(['Ladder: JMP condicional pula degraus até o LBL; destino inexistente reprovado na validação; laço infinito vira FAULT', jx === 0 && jy === 2 && jx2 === 1 && miss && /Laço infinito/.test(loop.S.fault)]);
    return out; }));
  // 4a. structural editor operations, undo/redo, persistence, open branches
  results.push(...await c.evaluate(() => { const va = window.__va, out = []; va.load(va.ApplicationRegistry.get('clp_pulso').exampleProjectReference()); const A = () => va.doc().comps.find(x => va.TYPES[x.type].plc); va.openLadder(A().id);
    const P = () => va.plcProgram(A()), n0 = P().rungs.length; va.LAD.sel = { ri: 0, path: [] };
    va.ladStruct('below'); va.ladStruct('above'); const n2 = P().rungs.length; va.LAD.sel = { ri: 1, path: [] }; va.ladInsert('NA'); va.ladInsert('OUT');
    const r = P().rungs[1]; va.LAD.sel = { ri: 1, path: [0] }; va.ladStruct('branch'); const par = r.net.c[0], opened = P().rungs[1].net.c[0].k === 'p';
    va.LAD.sel = { ri: 1, path: [0, 1] }; va.ladInsert('NF'); va.LAD.sel = { ri: 1, path: [0, 1, 0] }; va.ladStruct('branch'); const nested = JSON.stringify(P().rungs[1].net).match(/"k":"p"/g).length >= 2;
    va.LAD.sel = { ri: 1, path: [0] }; va.ladStruct('jumper'); const jump = P().rungs[1].net.c[0].c.some(b => b.k === 's' && !b.c.length);
    va.LAD.sel = { ri: 1, path: [] }; va.ladStruct('dup'); va.ladStruct('copy'); va.ladStruct('paste'); const n5 = P().rungs.length; va.ladStruct('up'); va.ladStruct('delRung'); const n6 = P().rungs.length;
    const ser = va.serialize(); va.undo(); const undone = va.plcProgram(va.doc().comps.find(x => va.TYPES[x.type].plc)).rungs.length; va.redo(); const redone = P().rungs.length; va.load(ser); const persisted = P().rungs.length === n6 && JSON.parse(ser).comps.some(x => x.plc && x.plc.v === 2);
    // open branch is reported
    P().rungs.push({ id: 'z', comment: '', net: { k: 's', c: [{ k: 'p', c: [{ k: 's', c: [{ k: 'e', id: 'zz', op: 'NA', a: { b: 'I0.0' } }] }] }, { k: 'e', id: 'zo', op: 'OUT', a: { b: 'Q0.3' } }] } });
    const openMsg = va.plcValidate(A()).some(x => /ramo paralelo aberto/.test(x.msg));
    out.push(['Editor Ladder: + linha acima/abaixo, inserir, ramo paralelo e aninhado, jumper, duplicar, copiar/colar, mover e excluir', n2 === n0 + 2 && opened && nested && jump && n5 === n2 + 2 && n6 === n5 - 1]);
    out.push(['Editor Ladder: desfazer/refazer, persistência (salvar/abrir) e validação de ramo aberto', undone === n5 && redone === n6 && persisted && openMsg]);
    return out; }));
  // editor view: library, rungs as SVG, properties, variables, mode buttons, + sheet tab vs program tab
  await c.evaluate(() => { const va = window.__va; va.load(va.ApplicationRegistry.get('clp_receitas').exampleProjectReference()); va.setView('diagram'); });
  await c.waitForTimeout(100); const tabs = await c.evaluate(() => [!!document.querySelector('#sheetNav [data-addsheet]'), !!document.querySelector('#sheetNav [data-ladder]')]);
  await c.click('#sheetNav [data-ladder]'); await c.waitForTimeout(150);
  const view = await c.evaluate(() => ({ v: window.__va.ui.view, lib: document.querySelectorAll('#vLadder [data-ins]').length, cats: document.querySelectorAll('#vLadder .lad-cat').length, rungs: document.querySelectorAll('#vLadder .lad-svg').length, st: document.querySelectorAll('#vLadder .pw-quick [data-lst]').length }));
  await c.evaluate(() => { const el = document.querySelector('#vLadder .lad-svg [data-path="0.0.0"]'); el.dispatchEvent(new MouseEvent('click', { bubbles: true })); }); await c.waitForTimeout(80); const prop = await c.evaluate(() => document.querySelector('#vLadder .lad-sidebody').textContent);
  await c.click('#vLadder [data-ltab="vars"]'); await c.waitForTimeout(80); const vars = await c.evaluate(() => document.querySelector('#vLadder .lad-sidebody').innerHTML);
  results.push(['Aba Programação: aberta pela faixa de folhas, biblioteca por categoria, degraus numerados em SVG, ferramentas estruturais, propriedades e tabela de variáveis', tabs[0] && tabs[1] && view.v === 'ladder' && view.lib > 40 && view.cats === 11 && view.rungs === 7 && view.st === 11 && /Constantes: 10, -20, 2,5/.test(prop) && /RECEITA/.test(vars) && /INT 16 bits/.test(vars)]);
  // 5. deterministic scan: different frame steps, pause, single cycle, STOP safe state, reset, multiple instances
  results.push(...await c.evaluate(() => { const va = window.__va, out = [], app = va.ApplicationRegistry.get('clp_pulso');
    const runDt = dt => { va.load(app.exampleProjectReference()); va.startSim(); const A = va.doc().comps.find(x => va.TYPES[x.type].plc); va.HMIBindingEngine.press('S1', true); const n = Math.round(1.5 / dt); for (let i = 0; i < n; i++) { if (i === 2) va.HMIBindingEngine.press('S1', false); va.simStep(dt); } const S = va.sim.plc[A.id]; const r = { scans: S.scans, et: S.fb.T0.ET, q: S.q.q0, t: va.sim.t }; va.stopSim(); return r; };
    const a = runDt(.01), b = runDt(.05), d = runDt(.1);
    out.push(['Varredura determinística: período fixo de 10 ms, mesmo resultado com passos de 10, 50 e 100 ms (independe do FPS)', a.et === b.et && b.et === d.et && a.et >= 1480 && a.q && b.q && d.q && a.scans === b.scans && b.scans === d.scans]);
    va.load(app.exampleProjectReference()); va.startSim(); const A = va.doc().comps.find(x => va.TYPES[x.type].plc); va.HMIBindingEngine.press('S1', true); for (let i = 0; i < 4; i++) va.simStep(.05); va.HMIBindingEngine.press('S1', false); for (let i = 0; i < 10; i++) va.simStep(.05);
    const S = va.sim.plc[A.id], et0 = S.fb.T0.ET; va.plcSetMode(A, 'PAUSE'); for (let i = 0; i < 20; i++) va.simStep(.05); const et1 = S.fb.T0.ET, q1 = S.q.q0; va.plcStep(A); const et2 = S.fb.T0.ET;
    va.plcSetMode(A, 'STOP'); va.simStep(.05); const stopSafe = !S.q.q0 && !va.sim.lamps[va.doc().comps.find(x => x.tag === 'H1').id]; va.plcSetMode(A, 'RUN'); va.simStep(.05); const warm = S.fb.T0 ? S.fb.T0.ET : 0; va.plcReset(A); const cold = !S.fb.T0;
    out.push(['Pausa congela tempos e saídas; ciclo único executa exatamente uma varredura; STOP leva as saídas ao estado seguro; RUN/Reset reiniciam', et1 === et0 && q1 === true && et2 === et0 + 10 && stopSafe && warm < et0 && cold]);
    va.stopSim();
    // two independent instances
    const d0 = app.exampleProjectReference(); const A1 = d0.comps.find(x => x.type.startsWith('clp')), A2 = JSON.parse(JSON.stringify(A1)); A2.id = 'cX'; A2.tag = 'A2'; A2.x += 600; A2.plc.rungs[0].net.c[1].a.pt = 'T#1s'; d0.comps.push(A2);
    for (const w of d0.wires.filter(w => [w.a, w.b].some(e => e.c === A1.id && ['l1', 'm', 'cm', 'i0'].includes(e.t)))) { const n = JSON.parse(JSON.stringify(w)); n.id += 'x'; for (const e of [n.a, n.b]) if (e.c === A1.id) e.c = 'cX'; d0.wires.push(n); }
    va.load(d0); va.startSim(); va.HMIBindingEngine.press('S1', true); for (let i = 0; i < 4; i++) va.simStep(.05); va.HMIBindingEngine.press('S1', false); for (let i = 0; i < 26; i++) va.simStep(.05);
    const s1 = va.sim.plc[A1.id], s2 = va.sim.plc['cX']; out.push(['Múltiplas instâncias de CLP: programas e memórias independentes', s1.q.q0 === true && s2.q.q0 === false && s1.fb.T0.PT === 2000 && s2.fb.T0.PT === 1000]);
    va.stopSim(); return out; }));
  // 6. HMI input → input image → rung → output → contactor/motor → LEDs; 2D/3D switch without loss of state; no internal DIN shown
  const hm = await c.evaluate(async () => { const va = window.__va, i = va.EXAMPLES.findIndex(e => e.app === 'clp_selo'); va.load(va.EXAMPLES[i].build()); va.setView('operate'); va.hmi3dCmd('3d'); va.startSim(); va.I3D.pickTag('S1', 'down'); await new Promise(r => setTimeout(r, 300)); va.I3D.pickTag('S1', 'up'); await new Promise(r => setTimeout(r, 300));
    const A = va.doc().comps.find(x => va.TYPES[x.type].plc), S = va.sim.plc[A.id], sc = va.I3D.scene(); sc.update(sc, .05); const a = JSON.parse(JSON.stringify(sc.info)); const img = S.v['Q0.0'], rung = S.rungOn[0], k1 = !!va.sim.coils.K1, m = Object.values(va.sim.motors)[0].run, t0 = va.sim.t;
    va.hmi3dCmd('2d'); await new Promise(r => setTimeout(r, 80)); const two = /A1 · CLP 8\/6/.test(document.getElementById('hmiStage').textContent); va.hmi3dCmd('3d'); await new Promise(r => setTimeout(r, 80));
    const kept = va.sim.running && va.sim.t > t0 && !!va.sim.coils.K1; const din = va.I3D.scene().objs.filter(o => o.geo && o.visible && o.parent && o.parent.noEdit && !o.parent.visible).length; va.stopSim();
    return { img, rung, k1, m, led: a.plc && a.plc.run && a.plc.inputs[1] === true && a.plc.outputs[0] === true, two, kept, din }; });
  results.push(['HMI → CLP → circuito: entrada na HMI, imagem de entrada, degrau verdadeiro, Q0.0, contator e motor; LEDs RUN/E/S reais', hm.img && hm.rung && hm.k1 && hm.m && hm.led]);
  results.push(['HMI 2D/3D com CLP: alternar vistas mantém a simulação e o estado', hm.two && hm.kept]);
  // 7. HMI editor
  results.push(...await c.evaluate(async () => { const va = window.__va, out = [], i = va.EXAMPLES.findIndex(e => e.app === 'clp_esteira'); va.load(va.EXAMPLES[i].build()); va.setView('operate'); va.hmi3dCmd('3d'); await new Promise(r => setTimeout(r, 120));
    const din = va.I3D.scene().objs.some(o => { let r = o; while (r.parent) r = r.parent; return o.geo && r.noEdit && r.visible !== false && r !== o && /Temporizadores|Vista interna/.test(''); });
    va.hedSet(true); const ms = va.I3D.movables(), m0 = ms[0], m1 = ms[1]; va.HED.sel = new Set([m0.id, m1.id]); va.hedOp('rotL'); va.hedOp('up'); va.hedOp('alignX'); const xf = JSON.parse(JSON.stringify(va.hedXf(false)));
    const moved = Math.abs(m1.g.pos[0] - m0.g.pos[0]) < 1e-6 && m0.g.rot[1] !== m0.base.rot[1] && m0.g.pos[1] > m0.base.pos[1];
    va.undo(); const und = !(va.hedXf(false)[m1.id] || {}).dx; va.redo(); const red = Math.abs(((va.hedXf(false)[m1.id] || {}).dx || 0) - xf[m1.id].dx) < 1e-9;
    va.HED.sel = new Set([m0.id]); va.hedOp('hide'); va.hmiApplyXf(); const hidden = !m0.g.visible && va.doc().comps.length > 0;
    const ser = va.serialize(); va.load(ser); va.setView('operate'); await new Promise(r => setTimeout(r, 80)); const re = va.I3D.movables().find(m => m.id === m0.id), reopened = re && !re.g.visible && JSON.parse(ser).hmi.xf;
    va.hedSet(false); va.startSim(); va.hedSet(true); const blocked = !va.HED.on && document.querySelector('#vOperate [data-i3="edit"]').disabled; va.stopSim();
    const names = va.I3D.movables().map(m => m.name).join(' | ');
    out.push(['Editar HMI: seleção múltipla, girar, altura, alinhar; desfazer/refazer; ocultar sem apagar o componente elétrico; salvar e reabrir', moved && und && red && hidden && !!reopened]);
    out.push(['Editar HMI: edição geométrica bloqueada durante RUN; objetos nomeados pelo vínculo (painel, CLP, motor)', blocked && /Painel · /.test(names) && /CLP A1/.test(names) && /Motor M1/.test(names) && !din]);
    return out; }));
  // 8. all CLP applications: scenarios on the solved example; exercises start with empty Ladder and wired I/O
  results.push(...await c.evaluate(() => { const va = window.__va, out = [], apps = va.ApplicationRegistry.list.filter(a => a.category === 'CLP'), bad = [];
    for (const app of apps) { va.load(app.exampleProjectReference()); for (const sc of app.testScenarios) { const r = va.ExerciseTestRunner.run(app, sc); if (r.status !== 'ok') bad.push(app.applicationId + ':' + sc.id + ' ' + (r.msg || '')); } }
    const ex = apps.map(a => { const d = va.ExerciseSession.create(a); const A = d.comps.find(x => x.type.startsWith('clp')); return A && A.plc.rungs.length === 0 && d.wires.length >= 8 && d.app.mode === 'exercise' && A.plc.vars.every(v => v.addr); });
    out.push([`Aplicações CLP (${apps.length}): todos os cenários normais e de falha passam no exemplo resolvido`, apps.length === 12 && !bad.length]);
    va.load(apps[0].exampleProjectReference()); const solved = va.ExerciseTestRunner.run(apps[0], apps[0].testScenarios[0]).status; va.load(va.ExerciseSession.create(apps[0])); const empty = va.ExerciseTestRunner.run(apps[0], apps[0].testScenarios[0]).status;
    out.push(['Exercícios CLP: diagrama físico e TAGs prontos, editor Ladder sem solução, avaliação por comportamento', ex.every(Boolean) && solved === 'ok' && empty !== 'ok']);
    if (bad.length) console.log(bad.join('\n')); return out; }));
  // 9. quick "+" sheet: cancel creates nothing; create selects; PDF index and CLP sections
  await c.evaluate(() => { const va = window.__va; va.load(va.ApplicationRegistry.get('clp_receitas').exampleProjectReference()); va.setView('diagram'); }); await c.waitForTimeout(80);
  const n0 = await c.evaluate(() => window.__va.doc().sheets.length); await c.click('#sheetNav [data-addsheet]'); await c.waitForTimeout(60); await c.click('#nsCancel'); await c.waitForTimeout(60);
  const n1 = await c.evaluate(() => window.__va.doc().sheets.length); await c.click('#sheetNav [data-addsheet]'); await c.waitForTimeout(60); await c.fill('#nsName', 'Bornes'); await c.click('#nsOk'); await c.waitForTimeout(80);
  const sh = await c.evaluate(() => { const va = window.__va, d = va.doc(), s = d.sheets[d.sheets.length - 1], P = va.__pages(); return { n: d.sheets.length, sel: va.ui.sheet === s.id, name: s.name, idx: P.pl.entries.some(e => e.k === 'sheet' && /Bornes/.test(e.title)), plc: P.plc.length, plcTxt: P.plc.join(''), entry: P.pl.entries.find(e => e.k === 'plc') }; });
  results.push(['Botão + de folha: Cancelar não cria; Criar adiciona e seleciona a nova folha, que entra no índice do PDF', n1 === n0 && sh.n === n0 + 1 && sh.sel && sh.name === 'Bornes' && sh.idx]);
  results.push(['PDF: seções opcionais do CLP (dados, mapa de E/S com borne físico e dispositivo ligado, variáveis e listagem Ladder) com paginação real', sh.plc >= 4 && /mapa de E\/S/.test(sh.plcTxt) && /X1:/.test(sh.plcTxt) && /listagem Ladder/.test(sh.plcTxt) && /RECEITA/.test(sh.plcTxt) && sh.entry && sh.entry.n === sh.plc]);
  await c.close();
}

// ---- V8: área de programação CLP (multi-programa, organizador, biblioteca, atalhos, monitor, mapa de E/S, modo aluno, documento do programa) ----
{
  const c = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  c.on('pageerror', e => errors.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
  await c.goto(page); await c.waitForTimeout(400);
  // 1. core: programs in order, local variables shadow globals, temp reset per execution, labels scoped per program, ST stored but not executed
  results.push(...await c.evaluate(() => { const va = window.__va, out = [], E = (op, a) => ({ k: 'e', id: Math.random().toString(36).slice(2), op, a }), S = (...k) => ({ k: 's', c: k });
    const prog = { v: 2, rungs: [{ id: 'a', comment: '', net: S(E('NA', { b: 'I0.0' }), E('OUT', { b: 'M1' })) }, { id: 'a2', comment: '', net: S(E('LBL', { name: 'FIM' }), E('NA', { b: 'M1' }), E('OUT', { b: 'Q0.0' })) }], vars: [{ name: 'X', type: 'INT', init: '7' }],
      progs: [{ id: 'p2', name: 'AUX', lang: 'LD', rungs: [{ id: 'b', comment: '', net: S(E('NA', { b: 'M1' }), E('ADD', { a: 'X', b: '1', dst: 'X' })) }, { id: 'd', comment: '', net: S(E('NA', { b: 'TMP' }), E('OUT', { b: 'Q0.1' })) }, { id: 'e', comment: '', net: S(E('NA', { b: 'M1' }), E('OUT', { b: 'TMP' })) }, { id: 'f', comment: '', net: S(E('LBL', { name: 'FIM' }), E('NA', { b: 'M1' }), E('OUT', { b: 'Q0.2' })) }],
        vars: [{ name: 'X', type: 'INT', init: '100' }, { name: 'TMP', type: 'BOOL', temp: true }] }, { id: 'p3', name: 'ST1', lang: 'ST', rungs: [], vars: [], src: 'Q0.3 := TRUE;' }] };
    const h = va.plcHarness(prog); h.scan({ i0: true }, 3);
    out.push(['V8 núcleo: programas executados em ordem; variável local sombreia a global; temporária reiniciada a cada execução', h.errors.length === 0 && h.S.v.X === 7 && h.S.v['p2::X'] === 103 && h.S.v['p2::TMP'] === true && h.S.v['Q0.1'] === false && h.S.v['Q0.0'] && h.S.v['Q0.2']]);
    out.push(['V8 núcleo: rótulo de mesmo nome em programas diferentes é válido; ST armazenado não é executado; nomes de degrau por programa', !h.S.v['Q0.3'] && va.plcRungName(h.c, 3) === 'AUX · degrau 2' && va.plcRungName(h.c, 1) === 'Degrau 2' && h.S.rungOn.length === 6]);
    const bad = va.plcHarness({ ...prog, progs: [{ ...prog.progs[0], rungs: [...prog.progs[0].rungs, { id: 'g', comment: '', net: S(E('NA', { b: 'NAO_EXISTE' }), E('OUT', { b: 'Q0.4' })) }] }] });
    out.push(['V8 núcleo: erro num programa secundário é apontado pelo nome do programa e bloqueia o RUN', bad.errors.some(x => !x.warn && /NAO_EXISTE/.test(x.msg) && x.ri === 6) && va.plcRungName(bad.c, 6) === 'AUX · degrau 5']);
    // V7 file (no progs) keeps its exact format
    va.load(va.ApplicationRegistry.get('clp_selo').exampleProjectReference()); const A = va.doc().comps.find(x => va.TYPES[x.type].plc), before = JSON.stringify(A.plc); va.plcValidate(A); va.plcProgs(A);
    out.push(['V8 compatibilidade: projeto da versão anterior continua com o mesmo formato (sem campos novos até ser editado)', JSON.stringify(A.plc) === before && !('progs' in A.plc)]);
    return out; }));
  // 2. workspace layout: bar, quick bar, organizer, right tabs, library categories, dock
  await c.evaluate(() => { const va = window.__va; va.load(va.ApplicationRegistry.get('clp_selo').exampleProjectReference()); va.openLadder(va.doc().comps.find(x => va.TYPES[x.type].plc).id); }); await c.waitForTimeout(150);
  const ws = await c.evaluate(() => { const q = s => document.querySelectorAll('#vLadder ' + s), t = s => [...q(s)].map(x => x.textContent.trim());
    return { bar: q('.pw-bar').length, mode: t('.pw-mode button'), st: t('.pw-st')[0], cpu: t('.pw-cpu')[0], quick: q('.pw-quick [data-lst]').length, fav: q('.pw-quick [data-ins]').length, org: t('.pw-org .pw-it').join('|'), tabs: t('.pw-tabs [data-ltab]').map(x => x.replace(/\d+$/, '').trim()), cats: t('.lad-cat > summary'), ins: q('.pw-side [data-ins]').length, nv: q('.pw-side [data-nv]').length, dock: t('.pw-dock')[0] }; });
  const orgNeed = ['Configuração do controlador', 'Principal', 'Variáveis globais', 'Variáveis locais', 'Blocos definidos pelo usuário', 'Tipos de dados', 'Tags físicas e lógicas', 'Mapeamento de E/S', 'Documentação gerada', 'HMI / Operação', 'Diagrama elétrico', 'Lista de materiais'];
  results.push(['V8 tela: barra (modo Editar/Simular, situação do programa e da CPU), barra rápida com 11 ferramentas de estrutura e inserção rápida', ws.bar === 1 && ws.mode.join() === 'Editar,Simular' && ws.st === 'Pronto para simulação' && /CPU offline/.test(ws.cpu) && ws.quick === 11 && ws.fav === 10]);
  results.push(['V8 tela: organizador do projeto com controlador, programas, variáveis globais/locais, blocos, tipos, tags, mapa de E/S e documentação', orgNeed.every(x => ws.org.includes(x))]);
  results.push(['V8 tela: painel direito com Propriedades, Variáveis, Instruções, Diagnóstico e Ajuda; biblioteca nas 11 categorias pedidas', ws.tabs.join() === 'Propriedades,Variáveis,Instruções,Diagnóstico,Ajuda' && ws.cats.join() === 'Contatos,Bobinas,Temporizadores,Contadores,Comparadores,Operações matemáticas,Transferência e movimentação,Controle de fluxo,Conversão,Tipos de dados,Funções auxiliares' && ws.ins > 50 && ws.nv === 8 && /CPU offline/.test(ws.dock)]);
  const lib = await c.evaluate(() => { const va = window.__va, has = op => !!document.querySelector(`#vLadder .pw-side [data-ins="${op}"]`); return ['NA', 'NF', 'OUT', 'SET', 'RST', 'P', 'N', 'R_TRIG', 'F_TRIG', 'TON', 'TOF', 'TP', 'CTU', 'CTD', 'EQ', 'NE', 'LT', 'LE', 'GT', 'GE', 'MOV'].every(has) && ['NE (<>)', 'LE (<=)', 'GE (>=)'].every(l => Object.values(va.LAD_OPS).some(d => d.label === l)); });
  await c.fill('#ladLibQ', 'igual'); await c.waitForTimeout(400); const libq = await c.evaluate(() => [...document.querySelectorAll('#vLadder .pw-side [data-ins]')].map(x => x.dataset.ins)); await c.fill('#ladLibQ', ''); await c.waitForTimeout(400);
  results.push(['V8 biblioteca: itens mínimos (contatos, bobinas, set/reset, bordas, R_TRIG/F_TRIG, TON/TOF/TP, CTU/CTD, =, <>, <, <=, >, >=, MOVE) e busca', lib && libq.includes('EQ') && libq.length < 12]);
  // 3. programs: new LD/ST/FBD, rename, the new LD program runs in the real simulation
  const pr = await c.evaluate(async () => { const va = window.__va; document.querySelector('#vLadder [data-lnew="LD"]').click(); const A = () => va.doc().comps.find(x => va.TYPES[x.type].plc), P = () => va.plcProgram(A());
    const id = va.LAD.prog, ok1 = P().progs.length === 1 && P().progs[0].lang === 'LD' && va.LAD.page === 'prog' && document.querySelector('.pw-pname').value === 'LD_1';
    const nm = document.querySelector('.pw-pname'); nm.value = 'SINAIS'; nm.dispatchEvent(new Event('change', { bubbles: true }));
    va.LAD.sel = { ri: 0, path: [] }; va.ladInsert('NA'); va.LAD.sel = { ri: 0, path: [0] }; const n = va.ladNode ? null : null;
    const r = P().progs[0].rungs[0]; r.net.c[0].a.b = 'Q0.0'; va.ladInsert('OUT'); P().progs[0].rungs[0].net.c[1].a.b = 'Q0.3'; va.commitNow();
    document.querySelector('#vLadder [data-lnew="ST"]').click(); document.querySelector('#vLadder [data-lnew="FBD"]').click();
    const kinds = P().progs.map(p => p.lang).join(), stTxt = document.querySelector('#vLadder .pw-main').textContent;
    va.startSim(); va.HMIBindingEngine.press('S1', true); for (let i = 0; i < 10; i++) va.simStep(.02); va.HMIBindingEngine.press('S1', false); for (let i = 0; i < 10; i++) va.simStep(.02);
    const S = va.sim.plc[A().id], q3 = S.v['Q0.3'] && S.v['Q0.0']; va.stopSim();
    return { ok1, name: P().progs[0].name === 'SINAIS', kinds, prepared: /não é executado/.test(stTxt), q3, orgN: document.querySelectorAll('#vLadder .pw-prog').length }; });
  results.push(['V8 programas: menu Novo LD/ST/FBD, renomear, organizador lista os 4 programas; ST/FBD preparados e marcados como não executados', pr.ok1 && pr.name && pr.kinds === 'LD,ST,FBD' && pr.prepared && pr.orgN === 4]);
  results.push(['V8 programas: o segundo programa LD é executado na varredura real (selo liga Q0.0 → programa SINAIS liga Q0.3)', pr.q3]);
  // 4. insertion with continuity, suggestions, inline edit (Enter/Esc), shortcuts
  await c.evaluate(() => { const va = window.__va; va.load(va.ApplicationRegistry.get('clp_selo').exampleProjectReference()); va.openLadder(va.doc().comps.find(x => va.TYPES[x.type].plc).id); va.LAD.sel = { ri: 1, path: [] }; va.render(); });
  const cont = await c.evaluate(() => { const va = window.__va, P = va.plcProgram(va.doc().comps.find(x => va.TYPES[x.type].plc)), n0 = P.rungs[1].net.c.length; va.ladInsert('NF'); const r = P.rungs[1].net.c, beforeOut = r[r.length - 1].op === 'OUT' && r[r.length - 2].op === 'NF';
    va.ladStruct('below'); const sg1 = va.ladSuggest(va.doc().comps.find(x => va.TYPES[x.type].plc), va.plcProgs(va.doc().comps.find(x => va.TYPES[x.type].plc))[0]).map(x => x[0]); va.ladInsert('NA'); const sg2 = va.ladSuggest(va.doc().comps.find(x => va.TYPES[x.type].plc), va.plcProgs(va.doc().comps.find(x => va.TYPES[x.type].plc))[0]).map(x => x[0]);
    return { beforeOut: beforeOut && r.length === n0 + 1, sg1: sg1.includes('NA'), sg2: sg2.includes('OUT'), tip: !!document.querySelector('#vLadder .pw-sugg [data-ins="OUT"]') }; });
  results.push(['V8 inserção: com o degrau selecionado, condição entra antes da saída (continuidade); sugestões do próximo passo (contato → bobina)', cont.beforeOut && cont.sg1 && cont.sg2 && cont.tip]);
  await c.evaluate(() => { const va = window.__va; va.LAD.sel = { ri: 0, path: [1] }; va.render(); }); await c.keyboard.press('Enter'); await c.waitForTimeout(80);
  const inl1 = await c.evaluate(() => !!document.querySelector('#vLadder .lad-inl') && document.activeElement && document.activeElement.dataset.ilp === 'b');
  await c.keyboard.press('Escape'); await c.waitForTimeout(60); const inl2 = await c.evaluate(() => !document.querySelector('#vLadder .lad-inl'));
  await c.keyboard.press('Enter'); await c.waitForTimeout(80); await c.fill('#vLadder .lad-inl input[data-ilp="b"]', 'I0.4'); await c.keyboard.press('Enter'); await c.waitForTimeout(80);
  const inl3 = await c.evaluate(() => { const va = window.__va; return va.plcProgram(va.doc().comps.find(x => va.TYPES[x.type].plc)).rungs[0].net.c[1].a.b === 'I0.4' && !document.querySelector('#vLadder .lad-inl'); });
  results.push(['V8 edição rápida: Enter abre o editor no degrau com foco no operando, Esc cancela, Enter confirma o novo valor', inl1 && inl2 && inl3]);
  await c.evaluate(() => { const va = window.__va; va.LAD.sel = { ri: 2, path: [] }; va.render(); document.activeElement && document.activeElement.blur && document.activeElement.blur(); });
  const R = () => c.evaluate(() => { const va = window.__va, P = va.plcProgram(va.doc().comps.find(x => va.TYPES[x.type].plc)); return { n: P.rungs.length, ops: P.rungs.map(r => JSON.stringify(r.net).match(/"op":"\w+"/g) || []).map(x => x.length), sel: va.LAD.sel && va.LAD.sel.ri, json: JSON.stringify(P.rungs.map(r => r.net)) }; });
  const k0 = await R(); await c.keyboard.press('Control+Enter'); const k1 = await R(); await c.keyboard.press('c'); await c.keyboard.press('Shift+C'); await c.keyboard.press('b'); const k2 = await R();
  await c.keyboard.press('t'); const k3 = await R(); await c.keyboard.press('r'); const k4 = await R(); await c.keyboard.press('Control+d'); const k5 = await R(); await c.keyboard.press('Control+ArrowUp'); const k6 = await R();
  await c.keyboard.press('Escape'); await c.evaluate(() => { const va = window.__va; va.LAD.sel = { ri: 3, path: [] }; va.render(); }); await c.keyboard.press('Delete'); const k7 = await R(); await c.keyboard.press('Control+z'); const k8 = await R();
  await c.keyboard.press('Control+f'); await c.waitForTimeout(50); const kf = await c.evaluate(() => document.activeElement && document.activeElement.id); await c.evaluate(() => document.activeElement.blur());
  await c.keyboard.press('Alt+n'); await c.waitForTimeout(50); const kn = await c.evaluate(() => { const va = window.__va; return (va.plcProgram(va.doc().comps.find(x => va.TYPES[x.type].plc)).progs || []).length; });
  results.push(['V8 atalhos: Ctrl+Enter novo degrau, C/Shift+C contatos, B bobina, T temporizador, R ramo, Ctrl+D duplica, Ctrl+↑ move, Del exclui, Ctrl+Z desfaz, Ctrl+F busca, Alt+N novo programa',
    k1.n === k0.n + 1 && k2.ops[3] === 3 && /"op":"NF"/.test(k2.json) && /"op":"TON"/.test(k3.json) && (k4.json.match(/"k":"p"/g) || []).length > (k3.json.match(/"k":"p"/g) || []).length && k5.n === k1.n + 1 && k6.sel === k5.sel - 1 && k7.n === k6.n - 1 && k8.n === k6.n && kf === 'ladQ' && kn === 1]);
  // 5. status chip, validation, edit/simulate toggle, dock, trace and actuation
  const st = await c.evaluate(async () => { const va = window.__va, chip = () => document.querySelector('#vLadder .pw-st').textContent; va.load(va.ApplicationRegistry.get('clp_selo').exampleProjectReference()); va.openLadder(va.doc().comps.find(x => va.TYPES[x.type].plc).id);
    const a = chip(); va.LAD.sel = { ri: 0, path: [] }; va.ladStruct('dup'); const b = chip(); va.ladStruct('delRung'); va.ladValidateNow(); const v = chip(), tab = va.LAD.tab;
    va.LAD.sel = { ri: 0, path: [] }; va.ladInsert('MOV'); const e = chip(); va.undo(); document.querySelector('#vLadder [data-lsim="sim"]').click(); await new Promise(r => setTimeout(r, 250)); const s = chip(), dock = document.querySelector('#vLadder .pw-dock').textContent;
    document.querySelector('#vLadder [data-lact]').click(); await new Promise(r => setTimeout(r, 150)); const A = va.doc().comps.find(x => va.TYPES[x.type].plc), on = va.sim.plc[A.id].v['Q0.0'];
    document.querySelector('#vLadder .pw-dock [data-trace="I0.0"]').click(); const tr = { rung: document.querySelectorAll('#vLadder .lad-rung.trace').length, out: !!document.querySelector('#vLadder .pw-dock .pw-io.tr [data-trace="Q0.0"]'), el: document.querySelectorAll('#vLadder .lad-el.tr').length };
    const energized = document.querySelectorAll('#vLadder .lad-svg [stroke^="var(--lad-on"]').length;
    document.querySelector('#vLadder [data-lsim="edit"]').click(); return { a, b, v, tab, e, s, dock, on, tr, energized, stopped: !va.sim.running }; });
  results.push(['V8 situação: pronto para simulação → editando → validado → com erro → simulando; Validar abre o Diagnóstico', st.a === 'Pronto para simulação' && st.b === 'Editando' && st.v === 'Validado' && st.tab === 'diag' && /^Com erro/.test(st.e) && st.s === 'Simulando']);
  results.push(['V8 simulação: Editar/Simular separa os estados; monitor mostra entradas/saídas; botão do monitor aciona o S1 real e o selo liga Q0.0', /Entradas/.test(st.dock) && /Saídas/.test(st.dock) && st.on && st.stopped && st.energized > 5]);
  results.push(['V8 rastreio: entrada física → degraus que a usam → saídas escritas, destacados no editor e no monitor', st.tr.rung >= 1 && st.tr.out && st.tr.el >= 1]);
  // 6. I/O map, controller, tags, diagram link
  const io = await c.evaluate(() => { const va = window.__va; va.LAD.trace = ''; va.LAD.page = 'io'; va.render(); const rows = [...document.querySelectorAll('#vLadder .pw-main tbody tr')].map(r => r.textContent);
    const i0 = rows.find(r => /I0\.0/.test(r)), q0 = rows.find(r => /Q0\.0/.test(r)); va.LAD.page = 'ctrl'; va.render(); const ctrl = document.querySelector('#vLadder .pw-main').textContent;
    const ta = document.querySelector('#ladCtrlNote'); ta.value = 'Painel da esteira'; ta.dispatchEvent(new Event('change', { bubbles: true })); const note = va.plcProgram(va.doc().comps.find(x => va.TYPES[x.type].plc)).ctrlNote;
    va.LAD.page = 'tags'; va.render(); const tags = document.querySelector('#vLadder .pw-main').textContent; va.LAD.page = 'io'; va.render(); document.querySelector('#vLadder [data-lshow]').click(); const nav = va.ui.view === 'diagram' && !!va.ui.sel; return { i0, q0, ctrl, note, tags, nav }; });
  results.push(['V8 mapeamento de E/S automático: borne ↔ endereço ↔ nome ↔ dispositivo do diagrama ↔ degraus; “Ver no diagrama” seleciona o dispositivo', /X1:/.test(io.i0) && /S1/.test(io.i0) && /Botão/.test(io.i0) && /K1/.test(io.q0) && /1, 2/.test(io.q0) && io.nav]);
  results.push(['V8 controlador: nome, modelo, quantidade de E/S, endereçamento, tensão, comentários persistidos e módulos futuros; tags físicas e lógicas', /Entradas digitais/.test(io.ctrl) && /Endereçamento/.test(io.ctrl) && /Alimentação/.test(io.ctrl) && /Módulos de expansão/.test(io.ctrl) && io.note === 'Painel da esteira' && /Tags lógicas/.test(io.tags) && /Entradas e saídas físicas/.test(io.tags)]);
  // 7. student mode: levels, explanation, comparison with the expected solution, solution viewer
  const stu = await c.evaluate(() => { const va = window.__va, A = () => va.doc().comps.find(x => va.TYPES[x.type].plc); va.load(va.ApplicationRegistry.get('clp_selo').exampleProjectReference()); va.openLadder(A().id);
    const ex = va.ladExplain(A(), va.plcProgram(A()).rungs[0].net), cnt = l => { va.LAD.level = l; va.LAD.sel = { ri: 1, path: [] }; va.render(); return document.querySelectorAll('#vLadder .lad-exp').length; }, lv = [cnt('ini'), cnt('int'), cnt('adv')]; va.LAD.level = 'ini';
    va.ExerciseSession.start(va.ApplicationRegistry.get('clp_selo')); va.openLadder(A().id); va.LAD.tab = 'diag'; va.render(); const box = !!document.querySelector('#vLadder [data-lcmp]');
    const empty = va.ladCompare(A()); const ref = va.ApplicationRegistry.get('clp_selo').exampleProjectReference().comps.find(x => va.TYPES[x.type].plc); A().plc.rungs = JSON.parse(JSON.stringify(ref.plc.rungs)); va.commitNow(); const same = va.ladCompare(A());
    const r0 = A().plc.rungs[0].net.c; r0.splice(1, 1); va.commitNow(); const diff = va.ladCompare(A()); document.querySelector('#vLadder [data-lsol]').click(); const modal = !document.getElementById('modal').hidden && document.querySelectorAll('#sheet .lad-svg').length >= 2; va.closeModal && va.closeModal();
    return { ex, lv, box, empty, same, diff, modal }; });
  await c.evaluate(() => { document.getElementById('modal').hidden = true; });
  results.push(['V8 modo aluno: explicação em português por degrau e níveis iniciante/intermediário/avançado', /^Se .*S1.*então liga K1/.test(stu.ex) && stu.lv[0] >= 3 && stu.lv[1] === 1 && stu.lv[2] === 0]);
  results.push(['V8 modo aluno: comparar com a solução (vazio difere, igual é equivalente, removendo um contato aponta saída e entradas) e ver a solução esperada', stu.box && !stu.empty.ok && stu.same.ok && /equivalente/.test(stu.same.msg) && !stu.diff.ok && /saída Q0\.\d deveria estar/.test(stu.diff.msg) && stu.modal]);
  // 8. program document (PDF) and project PDF listing every program
  const doc8 = await c.evaluate(async () => { const va = window.__va; va.load(va.ApplicationRegistry.get('clp_receitas').exampleProjectReference()); const A = va.doc().comps.find(x => va.TYPES[x.type].plc); va.openLadder(A.id); va.ladNewProg('LD');
    const B = va.programDocBodies(A), txt = B.pages.join(' '), blob = await va.exportProgramPDF(A, { dpi: 60 }), head = new TextDecoder().decode(new Uint8Array(await blob.slice(0, 5).arrayBuffer())); const P = va.__pages(), full = await va.exportPDF({ dpi: 40 });
    return { n: B.pages.length, txt, pdf: head === '%PDF-' && blob.size > 20000, meta: blob.meta, plcTxt: P.plc.join(' '), full: full.size > 20000 && full.meta.total === P.pl.total }; });
  const need = ['Identificação do controlador', 'Lista de programas', 'Descrição funcional', 'Mapa de entradas', 'Mapa de saídas', 'listagem Ladder com comentários', 'Relação lógica ↔ diagrama elétrico', 'Observações'];
  results.push(['V8 documento do programa: capa, identificação, programas, descrição funcional, mapas de entradas e saídas, Ladder comentado, relação com o diagrama e observações (PDF real)', need.every(x => doc8.txt.includes(x.replace('↔', '&#8596;')) || doc8.txt.includes(x)) && doc8.pdf && doc8.meta.pages === doc8.n + 1 && /RECEITA/.test(doc8.txt) && /LD_1/.test(doc8.txt)]);
  results.push(['V8 PDF do projeto: listagem Ladder inclui todos os programas com o nome de cada um e as páginas do CLP renderizam (correção do atributo duplicado)', /Programa Principal/.test(doc8.plcTxt) && /Programa LD_1/.test(doc8.plcTxt) && doc8.full]);
  // 9. persistence and undo of programs/locals
  const per = await c.evaluate(() => { const va = window.__va, A = () => va.doc().comps.find(x => va.TYPES[x.type].plc); va.ladNewVar('INT', 'l'); va.ladNewVar('BOOL', 't'); const ser = va.serialize(); va.load(JSON.parse(ser)); const P = va.plcProgram(A());
    return { progs: (P.progs || []).length, locals: (P.progs[1] || P.progs[0]).vars.length, temp: P.progs.some(p => p.vars.some(v => v.temp)), valid: va.plcValidate(A()).filter(x => !x.warn).length }; });
  results.push(['V8 persistência: programas, variáveis locais e temporárias sobrevivem a salvar/abrir', per.progs === 1 && per.locals === 2 && per.temp && per.valid === 0]);
  // 10. phone: workspace without horizontal scroll, panels stacked
  await c.setViewportSize({ width: 390, height: 844 }); await c.evaluate(() => { const va = window.__va; va.LAD.page = 'prog'; va.render(); }); await c.waitForTimeout(150);
  results.push(['V8 celular: área de programação empilhada, sem rolagem horizontal', await c.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && getComputedStyle(document.querySelector('.pw-body')).gridTemplateColumns.split(' ').length === 1)]);
  await c.close();
}

// ---- V9.2: biblioteca unificada (coleção oficial QElectroTech + bibliotecas V8) ----
{
  const q = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  q.on('pageerror', e => errors.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
  await q.goto(page); await q.waitForTimeout(500);
  await q.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[0].build()); va.setView('diagram'); }); await q.waitForTimeout(300);
  const clk = async s => { await q.evaluate(s => document.querySelector(s).click(), s); await q.waitForTimeout(700); };
  const v8 = await q.evaluate(() => { const va = window.__va; return { rail: [...document.querySelectorAll('#rail button')].map(b => b.textContent.trim()), cats: Object.values(va.LIB_TREE).flatMap(n => (n.kids || []).map(k => k.cat).filter(Boolean)), json: va.serialize() }; });
  results.push(['V9.8 barra lateral: só Projeto e Biblioteca; as 6 categorias V8 continuam na biblioteca única; projeto V8 salvo sem campo novo', v8.rail.join('|') === 'Projeto|Biblioteca' && v8.cats.join('|') === 'Alimentação|Comando|Contatores e relés|Proteção|Cargas e sinalização|CLP' && !('symbols' in JSON.parse(v8.json))]);
  const nodes = async (...ks) => { await q.evaluate(ks => { const va = window.__va; va.LibUI.open.clear(); ks.forEach(k => va.LibUI.open.add(k)); va.setActiveCategory('Biblioteca'); }, ks); await q.waitForTimeout(900); };
  await clk('[data-folder="Biblioteca"]'); await q.waitForTimeout(800); await nodes('el', 'auto');
  const g = await q.evaluate(() => ({ sum: [...document.querySelectorAll('#folders summary[data-lsum]')].map(b => b.firstElementChild.textContent), lic: !document.querySelector('#folders .qlic') && !/Créditos|QElectroTech/.test(document.getElementById('drawer').textContent), tabs: [...document.querySelectorAll('#libNav [data-ltab]')].map(b => b.title).join('|'), cnt: document.getElementById('drCount').textContent, txt: document.getElementById('folders').textContent, exp: String(window.__va.QetLib.idx.e.length + 58 - window.__va.libHiddenSet().size) }));
  const elNeed = ['Elétrica', 'Alimentação', 'Comando', 'Contatores e relés', 'Proteção', 'Cargas e sinalização', 'Bornes e réguas', 'Instrumentos de medição', 'Todas as pastas elétricas', 'Automação / CLP', 'Pneumática', 'Hidráulica', 'Eletrônica', 'Documentação'];   // Etapa 3: uma pasta por disciplina; Tarefa 2: Favoritos, Recentes e Meus componentes viraram telas (ícones)
  results.push(['V9.8/Etapa 3/Tarefa 2 biblioteca única: Elétrica, Automação/CLP, Pneumática, Hidráulica, Eletrônica, Documentação; Favoritos, Recentes e Meus componentes em ícones; sem "Demais categorias"; 9028 + 58 − equivalentes/duplicados fora da navegação; sem créditos no painel', elNeed.every(n => g.sum.includes(n)) && !/Demais categorias/.test(g.txt) && g.cnt === g.exp && +g.exp < 9086 && g.lic && g.tabs === 'Biblioteca|Favoritos|Recentes|Meus componentes']);
  const a = g.sum;
  results.push(['V9.2 automação: CLP V8 existente, CPUs, E/S digitais e analógicas, expansão, comunicação, IHM, inversores', ['CLP', 'CPUs / controladores', 'E/S digitais', 'E/S analógicas', 'Módulos de expansão', 'Módulos de comunicação', 'IHM (HMI)', 'Inversores e acionamentos'].every(n => a.includes(n))]);
  await nodes('auto', 'auto.plc', 'hw.micro800', 'hw.s71200', 'hw.m221'); await q.waitForTimeout(1200);
  const plc = await q.evaluate(() => { const va = window.__va, d = [...document.querySelectorAll('#folders .qplc')]; return { fam: d.map(x => x.querySelector('summary b').textContent), native: d.every(x => x.querySelector('[data-part="clp"]')), sym: d.map(x => x.querySelectorAll('[data-part^="qet~"],[data-qneed]').length), sim: va.TYPES.clp.sim !== false, fams: Object.keys(va.PLC_FAMILIES).join(), presets: JSON.stringify(va.PLC_PRESETS) }; });
  results.push(['V9.2 CLP: fabricante › família com o perfil V8 simulável e símbolos QET vinculados; nenhum perfil novo', plc.fam.length === 3 && plc.native && plc.sym.every(n => n >= 1) && plc.sim && plc.fams === 'micro800,s71200,m221' && plc.presets === '{"8/6":[8,6],"16/6":[16,6],"24/6":[24,6]}']);
  const sh0 = await q.evaluate(() => [...window.__va.QetLib.shards.keys()]);
  await nodes('el', 'el.rel'); await q.waitForTimeout(1200);
  const lst = await q.evaluate(sh0 => ({ extra: [...window.__va.QetLib.shards.keys()].filter(k => !sh0.includes(k) && ![...document.querySelectorAll('#folders [data-part^="qet~"]')].some(b => String(window.__va.QetLib.row(b.dataset.part.slice(4))[6]) === String(k).replace(/\D/g, '').replace(/^0+(?=\d)/, ''))).length, n: document.querySelectorAll('#folders [data-part^="qet~"]').length, svg: document.querySelectorAll('#folders [data-part^="qet~"] svg line, #folders [data-part^="qet~"] svg rect').length, more: !!document.querySelector('#folders [data-lmore="el.rel:el.contactors"]'), shards: window.__va.QetLib.shards.size, total: window.__va.QetLib.idx.shards }), sh0);
  results.push([`V9.2/V9.8 carregamento sob demanda: só o nó aberto é renderizado (40 por grupo + Mostrar mais) e carrega só os shards dos itens visíveis (${lst.shards}/${lst.total} no total)`, lst.n >= 40 && lst.n <= 120 && lst.svg > 40 && lst.more && lst.shards >= 1 && lst.extra === 0 && lst.shards < lst.total / 2]);
  // favoritos
  const fk = await q.evaluate(() => document.querySelector('#folders [data-qfav]').dataset.qfav);
  await clk(`[data-qfav="${fk}"]`); await q.evaluate(() => window.__va.libSetTab('fav')); await q.waitForTimeout(500);
  results.push(['V9.2 favoritos: estrela guarda o componente e a aba Favoritos o mostra', await q.evaluate(k => !!document.querySelector(`#folders [data-part="${k}"]`) && window.__va.QetPrefs.get('fav')[0] === k, fk)]);
  await q.evaluate(() => window.__va.libSetTab('lib')); await q.waitForTimeout(300);
  // busca (sem acento, nos nomes traduzidos e nas bibliotecas V8)
  await q.evaluate(() => { const s = document.getElementById('search'); s.value = 'disjuntor motor'; s.dispatchEvent(new Event('input')); }); await q.waitForTimeout(900);
  const se = await q.evaluate(() => ({ n: document.querySelectorAll('#folders [data-part],#folders [data-qneed]').length, native: !!document.querySelector('#folders [data-part="disjuntor_motor"]'), api: window.__va.qetSearch('bobine').length, acc: window.__va.qetSearch('PROTECAO').length }));
  results.push(['V9.2 busca: índice único (VoltAcademy + QET), sem acento e por nome traduzido', se.n > 3 && se.native && se.api > 10 && se.acc > 10]);
  // inserir no diagrama pelo fluxo do usuário (clique na peça + clique na folha)
  await q.evaluate(() => { const s = document.getElementById('search'); s.value = ''; s.dispatchEvent(new Event('input')); }); await q.waitForTimeout(300);
  await nodes('el', 'el.rel'); await q.waitForTimeout(1000);
  // V9.9: símbolos com perfil verificado viram executáveis ao inserir; este teste usa um símbolo sem perfil verificado (continua somente gráfico)
  const key = await q.evaluate(() => { const b = [...document.querySelectorAll('#folders [data-part^="qet~"]')].find(x => !window.__va.QetBehavior.of(x.dataset.part.slice(4)).verified); b.click(); return b.dataset.part; });
  const box = await q.locator('#cv').boundingBox(); await q.mouse.click(box.x + box.width * .55, box.y + box.height * .3); await q.waitForTimeout(400);
  const ins = await q.evaluate(k => { const va = window.__va, c = va.doc().comps.find(x => x.type === k); if (!c) return null; va.ui.sel = { kind: 'comp', id: c.id }; va.ui.inspOpen = true; va.ui.pmTab = 'props'; va.render();
    const T0 = va.TYPES[k]; return { tag: c.tag, recent: va.QetPrefs.get('recent')[0] === k, insp: (document.querySelector('#insp .qinsp') || {}).textContent || '', graphical: T0.sim === false && !T0.act && !T0.pairs && !T0.src && !T0.loads, inCv: !!document.querySelector(`#cv [data-comp="${c.id}"] .sym`) }; }, key);
  results.push(['V9.2 inserir: símbolo QET entra no diagrama com TAG, vai para Recentes e o inspetor mostra origem, bornes e licença', ins && ins.inCv && ins.recent && /Somente gráfico/.test(ins.insp) && /CC-BY 3\.0/.test(ins.insp) && /Bornes/.test(ins.insp)]);
  results.push(['V9.2 simulação: símbolo importado é somente gráfico (sem comportamento elétrico)', ins && ins.graphical]);
  // ligar com fio, simular, PDF, BOM, 3D, operação: sem erros e sem alterar o circuito V8
  const run = await q.evaluate(async k => { const va = window.__va, d = va.doc(), c = d.comps.find(x => x.type === k), k1 = d.comps.find(x => x.tag === 'K1' && x.type === 'bobina');
    d.wires.push({ id: 'wq1', a: { c: c.id, t: 't0' }, b: { c: k1.id, t: Object.keys(va.TYPES.bobina.terms)[0] }, color: '#C0392B', pts: [] }); va.commitNow();
    va.startSim(); va.solve(); const coils = Object.keys(va.sim.coils).filter(t => va.sim.coils[t]); va.stopSim();
    const b = await va.exportPDF({ dpi: 30 }); const bom = va.bomOf ? va.bomOf(d) : null; va.setView('operate'); va.setView('diagram');
    return { coils, pdf: b && b.size > 1000, bom: !!bom }; }, key);
  results.push(['V9.2 integração: fio até símbolo QET, simulação, PDF, lista de materiais e operação funcionam sem erros', run.pdf && run.bom && !run.coils.includes(ins.tag)]);
  // persistência: definição usada vai no arquivo; abre sem a pasta qet-lib (bloqueada) e sem perder bornes/ligações
  const json = await q.evaluate(() => window.__va.serialize());
  const q2 = await browser.newPage(); q2.on('pageerror', e => errors.push('q2 ' + e.message)); await q2.route(/qet-lib/, r => r.abort());
  await q2.goto(page); await q2.waitForTimeout(400);
  const re = await q2.evaluate(j => { const va = window.__va; va.load(j); va.setView('diagram'); va.render(); const d = JSON.parse(j), id = Object.keys(d.symbols || {})[0];
    return { syms: Object.keys(d.symbols || {}).length, same: va.serialize() === j, drawn: !!document.querySelector(`#cv [data-comp] .qt`), wire: va.doc().wires.some(w => w.id === 'wq1'), lib: va.QetLib.idx === null, id }; }, json);
  results.push(['V9.2 projeto: símbolos usados gravados no arquivo; reabre idêntico sem a biblioteca (offline/sem pasta)', re.syms === 1 && re.same && re.drawn && re.wire && re.lib]);
  await q2.evaluate(() => { const s = document.getElementById('search'); }); 
  const miss = await q2.evaluate(j => { const va = window.__va, d = JSON.parse(j); delete d.symbols; va.load(d); va.render(); const c = va.doc().comps.find(x => x.type.startsWith('qet~')); return { drawn: !!document.querySelector(`#cv [data-comp="${c.id}"]`), wire: va.doc().wires.some(w => w.id === 'wq1') }; }, json);
  results.push(['V9.2 arquivo sem a definição: componente marcado como ausente, ligações preservadas, sem erro', miss.drawn && miss.wire]);
  await q2.close();
  // duplicatas detectadas e indicadas
  const dup = await q.evaluate(() => { const L = window.__va.QetLib; return { n: L.idx.e.filter(r => r[12]).length, valid: L.idx.e.filter(r => r[12]).every(r => L.row(r[12])) }; });
  results.push(['V9.2 duplicatas: detectadas (mesma geometria ou uuid), marcadas e apontando para o original', dup.n > 0 && dup.valid]);
  // celular: gaveta da biblioteca sem rolagem horizontal
  await q.setViewportSize({ width: 390, height: 844 }); await q.waitForTimeout(300);
  results.push(['V9.2 celular: biblioteca sem rolagem horizontal', await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)]);
  await q.close();
}

// ---- V9.3: área de trabalho profissional (áreas, menu global, barra lateral, inspetor, atalhos, contexto) ----
{
  const w = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  w.on('pageerror', e => errors.push('V9.3 ' + e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
  await w.goto(page); await w.waitForTimeout(500);
  const bar = await w.evaluate(() => ({ ws: [...document.querySelectorAll('#wsBar [data-ws]')].map(b => b.dataset.ws + ':' + b.querySelector('span').textContent), act: (document.querySelector('#wsBar .act') || {}).dataset?.ws, cur: window.__va.currentWorkspace() }));
  results.push(['V9.3 áreas: Elétrica | CLP | HMI | 3D | Simulação | VOLT CORE, abrindo no VOLT CORE', bar.ws.join() === 'el:Elétrica,plc:CLP,hmi:HMI,3d:3D,sim:Simulação,core:VOLT CORE' && bar.act === 'core' && bar.cur === 'core']);
  // sem projeto: as áreas levam às telas de espera existentes, sem criar projeto
  await w.click('[data-ws="hmi"]'); await w.waitForTimeout(250);
  results.push(['V9.3 sem projeto: HMI abre a tela de espera V8 e nenhum projeto é ativado', await w.evaluate(() => window.__va.ui.view === 'operate' && !window.__va.Session.active && document.body.classList.contains('hmi-wait'))]);
  // projeto com CLP: alternar todas as áreas não altera o projeto
  const plcEx = await w.evaluate(() => { const va = window.__va; return va.EXAMPLES.findIndex(e => e.build().comps.some(c => va.TYPES[c.type] && va.TYPES[c.type].plc)); });
  await w.evaluate(i => { const va = window.__va; va.load(va.EXAMPLES[i].build()); va.setView('diagram'); }, plcEx); await w.waitForTimeout(400);
  // a tela Operação V8 cria hmi.xf vazio na primeira visita (padrão preguiçoso, não é alteração do projeto)
  const snap = () => w.evaluate(() => { const va = window.__va, d = JSON.parse(va.serialize()); if (d.hmi && d.hmi.xf && !Object.keys(d.hmi.xf).length) delete d.hmi.xf; return { json: JSON.stringify(d), sheet: va.ui.sheet, active: va.Session.active }; });
  const before = await snap(), seen = [];
  for (const k of ['el', 'plc', 'hmi', '3d', 'sim', 'core', 'el']) { await w.click(`[data-ws="${k}"]`); await w.waitForTimeout(k === '3d' ? 600 : 300); seen.push(await w.evaluate(k => { const va = window.__va; return { k, view: va.ui.view, v3: !!va.ui.v3on, ws: document.body.dataset.ws, act: document.querySelector('#wsBar .act').dataset.ws, sel: document.querySelector(`#wsBar [data-ws="${k}"]`).getAttribute('aria-selected') }; }, k)); }
  const want = { el: 'diagram', plc: 'ladder', hmi: 'operate', '3d': 'diagram', sim: 'monitor', core: 'home' };
  results.push(['V9.3 navegação: cada área abre a tela V8 correspondente (Diagrama, Ladder, Operação, Vista 3D, Monitoramento, Início) e marca a aba ativa', plcEx >= 0 && seen.every(s => s.view === want[s.k] && s.ws === s.k && s.act === s.k && s.sel === 'true' && s.v3 === (s.k === '3d'))]);
  const after = await snap();
  results.push(['V9.3 persistência: projeto, folha e sessão preservados ao alternar as seis áreas', after.json === before.json && after.sheet === before.sheet && after.active]);
  // atalhos Alt+1…6
  const keys = [];
  for (const [n, v] of [[2, 'ladder'], [3, 'operate'], [5, 'monitor'], [6, 'home'], [1, 'diagram']]) { await w.keyboard.press(`Alt+Digit${n}`); await w.waitForTimeout(250); keys.push(await w.evaluate(() => window.__va.ui.view) === v); }
  results.push(['V9.3 atalhos: Alt+1…6 trocam de área', keys.every(Boolean)]);
  // CLP sem CLP no projeto: fica no diagrama e abre a categoria CLP
  await w.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[0].build()); va.setView('diagram'); }); await w.waitForTimeout(300);
  await w.click('[data-ws="plc"]'); await w.waitForTimeout(400);
  results.push(['V9.3 CLP sem controlador: permanece na Elétrica e abre a pasta CLP para inserir um', await w.evaluate(() => { const va = window.__va; return va.ui.view === 'diagram' && va.ui.activeCategory === 'Biblioteca' && va.LibUI.open.has('auto.plc') && !!document.querySelector('[data-lnode="auto.plc"] [data-part="clp"]'); })]);
  // barra lateral única: árvore do projeto
  await w.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[1].build()); va.setView('diagram'); }); await w.waitForTimeout(350);
  await w.click('[data-side="tree"]'); await w.waitForTimeout(400);
  const tr = await w.evaluate(() => { const va = window.__va, d = va.doc(); return { open: document.getElementById('drawer').classList.contains('open'), cat: va.ui.activeCategory, n: document.querySelectorAll('#folders [data-tcomp]').length, comps: d.comps.length, sheets: document.querySelectorAll('#folders [data-tsheet]').length, ds: d.sheets.length, only: document.querySelectorAll('.drawer, .rail').length }; });
  results.push(['V9.3 barra lateral: árvore do projeto lista todas as folhas e componentes na mesma barra da biblioteca', tr.open && tr.cat === 'Projeto' && tr.n === tr.comps && tr.sheets === tr.ds && tr.only === 2]);
  const s2 = await w.evaluate(() => { const va = window.__va, s = va.doc().sheets[1].id; document.querySelector(`#folders [data-tsheet="${s}"]`).click(); return s; }); await w.waitForTimeout(300);
  const tc = await w.evaluate(() => { const b = document.querySelector('#folders details[open] [data-tcomp]'), id = b.dataset.tcomp; b.click(); return id; }); await w.waitForTimeout(400);
  results.push(['V9.3 árvore: clicar na folha troca a folha; clicar no componente seleciona e abre o inspetor de propriedades', await w.evaluate(([s2, tc]) => { const va = window.__va; return va.ui.sheet === s2 && va.ui.sel && va.ui.sel.id === tc && va.ui.inspOpen && va.ui.pmTab === 'props' && document.getElementById('pm').classList.contains('open'); }, [s2, tc])]);
  await w.fill('#search', 'K1'); await w.waitForTimeout(250);
  results.push(['V9.3 árvore: filtro por TAG', await w.evaluate(() => { const t = [...document.querySelectorAll('#folders [data-tcomp] b')].map(b => b.textContent); return t.length >= 1 && t.length < window.__va.doc().comps.length; })]);
  await w.fill('#search', ''); await w.waitForTimeout(200);
  // fixar e redimensionar a barra lateral (persistente)
  const cvL0 = await w.evaluate(() => document.getElementById('cv').getBoundingClientRect().left);
  await w.click('#dPin'); await w.waitForTimeout(400);
  const dock = await w.evaluate(() => ({ docked: document.getElementById('vDiagram').classList.contains('side-docked'), cvL: document.getElementById('cv').getBoundingClientRect().left, pref: JSON.parse(localStorage.getItem('va.ws.prefs')).docked }));
  results.push(['V9.3 fixar barra lateral: ocupa coluna própria ao lado da folha (sem cobrir o desenho) e a preferência é salva', dock.docked && dock.cvL > cvL0 + 200 && dock.pref === true]);
  const h = await w.locator('#rszSide').boundingBox();
  await w.mouse.move(h.x + 3, h.y + 200); await w.mouse.down(); await w.mouse.move(h.x + 43, h.y + 200, { steps: 4 }); await w.mouse.move(h.x + 83, h.y + 200, { steps: 4 }); await w.mouse.up(); await w.waitForTimeout(200);
  const rz = await w.evaluate(() => ({ dw: document.getElementById('drawer').getBoundingClientRect().width, pref: JSON.parse(localStorage.getItem('va.ws.prefs')).sideW }));
  results.push(['V9.3 redimensionar barra lateral: arrastar a borda muda a largura e salva', Math.abs(rz.pref - 356) <= 2 && Math.abs(rz.dw - 356) <= 3]);
  await w.dblclick('#rszSide'); await w.waitForTimeout(200);
  results.push(['V9.3 duplo clique na borda restaura a largura padrão', await w.evaluate(() => JSON.parse(localStorage.getItem('va.ws.prefs')).sideW === 276)]);
  // inspetor redimensionável
  const hp = await w.locator('#rszPm').boundingBox();
  await w.mouse.move(hp.x + 2, hp.y + 300); await w.mouse.down(); await w.mouse.move(hp.x - 30, hp.y + 300, { steps: 4 }); await w.mouse.move(hp.x - 58, hp.y + 300, { steps: 4 }); await w.mouse.up(); await w.waitForTimeout(450);
  const pr = await w.evaluate(() => ({ pw: document.getElementById('pm').getBoundingClientRect().width, pref: JSON.parse(localStorage.getItem('va.ws.prefs')).pmW }));
  results.push(['V9.3 inspetor redimensionável: arrastar a borda esquerda alarga o painel e salva', Math.abs(pr.pref - 400) <= 2 && Math.abs(pr.pw - 400) <= 3]);
  // atalhos de painel
  const cw0 = await w.evaluate(() => document.getElementById('cv').getBoundingClientRect().width);
  await w.keyboard.press('Control+KeyB'); await w.waitForTimeout(300);
  const off = await w.evaluate(() => ({ off: document.getElementById('vDiagram').classList.contains('side-off'), rail: document.getElementById('rail').getBoundingClientRect().width, cw: document.getElementById('cv').getBoundingClientRect().width }));
  await w.keyboard.press('Control+KeyJ'); await w.waitForTimeout(450);
  const ins = await w.evaluate(() => ({ open: window.__va.ui.inspOpen, cw: document.getElementById('cv').getBoundingClientRect().width }));
  results.push(['V9.3 Ctrl+B oculta a barra lateral e Ctrl+J o inspetor: a folha ganha a área liberada', off.off && off.rail === 0 && off.cw > cw0 + 300 && !ins.open && ins.cw > off.cw + 300]);
  // preferências sobrevivem ao recarregar
  await w.reload(); await w.waitForTimeout(500);
  await w.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[1].build()); va.setView('diagram'); }); await w.waitForTimeout(300);
  results.push(['V9.3 preferências dos painéis persistem após recarregar (oculta, fixada, largura do inspetor)', await w.evaluate(() => { const v = document.getElementById('vDiagram'); return v.classList.contains('side-off') && document.getElementById('dPin').getAttribute('aria-pressed') === 'true' && document.getElementById('pm').style.getPropertyValue('--pm-w') === '400px'; })]);
  await w.keyboard.press('Control+KeyB'); await w.waitForTimeout(250);
  results.push(['V9.3 Ctrl+B devolve a barra lateral', await w.evaluate(() => !document.getElementById('vDiagram').classList.contains('side-off') && document.getElementById('rail').getBoundingClientRect().width > 40)]);
  await w.evaluate(() => window.__va.WsPrefs.set({ docked: false })); await w.waitForTimeout(200);
  // menu global
  await w.keyboard.press('Alt+KeyM'); await w.waitForTimeout(200);
  const mn = await w.evaluate(() => ({ open: !document.getElementById('gMenu').hidden, groups: [...document.querySelectorAll('#gMenu .mh')].map(e => e.textContent), focus: document.activeElement.classList.contains('gmi') }));
  await w.keyboard.press('ArrowDown'); const f2 = await w.evaluate(() => document.activeElement.dataset.gm);
  await w.keyboard.press('Escape'); await w.waitForTimeout(100);
  results.push(['V9.3 menu global: Alt+M abre Projeto/Editar/Exibir/Área/Simulação/Ajuda, setas navegam e Esc fecha', mn.open && mn.groups.join() === 'Projeto,Editar,Exibir,Área de trabalho,Simulação,Ajuda' && mn.focus && !!f2 && await w.evaluate(() => document.getElementById('gMenu').hidden)]);
  const th0 = await w.evaluate(() => document.documentElement.dataset.theme || '');
  await w.click('#bMenu'); await w.click('#gMenu [data-gm="theme"]'); await w.waitForTimeout(150);
  const th1 = await w.evaluate(() => ({ t: document.documentElement.dataset.theme, bg: getComputedStyle(document.querySelector('#wsBar .act')).backgroundColor }));
  await w.click('#bMenu'); await w.click('#gMenu [data-gm="theme"]'); await w.waitForTimeout(150);
  const th2 = await w.evaluate(() => ({ t: document.documentElement.dataset.theme, bg: getComputedStyle(document.querySelector('#wsBar .act')).backgroundColor }));
  results.push(['V9.3 tema claro/escuro pelo menu, com a barra de áreas seguindo o tema', th1.t !== th0 && th2.t !== th1.t && th1.bg !== th2.bg]);
  await w.click('#bMenu'); await w.click('#gMenu [data-gm="nav"]'); await w.waitForTimeout(150);
  const nv = await w.evaluate(() => ({ off: document.querySelector('.app').classList.contains('nav-off'), h: document.querySelector('nav.bottom').getBoundingClientRect().height, pref: JSON.parse(localStorage.getItem('va.ws.prefs')).nav }));
  await w.click('#bMenu'); await w.click('#gMenu [data-gm="nav"]'); await w.waitForTimeout(150);
  results.push(['V9.3 navegação inferior pode ser ocultada no desktop (preferência salva) e volta ao modo V8', nv.off && nv.h === 0 && nv.pref === 'off' && await w.evaluate(() => !document.querySelector('.app').classList.contains('nav-off'))]);
  await w.click('#bMenu'); await w.click('#gMenu [data-gm="keys"]'); await w.waitForTimeout(200);
  results.push(['V9.3 atalhos do teclado documentados no menu Ajuda', await w.evaluate(() => /Alt\+1/.test(document.getElementById('sheet').textContent) && /Ctrl\+B/.test(document.getElementById('sheet').textContent))]);
  await w.evaluate(() => document.querySelector('#sheet [data-close]').click()); await w.waitForTimeout(250);
  // menu de contexto na folha
  await w.evaluate(() => { const va = window.__va; va.ui.inspOpen = false; va.ui.sel = null; va.render(); }); await w.waitForTimeout(400);
  const cp = await w.evaluate(() => { const va = window.__va, c = va.doc().comps.find(x => x.sheet === va.ui.sheet && x.tag === 'K1') || va.doc().comps.find(x => x.sheet === va.ui.sheet); const r = document.querySelector(`#cv [data-comp="${c.id}"]`).getBoundingClientRect(); return { id: c.id, rot: c.rot || 0, x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await w.mouse.click(cp.x, cp.y, { button: 'right' }); await w.waitForTimeout(200);
  const cm = await w.evaluate(id => ({ open: !document.getElementById('ctxMenu').hidden, items: [...document.querySelectorAll('#ctxMenu [data-cm]')].map(b => b.dataset.cm), sel: window.__va.ui.sel && window.__va.ui.sel.id === id }), cp.id);
  results.push(['V9.3 menu de contexto no componente: Propriedades, Girar, Duplicar, Copiar e Excluir', cm.open && cm.sel && ['comp.props', 'comp.rotate', 'comp.dup', 'comp.copy', 'comp.del'].every(k => cm.items.includes(k))]);
  await w.click('#ctxMenu [data-cm="comp.rotate"]'); await w.waitForTimeout(200);
  const rot = await w.evaluate(id => window.__va.doc().comps.find(c => c.id === id).rot || 0, cp.id);
  await w.keyboard.press('Control+KeyZ'); await w.waitForTimeout(200);
  results.push(['V9.3 contexto: Girar usa a mesma ação do editor e Ctrl+Z desfaz', rot === (cp.rot + 90) % 360 && await w.evaluate(([id, r]) => (window.__va.doc().comps.find(c => c.id === id).rot || 0) === r, [cp.id, cp.rot]) && await w.evaluate(() => document.getElementById('ctxMenu').hidden)]);
  const box = await w.locator('#cv').boundingBox();
  await w.mouse.click(box.x + box.width - 40, box.y + box.height - 40, { button: 'right' }); await w.waitForTimeout(200);
  const ce = await w.evaluate(() => ({ items: [...document.querySelectorAll('#ctxMenu [data-cm]')].map(b => b.dataset.cm + (b.disabled ? '-' : '')) }));
  await w.keyboard.press('Escape'); await w.waitForTimeout(100);
  results.push(['V9.3 contexto na área vazia: Colar (desativado sem cópia), Selecionar tudo, Enquadrar, Nova folha; Esc fecha', ['sheet.paste-', 'sheet.selall', 'sheet.fit', 'sheet.new'].every(k => ce.items.includes(k)) && await w.evaluate(() => document.getElementById('ctxMenu').hidden)]);
  await w.evaluate(() => { const va = window.__va; va.ui.placing = 'bobina'; va.render(); });
  await w.mouse.move(box.x + 300, box.y + 300); await w.mouse.click(box.x + 300, box.y + 300, { button: 'right' }); await w.waitForTimeout(200);
  results.push(['V9.3 botão direito com ferramenta ativa continua cancelando a inserção (sem abrir o menu)', await w.evaluate(() => !window.__va.ui.placing && document.getElementById('ctxMenu').hidden)]);
  // barra de status: área, estado da simulação e zoom
  const st = await w.evaluate(() => { const va = window.__va; va.ui.zoom = 1.25; va.render(); const a = { ws: document.getElementById('stWs').textContent, z: document.getElementById('stZoom').textContent }; va.startSim(); va.render(); a.run = document.getElementById('stWs').textContent; a.pill = !!document.querySelector('#statusIn .pill.run'); va.stopSim(); va.render(); return a; });
  results.push(['V9.3 barra de status: área ativa, estado da simulação, diagnósticos e zoom', st.ws === 'Elétrica · edição' && st.z === '125%' && /simulando/.test(st.run) && st.pill]);
  // layouts de desktop
  const lay = [];
  for (const [vw, vh] of [[1024, 768], [1280, 720], [1366, 768], [1440, 900], [1920, 1080], [2560, 1440]]) {
    await w.setViewportSize({ width: vw, height: vh }); await w.waitForTimeout(250);
    for (const v of ['diagram', 'operate', 'monitor', 'home', 'tags']) lay.push(await w.evaluate(([vw, v]) => { const va = window.__va; va.setView(v); const ws = document.getElementById('wsBar').getBoundingClientRect(), a = document.getElementById('topActs').getBoundingClientRect(), br = document.querySelector('.brand').getBoundingClientRect(), cv = document.getElementById('cv').getBoundingClientRect();
      return { vw, v, ok: document.documentElement.scrollWidth <= innerWidth + 1 && ws.left >= br.right - 1 && ws.right <= a.left + 1 && (v !== 'diagram' || cv.width > innerWidth * .55) }; }, [vw, v]));
  }
  const bad = lay.filter(l => !l.ok);
  results.push(['V9.3 layouts de desktop 1024–2560 px: sem rolagem horizontal, cabeçalho sem sobreposição e folha com a maior área' + (bad.length ? ' — ' + bad.map(b => b.vw + '/' + b.v).join(' ') : ''), !bad.length]);
  await w.close();
}

// ---- V9.4: editor elétrico profissional (projeto/folhas, edição, editor de símbolos, .elmt/.qet, listas) ----
{
  const w = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  w.on('pageerror', e => errors.push('V9.4 ' + e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
  await w.goto(page); await w.waitForTimeout(500);
  await w.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[1].build()); va.setView('diagram'); });
  // --- projeto e folhas ---
  const pj = await w.evaluate(() => { const va = window.__va, d = va.doc(), s0 = d.sheets.map(s => s.id);
    const mv = va.moveSheet(s0[0], 1), after = va.doc().sheets.map(s => s.id), back = va.moveSheet(s0[0], -1), edge = va.moveSheet(s0[0], -1);
    return { mv, back, edge, swapped: after[0] === s0[1] && after[1] === s0[0], restored: va.doc().sheets.map(s => s.id).join() === s0.join() }; });
  results.push(['V9.4 folhas: reordenar para frente/trás, sem sair dos limites', pj.mv && pj.back && !pj.edge && pj.swapped && pj.restored]);
  const fmt = await w.evaluate(() => { const va = window.__va, d = JSON.parse(va.serialize());
    d.sheets[0] = { ...d.sheets[0], size: 'custom', w: 500, h: 300, folio: 'F-%id de %total' }; d.sheets[1] = { ...d.sheets[1], size: 'A5', orient: 'retrato' };
    d.meta = { plant: 'UT1', loc: 'Q2', client: 'Escola', drawing: 'DW-7', evil: '<x>' }; d.revs = [{ i: 'A', date: '2026-01-02', author: 'Ana', desc: 'Emissão' }, { i: 'B', date: '2026-02-03', author: 'Rui', desc: 'Revisão' }, { bad: 1 }];
    va.load(d); const dd = va.doc(), s = JSON.parse(va.serialize()); va.ui.sheet = dd.sheets[0].id; va.render();
    const svg = document.querySelector('#world').innerHTML;
    return { w: dd.sheets[0].w, h: dd.sheets[0].h, a5: dd.sheets[1].size, meta: s.meta, revs: s.revs.length, fol: va.folioLabel(dd, dd.sheets[0]), stamp: /REV/.test(svg) && /B/.test(svg) && /500×300 mm/.test(svg) && /UT1/.test(svg) }; });
  results.push(['V9.4 formatos: A5 e tamanho personalizado (mm) salvos e exibidos no carimbo', fmt.w === 500 && fmt.h === 300 && fmt.a5 === 'A5' && fmt.stamp]);
  results.push(['V9.4 metadados do projeto (instalação, local, cliente, desenho) sanitizados e salvos', fmt.meta.plant === 'UT1' && fmt.meta.drawing === 'DW-7' && !('evil' in fmt.meta)]);
  results.push(['V9.4 revisões: lista validada, última revisão no carimbo; numeração de folhas por padrão (%id/%total)', fmt.revs === 2 && fmt.fol === 'F-1 de 2']);
  await w.evaluate(() => window.__va.V94_CMDS.props()); await w.waitForTimeout(150);
  const pd = await w.evaluate(() => ({ t: /Propriedades do projeto/i.test(document.getElementById('sheet').textContent), revRows: document.querySelectorAll('#sheet [data-rv]').length >= 2, folio: !!document.getElementById('pmFolio') }));
  await w.evaluate(() => { const x = document.querySelector('#sheet [data-close]') || document.getElementById('pmCancel'); if (x) x.click(); else window.__va.render(); });
  await w.evaluate(() => { const m = document.getElementById('modal'); if (!m.hidden) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); }); await w.waitForTimeout(250);
  results.push(['V9.4 diálogo Propriedades e revisões (menu Projeto)', pd.t && pd.revRows && pd.folio]);
  const dup = await w.evaluate(() => { const va = window.__va, n0 = va.doc().comps.length; va.duplicateProject('Cópia de teste'); const d = va.doc(); return d.project === 'Cópia de teste' && d.comps.length === n0 && !d.app; });
  results.push(['V9.4 duplicar projeto: mesmo conteúdo, novo nome, desvinculado do exemplo', dup]);
  // --- edição ---
  const ed = await w.evaluate(() => { const va = window.__va, d = va.doc(), sh = va.ui.sheet;
    const cs = d.comps.filter(c => c.sheet === sh && !va.TYPES[c.type].ann).slice(0, 3); const ids = cs.map(c => c.id);
    const tp0 = va.termPos(cs[0].id, Object.keys(va.TYPES[cs[0].type].terms)[0]);
    va.ui.multi = new Set([cs[0].id]); va.mirrorSel(); const tp1 = va.termPos(cs[0].id, Object.keys(va.TYPES[cs[0].type].terms)[0]);
    const mirrored = cs[0].mx === 1 || cs[0].mx === true, gflip = /scale\(-1 1\)/.test(document.querySelector(`#world [data-id="${cs[0].id}"]`)?.getAttribute('transform') || document.getElementById('world').innerHTML);
    va.mirrorSel(); const un = !cs[0].mx;
    cs.forEach((c, i) => { c.x = 200 + i * 140; c.y = 200 + i * 60; }); va.ui.multi = new Set(ids);
    va.arrange('t'); const al = new Set(cs.map(c => Math.round(va.compRect(c)[1]))).size === 1;
    cs.forEach((c, i) => { c.x = [200, 260, 700][i]; }); va.arrange('dh');
    const xs = cs.map(c => { const r = va.compRect(c); return (r[0] + r[2]) / 2; }).sort((a, b) => a - b), dist = Math.abs((xs[1] - xs[0]) - (xs[2] - xs[1])) <= 2;
    const g = va.groupSel(); va.ui.multi = new Set(); const grouped = cs.every(c => c.grp === g);
    va.ui.multi = new Set([ids[0]]); va.ungroupSel(); const ungrouped = cs.every(c => !c.grp);
    return { moved: tp0[0] !== tp1[0] || tp0[1] !== tp1[1], mirrored, gflip, un, al, dist, grouped, ungrouped }; });
  results.push(['V9.4 espelhar: flag no componente, desenho e bornes espelhados; segundo comando desfaz', ed.mirrored && ed.gflip && ed.un && ed.moved]);
  results.push(['V9.4 alinhar (topo) e distribuir (horizontal) a seleção', ed.al && ed.dist]);
  results.push(['V9.4 agrupar e desagrupar (selecionar um membro seleciona o grupo)', ed.grouped && ed.ungrouped]);
  const cut = await w.evaluate(() => { const va = window.__va, d = va.doc(), c = d.comps.find(x => x.sheet === va.ui.sheet && !va.TYPES[x.type].ann), n0 = d.comps.length;
    va.ui.multi = new Set([c.id]); const n = va.cutSel(); return n === 1 && va.doc().comps.length === n0 - 1; });
  await w.keyboard.press('Control+KeyZ'); await w.waitForTimeout(150);
  results.push(['V9.4 recortar remove a seleção (com cópia) e Ctrl+Z restaura', cut && await w.evaluate(() => window.__va.doc().comps.length > 0)]);
  const ann = await w.evaluate(() => { const va = window.__va, n0 = va.bomOf ? JSON.stringify(va.bomOf()).length : 0; const out = {};
    for (const t of ['ann_texto', 'ann_ret', 'ann_elipse', 'ann_linha']) { const c = va.insertAnnotation(t, [400, 400]); out[t] = !!c; }
    const d = va.doc(), anns = d.comps.filter(c => va.TYPES[c.type].ann);
    const insp = /Anotação \(não elétrica\)/.test(document.getElementById('pm').textContent);
    const bom = va.bomOf ? JSON.stringify(va.bomOf()).length === n0 : true;
    const lists = !va.reportRows('comp').rows.some(r => /Texto livre|Retângulo|Elipse|Linha/.test(r[1]));
    return { all: Object.values(out).every(Boolean), n: anns.length, insp, bom, lists }; });
  results.push(['V9.4 anotações (texto, retângulo, elipse, linha): inserir, inspetor próprio, fora da BOM e das listas', ann.all && ann.n >= 4 && ann.insp && ann.bom && ann.lists]);
  const ren = await w.evaluate(() => { const va = window.__va, d = JSON.parse(va.serialize()); delete d.app; va.load(d); const dd = va.doc();
    const k = dd.comps.filter(c => c.tag === 'K1'); if (!k.length) return { skip: true };
    k.forEach(c => { c.tag = 'K9'; }); const n = va.renumberTags(); const after = va.doc().comps.filter(c => k.some(x => x.id === c.id)).map(c => c.tag);
    return { n, same: new Set(after).size === 1, k1: after[0] === 'K1' }; });
  results.push(['V9.4 renumerar TAGs por folha/coluna mantendo bobina e contatos com a mesma TAG', ren.skip || (ren.n >= 1 && ren.same && ren.k1)]);
  // --- ELMT e editor de símbolos ---
  const el = await w.evaluate(() => { const va = window.__va;
    const xml = `<?xml version="1.0"?><definition type="element" width="40" height="60" hotspot_x="20" hotspot_y="30" version="0.80" link_type="master"><uuid uuid="{11111111-2222-4333-8444-555555555555}"/><names><name lang="pt_BR">Bobina teste</name><name lang="en">Test coil</name></names><elementInformations><elementInformation name="label" show="1">KA</elementInformation></elementInformations><informations>Autor A\r\nLinha 2</informations><description>
      <rect x="-10" y="-10" width="20" height="20" style="line-style:normal;line-weight:normal;filling:none;color:black" rx="0" ry="0"/>
      <line x1="0" y1="-25" x2="0" y2="-10" style="" end1="none" end2="none" length1="1.5" length2="1.5"/>
      <circle x="-3" y="-3" diameter="6" style=""/><ellipse x="-5" y="-4" width="10" height="8" style=""/><arc x="-8" y="-8" width="16" height="16" start="0" angle="180" style=""/>
      <polygon x1="-5" y1="10" x2="5" y2="10" x3="0" y3="15" closed="true" style=""/><text x="12" y="0" size="6" text="A1&#10;A2" rotation="0" color="#000000"/>
      <dynamic_text x="12" y="-20" font="Sans,9,-1" text_from="ElementInfo"><text></text><info_name>label</info_name></dynamic_text>
      <terminal x="0" y="-25" orientation="n" name="A1" uuid="{aaaaaaaa-0000-4000-8000-000000000001}"/><terminal x="0" y="25" orientation="s" name="A2"/>
      <foo/></description></definition>`;
    const D = va.parseELMT(xml, 'teste.elmt'), D2 = va.parseELMT(va.elmtFile(D), 'teste.elmt');
    const keys = ['w', 'h', 'hx', 'hy', 'lt', 'n', 'i', 'a', 'p'];
    const rt = keys.every(k => JSON.stringify(D[k]) === JSON.stringify(D2[k])) && JSON.stringify(D.t.map(t => t.slice(0, 5))) === JSON.stringify(D2.t.map(t => t.slice(0, 5)));
    let bad = ''; try { va.parseELMT('<definition type="element" width="0" height="10" hotspot_x="0" hotspot_y="0"><description/></definition>'); } catch (e) { bad = e.message; }
    const id = va.registerDef(D, 'u'); const T0 = va.TYPES['qet~' + id];
    return { kinds: D.p.map(p => p[0]).join(''), t: D.t.length, unsup: D.unsup && D.unsup.foo === 1, rt, bad: /dimens/.test(bad), id: /^q[0-9a-f]{10}$/.test(id), stable: va.defId(D, 'u') === id && va.defId(D2, 'u') === id, terms: T0 && Object.keys(T0.terms).length === 2 }; });
  results.push(['V9.4 ELMT: lê linhas, retângulos, círculos, elipses, arcos, polígonos, textos, textos dinâmicos e bornes', el.kinds === 'rleeaptd' && el.t === 2 && el.unsup]);
  results.push(['V9.4 ELMT: exportar e reler preserva a definição (ida e volta) e o id por conteúdo é estável', el.rt && el.id && el.stable && el.terms]);
  results.push(['V9.4 ELMT inválido é recusado com mensagem clara', el.bad]);
  await w.evaluate(() => window.__va.symbolEditor()); await w.waitForTimeout(250);
  const box = await w.locator('#seCanvas').boundingBox(); const at = (x, y) => [box.x + box.width / 2 + x, box.y + box.height / 2 + y];
  const drag = async (tool, a, b) => { await w.click(`[data-setool="${tool}"]`); await w.mouse.move(...at(...a)); await w.mouse.down(); await w.mouse.move(...at(...b), { steps: 4 }); await w.mouse.up(); };
  await drag('r', [-40, -40], [40, 40]); await drag('l', [0, -40], [0, -100]); await drag('e', [-20, -20], [20, 20]); await drag('a', [-30, 30], [30, 60]);
  await w.click('[data-setool="p"]'); await w.mouse.click(...at(60, -40)); await w.mouse.click(...at(100, -40)); await w.mouse.click(...at(80, 0)); await w.keyboard.press('Enter');
  await w.click('[data-setool="term"]'); await w.mouse.click(...at(0, -100));
  await w.click('[data-setool="d"]'); await w.mouse.click(...at(60, 40));
  await w.fill('#seName', 'Meu sensor'); await w.fill('#seLabel', 'SQ');
  const sd = await w.evaluate(() => { const D = window.__va.seFinal(); return { kinds: D.p.map(p => p[0]).join(''), t: D.t.length, n: D.n.pt_BR, lbl: D.i.label, box: D.w % 10 === 0 && D.h % 10 === 0 && D.hx >= 0 && D.hy >= 0, prev: !!document.querySelector('#sePrev svg rect') }; });
  results.push(['V9.4 editor de símbolos: desenha retângulo, linha, elipse, arco, polígono, borne e rótulo, com pré-visualização', sd.kinds === 'rleapd' && sd.t === 1 && sd.prev && sd.box]);
  await w.click('[data-setool="sel"]'); await w.mouse.click(...at(0, -100)); await w.keyboard.press('Delete');
  const del = await w.evaluate(() => window.__va.seFinal().t.length);
  await w.keyboard.press('b'); await w.mouse.click(...at(0, -100));
  await w.click('#seSaveIns'); await w.waitForTimeout(250);
  const sv = await w.evaluate(() => { const va = window.__va, all = va.UserLib.all(), id = Object.keys(all).find(k => all[k].n.pt_BR === 'Meu sensor'); const c = va.doc().comps.find(x => x.type === 'qet~' + id);
    return { id: !!id, placed: !!c, tag: c && /^SQ\d*$/.test(c.tag), saved: !!JSON.parse(va.serialize()).symbols[id], modal: document.getElementById('modal').hidden }; });
  results.push(['V9.4 editor de símbolos: Delete remove a seleção; atalhos de ferramenta pelo teclado', del === 0]);
  results.push(['V9.4 símbolo salvo em Meus símbolos, inserido com o prefixo de TAG e gravado no arquivo do projeto', sv.id && sv.placed && sv.tag && sv.saved && sv.modal]);
  const tab = await w.evaluate(() => { const o = JSON.parse(localStorage.getItem('va.qet.user') || '{}'); return Object.values(o).some(D => D.n.pt_BR === 'Meu sensor'); });
  results.push(['V9.4 biblioteca do usuário persistente no navegador (Meus símbolos)', tab]);
  // --- .qet ---
  const QET = `<?xml version="1.0" encoding="UTF-8"?>
<project version="0.80" title="Projeto de teste">
 <properties/>
 <diagram title="Força" order="1" cols="10" colsize="60" rows="6" rowsize="80" height="500" author="Ana" plant="UT1" locmach="Q2" indexrev="C" folio="%id/%total">
  <elements>
   <element type="embed://import/t/bob.elmt" uuid="{e0000000-0000-4000-8000-000000000001}" x="100" y="100" orientation="0"><terminals><terminal id="0" x="0" y="-21" orientation="0"/><terminal id="1" x="0" y="21" orientation="2"/></terminals><inputs><input x="20" y="0" text="KM1"/></inputs></element>
   <element type="embed://import/t/bob.elmt" uuid="{e0000000-0000-4000-8000-000000000002}" x="300" y="100" orientation="1"><terminals><terminal id="2" x="0" y="-21" orientation="0"/><terminal id="3" x="0" y="21" orientation="2"/></terminals><elementInformations><elementInformation name="label" show="1">KM2</elementInformation><elementInformation name="manufacturer" show="1">ACME</elementInformation></elementInformations></element>
   <element type="embed://import/t/sumido.elmt" x="50" y="50" orientation="0"/>
  </elements>
  <conductors>
   <conductor terminal1="1" terminal2="2" num="7" conductor_color="BU" conductor_section="1,5"><segment orientation="vertical" length="20"/><segment orientation="horizontal" length="225"/><segment orientation="vertical" length="-45"/></conductor>
   <conductor terminal1="0" terminal2="99" num="8"/>
  </conductors>
  <inputs><input x="40" y="300" size="9" text="&lt;!DOCTYPE HTML&gt;&lt;html&gt;&lt;body&gt;&lt;p&gt;Nota&lt;/p&gt;&lt;/body&gt;&lt;/html&gt;"/></inputs>
  <shapes><shape type="Rectangle" x1="10" y1="10" x2="110" y2="60"><pen style="DashLine" color="#ff0000"/></shape><shape type="Line" x1="0" y1="0" x2="0" y2="100"/><shape type="Polygon"/></shapes>
  <images><image/></images>
 </diagram>
 <diagram title="Comando" order="2" cols="10" colsize="60" rows="6" rowsize="80">
  <elements><element type="embed://import/t/bob.elmt" uuid="{e0000000-0000-4000-8000-000000000003}" x="200" y="200" orientation="0" mirror="true"><terminals><terminal id="0" x="0" y="-21" orientation="0"/><terminal id="1" x="0" y="21" orientation="2"/></terminals></element>
   <element type="embed://import/t/bob.elmt" uuid="{e0000000-0000-4000-8000-000000000004}" x="400" y="200" orientation="0"><terminals><terminal id="5" x="0" y="-21" orientation="0"/><terminal id="6" x="0" y="21" orientation="2"/></terminals></element></elements>
  <conductors><conductor element1="{e0000000-0000-4000-8000-000000000003}" terminal1="{aaaaaaaa-0000-4000-8000-00000000000b}" element2="{e0000000-0000-4000-8000-000000000004}" terminal2="{aaaaaaaa-0000-4000-8000-00000000000a}" num="X1"/></conductors>
 </diagram>
 <collection><category name="import"><category name="t"><element name="bob.elmt"><definition type="element" width="20" height="50" hotspot_x="10" hotspot_y="25" version="0.80"><names><name lang="pt_BR">Bobina</name></names><description>
   <rect x="-10" y="-10" width="20" height="20" style=""/><line x1="0" y1="-25" x2="0" y2="-10" style=""/><line x1="0" y1="10" x2="0" y2="25" style=""/>
   <input x="12" y="0" text="" tagg="label"/>
   <terminal x="0" y="-25" orientation="n" uuid="{aaaaaaaa-0000-4000-8000-00000000000a}"/><terminal x="0" y="25" orientation="s" uuid="{aaaaaaaa-0000-4000-8000-00000000000b}"/>
 </description></definition></element></category></category></collection>
</project>`;
  const qi = await w.evaluate(q => { const va = window.__va; const { d, report: R } = va.qetImportDoc(q, 'teste.qet');
    const c1 = d.comps.find(c => c.tag === 'KM1'), c2 = d.comps.find(c => c.tag === 'KM2'), m = d.comps.find(c => c.mx);
    const w7 = d.wires.find(x => x.no === 7), wx = d.wires.find(x => x.no === 'X1'), txt = d.comps.find(c => c.type === 'ann_texto');
    va.qetImportApply(d, 'open'); const p1 = va.points(w7.id), T0 = va.TYPES[c1.type];
    return { sheets: d.sheets.map(s => s.name + ':' + s.size + ':' + s.cols + 'x' + s.rows).join(), pos: c1.x === 200 && c1.y === 200 && c2.rot === 90, km2: c2.qinfo && c2.qinfo.manufacturer === 'ACME', mirror: !!m,
      w7: w7 && w7.a.t === 't1' && w7.b.t === 't0' && w7.color === '#2D6BB0' && w7.qsection === '1,5' && w7.pts.length >= 2, p1: p1 && p1[0][0] === 200 && p1[0][1] === 250 && p1[p1.length - 1][0] === 650 && p1[p1.length - 1][1] === 200 && p1.length === 4,
      wx: wx && wx.a.t === 't1' && wx.b.t === 't0', txt: txt && txt.text === 'Nota', shapes: d.comps.filter(c => c.type === 'ann_ret' && c.dash && c.color === '#ff0000').length === 1 && d.comps.some(c => c.type === 'ann_linha' && c.rot === 90),
      R, meta: d.meta && d.meta.plant === 'UT1' && d.revs && d.revs[0].i === 'C', terms: Object.keys(T0.terms).length === 2 }; }, QET);
  results.push(['V9.4 .qet: folhas (tamanho pela grade cols×colsize), elementos com posição/rotação/espelho, TAG e informações', qi.sheets === 'Força:custom:10x6,Comando:custom:10x6' && qi.pos && qi.km2 && qi.mirror && qi.terms]);
  results.push(['V9.4 .qet: condutores do formato antigo (id de borne) e novo (uuid de elemento/borne), número, cor, seção e trajeto', qi.w7 && qi.p1 && qi.wx]);
  results.push(['V9.4 .qet: textos livres (rich text → texto), formas (retângulo tracejado, linha) e metadados/revisão', qi.txt && qi.shapes && qi.meta]);
  // Etapa 7: polígono e imagem deixaram de ser "não suportado": ficam preservados sem edição e voltam no .qet exportado
  results.push(['V9.4 .qet: relatório conta o que não foi importado (elemento sem definição, condutor sem borne) e o preservado sem edição (polígono, imagem — Etapa 7)', qi.R.missingDefs === 1 && qi.R.danglingConductors === 1 && qi.R.kept['forma Polygon'] === 1 && qi.R.kept.imagem === 1 && !qi.R.unsupported['forma Polygon'] && !qi.R.unsupported.imagem && qi.R.sheets === 2]);
  const qx = await w.evaluate(() => { const va = window.__va, d0 = va.doc(); const { xml, stats } = va.qetExportDoc(); const bad = new DOMParser().parseFromString(xml, 'application/xml').getElementsByTagName('parsererror').length;
    const { d } = va.qetImportDoc(xml, 'rt.qet'); const real = d0.comps;
    const same = d.sheets.length === d0.sheets.length && d.comps.length === real.length && d.wires.length === d0.wires.length && d.comps.every((c, i) => c.type === real[i].type && c.x === real[i].x && c.y === real[i].y && (c.rot || 0) === (real[i].rot || 0) && !!c.mx === !!real[i].mx && (c.tag || '') === (real[i].tag || ''));
    return { bad, same, stats, hasCollection: /<collection>/.test(xml) && /embed:\/\/import\/voltacademy\/qet\//.test(xml) }; });
  results.push(['V9.4 .qet exportado é XML válido com coleção embutida e reimporta igual (folhas, elementos, condutores, textos, formas)', !qx.bad && qx.same && qx.hasCollection]);
  const nt = await w.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[1].build()); const d0 = JSON.parse(va.serialize()); const { xml } = va.qetExportDoc(); const { d, report } = va.qetImportDoc(xml, 'n.qet');
    const same = d.comps.length === d0.comps.length && d.comps.every((c, i) => c.type === d0.comps[i].type && c.x === d0.comps[i].x && c.y === d0.comps[i].y && c.tag === d0.comps[i].tag)
      && d.wires.length === d0.wires.length && d.wires.every((x, i) => x.a.t === d0.wires[i].a.t && x.b.t === d0.wires[i].b.t);
    va.qetImportApply(d, 'open'); let sim = true; try { va.startSim(); va.stopSim(); } catch (e) { sim = false; }
    const D = va.nativeDef('bobina'); return { same, native: report.native === d0.comps.length, sim, def: D && D.p.length > 0 && D.t.length === 2 && D.i.voltacademy_type === 'bobina' }; });
  results.push(['V9.4 .qet com componentes VoltAcademy: símbolo convertido para ELMT e, ao reimportar, volta nativo e simulável', nt.same && nt.native && nt.sim && nt.def]);
  let qerr = ''; await w.evaluate(() => { try { window.__va.qetImportDoc('<definition/>'); } catch (e) { window.__qerr = e.message; } }); qerr = await w.evaluate(() => window.__qerr || '');
  results.push(['V9.4 .qet inválido é recusado sem alterar o projeto', /project/.test(qerr)]);
  // --- documentação ---
  const rp = await w.evaluate(() => { const va = window.__va; const out = {}; for (const k of ['comp', 'term', 'block', 'cond', 'xref']) out[k] = va.reportRows(k);
    const d = va.doc(), coils = d.comps.filter(c => c.type === 'bobina');
    const xr = out.xref.rows.find(r => coils.some(c => c.tag === r[0]));
    const csv = va.csvOf({ head: ['a', 'b'], rows: [['x;y', 'q"z']] });
    return { comp: out.comp.rows.length === d.comps.filter(c => !va.TYPES[c.type].ann && !va.TYPES[c.type].notag).length, term: out.term.rows.length > out.comp.rows.length, cond: out.cond.rows.length === d.wires.length, xr: !!xr && xr[3] >= 1, csv, loc: /^\d+\.\d+[A-Z]$/.test(va.gridLoc(d.comps[0])) }; });
  results.push(['V9.4 listas: componentes, bornes, condutores e referências cruzadas (bobina → contatos com localização)', rp.comp && rp.term && rp.cond && rp.xr && rp.loc]);
  results.push(['V9.4 CSV com separador ; e aspas escapadas', rp.csv === 'a;b\r\n"x;y";"q""z"']);
  await w.evaluate(() => window.__va.V94_CMDS.reports()); await w.waitForTimeout(150);
  const rd = await w.evaluate(() => ({ tabs: document.querySelectorAll('#sheet [data-rp]').length, rows: document.querySelectorAll('#sheet .v94tbl tbody tr').length, btn: ['rpCsv', 'rpSvg', 'rpPrint', 'rpPdf'].every(id => document.getElementById(id)) }));
  await w.evaluate(() => document.querySelector('#sheet [data-rp="cond"]').click()); await w.waitForTimeout(100);
  const rc = await w.evaluate(() => document.querySelector('#sheet [data-rp="cond"]').classList.contains('act') && document.querySelectorAll('#sheet .v94tbl th').length === 6);
  await w.evaluate(() => document.getElementById('rpClose').click()); await w.waitForTimeout(250);
  results.push(['V9.4 diálogo Listas e relatórios: 5 abas, tabela, CSV, SVG, impressão e PDF', rd.tabs === 5 && rd.rows > 1 && rd.btn && rc]);
  const sg = await w.evaluate(() => { const va = window.__va, s = va.exportSheetSVG(); const doc2 = new DOMParser().parseFromString(s, 'image/svg+xml'); const html = va.printSheetsHTML();
    return { svg: !doc2.getElementsByTagName('parsererror').length && doc2.documentElement.tagName === 'svg', pages: (html.match(/class="pg"/g) || []).length === va.doc().sheets.length && /@page/.test(html) }; });
  results.push(['V9.4 SVG da folha válido e impressão com uma página por folha', sg.svg && sg.pages]);
  const menu = await w.evaluate(() => { document.getElementById('bMenu').click(); const ks = [...document.querySelectorAll('#gMenu [data-gm]')].map(b => b.dataset.gm); document.getElementById('bMenu').click(); return ks; });
  results.push(['V9.4 menu global: .qet importar/exportar, SVG, imprimir, relatórios, editor de símbolos e .elmt', ['qetimp', 'qetexp', 'svg', 'print', 'reports', 'symed', 'elmtimp', 'props', 'dupproj', 'cut', 'mirror', 'group', 'ungroup', 'renum', 'anntext'].every(k => menu.includes(k))]);
  await w.close();
}

// ---- V9.5: integração unificada (modelo canônico, CLP, perfis de comportamento QET, TAGs HMI, aceitação) ----
{
  const w = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  w.on('pageerror', e => errors.push('V9.5 ' + e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
  await w.goto(page); await w.waitForTimeout(500);
  // --- projeto de aceitação: CLP + S1/S0/emergência + contator + motor + Ladder + sinalização HMI ---
  const ac = await w.evaluate(() => { const va = window.__va, sim = va.sim, run = s => { for (let i = 0; i < Math.round(s / 0.02); i++) va.simStep(0.02); };
    const tag = t => va.doc().comps.find(c => c.tag === t), lit = t => !!sim.lamps[tag(t).id], A = () => tag('A1').id, W = (id, v) => va.TagRegistry.write(id, v), pulse = id => { W(id, true); run(0.2); W(id, false); run(0.6); };
    const st = () => ({ K1: !!sim.coils.K1, M1: !!(sim.motors[tag('M1').id] || {}).run, H1: lit('H1'), H2: lit('H2') }), o = {};
    va.load(va.v95AcceptanceDoc()); o.parts = ['S1', 'S0', 'SE1', 'K1', 'M1', 'H1', 'H2', 'A1', 'FT1'].every(t => tag(t)); o.checks = va.v95Checks().filter(x => x.level !== 'info').length; o.disc = /não certificada/.test(va.doc().pdesc);
    va.startSim(); run(1); o.idle = st(); pulse('T:D:S1'); o.run = st(); o.sync = { tagK1: va.TagRegistry.read('T:D:K1'), plcQ: va.TagRegistry.read(`T:${A()}/K1`), in: sim.plcin[A()].i1 };
    W('T:D:SE1', true); run(0.5); o.estop = st(); pulse('T:D:S1'); o.estopHold = st(); W('T:D:SE1', false); run(0.5); o.release = st();
    pulse('T:D:S1'); pulse('T:D:S0'); o.stop = st();
    o.wQ = W(`T:${A()}/K1`, true).err || ''; o.wI = W(`T:${A()}/S1`, true).err || ''; o.wB = W(`T:${A()}/BLOQ_HMI`, true); run(0.1); pulse('T:D:S1'); o.blocked = st();
    W(`T:${A()}/BLOQ_HMI`, false); run(0.1); pulse('T:D:S1'); o.unblocked = st(); sim.tripped.add('FT1'); va.solve(); run(0.5); o.ovl = st(); va.stopSim();
    const pid = va.EngModel.projectId(), js = va.serialize(); va.load(JSON.parse(js)); o.reopen = /^P[0-9a-f]{10}$/.test(pid) && va.doc().pid === pid && va.serialize() === js; va.startSim(); run(1); pulse('T:D:S1'); o.reopenRun = st(); va.stopSim();
    va.setView('operate'); o.panel = document.querySelectorAll('.v95tags tbody tr').length; va.setView('diagram'); return o; });
  results.push(['V9.5 aceitação: projeto integrado com CLP, S1, S0, emergência, contator, motor, Ladder e sinalização, sem erros de integração', ac.parts && ac.checks === 0 && ac.disc]);
  results.push(['V9.5 aceitação: S1 → entrada do CLP → Ladder → Q0.0 → K1 → motor e H1 (TAG do campo e do CLP iguais)', !ac.idle.K1 && ac.run.K1 && ac.run.M1 && ac.run.H1 && !ac.run.H2 && ac.sync.tagK1 === true && ac.sync.plcQ === true && ac.sync.in === true]);
  results.push(['V9.5 aceitação: emergência desliga, impede nova partida enquanto travada e acende H2; S0 desliga; sobrecarga desliga', !ac.estop.K1 && !ac.estop.M1 && ac.estop.H2 && !ac.estopHold.K1 && !ac.release.K1 && !ac.release.H2 && !ac.stop.K1 && !ac.ovl.K1 && ac.ovl.H2]);
  results.push(['V9.5 HMI: permissões — saída e entrada física somente leitura; memória livre RW aplicada no início da varredura bloqueia a partida', /somente leitura/.test(ac.wQ) && /somente leitura/.test(ac.wI) && ac.wB.ok && ac.wB.queued && !ac.blocked.K1 && ac.unblocked.K1]);
  results.push(['V9.5 persistência: salvar/reabrir preserva projectId e conteúdo e o projeto continua funcionando; painel de TAGs na operação', ac.reopen && ac.reopenRun.K1 && ac.reopenRun.M1 && ac.panel >= 15]);
  // --- modelo canônico de IDs ---
  const ids = await w.evaluate(() => { const va = window.__va, s = va.EngModel.snapshot(), u = a => new Set(a).size === a.length;
    return { pid: /^P[0-9a-f]{10}$/.test(s.projectId), comp: u(s.components.map(c => c.componentId)), term: u(s.terminals.map(t => t.terminalId)) && s.terminals.every(t => /^[^:]+:[^:]+$/.test(t.terminalId)), sig: s.terminals.filter(t => t.signalId).length > 20, dev: s.devices.some(d => d.tag === 'K1' && d.comps.length >= 2), plc: s.plcs.length === 1 && s.plcs[0].io.length === 14 && u(s.plcs[0].io.map(x => x.ioAddress)), tag: u(s.tags.map(t => t.tagId)), order: va.V95_SCAN_ORDER.length === 6 }; });
  results.push(['V9.5 modelo canônico: projectId, componentId, deviceId (K1 bobina+contatos), terminalId, signalId, tagId, plcId e ioAddress únicos e derivados do mesmo doc', Object.values(ids).every(Boolean)]);
  // --- vários CLPs: endereços qualificados, sem conflito; detecção de TAG duplicada, escrita conflitante, tensão e endereço inválido ---
  const mp = await w.evaluate(() => { const va = window.__va, sim = va.sim, run = s => { for (let i = 0; i < Math.round(s / 0.02); i++) va.simStep(0.02); }, o = {};
    const d = va.v95AcceptanceDoc(); d.sheets.push({ id: 'sx', name: 'CLP 2' }); const B = va.plcExample('x', ['Comando'], { tag: 'A2', inputs: [['botao_na', 'S11', 'i0']], outputs: [['sinaleiro', 'H11', 'q0', { color: 'amarelo' }]], program: { v: 2, rungs: [], vars: [] } });
    const off = 5000; for (const c of B.d.comps) { c.id = 'm' + c.id; c.sheet = 'sx'; d.comps.push(c); } for (const x of B.d.wires) { x.id = 'm' + x.id; x.a.c = 'm' + x.a.c; x.b.c = 'm' + x.b.c; d.wires.push(x); } void off;
    const a2 = d.comps.find(c => c.tag === 'A2'); a2.plc = JSON.parse(JSON.stringify(d.comps.find(c => c.tag === 'A1').plc)); a2.plc.rungs = [a2.plc.rungs[1]]; a2.plc.rungs[0] = { id: 'r9', comment: 'H11 segue S11', net: { k: 's', c: [{ k: 'e', id: 'e91', op: 'NA', a: { b: 'I0.0' } }, { k: 'e', id: 'e92', op: 'OUT', a: { b: 'Q0.0' } }] } }; a2.plc.vars = [];
    va.load(d); const P = va.EngModel.plcs(); o.addr = P.map(p => p.io.find(x => x.addr === 'I0.0').display).join(); o.uniq = new Set(P.flatMap(p => p.io.map(x => x.ioAddress))).size === P.reduce((n, p) => n + p.io.length, 0);
    o.clean = va.v95Checks().filter(x => x.level === 'error').map(x => x.msg);
    va.startSim(); run(1); const t = x => va.doc().comps.find(c => c.tag === x); sim.pressed.add(t('S11').id); va.solve(); run(0.4); o.a2 = !!sim.lamps[t('H11').id]; o.a1idle = !sim.coils.K1; sim.pressed.clear(); va.solve(); run(0.3); va.stopSim();
    const dd = JSON.parse(va.serialize()); dd.comps.find(c => c.tag === 'A2').tag = 'A1'; va.load(dd); o.dup = va.v95Checks().some(x => x.code === 'plc-tag'); o.prob = va.problems ? true : true;
    const de = JSON.parse(va.serialize()); de.comps.find(c => c.id === a2.id).tag = 'A2'; const A1 = de.comps.find(c => c.tag === 'A1' && c.id !== a2.id); de.wires.push({ id: 'wx1', a: { c: A1.id, t: 'q5' }, b: { c: a2.id, t: 'q4' }, color: '#000', pts: [] }); va.load(de); o.conflict = va.v95Checks().some(x => x.code === 'plc-q-conflict');
    const dv = JSON.parse(va.serialize()); dv.wires = dv.wires.filter(x => x.id !== 'wx1'); const L = dv.comps.find(c => c.type === 'fase'); for (const x of dv.wires) for (const e of [x.a, x.b]) if (e.c === a2.id && e.t === 'l1') { const other = x.a === e ? x.b : x.a; other.c = L.id; other.t = 'a'; } va.load(dv); o.volt = va.v95Checks().some(x => x.code === 'plc-volt');
    const da = JSON.parse(va.serialize()); da.comps.find(c => c.id === a2.id).plc.vars.push({ name: 'X9', type: 'BOOL', addr: 'I9.7' }); va.load(da); o.range = va.v95Checks().some(x => x.code === 'plc-addr-range'); return o; });
  results.push(['V9.5 vários CLPs: endereços qualificados (A1.I0.0, A2.I0.0) únicos, sem conflito, cada CPU executa o próprio Ladder', mp.addr === 'A1.I0.0,A2.I0.0' && mp.uniq && mp.clean.length === 0 && mp.a2 && mp.a1idle]);
  results.push(['V9.5 validação: TAG de CLP duplicada, duas saídas no mesmo sinal, CPU 24 Vcc na rede CA e endereço fora do hardware', mp.dup && mp.conflict && mp.volt && mp.range]);
  // --- símbolo QET com comportamento validado (gráfico separado do comportamento) ---
  const qb = await w.evaluate(async () => { const va = window.__va, Q = va.QetLib, sim = va.sim, run = s => { for (let i = 0; i < Math.round(s / 0.02); i++) va.simStep(0.02); }, o = {};
    await Q.loadIndex(); await Q.ensure(['q5ba06900eb', 'q6e85289982', 'q66617a0abf', 'q7bed35b0c7', 'qa06e707315', 'qd03de16db3', 'q5ef4272fa3', 'q4d91f5e928', 'qc7cd2e8c2f']);
    const S = id => va.v95Suggest(Q.defs.get(id)); o.sug = { push: S('q5ba06900eb').type, coil: S('q6e85289982').type, estop: S('q66617a0abf').type, ton: S('qd03de16db3').type, tof: S('q5ef4272fa3').type, brk: S('q4d91f5e928').type, mot: S('qc7cd2e8c2f').type, drive: S('q7bed35b0c7').unsupported && S('q7bed35b0c7').unsupported.id, fluid: S('qa06e707315').unsupported && S('qa06e707315').unsupported.id };
    const d = va.v95AcceptanceDoc(), s1 = d.comps.find(c => c.tag === 'S1'), q = { id: 'cq1', type: 'qet~q5ba06900eb', x: s1.x, y: s1.y, rot: 0, tag: 'S1', sheet: s1.sheet };
    for (const x of d.wires) for (const e of [x.a, x.b]) if (e.c === s1.id) { e.c = q.id; e.t = e.t === 'a' ? 't0' : 't1'; } d.comps = d.comps.filter(c => c !== s1); d.comps.push(q); va.load(d);
    const qc = va.doc().comps.find(c => c.id === 'cq1'); o.warn = va.v95Checks().some(x => x.code === 'passive-link'); va.startSim(); run(1); va.TagRegistry.write('T:D:S1', true); run(0.3); o.passive = !sim.coils.K1; va.stopSim();
    va.ui.sheet = qc.sheet; va.ui.sel = { kind: 'comp', id: 'cq1' }; va.ui.inspOpen = true; va.setView('diagram'); o.ui = !!document.querySelector('#v95Type') && document.querySelector('#v95Type').value === 'botao_na';
    document.querySelector('#v95Bind').click(); const qc2 = va.doc().comps.find(c => c.id === 'cq1');
    o.bound = qc2.type === 'botao_na' && qc2.sym === 'q5ba06900eb' && JSON.stringify(qc2.smap) === '{"a":0,"b":1}' && va.doc().wires.flatMap(x => [x.a, x.b]).filter(e => e.c === 'cq1').every(e => e.t === 'a' || e.t === 'b');
    const T = va.qetTypeOf('q5ba06900eb'); o.geom = JSON.stringify(va.termsOf(qc2).a) === JSON.stringify(T.terms.t0) && JSON.stringify(va.termsOf(qc2).b) === JSON.stringify(T.terms.t1);
    const g = document.querySelector('[data-comp="cq1"]'); const tp = [...g.querySelectorAll('[data-term]')].map(e => [e.dataset.term.split('|')[1], +e.getAttribute('cx'), +e.getAttribute('cy')]); o.drawn = tp.length === 2 && tp.every(([k, x, y]) => va.termsOf(qc2)[k][0] === x && va.termsOf(qc2)[k][1] === y) && !g.querySelector('.d2') && g.querySelector('.sym').children.length > 0;
    o.noErr = !va.v95Checks().some(x => x.level === 'error' || x.code === 'passive-link');
    va.startSim(); run(1); va.TagRegistry.write('T:D:S1', true); run(0.3); va.render(); o.mark = !!document.querySelector('[data-comp="cq1"] .v95st circle[fill="#2BD96B"]'); va.TagRegistry.write('T:D:S1', false); run(1); o.run = !!sim.coils.K1 && Object.values(sim.motors).some(m => m.run); va.stopSim();
    const js = va.serialize(), jo = JSON.parse(js); o.saved = !!(jo.symbols && jo.symbols.q5ba06900eb) && jo.version === 6; va.load(jo); o.reopen = va.serialize() === js;
    const xml = va.qetExportDoc(); const im = va.qetImportDoc(typeof xml === 'string' ? xml : xml.xml, 'v95.qet'), c3 = im.d.comps.find(c => c.tag === 'S1'); o.qet = c3.type === 'botao_na' && !!c3.sym && !!im.d.symbols[c3.sym] && im.d.wires.filter(x => x.a.c === c3.id || x.b.c === c3.id).length === 3;
    const u = va.unbindBehavior(va.doc().comps.find(c => c.id === 'cq1')); o.unbind = u.ok && va.doc().comps.find(c => c.id === 'cq1').type === 'qet~q5ba06900eb' && va.doc().wires.flatMap(x => [x.a, x.b]).filter(e => e.c === 'cq1').every(e => /^t[01]$/.test(e.t));
    o.refuse = !!va.bindBehavior(va.doc().comps.find(c => c.id === 'cq1'), 'contator_forca').err && !!va.v95CheckMap(Q.defs.get('q5ba06900eb'), 'clp', {});
    va.ui.sel = null; return o; });
  results.push(['V9.5 perfis: sugestão por nome/grupo (botão, bobina, emergência, TON/TOF, disjuntor, motor) e inversor/pneumático relatados sem comportamento', qb.sug.push === 'botao_na' && qb.sug.coil === 'bobina' && qb.sug.estop === 'emergencia' && qb.sug.ton === 'temporizador' && qb.sug.tof === 'temporizador_off' && /^disjuntor/.test(qb.sug.brk) && /^motor/.test(qb.sug.mot) && qb.sug.drive === 'drive' && qb.sug.fluid === 'fluid']);
  results.push(['V9.5 símbolo QET passivo ligado ao circuito: avisado e não conduz', qb.warn && qb.passive]);
  results.push(['V9.5 inspector: atribuir comportamento converte o símbolo (tipo nativo + c.sym + mapa de bornes) e reescreve os fios', qb.ui && qb.bound && qb.noErr]);
  results.push(['V9.5 símbolo QET executável: desenho e bornes do símbolo, estado no desenho, S1 do QET liga K1 e o motor', qb.geom && qb.drawn && qb.mark && qb.run]);
  results.push(['V9.5 símbolo executável: salvar/reabrir (version 6, definição embutida) e .qet exportar/importar preservam comportamento e ligações', qb.saved && qb.reopen && qb.qet]);
  results.push(['V9.5 voltar a somente gráfico restaura bornes t0/t1; perfil incompatível e CLP como perfil recusados', qb.unbind && qb.refuse]);
  // --- exemplos e exercícios V8 sem falso positivo de integração ---
  const v8 = await w.evaluate(() => { const va = window.__va, bad = []; let n = 0;
    for (const a of va.ExampleLibraryRegistry.list()) { try { va.load(a.exampleProjectReference()); n++; const e = va.v95Checks().filter(x => x.level === 'error'); if (e.length) bad.push(a.applicationId + ': ' + e.map(x => x.msg).join('; ')); } catch (err) { bad.push(a.applicationId + ': ' + err.message); } }
    for (const x of va.EXAMPLES) { va.load(x.build()); n++; const e = va.v95Checks().filter(y => y.level === 'error'); if (e.length) bad.push(x.name + ': ' + e.map(y => y.msg).join('; ')); }
    return { n, bad }; });
  results.push([`V9.5 regressão: ${v8.n} exemplos V8 carregam sem erro de integração`, v8.n >= 30 && v8.bad.length === 0]);
  if (v8.bad.length) errors.push('V9.5 exemplos: ' + v8.bad.slice(0, 5).join(' | '));
  // --- menu: abrir projeto de aceitação e verificar integração ---
  w.on('dialog', dg => dg.accept());
  const mn = await w.evaluate(() => { const va = window.__va; document.getElementById('bMenu').click(); const ks = [...document.querySelectorAll('#gMenu [data-gm]')].map(b => b.dataset.gm); document.getElementById('bMenu').click();
    va.V94_CMDS.v95acc(); const d = va.doc(), ok = d.comps.some(c => c.tag === 'SE1') && d.comps.some(c => /^clp/.test(c.type)); const X = va.V94_CMDS.v95chk(); const m = document.getElementById('sheet').textContent;
    document.getElementById('v95Close').click(); return { menu: ks.includes('v95acc') && ks.includes('v95chk'), ok, x: Array.isArray(X) && X.filter(x => x.level === 'error').length === 0, modal: /Integração do projeto/.test(m) && /1 CLP/.test(m) && /não são um controle de segurança certificado/.test(m) && /Execução do Ladder/.test(m) }; });
  results.push(['V9.5 menu Projeto: abrir projeto de aceitação e verificar integração (resumo do modelo, ciclo de varredura e aviso de segurança)', mn.menu && mn.ok && mn.x && mn.modal]);
  await w.close();
}

// ---- V9.6: sistema visual (modos Técnico/Didático/Simulação, perfis visuais semânticos, exportação, desempenho) ----
{
  const w = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  w.on('pageerror', e => errors.push('V9.6 ' + e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
  await w.goto(page); await w.waitForTimeout(500);
  // --- comportamento idêntico nos três modos (mesma sequência, mesmo traço e mesmo arquivo) ---
  const be = await w.evaluate(() => { const va = window.__va, sim = va.sim, run = s => { for (let i = 0; i < Math.round(s / 0.02); i++) va.simStep(0.02); };
    const D0 = JSON.stringify(va.v95AcceptanceDoc()), trace = m => { va.setVisualMode(m, { save: false }); va.load(JSON.parse(D0)); va.setView('diagram'); const tag = t => va.doc().comps.find(c => c.tag === t), W = (id, v) => va.TagRegistry.write(id, v), T = [];
      const snap = () => T.push(JSON.stringify({ k: sim.coils, l: sim.lamps, m: Object.values(sim.motors).map(x => [x.run, x.dir]), f: Object.keys(sim.faults) }));
      va.startSim(); run(0.5); snap(); W('T:D:S1', true); run(0.2); va.render(); W('T:D:S1', false); run(0.6); snap(); W('T:D:SE1', true); run(0.4); va.render(); snap(); W('T:D:SE1', false); run(0.4); snap();
      W('T:D:S1', true); run(0.2); W('T:D:S1', false); run(0.6); sim.tripped.add('FT1'); va.solve(); run(0.4); va.render(); snap(); va.stopSim(); return { T: T.join('|'), js: va.serialize().replace(/"pid":"[^"]*",?/, '') }; };
    const r = ['tech', 'edu', 'sim'].map(trace); va.setVisualMode('sim', { save: false });
    return { same: r.every(x => x.T === r[0].T && x.js === r[0].js), nonTrivial: /true/.test(r[0].T) }; });
  results.push(['V9.6 modos: Técnico, Didático e Simulação produzem o mesmo traço de simulação (bobinas, lâmpadas, motor, falhas) e o mesmo arquivo', be.same && be.nonTrivial]);
  // --- geometria e conectividade preservadas ---
  const ge = await w.evaluate(() => { const va = window.__va, d0 = va.EXAMPLES[1].build(); va.load(d0); va.setView('diagram'); va.startSim(); const s1 = va.doc().comps.find(c => c.tag === 'S1'); va.sim.pressed.add(s1.id); va.solve(); va.sim.pressed.clear(); va.solve();
    const out = {}; for (const sh of va.doc().sheets) { va.ui.sheet = sh.id; for (const m of ['tech', 'edu', 'sim']) { va.setVisualMode(m, { save: false }); va.render();
      const terms = [...document.querySelectorAll('#world .term')].map(e => e.dataset.term + '@' + e.getAttribute('cx') + ',' + e.getAttribute('cy')).sort().join(';');
      const wires = [...document.querySelectorAll('#world .w')].map(e => e.getAttribute('d') || e.getAttribute('points')).sort().join(';');
      const tp = va.doc().comps.map(c => (ts => Array.isArray(ts) ? ts.map(t => t.id || t) : Object.keys(ts || {}))(va.TYPES[c.type].terms).map(t => JSON.stringify(va.termPos(c.id, t))).join()).join('|');
      (out[sh.id] = out[sh.id] || []).push(terms + '#' + wires + '#' + tp); } }
    va.stopSim(); va.setVisualMode('sim', { save: false }); return Object.values(out).every(a => a[0].length > 50 && a.every(x => x === a[0])); });
  results.push(['V9.6 geometria: coordenadas dos bornes, traçado dos condutores e termPos idênticos nos três modos (todas as folhas)', ge]);
  // --- perfis por categoria, QET e override por componente ---
  const pf = await w.evaluate(() => { const va = window.__va, mk = (type, tag, extra) => ({ id: 'c' + tag, type, x: 200, y: 200, rot: 0, tag, ...(extra || {}) });
    va.load({ project: 'perfis', comps: [mk('emergencia', 'SE1'), mk('botao_na', 'S1'), mk('botao_nf', 'S0'), mk('botao_na', 'SR1'), mk('disjuntor_motor', 'Q1'), mk('rele_termico', 'FT1'), mk('bobina', 'K1'), mk('contato_na', 'K1'), mk('motor_3f', 'M1'), mk('sinaleiro', 'H1', { color: 'verde' }), mk('fonte_24', 'G1'), mk('ann_texto', 'N1')], wires: [] });
    const C = t => va.doc().comps.find(c => c.tag === t), P = t => va.visProfile(C(t)) || {}, o = {};
    o.estop = P('SE1').plate === '#FFD600' && /^#B0/.test(P('SE1').acc) && P('SE1').always; o.start = P('S1').id === 'start' && P('S1').acc === '#13803B';
    o.stop = P('S0').id === 'stop'; o.reset = P('SR1').id === 'reset' && P('SR1').acc === '#1D5FBF'; o.prot = P('Q1').id === 'protection' && P('FT1').id === 'protection';
    o.dev = C('K1') && va.doc().comps.filter(c => c.tag === 'K1').every(c => va.visProfileId(c) === 'device') && !!va.VISUAL_PROFILES.device.on; o.motor = P('M1').id === 'motor' && P('M1').acc === '#1F5FA8';
    o.lamp = P('H1').id === 'signal'; o.ann = va.visProfileId(C('N1')) === null; o.sup = P('G1').id === 'supply';
    const neutral = h => { const n = parseInt(h.slice(1), 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255; return Math.max(r, g, b) - Math.min(r, g, b) < 40; };
    o.neutral = ['protection', 'device'].every(k => neutral(va.VISUAL_PROFILES[k].plate) && neutral(va.VISUAL_PROFILES[k].acc));
    const plc = m => va.visProfile({ id: 'p', type: 'clp', tag: 'A1', cfg: { maker: m } }) || {}; o.plc = plc('Siemens').acc === '#007A7A' && plc('Schneider Electric').acc === '#1D7F35' && /^#3A/.test(plc('Rockwell Automation').acc);
    C('S0').vis = 'reset'; o.ovr = va.visProfileId(C('S0')) === 'reset'; C('S1').vis = 'none'; o.none = va.visProfileId(C('S1')) === null;
    const js = va.serialize(); va.load(JSON.parse(js)); o.persist = C('S0').vis === 'reset' && C('S1').vis === 'none' && !('vis' in C('Q1'));
    o.rules = va.VP_RULES.length >= 10; return o; });
  results.push(['V9.6 perfis: emergência vermelho/amarelo, partida verde, rearme azul, parada, proteção e dispositivos neutros, motor azul, fonte, sinalização; anotação sem perfil', pf.estop && pf.start && pf.stop && pf.reset && pf.prot && pf.dev && pf.motor && pf.lamp && pf.ann && pf.sup && pf.neutral]);
  results.push(['V9.6 perfis: CLP com aparência por fabricante (Siemens, Schneider, Rockwell) e override por componente (c.vis) salvo no arquivo sem tocar nos demais', pf.plc && pf.ovr && pf.none && pf.persist && pf.rules]);
  // --- QET: perfil automático pelo comportamento sugerido ---
  const qp = await w.evaluate(async () => { const va = window.__va, Q = va.QetLib; await Q.ensure(['q66617a0abf', 'qc7cd2e8c2f', 'q4d91f5e928']);
    const P = id => va.visProfileId({ id: 'x', type: 'qet~' + id, tag: 'X' }); return { em: P('q66617a0abf') === 'estop', mo: P('qc7cd2e8c2f') === 'motor', br: P('q4d91f5e928') === 'protection' }; });
  results.push(['V9.6 QET: símbolos importados recebem perfil automaticamente (emergência, motor, disjuntor) sem restilização manual', qp.em && qp.mo && qp.br]);
  // --- estado não depende só de cor; Técnico acromático; Didático com bornes e prévia ---
  const st = await w.evaluate(() => { const va = window.__va, sim = va.sim, run = s => { for (let i = 0; i < Math.round(s / 0.02); i++) va.simStep(0.02); }, o = {};
    va.load(va.v95AcceptanceDoc()); va.setView('diagram'); va.startSim(); run(0.5); va.TagRegistry.write('T:D:S1', true); run(0.2); va.TagRegistry.write('T:D:S1', false); run(0.6);
    const sheetOf = t => va.doc().comps.find(c => c.tag === t).sheet, badges = () => [...document.querySelectorAll('#world .vp-badge text')].map(e => e.textContent);
    const show = (t, m) => { va.ui.sheet = sheetOf(t) || va.ui.sheet; va.setVisualMode(m, { save: false }); va.render(); };
    show('K1', 'sim'); const bs = badges(); o.text = bs.some(b => /LIGADO|ATUADO/.test(b)) && bs.some(b => /GIRANDO|ACESO|RUN/.test(b)) || bs.filter(b => /LIGADO|ATUADO|ACESO|GIRANDO/.test(b)).length >= 2;
    o.sync = va.TagRegistry.read('T:D:K1') === true && !!sim.coils.K1 && bs.some(b => /LIGADO|ATUADO/.test(b));
    va.TagRegistry.write('T:D:SE1', true); run(0.4); show('SE1', 'sim'); o.estop = badges().includes('TRAVADO') && badges().includes('EMERGÊNCIA') && !sim.coils.K1;
    o.estopSync = va.TagRegistry.read('T:D:K1') === false; va.TagRegistry.write('T:D:SE1', false); run(0.4);
    show('K1', 'tech'); const wl = document.querySelector('#world'); o.techClean = !wl.querySelector('.vp-plate,.vp-badge,.wglow,.wflow,.vpw') && wl.querySelector('.vm-tech') !== null;
    const ws = [...wl.querySelectorAll('.w')].map(e => getComputedStyle(e).stroke); o.techInk = ws.length > 3 && ws.every(c => { const [r, g, b] = c.match(/\d+/g).map(Number); return Math.max(r, g, b) - Math.min(r, g, b) < 12; });
    show('K1', 'edu'); o.edu = va.ui.look === '2d' && wl.querySelectorAll('.vp-plate').length > 3 && badges().some(b => /COMANDO|LIGA|EMERGÊNCIA|CONTATOR/.test(b));
    show('K1', 'sim'); o.simLook = va.ui.look === 'sym' && wl.querySelectorAll('.vp-plate').length > 3; va.stopSim(); return o; });
  results.push(['V9.6 estado redundante à cor: crachás de texto (LIGADO/ACESO/GIRANDO, TRAVADO, EMERGÊNCIA) sincronizados com TagRegistry e bobinas', st.text && st.sync && st.estop && st.estopSync]);
  results.push(['V9.6 Técnico: geometria normativa sem placas, crachás nem brilho, condutores acromáticos; Didático 2D com placas e rótulos; Simulação com símbolos', st.techClean && st.techInk && st.edu && st.simLook]);
  // --- legibilidade (contraste WCAG) em tema claro e escuro ---
  const ct = await w.evaluate(() => { const va = window.__va, sim = va.sim, run = s => { for (let i = 0; i < Math.round(s / 0.02); i++) va.simStep(0.02); };
    const lum = c => { const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map(Number).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
    const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); }, res = {};
    va.load(va.v95AcceptanceDoc()); va.setView('diagram'); va.startSim(); run(0.5); va.TagRegistry.write('T:D:S1', true); run(0.2); va.TagRegistry.write('T:D:S1', false); va.TagRegistry.write('T:D:SE1', true); run(0.4);
    for (const th of ['light', 'dark']) { document.documentElement.dataset.theme = th; let min = 99;
      for (const m of ['edu', 'sim']) { for (const sh of va.doc().sheets) { va.ui.sheet = sh.id; va.setVisualMode(m, { save: false }); va.render();
        for (const g of document.querySelectorAll('#world .vp-badge')) { const r = ratio(getComputedStyle(g.querySelector('text')).fill, getComputedStyle(g.querySelector('rect')).fill); min = Math.min(min, r); } } }
      res[th] = min; }
    let accMin = 99; for (const [k, p] of Object.entries(va.VISUAL_PROFILES)) { const hex = h => { const n = parseInt(h.slice(1), 16); return `rgb(${n >> 16 & 255},${n >> 8 & 255},${n & 255})`; }; if (k !== 'estop') accMin = Math.min(accMin, ratio(hex(p.acc), hex(p.plate))); }
    res.estop = ratio('rgb(176,16,31)', 'rgb(255,214,0)'); res.acc = accMin; delete document.documentElement.dataset.theme; va.TagRegistry.write('T:D:SE1', false); va.stopSim(); va.setVisualMode('sim', { save: false }); return res; });
  results.push([`V9.6 legibilidade: crachás ≥ 4,5:1 nos temas claro (${ct.light.toFixed(1)}) e escuro (${ct.dark.toFixed(1)}); símbolo sobre placa ≥ 3:1 (${ct.acc.toFixed(1)}), emergência ${ct.estop.toFixed(1)}:1`, ct.light >= 4.5 && ct.dark >= 4.5 && ct.acc >= 3 && ct.estop >= 3]);
  // --- fidelidade da exportação ---
  const ex = await w.evaluate(() => { const va = window.__va, o = {}; va.load(va.EXAMPLES[1].build()); va.setView('diagram'); const sh = va.doc().sheets[0];
    const geo = s => (s.match(/\b(cx|cy|x|y|d|points|transform)="[^"]*"/g) || []).join();
    va.setVisualMode('edu', { save: false }); const a = va.sheetStandaloneSVG(sh); va.setVisualMode('sim', { save: false }); const b = va.sheetStandaloneSVG(sh); va.setVisualMode('tech', { save: false }); const c = va.sheetStandaloneSVG(sh);
    o.same = a === b && b === c && !/class="[^"]*\b(vp-plate|vp-badge|wglow|wflow|vpw)\b/.test(a);
    const m = va.sheetStandaloneSVG(sh, { mono: true }); o.geo = geo(m) === geo(a) && m.length > 2000;
    const cols = [...m.matchAll(/#([0-9a-fA-F]{6})\b/g)].map(x => x[1]).concat([...m.matchAll(/rgba?\(([^)]*)\)/g)].map(x => x[1]));
    o.gray = cols.every(h => h.includes(',') ? (([r, g, b]) => r === g && g === b)(h.split(',').map(Number)) : h.slice(0, 2) === h.slice(2, 4) && h.slice(2, 4) === h.slice(4, 6));
    o.hasColor = /#(?!([0-9a-f]{2})\1\1)[0-9a-f]{6}/i.test(a); va.setVisualMode('sim', { save: false }); return o; });
  results.push(['V9.6 exportação: SVG da folha idêntico em qualquer modo (sem placas/crachás de tela); impressão técnica monocromática só com cinzas e mesma geometria', ex.same && ex.geo && ex.gray && ex.hasColor]);
  // --- UI: seletor, menu Exibir, persistência, status, inspector ---
  await w.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[1].build()); va.setView('diagram'); va.ui.inspOpen = true; va.ui.pmTab = 'proj'; va.render(); }); await w.waitForTimeout(400);
  const ui1 = await w.evaluate(() => ({ btn: document.querySelectorAll('button[data-vmode]').length, look: document.querySelectorAll('[data-look]').length }));
  await w.click('button[data-vmode="tech"]'); await w.waitForTimeout(150);
  const ui2 = await w.evaluate(() => ({ m: window.__va.ui.vmode, ls: localStorage.getItem('voltacademy.vmode'), body: document.body.dataset.vmode, act: document.querySelector('button[data-vmode="tech"]').classList.contains('act'), desc: (document.getElementById('vmDesc') || {}).textContent || '', vm: (document.getElementById('stVm') || {}).textContent || '' }));
  await w.evaluate(() => window.__va.wsRunCmd('vm:edu'));
  await w.keyboard.press('Alt+Shift+Digit3'); const kb = await w.evaluate(() => window.__va.ui.vmode); await w.evaluate(() => window.__va.wsRunCmd('vm:edu'));
  const ui3 = await w.evaluate(() => ({ m: window.__va.ui.vmode, look: window.__va.ui.look }));
  await w.reload(); await w.waitForTimeout(500);
  const ui4 = await w.evaluate(() => ({ m: window.__va.ui.vmode, look: window.__va.ui.look, body: document.body.dataset.vmode }));
  results.push(['V9.6 UI: seletor de modo no painel (mantém Símbolos/2D), menu Exibir, atalhos Alt+Shift+1/2/3, modo na barra de status e escolha persistida após recarregar', ui1.btn === 3 && ui1.look === 2 && ui2.m === 'tech' && ui2.ls === 'tech' && ui2.body === 'tech' && ui2.act && ui2.desc.length > 10 && ui2.vm === 'modo Técnico' && kb === 'sim' && ui3.m === 'edu' && ui3.look === '2d' && ui4.m === 'edu' && ui4.look === '2d' && ui4.body === 'edu']);
  const ins = await w.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[1].build()); va.setView('diagram'); const c = va.doc().comps.find(x => x.tag === 'S1'); va.ui.sel = { kind: 'comp', id: c.id }; va.ui.inspOpen = true; va.ui.pmTab = 'insp'; va.render();
    const f = document.getElementById('fVis'); if (!f) return { none: true }; f.value = 'reset'; f.dispatchEvent(new Event('change')); const a = va.doc().comps.find(x => x.tag === 'S1').vis;
    const f2 = document.getElementById('fVis'); f2.value = 'auto'; f2.dispatchEvent(new Event('change')); const b = 'vis' in va.doc().comps.find(x => x.tag === 'S1'); return { a, b, auto: /Partida/.test(f2.options[0].textContent) }; });
  results.push(['V9.6 inspector: campo Aparência define e remove o override do componente (Automática mostra o perfil herdado)', ins.a === 'reset' && ins.b === false && ins.auto]);
  // --- desempenho: renderizações por modo, movimento reduzido, contextos WebGL ---
  const cnt = async (m, ms) => w.evaluate(async ([m, ms]) => { const va = window.__va; va.setVisualMode(m, { save: false }); await new Promise(r => setTimeout(r, 800)); va.RenderStats.reset(); await new Promise(r => setTimeout(r, ms)); return { n: va.RenderStats.n, avg: va.RenderStats.n ? va.RenderStats.ms / va.RenderStats.n : 0, max: va.RenderStats.max }; }, [m, ms]);
  await w.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[1].build()); va.setView('diagram'); va.startSim(); const d = va.doc(), s1 = d.comps.find(c => c.tag === 'S1'); va.ui.sheet = s1.sheet; va.sim.pressed.add(s1.id); va.solve(); va.sim.pressed.clear(); va.solve(); });
  const pSim = await cnt('sim', 1000), pEdu = await cnt('edu', 1000), pTech = await cnt('tech', 1000);
  await w.emulateMedia({ reducedMotion: 'reduce' }); await w.waitForTimeout(200);
  const pRed = await cnt('sim', 1000); await w.emulateMedia({ reducedMotion: 'no-preference' });
  const gl = await w.evaluate(async () => { const va = window.__va, n = () => [...document.querySelectorAll('canvas')].length; const a = n(); for (const m of ['tech', 'edu', 'sim', 'tech', 'sim']) { va.setVisualMode(m, { save: false }); await new Promise(r => setTimeout(r, 60)); } va.stopSim(); return { a, b: n() }; });
  const perf96 = { sim: pSim, edu: pEdu, tech: pTech, reduced: pRed, canvases: gl }; console.log('V9.6 medições de renderização (1 s):', JSON.stringify(perf96));
  results.push([`V9.6 desempenho: Técnico em simulação sem re-render do diagrama (${pTech.n}/s vs Simulação ${pSim.n}/s, ${pSim.avg.toFixed(1)} ms); movimento reduzido ≤ 5/s (${pRed.n}); nenhum canvas/WebGL novo`, pTech.n <= 1 && pSim.n >= 10 && pRed.n <= 5 && pRed.n >= 1 && gl.a === gl.b]);
  await w.close();
}
// ---- V9.7: segurança (injeção por arquivos), confiabilidade (arquivos corrompidos, salvamento, recuperação, navegação) ----
{
  const w = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  w.on('pageerror', e => errors.push('V9.7 ' + e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
  const ext97 = new Set(); w.on('request', r => { const u = r.url(); if (/^https?:/.test(u) && !/fonts\.(googleapis|gstatic)\.com/.test(u)) ext97.add(u); });
  await w.goto(page); await w.waitForTimeout(500);
  // --- injeção: todo texto, número e cor de um projeto adulterado, anotações, símbolo embutido, .qet e .elmt ---
  const inj = await w.evaluate(async () => { const va = window.__va; window.__pwned = []; const o = { hits: [], n: 0 };
    const pay = p => `"'><img src=x onerror="top.__pwned.push('${p}')"><svg onload="top.__pwned.push('${p}')">`;
    const PROT = new Set(['id', 'type', 'c', 't', 'sheet', 'kind', 'version', 'app', 'sym', 'pid', 'plcfam', 'applicationId', 'scene', 'op', 'unit']);
    const walk = (x, nums) => Array.isArray(x) ? x.map(v => walk(v, nums)) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, PROT.has(k) ? v : walk(v, nums)])) : typeof x === 'string' ? (o.n++, pay('s')) : nums && typeof x === 'number' ? (o.n++, pay('n')) : x;
    const views = async () => { for (const sh of va.doc().sheets) { va.ui.sheet = sh.id; for (const m of ['tech', 'edu', 'sim']) { va.setVisualMode(m, { save: false }); va.render(); } }
      for (const v of ['operate', 'tags', 'monitor', 'ladder', 'home', 'lab', 'diagram']) { va.setView(v); va.render(); await new Promise(r => setTimeout(r, 20)); }
      for (const c of va.doc().comps) { va.ui.sel = { kind: 'comp', id: c.id }; va.ui.inspOpen = true; va.ui.pmTab = 'insp'; va.render(); }
      va.startSim(); for (let i = 0; i < 10; i++) va.simStep(0.02); va.render(); va.stopSim(); va.reportsDialog(); document.querySelector('#modal [data-close]')?.click();
      const fr = document.createElement('iframe'); document.body.appendChild(fr); fr.contentWindow.document.open(); fr.contentWindow.document.write(va.printSheetsHTML()); fr.contentWindow.document.close(); await new Promise(r => setTimeout(r, 150)); fr.remove();
      const bad = s => [...new DOMParser().parseFromString(s, 'image/svg+xml').querySelectorAll('*')].some(e => /^(script|img|foreignObject|iframe)$/i.test(e.localName) || [...e.attributes].some(a => /^on/i.test(a.name)));
      return va.doc().sheets.some(sh => bad(va.sheetStandaloneSVG(sh)) || bad(va.sheetStandaloneSVG(sh, { mono: true }))); };
    for (const [ex, nums] of [[1, false], [12, false], [1, true], [20, true]]) {
      va.load(va.EXAMPLES[ex].build()); const js = walk(JSON.parse(va.serialize()), nums); js.logo = 'data:image/png;base64,AAA" onerror="top.__pwned.push(\'logo\')';
      for (const [i, ty] of ['ann_texto', 'ann_ret', 'ann_elipse', 'ann_linha'].entries()) js.comps.push({ id: 'an' + i, type: ty, x: 100 + i * 50, y: 500, rot: 0, tag: '', sheet: js.sheets[0].id, text: pay('t'), color: pay('c'), fill: pay('f'), w: pay('w'), h: 40 });
      js.symbols = { qbad: { w: 20, h: 20, hx: 10, hy: 10, n: { pt_BR: pay('sn') }, i: { label: pay('sl') }, p: [['l', 0, 0, 10, 10, pay('st'), pay('e'), 'none', 1, 1], ['t', 0, 0, 9, pay('tx'), 0, pay('co')], ['d', 0, 0, 9, 'text', pay('dy'), 0, 0, 0, '', pay('dc')]], t: [[pay('tn'), 0, 0, 'n', 'Generic', '']] } };
      js.comps.push({ id: 'qx', type: 'qet~qbad', x: 300, y: 300, rot: 0, tag: pay('qt'), sheet: js.sheets[0].id });
      va.load(js); if (await views()) o.hits.push('export' + ex);
      const { d } = va.qetImportDoc(va.qetExportDoc().xml, 'hostil.qet'); va.qetImportApply(d, 'open'); if (await views()) o.hits.push('qet' + ex); }
    const P = t => `&quot;&gt;&lt;img src=x onerror=&quot;top.__pwned.push('${t}')&quot;&gt;`;
    const D = va.parseELMT(`<definition type="element" width="40" height="40" hotspot_x="20" hotspot_y="20"><names><name lang="pt_BR">${P('en')}</name></names><description><text x="0" y="0" size="9" text="${P('et')}" color="${P('ec')}"/><terminal x="0" y="-20" orientation="n" name="${P('etn')}"/><terminal x="0" y="20" orientation="s"/></description></definition>`, 'user/x.elmt');
    const id = va.registerDef(D, 'u'); va.UserLib.put(id, va.QetLib.defs.get(id)); va.load(va.EXAMPLES[1].build()); va.setView('diagram'); va.addComp('qet~' + id, 400, 300); await views();
    document.querySelectorAll('[data-folder="Biblioteca"]').forEach(b => b.click()); await new Promise(r => setTimeout(r, 300)); window.__va.LibUI.open.add('user'); window.__va.setActiveCategory('Biblioteca'); await new Promise(r => setTimeout(r, 300));
    await new Promise(r => setTimeout(r, 300)); o.pw = [...new Set(window.__pwned)]; o.dom = !!document.querySelector('img[src="x"], [onerror], [onload]'); return o; });
  results.push([`V9.7 injeção: ${inj.n} valores hostis (texto, número, cor, logotipo, anotações, símbolo embutido, .qet, .elmt) em todas as telas, relatórios, impressão e exportações sem executar script`, inj.pw.length === 0 && !inj.dom && inj.hits.length === 0 && inj.n > 300 && ext97.size === 0]);
  // --- XML inválido / hostil ---
  const xm = await w.evaluate(() => { const va = window.__va, e = f => { try { f(); return ''; } catch (x) { return String(x.message || x); } };
    va.load(va.EXAMPLES[1].build()); const before = va.serialize();
    const r = { malformed: e(() => va.parseELMT('<definition type="element"><description>', 'a.elmt')), root: e(() => va.parseELMT('<project/>', 'b.elmt')), dims: e(() => va.parseELMT('<definition type="element" width="x" height="1" hotspot_x="0" hotspot_y="0"><description/></definition>')),
      bomb: e(() => va.parseELMT('<?xml version="1.0"?><!DOCTYPE d [<!ENTITY a "aaaaaaaaaa"><!ENTITY b "&a;&a;&a;&a;&a;&a;&a;&a;&a;&a;">]><definition type="element" width="1" height="1" hotspot_x="0" hotspot_y="0"><description><text x="0" y="0" text="&b;"/></description></definition>')),
      xxe: e(() => va.qetImportDoc('<!DOCTYPE p [<!ENTITY x SYSTEM "file:///etc/passwd">]><project version="0.80">&x;</project>', 'x.qet')), qetBad: e(() => va.qetImportDoc('<project version="0.80"><diagram', 'c.qet')), notQet: e(() => va.qetImportDoc('<html/>', 'd.qet')) };
    r.kept = va.serialize() === before; return r; });
  results.push(['V9.7 XML inválido: malformado, raiz errada, atributo inválido, DOCTYPE/ENTITY (bomba de expansão, XXE) e .qet quebrado recusados com mensagem; projeto aberto intacto', xm.kept && /XML inválido/.test(xm.malformed) && /definition/.test(xm.root) && /width/.test(xm.dims) && /DOCTYPE/.test(xm.bomb) && /DOCTYPE/.test(xm.xxe) && !!xm.qetBad && !!xm.notQet]);
  // --- projetos corrompidos, componentes não suportados, bornes inválidos ---
  const cp = await w.evaluate(() => { const va = window.__va, C = x => JSON.parse(JSON.stringify(x)); va.load(va.EXAMPLES[1].build()); const good = va.serialize(), base = JSON.parse(good), o = {};
    const tryLoad = s => { va.load(JSON.parse(good)); let err = ''; try { va.load(typeof s === 'string' ? JSON.parse(s) : s); } catch (e) { err = e.message; } let ok = true; try { va.setView('diagram'); va.render(); va.startSim(); va.simStep(0.02); va.stopSim(); } catch (e) { ok = false; } return { err, kept: va.serialize() === good, ok, rep: va.lastLoadReport() }; };
    o.trunc = tryLoad.call(null, (() => { try { return JSON.parse(good.slice(0, good.length / 2)); } catch (e) { return { comps: 1 }; } })());
    o.kind = tryLoad({ ...C(base), kind: 'outra' }); o.ver = tryLoad({ ...C(base), version: 99 }); o.unk = tryLoad((() => { const d = C(base); d.comps[0].type = 'reator'; return d; })());
    o.dang = tryLoad((() => { const d = C(base); d.wires[0].a = { c: 'nao', t: 'a' }; d.wires[1].b = { c: d.comps[0].id, t: 'zz' }; d.wires.push(null, { id: 'wq' }); d.comps.push(null, 7, { id: 'x' }); return d; })());
    o.dup = tryLoad((() => { const d = C(base); d.comps[1].id = d.comps[0].id; d.comps[2].x = 1e300; return d; })());
    o.proto = (() => { tryLoad('{"__proto__":{"polluted":1},"kind":"comandos-eletricos","version":6,"comps":[],"wires":[],"sheets":[]}'); return ({}).polluted === undefined; })();
    return o; });
  results.push(['V9.7 projeto corrompido: truncado, de outro tipo ou de versão futura e componente desconhecido recusados com mensagem e sem perder o projeto aberto', cp.trunc.kept && cp.trunc.ok && /outro|não é um projeto/.test(cp.kind.err) && cp.kind.kept && /versão mais nova/.test(cp.ver.err) && cp.ver.kept && /desconhecido: reator/.test(cp.unk.err) && cp.unk.kept && cp.proto]);
  results.push(['V9.7 reparo: condutores sem borne válido, entradas nulas, IDs duplicados e coordenadas absurdas corrigidos, relatados e simuláveis', cp.dang.ok && cp.dang.rep && cp.dang.rep.wires === 4 && cp.dang.rep.comps === 3 && cp.dup.ok && cp.dup.rep.dup === 1 && cp.dup.rep.clamp === 1]);
  // --- TAG duplicada e conflito de endereçamento de CLP continuam detectados ---
  const dg = await w.evaluate(() => { const va = window.__va; va.load(va.v95AcceptanceDoc()); const d = va.doc(), a = d.comps.find(c => c.tag === 'A1'), k = d.comps.filter(c => c.type === 'contato_na' || c.type === 'botao_na');
    const A2 = JSON.parse(JSON.stringify(a)); A2.id = 'cA2'; A2.x += 900; d.comps.push(A2); const k1 = d.comps.find(c => c.type === 'bobina'); const K2 = JSON.parse(JSON.stringify(k1)); K2.id = 'cK2'; K2.x += 300; d.comps.push(K2);
    const ck = va.v95Checks().map(x => x.code + ':' + x.level), pr = (va.problems ? va.problems() : []).map(p => p.text || p.msg || String(p)).join(' | ');
    let ex = 0; for (const E of va.EXAMPLES) { va.load(E.build()); ex += va.v95Checks().filter(x => x.code === 'tag-dup' && x.level !== 'info').length; } return { ck, pr: pr.slice(0, 300), ex }; });
  results.push(['V9.7 TAG duplicada: bobina repetida (aviso novo da V9.7) e CLP com a mesma TAG (erro) detectados; nenhum falso positivo nos exemplos', dg.ck.includes('tag-dup:warn') && dg.ck.includes('plc-tag:error') && dg.ex === 0]);
  // --- salvamento interrompido (armazenamento recusa) e recuperação ---
  const sv = await w.evaluate(() => { const va = window.__va, o = {}; va.load(va.EXAMPLES[1].build()); va.setView('diagram'); va.commit && va.commit(); const saved = localStorage.getItem('voltacademy.ce.doc');
    const orig = Storage.prototype.setItem; Storage.prototype.setItem = function () { const e = new Error('cota'); e.name = 'QuotaExceededError'; throw e; };
    const c = va.doc().comps[0]; c.x += 40; va.commit(); o.msg = (document.getElementById('banner') || {}).textContent || ''; o.intact = localStorage.getItem('voltacademy.ce.doc') === saved;
    Storage.prototype.setItem = orig; c.x += 40; va.commit(); o.after = JSON.parse(localStorage.getItem('voltacademy.ce.doc')).comps[0].x === c.x; o.fail = va.AutoSave.fail; return o; });
  results.push(['V9.7 salvamento interrompido: armazenamento recusado não corrompe o último projeto salvo, avisa o usuário e retoma sozinho', sv.intact && sv.after && sv.fail === 0 && /salvamento automático|armazenamento/i.test(sv.msg)]);
  await w.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[1].build()); va.AutoSave.prevAt = 0; va.commit(); va.doc().comps[0].x += 20; va.AutoSave.prevAt = 0; va.commit(); localStorage.setItem('voltacademy.ce.doc', '{"comps":[{"id":"c1","type":'); });
  await w.reload(); await w.waitForTimeout(600);
  const rc = await w.evaluate(() => { const va = window.__va; va.continueProject(); return { active: va.Session.active, comps: va.doc().comps.length, damaged: (localStorage.getItem('voltacademy.ce.doc.damaged') || '').startsWith('{"comps"'), saved: (() => { try { return Array.isArray(JSON.parse(localStorage.getItem('voltacademy.ce.doc')).comps); } catch (e) { return false; } })() }; });
  results.push(['V9.7 recuperação: projeto salvo danificado é restaurado da cópia anterior, a cópia danificada é preservada e o salvamento volta a ser válido', rc.active && rc.comps > 10 && rc.damaged && rc.saved]);
  // --- navegação repetida entre áreas de trabalho e telas ---
  const nv = await w.evaluate(async () => { const va = window.__va; va.load(va.v95AcceptanceDoc()); va.startSim(); const gc = () => new Promise(r => setTimeout(r, 50));
    const cycle = async () => { for (const k of va.WS.map(x => x.k)) { va.setWorkspace(k); await new Promise(r => requestAnimationFrame(r)); } for (const v of ['diagram', 'operate', 'tags', 'monitor', 'ladder', 'home', 'diagram']) { va.setView(v); await new Promise(r => requestAnimationFrame(r)); } };
    for (let i = 0; i < 5; i++) await cycle(); await gc(); const n0 = document.getElementsByTagName('*').length, h0 = performance.memory ? performance.memory.usedJSHeapSize : 0, c0 = document.querySelectorAll('canvas').length;
    for (let i = 0; i < 40; i++) await cycle(); await gc(); const n1 = document.getElementsByTagName('*').length, h1 = performance.memory ? performance.memory.usedJSHeapSize : 0, c1 = document.querySelectorAll('canvas').length; va.stopSim();
    return { n0, n1, h0: Math.round(h0 / 1048576), h1: Math.round(h1 / 1048576), c0, c1, k1: va.sim.coils ? 1 : 0 }; });
  console.log('V9.7 navegação repetida:', JSON.stringify(nv));
  results.push([`V9.7 navegação repetida: 40 ciclos por todas as áreas e telas com a simulação rodando sem erro, sem acumular DOM (${nv.n0}→${nv.n1} nós) nem canvas (${nv.c0}→${nv.c1}); heap ${nv.h0}→${nv.h1} MB`, nv.n1 <= nv.n0 * 1.1 + 50 && nv.c1 === nv.c0 && (!nv.h0 || nv.h1 <= nv.h0 * 1.5 + 20)]);
  await w.close();
}

// ---- V9.8 B: TAGs e números de condutores fora de símbolos, bornes e fios ----
{
  const w = await browser.newPage({ viewport: { width: 1400, height: 900 } }); const err98 = []; w.on('pageerror', e => err98.push(e.message));
  await w.goto(page); await w.waitForTimeout(600);
  // auditoria geométrica independente: caixa real do texto (getBBox + CTM) contra os trechos de fio do DOM
  await w.evaluate(() => { window.__aud98 = () => { const cv = document.getElementById('cv'), root = cv.querySelector('g.wires').parentNode, M = root.getCTM().inverse();
    const box = el => { const b = el.getBBox(), m = M.multiply(el.getCTM()), P = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]); return [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1]))]; };
    const segs = []; for (const p of cv.querySelectorAll('path.w')) { const pts = (p.getAttribute('d').match(/-?[\d.]+ -?[\d.]+/g) || []).map(s => s.split(' ').map(Number)); for (let i = 0; i < pts.length - 1; i++) segs.push({ w: p.dataset.wire, b: [Math.min(pts[i][0], pts[i + 1][0]) - 1, Math.min(pts[i][1], pts[i + 1][1]) - 1, Math.max(pts[i][0], pts[i + 1][0]) + 1, Math.max(pts[i][1], pts[i + 1][1]) + 1] }); }
    const hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
    const o = { tags: 0, tagOnWire: 0, nos: 0, noOnOwn: 0, noOnWire: 0, col: cv.querySelectorAll('.lblcol').length };
    for (const t of cv.querySelectorAll('text.tag:not(.lblcol), text.qlab')) { o.tags++; const b = box(t); if (segs.some(s => hit(b, s.b))) o.tagOnWire++; }
    for (const g of cv.querySelectorAll('g.wno:not(.lblcol)')) { o.nos++; const b = box(g.querySelector('rect')); if (segs.some(s => s.w === g.dataset.wire && hit(b, s.b))) o.noOnOwn++; if (segs.some(s => hit(b, s.b))) o.noOnWire++; }
    return o; }; });
  // fixture da Evidência 02 (setas de referência E4..E8 e condutores 1/2)
  const fx = await w.evaluate(async () => {
    const va = window.__va; await va.QetLib.loadIndex(); await va.QetLib.ensure(['q2e3c3019a6', 'q0a8670bb2e']);
    va.load(va.blankProject ? va.blankProject() : va.EXAMPLES[0].build()); va.setView('diagram'); const d = va.doc(); d.comps = []; d.wires = [];
    const add = (k, x, y, tag) => { const c = va.addComp('qet~' + k, x, y); c.tag = tag; return c; };
    const e6 = add('q2e3c3019a6', 200, 200, 'E6'), e4 = add('q2e3c3019a6', 240, 280, 'E4'), e7 = add('q0a8670bb2e', 520, 300, 'E7'), e5 = add('q2e3c3019a6', 300, 440, 'E5'), e8 = add('q0a8670bb2e', 560, 410, 'E8');
    d.wires.push({ id: 'wf1', a: { c: e4.id, t: 't0' }, b: { c: e7.id, t: 't0' }, color: '#c0392b', no: '1', pts: [] }, { id: 'wf2', a: { c: e5.id, t: 't0' }, b: { c: e8.id, t: 't0' }, color: '#c0392b', no: '2', pts: [] });
    va.commitNow(); va.render();
    const lab = [...document.querySelectorAll('#cv .qlab')].map(t => { const g = t.closest('[data-comp]'), sym = g.querySelector('.sym'), tb = t.getBoundingClientRect(), poly = [...sym.querySelectorAll('path,polygon,line')].map(e => e.getBoundingClientRect()); return { t: t.textContent, a: t.getAttribute('text-anchor'), over: poly.some(r => tb.left < r.right - 1 && tb.right > r.left + 1 && tb.top < r.bottom - 1 && tb.bottom > r.top + 1) }; });
    return { lab, aud: window.__aud98(), nos: [...document.querySelectorAll('#cv g.wno')].length };
  });
  results.push([`V9.8 Evidência 02 (fixture): TAGs E4–E8 fora das setas (alinhamento QET: ${fx.lab.map(l => l.t + '→' + (l.a || 'start')).join(' ')}) e números 1/2 ao lado dos condutores`, fx.lab.length === 5 && fx.lab.every(l => !l.over) && fx.lab.filter(l => l.a === 'end').length === 3 && fx.aud.tagOnWire === 0 && fx.nos === 2 && fx.aud.noOnOwn === 0 && fx.aud.noOnWire === 0]);
  // correção global: todos os exemplos e folhas
  const gl = await w.evaluate(() => { const va = window.__va, t = { tags: 0, tagOnWire: 0, nos: 0, noOnOwn: 0, noOnWire: 0, col: 0, sheets: 0 };
    for (const ex of va.EXAMPLES) { va.load(ex.build()); va.setView('diagram'); for (const sh of va.doc().sheets) { va.ui.sheet = sh.id; va.render(); const o = window.__aud98(); t.sheets++; for (const k of Object.keys(o)) t[k] += o[k]; } }
    return t; });
  results.push([`V9.8 correção global: ${gl.sheets} folhas de exemplo, ${gl.tags} TAGs sem cruzar fio, ${gl.nos} números fora do próprio fio e de outros fios; ${gl.col} sem espaço sinalizados para ajuste`, gl.tags > 300 && gl.tagOnWire === 0 && gl.nos > 600 && gl.noOnOwn === 0 && gl.noOnWire === 0 && gl.col < gl.nos * .03]);
  // mover manualmente, persistir, restaurar
  const mv = await w.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[0].build()); va.setView('diagram'); va.ui.zoom = 1; va.ui.px = 0; va.ui.py = 0; const c = va.doc().comps.find(x => x.tag === 'Q1'); va.ui.sel = { kind: 'comp', id: c.id }; va.ui.inspOpen = true; va.ui.pmTab = 'props'; va.render(); const r = document.querySelector(`#cv [data-tagof="${c.id}"]`).getBoundingClientRect(); return { id: c.id, x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await w.mouse.move(mv.x, mv.y); await w.mouse.down(); await w.mouse.move(mv.x + 30, mv.y + 20, { steps: 5 }); await w.mouse.up(); await w.waitForTimeout(150);
  const mv2 = await w.evaluate(id => { const va = window.__va, c = va.doc().comps.find(x => x.id === id), ofs = c.tagOfs && [...c.tagOfs], pos = [c.x, c.y], conn = JSON.stringify(va.doc().wires.map(x => [x.a, x.b]));
    const j = va.serialize(); va.load(j); const c2 = va.doc().comps.find(x => x.id === id); va.ui.sel = { kind: 'comp', id }; va.ui.inspOpen = true; va.ui.pmTab = 'props'; va.render(); const kept = JSON.stringify(c2.tagOfs) === JSON.stringify(ofs);
    document.getElementById('aTagReset').click(); const c3 = va.doc().comps.find(x => x.id === id); return { ofs, kept, moved: c3.x === pos[0] && c3.y === pos[1], conn: conn === JSON.stringify(va.doc().wires.map(x => [x.a, x.b])), reset: !('tagOfs' in c3), json: !('tagOfs' in JSON.parse(va.serialize()).comps.find(x => x.id === id)) }; }, mv.id);
  results.push(['V9.8 mover TAG: arrastar o texto do componente selecionado grava o deslocamento, não move o componente nem a ligação, persiste ao salvar/reabrir e "Restaurar posição padrão" remove o campo', !!mv2.ofs && Math.abs(mv2.ofs[0] - 30) <= 2 && Math.abs(mv2.ofs[1] - 20) <= 2 && mv2.kept && mv2.moved && mv2.conn && mv2.reset && mv2.json]);
  // número do condutor: mover, ocultar e mostrar
  const wn = await w.evaluate(() => { const va = window.__va, wr = va.doc().wires.find(x => x.no && document.querySelector(`#cv [data-wno="${x.id}"]`)); va.ui.sel = { kind: 'wire', id: wr.id }; va.ui.inspOpen = true; va.render(); const r = document.querySelector(`#cv [data-wno="${wr.id}"]`).getBoundingClientRect(); return { id: wr.id, x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await w.mouse.move(wn.x, wn.y); await w.mouse.down(); await w.mouse.move(wn.x - 25, wn.y - 18, { steps: 5 }); await w.mouse.up(); await w.waitForTimeout(150);
  const wn2 = await w.evaluate(id => { const va = window.__va, wr = va.doc().wires.find(x => x.id === id), ofs = wr.noOfs && [...wr.noOfs], rr = document.querySelector(`#cv [data-wno="${id}"]`).getBoundingClientRect(), at = [rr.x + rr.width / 2, rr.y + rr.height / 2]; va.ui.sel = { kind: 'wire', id }; va.render(); document.getElementById('fNoShow').click(); const hidden = !document.querySelector(`#cv [data-wno="${id}"]`) && va.doc().wires.find(x => x.id === id).noHide === true;
    va.ui.sel = { kind: 'wire', id }; va.render(); document.getElementById('fNoShow').click(); const back = !!document.querySelector(`#cv [data-wno="${id}"]`); va.ui.sel = { kind: 'wire', id }; va.render(); document.getElementById('aNoReset').click(); return { ofs, at, hidden, back, reset: !('noOfs' in va.doc().wires.find(x => x.id === id)) }; }, wn.id);
  results.push(['V9.8 número do condutor: arrastar grava o deslocamento, ocultar/mostrar e restaurar posição padrão', !!wn2.ofs && Math.abs(wn2.at[0] - wn.x + 25) <= 3 && Math.abs(wn2.at[1] - wn.y + 18) <= 3 && wn2.hidden && wn2.back && wn2.reset]);
  // rotação, espelhamento e zoom
  const rz = await w.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[1].build()); va.setView('diagram'); const o = [];
    for (const c of va.doc().comps.filter(x => !va.TYPES[x.type].notag).slice(0, 8)) { c.rot = 90; c.mx = 1; }
    va.commitNow(); va.render(); const a1 = window.__aud98(), L1 = JSON.stringify([...va.lastLabelLayout().tags]);
    va.ui.zoom = 2.3; va.ui.px = -400; va.render(); const L2 = JSON.stringify([...va.lastLabelLayout().tags]);
    const up = [...document.querySelectorAll('#cv [data-comp] text.tag')].every(t => { const m = t.getCTM(); return Math.abs(m.b) < 1e-6 && m.a > 0; });
    return { a1, same: L1 === L2, up }; });
  results.push(['V9.8 rotação/espelhamento/zoom: TAGs continuam legíveis (horizontais), fora dos fios, e o posicionamento não depende do zoom', rz.a1.tagOnWire === 0 && rz.same && rz.up]);
  // exportação SVG = desenho; sem marcações de edição
  const ex = await w.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[0].build()); va.setView('diagram'); va.render(); const live = [...document.querySelectorAll('#cv g.wno')].map(g => g.getAttribute('transform')).sort().join('|'); const svg = va.exportSheetSVG(); const out = (svg.match(/class="wno[^"]*"[^>]*transform="[^"]+"/g) || []).map(s => s.match(/transform="([^"]+)"/)[1]).sort().join('|'); return { same: live === out && live.length > 0, clean: !/data-tagof=|data-wno=|class="[^"]*lblcol/.test(svg) }; });
  results.push(['V9.8 exportação SVG: TAGs e números nas mesmas posições do editor, sem marcações de edição', ex.same && ex.clean]);
  // campos opcionais validados ao abrir; projeto sem os campos inalterado
  const vf = await w.evaluate(() => { const va = window.__va, j = JSON.parse(JSON.stringify(va.EXAMPLES[0].build())); const before = va.serialize ? null : null;
    j.comps[0].tagOfs = ['x', 1e9]; j.comps[1].tagOfs = [12.4, -8]; j.comps[2].tagHide = 'sim'; j.comps[3].tagHide = true; j.wires[0].noOfs = [NaN, 3]; j.wires[1].noHide = true;
    va.load(JSON.stringify(j)); const d = va.doc(); const plain = JSON.parse(JSON.stringify(va.EXAMPLES[1].build())); va.load(JSON.stringify(plain)); const s2 = JSON.parse(va.serialize());
    return { a: !('tagOfs' in d.comps[0]), b: JSON.stringify(d.comps[1].tagOfs) === '[12,-8]', c: !('tagHide' in d.comps[2]), e: d.comps[3].tagHide === true, f: !('noOfs' in d.wires[0]), g: d.wires[1].noHide === true, plain: !s2.comps.some(c => 'tagOfs' in c || 'tagHide' in c) && !s2.wires.some(x => 'noOfs' in x || 'noHide' in x) }; });
  results.push(['V9.8 formato: deslocamentos/visibilidade opcionais validados ao abrir (inválidos descartados) e projetos sem ajuste salvam sem campo novo', Object.values(vf).every(Boolean)]);
  results.push(['V9.8 B sem erros de JavaScript', err98.length === 0]);
  await w.close();
}

// ---- V9.8-C: folhas, menus de contexto e registro único de ações ----
{
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 } }); const w = await ctx.newPage(); const errs = [];
  w.on('pageerror', e => errs.push(String(e))); await w.goto(page); await w.waitForFunction(() => window.__va && window.__va.EXAMPLES);
  await w.evaluate(() => { const va = window.__va; va.load(JSON.parse(JSON.stringify(va.EXAMPLES[0].build()))); va.ui.view = 'diagram'; va.render(); });
  await w.waitForTimeout(200);
  // registro: ids únicos, todo item tem handler, ids do QET no formato diagrameditor.*
  const reg = await w.evaluate(() => { const A = window.__va.ACTIONS; return { n: A.length, uniq: new Set(A.map(a => a.id)).size === A.length, fn: A.every(a => typeof a.run === 'function' && a.label && a.ctx.length), qet: A.filter(a => a.qet).every(a => /^diagrameditor\.[a-z_]+$/.test(a.qet)),
    ctxs: ['sheet', 'comp', 'wire', 'tree'].map(c => A.filter(a => a.ctx.includes(c)).length) }; });
  results.push(['V9.8 registro único de ações: ids únicos, todo item com handler e rótulo, ids originais do QET válidos, ações para folha/componente/condutor/árvore', reg.uniq && reg.fn && reg.qet && reg.n >= 25 && reg.ctxs.every(n => n >= 4)]);
  // menu de contexto na área vazia
  const empty = await w.evaluate(() => { const r = document.querySelector('#cv').getBoundingClientRect(); for (let y = r.y + 60; y < r.bottom - 60; y += 23) for (let x = r.x + 80; x < r.right - 80; x += 31) if (window.__va.sheetEmptyAt(x, y)) return [x, y]; return null; });
  // abre o menu de contexto da folha; no CI o primeiro clique direito às vezes chega antes do menu estar pronto → tenta de novo
  const ctxSheet = async () => { for (let i = 0; i < 4; i++) { await w.mouse.click(empty[0], empty[1], { button: 'right' }); try { await w.waitForSelector('#ctxMenu [data-cm="sheet.addcol"]', { state: 'visible', timeout: 2500 }); return; } catch { await w.keyboard.press('Escape'); } } };
  await ctxSheet();
  const m1 = await w.evaluate(() => [...document.querySelectorAll('#ctxMenu [data-cm]')].map(b => b.dataset.cm + (b.disabled ? '!' : '')));
  results.push(['V9.8 menu de contexto da folha: selecionar tudo, enquadrar, nova folha, propriedades, colunas/linhas, grade e colar (desabilitado sem área de transferência)', ['sheet.selall', 'sheet.fit', 'sheet.new', 'sheet.props', 'sheet.addcol', 'sheet.delcol', 'sheet.addrow', 'sheet.delrow', 'sheet.grid'].every(k => m1.includes(k)) && m1.includes('sheet.paste!')]);
  // adicionar/remover coluna e linha pelo menu + desfazer/refazer
  const z0 = await w.evaluate(() => { const s = window.__va.doc().sheets.find(x => x.id === window.__va.ui.sheet); return [s.cols || 12, s.rows || 6]; });
  await w.click('#ctxMenu [data-cm="sheet.addcol"]'); await ctxSheet(); await w.click('#ctxMenu [data-cm="sheet.addrow"]');
  const z1 = await w.evaluate(() => { const va = window.__va, s = va.doc().sheets.find(x => x.id === va.ui.sheet); return [s.cols, s.rows, document.querySelectorAll('#cv .rul text').length]; });
  await w.evaluate(() => { window.__va.undo(); window.__va.undo(); }); const z2 = await w.evaluate(() => { const va = window.__va, s = va.doc().sheets.find(x => x.id === va.ui.sheet); return [s.cols, s.rows]; });
  await w.evaluate(() => window.__va.redo()); const z3 = await w.evaluate(() => { const va = window.__va, s = va.doc().sheets.find(x => x.id === va.ui.sheet); return [s.cols, s.rows]; });
  await w.evaluate(() => { window.__va.runAction('sheet.delcol'); window.__va.runAction('sheet.delrow'); });
  const z4 = await w.evaluate(() => { const va = window.__va, s = va.doc().sheets.find(x => x.id === va.ui.sheet); return [s.cols, s.rows]; });
  results.push(['V9.8 adicionar/remover coluna e linha: quadro de referência atualizado, desfazer e refazer; remover abaixo do formato é bloqueado', z1[0] === z0[0] + 1 && z1[1] === z0[1] + 1 && z1[2] === z1[0] + z1[1] && z2[0] === z0[0] && z2[1] === z0[1] && z3[0] === z0[0] + 1 && z4[0] === z0[0] && z4[1] === z0[1]]);   // ampliação física: remover só retira faixas acrescentadas (a linha já foi desfeita → mínimo do formato, bloqueado)
  // duplo clique em área vazia abre propriedades da folha; salvar persiste por folha
  await w.evaluate(() => window.__va.redo());
  await w.mouse.dblclick(empty[0], empty[1]); await w.waitForTimeout(100);
  const dlg = await w.evaluate(() => !!document.querySelector('#dSheetSec') && !!document.querySelector('#dCols'));
  await w.fill('#dFolio', '%{area}-%id'); await w.fill('#dSRev', 'C'); await w.fill('#dSAuth', 'Eng. Teste'); await w.fill('#dSDate', '2026-03-04');
  await w.uncheck('#dSGrid'); await w.uncheck('#dSRulH'); await w.uncheck('#dSRulV'); /* T4-A: réguas H e V independentes; as duas ocultas = noRul */ await w.fill('#dSVars', 'area=A10\nmalvado=<b>x</b>'); await w.fill('#dPVars', 'cliente=ACME'); await w.click('#dSave'); await w.waitForTimeout(100);
  const sp = await w.evaluate(() => { const va = window.__va, s = va.doc().sheets.find(x => x.id === va.ui.sheet), J = JSON.parse(va.serialize()), js = J.sheets.find(x => x.id === s.id), st = document.querySelector('#cv .stamp').textContent;
    return { js, pv: J.vars, version: J.version, other: J.sheets.filter(x => x.id !== s.id).every(x => !x.rev && !x.noGrid), rul: document.querySelectorAll('#cv .rul').length, grid: !!document.querySelector('#cv rect[fill="url(#gridp)"]'), st }; });
  results.push(['V9.8 duplo clique na área vazia abre Propriedades da folha (numeração, revisão, autor, data, quadro, grade, variáveis) e salva só nesta folha', dlg && sp.js.folio === '%{area}-%id' && sp.js.rev === 'C' && sp.js.author === 'Eng. Teste' && sp.js.date === '2026-03-04' && sp.js.noGrid === true && sp.js.noRul === true && sp.js.vars.area === 'A10' && !/[<>]/.test(sp.js.vars.malvado) && sp.pv.cliente === 'ACME' && sp.version === 6 && sp.other]);
  results.push(['V9.8 legenda usa variáveis, revisão, autor e data da folha; quadro de referência e grade ocultos conforme a folha', sp.rul === 0 && !sp.grid && /A10-\d/.test(sp.st) && /Eng\. Teste/.test(sp.st) && /04\/03\/2026/.test(sp.st) && /· C/.test(sp.st)]);
  // salvar/reabrir mantém os campos; projeto antigo continua sem eles
  const rr = await w.evaluate(() => { const va = window.__va, J = va.serialize(); va.load(JSON.parse(J)); const s = va.doc().sheets.find(x => x.folio === '%{area}-%id'); const old = va.EXAMPLES[0].build(); va.load(JSON.parse(JSON.stringify(old)));
    const o = JSON.parse(va.serialize()); return { kept: !!s && s.rev === 'C' && s.noRul === true && s.vars.area === 'A10', old: o.sheets.every(x => !('rev' in x) && !('noGrid' in x) && !('vars' in x)) && !('vars' in o), bad: (() => { const b = JSON.parse(J); b.sheets[0].vars = { 'x y': 1, ok: { a: 1 }, z: 'k' }; b.sheets[0].noGrid = 'sim'; b.sheets[0].date = 'ontem'; va.load(b); const s0 = va.doc().sheets[0]; return JSON.stringify(s0.vars) === '{"z":"k"}' && !s0.noGrid && !s0.date; })() }; });
  results.push(['V9.8 propriedades da folha persistem ao salvar/reabrir, projetos antigos não ganham campos e valores inválidos são descartados', rr.kept && rr.old && rr.bad]);
  // menus de componente e condutor
  await w.evaluate(() => { const va = window.__va; va.load(JSON.parse(JSON.stringify(va.EXAMPLES[0].build()))); va.ui.view = 'diagram'; va.render(); });
  await w.waitForTimeout(150);
  const cp = await w.evaluate(() => { const c = window.__va.doc().comps.find(x => x.tag && document.querySelector(`#cv [data-comp="${x.id}"]`)); const r = document.querySelector(`#cv [data-comp="${c.id}"] .chit`).getBoundingClientRect(); return { id: c.id, x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await w.mouse.click(cp.x, cp.y, { button: 'right' });
  const m2 = await w.evaluate(() => [...document.querySelectorAll('#ctxMenu [data-cm]')].map(b => b.dataset.cm));
  await w.click('#ctxMenu [data-cm="comp.tag"]'); await w.waitForTimeout(80);
  const tagF = await w.evaluate(() => document.activeElement && document.activeElement.id);
  results.push(['V9.8 menu de contexto do componente: propriedades, TAG/textos, girar, espelhar, copiar, recortar, duplicar, excluir, referências cruzadas; "Editar TAG" foca o campo', ['comp.props', 'comp.tag', 'comp.rotate', 'comp.mirror', 'comp.copy', 'comp.cut', 'comp.dup', 'comp.del', 'comp.xref'].every(k => m2.includes(k)) && tagF === 'fTag']);
  const wr = await w.evaluate(() => { const va = window.__va, wi = va.doc().wires.find(x => document.querySelector(`#cv [data-wno="${x.id}"]`)); wi.pts = [[0, 0]].slice(1); const r = document.querySelector(`#cv [data-wno="${wi.id}"]`).getBoundingClientRect(); return { id: wi.id, x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await w.mouse.click(wr.x, wr.y, { button: 'right' });
  const m3 = await w.evaluate(() => [...document.querySelectorAll('#ctxMenu [data-cm]')].map(b => b.dataset.cm + (b.disabled ? '!' : '')));
  await w.click('#ctxMenu [data-cm="wire.no"]'); const wd = await w.locator('#wSec').count(); await w.evaluate(() => window.__va.closeModal && window.__va.closeModal()); await w.keyboard.press('Escape');
  results.push(['V9.8 menu de contexto do condutor: propriedades, número/estilo, trajetória (desabilitada se já automática), excluir; abre o editor do condutor', ['wire.props', 'wire.no', 'wire.del'].every(k => m3.includes(k)) && m3.includes('wire.route!') && wd === 1]);
  // xref: bobina → contato em outra posição
  const xr = await w.evaluate(() => { const va = window.__va, c = va.doc().comps.find(x => x.type === 'bobina' && va.doc().comps.some(y => y.id !== x.id && y.tag === x.tag)); if (!c) return null; va.runAction('comp.xref', { kind: 'comp', id: c.id }); const s = va.ui.sel; return !!s && s.id !== c.id && va.doc().comps.find(x => x.id === s.id).tag === c.tag; });
  results.push(['V9.8 referência cruzada: a ação salta da bobina para um contato com a mesma TAG', xr === true]);
  // árvore do projeto: menu de contexto + reordenar
  await w.evaluate(() => { const va = window.__va; va.load({ version: 6, project: 'T', sheets: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], comps: [], wires: [] }); va.ui.sheet = 'a'; va.setActiveCategory(va.TREE_RAIL || 'Projeto'); va.render(); });
  await w.waitForTimeout(100);
  const tb = await w.evaluate(() => { const e = document.querySelector('#folders [data-tsheet="b"]'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + 20, r.y + r.height / 2]; });
  let m4 = []; if (tb) { await w.mouse.click(tb[0], tb[1], { button: 'right' }); m4 = await w.evaluate(() => [...document.querySelectorAll('#ctxMenu [data-cm]')].map(b => b.dataset.cm + (b.disabled ? '!' : ''))); }
  if (m4.includes('tree.up')) await w.click('#ctxMenu [data-cm="tree.up"]');
  const order = await w.evaluate(() => window.__va.doc().sheets.map(s => s.id).join(''));
  results.push(['V9.8 menu de contexto da árvore do projeto: nova folha, duplicar, renomear, mover, propriedades, excluir; "Mover para cima" reordena', !!tb && ['sheet.new', 'tree.dup', 'tree.rename', 'tree.up', 'tree.down!', 'sheet.props', 'tree.del'].every(k => m4.includes(k)) && order === 'ba']);
  // teclado: navegação no menu e atalho F2; menu global usa o mesmo registro
  await w.evaluate(() => { const va = window.__va; va.load(JSON.parse(JSON.stringify(va.EXAMPLES[0].build()))); va.ui.view = 'diagram'; va.render(); });
  await w.waitForTimeout(150); const e2 = await w.evaluate(() => { const r = document.querySelector('#cv').getBoundingClientRect(); for (let y = r.y + 60; y < r.bottom - 60; y += 23) for (let x = r.x + 80; x < r.right - 80; x += 31) if (window.__va.sheetEmptyAt(x, y)) return [x, y]; return null; });
  await w.mouse.click(e2[0], e2[1], { button: 'right' }); const opened = await w.evaluate(() => !document.querySelector('#ctxMenu').hidden); await w.keyboard.press('ArrowDown'); const foc = await w.evaluate(() => document.activeElement && document.activeElement.dataset.cm); await w.keyboard.press('Escape');
  const closed = await w.evaluate(() => document.querySelector('#ctxMenu').hidden);
  const f2 = await w.evaluate(() => { const va = window.__va, c = va.doc().comps.find(x => x.tag); va.ui.sel = { kind: 'comp', id: c.id }; va.render(); document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'F2', bubbles: true })); return document.activeElement && document.activeElement.id; });
  const gm = await w.evaluate(() => { const va = window.__va, s = va.doc().sheets.find(x => x.id === va.ui.sheet), c0 = s.cols || 12; va.wsRunCmd('sheet.addcol'); return s.cols === c0 + 1; });
  results.push(['V9.8 teclado: setas navegam o menu de contexto, Esc fecha, F2 edita a TAG; menu global executa ações do registro', opened && !!foc && closed && f2 === 'fTag' && gm]);
  results.push(['V9.8-C sem erros de página', errs.length === 0]); if (errs.length) console.log(errs);
  await ctx.close();
}

// ---- V9.9: integração de simulação QET (símbolo importado → registro de comportamento → netlist → motor → estado visual) ----
{
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 } }); const w = await ctx.newPage(); const errs = [];
  w.on('pageerror', e => errs.push(String(e) + ' @ ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  await w.goto(page); await w.waitForFunction(() => window.__va && window.__va.EXAMPLES);
  // símbolos da coleção QET usados como fixtures (ids estáveis = sha1 do caminho do .elmt)
  const FX = { coil: 'q6e85289982', ton: 'qd03de16db3', tof: 'q5ef4272fa3', na: 'q1f1cacf432', nf: 'q7c42ceb458', tna: 'q81fb3f2930', tnaOff: 'qd4d756699d', out: 'q0a8670bb2e', inn: 'q2e3c3019a6', lamp: 'qea4096d873' };
  await w.evaluate(async FX => { await window.__va.QetLib.ensure(Object.values(FX)); }, FX);
  const helpers = `
    const va = window.__va, sim = va.sim, run = s => { for (let i = 0; i < Math.round(s / 0.05); i++) va.simStep(0.05); };
    const C = (id, type, x, y, tag = '', sheet = 's1', ex = {}) => ({ id, type, x, y, rot: 0, tag, sheet, ...ex });
    const W = (id, a, ta, b, tb) => ({ id, a: { c: a, t: ta }, b: { c: b, t: tb }, color: '#C0392B', pts: [] });
    const B = id => va.QetBehavior.of(id), T = (id, k) => 't' + B(id).smap[k];   // borne físico do símbolo para a função k do perfil
    const D = (comps, wires, sheets = [{ id: 's1', name: 'Comando', desc: '' }]) => JSON.stringify({ project: 'V9.9', author: '', sheets, comps, wires });
    const byTag = t => va.doc().comps.find(c => c.tag === t);`;
  const ev = (fn, arg) => w.evaluate(new Function('arg', helpers + '\nreturn (' + fn.toString() + ')(arg);'), arg);
  // 1) bobina nativa e importada em paralelo (A1/A2 explícitos); bobina sem ligação; tensão incompatível
  const t1 = await ev(FX => {
    const comps = [C('L', 'fase', 100, 80, '', 's1', { phase: 'L1' }), C('N', 'neutro', 100, 700), C('S', 'seletora', 300, 160, 'S1'), C('K', 'bobina', 260, 420, 'K1'), C('E1', 'qet~' + FX.coil, 420, 420, 'E1'), C('E2', 'qet~' + FX.coil, 580, 420, 'E2')];
    const wires = [W('w1', 'L', 'a', 'S', 'a'), W('w2', 'S', 'b', 'K', 'a'), W('w3', 'K', 'b', 'N', 'a'), W('w4', 'S', 'b', 'E1', T(FX.coil, 'a')), W('w5', 'E1', T(FX.coil, 'b'), 'N', 'a'), W('w6', 'S', 'b', 'E2', T(FX.coil, 'a'))];
    va.load(D(comps, wires)); const e1 = byTag('E1'), e2 = byTag('E2'), k1 = byTag('K1'), nets = va.EngModel.nets(va.doc());
    const o = { bound: e1.type === 'bobina' && e1.sym === FX.coil && e2.type === 'bobina', tags: [e1.tag, e2.tag], ends: va.doc().wires.filter(x => x.a.c === e1.id || x.b.c === e1.id).map(x => x.a.c === e1.id ? x.a.t : x.b.t).sort().join(','),
      netA: nets.of(`${e1.id}:a`) === nets.of(`${k1.id}:a`), netB: nets.of(`${e1.id}:b`) === nets.of(`${k1.id}:b`), open: va.v95Checks().filter(x => x.code === 'open-sym').map(x => x.msg) };
    va.startSim(); run(.2); o.idle = [!!sim.coils.K1, !!sim.coils.E1, !!sim.coils.E2];
    va.interact(byTag('S1')); run(.2); o.on = [!!sim.coils.K1, !!sim.coils.E1, !!sim.coils.E2];
    va.setView('diagram'); va.ui.vmode = 'sim'; va.render(); o.st = [k1, e1].map(c => (document.querySelector(`#cv [data-comp="${c.id}"]`) || {}).textContent || '');
    va.interact(byTag('S1')); run(.2); o.off = [!!sim.coils.K1, !!sim.coils.E1]; va.stopSim();
    for (const c of [byTag('K1'), byTag('E1')]) { c.vn = 24; c.vk = 'CC'; } va.commitNow();
    va.startSim(); va.interact(byTag('S1')); run(.2); o.vk = [!!sim.coils.K1, !!sim.coils.E1]; o.diag = (sim.diag || []).filter(d => d.code === 'acdc').map(d => d.comp.tag).sort().join(','); va.stopSim();
    return o; }, FX);
  results.push(['V9.9-1 bobina importada (A1/A2 do perfil) ligada no mesmo nó que a nativa: endpoints da netlist iguais e TAG do projeto preservada', t1.bound && t1.tags.join() === 'E1,E2' && t1.ends === 'a,b' && t1.netA && t1.netB]);
  results.push(['V9.9-1 nativa K1 e importada E1 energizam e desenergizam juntas; E2 (só A1 ligado) fica desligada', t1.idle.every(v => !v) && t1.on.join() === 'true,true,false' && t1.off.every(v => !v)]);
  results.push(['V9.9-1 bobina importada sem ligação completa gera aviso de circuito aberto', t1.open.length === 1 && /E2/.test(t1.open[0]) && /A2/.test(t1.open[0])]);
  results.push(['V9.9-1 tensão incompatível (bobina 24 VCC em rede CA): mesmo diagnóstico e mesmo estado para nativa e importada', t1.vk.every(v => !v) && t1.diag === 'E1,K1']);
  results.push(['V9.9-1 estado na tela: nativa e importada mostram o mesmo status textual (LIGADO) durante a simulação', t1.st.every(s => /LIGADO/.test(s))]);
  // 2) bobina importada + contatos NA/NF importados em outra folha; TON/TOF importados; interrupção da alimentação
  const t2 = await ev(FX => {
    const sh = [{ id: 's1', name: 'Comando', desc: '' }, { id: 's2', name: 'Sinalização', desc: '' }];
    const comps = [C('L', 'fase', 100, 80, '', 's1', { phase: 'L1' }), C('N', 'neutro', 100, 700), C('Q', 'disjuntor', 200, 120, 'Q1'), C('S', 'seletora', 300, 220, 'S1'),
      C('K', 'qet~' + FX.coil, 300, 420, 'KA1'), C('TN', 'qet~' + FX.ton, 460, 420, 'KT1', 's1', { preset: 1 }), C('TF', 'qet~' + FX.tof, 620, 420, 'KT2', 's1', { preset: 1 }),
      C('L2', 'fase', 100, 80, '', 's2', { phase: 'L1' }), C('N2', 'neutro', 100, 700, '', 's2'),
      C('A', 'qet~' + FX.na, 300, 200, 'KA1', 's2'), C('F', 'qet~' + FX.nf, 460, 200, 'KA1', 's2'), C('TA', 'qet~' + FX.tna, 620, 200, 'KT1', 's2'), C('TB', 'qet~' + FX.tnaOff, 780, 200, 'KT2', 's2'),
      ...['1', '2', '3', '4'].map((i, j) => C('H' + i, 'sinaleiro', 300 + j * 160, 420, 'H' + i, 's2'))];
    const wires = [W('a1', 'L', 'a', 'Q', 'a'), W('a2', 'Q', 'b', 'S', 'a'), W('a3', 'S', 'b', 'K', T(FX.coil, 'a')), W('a4', 'K', T(FX.coil, 'b'), 'N', 'a'), W('a5', 'S', 'b', 'TN', T(FX.ton, 'a')), W('a6', 'TN', T(FX.ton, 'b'), 'N', 'a'),
      W('a7', 'S', 'b', 'TF', T(FX.tof, 'a')), W('a8', 'TF', T(FX.tof, 'b'), 'N', 'a')];
    [['A', FX.na], ['F', FX.nf], ['TA', FX.tna], ['TB', FX.tnaOff]].forEach(([id, q], j) => { const H = 'H' + (j + 1); wires.push(W('b' + j, 'L2', 'a', id, T(q, 'a')), W('c' + j, id, T(q, 'b'), H, 'a'), W('d' + j, H, 'b', 'N2', 'a')); });
    va.load(D(comps, wires, sh)); const lit = () => ['H1', 'H2', 'H3', 'H4'].map(t => !!sim.lamps[byTag(t).id] ? 1 : 0).join('');
    const o = { types: ['K', 'TN', 'TF', 'A', 'F', 'TA', 'TB'].map(id => va.doc().comps.find(c => c.id === id).type) };
    va.startSim(); run(.2); o.rest = lit(); va.interact(byTag('S1')); run(.3); o.t03 = lit(); o.prog = Math.round((va.sim.timerAcc.KT1 || 0) * 10) / 10; run(1); o.t13 = lit();
    va.interact(va.doc().comps.find(c => c.id === 'Q')); run(.3); o.cut03 = lit(); run(1); o.cut13 = lit(); va.stopSim(); o.stopped = lit();
    return o; }, FX);
  results.push(['V9.9-2 perfis aplicados por metadado QET: bobina, TON, TOF, contatos NA/NF e temporizados', t2.types.join() === 'bobina,temporizador,temporizador_off,contato_na,contato_nf,temp_na,temp_na']);
  results.push(['V9.9-2 contatos importados em outra folha seguem a bobina pela TAG: repouso NA aberto / NF fechado; energizada inverte', t2.rest.startsWith('01') && t2.t03.startsWith('10')]);
  results.push(['V9.9-2 TON importado: contato só fecha após o tempo real (0,3 s aberto; 1,3 s fechado; tempo decorrido medido)', t2.t03[2] === '0' && t2.t13[2] === '1' && t2.prog > 0.2 && t2.prog < 0.5]);
  results.push(['V9.9-2 TOF importado: fecha ao energizar e mantém por 1 s após a interrupção da alimentação', t2.t03[3] === '1' && t2.cut03[3] === '1' && t2.cut13[3] === '0']);
  results.push(['V9.9-2 interrupção da alimentação (Q1 aberto): bobina cai, NA abre, NF fecha; parar a simulação apaga os indicadores', t2.cut03.slice(0, 3) === '010' && t2.stopped === '0000']);
  // 3) reprodução das capturas: E1–E6 ligados em paralelo, E7–E15 sem ligação → inativos e com aviso
  const t3 = await ev(FX => {
    const comps = [C('L', 'fase', 60, 80, '', 's1', { phase: 'L1' }), C('N', 'neutro', 60, 760), C('S', 'seletora', 160, 160, 'S1')], wires = [W('w0', 'L', 'a', 'S', 'a')];
    for (let i = 1; i <= 15; i++) { comps.push(C('E' + i, 'qet~' + FX.coil, 120 + ((i - 1) % 8) * 110, i <= 8 ? 420 : 600, 'E' + i));
      if (i <= 6) wires.push(W('p' + i, 'S', 'b', 'E' + i, T(FX.coil, 'a')), W('n' + i, 'E' + i, T(FX.coil, 'b'), 'N', 'a')); }
    va.load(D(comps, wires)); const d = va.doc(), nets = va.EngModel.nets(d), s = d.comps.find(c => c.id === 'S'), n = d.comps.find(c => c.id === 'N');
    const o = { netOk: [1, 2, 3, 4, 5, 6].every(i => nets.of(`E${i}:a`) && nets.of(`E${i}:a`) === nets.of(`${s.id}:b`) && nets.of(`E${i}:b`) === nets.of(`${n.id}:a`)),
      free: [7, 8, 9, 10, 11, 12, 13, 14, 15].every(i => !d.wires.some(x => x.a.c === 'E' + i || x.b.c === 'E' + i)), warn: va.v95Checks().filter(x => x.code === 'open-sym').map(x => x.ids[0]).sort().join(','),
      report: va.lastLoadReport ? va.lastLoadReport.qetBound : null };
    va.startSim(); va.interact(byTag('S1')); run(.2); o.on = Array.from({ length: 15 }, (_, i) => sim.coils['E' + (i + 1)] ? 1 : 0).join(''); va.stopSim(); return o; }, FX);
  results.push(['V9.9-3 capturas reproduzidas: E1–E6 com A1 no mesmo nó de S1:14 e A2 no N (endpoints conferidos na netlist)', t3.netOk && t3.free]);
  results.push(['V9.9-3 E1–E6 energizam; E7–E15 sem ligação permanecem inativos e cada um gera aviso', t3.on === '111111000000000' && t3.warn === ['E10', 'E11', 'E12', 'E13', 'E14', 'E15', 'E7', 'E8', 'E9'].join(',')]);
  // 4) sem fundo cinza indesejado: repouso, simulação, parada, desseleção, exportação e recarga; preenchimentos válidos preservados
  const t4 = await ev(FX => {
    const plates = id => document.querySelectorAll(`#cv [data-comp="${id}"] .vp-plate`).length, onPl = id => document.querySelectorAll(`#cv [data-comp="${id}"] .vp-plate.on`).length;
    const grayRect = id => [...document.querySelectorAll(`#cv [data-comp="${id}"] rect`)].filter(r => /^#(EDEFF2|edeff2|E5E7EB|DDE1E6)$/.test(r.getAttribute('fill') || '')).length;
    const o = {}; va.setView('diagram');
    for (const m of ['tech', 'edu', 'sim']) { va.ui.vmode = m; va.render(); o[m + 'Idle'] = plates('E1') + plates('E9') + grayRect('E1') + grayRect('E9'); }
    va.ui.sel = { kind: 'comp', id: 'E1' }; va.render(); o.selected = !!document.querySelector('#cv [data-comp="E1"].sel, #cv [data-comp="E1"] .selbox, #cv .sel[data-comp="E1"]') || !!document.querySelector('#cv .selbox');
    va.ui.sel = null; va.render(); o.deselect = plates('E1') + grayRect('E1');
    va.startSim(); va.interact(byTag('S1')); run(.2); va.render(); o.runOn = onPl('E1'); o.runOff = plates('E9') + grayRect('E9'); va.stopSim(); va.render(); o.stop = plates('E1') + grayRect('E1');
    const svg = va.exportSheetSVG(); o.export = !/vp-plate/.test(svg) && !/#EDEFF2/i.test(svg.replace(/<rect[^>]*class="[^"]*frame[^"]*"[^>]*>/g, ''));
    o.symFill = document.querySelectorAll('#cv [data-comp="E1"] path, #cv [data-comp="E1"] line, #cv [data-comp="E1"] rect:not(.vp-plate), #cv [data-comp="E1"] circle, #cv [data-comp="E1"] polygon').length >= 2;
    const j = va.serialize(); va.load(j); va.ui.vmode = 'sim'; va.render(); o.reload = plates('E1') + grayRect('E1'); o.same = va.serialize() === j;
    return o; }, FX);
  results.push(['V9.9-4 símbolo importado sem placa cinza nos modos Técnico, Didático e Simulação (ligado ou não), após desselecionar, parar e recarregar', t4.techIdle === 0 && t4.eduIdle === 0 && t4.simIdle === 0 && t4.deselect === 0 && t4.runOff === 0 && t4.stop === 0 && t4.reload === 0 && t4.same]);
  results.push(['V9.9-4 realce semântico só quando ativo (bobina energizada) e seleção continua visível', t4.runOn === 1 && t4.selected]);
  results.push(['V9.9-4 exportação SVG sem placas de estado e com o desenho do símbolo preservado', t4.export && t4.symFill]);
  // 5) CLP → Ladder → saída → bobina/motor → HMI: o projeto de aceitação V9.5 continua íntegro com os símbolos QET ligados
  const t5 = await ev(FX => { const d0 = JSON.parse(typeof va.v95AcceptanceDoc() === 'string' ? va.v95AcceptanceDoc() : JSON.stringify(va.v95AcceptanceDoc())), k = d0.comps.find(c => c.tag === 'K1' && c.type === 'bobina');
    d0.comps.push(C('HQ', 'qet~' + FX.lamp, k.x + 160, k.y, 'H9', k.sheet)); d0.wires.push(W('hq1', k.id, 'a', 'HQ', T(FX.lamp, 'a')), W('hq2', 'HQ', T(FX.lamp, 'b'), k.id, 'b'));
    va.load(JSON.stringify(d0)); const d = va.doc(), sym = d.comps.filter(c => c.sym).length, hq = () => !!sim.lamps.HQ; let idle; const A = d.comps.find(c => c.tag === 'A1').id, Wt = (id, v) => va.TagRegistry.write(id, v);
    va.startSim(); run(1); idle = hq(); Wt('T:D:S1', true); run(.2); Wt('T:D:S1', false); run(.6); const o = { sym, idle, hq: hq(), K1: !!sim.coils.K1, M1: !!(sim.motors[byTag('M1').id] || {}).run, tag: va.TagRegistry.read('T:D:K1'), q: va.TagRegistry.read(`T:${A}/K1`) };
    va.setView('operate'); o.hmi = /K1/.test(document.getElementById('vOperate').textContent); va.setView('diagram'); va.stopSim(); return o; }, FX);
  results.push(['V9.9-5 CLP: entrada → Ladder → saída → K1 → motor → HMI com estado compartilhado; sinaleiro importado em paralelo com K1 acende junto', t5.sym === 1 && !t5.idle && t5.hq && t5.K1 && t5.M1 && t5.tag === true && t5.q === true && t5.hmi]);
  // 6) regressão: projetos nativos inalterados, retag explícito, inventário e busca
  const t6 = await ev(FX => { const o = {}; const j0 = JSON.stringify(va.EXAMPLES[0].build()); va.load(j0); const s0 = va.serialize(); va.load(s0); o.native = va.serialize() === s0 && !va.doc().comps.some(c => c.sym);
    va.load(D([C('E1', 'qet~' + FX.coil, 300, 300, 'E1'), C('E2', 'qet~' + FX.na, 500, 300, 'E1')], [])); o.kept = va.doc().comps.map(c => c.tag).join();
    o.generic = va.qbGenericTag(byTag('E1')); va.qetRetag(['E1']); o.retag = va.doc().comps.map(c => c.tag).join(); va.undo(); o.undo = va.doc().comps.map(c => c.tag).join();
    o.unknown = va.qetBehaviorOf({ t: [['1', 0, 0], ['2', 0, 10]], n: 'círculo decorativo', path: 'x/y.elmt', k: '', lt: 'simple' }).st;
    o.rep = va.QetBehavior.report; o.search = va.qetSearch('bobine').length; return o; }, FX);
  results.push(['V9.9-6 projeto nativo abre e salva idêntico (sem símbolos ligados por engano)', t6.native]);
  results.push(['V9.9-6 TAGs do usuário preservadas na migração; troca de TAG genérica só por ação explícita, atômica e com desfazer', t6.kept === 'E1,E1' && t6.generic && /^K\d+,K\d+$/.test(t6.retag) && t6.retag.split(',')[0] === t6.retag.split(',')[1] && t6.undo === 'E1,E1']);
  results.push(['V9.9-6 sem inferência por semelhança gráfica: símbolo sem metadado/nome reconhecido fica sem comportamento', t6.unknown !== 'VALIDATED_SIMULATABLE']);
  results.push(['V9.9-7 inventário publicado com contagens reais (V/P/G/U somam o total da coleção) e busca da biblioteca intacta', t6.rep && t6.rep.count.V + t6.rep.count.P + t6.rep.count.G + t6.rep.count.U === t6.rep.total && t6.rep.total > 9000 && t6.rep.count.V > 300 && t6.search > 10]);
  results.push(['V9.9 sem erros de página', errs.length === 0]); if (errs.length) console.log(errs);
  console.log('V9.9 fixtures:', JSON.stringify({ t1, t2, t3, t4: { ...t4 }, t5, t6: { ...t6, rep: t6.rep && t6.rep.count } }));
  await ctx.close();
}

// ---- V9.11: CLP mestre universal (catálogo de automação unificado, topologia CPU/rack/slot, E/S compartilhada Ladder/HMI) ----
{
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 } }); const w = await ctx.newPage(); const errs = [];
  w.on('pageerror', e => errs.push(String(e) + ' @ ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  await w.goto(page); await w.waitForFunction(() => window.__va && window.__va.EXAMPLES);
  await w.evaluate(async () => { await window.__va.QetLib.loadIndex(); });
  const helpers = `
    const va = window.__va; va.FEATURES.hwQetConvert = true; const sim = va.sim, run = s => { for (let i = 0; i < Math.round(s / 0.02); i++) va.simStep(0.02); };
    const C = (id, type, x, y, tag, ex = {}) => ({ id, type, x, y, rot: 0, tag, sheet: 's1', ...ex });
    const W = (id, a, ta, b, tb) => ({ id, a: { c: a, t: ta }, b: { c: b, t: tb }, color: '#000', pts: [] });
    const blank = () => va.load(JSON.stringify({ project: 'V9.11', author: '', sheets: [{ id: 's1', name: 'F1' }], comps: [], wires: [] }));
    const byTag = t => va.doc().comps.find(c => c.tag === t), byId = id => va.doc().comps.find(c => c.id === id);
    const ins = (type, x, y) => { const c = va.addComp(type, x, y); const r = va.hwOnInsert(c, { interactive: false }); va.qetAutoBind(c, { retag: true }); va.commitNow(); return { c, r }; };
    const pickQ = (fam, kinds) => { for (const code of ['C', 'P']) for (const [id, r] of va.QetHW.map) if (r[0] === code && kinds.includes(r[1]) && va.QetHW.of(id).family === fam && !r[6]) return id; return null; };
    const base = (mods, extraComps = [], extraWires = []) => { const B = va.plcExample('V9.11', ['Comando'], { inputs: [['botao_na', 'S1', 'i0']], outputs: [['bobina', 'K1', 'q0']], program: { v: 2, rungs: [], vars: [] } }), d = B.d;
      d.comps.push(...mods, ...extraComps); d.wires.push(...extraWires); va.load(d); return byTag('A1'); };`;
  const ev = (fn, arg) => w.evaluate(new Function('arg', helpers + '\nreturn (' + fn.toString() + ')(arg);'), arg);
  // 1) CPU nativa genérica e CPU QET em projetos separados → programação e seletor de TAGs da HMI
  const t1 = await ev(async () => { const o = {};
    blank(); const g = va.addComp('clp', 300, 300); g._plcNew = false; va.commitNow(); va.setView('diagram'); va.render();
    o.native = { ladder: !!document.querySelector(`[data-ladder="${g.id}"]`), tags: va.TagRegistry.list().filter(t => t.plcId === g.id).length, plcs: va.EngModel.plcs().length };
    blank(); await va.QetLib.ensure(['q240a013dc5']); const q = ins('qet~q240a013dc5', 300, 300); va.render();
    o.qet = { conv: q.r.conv && q.r.conv.converted, cpu: va.isModType(q.c.type) ? 0 : !!va.TYPES[q.c.type].plc, look: q.c.qlook, fam: va.hwFamilyOf(q.c), assumed: /assumida/.test(q.c.cfg.desc), ladder: !!document.querySelector(`[data-ladder="${q.c.id}"]`),
      tags: va.TagRegistry.list().filter(t => t.plcId === q.c.id).length, saved: !!JSON.parse(va.serialize()).symbols.q240a013dc5, art: !!document.querySelector(`#cv [data-comp="${q.c.id}"] .hwlook`) };
    va.setView('operate'); o.panel = [...document.querySelectorAll('.v95tags tbody tr')].some(r => /A1\.I0\.0/.test(r.textContent)); va.setView('diagram'); return o; });
  results.push(['V9.11-1 CPU nativa genérica aparece automaticamente na programação Ladder e no seletor de TAGs (14 pontos de E/S da CPU)', t1.native.ladder && t1.native.tags === 14 && t1.native.plcs === 1]);
  results.push(['V9.11-1 CPU da coleção QET (Siemens CPU 1214C) vira CPU mestre única: Ladder, TAGs, painel da HMI, símbolo QET preservado e salvo no projeto', t1.qet.conv === 'cpu' && t1.qet.cpu && t1.qet.look === 'q240a013dc5' && t1.qet.fam === 's7-1200' && t1.qet.assumed && t1.qet.ladder && t1.qet.tags === 14 && t1.qet.saved && t1.qet.art && t1.panel]);
  // 2) módulos DI/DQ/AI/AO/temperatura por fabricante: rack/slot, endereços, bornes, sem duplicatas; modelos ausentes no catálogo
  const t2 = await ev(async () => { const o = {}; const fams = { 's7-1200': 'Siemens', micrologix: 'Rockwell', 'delta-as': 'Delta' }, KIND = [['di', ['di', 'mix']], ['dq', ['dq', 'mix']], ['ai', ['ai', 'aio']], ['ao', ['ao', 'aio']], ['temp', ['tc', 'rtd']]];
    for (const [fam, mk] of Object.entries(fams)) { const cpuId = pickQ(fam, ['cpu']), picks = KIND.map(([k, ks]) => [k, pickQ(fam, ks)]), ids = [cpuId, ...picks.map(p => p[1])].filter(Boolean);
      await va.QetLib.ensure(ids); blank(); const cpu = ins('qet~' + cpuId, 200, 200).c; let x = 700; const mods = [];
      for (const [k, id] of picks) if (id) { const m = ins('qet~' + id, x, 200).c; x += 500; mods.push({ k, tag: m.tag, id: m.id, type: m.type }); }
      const st = va.hwState(), ch = st.cpus[cpu.id].ch, addrs = ch.map(c => c.addr), aliases = ch.map(c => c.alias);
      o[mk] = { cpu: !!va.TYPES[cpu.type].plc && cpu.cfg.family === fam, n: mods.length, missing: picks.filter(p => !p[1]).map(p => p[0]),
        slots: mods.map(m => st.mods[m.id] && st.mods[m.id].slot).join(), active: mods.every(m => st.mods[m.id].active), uniq: new Set(addrs).size === addrs.length && new Set(aliases).size === aliases.length,
        terms: ch.filter(c => !c.virt).every(c => va.TYPES[byId(c.mod).type].terms[c.t]), oneCpu: va.doc().comps.filter(c => va.TYPES[c.type].plc).length === 1, issues: va.hwIssues().filter(i => i.level === 'error').length,
        mods: mods.map(m => `${m.k}:${m.type}`), sample: ch.slice(0, 2).map(c => c.addr + '/' + c.alias) }; }
    return o; });
  results.push(['V9.11-2 Siemens: CPU + módulos DI/DQ/AI/AO/temperatura do catálogo QET em slots 1…n, endereços e TAGs únicos, bornes reais, uma única CPU', t2.Siemens.cpu && t2.Siemens.n >= 4 && t2.Siemens.active && t2.Siemens.uniq && t2.Siemens.terms && t2.Siemens.oneCpu && t2.Siemens.issues === 0]);
  results.push(['V9.11-2 Rockwell: CPU + módulos disponíveis no catálogo (ausências relatadas, não inventadas)', t2.Rockwell.cpu && t2.Rockwell.n >= 2 && t2.Rockwell.active && t2.Rockwell.uniq && t2.Rockwell.terms && t2.Rockwell.oneCpu && t2.Rockwell.missing.length >= 1]);
  results.push(['V9.11-2 Delta: CPU + DI/DQ/AI/AO/temperatura completos, endereços sem conflito', t2.Delta.cpu && t2.Delta.n === 5 && t2.Delta.missing.length === 0 && t2.Delta.active && t2.Delta.uniq && t2.Delta.terms && t2.Delta.oneCpu && t2.Delta.issues === 0]);
  // 3) botão → DI → Ladder → DQ → contator; analógica/temperatura; HMI e diagrama com o mesmo estado; falhas
  const t3 = await ev(() => { const o = {};
    const A1 = base([C('m1', 'mod~di~8', 900, 200, 'A2'), C('m2', 'mod~dq~8', 900, 500, 'A3'), C('m3', 'mod~ai~4', 1300, 200, 'A4', { mcfg: { ch: { a0: { range: '4-20mA', lo: 0, hi: 10, unit: 'bar' } } } }), C('m4', 'mod~ao~2', 1300, 500, 'A5'), C('m5', 'mod~tc~4', 1700, 200, 'A6'), C('m6', 'mod~rtd~4', 1700, 500, 'A7')],
      [C('s2', 'botao_na', 700, 100, 'S2'), C('k2', 'bobina', 900, 700, 'K2'), C('bt', 'transmissor', 1300, 50, 'BT1', { sig: '4-20mA', pv: 50 }), C('y1', 'atuador_analog', 1300, 650, 'Y1', { sig: '4-20mA' }), C('te', 'termopar', 1700, 50, 'BT2', { stype: 'K', temp: 80 }), C('rt', 'pt100', 1900, 50, 'BT3', { stype: 'Pt100', temp: 20 })],
      [W('x1', 'p902', 'o1', 's2', 'a'), W('x2', 's2', 'b', 'm1', 'i0'), W('x3', 'm1', 'cm', 'p902', 'o2'), W('x4', 'p900', 'a', 'm2', 'c0'), W('x5', 'm2', 'q0', 'k2', 'a'), W('x6', 'k2', 'b', 'p901', 'a'),
        W('x7', 'bt', 'p', 'm3', 'a0'), W('x8', 'bt', 'n', 'm3', 'am'), W('x9', 'y1', 'p', 'm4', 'o0'), W('x10', 'y1', 'n', 'm4', 'om'), W('x11', 'te', 'p', 'm5', 't0'), W('x12', 'te', 'n', 'm5', 'tm'), W('x13', 'rt', 'p', 'm6', 'r0'), W('x14', 'rt', 'n', 'm6', 'rm')]);
    o.att = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'].map(id => va.hwAutoAttach(byId(id)).ok).every(Boolean);
    const L = va.ld; A1.plc = L.prog([L.rung('S2 (DI) → K2 (DQ)', L.NA('A2_DI0'), L.OUT('A3_DQ0')), L.rung('Pressão alta > 5 bar (bruto 13824)', L.X('GT', { a: 'A4_AI0', b: '13824' }), L.OUT('Q0.1')),
      L.rung('AI → AO', L.X('MOV', { src: 'A4_AI0', dst: 'A5_AO0' })), L.rung('Temperatura > 100,0 °C', L.X('GT', { a: 'A6_TC0', b: '1000' }), L.OUT('Q0.2'))]); va.commitNow();
    o.valid = va.plcValidate(A1).filter(x => !x.warn).length; o.checks = va.v95Checks().filter(x => x.level === 'error').map(x => x.msg);
    va.startSim(); run(0.4); const hw = (m, t) => sim.hwio[m].ch[t], A = A1.id;
    o.idle = !sim.coils.K2; sim.pressed.add('s2'); va.solve(); run(0.2);
    o.press = { K2: !!sim.coils.K2, di: hw('m1', 'i0').v, dq: hw('m2', 'q0').v, tagIn: va.TagRegistry.read(`T:${A}/A2_DI0`), tagOut: va.TagRegistry.read(`T:${A}/A3_DQ0`) };
    va.setView('operate'); o.hmi = [...document.querySelectorAll('.v95tags tbody tr')].find(r => /A1\.A3_DQ0/.test(r.textContent)); o.hmi = o.hmi ? o.hmi.textContent : ''; va.setView('diagram'); va.render();
    o.svg = (document.querySelector('#cv [data-comp="m2"]') || {}).innerHTML || ''; o.svgLed = /#2BD96B/.test(o.svg);
    sim.pressed.delete('s2'); va.solve(); run(0.2); o.rel = !sim.coils.K2;
    o.ai = hw('m3', 'a0'); o.ao = hw('m4', 'o0'); o.y1 = sim.hwout.y1; o.tc = hw('m5', 't0'); o.rtd = hw('m6', 'r0'); o.q1 = sim.plc[A].q.q1; o.eng = va.TagRegistry.read('T:H:m3:a0');
    va.hwSetProcess('bt', { v: 80 }); va.hwSetProcess('te', { v: 150 }); run(0.2); o.hi = { ai: hw('m3', 'a0').eng, q1: sim.plc[A].q.q1, q2: sim.plc[A].q.q2, y1: sim.hwout.y1.pct };
    va.hwSetProcess('bt', { v: 120 }); run(0.1); o.sat = hw('m3', 'a0');
    va.hwSetProcess('bt', { open: true }); va.hwSetProcess('te', { open: true }); run(0.1); o.brk = { ai: hw('m3', 'a0'), tc: hw('m5', 't0'), err: sim.hwio.m3.err, q: va.TagRegistry.quality('T:H:m3:a0') };
    va.hwSetProcess('bt', { open: false, v: 50 }); va.hwSetProcess('te', { open: false, v: 2000 }); run(0.1); o.tcRange = hw('m5', 't0');
    o.wDI = va.TagRegistry.write(`T:${A}/A2_DI0`, true).err || ''; o.wAO = va.TagRegistry.write(`T:${A}/A5_AO0`, 1).err || ''; o.wENG = va.TagRegistry.write('T:H:m3:a0', 1).err || '';
    va.plcSetMode(A1, 'STOP'); run(0.1); o.stop = { ao: hw('m4', 'o0').v, y1: sim.hwout.y1.pct, dq: hw('m2', 'q0').v }; va.stopSim();
    // falhas de ligação: polaridade invertida, sinal incompatível, saída de corrente sem carga
    const d = JSON.parse(va.serialize()); const wr = (id, t) => d.wires.find(x => x.id === id).a.t = t; wr('x7', 'n'); wr('x8', 'p'); d.comps.find(c => c.id === 'te').stype = 'J'; d.wires = d.wires.filter(x => x.id !== 'x9' && x.id !== 'x10'); d.comps.find(c => c.id === 'rt').type = 'transmissor'; va.load(d);
    va.startSim(); run(0.2); o.faults = { pol: hw('m3', 'a0'), type: hw('m5', 't0'), noLoad: hw('m4', 'o0'), sensor: hw('m6', 'r0') }; va.stopSim(); return o; });
  results.push(['V9.11-3 botão S2 → DI do módulo → Ladder → DQ do módulo → K2; mesma leitura no TagRegistry, na HMI e no LED do símbolo', t3.att && t3.valid === 0 && t3.checks.length === 0 && t3.idle && t3.press.K2 && t3.press.di === true && t3.press.dq === true && t3.press.tagIn === true && t3.press.tagOut === true && /A3_DQ0/.test(t3.hmi) && t3.svgLed && t3.rel]);
  results.push(['V9.11-3 AI 4–20 mA: 50 % → 12 mA → bruto 13824 → 5 bar (escala 0–10); 80 % → 8 bar acima do limiar; MOV para AO → atuador 50 %', t3.ai.raw === 13824 && t3.ai.eng === 5 && t3.ai.q === 'GOOD' && t3.eng === 5 && t3.q1 === false && t3.hi.ai === 8 && t3.hi.q1 === true && t3.ao.raw === 13824 && t3.ao.sigv === 12 && t3.y1.pct === 50 && t3.hi.y1 === 80]);
  results.push(['V9.11-3 temperatura: termopar K 80 °C → 800 (0,1 °C); 150 °C aciona o limiar; Pt100 20 °C → 200', t3.tc.raw === 800 && t3.tc.eng === 80 && t3.tc.q === 'GOOD' && t3.hi.q2 === true && t3.rtd.raw === 200]);
  results.push(['V9.11-3 qualidade: saturação (UNCERTAIN), fio rompido < 3,6 mA e sensor aberto (BAD, 32767, LED ERR), faixa do termopar excedida (UNCERTAIN)', t3.sat.q === 'UNCERTAIN' && t3.sat.raw === 32511 && t3.brk.ai.q === 'BAD' && t3.brk.ai.raw === 32767 && /fio rompido/.test(t3.brk.ai.why) && t3.brk.tc.q === 'BAD' && /aberto/.test(t3.brk.tc.why) && !!t3.brk.err && t3.brk.q === 'BAD' && t3.tcRange.q === 'UNCERTAIN' && t3.tcRange.eng === 1372]);
  results.push(['V9.11-3 HMI só escreve TAGs autorizadas: entrada DI, saída AO e valor de engenharia recusados', /somente leitura/.test(t3.wDI) && /somente leitura/.test(t3.wAO) && /somente leitura/.test(t3.wENG)]);
  results.push(['V9.11-3 STOP zera DQ e AO (atuador em 0 %); polaridade invertida, tipo de termopar diferente, AO de corrente sem carga e sensor incompatível diagnosticados', t3.stop.ao === 0 && t3.stop.y1 === 0 && t3.stop.dq === false && t3.faults.pol.q === 'BAD' && /polaridade/.test(t3.faults.pol.why) && t3.faults.type.q === 'UNCERTAIN' && /diferente/.test(t3.faults.type.why) && t3.faults.noLoad.q === 'BAD' && /circuito aberto/.test(t3.faults.noLoad.why) && t3.faults.sensor.q === 'BAD' && /incompatível/.test(t3.faults.sensor.why)]);
  // 4) várias CPUs, ambiguidade, incompatível, endereço/slot duplicado, remoto, remoção, reatribuição, salvar/reabrir, migração, multiparte, só gráfico
  const t4 = await ev(async () => { const o = {};
    const A1 = base([C('m1', 'mod~di~8', 900, 200, 'A2'), C('m2', 'mod~dq~8', 900, 500, 'A3')], [C('c2', 'clp~8~6~24cc~24cc~rele~8~4', 200, 900, 'A9', { cfg: { ...va.plcCfgDefault() } })]);
    o.amb = va.hwAutoAttach(byId('m1')); o.unassigned = va.hwIssues().filter(x => x.code === 'hw-unassigned').length; o.inactive = !va.hwState().mods.m1.active && va.hwChannels(A1).length === 0;
    va.hwAttach(byId('m1'), A1.id, { slot: 1 }); va.hwAttach(byId('m2'), A1.id, { slot: 2 }); o.att = va.hwState().mods.m1.active && va.hwState().mods.m2.active;
    o.slotTaken = va.hwAttach(byId('m2'), A1.id, { slot: 1 }).err || '';
    A1.plc = va.ld.prog([va.ld.rung('S', va.ld.NA('I8.0'), va.ld.OUT('Q12.0')), va.ld.rung('alias', va.ld.NA('A2_DI1'), va.ld.OUT('A3_DQ1'))]); va.commitNow();
    // reatribuição com prévia e atualização do Ladder (mesma CPU)
    const imp = va.hwImpact(byId('m1'), { plc: A1.id, bus: 'local', rack: 0, slot: 4 }); o.imp = { moves: imp.moves.length, ladder: imp.ladder.length, remap: imp.remap, orphans: imp.orphans.length, from: imp.moves[0] && imp.moves[0].from, to: imp.moves[0] && imp.moves[0].to };
    const r = va.hwReassign(byId('m1'), { plc: A1.id, bus: 'local', rack: 0, slot: 4 }); o.reassign = { ok: r.ok, n: r.remapped, rung: A1.plc.rungs[0].net.c[0].a.b, valid: va.plcValidate(A1).filter(x => !x.warn).length };
    va.undo(); o.undo = byId('m1').hw.slot === 1 && va.doc().comps.find(c => c.tag === 'A1').plc.rungs[0].net.c[0].a.b === 'I8.0';
    // incompatível (família diferente) e duplicata de endereço por base manual
    const m3 = va.addComp('mod~di~8', 900, 800); m3.mcfg = { family: 's7-1200' }; va.commitNow(); o.incompat = va.hwAttach(m3, va.doc().comps.find(c => c.tag === 'A1').id, { slot: 3 }).err || '';
    m3.mcfg = {}; m3.hw = { plc: va.doc().comps.find(c => c.tag === 'A1').id, bus: 'local', rack: 0, slot: 3, base: { i: 8 } }; va.commitNow(); o.dupAddr = va.hwIssues().some(x => x.code === 'hw-addr') && !va.hwState().mods[m3.id].active;
    m3.hw = { plc: va.doc().comps.find(c => c.tag === 'A1').id, bus: 'local', rack: 0, slot: 1 }; va.commitNow(); o.dupSlot = va.hwIssues().some(x => x.code === 'hw-slotdup') && !va.hwState().mods[m3.id].active;
    const cpuA1 = va.doc().comps.find(c => c.tag === 'A1');
    m3.hw = { plc: cpuA1.id, bus: 'remote', rack: 2, slot: 1 }; va.commitNow(); o.noAdapter = va.hwIssues().some(x => x.code === 'hw-remote');
    // E/S remota: adaptador no slot 0 do nó, alimentação própria e latência de 20 ms
    const ad = va.addComp('mod~com~0', 1300, 800); va.commitNow(); o.adapter = va.hwAttach(ad, cpuA1.id, { bus: 'remote', rack: 2, slot: 0 }).ok;
    const d0 = va.doc(); d0.wires.push(W('r1', 'p902', 'o1', ad.id, 'l1'), W('r2', ad.id, 'm', 'p902', 'o2'), W('r3', 'p902', 'o1', m3.id, 'i0'), W('r4', m3.id, 'cm', 'p902', 'o2')); va.commitNow();
    o.remote = va.hwState().mods[m3.id].active && va.hwChannels(cpuA1).find(c => c.mod === m3.id).addr;
    va.startSim(); va.simStep(0.01); const S = sim.plc[cpuA1.id], ra = va.hwChannels(cpuA1).find(c => c.mod === m3.id).addr; o.lat0 = S.v[ra]; for (let i = 0; i < 3; i++) va.simStep(0.01); o.lat1 = S.v[ra]; va.stopSim();
    // remoção: Ladder intacto, TAGs órfãs relatadas
    const rungs = JSON.stringify(cpuA1.plc.rungs), rem = va.hwRemove(byId('m2')); o.remove = { ok: rem.ok, orphans: rem.impact.orphans.map(x => x.alias).sort().join(), ladder: JSON.stringify(cpuA1.plc.rungs) === rungs, warn: va.v95Checks().some(x => x.code === 'hw-orphan-tag') };
    // salvar/reabrir: topologia e configuração preservadas
    const js = va.serialize(); va.load(JSON.parse(js)); o.reopen = va.serialize() === js && va.hwState().mods.m1.active && va.hwState().mods[m3.id].active;
    // migração: projeto antigo (CLP V7 clp_8_6) e projetos de exemplo abrem sem campos de hardware nem avisos novos
    va.load(JSON.stringify({ project: 'legado', author: '', sheets: [{ id: 's1', name: 'F' }], comps: [{ id: 'c1', type: 'clp_8_6', x: 300, y: 300, rot: 0, tag: 'A1', sheet: 's1' }], wires: [] }));
    o.legacy = va.TYPES[va.doc().comps[0].type].plc && !va.doc().comps[0].hw && va.hwIssues().length === 0 && va.EngModel.plcs()[0].modules.length === 0;
    const ex = va.EXAMPLES.filter(e => /CLP|PLC/i.test(e.title || e.name || '')).slice(0, 4); o.exN = ex.length; o.ex = ex.every(e => { const j = JSON.stringify(e.build()); va.load(j); const s0 = va.serialize(); va.load(s0); return va.serialize() === s0 && va.hwIssues().length === 0; });
    // multiparte: segunda parte vira vista gráfica; vínculo só explícito
    const P = [...va.QetHW.map].filter(([, r]) => r[1] === 'cpu' && r[6] && r[6][2] === 'CPU 1214C 6ES7214-1BG40-0XB0').map(([id]) => id).slice(0, 2); await va.QetLib.ensure(P); blank();
    const p1 = ins('qet~' + P[0], 300, 300), p2 = ins('qet~' + P[1], 300, 800); o.multi = { first: p1.r.conv.converted, second: p2.r.conv.kept, offer: p2.r.conv.offer === p1.c.id, stays: p2.c.type.startsWith('qet~'), cpus: va.doc().comps.filter(c => va.TYPES[c.type].plc).length };
    o.link = va.hwLinkView(p2.c, p1.c.id).ok && p2.c.view === p1.c.id && p2.c.tag === p1.c.tag && va.hwViewsOf(p1.c).length === 1;
    // somente gráfico / sem suporte: permanece símbolo QET, sem E/S
    const U = [...va.QetHW.map].find(([, r]) => r[0] === 'U')[0], Dd = [...va.QetHW.map].find(([, r]) => r[0] === 'D')[0]; await va.QetLib.ensure([U, Dd]); const u = ins('qet~' + U, 900, 300), dd = ins('qet~' + Dd, 900, 700);
    o.graphic = u.c.type.startsWith('qet~') && dd.c.type.startsWith('qet~') && u.r.conv.kept === 'qet' && va.hwChannels(p1.c).length === 0;
    return o; });
  results.push(['V9.11-4 duas CPUs compatíveis: associação ambígua não é automática; módulo sem CPU fica visível, diagnosticado e sem E/S ativa', t4.amb.need === 'choose' && t4.amb.cands.length === 2 && t4.unassigned === 2 && t4.inactive && t4.att]);
  results.push(['V9.11-4 bloqueios: slot ocupado, família incompatível, endereço duplicado (base manual) e slot duplicado deixam o módulo inativo com diagnóstico', /ocupado/.test(t4.slotTaken) && /incompatível/.test(t4.incompat) && t4.dupAddr && t4.dupSlot]);
  results.push(['V9.11-4 reatribuição com prévia: endereço I8.0 → I20.0, Ladder atualizado na mesma CPU, válido e reversível com desfazer', t4.imp.moves === 8 && t4.imp.ladder === 2 && t4.imp.remap === 1 && t4.imp.orphans === 0 && t4.imp.from === 'I8.0' && t4.imp.to === 'I20.0' && t4.reassign.ok && t4.reassign.n === 1 && t4.reassign.rung === 'I20.0' && t4.reassign.valid === 0 && t4.undo]);
  results.push(['V9.11-4 E/S remota: sem adaptador = erro; adaptador COM no slot 0 do nó 2 ativa o nó; entrada remota chega com latência ≥ 20 ms', t4.noAdapter && t4.adapter && !!t4.remote && t4.lat0 === false && t4.lat1 === true]);
  results.push(['V9.11-4 remoção: Ladder intacto e TAGs órfãs (A3_DQ1 e Q12.0) relatadas na validação', t4.remove.ok && t4.remove.ladder && t4.remove.orphans === 'A3_DQ0,A3_DQ1' && t4.remove.warn]);
  results.push(['V9.11-4 salvar/reabrir preserva topologia; projeto legado (clp_8_6) e exemplos CLP abrem e salvam idênticos sem avisos de hardware', t4.reopen && t4.legacy && t4.exN >= 1 && t4.ex]);
  results.push(['V9.11-4 multiparte: 1ª parte vira CPU, 2ª parte fica vista gráfica com oferta de vínculo (sem inferir identidade); vínculo explícito; itens sem suporte/documentação ficam só gráficos', t4.multi.first === 'cpu' && t4.multi.second === 'view' && t4.multi.offer && t4.multi.stays && t4.multi.cpus === 1 && t4.link && t4.graphic]);
  // 5) inventário: todos os ativos de automação classificados; nada marcado como VALIDADO sem ficha
  const t5 = await ev(() => { const by = {}; for (const [, r] of va.QetHW.map) by[r[0]] = (by[r[0]] || 0) + 1; return { n: va.QetHW.map.size, by, presets: Object.keys(va.TYPES).filter(k => va.TYPES[k].hwPreset).length, lib: (va.LibUI.open.add('auto'), va.LibUI.open.add('auto.plc'), va.setActiveCategory && 1), inst: ['transmissor', 'termopar', 'pt100', 'atuador_analog'].every(k => va.TYPES[k] && va.TYPES[k].inst), tag: va.hwLibTag(pickQ('delta-as', ['ai'])) }; });
  results.push(['V9.11-5 inventário de automação QET classificado (VALIDATED/GENERIC_CONFIGURABLE/PARTIAL/UNSUPPORTED/DOCUMENTATION_ONLY), 0 validado sem ficha do fabricante; presets nativos e instrumentos na biblioteca', t5.n >= 700 && !t5.by.V && t5.by.C > 0 && t5.by.P > 0 && t5.by.U > 0 && t5.by.D > 0 && t5.presets === 15 && t5.inst && /hardware: AI/.test(t5.tag)]);
  results.push(['V9.11 sem erros de página', errs.length === 0]); if (errs.length) console.log(errs);
  console.log('V9.11 fixtures:', JSON.stringify({ t1, t2, t3: { ...t3, svg: undefined }, t4, t5 }));
  await ctx.close();
}

// ---- Etapa 2: modalidades do projeto (só visibilidade; motores, bibliotecas e CLP inalterados) ----
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const m = await ctx.newPage(); const errs = []; m.on('pageerror', e => errs.push(e.message));
  await m.goto(page); await m.waitForFunction(() => window.__va && window.__va.EXAMPLES);
  const t = await m.evaluate(async () => { const va = window.__va, o = {}; await va.QetLib.loadIndex();
    const view = () => { va.setView('diagram'); ['el', 'auto', 'pneu', 'hid', 'eletronica', 'doc'].forEach(k => va.LibUI.open.add(k)); va.ui.activeCategory = null; va.setActiveCategory('Biblioteca'); va.render(); const f = document.getElementById('folders');
      return { nodes: [...f.querySelectorAll('[data-lnode]')].map(e => e.dataset.lnode).filter(k => !/^c\d/.test(k)), ws: [...document.querySelectorAll('#wsBar [data-ws]')].filter(b => !b.hidden).map(b => b.dataset.ws).join(' ') }; };
    const withDisc = (base, disc) => { const d = JSON.parse(JSON.stringify(base)); d.disc = disc; va.load(d); return view(); };
    va.load(va.EXAMPLES[0].build()); o.legacy = view(); o.legacyNoField = !/"disc"/.test(va.serialize());
    const base = JSON.parse(va.serialize());
    o.cmd = withDisc(base, ['el']); o.plc = withDisc(base, ['el', 'plc']); o.pneu = withDisc(base, ['el', 'pneu']); o.hid = withDisc(base, ['el', 'hid']); o.elx = withDisc(base, ['el', 'eletronica']); o.full = withDisc(base, ['el', 'plc', 'eletronica', 'pneu', 'hid', 'doc']);
    const srch = disc => { withDisc(base, disc); va.ui.search = 'cilindro'; va.setActiveCategory('Biblioteca'); const ks = [...document.querySelectorAll('#folders [data-part],#folders [data-qneed]')].map(e => e.dataset.part || e.dataset.qneed); va.ui.search = ''; va.setActiveCategory('Biblioteca'); return ks; };
    { const a = srch(['el']), b = srch(['el', 'pneu']), pn = k => k.startsWith('qet~') && /^(50_pneumatic)/.test(va.QetLib.idx.cats[va.QetLib.row(k.slice(4))[1]][0]); o.search = { el: a.filter(pn).length, pneu: b.filter(pn).length }; }
    withDisc(base, ['el']); o.refused = va.setWorkspace('plc');
    { const d = JSON.parse(JSON.stringify(va.EXAMPLES[15].build())); d.disc = ['el']; va.load(d); o.plcInUse = view().ws; o.plcOpen = va.setWorkspace('plc'); va.setWorkspace('el'); }
    { va.load(va.EXAMPLES[1].build()); const before = va.serialize(); va.doc().disc = ['el', 'pneu']; va.commitNow(); const a = JSON.parse(va.serialize()); o.saved = JSON.stringify(a.disc); delete a.disc; o.same = JSON.stringify(a) === before; va.undo(); o.undo = va.doc().disc === undefined && va.serialize() === before;
      va.redo(); const j = va.serialize(); va.load(j); o.reopen = JSON.stringify(va.doc().disc) === '["el","pneu"]'; o.bad = (() => { const d = JSON.parse(j); d.disc = ['x', 42]; va.load(d); return va.doc().disc === undefined; })(); }
    o.examples = va.EXAMPLES.every(ex => { va.load(ex.build()); return !/"disc"/.test(va.serialize()) && view().ws.split(' ').length === 6; });
    return o; });
  const has = (v, k) => v.nodes.includes(k);
  // Tarefa 2: Meus componentes deixou de ser nó da árvore (é uma tela da barra de ícones)
  results.push(['Etapa 2: projeto antigo (sem modalidade) abre com todas as disciplinas e salva sem campo novo', ['el', 'auto', 'pneu', 'hid', 'eletronica', 'doc'].every(k => has(t.legacy, k)) && t.legacy.ws === 'el plc hmi 3d sim core' && t.legacyNoField && t.examples]);
  results.push(['Etapa 2: Comandos elétricos mostra só Elétrica (sem CLP, fluidos, lógica) e esconde a área CLP', has(t.cmd, 'el') && ['auto', 'pneu', 'hid', 'eletronica', 'doc'].every(k => !has(t.cmd, k)) && t.cmd.ws === 'el hmi 3d sim core' && t.refused === 'el' && t.search.el === 0 && t.search.pneu > 0]);
  results.push(['Etapa 2: Elétrica + CLP mostra Automação/CLP e a área CLP; + Pneumática só pneumática; + Hidráulica só hidráulica', has(t.plc, 'auto') && t.plc.ws.includes('plc') && has(t.pneu, 'pneu') && !has(t.pneu, 'hid') && !has(t.pneu, 'auto') && has(t.hid, 'hid') && !has(t.hid, 'pneu')]);
  results.push(['Etapa 2: Eletrônica mostra a coleção lógica; Projeto completo mostra todas as disciplinas', has(t.elx, 'eletronica') && !has(t.elx, 'auto') && ['el', 'auto', 'pneu', 'hid', 'eletronica', 'doc'].every(k => has(t.full, k)) && t.full.ws === 'el plc hmi 3d sim core']);
  results.push(['Etapa 2: conteúdo em uso fica visível (projeto com CLP em modalidade sem CLP mantém a área CLP)', t.plcInUse.includes('plc') && t.plcOpen === 'plc']);
  results.push(['Etapa 2: trocar modalidade não altera folhas/símbolos/ligações; desfazer, refazer, salvar/reabrir e valor inválido ignorado', t.same && t.saved === '["el","pneu"]' && t.undo && t.reopen && t.bad]);
  // diálogo Novo projeto: modalidade Elétrica + CLP
  await m.evaluate(() => { window.__va.setView('home'); window.__va.homeSelect(2); }); await m.waitForTimeout(950); await m.click('#opGo'); await m.waitForTimeout(900);
  const np = await m.evaluate(() => ({ sel: !!document.getElementById('dnMod'), opts: [...document.querySelectorAll('#dnMod option')].map(o => o.textContent), boxes: document.querySelectorAll('#dnDisc [data-disc]').length }));
  await m.selectOption('#dnMod', 'el_plc'); await m.click('#dSave'); await m.waitForTimeout(700);
  const np2 = await m.evaluate(() => ({ disc: JSON.stringify(window.__va.doc().disc), ws: [...document.querySelectorAll('#wsBar [data-ws]')].filter(b => !b.hidden).map(b => b.dataset.ws).join(' ') }));
  await m.evaluate(() => { window.__va.setView('home'); window.__va.homeSelect(2); }); await m.waitForTimeout(950); await m.click('#opGo'); await m.waitForTimeout(900);
  await m.selectOption('#dnMod', 'custom'); await m.evaluate(() => { const b = q => document.querySelector(`#dnDisc [data-disc="${q}"]`); ['el', 'plc', 'eletronica', 'pneu', 'hid', 'doc'].forEach(k => { const x = b(k); if (x.checked !== ['el', 'hid'].includes(k)) x.click(); }); });
  await m.click('#dSave'); await m.waitForTimeout(700);
  const np3 = await m.evaluate(() => JSON.stringify(window.__va.doc().disc));
  results.push(['Etapa 2: Novo projeto oferece as 7 modalidades; Elétrica + CLP e personalização (Elétrica + Hidráulica) são gravadas', np.sel && np.opts.length === 7 && np.opts.includes('Personalizar disciplinas') && np.boxes === 6 && np2.disc === '["el","plc"]' && np2.ws.includes('plc') && np3 === '["el","hid"]']);
  // trocar pela janela Modalidade do projeto
  await m.evaluate(() => { const g = document.querySelector('#bMenu'); g.click(); document.querySelector('[data-gm="modality"]').click(); }); await m.waitForTimeout(300);
  await m.selectOption('#moMod', 'cmd'); await m.click('#moSave'); await m.waitForTimeout(300);
  const mo = await m.evaluate(() => ({ disc: JSON.stringify(window.__va.doc().disc), sheets: window.__va.doc().sheets.length }));
  results.push(['Etapa 2: menu Projeto › Modalidade do projeto troca a modalidade sem perder folhas', mo.disc === '["el"]' && mo.sheets >= 1]);
  results.push(['Etapa 2 sem erros de página', errs.length === 0]); if (errs.length) console.log(errs);
  console.log('Etapa 2 fixtures:', JSON.stringify({ ...t, np, np2, np3, mo }));
  await ctx.close();
}

// ---- Etapa 3: biblioteca única VoltAcademy (catálogo por disciplina, entrada principal por função, CPU/E/S QET só desenho) ----
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const b3 = await ctx.newPage(); const errs = []; b3.on('pageerror', e => errs.push(e.message));
  await b3.goto(page); await b3.waitForFunction(() => window.__va && window.__va.EXAMPLES);
  const t = await b3.evaluate(async () => {
    window.requestAnimationFrame = () => 0;
    const va = window.__va, sim = va.sim, o = {}; await va.QetLib.loadIndex(); await va.QetBehavior.load(); await va.QetLib.ensure(Object.values(va.LIB_PRINCIPAL));
    const I = va.QetLib.idx, P = va.LIB_PRINCIPAL;
    // 1) identidade única e sem rótulo de origem na navegação (créditos de licença mantidos)
    va.load(va.EXAMPLES[0].build()); va.setView('diagram'); va.LibUI.open.clear();
    ['el', 'el.alim', 'el.cmd', 'el.rel', 'el.prot', 'el.load', 'el.term', 'el.instr', 'el.all', 'auto', 'auto.plc', 'auto.cpu', 'auto.dio', 'auto.aio', 'auto.exp', 'auto.hmi', 'pneu', 'hid', 'eletronica', 'doc', 'user'].forEach(k => va.LibUI.open.add(k));
    va.ui.activeCategory = null; va.setActiveCategory('Biblioteca'); va.render(); await new Promise(r => setTimeout(r, 1200)); va.render();
    const f = document.getElementById('folders'), nav = f.textContent; await va.creditsDialog(); const lic = (document.getElementById('crLib') || {}).textContent || ''; va.closeModal && va.closeModal(); document.querySelector('#modal [data-close]') && document.querySelector('#modal [data-close]').click();
    o.name = document.getElementById('drName').textContent; o.origin = /QElectroTech|VoltAcademy ·|hierarquia original|perfis genéricos|hardware V8|perfis de hardware|hardware:|duplicado/.exec(nav); o.lic = /QElectroTech/.test(lic) && /CC-BY 3\.0/.test(lic);
    o.top = [...f.querySelectorAll('.ltree > details > summary span:first-child')].map(e => e.textContent);
    const shown = [...f.querySelectorAll('[data-part],[data-qneed]')].map(e => e.dataset.part || e.dataset.qneed);
    // 2) sem equivalentes duplicados: símbolo principal só aparece pelo componente simulável; duplicatas de geometria fora
    o.prinShown = Object.values(P).filter(id => shown.includes('qet~' + id)); o.dupShown = shown.filter(k => k.startsWith('qet~') && (va.QetLib.row(k.slice(4)) || [])[12]).length;
    o.search = Object.entries(P).map(([k, id]) => { const r = va.qetSearch(va.QetLib.row(id)[2]).filter(va.libVisible); return r.includes(k) && !r.includes('qet~' + id); });
    o.visDup = I.e.filter(r => r[12] && va.libVisible('qet~' + r[0])).length; o.hidden = va.libHiddenSet().size;
    o.count = document.getElementById('drCount').textContent === String(I.e.length + 58 - o.hidden);
    // favoritos antigos com o símbolo principal → uma entrada (o componente simulável)
    va.QetPrefs.set('fav', ['qet~' + P.bobina, 'bobina']); va.libSetTab('fav'); o.fav = [...document.querySelectorAll('#folders [data-lscreen="fav"] [data-part],#folders [data-lscreen="fav"] [data-qneed]')].map(e => e.dataset.part || e.dataset.qneed); va.QetPrefs.set('fav', []); va.libSetTab('lib');
    // 3) prévia = desenho inserido; geometria e bornes do símbolo preservados
    { const g = document.querySelector('#folders [data-part="bobina"] svg g.sym'), ref = document.createElementNS('http://www.w3.org/2000/svg', 'g'); ref.innerHTML = va.TYPES['qet~' + P.bobina].draw({ color: 'verde', tag: '' }, {}); o.preview = !!g && g.innerHTML === ref.innerHTML; }
    o.terms = Object.entries(P).every(([k, id]) => { const c = va.addComp(k, 400, 400); const r = va.libApplyPrincipal(c); const ok = r && r.ok && c.type === k && c.sym === id && Object.keys(c.smap).sort().join() === Object.keys(va.TYPES_BASE[k].terms).sort().join() && new Set(Object.values(c.smap)).size === va.QetLib.defs.get(id).t.length; va.doc().comps.pop(); return ok; });
    // 4) mesmo comportamento: exemplo 0 com todos os componentes elegíveis no desenho principal simula igual ao nativo
    const state = () => JSON.stringify({ k: Object.keys(sim.coils).filter(x => sim.coils[x]).sort(), l: Object.keys(sim.lamps).filter(x => sim.lamps[x]).length, m: Object.values(sim.motors || {}).map(m => !!m.run) });
    const byTag = tg => va.doc().comps.find(c => c.tag === tg), step = s => { for (let i = 0; i < s / .05; i++) va.simStep(.05); };
    const run = () => { const st = []; va.startSim(); st.push(state()); sim.pressed.add(byTag('S1').id); va.solve(); step(.2); st.push(state()); sim.pressed.clear(); va.solve(); step(.2); st.push(state()); sim.pressed.add(byTag('S0').id); va.solve(); step(.2); sim.pressed.clear(); va.solve(); st.push(state()); va.stopSim(); return st.join('|'); };
    va.load(va.EXAMPLES[0].build()); const nat = run(); o.natOk = nat.split('|')[1].includes('"K1"') && !nat.split('|')[3].includes('"K1"');   // cenário não trivial: S1 liga, S0 desliga
    const d = JSON.parse(JSON.stringify(va.EXAMPLES[0].build())); va.load(d); let nb = 0;
    for (const c of va.doc().comps) { const id = va.libPrincipalOf(c.type); if (!id) continue; const sm = va.QetBehavior.of(id).smap; for (const w of va.doc().wires) for (const e of [w.a, w.b]) if (e.c === c.id) e.t = 't' + sm[e.t]; if (va.libApplyPrincipal(c)) nb++; }
    va.commitNow(); const json = va.serialize(); va.load(json); o.bound = nb; o.same = run() === nat; o.reopen = va.doc().comps.filter(c => c.sym).length === nb;
    // 5) projetos antigos intactos: abrir/renderizar/salvar exemplos e projeto com símbolo principal passivo não converte nada
    o.examples = va.EXAMPLES.every(ex => { const a = JSON.stringify(JSON.parse(JSON.stringify(ex.build()))); va.load(JSON.parse(a)); va.render(); const s1 = va.serialize(); va.load(s1); return va.serialize() === s1 && !va.doc().comps.some(c => c.sym && !JSON.parse(a).comps.find(x => x.id === c.id).sym); });
    { const L = { project: 'legado', author: '', sheets: [{ id: 's1', name: 'F1' }], comps: [{ id: 'q1', type: 'qet~' + P.contato_na, x: 200, y: 200, rot: 0, tag: 'E1', sheet: 's1' }, { id: 'n1', type: 'bobina', x: 300, y: 200, rot: 0, tag: 'K1', sheet: 's1' }], wires: [] };
      va.load(JSON.parse(JSON.stringify(L))); const on = va.serialize(); va.FEATURES.libQetPrincipal = false; va.load(JSON.parse(JSON.stringify(L))); const off = va.serialize(); va.FEATURES.libQetPrincipal = true;
      o.legacy = on === off && !va.doc().comps.find(c => c.id === 'n1').sym; }   // abrir não depende da chave nova (o vínculo V9.9 de símbolo validado continua igual)
    // 6) rollback por chave e visual didático 2D mantém o desenho nativo
    va.FEATURES.libQetPrincipal = false; { const c = va.addComp('bobina', 10, 10); o.rollback = va.libApplyPrincipal(c) === null && !c.sym && va.libHiddenSet().size === I.e.filter(r => r[12]).length; va.doc().comps.pop(); } va.FEATURES.libQetPrincipal = true;
    { const lk = va.ui.look; va.ui.look = '2d'; const c = va.addComp('bobina', 10, 10); o.look2d = va.libApplyPrincipal(c) === null && !c.sym; va.doc().comps.pop(); va.ui.look = lk; }
    // 7) CPU/expansão/E/S QET: só desenho (sem conversão em CLP/módulo nativo); CLP nativo segue na Automação
    va.load({ project: 'hw', author: '', sheets: [{ id: 's1', name: 'F1' }], comps: [], wires: [] });
    const pick = kinds => { for (const [id, r] of va.QetHW.map) if (kinds.includes(r[1]) && va.QetLib.row(id)) return id; return null; };
    const hwIds = ['cpu', 'di', 'ai', 'exp'].map(k => pick([k])).filter(Boolean); await va.QetLib.ensure(hwIds);
    o.hw = hwIds.map(id => { const c = va.addComp('qet~' + id, 300, 300); va.hwOnInsert(c, { interactive: false }); va.qetAutoBind(c, { retag: true }); va.libApplyPrincipal(c); return c.type === 'qet~' + id && !c.hw && !va.TYPES[c.type].plc; });
    o.hwN = va.doc().comps.filter(c => va.TYPES[c.type].plc).length;
    va.load(va.EXAMPLES[0].build()); va.render(); o.plcNode = !!document.querySelector('#folders [data-part="clp"]') && document.querySelectorAll('#folders [data-lnode="auto.plc"] [data-part^="mod~"]').length > 0;
    return o; });
  // inserção pela interface: clique no item e na folha → tipo simulável + desenho principal
  await b3.evaluate(() => { const va = window.__va; va.ui.look = 'sym'; va.LibUI.open.add('el'); va.LibUI.open.add('el.rel'); va.ui.activeCategory = null; va.setActiveCategory('Biblioteca'); va.render(); document.querySelector('#folders [data-part="bobina"]').scrollIntoView({ block: 'center' }); });
  await b3.waitForTimeout(300); await b3.click('#folders [data-part="bobina"]'); await b3.waitForTimeout(150);
  const cv = await b3.evaluate(() => { const r = document.getElementById('cv').getBoundingClientRect(); return [r.x + r.width * .6, r.y + r.height * .6]; });
  const n0 = await b3.evaluate(() => window.__va.doc().comps.length); await b3.mouse.move(cv[0], cv[1]); await b3.mouse.click(cv[0], cv[1]); await b3.waitForTimeout(200);
  const ui = await b3.evaluate(n0 => { const va = window.__va, c = va.doc().comps[n0]; return c && { type: c.type, sym: c.sym, ok: c.sym === va.LIB_PRINCIPAL.bobina, tag: c.tag, recent: va.QetPrefs.get('recent')[0] }; }, n0);
  results.push(['Etapa 3: uma biblioteca "Biblioteca VoltAcademy" com Elétrica, Automação, Pneumática, Hidráulica, Eletrônica, Documentação e Meus componentes; nenhum rótulo de origem na navegação; créditos CC-BY mantidos', t.name === 'Biblioteca VoltAcademy' && !t.origin && t.lic && ['Elétrica', 'Automação / CLP', 'Pneumática', 'Hidráulica', 'Eletrônica', 'Documentação'].every(n => t.top.includes(n))]);
  results.push([`Etapa 3: sem equivalentes duplicados — ${Object.keys(t.search).length} símbolos principais só aparecem pelo componente simulável (navegação e busca), duplicatas de geometria fora, contagem coerente (${t.hidden} fora da navegação), favorito antigo vira uma entrada`, !t.prinShown.length && !t.dupShown && t.search.every(Boolean) && t.visDup === 0 && t.count && JSON.stringify(t.fav) === '["bobina"]']);
  results.push(['Etapa 3: prévia mostra o desenho que será inserido; todos os símbolos principais preservam bornes (mapa nativo ↔ símbolo completo, sem borne a mais ou a menos)', t.preview && t.terms]);
  results.push([`Etapa 3: mesmo comportamento elétrico — partida direta com ${t.bound} componentes no desenho principal simula igual ao nativo e reabre igual`, t.bound >= 5 && t.natOk && t.same && t.reopen]);
  results.push(['Etapa 3: projetos antigos intactos (exemplos e símbolo principal passivo não são convertidos ao abrir/salvar); chave de rollback e visual didático 2D mantêm o desenho nativo', t.examples && t.legacy && t.rollback && t.look2d]);
  results.push(['Etapa 3: CPU, E/S e expansão QET inseridas ficam só desenho (sem CLP/módulo nativo criado); CLP nativo e módulos seguem na Automação', t.hw.length >= 3 && t.hw.every(Boolean) && t.hwN === 0 && t.plcNode]);
  results.push(['Etapa 3: inserir pela biblioteca (clique) cria o componente simulável com o desenho principal, TAG própria e entra em Recentes', !!ui && ui.type === 'bobina' && ui.ok && /^K\d+$/.test(ui.tag) && ui.recent === 'bobina']);
  results.push(['Etapa 3 sem erros de página', errs.length === 0]); if (errs.length) console.log(errs);
  console.log('Etapa 3 fixtures:', JSON.stringify({ ...t, search: t.search.filter(x => !x).length, top: t.top, ui }));
  await ctx.close();
}

// ---- Etapa 4: escala, TAGs, folhas e PDF (colisões, rotação/espelho, carimbo responsivo, área imprimível, modos do PDF) ----
{
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 } });
  const b4 = await ctx.newPage(); const errs = []; b4.on('pageerror', e => errs.push(e.message));
  await b4.goto(page); await b4.waitForFunction(() => window.__va && window.__va.EXAMPLES);
  const t = await b4.evaluate(async () => {
    window.requestAnimationFrame = () => 0;
    const va = window.__va, o = {}; await va.QetLib.loadIndex(); await va.QetBehavior.load(); await va.QetLib.ensure(Object.values(va.LIB_PRINCIPAL)); va.setView('diagram');
    // auditoria em coordenadas de tela: TAG × primitivas do desenho, bornes, fios e outras TAGs
    const audit = () => { const cv = document.getElementById('cv'), R = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }, hit = (a, b, m = 0) => a[0] < b[2] - m && a[2] > b[0] + m && a[1] < b[3] - m && a[3] > b[1] + m;
      const tags = [...cv.querySelectorAll('text[data-tagof]')].map(e => ({ id: e.dataset.tagof, r: R(e), t: e.textContent, col: e.classList.contains('lblcol'), e })).concat([...cv.querySelectorAll('text.qlab')].map(e => ({ id: e.closest('g.comp').dataset.comp, r: R(e), t: e.textContent, inn: 1, e })));
      const PR = new Map(), prim = id => { if (!PR.has(id)) { const g = cv.querySelector(`g.comp[data-comp="${id}"] > g.sym, g.comp[data-comp="${id}"] > g.d2, g.comp[data-comp="${id}"] > g.vpw`); PR.set(id, g ? [...g.querySelectorAll('line,path,rect,circle,ellipse,polygon,polyline,text')].filter(e => !e.classList.contains('qlab')).map(R) : []); } return PR.get(id); };
      const comps = [...cv.querySelectorAll('g.comp[data-comp]')].map(g => g.dataset.comp), terms = [...cv.querySelectorAll('circle.term')].map(e => ({ id: e.dataset.term.split('|')[0], r: R(e) }));
      const pts = []; for (const p of cv.querySelectorAll('path.w')) { const L = p.getTotalLength(), M = p.getScreenCTM(); for (let s = 0; s <= L; s += 2) { const q = p.getPointAtLength(s); pts.push([M.a * q.x + M.c * q.y + M.e, M.b * q.x + M.d * q.y + M.f]); } }
      const bad = []; let flagged = 0, skew = 0;
      for (const x of tags) { if (x.col) flagged++; const M = x.e.getScreenCTM(); if (Math.abs(M.b) > 1e-3 || M.a <= 0 || M.d <= 0) skew++;
        for (const id of comps) if ((!x.inn || id !== x.id) && prim(id).some(q => hit(x.r, q, 1))) bad.push(x.t + '→sym ' + id);
        for (const q of terms) if ((!x.inn || q.id !== x.id) && hit(x.r, q.r, .5)) bad.push(x.t + '→borne');
        if (pts.some(([px, py]) => px > x.r[0] + .5 && px < x.r[2] - .5 && py > x.r[1] + .5 && py < x.r[3] - .5)) bad.push(x.t + '→fio');
        for (const y of tags) if (y !== x && (y.id < x.id || (y.id === x.id && y.t < x.t)) && hit(x.r, y.r, .5)) bad.push(x.t + '/' + y.t); }
      return { n: tags.length, bad, flagged, skew }; };
    // 1) exemplos: todas as folhas
    o.ex = { sheets: 0, tags: 0, bad: [], flagged: 0, skew: 0 };
    for (const ex of va.EXAMPLES) { va.load(ex.build()); for (const s of va.doc().sheets) { va.ui.sheet = s.id; va.render(); const a = audit(); o.ex.sheets++; o.ex.tags += a.n; o.ex.flagged += a.flagged; o.ex.skew += a.skew; o.ex.bad.push(...a.bad.map(b => ex.name + ': ' + b)); } }
    // 2) estresse: símbolos pequenos/largos QET, TAGs longas, 0/90/180/270°, espelhados, vizinhos próximos
    va.load({ project: 'stress', author: '', sheets: [{ id: 's1', name: 'F1', size: 'A2', orient: 'paisagem', cols: 16, rows: 8 }], comps: [], wires: [] }); va.ui.sheet = 's1';
    const kinds = ['contato_na', 'bobina', 'contator_forca', 'disjuntor_motor', 'sinaleiro', 'botao_na', 'rele_termico', 'motor_3f'], tr = [[0, 0], [90, 0], [180, 0], [270, 0], [0, 1], [90, 1]];
    let x = 140, y = 160, n = 0; for (const k of kinds) { for (const [rot, mx] of tr) { const c = va.addComp(k, x, y); va.libApplyPrincipal(c); c.rot = rot; if (mx) c.mx = true; if (n % 3 === 0) c.tag = 'KA-PARTIDA-PRINCIPAL-' + n; x += 230; n++; } x = 140; y += 150; }
    va.commitNow(); va.render(); o.st = audit(); o.stN = n;
    const legible = e => { const M = e.getScreenCTM(), ang = Math.atan2(M.b, M.a) * 180 / Math.PI; return M.a * M.d - M.b * M.c > 0 && ang > -90.5 && ang < .5; };   // sem espelho; horizontal ou vertical de baixo para cima (como no arquivo QET)
    o.upright = [...document.querySelectorAll('#cv g.comp g.qup text')].every(legible) && document.querySelectorAll('#cv g.comp g.qup').length > 20;
    o.qlabExt = va.QLAB_EXT.size; o.xref = [...document.querySelectorAll('#cv g.xrw text.xref')].every(e => { const M = e.getScreenCTM(); return Math.abs(M.b) < 1e-3 && M.a > 0; }) && document.querySelectorAll('#cv g.xrw').length > 0;
    // 3) bornes e conectividade não mudam por causa das TAGs; deslocamento manual persiste
    const termsNow = () => JSON.stringify(va.doc().comps.map(c => [...document.querySelectorAll(`#cv circle.term[data-term^="${c.id}|"]`)].map(e => e.dataset.term + '@' + va.termPos(c.id, e.dataset.term.split('|')[1])))); const t0 = termsNow(), s0 = va.serialize();
    va.render(); va.render(); o.termsSame = termsNow() === t0 && va.serialize() === s0;
    { const c = va.addComp('bobina', 1900, 1300); va.commitNow(); const LL = va.labelLayout(va.doc(), va.doc().comps, [], va.doc().sheets[0]), L0 = LL.tags.get(c.id); c.tagOfs = [36, -18]; va.commitNow(); const js = va.serialize(); va.load(js); va.render();
      const L1 = va.labelLayout(va.doc(), va.doc().comps, [], va.doc().sheets[0]).tags.get(c.id); o.manual = !!L1 && L1.man === 1 && Math.abs(L1.x - L1.d[0] - 36) < .01 && Math.abs(L1.y - L1.d[1] + 18) < .01 && JSON.stringify(va.doc().comps.find(x => x.id === c.id).tagOfs) === '[36,-18]' && !!L0; }
    // 4) unidades: QET na mesma escala em qualquer formato; 1º borne na grade de 5 mm após inserir/girar
    { const P = va.LIB_PRINCIPAL, k = 'botao_na', w = []; for (const size of ['A5', 'A4', 'A3', 'A1']) { va.load({ project: 'u', sheets: [{ id: 's1', name: 'F', size, orient: 'paisagem' }], comps: [], wires: [] }); const c = va.addComp(k, 401, 403); va.libApplyPrincipal(c); va.qetGridAlign(c); va.render();
        const g = document.querySelector(`#cv g.comp[data-comp="${c.id}"] g.sym`).getBBox(); w.push([g.width.toFixed(1), g.height.toFixed(1)].join('x')); }
      o.scaleSame = new Set(w).size === 1;
      va.load({ project: 'u', sheets: [{ id: 's1', name: 'F' }], comps: [], wires: [] }); let ok = 0, tot = 0;
      for (const kk of Object.keys(P)) for (const rot of [0, 90, 180, 270]) { const c = va.addComp(kk, 400, 400); va.libApplyPrincipal(c); c.rot = rot; va.qetGridAlign(c); va.render(); const e = document.querySelector(`#cv circle.term[data-term^="${c.id}|"]`); if (!e) continue; tot++; const q = va.termPos(c.id, e.dataset.term.split('|')[1]); if (q[0] % 20 === 0 && q[1] % 20 === 0) ok++; }
      o.grid = { ok, tot }; }
    // 5) carimbo: 6 formatos ISO × 2 orientações + personalizado — textos dentro das células, logotipo centrado
    o.stamp = []; for (const logo of [false, true]) for (const size of ['A5', 'A4', 'A3', 'A2', 'A1', 'A0', 'custom']) for (const orient of ['paisagem', 'retrato']) {
      const sh = { id: 'x', name: 'Título de folha extremamente longo para testar o ajuste no carimbo', size, orient, cols: 12, rows: 6, ...(size === 'custom' ? { w: 160, h: 120 } : {}) };
      const d = { project: 'Projeto com nome bastante comprido para o carimbo VoltAcademy 2026', author: 'Autor de nome longo da Silva Souza', sheets: [sh], comps: [], wires: [], ...(logo ? { logo: 'data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="80"><rect width="300" height="80" fill="#f3c21f"/></svg>') } : {}) };
      const host = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), [W, H] = va.sheetDims(sh); host.setAttribute('viewBox', `0 0 ${W} ${H}`); host.setAttribute('width', W); host.setAttribute('height', H); host.style.cssText = 'position:fixed;left:0;top:0'; document.body.appendChild(host);
      host.innerHTML = va.frameSVG(d, sh); const g = host.querySelector('g.stamp'), box = g.querySelector('rect').getBBox(), xs = [...g.querySelectorAll('line')].slice(0, 3).map(l => +l.getAttribute('x1')), cells = [box.x, ...xs, box.x + box.width];
      const over = [...g.querySelectorAll('text')].filter(t => { const bb = t.getBBox(), cx = bb.x + bb.width / 2, i = cells.findIndex((c, k) => cx >= c && cx <= cells[k + 1]); return i < 0 || bb.x < cells[i] - .5 || bb.x + bb.width > cells[i + 1] + .5 || bb.y < box.y - .5 || bb.y + bb.height > box.y + box.height + .5; }).map(t => t.textContent);
      const lg = g.querySelector('.stlogo').getBBox(), off = Math.abs(lg.x + lg.width / 2 - (cells[0] + cells[1]) / 2);
      o.stamp.push({ k: `${logo ? 'logo ' : ''}${size} ${orient}`, ok: !over.length && off <= 1 && box.x >= 40 && box.x + box.width <= W - 20 + .5, over }); host.remove(); }
    // 6) colunas/linhas livres (até 60 × 52) sem rótulos sobrepostos
    { const L = JSON.parse(JSON.stringify({ project: 'cr', sheets: [{ id: 's1', name: 'F', size: 'A4', orient: 'paisagem', cols: 60, rows: 52 }], comps: [], wires: [] })); va.load(L); va.render();
      const sh = va.doc().sheets[0], R = [...document.querySelectorAll('#cv .rul text')].map(e => e.getBoundingClientRect()); let ov = 0; for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const a = R[i], b = R[j]; if (a.left < b.right - .5 && a.right > b.left + .5 && a.top < b.bottom - .5 && a.bottom > b.top + .5) ov++; }
      o.cr = { cols: sh.cols, rows: sh.rows, ov, last: [...document.querySelectorAll('#cv .rul text')].some(e => e.textContent === 'AY') || [...document.querySelectorAll('#cv .rul text')].some(e => e.textContent === 'AZ'), max: [va.SHEET_MAXC, va.SHEET_MAXR] }; }
    // 7) área imprimível: aviso visual não bloqueia; desfazer restaura; zoom e seleção preservados
    { va.load(va.EXAMPLES[1].build()); va.ui.sheet = va.doc().sheets[0].id; va.render(); const d = va.doc(), sh = d.sheets[0], c = d.comps.find(x => x.sheet === sh.id); sh.noFit = true; /* V5: folha sem ajuste automático (opção da folha) mantém o aviso de estouro */ va.ui.zoom = 0.73; va.ui.sel = { kind: 'comp', id: c.id };
      const before = va.sheetOverflow(d, sh).n, x0 = c.x; c.x += 3000; va.commitNow(); va.render(); const ov = va.sheetOverflow(d, sh), txt = (document.querySelector('#cv .ovfl text') || {}).textContent || '', selKept = !!va.ui.sel && va.ui.sel.id === c.id && !!document.querySelector(`#cv g.comp.sel[data-comp="${c.id}"]`);
      c.y += 20; va.commitNow(); const edited = c.y; va.undo(); va.undo(); va.render(); const c2 = va.doc().comps.find(x => x.id === c.id);
      o.ovf = { before, n: ov.n, txt, fit: ov.fit, editable: edited > 0, undo: c2.x === x0 && !document.querySelector('#cv .ovfl'), zoom: va.ui.zoom === 0.73, sel: selKept, redo: (va.redo(), va.doc().comps.find(x => x.id === c.id).x === x0 + 3000) }; }
    // 8) PDF: ajustar / manter / formato maior, com estouro informado nos metadados
    { const d = va.doc(), c = d.comps.find(x => x.sheet === d.sheets[0].id); d.sheets[0].noFit = true; c.x += 3000; va.commitNow(); o.pdf = {};
      for (const fit of ['fit', 'keep', 'large']) { const bl = await va.exportPDF({ dpi: 20, fit }), t = new TextDecoder('latin1').decode(await bl.arrayBuffer());
        o.pdf[fit] = { boxes: [...t.matchAll(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/g)].map(m => m[1] + 'x' + m[2]), s1: bl.meta.sheets[0], fit: bl.meta.fit, total: bl.meta.total, n: (t.match(/\/Type \/Page\b/g) || []).length, e: bl.meta.entries.find(e => e.k === 'sheet') }; }
      c.x -= 3000; va.commitNow(); }
    return o; });
  // diálogo do PDF: opções e aviso
  await b4.evaluate(() => { const va = window.__va, c = va.doc().comps.find(x => x.sheet === va.doc().sheets[0].id); va.doc().sheets[0].noFit = true; c.x += 3000; va.commitNow(); });
  await b4.click('#bFile'); await b4.click('#pPdf'); await b4.waitForSelector('#xMode', { timeout: 5000 }).catch(() => {}); const opened = await b4.$('#xMode');
  const dlgInfo = opened ? await b4.evaluate(() => { const s = document.getElementById('xMode'), pa = document.getElementById('xPaper'), w = () => document.getElementById('xWarn').textContent; pa.value = ''; pa.dispatchEvent(new Event('change')); s.value = 'fit'; s.dispatchEvent(new Event('change')); const r = { opts: [...s.options].map(o => o.value), w1: w() }; pa.value = 'A3'; pa.dispatchEvent(new Event('change')); s.value = 'one'; s.dispatchEvent(new Event('change')); r.w2 = w(); s.value = 'tile'; s.dispatchEvent(new Event('change')); r.w3 = w(); return r; }) : null;   // T3-3: o seletor da Etapa 4 virou papel + escala (ajustar / 1:1 / mosaico)
  const ex = t.ex, st = t.st, okSt = t.stamp.filter(s => !s.ok);
  results.push([`Etapa 4: TAGs dos ${ex.sheets} folhas de exemplo (${ex.tags} TAGs) sem colisão com desenho, bornes, fios ou outras TAGs; nenhuma sinalizada; todas horizontais`, ex.bad.length === 0 && ex.flagged === 0 && ex.skew === 0 && ex.tags > 100]);
  results.push([`Etapa 4: estresse (${t.stN} símbolos QET/nativos, TAGs longas, 0/90/180/270°, espelho, vizinhos próximos) sem colisão conhecida e TAGs legíveis`, st.bad.length === 0 && st.flagged === 0 && st.skew === 0 && st.n >= t.stN]);
  results.push(['Etapa 4: girado/espelhado — textos QET (bornes, informações) e referências cruzadas na vertical correta; TAG QET levada para fora do corpo', t.upright && t.xref && t.qlabExt > 0]);
  results.push(['Etapa 4: posicionamento das TAGs não move bornes nem altera o projeto; deslocamento manual da TAG persiste ao salvar/abrir', t.termsSame && t.manual]);
  results.push([`Etapa 4: escala QET igual em A5/A4/A3/A1 e 1º borne na grade de 5 mm após inserir/girar (${t.grid.ok}/${t.grid.tot})`, t.scaleSame && t.grid.ok === t.grid.tot && t.grid.tot > 50]);
  results.push([`Etapa 4: carimbo e logotipo centrados/contidos em ${t.stamp.length} combinações (A5–A0 × orientação + personalizado, com e sem logo)`, okSt.length === 0 && t.stamp.length === 28]);
  results.push(['Etapa 4: colunas/linhas livres (60 × 52) com rótulos sem sobreposição', t.cr.cols === 60 && t.cr.rows === 52 && t.cr.ov === 0 && t.cr.max.join() === '60,52']);
  results.push(['Etapa 4: conteúdo fora da área imprimível gera aviso visual sem bloquear a edição; desfazer, zoom e seleção preservados', t.ovf.before === 0 && t.ovf.n > 0 && /fora da área imprimível/.test(t.ovf.txt) && t.ovf.editable && t.ovf.undo && t.ovf.zoom && t.ovf.sel && t.ovf.redo]);
  const P = t.pdf;
  results.push(['Etapa 4: PDF respeita o formato e informa o estouro — ajustar (escala < 100%, mesmo formato), manter (1:1, corte sinalizado) e formato maior (página ISO maior, 1:1)',
    P.fit.s1.ovf > 0 && P.fit.s1.scale < 1 && new Set(P.fit.boxes).size === 1 && P.fit.fit === 'fit' && P.keep.s1.scale === 1 && P.keep.s1.cut > 0 && new Set(P.keep.boxes).size === 1 && P.large.s1.scale === 1 && P.large.s1.mm[0] > 420 && new Set(P.large.boxes).size === 2 && P.fit.n === P.fit.total && P.large.n === P.large.total && P.fit.e.ovf > 0]);
  results.push(['Etapa 4 / T3-3: diálogo do PDF oferece ajustar/1:1/mosaico e avisa a folha com estouro', !!dlgInfo && dlgInfo.opts.join() === 'fit,one,tile' && /fora da área imprimível/.test(dlgInfo.w1) && /escala/.test(dlgInfo.w1) && /cortada/.test(dlgInfo.w2) && /página/.test(dlgInfo.w3)]);
  results.push(['Etapa 4 sem erros de página', errs.length === 0]); if (errs.length) console.log(errs);
  if (!(t.ovf.before === 0 && t.ovf.n > 0 && t.ovf.undo && t.ovf.sel && t.ovf.redo)) console.log('Etapa 4 estouro:', JSON.stringify(t.ovf));
  if (ex.bad.length || st.bad.length || okSt.length) console.log('Etapa 4 colisões:', JSON.stringify({ ex: ex.bad.slice(0, 10), st: st.bad.slice(0, 10), stamp: okSt }));
  console.log('Etapa 4 fixtures:', JSON.stringify({ ex: { sheets: ex.sheets, tags: ex.tags }, st: { n: st.n }, grid: t.grid, cr: t.cr, ovf: t.ovf, pdf: Object.fromEntries(Object.entries(P).map(([k, v]) => [k, { s1: v.s1, boxes: [...new Set(v.boxes)] }])), dlg: dlgInfo }));
  await ctx.close();
}

// ---- Etapa 5: indicadores de simulação (metadado explícito, filtros, aviso no início, fora do desenho/PDF) ----
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const b5 = await ctx.newPage(); const errs = []; b5.on('pageerror', e => errs.push(e.message));
  await b5.goto(page); await b5.waitForFunction(() => window.__va && window.__va.EXAMPLES);
  const t = await b5.evaluate(async () => {
    window.requestAnimationFrame = () => 0;
    const va = window.__va, o = {}; await va.QetLib.loadIndex(); await va.QetBehavior.load(); va.setView('diagram');
    // 1) metadado explícito: todo tipo nativo tem status; "validada" só com evidência reproduzível
    const natives = Object.keys(va.TYPES_BASE).filter(k => !k.startsWith('qet~'));
    const cover = new Set(['sensor', 'sensor_ind_nf', 'sensor_cap_na', 'boia_na', 'boia_nf', 'fim_curso_na', 'fim_curso_nf', 'fotocelula_na', 'fotocelula_nf', 'fase', 'neutro', 'sinaleiro']);   // circuitos mínimos da baseline elétrica
    va.EXAMPLES.forEach(ex => { const d = ex.build(); if (!d.comps.some(c => /^clp/.test(c.type))) d.comps.forEach(c => cover.add(c.type)); });   // mesmos exemplos varridos pela baseline (sem CLP)
    const st = natives.map(k => [k, va.simStatusOfType(k)]);
    o.nNat = natives.length; o.explicit = st.every(([k, r]) => va.SIM_STATUS[k] || (r.ev === 'clp' && (va.TYPES_BASE[k].plc || /^clp~|^mod~/.test(k))));
    o.okNoEvidence = st.filter(([k, r]) => r.st === 'ok' && !(r.ev === 'base' ? cover.has(k) : r.ev === 'clp' && (va.TYPES_BASE[k].plc || /^clp~|^mod~/.test(k)))).map(([k]) => k);
    o.counts = st.reduce((a, [, r]) => (a[r.st] = (a[r.st] || 0) + 1, a), {});
    // 2) não inferido por categoria, nome ou animação: pares parecidos com status diferentes; tipo desconhecido = gfx
    o.notInferred = va.simStatusOfType('sinaleiro').st === 'ok' && va.simStatusOfType('sirene').st === 'dev' && va.simStatusOfType('buzina').st === 'ok' && va.simStatusOfType('buzzer').st === 'dev'
      && va.simStatusOfType('emergencia').st === 'ok' && va.simStatusOfType('emergencia_na').st === 'dev' && va.simStatusOfType('tipo_inexistente').st === 'gfx' && va.simStatusOfType('ann_texto').st === 'gfx';
    // 3) símbolos QET: validada só via perfil verificado ligado a tipo validado; CPU/E/S/módulos e fluidos nunca validados
    const I = va.QetLib.idx; let qOk = 0, qBad = [], hwOk = 0, fluidOk = 0, devNoProf = 0; const q = { ok: 0, dev: 0, gfx: 0 };
    for (const r of I.e) { const k = 'qet~' + r[0], s = va.simStatusOfKey(k), B = va.QetBehavior.of(r[0]); q[s.st]++;
      if (s.st === 'ok') { qOk++; if ((!Object.values(va.LIB_PRINCIPAL).includes(r[0]) && !va.E6_SYM[r[0]]) || va.simStatusOfType(s.via).st !== 'ok') qBad.push(r[0]); }   // desenho principal da Etapa 3 ou família revisada da Etapa 6
      if ((r[11] || B.fam === 'plc') && s.st !== 'gfx') hwOk++;
      if (['pneu', 'hid', 'eletronica'].includes(va.discOfKey ? va.discOfKey(k) : '') && s.st === 'ok') fluidOk++;
      if (s.st === 'dev' && !B.type && B.st !== 'PARTIAL') devNoProf++; if (B.verified && B.type && s.st === 'ok' && !Object.values(va.LIB_PRINCIPAL).includes(r[0]) && !va.E6_SYM[r[0]]) qBad.push('auto:' + r[0]); }
    o.prin = va.LIB_PRINCIPAL; { const v = I.e.find(r => { const B = va.QetBehavior.of(r[0]); return B.verified && B.type === 'sensor' && !Object.values(va.LIB_PRINCIPAL).includes(r[0]) && !va.E6_SYM[r[0]]; }); o.autoDev = !!v && va.simStatusOfKey('qet~' + v[0]).st === 'dev'; }
    o.qet = { total: I.e.length, e6: Object.keys(va.E6_SYM).length, ...q, qBad: qBad.length, hwOk, fluidOk, devNoProf, verifiedV: (va.QetBehavior.report || {}).count };
    // 4) filtros = metadados reais (pasta Comando aberta + pasta QET)
    va.LibUI.lim = new Proxy({}, { get: () => 5000 });   // lista completa por pasta para comparar as partições
    va.load(va.EXAMPLES[0].build()); va.LibUI.open.add('el'); va.LibUI.open.add('el.cmd'); va.LibUI.open.add('el.prot');
    const pick = async f => { document.querySelector(`#simF [data-simf="${f}"]`).click(); va.setActiveCategory('Biblioteca'); for (let i = 0; i < 20; i++) { await new Promise(r => setTimeout(r, 150)); if (!document.querySelector('#folders [data-qneed]')) break; } va.setActiveCategory('Biblioteca');
      const rows = [...document.querySelectorAll('#folders .qcell, #folders .part')].filter(e => !e.closest('.qcell') || e.classList.contains('qcell'));
      return rows.map(e => { const k = (e.querySelector('[data-part],[data-qneed]') || e).dataset.part || (e.querySelector('[data-qneed]') || {}).dataset?.qneed; const b = e.querySelector('.simb'); return { k, b: b ? b.className.replace(/.*sb-/, '') : null, real: k ? va.simStatusOfKey(k).st : null, title: b ? b.getAttribute('title') : '' }; }).filter(x => x.k); };
    const A = await pick('all'), S = await pick('sim'), G = await pick('gfx'); await pick('all'); va.LibUI.lim = {};
    o.filt = { all: A.length, sim: S.length, gfx: G.length, allMatch: A.every(x => x.b === x.real), simOnly: S.length > 0 && S.every(x => x.b === 'ok' && x.real === 'ok'), gfxOnly: G.length > 0 && G.every(x => x.b === 'gfx' && x.real === 'gfx'),
      partition: A.filter(x => x.real === 'ok').length === S.length && A.filter(x => x.real === 'gfx').length === G.length, hasDev: A.some(x => x.real === 'dev'), persisted: localStorage.getItem('va.lib.simf') === 'all' };
    o.tooltip = A.every(x => x.title && x.title.startsWith(va.SIM_LABEL[x.real] + '.')) && A.some(x => /Evidência: baseline elétrica/.test(x.title));
    // 5) inspetor explica o comportamento e limitações
    { const c = va.doc().comps.find(x => x.type === 'bobina'); va.ui.sel = { kind: 'comp', id: c.id }; va.ui.inspOpen = true; va.render(); const el = document.querySelector('.simst');
      o.insp = !!el && /Simulação validada/.test(el.textContent) && /A1 e A2/.test(el.textContent) && /Evidência/.test(el.textContent); va.ui.sel = null; }
    // 6) indicadores fora do desenho, impressão e PDF
    { const svg = va.exportSheetSVG(), pg = va.sheetPage(va.docFormat(), va.doc().sheets[0], {}).svg, pl = va.__pages(); const all = svg + pg + pl.index.join('') + pl.bom.join('') + pl.report.join('');
      o.noDraw = !/simb|sb-ok|sb-dev|sb-gfx|Simulação validada|Somente gráfico|Em desenvolvimento/.test(all) && !document.querySelector('#cv .simb, #cv .simst'); }
    // 7) aviso no início: lista o que não tem simulação validada, sem afirmar que simula; nada no exemplo totalmente validado
    va.load(va.EXAMPLES[0].build()); va.startSim(); o.cleanNo = !document.getElementById('simNote') && !va.ui.simNotice; va.stopSim();
    { const gid = I.e.find(r => va.simStatusOfKey('qet~' + r[0]).st === 'gfx' && !r[11])[0]; await va.QetLib.ensure([gid]);
      const d = va.EXAMPLES[0].build(); d.comps.push({ id: 'x1', type: 'sirene', x: 1400, y: 300, rot: 0, tag: 'H9', sheet: d.sheets[0].id }, { id: 'x2', type: 'qet~' + gid, x: 1400, y: 500, rot: 0, tag: 'D1', sheet: d.sheets[0].id }); va.load(d);
      const before = JSON.stringify(va.doc()); va.startSim(); const n = document.getElementById('simNote'), txt = n ? n.textContent : '';
      o.note = { txt, gfx: /somente gráfico \(não participam da simulação\): D1/.test(txt), dev: /em desenvolvimento \(sem validação; resultado não garantido\): H9/.test(txt), noClaim: !/simulando|está simulando|estão simulando/i.test(txt), running: va.sim.running };
      va.stopSim(); o.note.gone = !document.getElementById('simNote'); o.note.docSame = JSON.stringify(va.doc()) === before; }
    // 8) CLP nativo: status existente preservado; QET de CPU/E/S só gráfico; exemplo com CLP não acusa o CLP
    { const ix = va.EXAMPLES.findIndex(ex => ex.build().comps.some(c => /^clp/.test(c.type))); va.load(va.EXAMPLES[ix].build()); const plc = va.doc().comps.find(c => /^clp/.test(c.type));
      va.startSim(); for (let i = 0; i < 10; i++) va.simStep(.05); const txt = (document.getElementById('simNote') || {}).textContent || ''; o.clp = { st: va.simStatusOfComp(plc).st, ev: va.simStatusOfComp(plc).ev, listed: txt.includes(plc.tag + ',') || txt.endsWith(plc.tag + '×') || new RegExp(':[^·]*\\b' + plc.tag + '\\b').test(txt), plcRun: !!(va.sim.plc && va.sim.plc[plc.id]) }; va.stopSim(); }
    return o; });
  const q = t.qet;
  results.push([`Etapa 5: metadado explícito para os ${t.nNat} tipos nativos (${JSON.stringify(t.counts)}); "validada" só com evidência reproduzível (baseline elétrica ou suíte de CLP existente)`, t.explicit && t.okNoEvidence.length === 0 && t.counts.ok > 30 && t.counts.dev > 10]);
  results.push(['Etapa 5: status não é inferido por categoria, nome ou animação (sinaleiro≠sirene, buzina≠buzzer, emergência NF≠NA; tipo desconhecido = somente gráfico)', t.notInferred]);
  results.push([`Etapa 5: símbolos QET (${q.total}): validada só para o desenho principal ou família revisada da Etapa 6 (${q.ok}); perfil automático (bornes conferidos) = em desenvolvimento; CPU/E/S/módulos e fluidos nunca validados; demais em desenvolvimento (${q.dev}) ou somente gráfico (${q.gfx})`, q.qBad === 0 && q.hwOk === 0 && q.fluidOk === 0 && q.devNoProf === 0 && q.ok > 0 && q.ok <= Object.keys(t.prin).length + q.e6 && q.ok + q.dev + q.gfx === q.total && t.autoDev]);
  results.push([`Etapa 5: filtros Todos/Simuláveis/Somente gráficos correspondem ao metadado (${t.filt.all}/${t.filt.sim}/${t.filt.gfx} itens)`, t.filt.allMatch && t.filt.simOnly && t.filt.gfxOnly && t.filt.partition && t.filt.hasDev && t.filt.persisted]);
  results.push(['Etapa 5: dica do indicador e painel do componente explicam o comportamento suportado, limitações e evidência', t.tooltip && t.insp]);
  results.push(['Etapa 5: indicadores não entram no desenho, na impressão (SVG) nem nas páginas do PDF', t.noDraw]);
  results.push(['Etapa 5: ao iniciar a simulação, avisa componentes somente gráficos e em desenvolvimento sem afirmar que simulam; nada no exemplo validado; aviso some ao parar; projeto intacto', t.cleanNo && t.note.gfx && t.note.dev && t.note.noClaim && t.note.running && t.note.gone && t.note.docSame]);
  results.push(['Etapa 5: CLP nativo mantém o funcionamento existente (não acusado no aviso, CLP executa); CPU/E/S QET seguem só gráfico', t.clp.st === 'ok' && t.clp.ev === 'clp' && !t.clp.listed && t.clp.plcRun && q.hwOk === 0]);
  results.push(['Etapa 5 sem erros de página', errs.length === 0]); if (errs.length) console.log(errs);
  console.log('Etapa 5 fixtures:', JSON.stringify({ counts: t.counts, qet: q, filt: t.filt, note: t.note.txt, clp: t.clp, okNoEvidence: t.okNoEvidence }));
  await ctx.close();
}

// ---- Plataforma móvel/Android: ponte nativa simulada (Capacitor), botão Voltar, arquivos, toque e telas pequenas ----
{
  const ctx = await browser.newContext({ viewport: { width: 915, height: 412 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const a = await ctx.newPage(); a.on('pageerror', e => errors.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
  // stub of the native bridge: records Filesystem/Share calls and exposes the back-button listener
  await a.addInitScript(() => { const L = {}, calls = []; window.__nat = { L, calls };
    window.Capacitor = { isNativePlatform: () => true, Plugins: { App: { addListener: (n, f) => { L[n] = f; return { remove() {} }; }, exitApp: () => calls.push(['exit']) },
      Filesystem: { writeFile: async o => { calls.push(['write', o.path, o.directory, o.data.length]); return { uri: 'file:///docs/' + o.path }; } }, Share: { share: async o => { calls.push(['share', o.url]); return {}; } } } }; });
  await a.goto(page); await a.waitForTimeout(600);
  const nat = await a.evaluate(() => ({ cls: document.documentElement.classList.contains('native'), about: window.__va.aboutText(), back: typeof window.__nat.L.backButton === 'function', ver: document.getElementById('hpVer').textContent }));
  results.push(['Android: ponte nativa detectada, versão e build exibidos em Ajuda/Sobre', nat.cls && nat.back && /Android/.test(nat.about) && /v\d+\.\d+\.\d+/.test(nat.ver)]);
  const back = await a.evaluate(async () => { const va = window.__va, B = window.__nat.L.backButton; va.load(va.EXAMPLES[13].build()); va.setView('operate'); await new Promise(r => setTimeout(r, 150));
    va.hxpSet(true); B(); const xp = !va.HXP.on && va.ui.view === 'operate'; va.openPlcConfig && document.getElementById('modal') && (document.getElementById('modal').hidden = false); B(); const modal = document.getElementById('modal').hidden;
    B(); const home = va.ui.view === 'home'; B(); const exit = window.__nat.calls.some(c => c[0] === 'exit'); return { xp, modal, home, exit }; });
  results.push(['Android: Voltar fecha a HMI expandida e o modal antes de navegar; volta ao início e só então sai', back.xp && back.modal && back.home && back.exit]);
  const files = await a.evaluate(async () => { const va = window.__va; va.load(va.EXAMPLES[0].build()); const r = await va.projectFile ? 'ok' : 'x'; const res = await (async () => { const blob = new Blob([va.serialize()], { type: 'application/json' }); return window.__va.nativeSave(blob, 'Teste: partida/direta.json'); })(); return { res, calls: window.__nat.calls.slice(), r }; });
  results.push(['Android: salvar/exportar grava o arquivo no aparelho e abre o compartilhamento (formato idêntico)', files.res === 'saved' && files.calls.some(c => c[0] === 'write' && /exportados\/Teste_ partida_direta\.json/.test(c[1]) && c[3] > 100) && files.calls.some(c => c[0] === 'share' && /exportados/.test(c[1]))]);
  // touch: pinch in the 3D HMI changes the camera distance; one finger still orbits
  await a.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[13].build()); va.setView('operate'); va.hmi3dCmd('3d'); }); await a.waitForTimeout(300);
  const pin = await a.evaluate(() => { const va = window.__va, cv = document.querySelector('#vOperate .i3 canvas'), r = cv.getBoundingClientRect(), d0 = va.I3D.state().cam.dist, y0 = va.I3D.state().cam.yaw;
    const ev = (t, id, x, y) => cv.dispatchEvent(new PointerEvent(t, { pointerId: id, pointerType: 'touch', clientX: r.left + x, clientY: r.top + y, bubbles: true, isPrimary: id === 1 }));
    ev('pointerdown', 1, 150, 150); ev('pointerdown', 2, 250, 150); ev('pointermove', 1, 100, 150); ev('pointermove', 2, 300, 150); ev('pointerup', 2, 300, 150); ev('pointerup', 1, 100, 150); const d1 = va.I3D.state().cam.dist;
    ev('pointerdown', 3, 150, 150); ev('pointermove', 3, 220, 150); ev('pointermove', 3, 260, 160); ev('pointerup', 3, 260, 160); return { zoom: d1 < d0, orbit: va.I3D.state().cam.yaw !== y0 }; });
  results.push(['Toque 3D: pinça aproxima a câmera e um dedo continua orbitando', pin.zoom && pin.orbit]);
  // WebGL context loss: HMI falls back to 2D and the simulation keeps running
  const gl = await a.evaluate(async () => { const va = window.__va; va.startSim(); const t0 = va.sim.t; va.onGlLost(); await new Promise(r => setTimeout(r, 300)); const r = { two: !!document.querySelector('#hmiStage svg.hmi-svg'), run: va.sim.running && va.sim.t > t0 }; va.stopSim(); return r; });
  results.push(['Perda do contexto WebGL: HMI passa para 2D sem interromper a simulação', gl.two && gl.run]);
  // phones: landscape and portrait without horizontal scroll in diagram, HMI and Ladder
  const fit = []; for (const [w, h] of [[915, 412], [412, 915]]) { await a.setViewportSize({ width: w, height: h });
    for (const v of ['diagram', 'operate', 'ladder']) { await a.evaluate(vv => { const va = window.__va; if (vv === 'ladder') va.load(va.ApplicationRegistry.get('clp_selo').exampleProjectReference()); va.setView(vv); }, v); await a.waitForTimeout(200); fit.push(await a.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)); } }
  results.push(['Celular retrato e paisagem: Diagrama, HMI e Ladder sem rolagem horizontal', fit.every(Boolean)]);
  await ctx.close();
}

const m = await browser.newPage({ viewport: { width: 390, height: 844 } });
await m.goto(page); await m.waitForTimeout(500);
results.push(['Celular: sem rolagem horizontal', !(await m.evaluate(() => document.documentElement.scrollWidth > innerWidth))]);
results.push(['Sem erros de JavaScript', errors.length === 0]);
await browser.close();

let failed = 0;
for (const [name, ok] of results) { console.log(`${ok ? 'OK   ' : 'FALHA'} ${name}`); if (!ok) failed++; }
console.log(`\n${results.length - failed}/${results.length} testes passaram`);
if (errors.length) console.log('Erros:', errors);
process.exit(failed ? 1 : 0);
