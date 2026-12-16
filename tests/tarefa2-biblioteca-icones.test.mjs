// Tarefa 2 — navegação por ícones na Biblioteca VoltAcademy (Biblioteca / Favoritos / Recentes / Meus componentes).
// Cobre os testes de aceite do documento da tarefa: alternar os quatro ícones; cada tela só com o seu conteúdo;
// favoritos e recentes antigos preservados; marcar/desmarcar favorito; inserção entra em Recentes; importar .elmt;
// criar/editar símbolo; pastas pessoais (mover, renomear); inserir símbolo pessoal; salvar/reabrir projeto com o
// símbolo; busca e filtros; créditos fora da Biblioteca e presentes em Ajuda → Sobre · Licenças e créditos.
// O .elmt de teste é gerado pelo próprio VoltAcademy a partir de um símbolo nativo (nenhum arquivo externo).
// Uso: node scripts/build-standalone.mjs && node tests/tarefa2-biblioteca-icones.test.mjs
import { createRequire } from 'node:module';
import { dirname, join, extname } from 'node:path';
import http from 'node:http';
import { existsSync, readFileSync, writeFileSync, mkdtempSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const DIST = join(here, '../dist');
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
// preferências "antigas" (formato anterior a esta tarefa), gravadas só na primeira carga da página
await ctx.addInitScript(() => {
  try { delete window.showSaveFilePicker; } catch (e) {}
  if (localStorage.getItem('t2.seed')) return; localStorage.setItem('t2.seed', '1');
  localStorage.setItem('va.qet.fav', JSON.stringify(['bobina']));
  localStorage.setItem('va.qet.recent', JSON.stringify(['disjuntor_motor', 'bobina']));
});
const p = await ctx.newPage();
const errors = [];
p.on('pageerror', e => errors.push(e.message));
// Servido por HTTP local: no Chromium, páginas file:// às vezes perdem as gravações de localStorage ao recarregar
// (reproduzido também numa página vazia), o que tornaria instáveis os testes de persistência.
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.md': 'text/markdown', '.txt': 'text/plain' };
const srv = http.createServer((q, r) => { const f = join(DIST, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(DIST) || !existsSync(f) || !statSync(f).isFile()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const URL = `http://127.0.0.1:${srv.address().port}/VoltAcademy-Comandos-Eletricos.html`;
const boot = async () => { await p.waitForFunction(() => window.__va && window.__va.EXAMPLES && window.__va.libSetTab); await p.evaluate(async () => { const va = window.__va; await va.QetLib.loadIndex(); va.load(va.EXAMPLES[0].build()); }); };
await p.goto(URL); await boot();
const results = [];
const ok = (name, pass, obs) => { results.push([name, !!pass]); console.log(`${pass ? 'OK   ' : 'FALHA'} ${name}${pass || obs === undefined ? '' : '  · ' + JSON.stringify(obs).slice(0, 900)}`); };
const wait = ms => p.waitForTimeout(ms);
const open = async () => { await p.evaluate(() => { const va = window.__va; va.setView('diagram'); va.ui.activeCategory = null; va.setActiveCategory('Biblioteca'); va.render(); }); await wait(500); };
const state = () => p.evaluate(() => { const d = document.getElementById('drawer'), f = document.getElementById('folders');
  return { tabs: [...document.querySelectorAll('#libNav [data-ltab]')].map(b => [b.dataset.ltab, b.title, b.getAttribute('role'), b.getAttribute('aria-selected')]),
    nav: !document.getElementById('libNav').hidden, name: document.getElementById('drName').textContent, screens: [...f.querySelectorAll('[data-lscreen]')].map(e => e.dataset.lscreen),
    tree: !!f.querySelector('.ltree'), favNode: !!f.querySelector('[data-lnode="fav"],[data-lnode="recent"],[data-lnode="user"]'),
    parts: [...f.querySelectorAll('[data-part],[data-qneed]')].map(e => e.dataset.part || e.dataset.qneed),
    search: getComputedStyle(d.querySelector('.search')).display, simf: getComputedStyle(document.getElementById('simF')).display,
    brand: /QElectroTech|Créditos/i.test(d.textContent) }; });
const tab = async k => { await p.click(`#libTab-${k}`); await wait(400); return state(); };

await p.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[0].build()); });
await open();

// 1) quatro ícones, cada tela com o seu conteúdo
const S = {}; for (const k of ['lib', 'fav', 'recent', 'user']) S[k] = await tab(k);
ok('T2-1 barra vertical com quatro ícones independentes (Biblioteca, Favoritos, Recentes, Meus componentes) e um selecionado por vez',
  S.lib.nav && S.lib.tabs.map(t => t[1]).join('|') === 'Biblioteca|Favoritos|Recentes|Meus componentes' && S.lib.tabs.every(t => t[2] === 'tab')
  && ['lib', 'fav', 'recent', 'user'].every(k => S[k].tabs.filter(t => t[3] === 'true').map(t => t[0]).join() === k), S.lib.tabs);
ok('T2-2 cada tela mostra somente o seu conteúdo (árvore só na Biblioteca; Favoritos/Recentes/Meus componentes não são nós da árvore)',
  ['lib', 'fav', 'recent', 'user'].every(k => S[k].screens.join() === k) && S.lib.tree && !S.fav.tree && !S.recent.tree && !S.user.tree && !S.lib.favNode
  && S.lib.search !== 'none' && S.fav.search === 'none' && S.recent.simf === 'none' && S.user.search === 'none'
  && S.lib.name === 'Biblioteca VoltAcademy' && S.fav.name === 'Favoritos' && S.recent.name === 'Recentes' && S.user.name === 'Meus componentes', S);
ok('T2-3 favoritos e recentes antigos continuam (mesmas chaves va.qet.fav / va.qet.recent, ordem preservada)',
  S.fav.parts.join() === 'bobina' && S.recent.parts.join() === 'disjuntor_motor,bobina'
  && await p.evaluate(() => localStorage.getItem('va.qet.recent') === JSON.stringify(['disjuntor_motor', 'bobina'])), { fav: S.fav.parts, rec: S.recent.parts });

// 2) marcar/desmarcar favorito: reflete na Biblioteca e persiste
await tab('lib');
await p.evaluate(() => { const s = document.getElementById('search'); s.value = 'disjuntor motor'; s.dispatchEvent(new Event('input')); }); await wait(500);
await p.click('#folders [data-qfav="disjuntor_motor"]'); await wait(300);
const f1 = await tab('fav');
await p.click('#folders [data-lscreen="fav"] [data-qfav="bobina"]'); await wait(300);
const f2 = await state();
await tab('lib'); const starLib = await p.evaluate(() => { const b = document.querySelector('#folders [data-qfav="disjuntor_motor"]'); return b && b.getAttribute('aria-pressed'); });
await p.reload(); await boot(); await open(); const f3 = await tab('fav');
ok('T2-4 marcar/desmarcar favorito sem duplicar: aparece em Favoritos, sai ao desmarcar, estrela atualizada na Biblioteca e persiste após recarregar',
  f1.parts.join() === 'disjuntor_motor,bobina' && f2.parts.join() === 'disjuntor_motor' && starLib === 'true' && f3.parts.join() === 'disjuntor_motor'
  && await p.evaluate(() => JSON.parse(localStorage.getItem('va.qet.fav')).join() === 'disjuntor_motor'), { f1: f1.parts, f2: f2.parts, starLib, f3: f3.parts });

// 3) busca e filtros na tela Biblioteca
await tab('lib');
const sr = await p.evaluate(async () => { const va = window.__va, s = document.getElementById('search'), q = v => { s.value = v; s.dispatchEvent(new Event('input')); };
  q('disjuntor motor'); await new Promise(r => setTimeout(r, 400)); const a = [...document.querySelectorAll('#folders [data-part],#folders [data-qneed]')].length, nat = !!document.querySelector('#folders [data-part="disjuntor_motor"]');
  document.querySelector('#simF [data-simf="gfx"]').click(); await new Promise(r => setTimeout(r, 300)); const gfxNat = !!document.querySelector('#folders [data-part="disjuntor_motor"]');
  document.querySelector('#simF [data-simf="all"]').click(); q(''); await new Promise(r => setTimeout(r, 300));
  const mk = document.getElementById('libMaker'); return { a, nat, gfxNat, maker: !!mk && mk.options.length > 1 }; });
ok('T2-5 busca e filtros (simuláveis/somente gráficos, fabricante/modelo) continuam na tela Biblioteca', sr.a > 3 && sr.nat && !sr.gfxNat && sr.maker, sr);

// 4) inserir pela biblioteca entra em Recentes (inserção, não visualização)
await tab('lib');
await p.evaluate(() => { const va = window.__va; va.LibUI.open.add('el'); va.LibUI.open.add('el.cmd'); va.setActiveCategory('Biblioteca'); }); await wait(600);
const viewOnly = await p.evaluate(() => JSON.parse(localStorage.getItem('va.qet.recent')).join());
const key = await p.evaluate(() => { const b = document.querySelector('#folders [data-part]:not([data-part="bobina"]):not([data-part="disjuntor_motor"])'); b.click(); return b.dataset.part; });
const box = await p.locator('#cv').boundingBox(); await p.mouse.click(box.x + box.width * .6, box.y + box.height * .35); await wait(300);
const r1 = await tab('recent');
ok('T2-6 inserir no diagrama adiciona aos Recentes no topo; só abrir/navegar não adiciona', viewOnly === 'disjuntor_motor,bobina' && r1.parts[0] === key && r1.parts.length === 3, { key, viewOnly, r1: r1.parts });

// 5) importar .elmt pelo botão da tela Meus componentes
const elmt = await p.evaluate(() => { const va = window.__va, D = va.nativeDef ? va.nativeDef('bobina') : null; return D ? va.elmtFile({ ...D, n: { pt_BR: 'Bobina pessoal T2' } }) : null; });
const dir = mkdtempSync(join(tmpdir(), 't2-')), fp = join(dir, 'bobina-pessoal-t2.elmt'); writeFileSync(fp, elmt || '');
await tab('user');
const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#folders [data-elmtimp]')]); await fc.setFiles(fp); await wait(700);
const u1 = await p.evaluate(() => { const va = window.__va, ks = va.UserLib.keys(); return { ks, shown: [...document.querySelectorAll('#folders [data-lscreen="user"] [data-part]')].map(e => e.dataset.part), acts: document.querySelectorAll('#folders .uacts [data-uedit],#folders .uacts [data-uexp],#folders .uacts [data-udel],#folders .uacts [data-umove]').length }; });
const uid = (u1.ks[0] || '').slice(4);
ok('T2-7 importar .elmt pela tela Meus componentes: o símbolo aparece com Editar, Pasta, Exportar .elmt e Excluir', !!elmt && u1.ks.length === 1 && u1.shown.join() === u1.ks.join() && u1.acts === 4, u1);
const def0 = await p.evaluate(id => JSON.stringify(window.__va.UserLib.all()[id]), uid);

// 6) pastas pessoais: mover (Pasta… › Nova pasta) e renomear (✎ da pasta, L1-D); mesmo mapa va.qet.user.folders; id e geometria intactos
await p.click(`#folders [data-umove="${uid}"]`); await wait(200); await p.selectOption('#ufSel', '\u0001new'); await p.fill('#ufNew', 'Bobinas T2'); await p.click('#ufMoveGo'); await wait(400);
const fo1 = await p.evaluate(id => ({ f: window.__va.UserLib.folderOf(id), node: !!document.querySelector('#folders details.ufolder[data-lnode="user/Bobinas T2"]'), inside: !!document.querySelector(`#folders details.ufolder[open] [data-part="qet~${id}"]`) }), uid);
await p.click('#folders [data-ufren="Bobinas T2"]'); await wait(200); await p.fill('#ufName', 'Comando T2'); await p.click('#ufOk'); await wait(400);
const fo2 = await p.evaluate(id => ({ f: window.__va.UserLib.folderOf(id), node: !!document.querySelector('#folders details.ufolder[data-lnode="user/Comando T2"]'), keys: window.__va.UserLib.keys().join(), def: JSON.stringify(window.__va.UserLib.all()[id]) }), uid);
ok('T2-8 pastas pessoais: mover o símbolo para uma pasta e renomear a pasta, sem mudar id, definição, bornes ou geometria',
  fo1.f === 'Bobinas T2' && fo1.node && fo1.inside && fo2.f === 'Comando T2' && fo2.node && fo2.keys === 'qet~' + uid && fo2.def === def0, { fo1, fo2: { ...fo2, def: fo2.def === def0 } });

// 7) criar e editar símbolo a partir da tela
await p.click(`#folders [data-uedit="${uid}"]`); await wait(500);
const ed = await p.evaluate(id => { const va = window.__va; return { open: !document.getElementById('modal').hidden, src: va.SE.srcId === id, name: (document.getElementById('seName') || {}).value }; }, uid);
await p.evaluate(() => document.querySelector('#modal [data-close],#modal .x') && document.querySelector('#modal [data-close],#modal .x').click()); await p.keyboard.press('Escape'); await wait(300);
await p.evaluate(() => window.__va.libSetTab('user')); await p.click('#folders [data-symed]'); await wait(500);
const nw = await p.evaluate(() => ({ open: !document.getElementById('modal').hidden, fresh: !window.__va.SE.srcId }));
await p.keyboard.press('Escape'); await p.evaluate(() => { const m = document.getElementById('modal'); if (!m.hidden) { const x = m.querySelector('[data-close],.x'); if (x) x.click(); } }); await wait(300);
ok('T2-9 criar e editar símbolo: "Editar" abre o editor com o símbolo pessoal e "Novo símbolo…" abre um editor vazio', ed.open && ed.src && /Bobina pessoal T2/.test(ed.name || '') && nw.open && nw.fresh, { ed, nw });

// 8) inserir símbolo pessoal, salvar e reabrir o projeto
await p.evaluate(() => window.__va.libSetTab('user')); await wait(300);
await p.evaluate(id => window.__va.LibUI.open.add('user/Comando T2'), uid); await p.evaluate(() => window.__va.setActiveCategory('Biblioteca')); await wait(300);
await p.click(`#folders [data-part="qet~${uid}"]`); await p.mouse.click(box.x + box.width * .45, box.y + box.height * .55); await wait(300);
const ins = await p.evaluate(id => { const va = window.__va, c = va.doc().comps.find(x => x.type === 'qet~' + id); return { c: !!c, tag: c && c.tag, recent: JSON.parse(localStorage.getItem('va.qet.recent'))[0], json: va.serialize() }; }, uid);
const re = await p.evaluate(({ json, id }) => { const va = window.__va; va.load(va.blankProject ? va.blankProject() : va.EXAMPLES[0].build()); va.load(JSON.parse(json)); const c = va.doc().comps.find(x => x.type === 'qet~' + id), D = va.QetLib.defs.get(id);
  return { c: !!c, sym: !!(JSON.parse(va.serialize()).symbols || {})[id], terms: D && D.t && D.t.length, kind: JSON.parse(va.serialize()).kind, ver: JSON.parse(va.serialize()).version }; }, { json: ins.json, id: uid });
ok('T2-10 inserir símbolo pessoal pela tela Meus componentes, salvar e reabrir: componente, definição embutida e bornes preservados (formato inalterado)',
  ins.c && ins.recent === 'qet~' + uid && re.c && re.sym && re.terms > 0 && re.kind === 'comandos-eletricos' && re.ver === 6, { ins: { ...ins, json: undefined }, re });

// 9) exportar .elmt e excluir com confirmação
await open(); await p.evaluate(() => window.__va.libSetTab('user')); await wait(300);
const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }).catch(() => null), p.click(`#folders [data-uexp="${uid}"]`)]);
const exp = dl ? readFileSync(await dl.path(), 'utf8') : '';
let asked = 0; const onDlg = async d => { asked++; await (asked === 1 ? d.dismiss() : d.accept()); }; p.on('dialog', onDlg);
await p.click(`#folders [data-udel="${uid}"]`); await wait(300); const kept = await p.evaluate(() => window.__va.UserLib.keys().length);
await p.click(`#folders [data-udel="${uid}"]`); await wait(300); const gone = await p.evaluate(() => ({ n: window.__va.UserLib.keys().length, comp: window.__va.doc().comps.some(c => c.type.startsWith('qet~')) }));
p.off('dialog', onDlg);
ok('T2-11 exportar .elmt e excluir com confirmação (cancelar mantém; confirmar remove só da coleção pessoal)', /<definition[\s>]/.test(exp) && /Bobina pessoal T2/.test(exp) && asked === 2 && kept === 1 && gone.n === 0, { dl: !!dl, asked, kept, gone });

