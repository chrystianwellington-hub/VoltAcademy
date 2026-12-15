// Tarefa 5 · fase T5-A — motor de numeração automática (partes, contadores, regras padrão, fórmula ⇄ partes, modelo de dados opcional).
// Conteúdo de teste sintético, criado aqui. Uso: node scripts/build-standalone.mjs && node tests/tarefa5a-autonum-motor.test.mjs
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
await p.waitForFunction(() => window.__va && window.__va.EXAMPLES && window.__va.anRun);
const results = [];
const ok = (name, pass, obs) => { results.push([name, !!pass]); console.log(`${pass ? 'OK   ' : 'FALHA'} ${name}${pass || obs === undefined ? '' : '  · ' + JSON.stringify(obs).slice(0, 900)}`); };
const run = (fn, arg) => p.evaluate(fn, arg);

// A1 — sanitização do modelo
const A1 = await run(() => { const va = window.__va, J = JSON.stringify, S = va.anSan;
  const good = S({ cond: { cur: 'fio', policy: 'new', freezeNew: true, schemes: { fio: { title: 'Fio', parts: [{ t: 'idfolio' }, { t: 'ten', v: 38, inc: 1 }] } } }, status: 'install' });
  const junk = S({ cond: { cur: 'x', policy: 'zz', schemes: { 'a b': { parts: [{ t: 'unit' }] }, ok: { title: '<b>"x"</b>', parts: [{ t: 'evil' }, { t: 'string', v: 'A<script>' }, { t: 'unit', v: -5, inc: 99999, fmt: '0a' }, { t: 'wrap', mod: 5000 }] } } }, folio: { freezeNew: true }, status: 'x', evil: 1 });
  return { good, junk, empty: [S(null), S([]), S({}), S({ cond: {} }), S('x')].every(x => x === undefined), many: Object.keys(S({ elem: { schemes: Object.fromEntries(Array.from({ length: 60 }, (_, i) => ['s' + i, { parts: [{ t: 'unit' }] }])) } }).elem.schemes).length,
    gj: J(good) === J({ cond: { schemes: { fio: { title: 'Fio', parts: [{ t: 'idfolio' }, { t: 'ten', v: 38, inc: 1 }] } }, cur: 'fio', policy: 'new', freezeNew: true }, status: 'install' }) }; });
const jk = A1.junk && A1.junk.cond && A1.junk.cond.schemes.ok;
ok('A1 doc.autonum: regra válida mantida, lixo/limites corrigidos, vazio vira undefined, máx. 40 regras', A1.gj && A1.empty && A1.many === 40 && jk && !A1.junk.cond.schemes['a b'] && !A1.junk.cond.cur && !A1.junk.cond.policy && !A1.junk.folio && !A1.junk.status && !('evil' in A1.junk)
  && jk.title === 'bx/b' && jk.parts.length === 3 && jk.parts[0].v === 'Ascript' && jk.parts[1].v === 1 && jk.parts[1].inc === 1 && !jk.parts[1].fmt && jk.parts[2].mod === 0, A1);

// A2 — contadores simples, preenchimento e incremento
const A2 = await run(() => { const va = window.__va, R = (parts, n = 4) => va.anRun({ parts }, Array.from({ length: n }, () => ({}))).labels.join(',');
  return { unit: R([{ t: 'unit', v: 1, inc: 1 }]), ten: R([{ t: 'ten', v: 8, inc: 1 }]), hund: R([{ t: 'hundred', v: 1, inc: 5 }]), fmt: R([{ t: 'unit', v: 7, inc: 1, fmt: '0000' }]), fix: R([{ t: 'string', v: 'X-' }, { t: 'unit', v: 1, inc: 2 }, { t: 'string', v: '/A' }]), inc0: R([{ t: 'unit', v: 3, inc: 0 }], 3) }; });
