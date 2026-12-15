// Tarefa 5 · fase T5-F — regras de numeração no .qet (decisão 1): ler e gravar conductors/element/folio_autonums,
// freezeLabel, folio="%autonum" + auto_page_num; campos só do VoltAcademy na propriedade voltacademy_autonum.
// Conteúdo 100% sintético (gerado aqui a partir de um projeto VoltAcademy; nenhum arquivo do QElectroTech).
// Uso: node scripts/build-standalone.mjs && node tests/tarefa5f-autonum-qet.test.mjs
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch();
const p = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
const errors = [];
p.on('pageerror', e => errors.push(e.message));
await p.goto(pathToFileURL(join(here, '../dist/VoltAcademy-Comandos-Eletricos.html')).href);
await p.waitForFunction(() => window.__va && window.__va.anQetImport);
const results = [];
const ok = (name, pass, obs) => { results.push([name, !!pass]); console.log(`${pass ? 'OK   ' : 'FALHA'} ${name}${pass || obs === undefined ? '' : '  · ' + JSON.stringify(obs).slice(0, 900)}`); };

// .qet sintético: projeto VoltAcademy de 2 folhas exportado, com blocos de regras escritos aqui
await p.evaluate(() => { const va = window.__va;
  const C = (id, type, sheet, x, y, tag) => ({ id, type, sheet, x, y, rot: 0, tag });
  window.__base = () => { va.load({ kind: 'comandos-eletricos', version: 6, project: 'Teste T5-F', sheets: [{ id: 's1', name: 'Comando' }, { id: 's2', name: 'Sinalização' }],
    comps: [C('a1', 'botao_na', 's1', 200, 200, 'S1'), C('a2', 'bobina', 's1', 200, 500, 'K1'), C('b1', 'sinaleiro', 's2', 300, 300, 'H1'), C('b2', 'borne', 's2', 300, 600, 'X1')],
    wires: [{ id: 'w1', a: { c: 'a1', t: 'b' }, b: { c: 'a2', t: 'a' }, no: 1 }, { id: 'w2', a: { c: 'b1', t: 'b' }, b: { c: 'b2', t: 'a' } }] }); va.setView('diagram'); va.render(); };
  window.__base();
  const RULES = `<newdiagrams><border cols="17"/><conductors_autonums auto_break_conductors="false" current_autonum="Fio da folha" freeze_new_conductors="false">`
    + `<conductor_autonum formula="%id-%seqt_1" title="Fio da folha"><part increase="1" value="" type="idfolio"/><part increase="1" value="-" type="string"/><part increase="1" value="5" type="ten"/></conductor_autonum>`
    + `<conductor_autonum formula="%sequ_1" title="Simples"><part increase="2" value="100" type="unit"/></conductor_autonum></conductors_autonums>`
    + `<folio_autonums><folio_autonum title="Pág"><part increase="1" value="P" type="string"/><part increase="1" value="1" type="unit"/></folio_autonum></folio_autonums>`
    + `<element_autonums freeze_new_elements="true" current_autonum="Equip"><element_autonum formula="%prefix%sequ_1" title="Equip"><part increase="1" value="" type="elementprefix"/><part increase="1" value="7" type="unit"/></element_autonum></element_autonums></newdiagrams>`;
  window.__rules = RULES;
  window.__qet = () => { const x = va.qetExportDoc().xml.replace(/<newdiagrams>[\s\S]*?<\/newdiagrams>/, '');
    return x.replace(/(<project[^>]*>)/, `$1${RULES}`).replace(/(<diagram\b[^>]*?)folio="[^"]*"/, '$1folio="%autonum" auto_page_num="Pág"')
      .replace(/(<conductor\b[^>]*?)freezeLabel="false"/, '$1freezeLabel="true"').replace(/(<element\b[^>]*?)freezeLabel="false"/, '$1freezeLabel="true"'); };
});
const imp = () => p.evaluate(() => { const va = window.__va, { d } = va.qetImportDoc(window.__qetText, 'sintetico.qet'); va.qetImportApply(d, 'open'); return true; });

// F1 — leitura das regras, regra em uso, congelar novos, regra de folha
await p.evaluate(() => { window.__qetText = window.__qet(); });
await imp();
const F1 = await p.evaluate(() => { const va = window.__va, d = va.doc(), a = d.autonum;
  return { cond: Object.values(a.cond.schemes).map(s => s.title + ':' + va.anFormula(s.parts)).join(','), cur: a.cond.schemes[a.cond.cur].title, ef: a.elem.freezeNew, ecur: a.elem.schemes[a.elem.cur].title,
    fol: Object.values(a.folio.schemes).map(s => s.title).join(','), an: d.sheets[0].an && a.folio.schemes[d.sheets[0].an].title, lab: va.folioLabel(d, d.sheets[0]), inc: a.cond.schemes[Object.keys(a.cond.schemes)[1]].parts[0].inc }; });
