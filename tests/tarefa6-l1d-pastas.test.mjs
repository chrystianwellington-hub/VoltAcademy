// Tarefa 6 · Lote 1 · L1-D — pastas de "Meus componentes": criar, renomear, excluir (sem apagar símbolos) e mover
// símbolo entre pastas pelo menu de contexto e arrastando, com persistência e compatibilidade com as pastas antigas.
// Uso: node scripts/build-standalone.mjs && node tests/tarefa6-l1d-pastas.test.mjs
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..');
const results = [];
const ok = (name, pass, obs) => { results.push([name, !!pass]); console.log(`${pass ? 'OK   ' : 'FALHA'} ${name}${pass || obs === undefined ? '' : '  · ' + JSON.stringify(obs).slice(0, 900)}`); };
const errors = [];
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const URL = pathToFileURL(join(root, 'dist/VoltAcademy-Comandos-Eletricos.html')).href;
const KEYS = ['va.qet.user', 'va.qet.user.folders', 'va.qet.user.folderList'];

async function abrir() {
  const p = await ctx.newPage(); p.on('pageerror', e => errors.push(e.message));
  await p.goto(URL); await p.waitForFunction(() => window.__va && window.__va.ufMove);
  await p.evaluate(() => { const va = window.__va; va.load(va.EXAMPLES[1].build()); va.setView('diagram'); va.render(); });
  return p;
}
async function biblioteca(p, abertos) {   // abre a aba Biblioteca com os nós pedidos expandidos
  await p.evaluate(ks => { const va = window.__va; ks.forEach(k => va.LibUI.open.add(k)); va.LibUI.save(); va.LibUI.setTab('user'); va.setActiveCategory(va.QET_RAIL); }, abertos);   // Tarefa 2: pastas na tela Meus componentes
  await p.waitForSelector('#folders [data-lscreen="user"]', { timeout: 15000 });
  await p.waitForTimeout(150);
}
const est = p => p.evaluate(() => { const U = window.__va.UserLib;
  return { ids: Object.keys(U.all()).sort(), map: U.folderMap(), list: U.folderList(), pastas: U.folders(),
    arvore: [...document.querySelectorAll('#folders details.ufolder')].map(d => [d.dataset.uffolder, d.querySelectorAll('[data-part]').length, d.open]),
    raiz: [...document.querySelectorAll('#folders [data-lscreen="user"] > .uitem [data-part]')].map(b => b.dataset.part.slice(4)), modal: !document.getElementById('modal').hidden }; });

// ---------- preparação: 3 símbolos do usuário e uma pasta no formato antigo (só o mapa id → pasta) ----------
let p = await abrir();
const ids = await p.evaluate(keys => { const va = window.__va; keys.forEach(k => localStorage.removeItem(k));
  const mk = n => `<?xml version="1.0"?><definition type="element" width="20" height="40" hotspot_x="10" hotspot_y="20" version="0.80" link_type="simple"><names><name lang="pt_BR">${n}</name></names><informations/><description>
    <line x1="0" y1="-15" x2="0" y2="15" style="" end1="none" end2="none" length1="1.5" length2="1.5"/><rect x="-6" y="-8" width="12" height="16" style="" rx="0" ry="0"/>
    <terminal x="0" y="-20" orientation="n"/><terminal x="0" y="20" orientation="s"/></description></definition>`;
  const out = []; for (const n of ['Pasta teste A', 'Pasta teste B', 'Pasta teste C']) { const D = va.parseELMT(mk(n), n + '.elmt'), id = va.registerDef(D, 'u'); va.UserLib.put(id, va.QetLib.defs.get(id)); out.push(id); }
  localStorage.setItem('va.qet.user.folders', JSON.stringify({ [out[0]]: 'Antiga' }));   // como a Etapa 8 gravava: sem lista explícita
  return out; }, KEYS);
const [A, B, C] = ids;
await p.close(); p = await abrir(); await biblioteca(p, ['user', 'user/Antiga']);

// D1 — pasta antiga (só no mapa) continua abrindo, com o mesmo símbolo e o mesmo id
{
  const s = await est(p);
  ok('D1 pasta antiga (formato da Etapa 8, só va.qet.user.folders) continua aparecendo e abrindo com o seu símbolo; ids preservados',
    s.pastas.join() === 'Antiga' && s.list.length === 0 && JSON.stringify(s.arvore) === JSON.stringify([['Antiga', 1, true]]) && s.raiz.sort().join() === [B, C].sort().join() && s.ids.join() === [A, B, C].sort().join(), s);
}

