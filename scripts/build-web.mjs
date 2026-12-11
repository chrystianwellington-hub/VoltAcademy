// Build Web de produção (www/) — mesma fonte usada pelo Android (Capacitor copia www/ para dentro do APK).
// Valida o resultado num navegador real: abre sem erros, informa a versão e não depende de rede para funcionar.
import { execSync } from 'node:child_process';
import { readFileSync, existsSync, statSync, cpSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const git = c => { try { return execSync(c, { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return ''; } };
const commit = process.env.VOLT_COMMIT || git('git rev-parse HEAD');
const dirty = git('git status --porcelain --untracked-files=no -- simulador scripts package.json') ? '+alterações' : '';
const buildId = process.env.VOLT_BUILD_ID || `${new Date().toISOString().replace(/[-:]/g, '').slice(0, 13)}-${commit.slice(0, 7)}${dirty}`;
execSync('node scripts/build-standalone.mjs www/index.html', { cwd: root, stdio: 'inherit', env: { ...process.env, VOLT_COMMIT: commit, VOLT_BUILD_ID: buildId } });
const file = join(root, 'www/index.html');
// V9.2: biblioteca QElectroTech (gerada por scripts/qet-import.mjs) acompanha o build Web, carregada sob demanda.
rmSync(join(root, 'www/qet-lib'), { recursive: true, force: true });
if (existsSync(join(root, 'dist/qet-lib/index.js'))) cpSync(join(root, 'dist/qet-lib'), join(root, 'www/qet-lib'), { recursive: true });
else console.warn('Aviso: dist/qet-lib ausente — build Web sem a biblioteca QElectroTech.');
if (!existsSync(file) || statSync(file).size < 100000) { console.error('Build Web inválido: www/index.html ausente ou incompleto.'); process.exit(1); }

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [], external = new Set();
page.on('pageerror', e => errors.push(e.message));
page.on('request', r => { const u = r.url(); if (/^https?:/.test(u)) external.add(new URL(u).host); });
await page.route(/^https?:/, r => r.abort());   // offline: nothing may be required from the network
await page.goto(pathToFileURL(file).href); await page.waitForTimeout(800);
const info = await page.evaluate(() => ({ ok: !!window.__va, build: window.__VOLT_BUILD, about: window.__va && window.__va.aboutText() }));
await page.reload(); await page.waitForTimeout(500); const reload = await page.evaluate(() => !!window.__va);
await browser.close();
const fail = [];
if (errors.length) fail.push('erros de JavaScript: ' + errors.join(' | '));
if (!info.ok || !reload) fail.push('aplicação não iniciou (ou não reabriu após recarregar)');
if (!info.build || info.build.version !== pkg.version) fail.push('versão embutida diferente do package.json');
if (fail.length) { console.error('Validação Web FALHOU:\n- ' + fail.join('\n- ')); process.exit(1); }
console.log(`Web OK · ${info.about} · offline: iniciou sem rede${external.size ? ` (opcionais bloqueados: ${[...external].join(', ')})` : ''}`);
console.log(JSON.stringify({ version: pkg.version, commit, buildId, externalOptional: [...external] }));