ok('F1 importa as regras do .qet: condutor "Fio da folha" (%id-%seqt_1, em uso) e "Simples" (+2); elemento "Equip" em uso e Congelar novos; folha "Pág" ligada à folha 1 por auto_page_num (rótulo P1)',
  F1.cond === 'Fio da folha:%id-%seqt_1,Simples:%sequ_1' && F1.cur === 'Fio da folha' && F1.ef === true && F1.ecur === 'Equip' && F1.fol === 'Pág' && F1.an === 'Pág' && F1.lab === 'P1' && F1.inc === 2, F1);

// F2 — freezeLabel ↔ congelado; condutor sem número recebe pela regra em uso ao abrir
const F2 = await p.evaluate(() => { const va = window.__va, d = va.doc(); const r = { wnf: d.wires.filter(w => w.nf).length, cnf: d.comps.filter(c => c.nf).length };
  const b1 = d.comps.find(c => c.tag === 'H1'); d.comps.push({ id: 'n1', type: 'borne', sheet: b1.sheet, x: 700, y: 300, rot: 0, tag: 'X9' }); d.wires.push({ id: 'wn', a: { c: b1.id, t: 'a' }, b: { c: 'n1', t: 'a' } }); va.commitNow(); r.nos = String(d.wires.find(w => w.id === 'wn').no);
  const x1 = va.qetExportDoc().xml; r.out = (x1.match(/<conductor\b[^>]*freezeLabel="true"/g) || []).length + '/' + (x1.match(/<element\b[^>]*freezeLabel="true"/g) || []).length;
  for (const w of d.wires) delete w.nf; for (const c of d.comps) delete c.nf; va.commitNow(); const x2 = va.qetExportDoc().xml; r.out2 = (x2.match(/freezeLabel="true"/g) || []).length; return r; });
ok('F2 freezeLabel="true" vira número/TAG congelado e volta "true" ao exportar; descongelado → "false"; condutor novo na folha 2 recebe "2-05" pela regra em uso', F2.wnf >= 1 && F2.cnf === 1 && F2.out === '1/1' && F2.out2 === 0 && F2.nos === '2-05', F2);

// F3 — regras não alteradas: blocos voltam iguais (inclusive atributos que o VoltAcademy não usa)
await p.evaluate(() => { window.__base(); window.__qetText = window.__qet().replace(/(<conductor\b[^>]*?)freezeLabel="true"/, '$1freezeLabel="false"').replace('value="5" type="ten"', 'value="5" type="ten"'); });
await p.evaluate(() => { const va = window.__va, d0 = va.qetImportDoc(window.__qetText, 's.qet').d; d0.wires.forEach(w => { if (w.no == null) w.no = 9; }); va.load(d0); });
const F3 = await p.evaluate(() => { const va = window.__va, ex = va.qetExportDoc().xml, D = new DOMParser(), A = D.parseFromString(window.__rules, 'application/xml'), B = D.parseFromString(ex, 'application/xml'), S = new XMLSerializer();
  return ['conductors_autonums', 'folio_autonums', 'element_autonums'].map(t => S.serializeToString(A.getElementsByTagName(t)[0]) === S.serializeToString(B.getElementsByTagName(t)[0])).join(',') + '|' + /auto_break_conductors="false"/.test(ex) + '|' + !B.getElementsByTagName('parsererror').length; });
ok('F3 sem alteração nas regras, os 3 blocos voltam idênticos ao .qet de origem (auto_break_conductors incluído); XML válido', F3 === 'true,true,true|true|true', F3);

// F4 — regras alteradas no VoltAcademy: bloco regravado; o QElectroTech lê o novo título, fórmula e a regra em uso
const F4 = await p.evaluate(() => { const va = window.__va, a = JSON.parse(JSON.stringify(va.doc().autonum)), ids = Object.keys(a.cond.schemes);
  a.cond.schemes[ids[1]].title = 'Simples B'; a.cond.schemes[ids[1]].parts = [{ t: 'string', v: 'W' }, { t: 'hundred', v: 3, inc: 1 }]; a.cond.cur = ids[1]; a.cond.freezeNew = true; va.anApplyCfg(a);
  const ex = va.qetExportDoc().xml, B = new DOMParser().parseFromString(ex, 'application/xml'), cn = B.getElementsByTagName('conductors_autonums')[0], it = [...cn.getElementsByTagName('conductor_autonum')].map(e => e.getAttribute('title') + ':' + e.getAttribute('formula')).join(',');
  const again = va.qetImportDoc(ex, 'rt.qet').d.autonum; return { it, cur: cn.getAttribute('current_autonum'), fz: cn.getAttribute('freeze_new_conductors'), ab: cn.getAttribute('auto_break_conductors'), same: JSON.stringify(va.anSan(again)) === JSON.stringify(va.doc().autonum) }; });
