// Verificação independente da importação QElectroTech (V9.2): relê cada .elmt da fonte oficial com expressões
// simples (sem o parser do importador) e compara com a biblioteca gerada (qet-lib/):
//   contagem fonte × importados · primitivas por tipo · bornes (nome, x, y, orientação) · dimensões e hotspot.
// Uso: node scripts/qet-verify.mjs --src <clone de qelectrotech-elements> [--lib dist/qet-lib]
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const SRC = arg('--src'), LIB = arg('--lib') || 'dist/qet-lib';
if (!SRC) { console.error('Informe --src'); process.exit(2); }
const files = execFileSync('git', ['-C', SRC, 'ls-files', '-z'], { encoding: 'utf8', maxBuffer: 1 << 28 }).split('\0').filter(f => f.endsWith('.elmt'));
const lib = {}; let index = null;
globalThis.window = { __qetLib: { index: d => { index = d; }, shard: (n, b) => Object.assign(lib, b.d) } };
for (const f of readdirSync(LIB)) if (/^(index|shard-\d+)\.js$/.test(f)) new Function(readFileSync(join(LIB, f), 'utf8'))();
const idOf = p => 'q' + createHash('sha1').update(p).digest('hex').slice(0, 10);
const ent = s => s.replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const attrs = tag => { const o = {}; for (const m of tag.matchAll(/([\w:-]+)\s*=\s*("([^"]*)"|'([^']*)')/g)) o[m[1]] = ent(m[3] ?? m[4]); return o; };
const TAG = n => new RegExp(`<${n}\\b(?:[^>"']|"[^"]*"|'[^']*')*>`, 'g');   // aceita ">" dentro de atributos
const r2 = v => Math.round(+v * 100) / 100;
const KIND = { line: 'l', rect: 'r', circle: 'e', ellipse: 'e', arc: 'a', polygon: 'p', dynamic_text: 'd', input: 'd' };
const fails = []; let checkedT = 0, checkedP = 0;
for (const path of files) {
  const id = idOf(path), D = lib[id];
  if (!D) { fails.push(`${path}: ausente na biblioteca`); continue; }
  const xml = readFileSync(join(SRC, path), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const def = attrs((TAG('definition').exec(xml) || [''])[0]);
  for (const [k, v] of [['width', D.w], ['height', D.h], ['hotspot_x', D.hx], ['hotspot_y', D.hy]]) if (r2(def[k]) !== v) fails.push(`${path}: ${k} ${def[k]} ≠ ${v}`);
  const body = (/<description>([\s\S]*)<\/description>/.exec(xml) || [, ''])[1];
  // primitivas: conta por tipo (texto estático = <text com atributos fora de dynamic_text)
  const want = {}; for (const m of body.matchAll(/<(line|rect|circle|ellipse|arc|polygon|dynamic_text|input)\b/g)) want[KIND[m[1]]] = (want[KIND[m[1]]] || 0) + 1;
  want.t = [...body.replace(/<dynamic_text\b[\s\S]*?<\/dynamic_text>/g, '').matchAll(TAG('text'))].filter(m => /\sx\s*=/.test(m[0])).length;
  const got = {}; for (const p of D.p) got[p[0]] = (got[p[0]] || 0) + 1;
  for (const k of new Set([...Object.keys(want), ...Object.keys(got)])) if ((want[k] || 0) !== (got[k] || 0)) {
    // polígonos com < 2 pontos são descartados pelo importador (relatados como aviso)
    if (!(k === 'p' && (got[k] || 0) < (want[k] || 0))) fails.push(`${path}: primitivas ${k} fonte ${want[k] || 0} ≠ ${got[k] || 0}`);
  }
  checkedP += D.p.length;
  const T = [...body.matchAll(TAG('terminal'))].map(m => attrs(m[0]));
  if (T.length !== D.t.length) { fails.push(`${path}: bornes fonte ${T.length} ≠ ${D.t.length}`); continue; }
  T.forEach((t, i) => { const g = D.t[i]; checkedT++;
    if ((t.name || '') !== g[0] || r2(t.x) !== g[1] || r2(t.y) !== g[2] || (['n', 's', 'e', 'w'].includes(t.orientation) ? t.orientation : 'n') !== g[3]) fails.push(`${path}: borne ${i} ${JSON.stringify([t.name, t.x, t.y, t.orientation])} ≠ ${JSON.stringify(g.slice(0, 4))}`); });
}
const extra = Object.keys(lib).length - files.length + fails.filter(f => f.endsWith('ausente na biblioteca')).length;
console.log(`Fonte: ${files.length} .elmt · na biblioteca: ${Object.keys(lib).length} · índice: ${index ? index.e.length : 0} · extras: ${extra}`);
console.log(`Verificados: ${checkedP} primitivas, ${checkedT} bornes · divergências: ${fails.length}`);
if (fails.length) console.log('- ' + fails.slice(0, 40).join('\n- '));
process.exit(fails.length || !index || index.e.length !== files.length ? 1 : 0);
