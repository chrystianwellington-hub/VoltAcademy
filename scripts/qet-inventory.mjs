// Tarefa 6 · fase T6-A — inventário de paridade QElectroTech × VoltAcademy (somente leitura).
// Uso:
//   node scripts/build-standalone.mjs
//   node scripts/qet-inventory.mjs --qet <clone qelectrotech-source-mirror> [--elements <clone qelectrotech-elements>] [--out docs/paridade]
// Sala limpa: a fonte do QElectroTech (GPL) é lida só como texto para extrair FATOS de interface (id da ação, rótulo, atalho padrão,
// menu, barra, painel, página de configuração). Nenhum trecho de código é copiado, portado ou adaptado; o resultado é só dado.
// A coleção de elementos (CC-BY 3.0) é só contada e comparada; nenhum .elmt é copiado.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const QET = arg('--qet'), ELEM = arg('--elements'), OUT = join(ROOT, arg('--out') || 'docs/paridade');
if (!QET || !existsSync(join(QET, 'sources', 'qetdiagrameditor.cpp'))) { console.error('Informe --qet <clone de qelectrotech-source-mirror>'); process.exit(2); }
const git = (dir, ...a) => execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
mkdirSync(OUT, { recursive: true });

// ---------- QElectroTech: leitura do texto ----------
const S = join(QET, 'sources');
const uncomment = t => { let o = '', i = 0; const n = t.length;   // remove comentários sem tocar em strings
  while (i < n) { const c = t[i], d = t[i + 1];
    if (c === '"' || c === "'") { const q = c; o += c; i++; while (i < n && t[i] !== q) { if (t[i] === '\\') { o += t[i++]; } o += t[i++]; } o += t[i++] || ''; continue; }
    if (c === '/' && d === '/') { while (i < n && t[i] !== '\n') i++; continue; }
    if (c === '/' && d === '*') { i += 2; while (i < n && !(t[i] === '*' && t[i + 1] === '/')) i++; i += 2; o += ' '; continue; }
    o += c; i++; }
  return o; };