ok('F4 regra editada no VoltAcademy: bloco regravado ("Simples B" = W%seqh_1, em uso, congelar novos), atributo extra mantido; reabrir dá as mesmas regras', F4.it === 'Fio da folha:%id-%seqt_1,Simples B:W%seqh_1' && F4.cur === 'Simples B' && F4.fz === 'true' && F4.ab === 'false' && F4.same, F4);

// F5 — campos só do VoltAcademy voltam; se o .qet for editado no QElectroTech, valem as regras do .qet (política e status mantidos)
const F5 = await p.evaluate(() => { const va = window.__va, a = JSON.parse(JSON.stringify(va.doc().autonum)), eid = Object.keys(a.elem.schemes)[0];
  a.cond.policy = 'existing'; a.status = 'install'; a.xref = 'folio'; a.elem.schemes[eid].perPrefix = true; a.folio.cur = Object.keys(a.folio.schemes)[0]; a.elem.schemes[eid].parts[1].fmt = '00'; va.anApplyCfg(a);
  const d = va.doc(); d.comps[2].an = eid; va.commitNow(); const ex = va.qetExportDoc().xml;
  const r1 = va.qetImportDoc(ex, 'rt.qet').d, A1 = va.anSan(r1.autonum);
  const edited = ex.replace('title="Simples B"', 'title="Editada no QET"').replace('current_autonum="Simples B"', 'current_autonum="Editada no QET"');
  const A2 = va.anSan(va.qetImportDoc(edited, 'ed.qet').d.autonum);
  return { same: JSON.stringify(A1) === JSON.stringify(d.autonum), an: r1.comps[2].an === eid, ed: Object.values(A2.cond.schemes).map(s => s.title).join(','), edCur: A2.cond.schemes[A2.cond.cur].title, pol: A2.cond.policy, st: A2.status, xr: A2.xref, prop: (ex.match(/name="voltacademy_autonum"/g) || []).length }; });
ok('F5 política, status, referência pela folha, contagem por prefixo, máscara, regra de folha em uso e regra do elemento voltam iguais; editadas no QElectroTech → valem as do .qet, com política/status/referência mantidos',
  F5.same && F5.an && F5.prop === 1 && F5.ed === 'Fio da folha,Editada no QET' && F5.edCur === 'Editada no QET' && F5.pol === 'existing' && F5.st === 'install' && F5.xr === 'folio', F5);

// F6 — projeto sem regras: exportação igual a antes (sem blocos novos nem propriedade)
const F6 = await p.evaluate(() => { const va = window.__va; window.__base(); const ex = va.qetExportDoc().xml;
  const again = va.qetImportDoc(ex, 'x.qet').d; return { blocks: /_autonums/.test(ex), prop: /voltacademy_autonum/.test(ex), nd: /<newdiagrams/.test(ex), an: again.autonum === undefined }; });
ok('F6 projeto sem regras: .qet sem blocos de regras, sem newdiagrams novo e sem propriedade; reabrir continua sem regras', !F6.blocks && !F6.prop && !F6.nd && F6.an, F6);

// F7 — projeto VoltAcademy com regras criadas aqui: .qet novo traz os 3 blocos dentro de <newdiagrams>; folha com %autonum leva auto_page_num
const F7 = await p.evaluate(() => { const va = window.__va; window.__base();
  va.anApplyCfg({ cond: { cur: 'c1', schemes: { c1: { title: 'Fio', parts: [{ t: 'string', v: 'F' }, { t: 'unit', v: 10, inc: 5 }] } } }, folio: { schemes: { f1: { title: 'Folha E', parts: [{ t: 'string', v: 'E' }, { t: 'idfolio' }] } } } });
  va.anFolioApply(va.anFolioPlan({ scope: 'project', rule: 'f1' }));
  const ex = va.qetExportDoc().xml, B = new DOMParser().parseFromString(ex, 'application/xml'), nd = B.getElementsByTagName('newdiagrams')[0];
  const r = { kids: nd ? [...nd.children].map(e => e.tagName).join(',') : '', apn: [...B.getElementsByTagName('diagram')].map(g => g.getAttribute('folio') + '/' + g.getAttribute('auto_page_num')).join(','), valid: !B.getElementsByTagName('parsererror').length };
  const again = va.qetImportDoc(ex, 'n.qet').d; va.qetImportApply(again, 'open'); const d = va.doc(); r.lab = d.sheets.map(s => va.folioLabel(d, s)).join(','); r.same = JSON.stringify(d.autonum.cond) !== undefined; return r; });
