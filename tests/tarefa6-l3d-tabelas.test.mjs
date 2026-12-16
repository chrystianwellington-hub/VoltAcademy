// Tarefa 6 · Lote 3 · L3-D — tabela de nomenclatura e sumário das folhas desenhados na folha (sempre atualizados)
// e dados manuais da lista de materiais (reserva e observação por item), salvos só quando preenchidos.
// Uso: node scripts/build-standalone.mjs && node tests/tarefa6-l3d-tabelas.test.mjs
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
await p.goto(URL); await p.waitForFunction(() => window.__va && window.__va.insertTable);
const monta = (i = 0) => p.evaluate(i => { const va = window.__va, d = va.EXAMPLES[i].build(); delete d.app; va.load(d); va.setView('diagram'); va.render(); return va.doc().sheets.length; }, i);

// T1 — nomenclatura: uma tabela na folha atual, uma linha por componente com TAG, ordenada, com folha.coluna+linha
{
  await monta(0);
  const r = await p.evaluate(() => { const va = window.__va, d = va.doc(), sh0 = d.sheets.map(s => s.id), out = va.insertTable('nom'), c = out[0];
    const real = d.comps.filter(x => x.tag && x.type !== 'juncao' && !/^ann_/.test(x.type) && !va.TYPES[x.type].notag);
    const D = va.tblData(c), g = document.querySelector('#cv .tblx[data-tbl="nom"]');
    const k1 = real.find(x => x.type === 'bobina');
    const R = va.compRect(c), hit = q => R[0] < q[2] && R[2] > q[0] && R[1] < q[3] && R[3] > q[1];
    const placed = c.sheet === sh0[0] ? d.sheets.length === sh0.length && !d.comps.some(x => x !== c && x.sheet === c.sheet && hit(va.compRect(x))) : d.sheets.length === sh0.length + 1 && c.sheet === d.sheets[d.sheets.length - 1].id;
    return { n: out.length, sheetSame: placed, onSheet: c.sheet === sh0[0], rows: D.rows.length, real: real.length,
      sorted: D.rows.map(r => r[0]).join() === [...D.rows.map(r => r[0])].sort((a, b) => a.localeCompare(b, 'pt', { numeric: true })).join(),
      locOk: D.rows.some(r => r[0] === k1.tag && r[2] === va.gridLoc(k1)), dom: !!g && +g.dataset.rows === D.rows.length, txt: g ? g.textContent.includes(k1.tag) : false };
  });
  ok('T1 Inserir tabela de nomenclatura: 1 tabela num espaço livre da folha atual (sem cobrir símbolos) ou numa folha nova no fim, 1 linha por componente com TAG, ordem de TAG e posição folha.coluna+linha', r.n === 1 && r.sheetSame && r.rows === r.real && r.sorted && r.locOk && r.dom && r.txt, r);
}
// T1b — folha com espaço: a tabela fica na própria folha, sem folha nova; projeto sem componentes mostra "Sem itens"
{
  const r = await p.evaluate(() => { const va = window.__va; va.load({ kind: 'comandos-eletricos', version: 6, comps: [], wires: [], sheets: [{ id: 's1', name: 'Folha 1' }] }); va.setView('diagram'); va.render();
    const c = va.insertTable('nom')[0], g = document.querySelector('#cv .tblx'); return { sheets: va.doc().sheets.length, same: c.sheet === 's1', empty: !!g && g.textContent.includes('Sem itens nesta parte') }; });
  ok('T1b folha com espaço livre: a tabela entra na folha atual sem criar folha; sem componentes mostra "Sem itens nesta parte"', r.sheets === 1 && r.same && r.empty, r);
}
// T2 — atualização automática ao mudar TAG e ao incluir componente
{
  await monta(0);
  const r = await p.evaluate(() => { const va = window.__va, t = va.insertTable('nom')[0], d = va.doc(), n0 = va.tblData(t).rows.length;
    const k = d.comps.find(c => c.type === 'bobina'); k.tag = 'KZ9'; va.commitNow(); va.render();
    const has = [...document.querySelectorAll('#cv .tblx text')].some(x => x.textContent === 'KZ9');
    va.addComp('sinaleiro', 400, 400); va.commitNow(); va.render();
    return { has, n0, n1: va.tblData(t).rows.length, dom: +document.querySelector('#cv .tblx').dataset.rows };
  });
  ok('T2 a tabela se atualiza sozinha: TAG renomeada aparece e componente novo ganha linha', r.has && r.n1 === r.n0 + 1 && r.dom === r.n1, r);
}
// T3 — sumário das folhas
{
  await monta(1);
  const r = await p.evaluate(() => { const va = window.__va, d = va.doc(), c = va.insertTable('sum')[0], D = va.tblData(c);
    const a = D.rows.length === d.sheets.length && D.rows.every((r, i) => r[1] === d.sheets[i].name && r[0] === String(va.folioLabel(d, d.sheets[i])));
    d.sheets[1].name = 'Comando renomeado'; va.commitNow(); va.render();
    return { a, sheets: d.sheets.length, ren: [...document.querySelectorAll('#cv .tblx[data-tbl="sum"] text')].some(t => t.textContent === 'Comando renomeado'), head: D.cols.map(x => x[0]) };
  });
  ok('T3 Inserir sumário das folhas: uma linha por folha (número, nome, descrição) e o nome renomeado aparece', r.a && r.ren && r.head.join() === 'Folha,Nome,Descrição', r);
}
// T4/T5 — mais linhas que cabem: partes em folhas novas no fim, em um único passo de desfazer
{
  await monta(0);
  const r = await p.evaluate(() => { const va = window.__va, d = va.doc();
    for (let i = 0; i < 40; i++) va.addComp('sinaleiro', 200 + (i % 8) * 80, 200 + Math.floor(i / 8) * 80); va.commitNow();
    const before = d.sheets.map(s => s.id).join(), h0 = va.histIdx(), total = va.tblRowsAll('nom').length;
    const out = va.insertTable('nom'), ds = va.doc().sheets, D = out.map(c => va.tblData(c));
    const r = { total, parts: out.length, exp: Math.ceil(total / 24), keep: ds.slice(0, before.split(',').length).map(s => s.id).join() === before,
      newAtEnd: out.slice(1).every(c => ds.findIndex(s => s.id === c.sheet) >= before.split(',').length), sum: D.reduce((a, x) => a + x.rows.length, 0),
      max: Math.max(...D.map(x => x.rows.length)), titles: D.map(x => x.title), h: va.histIdx() - h0 };
    va.undo(); r.undo = va.doc().sheets.map(s => s.id).join() === before && !va.doc().comps.some(c => c.type === 'ann_tabela'); return r;
  });
  ok('T4 mais de 24 linhas: a tabela é dividida em partes (≤ 24 linhas cada) em folhas novas no fim, sem reordenar as existentes', r.parts === r.exp && r.parts >= 2 && r.keep && r.newAtEnd && r.sum === r.total && r.max <= 24 && /parte 1\/\d/.test(r.titles[0]), r);
  ok('T5 a inserção é um único passo do histórico e desfazer remove tabelas e folhas criadas', r.h === 1 && r.undo, r);
}
// T6 — salvar/abrir preserva; campos inválidos são corrigidos
{
  const r = await p.evaluate(() => { const va = window.__va, d = va.EXAMPLES[0].build(); delete d.app;
    d.comps.push({ id: 'tb1', type: 'ann_tabela', x: 100, y: 100, rot: 0, sheet: d.sheets[0].id, tk: 'sum', tp: 0 }, { id: 'tb2', type: 'ann_tabela', x: 100, y: 600, rot: 0, sheet: d.sheets[0].id, tk: '<x>', tp: -5 });
    va.load(d); const j = JSON.parse(va.serialize()), a = j.comps.find(c => c.id === 'tb1'), b = j.comps.find(c => c.id === 'tb2');
    va.load(j); const a2 = va.doc().comps.find(c => c.id === 'tb1');
    return { a: [a.tk, a.tp], b: [b.tk, b.tp], a2: [a2.tk, a2.tp], v: j.version, k: j.kind };
  });
  ok('T6 salvar e abrir preservam tipo e parte; tipo inválido vira nomenclatura e parte negativa vira 0; formato 6 inalterado', r.a.join() === 'sum,0' && r.b.join() === 'nom,0' && r.a2.join() === 'sum,0' && r.v === 6 && r.k === 'comandos-eletricos', r);
}
// T7 — SVG exportado traz a tabela; .qet leva a tabela como texto estático + retângulo
{
  await monta(0);
  const r = await p.evaluate(() => { const va = window.__va; const c = va.insertTable('nom')[0], D = va.tblData(c), svg = va.exportSheetSVG();
    const x = va.qetExportDoc().xml, tag = D.rows[0][0]; const back = va.qetImportDoc(x, 'l3d.qet').d;
    return { svg: svg.includes('data-tbl="nom"') && svg.includes('Nomenclatura dos componentes'), title: x.includes('text="Nomenclatura dos componentes"'), row: x.includes(`text="${tag} | `), rect: /<shape type="Rectangle"/.test(x),
      back: back.comps.some(c => c.type === 'ann_texto' && String(c.text).startsWith(tag + ' | ')) };
  });
  ok('T7 SVG exportado contém a tabela; o .qet leva título, cabeçalho e linhas como textos estáticos e a moldura como retângulo (reimportados como texto)', r.svg && r.title && r.row && r.rect && r.back, r);
}
// T8 — a tabela é só desenho: fora da BOM, da simulação e das verificações
{
  await monta(0);
  const r = await p.evaluate(() => { const va = window.__va, b0 = JSON.stringify(va.bomOf().rows), v0 = va.vpCheck().length; va.insertTable('nom'); va.insertTable('sum');
    return { bom: JSON.stringify(va.bomOf().rows) === b0, vp: va.vpCheck().length - v0, sim: !va.TYPES.ann_tabela.sim, ann: !!va.TYPES.ann_tabela.ann };
  });
  ok('T8 tabelas não entram na lista de materiais, na simulação nem no painel de verificação', r.bom && r.vp === 0 && r.sim && r.ann, r);
}
// T9 — lista de materiais sem dados manuais fica igual
{
  await monta(0);
  const r = await p.evaluate(() => { const va = window.__va, B = va.bomOf(), h = va.docSectionHTML(); const m = h.match(/<section id="bomSec">[\s\S]*?<\/thead>/)[0];
    return { cols: va.bomCols(B).length, th: (m.match(/<th>/g) || []).length, save: va.serialize().includes('"bomx"'), keyHidden: !Object.keys(B.rows[0]).includes('key') && !!B.rows[0].key };
  });
  ok('T9 sem dados manuais a lista de materiais tem as 11 colunas de antes e o arquivo não ganha "bomx"', r.cols === 11 && r.th === 11 && !r.save && r.keyHidden, r);
}
// T10 — editar dados manuais: reserva e observação, total = qtd + reserva, um passo de desfazer
{
  const h0 = await p.evaluate(() => { window.__va.runAction('proj.bomedit'); return window.__va.histIdx(); });
  await p.waitForSelector('#bxDlg');
  await p.fill('#bxDlg [data-bxi="0"] [data-bx="extra"]', '2'); await p.fill('#bxDlg [data-bxi="0"] [data-bx="obs"]', 'Comprar com o painel');
  await p.click('#bxOk');
  const r = await p.evaluate(h0 => { const va = window.__va, B = va.bomOf(), r0 = B.rows[0], h = va.docSectionHTML(), cols = va.bomCols(B);
    const tr = h.match(/<section id="bomSec">[\s\S]*?<tbody>\s*(<tr[\s\S]*?<\/tr>)/)[1];
    const pl = va.planDocument(); const pdfCols = JSON.stringify(pl).includes('Observação');
    const res = { n: Object.keys(va.doc().bomx || {}).length, dh: va.histIdx() - h0, cols: cols.length, wsum: +cols.reduce((a, c) => a + c[1], 0).toFixed(3), total: tr.includes(`<b>${r0.qty + 2}</b>`), obs: tr.includes('Comprar com o painel'), pdfCols,
      modal: document.querySelector('#modal').hidden };
    va.undo(); res.undo = !va.doc().bomx; va.redo(); res.redo = !!va.doc().bomx; return res;
  }, h0);
  ok('T10 Lista de materiais: dados manuais… grava reserva e observação; lista e PDF ganham Reserva/Total/Observação com total = qtd + reserva', r.n === 1 && r.cols === 14 && Math.abs(r.wsum - 1) < .01 && r.total && r.obs && r.modal && r.pdfCols, r);
  ok('T11 aplicar é um único passo do histórico (desfazer/refazer)', r.dh === 1 && r.undo && r.redo, r);
}
// T12 — dados manuais salvos e saneados ao abrir
{
  const r = await p.evaluate(() => { const va = window.__va, j = JSON.parse(va.serialize()), k = Object.keys(j.bomx)[0], kept = j.bomx[k];
    j.bomx[k + 'x'] = { extra: -3, obs: '' }; j.bomx.lixo = 'texto'; j.bomx.mal = { extra: 1e9, obs: '<script>alert(1)</script>' + 'a'.repeat(400) };
    va.load(j); const b = va.doc().bomx;
    const bad = { comps: j.comps, wires: j.wires, sheets: j.sheets, bomx: [1, 2] }; va.load(bad); const arr = va.doc().bomx;
    return { kept: JSON.stringify(b[k]) === JSON.stringify(kept), drop: !(k + 'x' in b) && !('lixo' in b), mal: b.mal && b.mal.extra === 9999 && !/[<>]/.test(b.mal.obs) && b.mal.obs.length <= 200, arr: arr === undefined };
  });
  ok('T12 dados manuais voltam ao abrir; entradas vazias, não-objeto, negativas, enormes ou com marcação são corrigidas ou descartadas', r.kept && r.drop && r.mal && r.arr, r);
}
// T13 — menu Projeto e registro de ações
{
  const r = await p.evaluate(() => { const va = window.__va, m = JSON.stringify(va.wsMenuItems()); return { m: ['proj.nomtable', 'proj.sumtable', 'proj.bomedit'].every(k => m.includes(`"${k}"`)),
    q: ['diagrameditor.add_nomenclature', 'diagrameditor.add_summary', 'diagrameditor.manage_material_list'].every(q => va.ACTIONS.some(a => a.qet === q)) }; });
  ok('T13 menu Projeto tem os 3 comandos e o registro liga add_nomenclature, add_summary e manage_material_list', r.m && r.q, r);
}
ok('T14 nenhum erro de página', errors.length === 0, errors);
await browser.close();
const falhas = results.filter(r => !r[1]).length;
console.log(`\nTarefa 6 · L3-D tabelas e lista de materiais: ${results.length - falhas}/${results.length} aprovados${falhas ? ` · ${falhas} FALHA(S)` : ''}`);
process.exit(falhas ? 1 : 0);