const STR = '"((?:[^"\\\\]|\\\\.)*)"', TR = `tr\\(\\s*${STR}(?:\\s*,\\s*${STR})?\\s*\\)`;
const clean = s => (s || '').replace(/\\"/g, '"').replace(/&(?=\w)/g, '').trim();
const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.cpp') ? [join(d, e.name)] : []);
const SRC = Object.fromEntries(walk(S).map(f => [relative(S, f), uncomment(readFileSync(f, 'utf8'))]));

const KEYMAP = { CTRL: 'Ctrl', SHIFT: 'Shift', ALT: 'Alt', META: 'Meta', ControlModifier: 'Ctrl', ShiftModifier: 'Shift', AltModifier: 'Alt' };
function keyOf(expr) {   // atalho padrão como texto legível
  const e = expr.replace(/\s+/g, ' ').trim();
  if (!e || /^QKeySequence\(\s*\)$/.test(e)) return '';
  let m = e.match(/^QKeySequence::(\w+)$/); if (m) return 'padrão:' + m[1];
  m = e.match(new RegExp(`^QKeySequence\\(\\s*${TR}\\s*\\)$`)) || e.match(new RegExp(`^QKeySequence\\(\\s*${STR}\\s*\\)$`)); if (m) return m[1];
  m = e.match(/^QKeySequence\((.*)\)$/); const body = m ? m[1] : e;
  const parts = body.split(/[|+]/).map(x => x.trim()).filter(Boolean).map(x => { const k = x.replace(/^Qt::/, ''); return KEYMAP[k] || k.replace(/^Key_/, ''); });
  return parts.join('+');
}
function labelOf(src, expr) {
  const base = expr.replace(/->\s*action\(\)$/, '').replace(/\s+/g, '');
  const b = base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  let m = src.match(new RegExp(`\\b${b}\\s*=\\s*new\\s+QAction\\s*\\(([^;]*?)\\)\\s*;`)) || src.match(new RegExp(`\\b${b}\\s*=\\s*[\\w.>-]+?(?:\\.|->)\\s*create(?:Undo|Redo)Action\\(([^;]*?)\\)\\s*;`));
  if (m) { const t = m[1].match(new RegExp(TR)); if (t) return clean(t[1]); }
  m = src.match(new RegExp(`\\b${b}\\s*=\\s*[\\w.>-]+?(?:\\.|->)\\s*addAction\\(([^;]*?)\\)\\s*;`)); if (m) { const t = m[1].match(new RegExp(TR)); if (t) return clean(t[1]); }
  m = src.match(new RegExp(`\\b${b}\\s*->\\s*setText\\(\\s*${TR}`)); if (m) return clean(m[1]);
  const u = UI_ACT.get(base.replace(/^ui->/, '')); if (u && u.text) return u.text;
  return null;
}
// .ui do Qt (XML): rótulo, atalho e menus das ações definidas no designer (ex.: editor de elementos)
const UI_ACT = new Map(), UI_MENUS = [];
const xmlStr = (blk, prop) => { const m = blk.match(new RegExp(`<property name="${prop}">\\s*<string[^>]*>([^<]*)</string>`)); return m ? clean(m[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')) : ''; };
const walkUi = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walkUi(join(d, e.name)) : e.name.endsWith('.ui') ? [join(d, e.name)] : []);
for (const f of walkUi(S)) { const x = readFileSync(f, 'utf8'), rf = relative(S, f);
  for (const m of x.matchAll(/<action name="(\w+)">([\s\S]*?)<\/action>/g)) UI_ACT.set(m[1], { file: rf, text: xmlStr(m[2], 'text'), tip: xmlStr(m[2], 'statusTip') || xmlStr(m[2], 'toolTip'), key: xmlStr(m[2], 'shortcut') });
  for (const m of x.matchAll(/<widget class="QMenu" name="(\w+)">([\s\S]*?)<\/widget>/g)) UI_MENUS.push({ file: rf, var: m[1], title: xmlStr(m[2], 'title'), acts: [...m[2].matchAll(/<addaction name="(\w+)"\/>/g)].map(a => a[1]).filter(a => a !== 'separator') }); }
function tipOf(src, expr) { const b = expr.replace(/->\s*action\(\)$/, '').replace(/\s+/g, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); const m = src.match(new RegExp(`\\b${b}\\s*->\\s*set(?:StatusTip|ToolTip)\\(\\s*${TR}`)); if (m) return clean(m[1]); const u = UI_ACT.get(b.replace(/^ui->/, '').replace(/\\\\/g, '')); return u && u.tip || null; }

function menusOf(file, src) {   // menus, submenus, barras e o que cada um recebe
  const menus = new Map(), groups = new Map(), bars = new Map();
  for (const m of src.matchAll(new RegExp(`(\\w+)\\s*=\\s*new\\s+QMenu\\(\\s*${TR}`, 'g'))) menus.set(m[1], { title: clean(m[2]), parent: null });
  for (const m of src.matchAll(new RegExp(`(\\w+)\\s*=\\s*(\\w+)\\s*->\\s*addMenu\\(([^;]*?)${TR}`, 'g'))) menus.set(m[1], { title: clean(m[4]), parent: m[2] });
  for (const m of src.matchAll(/(\w+)\s*->\s*addMenu\(\s*(\w+)\s*\)/g)) if (menus.has(m[2]) && menus.has(m[1]) && !menus.get(m[2]).parent) menus.get(m[2]).parent = m[1];
  for (const m of src.matchAll(/(\w+)\s*=\s*new\s+QActionGroup\b/g)) groups.set(m[1], []);
  for (const m of src.matchAll(new RegExp(`(\\w+)\\s*=\\s*new\\s+QToolBar\\(\\s*${TR}`, 'g'))) bars.set(m[1], { title: clean(m[2]), acts: [] });
  for (const m of src.matchAll(/(\w+)\s*=\s*(\w+)\s*(?:\.|->)\s*addAction\(/g)) if (groups.has(m[2]) || /_group$/.test(m[2])) { if (!groups.has(m[2])) groups.set(m[2], []); groups.get(m[2]).push(m[1]); }
  for (const m of src.matchAll(/(\w+)\s*(?:->|\.)\s*addAction\(\s*((?:ui->)?[\w]+(?:\s*->\s*action\(\))?)\s*\)/g)) { const a = m[2].replace(/\s+/g, '');
    if (groups.has(m[1])) groups.get(m[1]).push(a); else if (menus.has(m[1])) (menus.get(m[1]).acts = menus.get(m[1]).acts || []).push(a); else if (bars.has(m[1])) bars.get(m[1]).acts.push(a); }
  for (const m of src.matchAll(/(\w+)\s*(?:->|\.)\s*addActions\(\s*(\w+)\s*(?:->|\.)\s*actions\(\)\s*\)/g)) { const g = groups.get(m[2]) || []; if (menus.has(m[1])) (menus.get(m[1]).acts = menus.get(m[1]).acts || []).push(...g); else if (bars.has(m[1])) bars.get(m[1]).acts.push(...g); }
  const path = v => { const out = []; let k = v, guard = 0; while (k && menus.has(k) && guard++ < 8) { out.unshift(menus.get(k).title); k = menus.get(k).parent; } return out.join(' › '); };
  return { menus: [...menus.entries()].map(([v, m]) => ({ file, var: v, title: m.title, path: path(v), acts: m.acts || [] })), bars: [...bars.entries()].map(([v, b]) => ({ file, var: v, title: b.title, acts: b.acts })), groups };
}

const AREAS = [   // os 18 itens da Tarefa 6 (classificação inicial por id; revisada na T6-B)
  [1, 'Menus principais e submenus'], [2, 'Ações do editor de diagramas'], [3, 'Atalhos e comandos'], [4, 'Barras e painéis encaixáveis'],
  [5, 'Árvore de projeto e múltiplas folhas'], [6, 'Biblioteca oficial e pessoal'], [7, 'Criação/edição de símbolos e bornes'],
  [8, 'Condutores, roteamento, alças, estilo, cor, função, potencial e cabos'], [9, 'Referências cruzadas e renvois'], [10, 'Textos estáticos/dinâmicos, variáveis e grupos'],
  [11, 'Grade, linhas/colunas, régua, dimensões e molduras'], [12, 'Cartuchos e editor de modelos'], [13, 'Numeração automática e regras'],
  [14, 'Formas, imagens, tabelas e anotações'], [15, 'Listas, nomenclaturas, materiais e CSV'], [16, 'Importar/exportar .qet e .elmt'],
  [17, 'PDF, SVG, impressão e formatos de imagem'], [18, 'Configurações, preferências, desfazer/refazer e menus de contexto'],
];
const AREA_RX = [
  [17, /print|pdf|export_to_images|export_svg|png|dxf|image_export/], [16, /import|export|open|save|close_project|new_project|recent|qet_file|elmt/],
  [12, /titleblock|title_block|template/], [13, /autonum|numbering|renumber/], [9, /xref|cross|report|jump_to|folio_report/],
  [15, /nomenclature|bom|list|summary|terminal_strip|wiring|csv/], [14, /shape|line|rectangle|ellipse|polygon|polyline|image|table|add_text|picture/],
  [10, /text|font|label|group/], [11, /grid|row|column|border|ruler|zoom|fit|crosshair|header|layer/],
  [8, /conductor|wire|cable|potential|bridge|handle|bend/], [7, /element|symbol|part|terminal|editor/], [5, /diagram|folio|project|sheet|page|tab/],
  [6, /collection|library|panel/], [4, /dock|toolbar|fold|window|show_|tile|cascade/], [18, /undo|redo|config|setting|prefs|shortcut|copy|cut|paste|delete|select|rotate|mirror|align|move|duplicate|find|search|edit|properties|reset|refresh|clean|quit|help|about|fullscreen/],
];
const AREA_PREFIX = { elementeditor: 7, titleblockeditor: 12, autonum: 13, wirenumber: 13, richtext: 10, elementspanel: 6, mainwindow: 18 };
const AREA_EXTRA = [   // ids do editor de diagramas que o padrão geral classificaria mal
  [14, /^add_(arc|path|fillet|structure_box|line|rectangle|ellipse|polyline|image|pdf|text)$/], [11, /dimension|draw_guides|center_on_cursor/], [7, /generic_device|device_types/],
  [5, /plants_locations|revision_changes|new_file|new_auto_connect_file|close_file/], [8, /connect_aligned|auto_conductor|auto_break/], [9, /contact_display|place_plc_channel/],
  [18, /script|macro|mode_|dark_mode|quit|command_search|repeat_last|configure_duplicate/],
];
const areaOf = id => { const pre = id.split('.')[0], k = id.slice(pre.length + 1);
  if (pre !== 'diagrameditor' && AREA_PREFIX[pre]) return AREA_PREFIX[pre];
  for (const [a, rx] of AREA_EXTRA) if (rx.test(k)) return a;
  for (const [a, rx] of AREA_RX) if (rx.test(k)) return a; return 18; };

const QFILES = Object.keys(SRC).filter(f => /registerAction\(/.test(SRC[f]) && !/shortcutmanager\.cpp$/.test(f));
const actions = [], menus = [], bars = [];
for (const f of QFILES) {
  const src = SRC[f], M = menusOf(f, src); menus.push(...M.menus); bars.push(...M.bars);
  for (const m of src.matchAll(new RegExp(`registerAction\\(\\s*([^,]+?)\\s*,\\s*(?:QStringLiteral\\(\\s*)?${STR}\\s*\\)?\\s*,\\s*${TR}\\s*,\\s*([^;]*?)\\)\\s*;`, 'g'))) {
    const expr = m[1].replace(/\s+/g, ''), id = m[2], acts = new Set([expr, expr.replace(/->action\(\)$/, '')]);
    actions.push({ id, file: f, group: clean(m[3]), label: labelOf(src, m[1]), tip: tipOf(src, m[1]), shortcut: keyOf(m[5]), area: areaOf(id),
      menus: [...new Set(M.menus.filter(x => x.acts.some(a => acts.has(a))).map(x => x.path))], toolbars: [...new Set(M.bars.filter(x => x.acts.some(a => acts.has(a))).map(x => x.title))] });
  }
}
// registros com id montado em tempo de execução
for (const f of QFILES) { const src = SRC[f], M = menusOf(f, src);
  const inMenus = v => [...new Set(M.menus.filter(x => x.acts.includes(v)).map(x => x.path))], inBars = v => [...new Set(M.bars.filter(x => x.acts.includes(v)).map(x => x.title))];
  // for (QAction *a : grupo.actions()) registerAction(a, "prefixo" + a->data().toString(), …)
  for (const m of src.matchAll(new RegExp(`for\\s*\\(\\s*QAction\\s*\\*\\s*(\\w+)\\s*:\\s*(\\w+)\\s*(?:\\.|->)\\s*actions\\(\\)\\s*\\)\\s*\\{[^}]*?registerAction\\(\\s*\\1\\s*,\\s*(?:QStringLiteral\\(\\s*)?${STR}\\s*\\)?\\s*\\+\\s*\\1\\s*->\\s*data\\(\\)\\.toString\\(\\)\\s*,\\s*${TR}\\s*,\\s*([^;]*?)\\)\\s*;`, 'g'))) {
    const [, , grp, prefix, group, , key] = m;
    for (const v of M.groups.get(grp) || []) { const d = src.match(new RegExp(`\\b${v}\\s*->\\s*setData\\(\\s*(?:QStringLiteral\\(\\s*)?${STR}`)); if (!d) continue;
      const id = prefix + d[1]; actions.push({ id, file: f, group: clean(group), label: labelOf(src, v), tip: tipOf(src, v), shortcut: keyOf(key), area: areaOf(id), menus: inMenus(v), toolbars: inBars(v), dinamico: true }); } }
  // tabela { "id", QT_TR_NOOP("rótulo"), n, Qt::Key_x } + registerAction(a, item.id, …, QKeySequence(mods | item.key))
  for (const m of src.matchAll(new RegExp(`registerAction\\(\\s*\\w+\\s*,\\s*(\\w+)\\.id\\s*,\\s*${TR}\\s*,\\s*([^;]*?)\\)\\s*;`, 'g'))) {
    for (const t of src.matchAll(/\{\s*"([\w.]+)"\s*,\s*QT_TR_NOOP\(\s*"([^"]*)"\s*\)\s*,\s*\d+\s*,\s*Qt::(Key_\w+)\s*\}/g)) {
      const id = t[1]; actions.push({ id, file: f, group: clean(m[2]), label: clean(t[2]), tip: null, shortcut: keyOf(m[4].replace(new RegExp(`\\b${m[1]}\\.key\\b`), 'Qt::' + t[3])), area: areaOf(id), menus: (gm => gm ? inMenus(gm) .concat(M.menus.filter(x => x.var === gm).map(x => x.path)) : [])((src.match(new RegExp(`(\\w+)\\s*->\\s*addAction\\(\\s*tr\\(\\s*${m[1]}\\.name\\s*\\)`)) || [])[1]), toolbars: [], dinamico: true }); } }
  // símbolos de conexão: registerAction(a, ConnectionSymbols::commandId(kind), …)
  const cm = src.match(new RegExp(`registerAction\\(\\s*\\w+\\s*,\\s*ConnectionSymbols::commandId\\(\\s*\\w+\\s*\\)\\s*,\\s*${TR}\\s*,\\s*([^;]*?)\\)\\s*;`));
  if (cm && SRC['connectionsymbols.cpp']) { const cs = SRC['connectionsymbols.cpp'], hdr = uncomment(readFileSync(join(S, 'connectionsymbols.h'), 'utf8'));
    const en = (hdr.match(/enum\s+Kind\s*\{([^}]*)\}/) || [, ''])[1].split(',').map(x => x.trim().split(/\s|=/)[0]).filter(Boolean);
    const names = [...((cs.match(/names\[\]\s*=\s*\{([^}]*)\}/) || [, ''])[1].matchAll(/"(\w+)"/g))].map(x => x[1]);
    const pre = (cs.match(/commandId\([^)]*\)\s*\{\s*return\s+QStringLiteral\(\s*"([\w.]+)"/) || [, 'diagrameditor.place_'])[1];
    const tsw = cs.slice(cs.indexOf('ConnectionSymbols::title'), cs.indexOf('ConnectionSymbols::defaultPath'));
    const title = k => (tsw.match(new RegExp(`case\\s+${k}:\\s*return\\s+QCoreApplication::translate\\(\\s*"\\w+"\\s*,\\s*${STR}`)) || [])[1];
    en.forEach((k, i) => { if (!names[i]) return; const id = pre + names[i]; actions.push({ id, file: f, group: clean(cm[1]), label: clean(title(k)), tip: null, shortcut: keyOf(cm[3]), area: 9, menus: [], toolbars: ['Connections'], dinamico: true }); }); } }
// menus definidos em .ui ligados às ações de cada arquivo
for (const um of UI_MENUS) menus.push({ file: um.file, var: um.var, title: um.title, path: um.title, acts: um.acts.map(a => 'ui->' + a) });
for (const a of actions) if (!a.menus.length) { const nm = UI_MENUS.filter(um => um.acts.some(x => a.label && (UI_ACT.get(x) || {}).text === a.label && a.file.replace(/\.cpp$/, '.ui') === um.file)); if (nm.length) a.menus = nm.map(x => x.title); }
const seen = new Map(); for (const a of actions) { const k = a.id; a.dup = seen.has(k); seen.set(k, (seen.get(k) || 0) + 1); }
let docks = [...new Set(Object.entries(SRC).flatMap(([f, s]) => [...s.matchAll(new RegExp(`new\\s+QDockWidget\\(\\s*${TR}`, 'g'))].map(m => clean(m[1]) + ' · ' + f)))].sort();
{ // painéis que são classes derivadas de QDockWidget ou definidos em .ui
  const walkH = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walkH(join(d, e.name)) : e.name.endsWith('.h') ? [join(d, e.name)] : []);
  for (const h of walkH(S)) { const x = readFileSync(h, 'utf8'); for (const m of x.matchAll(/class\s+(\w+)\s*:\s*public\s+QDockWidget\b/g)) {
    const cpp = Object.entries(SRC).find(([, t]) => new RegExp(`\\b${m[1]}::${m[1]}\\s*\\(`).test(t)); let title = '';
    if (cpp) { const t = cpp[1].match(new RegExp(`setWindowTitle\\(\\s*${TR}`)); if (t) title = clean(t[1]); }
    const ui = join(dirname(h), m[1].toLowerCase() + '.ui'); if (!title && existsSync(ui)) title = xmlStr(readFileSync(ui, 'utf8'), 'windowTitle');
    docks.push(`${title || '(sem título na fonte)'} · classe ${m[1]}`); } }
  for (const f of walkUi(S)) { const x = readFileSync(f, 'utf8'); if (/<\/class>\s*<widget class="QDockWidget"/.test(x)) { const t = xmlStr(x, 'windowTitle'); const k = `${t} · ${relative(S, f)}`; if (t && !docks.some(d => d.startsWith(t + ' ·'))) docks.push(k); } }
  docks.sort(); }
const pages = Object.entries(SRC).filter(([f]) => /configpage|config\w*page/i.test(f)).flatMap(([f, s]) => [...s.matchAll(new RegExp(`::title\\(\\)\\s*const\\s*\\{\\s*return\\s+${TR}`, 'g'))].map(m => ({ file: f, title: clean(m[1]) })));
const qetCommit = git(QET, 'rev-parse', 'HEAD').trim(), qetDate = git(QET, 'log', '-1', '--format=%cs').trim();
const uniq = new Set(actions.map(a => a.id));
const byFile = {}; for (const a of actions) { byFile[a.file] = byFile[a.file] || { registros: 0, ids: new Set() }; byFile[a.file].registros++; byFile[a.file].ids.add(a.id); }
const qetInv = {
  fonte: { repo: 'qelectrotech-source-mirror', commit: qetCommit, data: qetDate },
  metodo: 'Leitura do texto da fonte (sala limpa): só id, rótulo, dica, atalho padrão, menu, barra, painel e página de configuração. Nenhum código copiado.',
  contagem: { registros: actions.length, idsDistintos: uniq.size, porArquivo: Object.fromEntries(Object.entries(byFile).map(([f, v]) => [f, { registros: v.registros, ids: v.ids.size }])),
    editorDiagramas: [...new Set(actions.filter(a => a.id.startsWith('diagrameditor.')).map(a => a.id))].length, menus: menus.length, barras: bars.length, paineis: docks.length, paginasConfig: pages.length,
    semRotulo: actions.filter(a => !a.label).length, comAtalho: actions.filter(a => a.shortcut).length },
  acoes: actions.sort((a, b) => a.file.localeCompare(b.file) || a.id.localeCompare(b.id)),
  menus: menus.map(({ acts, ...m }) => ({ ...m, acoes: acts.length })), barras: bars.map(({ acts, ...b }) => ({ ...b, acoes: acts.length })), paineis: docks, paginasConfig: pages,
  areas: AREAS.map(([n, t]) => ({ n, t, acoes: actions.filter(a => a.area === n).length })),
};
writeFileSync(join(OUT, `inventario-qet-${qetCommit.slice(0, 7)}.json`), JSON.stringify(qetInv, null, 1) + '\n');

// ---------- coleção de elementos ----------
let elemInv = null;
if (ELEM) {
  const A = '661f5e9ce5caa76277cafd3ebf0e0320fc4af229', B = 'f8489abde96e866c4843182c4dd3ed3de0896394';
  const list = c => git(ELEM, 'ls-tree', '-r', '-z', '--name-only', c).split('\0').filter(Boolean);
  const stat = c => { const L = list(c); return { commit: c, data: git(ELEM, 'log', '-1', '--format=%cs', c).trim(), elmt: L.filter(f => f.endsWith('.elmt')).length, pastas: L.filter(f => f.endsWith('qet_directory')).length }; };
  const diff = git(ELEM, 'diff', '-z', '--name-status', A, B).split('\0').filter(Boolean); const ch = []; for (let i = 0; i < diff.length; i += 2) ch.push({ st: diff[i], path: diff[i + 1] });
  const lib = JSON.parse(readFileSync(join(ROOT, 'dist/qet-lib/import-report.json'), 'utf8'));
  elemInv = { biblioteca: { commit: lib.commit, importados: lib.imported, falhas: lib.failed, categorias: lib.categories }, atual: stat(A), exigido: stat(B),
    diferenca: { alterados: ch.filter(c => c.st === 'M').map(c => c.path), novos: ch.filter(c => c.st === 'A').map(c => c.path), removidos: ch.filter(c => c.st === 'D').map(c => c.path), resumo: git(ELEM, 'diff', '--shortstat', A, B).trim() },
    licenca: 'CC-BY 3.0 (ELEMENTS.LICENSE); só contagem e lista de caminhos, nenhum .elmt copiado; não usar como dado de treino.' };
  writeFileSync(join(OUT, 'inventario-elementos.json'), JSON.stringify(elemInv, null, 1) + '\n');
}

// ---------- VoltAcademy (build atual) ----------
const { chromium } = createRequire(import.meta.url)('playwright');
const br = await chromium.launch(), p = await br.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(pathToFileURL(join(ROOT, 'dist/VoltAcademy-Comandos-Eletricos.html')).href); await p.waitForFunction(() => window.__va && window.__va.wsMenuItems);
const va = await p.evaluate(() => { const v = window.__va;
  v.load(v.blankProject()); v.setView('diagram'); v.anTogglePanel(true); v.render();
  const menu = v.wsMenuItems().map(([g, its]) => ({ grupo: g, itens: its.map(([k, l, kb]) => ({ cmd: k, rotulo: l, atalho: kb || '' })) }));
  const acoes = v.ACTIONS.map(a => ({ id: a.id, qet: a.qet || '', rotulo: a.label, atalho: a.key || '', contextos: a.ctx || [] }));
  const io = Object.keys(v).filter(k => /^(qet|elmt|tb|export|import|print|pdf|svg|csv|save|open|project)/i.test(k) && /import|export|print|pdf|svg|csv|titleblock|save|open|file|qet|elmt/i.test(k) && typeof v[k] === 'function').sort();
  const paineis = [...document.querySelectorAll('aside, nav, [role="complementary"], [role="toolbar"], [role="region"]')].map(e => ({ id: e.id || '', tag: e.tagName.toLowerCase(), rotulo: e.getAttribute('aria-label') || '' })).filter(x => x.id || x.rotulo);
  return { versao: v.BUILD && v.BUILD.version, menu, acoes, atalhosTeclado: v.WS_KEYS.map(([k, d]) => ({ teclas: k, acao: d })), teclasRegistro: v.ACTION_KEYS, comandosMenuProjeto: Object.keys(v.V94_CMDS), io, paineis }; });
await br.close();
const vaCommit = git(ROOT, 'rev-parse', '--short', 'HEAD').trim();
const vaInv = { build: { versao: va.versao, commit: vaCommit }, contagem: { menuGrupos: va.menu.length, menuItens: va.menu.reduce((s, g) => s + g.itens.length, 0), acoesRegistro: va.acoes.length, acoesComQet: va.acoes.filter(a => a.qet).length, atalhos: va.atalhosTeclado.length, funcoesIO: va.io.length, paineis: va.paineis.length }, ...va, errosPagina: errs };
writeFileSync(join(OUT, 'inventario-voltacademy.json'), JSON.stringify(vaInv, null, 1) + '\n');

// ---------- resumo legível ----------
const qetIds = new Set(actions.map(a => a.id)), vaQet = new Set(va.acoes.map(a => a.qet).filter(Boolean));
const mapped = [...qetIds].filter(id => vaQet.has(id)), stale = [...vaQet].filter(id => !qetIds.has(id));
const t = [];
t.push('# Inventário de paridade — QElectroTech × VoltAcademy (Tarefa 6 · T6-A)', '',
  `Gerado por \`scripts/qet-inventory.mjs\` (não editar à mão). Fonte QET \`${qetCommit.slice(0, 7)}\` (${qetDate})` + (elemInv ? ` · elementos \`${elemInv.exigido.commit.slice(0, 7)}\` (${elemInv.exigido.data})` : '') + ` · VoltAcademy \`${vaCommit}\` (build ${va.versao}).`,
  'Sala limpa: da fonte GPL só foram extraídos fatos de interface (id, rótulo, atalho, menu, barra, painel). Nenhum código copiado.', '',
  '## 1. Contagens', '', '| Medida | QElectroTech | VoltAcademy |', '|---|---|---|',
  `| Ações registradas (todas as janelas) | ${actions.length} registros · ${uniq.size} ids distintos | ${va.acoes.length} no registro \`ACTIONS\` |`,
  `| Ações do editor de diagramas (\`diagrameditor.*\`) | ${qetInv.contagem.editorDiagramas} | ${mapped.filter(i => i.startsWith('diagrameditor.')).length} ids QET com ação equivalente no registro |`,
  `| Menus e submenus | ${menus.length} | ${va.menu.length} grupos no menu global, ${vaInv.contagem.menuItens} itens |`,
  `| Barras de ferramentas | ${bars.length} | barra de áreas, barra de ferramentas da folha, barra lateral |`,
  `| Painéis encaixáveis | ${docks.length} | ${va.paineis.length} regiões/painéis rotulados no DOM |`,
  `| Atalhos padrão | ${qetInv.contagem.comAtalho} ações com atalho | ${va.atalhosTeclado.length} linhas na tabela de atalhos + ${Object.keys(va.teclasRegistro).length} no registro |`,
  `| Páginas de configuração | ${pages.length} | — |`, '');
t.push('### Ações QET por arquivo', '', '| Arquivo | Registros | Ids |', '|---|---|---|', ...Object.entries(qetInv.contagem.porArquivo).map(([f, v]) => `| \`${f}\` | ${v.registros} | ${v.ids} |`), '');
if (elemInv) t.push('## 2. Coleção de elementos', '', '| Commit | Data | `.elmt` | Pastas |', '|---|---|---|---|',
  `| \`${elemInv.atual.commit.slice(0, 7)}\` (biblioteca embutida) | ${elemInv.atual.data} | ${elemInv.atual.elmt} | ${elemInv.atual.pastas} |`,
  `| \`${elemInv.exigido.commit.slice(0, 7)}\` (exigido) | ${elemInv.exigido.data} | ${elemInv.exigido.elmt} | ${elemInv.exigido.pastas} |`, '',
  `Biblioteca embutida: ${elemInv.biblioteca.importados} importados, ${elemInv.biblioteca.falhas} falhas, ${elemInv.biblioteca.categorias} categorias. Diferença entre os commits: ${elemInv.diferenca.alterados.length} alterados, ${elemInv.diferenca.novos.length} novos, ${elemInv.diferenca.removidos.length} removidos (${elemInv.diferenca.resumo}).`,
  ...elemInv.diferenca.alterados.map(f => `- alterado: \`${f}\``), '');
t.push('## 3. Ações QET por área da Tarefa 6', '', 'Classificação inicial pelo id da ação (heurística); cada linha é revista na matriz (T6-B).', '', '| # | Área | Ações QET |', '|---|---|---|', ...qetInv.areas.filter(a => a.n >= 5).map(a => `| ${a.n} | ${a.t} | ${a.acoes} |`), '');
t.push('## 4. Menus do QElectroTech', '', '| Menu / submenu | Arquivo | Ações ligadas |', '|---|---|---|', ...menus.filter(m => m.title).map(m => `| ${m.path} | \`${m.file}\` | ${m.acts.length} |`), '');
t.push('## 5. Painéis e configuração do QElectroTech', '', ...docks.map(d => `- painel: ${d}`), ...pages.map(pg => `- configuração: ${pg.title} (\`${pg.file}\`)`), '');
t.push('## 6. Menu global do VoltAcademy', '', ...va.menu.map(g => `- **${g.grupo}** (${g.itens.length}): ${g.itens.map(i => i.rotulo + (i.atalho ? ` (${i.atalho})` : '')).join(' · ')}`), '');
t.push('## 7. Registro de ações VoltAcademy × ids QET', '', `${va.acoes.length} ações; ${va.acoes.filter(a => a.qet).length} citam um id QET; ${mapped.length} ids QET distintos cobertos.`,
  stale.length ? `Ids QET citados que **não existem** em \`${qetCommit.slice(0, 7)}\`: ${stale.map(s => '`' + s + '`').join(', ')}.` : `Todos os ids QET citados existem em \`${qetCommit.slice(0, 7)}\`.`, '');
t.push('## 8. Ações do editor de diagramas QET', '', '| id | Rótulo | Atalho | Menu | Área |', '|---|---|---|---|---|',
  ...actions.filter(a => a.id.startsWith('diagrameditor.') && !a.dup).map(a => `| \`${a.id}\` | ${a.label || '—'} | ${a.shortcut || '—'} | ${a.menus.join('; ') || '—'} | ${a.area} |`), '');
t.push('## 9. Outras janelas do QET', '', '| id | Arquivo | Rótulo | Atalho |', '|---|---|---|---|', ...actions.filter(a => !a.id.startsWith('diagrameditor.') && !a.dup).map(a => `| \`${a.id}\` | \`${a.file}\` | ${a.label || '—'} | ${a.shortcut || '—'} |`), '');
if (errs.length) t.push('## Erros de página', '', ...errs.map(e => '- ' + e), '');
writeFileSync(join(OUT, 'INVENTARIO.md'), t.join('\n'));
console.log(JSON.stringify({ qet: qetInv.contagem, voltacademy: vaInv.contagem, elementos: elemInv && { atual: elemInv.atual.elmt, exigido: elemInv.exigido.elmt, alterados: elemInv.diferenca.alterados.length }, cobertos: mapped.length, citadosInexistentes: stale, erros: errs.length }, null, 1));
