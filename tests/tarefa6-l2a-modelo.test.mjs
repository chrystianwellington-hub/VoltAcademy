// Tarefa 6 · Lote 2 · L2-A — novo projeto a partir de um projeto-modelo (projeto aberto, exemplo ou arquivo):
// copia folhas, cartuchos, variáveis e regras de numeração (contadores reiniciados); componentes só se pedido.
// Uso: node scripts/build-standalone.mjs && node tests/tarefa6-l2a-modelo.test.mjs
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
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
await p.goto(URL); await p.waitForFunction(() => window.__va && window.__va.projectFromModel);

// Modelo: exemplo com 3 folhas variadas, cartucho de modelo, variáveis, regras de numeração com contadores avançados,
// revisão, status de obra, logo/empresa/autor, vínculo de aplicação e pid.
const modelo = await p.evaluate(() => { const va = window.__va, d = va.EXAMPLES[1].build();
  d.project = 'Modelo da planta'; d.author = 'Equipe E'; d.company = 'ACME'; d.vars = { OBRA: 'Linha 3', CLIENTE: 'Fábrica' };
  d.sheets.push({ id: 's9', name: 'Bornes', desc: 'régua X1', size: 'A4', orient: 'retrato', cols: 8, rows: 10, noRulV: true, rev: 'B', date: '2026-01-02', vars: { SETOR: 'Painel' } });
  va.load(d); const D = va.doc(); va.sheetModelApply(D, D.sheets[0], 'inferior');
  D.revs = [{ i: 'A', d: '2026-01-01', a: 'E', t: 'Emissão' }]; D.pid = 'P0123456789';
  const a = { cond: { cur: 'r1', policy: 'new', freezeNew: true, schemes: { r1: { title: 'Fio W', parts: [{ t: 'string', v: 'W' }, { t: 'unit', v: 57, inc: 1 }] } } },
    elem: { cur: 'e1', schemes: { e1: { title: 'TAG', parts: [{ t: 'elementprefix' }, { t: 'unit', v: 9, inc: 1 }], perPrefix: true } } }, status: 'built' };
  D.autonum = va.anSan(a); va.commitNow(); va.render();
  return JSON.parse(va.serialize()); });

const novoDoc = () => p.evaluate(() => JSON.parse(window.__va.serialize()));
const esperaForma = (n, M, { comps }) => {
  const sh = (a, b) => JSON.stringify(a.map(s => { const o = { ...s }; delete o.rev; delete o.date; return o; })) === JSON.stringify(b);
  return sh(M.sheets, n.sheets) && JSON.stringify(n.tbt) === JSON.stringify(M.tbt) && JSON.stringify(n.vars) === JSON.stringify(M.vars) && n.company === M.company && n.author === M.author
    && (comps ? n.comps.length === M.comps.length && n.wires.length === M.wires.length : n.comps.length === 0 && n.wires.length === 0);
};

// M1 — pelo diálogo de novo projeto (Home › Novo projeto › "A partir de um projeto-modelo…"), modelo = projeto aberto, sem componentes
let n1;
{
  await p.evaluate(() => window.__va.sheetDialog('new')); await p.waitForSelector('#dFromModel');
  await p.click('#dFromModel'); await p.waitForSelector('#mpSrc');
  const info = await p.evaluate(() => ({ src: document.querySelector('#mpSrc').value, nome: document.querySelector('#mpName').value, info: document.querySelector('#mpInfo').textContent, comps: document.querySelector('#mpComps').checked }));
  await p.fill('#mpName', 'Linha 4'); await p.click('#mpGo'); await p.waitForTimeout(200);
  n1 = await novoDoc();
  ok('M1 "A partir de um projeto-modelo…" no novo projeto: prévia do que o modelo tem; sem marcar, copia folhas, cartuchos, variáveis, empresa e autor, sem componentes nem condutores',
    info.src === 'cur' && info.nome === 'Modelo da planta (novo)' && /3 folha\(s\) · 2 regra\(s\) de numeração · 1 modelo\(s\) de cartucho · 2 variável\(is\)/.test(info.info) && info.comps === false
    && n1.project === 'Linha 4' && esperaForma(n1, modelo, { comps: false }) && n1.sheets[0].tb === modelo.sheets[0].tb && n1.sheets[2].noRulV === true && n1.sheets[2].vars.SETOR === 'Painel', { info, n1: { project: n1.project, sheets: n1.sheets.length, comps: n1.comps.length } });
}