ok('A2 contadores: 1,2,3 · dois dígitos 08,09,10 · três dígitos 001,006 · máscara 0007 · prefixo/sufixo e incremento 2', A2.unit === '1,2,3,4' && A2.ten === '08,09,10,11' && A2.hund === '001,006,011,016' && A2.fmt === '0007,0008,0009,0010' && A2.fix === 'X-1/A,X-3/A,X-5/A,X-7/A' && A2.inc0 === '3,3,3', A2);

// A3 — contador cíclico com transporte (inclusive encadeado)
const A3 = await run(() => { const va = window.__va, R = (parts, n) => va.anRun({ parts }, Array.from({ length: n }, () => ({}))).labels.join(',');
  return { one: R([{ t: 'unit', v: 1, inc: 0 }, { t: 'string', v: '.' }, { t: 'wrap', v: 8, inc: 1, mod: 10 }], 4),
    chain: R([{ t: 'unit', v: 1, inc: 0 }, { t: 'string', v: ':' }, { t: 'wrap', v: 1, inc: 0, mod: 2 }, { t: 'string', v: ':' }, { t: 'wrap', v: 2, inc: 1, mod: 3 }], 4), nomod: R([{ t: 'wrap', v: 0, inc: 1, mod: 0 }], 3) }; });
ok('A3 cíclico: 1.8,1.9,2.0,2.1 · transporte encadeado 1:1:2 → 2:0:0 · módulo 0 = sem ciclo', A3.one === '1.8,1.9,2.0,2.1' && A3.chain === '1:1:2,2:0:0,2:0:1,2:0:2' && A3.nomod === '0,1,2', A3);

// A4 — contador alfabético
const A4 = await run(() => { const va = window.__va, I = va.anAlphaInc;
  return { seq: va.anRun({ parts: [{ t: 'alpha', v: 'x', inc: 1 }] }, Array.from({ length: 4 }, () => ({}))).labels.join(','), az: I('az'), zz: I('zz'), Z: I('AZ'), e: I(''), inc2: va.anPreview({ parts: [{ t: 'alpha', v: 'a', inc: 2 }] }, 3).join(',') }; });
ok('A4 letras: x,y,z,aa · az→ba · zz→aaa · AZ→BA · incremento 2: a,c,e', A4.seq === 'x,y,z,aa' && A4.az === 'ba' && A4.zz === 'aaa' && A4.Z === 'BA' && A4.e === 'a' && A4.inc2 === 'a,c,e', A4);

// A5 — contadores por folha reiniciam no valor inicial; contadores do projeto não
const A5 = await run(() => { const va = window.__va, ctx = [['s1', 1], ['s1', 1], ['s2', 2], ['s1', 1], ['s3', 3]].map(([sheet, id]) => ({ sheet, id }));
  const per = va.anRun({ parts: [{ t: 'idfolio' }, { t: 'string', v: '-' }, { t: 'tenfolio', v: 1, inc: 1, init: 1 }] }, ctx).labels.join(','),
    init5 = va.anRun({ parts: [{ t: 'unitfolio', v: 1, inc: 1, init: 5 }] }, ctx).labels.join(','),
    glob = va.anRun({ parts: [{ t: 'idfolio' }, { t: 'ten', v: 38, inc: 1 }] }, ctx).labels.join(',');
  return { per, init5, glob }; });
ok('A5 por folha: 1-01,1-02,2-01,1-03,3-01 · reinício no valor inicial 5 · "%id%seqt_1" do QET (valor 38): 138,139,240,141,342', A5.per === '1-01,1-02,2-01,1-03,3-01' && A5.init5 === '5,6,5,7,5' && A5.glob === '138,139,240,141,342', A5);