ok('F7 projeto novo com regras: <newdiagrams> com conductors/element/folio_autonums; folhas com folio="%autonum" e auto_page_num="Folha E"; reabrir → E1, E2', F7.kids === 'conductors_autonums,element_autonums,folio_autonums' && F7.apn === '%autonum/Folha E,%autonum/Folha E' && F7.valid && F7.lab === 'E1,E2', F7);

// F8 — conteúdo hostil ou fora do limite: sanitizado, sem erro, XML válido
const F8 = await p.evaluate(() => { const va = window.__va; window.__base();
  const many = Array.from({ length: 60 }, (_, i) => `<conductor_autonum title="R${i}"><part type="unit" value="${i}" increase="1"/></conductor_autonum>`).join('');
  const bad = `<newdiagrams><conductors_autonums current_autonum="&lt;img src=x onerror=alert(1)&gt;" freeze_new_conductors="yes"><conductor_autonum title="&lt;img src=x onerror=alert(1)&gt;" formula="x"><part type="desconhecido" value="1"/><part type="unit" value="99999999999" increase="-5"/><part type="string" value="&quot;&lt;b&gt;"/></conductor_autonum>${many}</conductors_autonums><element_autonums><element_autonum title="vazia"><part type="?"/></element_autonum></element_autonums></newdiagrams>`;
  const t = va.qetExportDoc().xml.replace(/(<project[^>]*>)/, `$1${bad}`), { d } = va.qetImportDoc(t, 'hostil.qet'); va.qetImportApply(d, 'open'); const a = va.doc().autonum, S = Object.values(a.cond.schemes);
  const ex = va.qetExportDoc().xml; return { n: S.length, t0: S[0].title, p0: JSON.stringify(S[0].parts), fz: !!a.cond.freezeNew, cur: a.cond.cur || '', el: !!a.elem, valid: !new DOMParser().parseFromString(ex, 'application/xml').getElementsByTagName('parsererror').length, html: /<img/i.test(JSON.stringify(a)) }; });
ok('F8 regras hostis/fora do limite: título sem marcação, parte desconhecida descartada, valores limitados, no máximo 40 regras, regra vazia ignorada, freeze inválido = falso; regra em uso achada pelo título já limpo; .qet exportado válido',
  F8.n === 40 && !F8.html && !/[<>"]/.test(F8.t0) && F8.p0 === '[{"t":"unit","v":1,"inc":1},{"t":"string","v":"b"}]' && !F8.fz && F8.cur === 'q1' && !F8.el && F8.valid, F8);

// F10 — o QElectroTech lê a regra de condutor em uso por folha (<diagram conductorAutonum freezeNewConductor freezeNewElement>)
const F10 = await p.evaluate(() => { const va = window.__va, r = {};
  window.__base(); const d = va.doc(); d.autonum = { cond: { cur: 'w', freezeNew: true, schemes: { w: { title: 'Fio W', parts: [{ t: 'string', v: 'W' }, { t: 'unit', v: 1, inc: 1 }] } } }, elem: { schemes: {} } }; va.commitNow();
  const dg = va.qetExportDoc().xml.match(/<diagram\b[^>]*>/g) || []; r.n = dg.length;
  r.allCond = dg.every(x => /conductorAutonum="Fio W"/.test(x) && /freezeNewConductor="true"/.test(x) && /freezeNewElement="false"/.test(x));
  // .qet com regra diferente em cada folha e nenhuma em uso no projeto (o VoltAcademy tem uma regra em uso só): não inventa regra em uso
  window.__base(); const t1 = window.__qet().replace('current_autonum="Fio da folha"', 'current_autonum=""').replace(/(<diagram\b)/, '$1 conductorAutonum="Simples"');
  let o = va.qetImportDoc(t1, 'a.qet'); va.qetImportApply(o.d, 'open'); r.cur = va.doc().autonum.cond.cur || '';
  // regra igual à importada: valores por folha do .qet voltam como estavam (folha com regra diferente da do projeto)
  window.__base(); const t2 = window.__qet().replace(/(<diagram\b)/, '$1 conductorAutonum="Simples"'); o = va.qetImportDoc(t2, 'b.qet'); va.qetImportApply(o.d, 'open');
  r.kept = /<diagram\b[^>]*conductorAutonum="Simples"/.test(va.qetExportDoc().xml);
  return r; });
ok('F10 exportação escreve conductorAutonum/freezeNew… em cada <diagram>; regra por folha do .qet não vira regra em uso do projeto; folha importada sem mudança mantém o valor original', F10.n >= 2 && F10.allCond && F10.cur === '' && F10.kept, F10);

ok('T5-F sem erros de página', errors.length === 0, errors.slice(0, 5));
await browser.close();
const nOk = results.filter(r => r[1]).length;
console.log(`Numeração automática — .qet (T5-F): ${nOk}/${results.length} testes passaram`);
process.exit(nOk === results.length ? 0 : 1);