// 10) créditos: fora da Biblioteca, presentes em Ajuda → Sobre · Licenças e créditos; NOTICE e licença distribuídos
const all = []; for (const k of ['lib', 'fav', 'recent', 'user']) all.push((await tab(k)).brand);
await p.evaluate(() => { const va = window.__va; va.ui.sel = null; va.render(); });
const brandInsp = await p.evaluate(() => /QElectroTech/.test((document.getElementById('pm') || document.body).querySelector('#insp') ? document.querySelector('#insp').textContent : ''));
await p.click('#bMenu'); await wait(200);
const mi = await p.evaluate(() => { const b = document.querySelector('#gMenu [data-gm="credits"]'); return b && b.textContent; });
await p.click('#gMenu [data-gm="credits"]'); await wait(500);
const cr = await p.evaluate(() => ({ lib: (document.getElementById('crLib') || {}).textContent || '', ver: (document.getElementById('crVer') || {}).textContent || '', all: document.getElementById('modal').textContent }));
await p.keyboard.press('Escape'); await wait(200);
const hp = await p.evaluate(() => (document.getElementById('hpCredits') || {}).textContent || '');
ok('T2-12 mensagem de créditos ausente nas quatro telas da Biblioteca e no painel de ajuda das ferramentas (identidade só VoltAcademy; o painel só aponta para Licenças e créditos)', all.every(b => !b) && !brandInsp && !/QElectroTech/.test(hp) && /Licenças e créditos/.test(hp), { all, brandInsp, hp });
ok('T2-13 atribuição CC-BY 3.0 em Ajuda → "Sobre · Licenças e créditos" e NOTICE.md/LICENSE-ELEMENTS.txt distribuídos',
  /Licenças e créditos/.test(mi || '') && /QElectroTech/.test(cr.lib) && /CC-BY 3\.0/.test(cr.lib) && /creativecommons\.org\/licenses\/by\/3\.0/.test(cr.lib) && /VoltAcademy v/.test(cr.ver)
  && /NOTICE\.md/.test(cr.all) && existsSync(join(DIST, 'qet-lib/NOTICE.md')) && existsSync(join(DIST, 'qet-lib/LICENSE-ELEMENTS.txt')), { mi, cr: cr.lib.slice(0, 200) });

