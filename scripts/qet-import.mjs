// Importador automático da coleção oficial QElectroTech (.elmt) para a biblioteca nativa do VoltAcademy (V9.2).
// Uso: node scripts/qet-import.mjs --src <clone de qelectrotech/qelectrotech-elements> [--out dist/qet-lib]
// Não executa nada da coleção: só lê XML. Gera:
//   index.js        índice (categorias, nomes, busca, grupos, shard de cada símbolo) — carregado sob demanda
//   shard-NNN.js    definições normalizadas (geometria original, bornes, metadados, traduções)
//   import-report.json  contagens, falhas, recursos não suportados, duplicatas
//   LICENSE-ELEMENTS.txt / NOTICE.md  atribuição CC-BY 3.0 (obrigatória ao redistribuir fora de um esquema)
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';

const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const SRC = arg('--src'), OUT = arg('--out') || 'dist/qet-lib';
if (!SRC || !existsSync(join(SRC, '10_electric'))) { console.error('Informe --src <clone de qelectrotech-elements>'); process.exit(2); }
const git = (...a) => execFileSync('git', ['-C', SRC, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
const COMMIT = git('rev-parse', 'HEAD').trim(), COMMIT_DATE = git('log', '-1', '--format=%cI').trim();
const FILES = git('ls-files', '-z').split('\0').filter(Boolean);
const ELMTS = FILES.filter(f => f.endsWith('.elmt')).sort();
const DIRS = FILES.filter(f => f.endsWith('/qet_directory') || f === 'qet_directory').map(f => dirname(f));

// ---------- XML mínimo (sem dependências) ----------
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const unent = s => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e] ?? m);
function parseXML(src) {
  const root = { tag: '#root', a: {}, c: [], t: '' }, st = [root]; let i = 0;
  const re = /<!--[\s\S]*?-->|<!\[CDATA\[([\s\S]*?)\]\]>|<\?[\s\S]*?\?>|<!DOCTYPE[^>]*>|<\/([^\s>]+)\s*>|<([^\s/>]+)((?:\s+[^\s=/>]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>/g;
  let m;
  while ((m = re.exec(src))) {
    const top = st[st.length - 1];
    if (m.index > i) top.t += unent(src.slice(i, m.index));
    i = re.lastIndex;
    if (m[1] !== undefined) top.t += m[1];
    else if (m[2]) { if (top.tag !== m[2]) throw new Error(`fechamento </${m[2]}> sem abertura correspondente (aberto: <${top.tag}>)`); st.pop(); }
    else if (m[3]) {
      const n = { tag: m[3], a: {}, c: [], t: '' };
      for (const am of m[4].matchAll(/([^\s=]+)\s*=\s*("([^"]*)"|'([^']*)')/g)) n.a[am[1]] = unent(am[3] ?? am[4]);
      top.c.push(n); if (!m[5]) st.push(n);
    }
  }
  if (st.length !== 1) throw new Error(`XML incompleto: <${st[st.length - 1].tag}> não fechado`);
  if (src.slice(i).trim().replace(/^﻿/, '')) throw new Error('conteúdo após o fim do XML');
  return root;
}
const kid = (n, tag) => n.c.find(x => x.tag === tag);
const kids = (n, tag) => n.c.filter(x => x.tag === tag);
const namesOf = n => { const o = {}; if (n) for (const x of kids(n, 'name')) if (x.a.lang && x.t.trim()) o[x.a.lang] = x.t.trim(); return o; };
const pick = o => o.pt_BR || o.pt || o.en || o.fr || Object.values(o)[0] || '';

// ---------- normalização ----------
const r2 = v => Math.round(v * 100) / 100;
const num = (a, k, def) => { const s = a[k]; if (s === undefined || s === '') { if (def !== undefined) return def; throw new Error(`atributo ${k} ausente`); } const v = +s; if (!Number.isFinite(v)) throw new Error(`atributo ${k} inválido: ${s}`); return r2(v); };
const styles = [], styleIdx = new Map();
const styleOf = a => { const s = String(a.style || '').trim(); if (!styleIdx.has(s)) { styleIdx.set(s, styles.length); styles.push(s); } return styleIdx.get(s); };
const fontPt = a => { if (a.size) return +a.size || 9; if (a.font) { const v = parseFloat(String(a.font).split(',')[1]); return v > 0 ? v : 9; } return 9; };
const UNSUP = {}, WARN = {};
const note = (o, k) => { o[k] = (o[k] || 0) + 1; };

function convert(def, path) {
  const d = kid(def, 'description'); if (!d) throw new Error('sem <description>');
  const P = [], T = [];
  for (const e of d.c) {
    const a = e.a;
    switch (e.tag) {
      case 'line': P.push(['l', num(a, 'x1'), num(a, 'y1'), num(a, 'x2'), num(a, 'y2'), styleOf(a), a.end1 || 'none', a.end2 || 'none', num(a, 'length1', 1.5), num(a, 'length2', 1.5)]); break;
      case 'rect': P.push(['r', num(a, 'x'), num(a, 'y'), num(a, 'width'), num(a, 'height'), num(a, 'rx', 0), num(a, 'ry', 0), styleOf(a)]); break;
      case 'circle': { const dm = num(a, 'diameter'); P.push(['e', r2(num(a, 'x') + dm / 2), r2(num(a, 'y') + dm / 2), r2(dm / 2), r2(dm / 2), styleOf(a)]); break; }
      case 'ellipse': { const w = num(a, 'width'), h = num(a, 'height'); P.push(['e', r2(num(a, 'x') + w / 2), r2(num(a, 'y') + h / 2), r2(w / 2), r2(h / 2), styleOf(a)]); break; }
      case 'arc': { const w = num(a, 'width'), h = num(a, 'height'); P.push(['a', r2(num(a, 'x') + w / 2), r2(num(a, 'y') + h / 2), r2(w / 2), r2(h / 2), num(a, 'start', 0), num(a, 'angle', 0), styleOf(a)]); break; }
      case 'polygon': { const pts = []; for (let k = 1; a['x' + k] !== undefined; k++) pts.push(num(a, 'x' + k), num(a, 'y' + k)); if (pts.length < 4) { note(WARN, 'polígono com menos de 2 pontos'); break; } P.push(['p', pts, a.closed === 'false' ? 0 : 1, styleOf(a)]); break; }
      case 'text': P.push(['t', num(a, 'x'), num(a, 'y'), fontPt(a), a.text ?? e.t, num(a, 'rotation', 0), a.color || '#000000', a.Halignment || '', a.anchor || '']); break;
      case 'dynamic_text': case 'input': {
        const from = e.tag === 'input' ? (a.tagg === 'label' ? 'label' : 'text') : a.text_from === 'ElementInfo' ? 'info' : a.text_from === 'CompositeText' ? 'comp' : 'text';
        const info = (kid(e, 'info_name') || {}).t || (e.tag === 'input' && a.tagg) || '';
        const txt = e.tag === 'input' ? (a.text || '') : (kid(e, 'text') || {}).t || '';
        const comp = (kid(e, 'composite_text') || {}).t || '';
        P.push(['d', num(a, 'x'), num(a, 'y'), fontPt(a), from, from === 'info' || from === 'label' ? (info || 'label') : from === 'comp' ? comp : txt, num(a, 'rotation', 0), a.frame === 'true' ? 1 : 0, e.tag === 'input' ? 1 : 0, a.Halignment || '', (kid(e, 'color') || {}).t || a.color || '']);
        break;
      }
      case 'terminal': {
        const o = ['n', 's', 'e', 'w'].includes(a.orientation) ? a.orientation : (note(WARN, 'borne sem orientação válida'), 'n');
        T.push([a.name || '', num(a, 'x'), num(a, 'y'), o, a.type || 'Generic', a.uuid || '']); break;
      }
      default: note(UNSUP, e.tag);
    }
  }
  return { P, T };
}

// ---------- categorias ----------
const cats = [{ p: '', n: { pt_BR: 'Coleção QElectroTech', en: 'QElectroTech collection' }, up: -1 }], catIdx = new Map([['', 0]]);
function catOf(dir) {
  if (catIdx.has(dir)) return catIdx.get(dir);
  const up = catOf(dir.includes('/') ? dir.slice(0, dir.lastIndexOf('/')) : '');
  let n = {};
  if (DIRS.includes(dir)) { try { n = namesOf(kid(kid(parseXML(readFileSync(join(SRC, dir, 'qet_directory'), 'utf8')), 'qet-directory') || { c: [] }, 'names')); } catch { note(WARN, 'qet_directory ilegível'); } }
  if (!Object.keys(n).length) n = { en: dir.split('/').pop().replace(/^\d+_?/, '').replace(/_/g, ' ') };
  const i = cats.length; cats.push({ p: dir, n, up }); catIdx.set(dir, i); return i;
}

// ---------- grupos VoltAcademy (classificação pelo caminho oficial; sem inventar especificação) ----------
const GROUPS = [
  ['el.pneumatic', 'Pneumática', /^50_pneumatic\//],
  ['el.hydraulic', 'Hidráulica', /^30_hydraulic\//],
  ['auto.hmi', 'IHM (HMI)', /human_machine_interface|terminal_operateur|\/weintek\/|\/pro-face\/|\bhmi\b/],
  ['auto.drive', 'Inversores e acionamentos', /frequency_drives|sinamics|softstart|sofstart|servo_driver|\/movi|inverter|variateur/],
  ['auto.comm', 'Módulos de comunicação', /communication|bus_topology|interface_modules|\/ewon\/|\/zyxel\/|\/trendnet\/|\/westermo\/|\/d-link\/|\/teltonika\/|cp_343|rs485|rs232|modbus|profinet|profibus|ethernet|gateway|_extension\/.*(knx|dali|enocean)|\/(knx|dali|enocean|mbus)_extension/],
  ['auto.aio', 'E/S analógicas', /plc|controllers|input_output|1734|et200|loxone|beckhoff|vipa|wago\/.*\/075|unitronics|delta\/input/, /analog|_ana|ana_|\bai\b|\bao\b|4ai|_ai_|ai_extension|ao_extension|sm1231|sm1232|sm1234/],
  ['auto.dio', 'E/S digitais', /plc|controllers|input_output|1734|et200|loxone|beckhoff|vipa|wago\/.*\/075|unitronics|delta\/input/, /digital|entree|sortie|input|output|di_extension|\bdi\b|\bdo\b|sm122[123]|signalboard|relay_extension/],
  ['auto.exp', 'Módulos de expansão', /plc|controllers|input_output|1734|et200|loxone|beckhoff|vipa|unitronics|delta\/input/, /extension|expansion|modules?|cards?|tm3|1734|et200|power_supply|alimentation/],
  ['auto.cpu', 'CPUs / controladores', /plc|controllers|miniserver|\/logo\/|unitronics/],
  ['el.terminals', 'Bornes e réguas', /130_terminals|terminal_strip|\/terminals?\//],
  ['el.breakers', 'Disjuntores', /circuit_breakers|magneto_thermal|residual_current|disjonct|breaker/],
  ['el.fuses', 'Fusíveis', /\/1?0_fuses|fusib|\bfuses?\b/],
  ['el.protection', 'Proteção', /protective|protection|thermal_relays|overvoltage|disconnecting|safety_(modules|switches|controllers|light)|preventa|\/dehn\//],
  ['el.contactors', 'Contatores (bobinas e contatos)', /310_relays_contactors_contacts|contactor|contacteur/],
  ['el.relays', 'Relés', /relays?|relais/],
  ['el.timers', 'Temporizadores', /timers?|tempori|zeitrel/],
  ['el.buttons', 'Botões e comando', /push_buttons|selector_switches|lever_switches|signaling_operating|poussoirs|bouton|button/],
  ['el.sensors', 'Sensores', /sensors?|capteur|limit_switch|encoder|detector/],
  ['el.motors', 'Motores', /engines|motors?|moteur|servomot|asynchronous/],
  ['el.transformers', 'Transformadores', /transformers|transfo|current_tansformers/],
  ['el.power', 'Fontes de alimentação', /power_suppl|powersuppl|power-suppl|alimentation|network_supplies|generators_sources|power_units|batter|uninterruptible|\/mean_well\/|busspannung/],
  ['el.instruments', 'Instrumentação', /instrument|meters?\b|_meters|measuring|transducers|indicators/],
];
const AUTO_SCOPE = /plc|controllers|input_output|1734|et200|loxone|beckhoff|vipa|unitronics|delta\/input|wago\/.*\/075/;
function groupOf(path, nameEn) {
  const p = path.toLowerCase(), s = p + ' ' + String(nameEn).toLowerCase();
  for (const [k, , scope, kw] of GROUPS) {
    if (kw) { if (scope.test(p) && kw.test(s)) return k; continue; }
    if (k.startsWith('auto.') && k !== 'auto.hmi' && k !== 'auto.drive' && k !== 'auto.comm' && !AUTO_SCOPE.test(p)) continue;
    if (k === 'auto.comm' && !(AUTO_SCOPE.test(p) || /20_manufacturers_articles/.test(p))) continue;
    if (scope.test(k === 'el.pneumatic' || k === 'el.hydraulic' ? path : s)) return k;
  }
  return AUTO_SCOPE.test(p) ? 'auto.other' : 'el.other';
}
// Família de um perfil de hardware V8 já existente (PLC_FAMILIES). Só vincula; não cria perfil nem especificação.
const HW = [['micro800', /micro8[0-9]0|2080[-_ ]?l/], ['s71200', /6es7-1200|s7-?1200|s71200|6es7[ _]?21[1-7][-_ ]?1/], ['m221', /\bt?m221|\/m221\//]];
const hwOf = (path, nameEn) => { const s = (path + ' ' + nameEn).toLowerCase(); for (const [k, re] of HW) if (re.test(s)) return k; return ''; };

// ---------- importação ----------
const failed = [], entries = [], defs = [], byUuid = new Map(), byGeo = new Map();
const idOf = path => 'q' + createHash('sha1').update(path).digest('hex').slice(0, 10);
for (const path of ELMTS) {
  try {
    const xml = readFileSync(join(SRC, path), 'utf8');
    const root = parseXML(xml), def = kid(root, 'definition');
    if (!def) throw new Error('raiz <definition> ausente');
    if (def.a.type && def.a.type !== 'element') throw new Error(`type="${def.a.type}" não é elemento`);
    const w = num(def.a, 'width'), h = num(def.a, 'height'), hx = num(def.a, 'hotspot_x'), hy = num(def.a, 'hotspot_y');
    if (w <= 0 || h <= 0) throw new Error(`dimensões inválidas ${w}×${h}`);
    const { P, T } = convert(def, path);
    if (!P.length && !T.length) throw new Error('descrição vazia (sem primitivas nem bornes)');
    const names = namesOf(kid(def, 'names'));
    const kind = {}; for (const k of kids(kid(def, 'kindInformations') || { c: [] }, 'kindInformation')) kind[k.a.name] = k.t.trim();
    const info = {}; for (const k of kids(kid(def, 'elementInformations') || { c: [] }, 'elementInformation')) if (k.t.trim()) info[k.a.name] = k.t.trim();
    const uuid = ((kid(def, 'uuid') || { a: {} }).a.uuid || '').replace(/[{}]/g, '').toLowerCase();
    const author = ((kid(def, 'informations') || {}).t || '').trim().slice(0, 400);
    const id = idOf(path), cat = catOf(dirname(path));
    const nameEn = names.en || names.fr || pick(names) || path.split('/').pop().replace(/\.elmt$/, '');
    const name = pick(names) || nameEn;
    // geometria: bornes dentro do retângulo declarado (tolerância de 1 passo de grade QET)
    const bx0 = -hx - 10, by0 = -hy - 10, bx1 = w - hx + 10, by1 = h - hy + 10;
    const outT = T.filter(t => t[1] < bx0 || t[1] > bx1 || t[2] < by0 || t[2] > by1).length;
    if (outT) note(WARN, 'borne fora do retângulo declarado');
    const geo = createHash('sha1').update(JSON.stringify([w, h, hx, hy, P, T.map(t => t.slice(0, 4))])).digest('hex').slice(0, 16);
    const e = { id, path, cat, name, nameEn, names, kind: kind.type || '', lt: def.a.link_type || 'simple', w, h, hx, hy, nT: T.length, uuid, geo, outT, info, author, P, T };
    if (uuid) { if (byUuid.has(uuid)) e.dupUuid = byUuid.get(uuid); else byUuid.set(uuid, id); }
    if (byGeo.has(geo)) e.dupGeo = byGeo.get(geo); else byGeo.set(geo, id);
    e.group = e.lt === 'terminal' && groupOf(path, nameEn).startsWith('el.other') ? 'el.terminals' : groupOf(path, nameEn);
    e.hw = hwOf(path, nameEn);
    entries.push(e);
  } catch (err) { failed.push({ path, error: String(err.message || err) }); }
}

// ---------- shards (~300 KB, ordem do caminho → uma categoria cai em poucos shards) ----------
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
const shards = []; let cur = [], size = 0;
const defOf = e => ({ u: e.uuid, n: e.names, k: e.kind, lt: e.lt, w: e.w, h: e.h, hx: e.hx, hy: e.hy, i: e.info, a: e.author, p: e.P, t: e.T, path: e.path });
for (const e of entries) { const s = JSON.stringify(defOf(e)).length; if (size + s > 300000 && cur.length) { shards.push(cur); cur = []; size = 0; } cur.push(e); size += s; e.shard = shards.length; }
if (cur.length) shards.push(cur);
// U+FFFD vem de arquivos originais com codificação quebrada: gravado como escape JSON (conteúdo idêntico).
const J = o => JSON.stringify(o).replace(/\uFFFD/g, '\\ufffd');
const LIBV = createHash('sha1').update(COMMIT + JSON.stringify(styles) + ELMTS.length).digest('hex').slice(0, 12);
shards.forEach((list, n) => {
  const body = { v: LIBV, n, d: Object.fromEntries(list.map(e => [e.id, defOf(e)])) };
  writeFileSync(join(OUT, `shard-${String(n).padStart(3, '0')}.js`), `window.__qetLib&&window.__qetLib.shard(${n},${J(body)});\n`);
});

// ---------- índice + busca ----------
const fold = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const catKey = i => { const k = []; for (let c = i; c > 0; c = cats[c].up) k.push(cats[c].n.pt_BR || '', cats[c].n.en || '', cats[c].n.fr || ''); return k.join(' '); };
const catKeys = cats.map((_, i) => fold(catKey(i)));
const index = {
  v: LIBV, source: 'https://github.com/qelectrotech/qelectrotech-elements', commit: COMMIT, commitDate: COMMIT_DATE,
  license: 'CC-BY 3.0 (ver LICENSE-ELEMENTS.txt e NOTICE.md)', scale: 2, styles,
  groups: Object.fromEntries([...GROUPS.map(g => [g[0], g[1]]), ['auto.other', 'Outros de automação'], ['el.other', 'Demais categorias QElectroTech']]),
  hwFamilies: { micro800: 'Rockwell Allen-Bradley Micro800', s71200: 'Siemens SIMATIC S7-1200', m221: 'Schneider Modicon M221' },
  cats: cats.map(c => [c.p, c.up, c.n.pt_BR || c.n.pt || c.n.en || c.n.fr || c.p.split('/').pop(), c.n.en || '']),
  // [id, cat, nome, nomeEn, tipo(kind), link_type, shard, w, h, nº bornes, grupo, hw, dup, chaves de busca]
  e: entries.map(e => [e.id, e.cat, e.name, e.nameEn === e.name ? '' : e.nameEn, e.kind, e.lt === 'simple' ? '' : e.lt, e.shard, e.w, e.h, e.nT, e.group, e.hw, e.dupGeo || e.dupUuid || '',
    fold([e.names.pt_BR, e.names.pt, e.names.en, e.names.fr, e.names.es, e.names.de, e.kind, e.info.manufacturer, e.info.manufacturer_reference, e.path.split('/').pop().replace(/\.elmt$/, '')].filter(Boolean).join(' '))]),
  catKeys,
  shards: shards.length,
};
writeFileSync(join(OUT, 'index.js'), `window.__qetLib&&window.__qetLib.index(${J(index)});\n`);

// ---------- licença e relatório ----------
writeFileSync(join(OUT, 'LICENSE-ELEMENTS.txt'), readFileSync(join(SRC, 'ELEMENTS.LICENSE'), 'utf8'));
writeFileSync(join(OUT, 'NOTICE.md'), `# Coleção de elementos QElectroTech — atribuição\n\nOrigem: ${index.source} (commit ${COMMIT}, ${COMMIT_DATE}).\nAutores: equipe QElectroTech e contribuidores (ver o campo "informations" de cada símbolo).\nLicença: Creative Commons Atribuição 3.0 — https://creativecommons.org/licenses/by/3.0/ (texto original em LICENSE-ELEMENTS.txt).\n\nModificações feitas pelo VoltAcademy: os arquivos .elmt foram convertidos automaticamente para JSON\n(primitivas, bornes, nomes, categorias e informações), sem alterar coordenadas; a renderização é própria.\nA licença da coleção não permite usar estes arquivos como dados de treino de modelos de aprendizado de máquina.\n`);
const dupGeo = entries.filter(e => e.dupGeo).length, dupUuid = entries.filter(e => e.dupUuid).length;
const groupCount = {}; for (const e of entries) groupCount[e.group] = (groupCount[e.group] || 0) + 1;
const hwCount = {}; for (const e of entries) if (e.hw) hwCount[e.hw] = (hwCount[e.hw] || 0) + 1;
const report = {
  source: index.source, commit: COMMIT, commitDate: COMMIT_DATE, libVersion: LIBV,
  sourceCount: ELMTS.length, imported: entries.length, failed: failed.length, categories: cats.length - 1, categoriesWithMetadata: DIRS.length,
  primitives: entries.reduce((n, e) => n + e.P.length, 0), terminals: entries.reduce((n, e) => n + e.nT, 0),
  unsupportedPrimitives: UNSUP, warnings: WARN, terminalsOutsideBox: entries.filter(e => e.outT).map(e => e.path),
  duplicates: { sameGeometry: dupGeo, sameUuid: dupUuid, samples: entries.filter(e => e.dupGeo || e.dupUuid).slice(0, 40).map(e => ({ path: e.path, of: (entries.find(x => x.id === (e.dupGeo || e.dupUuid)) || {}).path, by: e.dupGeo ? 'geometria' : 'uuid' })) },
  groups: groupCount, hwFamilies: hwCount, shards: shards.length, styles: styles.length, failures: failed,
};
writeFileSync(join(OUT, 'import-report.json'), JSON.stringify(report, null, 1) + '\n');
console.log(`Fonte ${ELMTS.length} · importados ${entries.length} · falhas ${failed.length} · categorias ${cats.length - 1} · shards ${shards.length} · duplicatas geometria ${dupGeo} / uuid ${dupUuid}`);
console.log('Não suportados:', JSON.stringify(UNSUP), 'Avisos:', JSON.stringify(WARN));