// A6 — regra padrão de elementos (por prefixo) e rótulos ocupados pulados
const A6 = await run(() => { const va = window.__va, D = va.anDefault('elem'), C = ['K', 'K', 'S', 'K', 'S'].map(prefix => ({ prefix }));
  return { a: va.anRun(D, C).labels.join(','), b: va.anRun(D, C, { taken: new Set(['K2', 'S1']), unique: true }).labels.join(','), u: va.anRun({ parts: [{ t: 'unit', v: 1, inc: 1 }] }, [{}, {}, {}], { unique: true, taken: ['2'] }).labels.join(','), z: va.anRun({ parts: [{ t: 'unit', v: 1, inc: 0 }] }, [{}, {}], { unique: true }).labels.join(','), r: va.anRun({ parts: [{ t: 'unit', v: 1, inc: 0 }] }, [{}, {}]).labels.join(','), c: va.anRun(va.anDefault('cond'), Array.from({ length: 4 }, () => ({}))).labels.join(','), f: va.anRun(va.anDefault('folio'), [1, 2, 3].map(id => ({ id }))).labels.join(',') }; });
ok('A6 regras padrão: TAG K1,K2,S1,K3,S2 (pulando ocupados: K1,K3,S2,K4,S3) · fio 1,2,3,4 · folha 1,2,3 · repetição só bloqueada quando pedido', A6.u === '1,3,4' && A6.z === '1,1' && A6.r === '1,1' && A6.a === 'K1,K2,S1,K3,S2' && A6.b === 'K1,K3,S2,K4,S3' && A6.c === '1,2,3,4' && A6.f === '1,2,3', A6);

// A7 — fórmula ⇄ partes (formato .qet)
const A7 = await run(() => { const va = window.__va, F = va.anFormula, P = va.anParts, ty = ps => ps.map(x => x.t + (x.t === 'string' ? '=' + x.v : '')).join(' ');
  const mix = [{ t: 'elementprefix' }, { t: 'string', v: 'PE:' }, { t: 'unit' }, { t: 'string', v: '.' }, { t: 'wrap', mod: 10 }, { t: 'unitfolio' }, { t: 'tenfolio' }, { t: 'hundredfolio' }, { t: 'hundred' }, { t: 'alpha' }, { t: 'unitplant' }, { t: 'locmach' }];
  const fm = F(mix.map(va.anPartSan));
  return { ind: F([{ t: 'idfolio' }, { t: 'ten', v: 38 }]), eq: F([{ t: 'idfolio' }, { t: 'elementprefix' }, { t: 'unit' }]), fm, back: ty(P(fm)), want: ty(mix).replace('unitplant', 'unit'),
    misc: ty(P('%F-%M%LM/%c%l %total %{x}')), same: F(P('%id%seqt_1')) === '%id%seqt_1' && F(P('%prefixPE:%sequ_1')) === '%prefixPE:%sequ_1' }; });
ok('A7 fórmula: "%id%seqt_1", "%id%prefix%sequ_1", índices por tipo (%sequ_1…%sequ_2), ida e volta das partes; texto desconhecido vira texto fixo',
  A7.ind === '%id%seqt_1' && A7.eq === '%id%prefix%sequ_1' && A7.fm === '%prefixPE:%sequ_1.%seqw_1%sequf_1%seqtf_1%seqhf_1%seqh_1%seqa_1%sequ_2%LM' && A7.back === A7.want && A7.same
  && A7.misc === 'folio string=- plant locmach string=/ elementcolumn elementline string= %total %{x}', A7);

// A8 — o motor não altera a regra recebida e devolve o "próximo valor"
const A8 = await run(() => { const va = window.__va, s = { parts: [{ t: 'string', v: 'W' }, { t: 'unit', v: 10, inc: 2 }, { t: 'unitfolio', v: 1, inc: 1, init: 1 }] }, before = JSON.stringify(s);
  const r = va.anRun(s, [{ sheet: 'a' }, { sheet: 'a' }, { sheet: 'b' }]); return { same: JSON.stringify(s) === before, labels: r.labels.join(','), next: r.parts[1].v, f: r.parts[2].v }; });
ok('A8 o motor é puro: regra recebida intacta; devolve o próximo valor do contador do projeto (16)', A8.same && A8.labels === 'W101,W122,W141' && A8.next === 16 && A8.f === 1, A8);