// 11) teclado: setas alternam as telas
await tab('lib'); await p.focus('#libTab-lib'); await p.keyboard.press('ArrowDown'); await wait(250); const k1 = await p.evaluate(() => [window.__va.LibUI.tab, document.activeElement.id]);
await p.keyboard.press('End'); await wait(250); const k2 = await p.evaluate(() => window.__va.LibUI.tab); await p.keyboard.press('Home'); await wait(250); const k3 = await p.evaluate(() => window.__va.LibUI.tab);
ok('T2-14 acessibilidade: setas/Home/End alternam as telas e o foco acompanha o ícone', k1[0] === 'fav' && k1[1] === 'libTab-fav' && k2 === 'user' && k3 === 'lib', { k1, k2, k3 });

// 12) tela escolhida persiste; abrir uma categoria pelo atalho volta para a tela Biblioteca; outras barras laterais sem a barra de ícones
const pre = await tab('recent'); const preLS = await p.evaluate(() => localStorage.getItem('va.lib.tab')); await p.reload(); await boot(); await open(); const per = (await state()).screens.join();
await p.evaluate(() => { const va = window.__va; va.setActiveCategory('Comando'); }); await wait(400); const foc = await state();
await p.evaluate(() => { const va = window.__va; va.setActiveCategory('Projeto'); }); await wait(300); const tree = await p.evaluate(() => ({ nav: !document.getElementById('libNav').hidden, mode: document.getElementById('drawer').classList.contains('libmode'), search: getComputedStyle(document.querySelector('#drawer .search')).display }));
ok('T2-15 tela ativa lembrada por navegador; abrir uma categoria leva à tela Biblioteca; a árvore do projeto não mostra a barra de ícones', per === 'recent' && foc.screens.join() === 'lib' && !tree.nav && !tree.mode && tree.search !== 'none', { per, pre: pre.screens, preLS, foc: foc.screens, tree });

ok('T2 sem erros de página', errors.length === 0, errors.slice(0, 5));
await browser.close(); srv.close();
const nOk = results.filter(r => r[1]).length;
console.log(`Tarefa 2 (biblioteca por ícones): ${nOk}/${results.length} testes passaram`);
process.exit(nOk === results.length ? 0 : 1);