// D2 — "+ Nova pasta": cria pasta vazia (visível); nome repetido é recusado com mensagem; nome é sanitizado
{
  await p.click('#folders [data-ufnew]'); await p.waitForSelector('#ufName');
  await p.fill('#ufName', 'Antiga'); await p.click('#ufOk'); const dup = await p.evaluate(() => [document.querySelector('#ufMsg').textContent, !document.getElementById('modal').hidden]);
  await p.fill('#ufName', '  Sensores <b>"x"</b>  '); await p.keyboard.press('Enter'); await p.waitForTimeout(150);
  const s = await est(p), vazia = await p.evaluate(() => { const d = document.querySelector('#folders details.ufolder[data-uffolder="Sensores bx/b"]'); return d && /Pasta vazia/.test(d.textContent) && !d.querySelector('b'); });
  ok('D2 "+ Nova pasta" cria pasta vazia visível na árvore (Enter confirma); nome repetido é recusado com mensagem; < > " são removidos do nome',
    /Já existe/.test(dup[0]) && dup[1] && !s.modal && s.pastas.join('|') === 'Antiga|Sensores bx/b' && s.list.join() === 'Sensores bx/b' && vazia, { dup, s, vazia });
}
const SENS = 'Sensores bx/b';

// D3 — mover pelo menu de contexto (botão direito no símbolo › Mover para pasta…)
{
  const part = p.locator(`#folders [data-lscreen="user"] > .uitem [data-part="qet~${B}"]`);
  await part.scrollIntoViewIfNeeded(); await part.click({ button: 'right' }); await p.waitForSelector('#ctxMenu:not([hidden])');
  const menu = await p.evaluate(() => [...document.querySelectorAll('#ctxMenu [data-cm]')].map(b => b.dataset.cm).join());
  await p.click('#ctxMenu [data-cm="usym.move"]'); await p.waitForSelector('#ufSel');
  await p.selectOption('#ufSel', SENS); await p.click('#ufMoveGo'); await p.waitForTimeout(150);
  const s = await est(p);
  ok('D3 botão direito em símbolo de Meus › "Mover para pasta…" move o símbolo para a pasta escolhida; o id não muda',
    menu === 'usym.move,usym.newfolder' && s.map[B] === SENS && s.ids.join() === [A, B, C].sort().join() && s.arvore.some(([f, n]) => f === SENS && n === 1) && !s.raiz.includes(B), { menu, s });
}

// D4 — mover arrastando: soltar sobre a pasta move (não insere na folha); arrastar de volta para a raiz tira da pasta
{
  const n0 = await p.evaluate(() => window.__va.doc().comps.length);
  const arrastar = async (de, para) => { const a = await p.locator(de).boundingBox(), b = await p.locator(para).boundingBox();
    await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await p.mouse.down(); await p.mouse.move(a.x + a.width / 2 + 12, a.y + a.height / 2 + 12, { steps: 3 });
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 }); const hl = await p.evaluate(() => document.querySelectorAll('#folders .ufover').length);
    await p.mouse.up(); await p.waitForTimeout(200); return hl; };
  const hl1 = await arrastar(`#folders [data-lscreen="user"] > .uitem [data-part="qet~${C}"]`, `#folders details.ufolder[data-uffolder="${SENS}"] > summary`);
  const s1 = await est(p);
  const hl2 = await arrastar(`#folders details.ufolder[data-uffolder="Antiga"] [data-part="qet~${A}"]`, '#folders [data-lscreen="user"] > .row');
  const s2 = await est(p), n1 = await p.evaluate(() => [window.__va.doc().comps.length, window.__va.ui.placing, document.querySelectorAll('#folders .ufover').length]);
  ok('D4 arrastar símbolo de Meus sobre uma pasta move para a pasta (destaque durante o arraste); arrastar para a área de Meus componentes (fora das pastas) volta à raiz; nada é inserido na folha',
    hl1 === 1 && hl2 === 1 && s1.map[C] === SENS && s2.map[A] === undefined && s2.raiz.includes(A) && n1[0] === n0 && n1[1] === null && n1[2] === 0 && s2.ids.join() === [A, B, C].sort().join(), { hl1, hl2, s1, s2, n0, n1 });
}

// D5 — renomear pelo ✎ (sem abrir/fechar a pasta) e renomear para nome existente pelo menu de contexto = unir pastas
{
  const open0 = await p.evaluate(s => document.querySelector(`#folders details.ufolder[data-uffolder="${s}"]`).open, SENS);
  await p.click(`#folders [data-ufren="${SENS}"]`); await p.waitForSelector('#ufName');
  const init = await p.inputValue('#ufName'); await p.fill('#ufName', 'Sensores da planta'); await p.click('#ufOk'); await p.waitForTimeout(150);
  const s1 = await est(p);
  await p.locator('#folders details.ufolder[data-uffolder="Antiga"] > summary').click({ button: 'right', position: { x: 20, y: 8 } }); await p.waitForSelector('#ctxMenu:not([hidden])');
  const menu = await p.evaluate(() => [...document.querySelectorAll('#ctxMenu [data-cm]')].map(b => b.dataset.cm).join());
  await p.click('#ctxMenu [data-cm="ufolder.rename"]'); await p.waitForSelector('#ufName'); await p.fill('#ufName', 'Sensores da planta'); await p.click('#ufOk'); await p.waitForTimeout(150);
  const s2 = await est(p);
  ok('D5 ✎ renomeia a pasta sem abrir/fechar (estado aberto mantido) e os símbolos acompanham; renomear para um nome existente une as pastas; ids não mudam',
    init === SENS && s1.pastas.join('|') === 'Antiga|Sensores da planta' && s1.map[B] === 'Sensores da planta' && s1.map[C] === 'Sensores da planta' && s1.arvore.find(([f]) => f === 'Sensores da planta')[2] === open0
    && menu === 'usym.newfolder,ufolder.rename,ufolder.del' && s2.pastas.join() === 'Sensores da planta' && s2.ids.join() === [A, B, C].sort().join(), { open0, init, s1, menu, s2 });
}