// M2 — regras de numeração iguais, contadores reiniciados; sem status de obra, revisões, pid, aplicação nem revisão/data por folha
{
  const a = n1.autonum || {}, m = modelo.autonum;
  const regras = a.cond && a.cond.policy === 'new' && a.cond.freezeNew === true && a.cond.cur === 'r1' && a.cond.schemes.r1.title === 'Fio W' && a.elem.schemes.e1.perPrefix === true;
  const cont = a.cond.schemes.r1.parts[1].v === 1 && m.cond.schemes.r1.parts[1].v === 57 && a.elem.schemes.e1.parts[1].v === 1 && m.elem.schemes.e1.parts[1].v === 9;
  ok('M2 regras de numeração copiadas (política, congelamento, regra atual, por prefixo) com contadores reiniciados; projeto novo sem status de obra, revisões, pid, aplicação, revisão/data por folha',
    regras && cont && !a.status && m.status === 'built' && !n1.revs && !n1.pid && !n1.app && modelo.pid === 'P0123456789' && !n1.sheets[2].rev && !n1.sheets[2].date, { a, revs: n1.revs, pid: n1.pid, app: n1.app });
}

// M3 — o projeto novo é independente: editar e salvar o novo não muda o modelo (arquivo); o modelo é um objeto diferente
{
  const r = await p.evaluate(m => { const va = window.__va; const d = va.projectFromModel(m, {}); d.sheets[0].name = 'Mudou'; d.vars.OBRA = 'Outra'; return [m.sheets[0].name, m.vars.OBRA, d.sheets[0] !== m.sheets[0]]; }, modelo);
  ok('M3 o projeto novo não fica ligado ao modelo (mudar o novo não altera o modelo)', r[0] === modelo.sheets[0].name && r[1] === 'Linha 3' && r[2], r);
}

// M4 — exemplo como modelo, com componentes: TAGs, condutores e simulação iguais ao exemplo
{
  const r = await p.evaluate(() => { const va = window.__va, i = 0, base = va.EXAMPLES[i].build();
    const sig = () => { const d = va.doc(), run = t => { for (let k = 0; k < t / 0.05; k++) va.simStep(0.05); }, on = () => Object.keys(va.sim.coils).filter(k => va.sim.coils[k]).sort().join(',');
      va.startSim(); run(.2); const a = on(); va.sim.pressed.add(d.comps.find(c => c.tag === 'S1').id); va.solve(); run(.3); va.sim.pressed.clear(); va.solve(); run(.3); const b = on(); va.stopSim(); return a + '>' + b; };
    va.load(base); const sig0 = sig(), tags0 = va.doc().comps.map(c => c.tag).join(), w0 = va.doc().wires.length;
    return { sig0, tags0, w0 }; });
  await p.click('#bMenu'); await p.waitForSelector('#gMenu:not([hidden])'); await p.click('#gMenu [data-gm="newmodel"]'); await p.waitForSelector('#mpSrc');
  await p.selectOption('#mpSrc', 'ex:0'); await p.check('#mpComps'); await p.click('#mpGo'); await p.waitForTimeout(200);
  const r2 = await p.evaluate(() => { const va = window.__va, d = va.doc();
    const sig = () => { const d = va.doc(), run = t => { for (let k = 0; k < t / 0.05; k++) va.simStep(0.05); }, on = () => Object.keys(va.sim.coils).filter(k => va.sim.coils[k]).sort().join(',');
      va.startSim(); run(.2); const a = on(); va.sim.pressed.add(d.comps.find(c => c.tag === 'S1').id); va.solve(); run(.3); va.sim.pressed.clear(); va.solve(); run(.3); const b = on(); va.stopSim(); return a + '>' + b; };
    return { nome: d.project, tags: d.comps.map(c => c.tag).join(), w: d.wires.length, sig: sig(), app: !!d.app }; });
  const ex0 = await p.evaluate(() => window.__va.EXAMPLES[0].title);
  ok('M4 menu Projeto › "Novo projeto a partir de modelo…" com um exemplo e "copiar componentes": TAGs, condutores e simulação iguais ao exemplo, sem vínculo de aplicação',
    r2.nome === `${ex0} (novo)` && r2.tags === r.tags0 && r2.w === r.w0 && r2.sig === r.sig0 && r.sig0 === '>K1' && !r2.app, { r, r2, ex0 });
}

