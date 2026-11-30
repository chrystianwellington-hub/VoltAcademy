// Gera ícone (normal, redondo e adaptativo) e splash do Android a partir do logotipo da VoltAcademy (SVG próprio).
import { writeFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), res = join(root, 'android/app/src/main/res');
const BG = '#26281F', GOLD = '#E2B656', bolt = s => `<path transform="scale(${s / 24})" d="M13 2 5 13h6l-1 9 8-12h-6z" fill="${GOLD}"/>`;
const icon = (n, round) => `<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}" viewBox="0 0 ${n} ${n}">${round ? `<circle cx="${n / 2}" cy="${n / 2}" r="${n / 2}" fill="${BG}"/>` : `<rect width="${n}" height="${n}" rx="${n * .22}" fill="${BG}"/>`}<g transform="translate(${n * .2} ${n * .2})">${bolt(n * .6)}</g></svg>`;
const fg = n => `<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}" viewBox="0 0 ${n} ${n}"><g transform="translate(${n * .3} ${n * .3})">${bolt(n * .4)}</g></svg>`;
const splash = (w, h) => { const s = Math.min(w, h) * .28; return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${BG}"/><g transform="translate(${(w - s) / 2} ${(h - s) / 2 - s * .25})"><rect width="${s}" height="${s}" rx="${s * .23}" fill="#1B1D16"/>${bolt(s)}</g><text x="${w / 2}" y="${h / 2 + s * .62}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="${s * .32}" fill="#F2F2EE">VOLT<tspan fill="#C9962F">ACADEMY</tspan></text></svg>`; };
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(), p = await b.newPage();
const png = async (svg, w, h, transparent) => { await p.setViewportSize({ width: w, height: h }); await p.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`); return p.screenshot({ omitBackground: !!transparent, clip: { x: 0, y: 0, width: w, height: h } }); };
const D = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
for (const [k, f] of Object.entries(D)) { const dir = join(res, 'mipmap-' + k); if (!existsSync(dir)) continue; const n = Math.round(48 * f), a = Math.round(108 * f);
  writeFileSync(join(dir, 'ic_launcher.png'), await png(icon(n), n, n, true)); writeFileSync(join(dir, 'ic_launcher_round.png'), await png(icon(n, true), n, n, true)); writeFileSync(join(dir, 'ic_launcher_foreground.png'), await png(fg(a), a, a, true)); }
for (const d of readdirSync(res).filter(d => d.startsWith('drawable'))) { const f = join(res, d, 'splash.png'); if (!existsSync(f)) continue; const buf = (await import('node:fs')).readFileSync(f), w = buf.readUInt32BE(16), h = buf.readUInt32BE(20); writeFileSync(f, await png(splash(w, h), w, h)); }
writeFileSync(join(res, 'values/ic_launcher_background.xml'), `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${BG}</color>\n</resources>\n`);
await b.close(); console.log('Ícones e splash gerados.');