// D6 — excluir pasta (🗑): os símbolos voltam para a raiz; nenhum símbolo é apagado
{
  await p.evaluate(() => window.__va.ufMove(Object.keys(window.__va.UserLib.all())[0], 'Sensores da planta'));
  await p.click('#folders [data-ufdel="Sensores da planta"]'); await p.waitForSelector('#ufDelGo');
  const txt = await p.evaluate(() => document.getElementById('sheet').textContent);
  await p.click('#ufDelGo'); await p.waitForTimeout(150);
  const s = await est(p), sym = await p.evaluate(() => Object.keys(window.__va.UserLib.all()).every(id => window.__va.QetLib.defs.has(id)));
  ok('D6 excluir pasta avisa quantos símbolos voltam para a raiz e não apaga nenhum símbolo (todos continuam em Meus, na raiz)',
    /3 símbolo\(s\) dela voltam para a raiz/.test(txt) && s.pastas.length === 0 && Object.keys(s.map).length === 0 && s.ids.join() === [A, B, C].sort().join() && s.raiz.sort().join() === [A, B, C].sort().join() && sym, { txt, s, sym });
}

// D7 — persistência após recarregar: pastas (inclusive vazia) e posição de cada símbolo
{
  await p.evaluate(([b]) => { const va = window.__va; va.UserLib.createFolder('Vazia'); va.ufMove(b, 'Botoeiras'); }, [B]);
  const antes = await est(p); await p.close(); p = await abrir(); await biblioteca(p, ['user', 'user/Botoeiras', 'user/Vazia']);
  const s = await est(p);
  ok('D7 após recarregar, pastas (inclusive a vazia) e a pasta de cada símbolo continuam iguais; ids iguais',
    s.pastas.join('|') === 'Botoeiras|Vazia' && s.map[B] === 'Botoeiras' && JSON.stringify(s.map) === JSON.stringify(antes.map) && JSON.stringify(s.arvore) === JSON.stringify([['Botoeiras', 1, true], ['Vazia', 0, true]]) && s.ids.join() === [A, B, C].sort().join(), { antes, s });
}

// D8 — símbolo inserido no projeto não depende da pasta; símbolo oficial não abre o menu de Meus; registro de ações
{
  const r = await p.evaluate(([b]) => { const va = window.__va, c = va.addComp('qet~' + b, 200, 200), t0 = c.type; va.UserLib.deleteFolder('Botoeiras');
    const A = id => va.ACTIONS.find(a => a.id === id); return { tipo: t0 === va.doc().comps.find(x => x.id === c.id).type, ainda: !!va.TYPES['qet~' + b],
      acts: ['usym.move', 'usym.root', 'usym.newfolder', 'ufolder.rename', 'ufolder.del'].map(id => A(id) && A(id).ctx.join()).join(';'), semTecla: ['usym.move', 'usym.root', 'usym.newfolder', 'ufolder.rename', 'ufolder.del'].every(id => !A(id).key) }; }, [B]);
  await p.evaluate(() => { const va = window.__va; va.LibUI.open.add('el'); va.LibUI.open.add('el.rel'); va.LibUI.save(); va.LibUI.setTab('lib'); va.setActiveCategory(va.QET_RAIL); }); await p.waitForSelector('#folders details[data-lnode="el.rel"] [data-part]', { timeout: 15000 });
  const oficial = await p.evaluate(() => { const b = document.querySelector('#folders details[data-lnode="el.rel"] [data-part]'); if (!b) return null;
    b.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 50, clientY: 50 })); const m = document.querySelector('#ctxMenu'); return { usym: !m.hidden && !!m.querySelector('[data-cm^="usym."]') }; });
  ok('D8 componente já inserido não muda ao excluir a pasta; ações usym/ufolder no registro único (sem teclas); símbolo oficial não abre o menu de Meus',
    r.tipo && r.ainda && r.acts === 'usym;usym;usym,ufolder;ufolder;ufolder' && r.semTecla && oficial && oficial.usym === false, { r, oficial });
}

ok('D9 sem erros de página', errors.length === 0, errors.slice(0, 5));
await p.evaluate(keys => keys.forEach(k => localStorage.removeItem(k)), KEYS);
await browser.close();
const bad = results.filter(r => !r[1]).length;
console.log(`\nL1-D pastas de Meus componentes: ${results.length - bad}/${results.length} aprovados`);
process.exit(bad ? 1 : 0);