// A9 — projetos sem numeração: arquivo idêntico (exemplos e exercícios)
const A9 = await run(() => { const va = window.__va, bad = [];
  for (const E of va.EXAMPLES) { const d = E.build(); va.load(d); const s1 = va.serialize(); va.load(JSON.parse(s1)); const s2 = va.serialize(); if (s1 !== s2 || /"autonum"|"nf"|"an":/.test(s1)) bad.push(E.name || E.id); }
  return { n: va.EXAMPLES.length, bad }; });
ok(`A9 ${A9.n} exemplos sem numeração automática: salvar → abrir → salvar idêntico, sem campos novos no arquivo`, A9.n > 5 && !A9.bad.length, A9);

// A10 — campos novos sobrevivem a salvar/abrir; inválidos são descartados
const A10 = await run(() => { const va = window.__va, d = JSON.parse(va.serialize());
  d.autonum = { cond: { cur: 'w', schemes: { w: { title: 'Fio', parts: [{ t: 'string', v: 'W' }, { t: 'ten', v: 1, inc: 1 }] } } }, folio: { cur: 'f', schemes: { f: { title: 'Folha', parts: [{ t: 'string', v: 'E-' }, { t: 'ten', v: 1, inc: 1 }] } } } };
  d.sheets[0].an = 'f'; if (d.sheets[1]) d.sheets[1].an = 'bad id!';
  d.comps[0].nf = true; d.comps[0].an = 'w'; if (d.comps[1]) { d.comps[1].nf = 'sim'; d.comps[1].an = 5; } if (d.wires[0]) d.wires[0].nf = true;
  va.load(d); const o = JSON.parse(va.serialize());
  return { an: JSON.stringify(o.autonum) === JSON.stringify(va.anSan(d.autonum)), s0: o.sheets[0].an, s1: o.sheets[1] ? o.sheets[1].an : null, c0: [o.comps[0].nf, o.comps[0].an], c1: o.comps[1] ? [o.comps[1].nf, o.comps[1].an] : [], w0: o.wires[0] ? o.wires[0].nf : true,
    cfg: va.anCfg(va.doc(), 'cond'), sc: va.anScheme(va.doc(), 'cond').title, sd: va.anScheme(va.doc(), 'elem').title }; });
ok('A10 regras, regra da folha e congelados sobrevivem a salvar/abrir; valores inválidos descartados; padrão quando não há regra', A10.an && A10.s0 === 'f' && A10.s1 == null && A10.c0[0] === true && A10.c0[1] === 'w' && A10.c1[0] === undefined && A10.c1[1] === undefined && A10.w0 === true
  && A10.cfg.policy === 'both' && A10.cfg.cur === 'w' && A10.sc === 'Fio' && A10.sd === 'Padrão', A10);

// A11 — contexto real do projeto (folha, rótulo, instalação) e equivalência com "Renumerar TAGs"
const A11 = await run(() => { const va = window.__va, E = va.EXAMPLES.find(e => { const d = e.build(); return d.comps.filter(c => /^[A-Za-z]+\d+$/.test(c.tag || '')).length >= 6; }), d = E.build(); delete d.app;
  va.load(d); const D = va.doc(); D.meta = { ...(D.meta || {}), plant: 'P1' };
  const ctx = va.anCtx(D, D.sheets[0], { prefix: 'K' }), lab = va.anRun({ parts: va.anParts('%M-%id.%F/%prefix') }, [ctx]).labels[0];
  return { ctx: [ctx.id, ctx.F, ctx.M, ctx.sheet === D.sheets[0].id], lab, want: 'P1-1.' + ctx.F + '/K' }; });
ok('A11 contexto real: instalação, nº e rótulo da folha entram na fórmula (%M-%id.%F/%prefix)', A11.ctx[0] === 1 && A11.ctx[2] === 'P1' && A11.ctx[3] && A11.lab === A11.want, A11);

ok('T5-A sem erros de página', errors.length === 0, errors.slice(0, 5));
await browser.close();
const nOk = results.filter(r => r[1]).length;
console.log(`Numeração automática — motor (T5-A): ${nOk}/${results.length} testes passaram`);
process.exit(nOk === results.length ? 0 : 1);