// M5 — arquivo do computador como modelo (.voltacademy); arquivo inválido mostra mensagem e não cria nada
{
  const dir = mkdtempSync(join(tmpdir(), 'va-l2a-')), fOk = join(dir, 'modelo.voltacademy'), fBad = join(dir, 'ruim.json');
  writeFileSync(fOk, JSON.stringify({ format: 'voltacademy-projeto', formatVersion: 1, ...modelo })); writeFileSync(fBad, '{"nada": true}');
  const h0 = await p.evaluate(() => window.__va.doc().project);
  await p.evaluate(() => window.__va.modelProjectDialog()); await p.waitForSelector('#mpSrc');
  let fc = p.waitForEvent('filechooser'); await p.selectOption('#mpSrc', 'file'); await (await fc).setFiles(fBad); await p.waitForTimeout(200);
  const bad = await p.evaluate(() => [document.querySelector('#mpMsg').textContent, document.querySelector('#mpGo').disabled, window.__va.doc().project]);
  fc = p.waitForEvent('filechooser'); await p.selectOption('#mpSrc', 'ex:1'); await p.selectOption('#mpSrc', 'file'); await (await fc).setFiles(fOk); await p.waitForTimeout(200);
  const info = await p.evaluate(() => [document.querySelector('#mpFile').textContent, document.querySelector('#mpInfo').textContent]);
  await p.click('#mpGo'); await p.waitForTimeout(200); const n = await novoDoc();
  ok('M5 arquivo .voltacademy como modelo cria o projeto com a forma do arquivo; arquivo inválido mostra o motivo e não cria nada',
    /não é um projeto/.test(bad[0]) && bad[1] === true && bad[2] === h0 && /modelo\.voltacademy/.test(info[0]) && /3 folha/.test(info[1]) && esperaForma(n, modelo, { comps: false }) && n.project === 'Modelo da planta (novo)', { bad, info, project: n.project });
}

// M6 — cancelar não cria nada; projeto criado pode ser salvo e reaberto igual (formato v6 inalterado)
{
  const before = await p.evaluate(() => window.__va.serialize());
  await p.evaluate(() => window.__va.modelProjectDialog()); await p.waitForSelector('#mpSrc'); await p.click('#modal [data-close]'); await p.waitForTimeout(100);
  const after = await p.evaluate(() => window.__va.serialize());
  const rt = await p.evaluate(() => { const va = window.__va, j = va.serialize(), o = JSON.parse(j); va.load(o); return [o.kind, o.version, va.serialize() === j]; });
  ok('M6 cancelar não altera o projeto aberto; o projeto criado salva e reabre igual (kind comandos-eletricos, versão 6)', before === after && rt[0] === 'comandos-eletricos' && rt[1] === 6 && rt[2], { rt });
}

ok('M7 sem erros de página', errors.length === 0, errors.slice(0, 5));
await browser.close();
const bad = results.filter(r => !r[1]).length;
console.log(`\nL2-A projeto a partir de modelo: ${results.length - bad}/${results.length} aprovados`);
process.exit(bad ? 1 : 0);
