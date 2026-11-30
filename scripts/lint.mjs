// Verificações estáticas sem dependências: sintaxe de todo JavaScript embutido e dos scripts, JSON válidos e
// ausência de chaves/senhas em arquivos versionados.
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), fail = [];
const html = readFileSync(join(root, 'simulador/comandos-eletricos.html'), 'utf8'), dir = mkdtempSync(join(tmpdir(), 'volt-lint-'));
[...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].forEach((m, i) => { const f = join(dir, `inline-${i}.js`); writeFileSync(f, m[1]); try { execSync(`node --check "${f}"`, { stdio: 'pipe' }); } catch (e) { fail.push(`script embutido #${i}: ${String(e.stderr).split('\n').slice(0, 4).join(' ')}`); } });
for (const f of ['scripts/build-standalone.mjs', 'scripts/build-web.mjs', 'scripts/release.mjs', 'scripts/android-assets.mjs', 'scripts/lint.mjs', 'tests/simulacao.test.mjs']) try { execSync(`node --check "${join(root, f)}"`, { stdio: 'pipe' }); } catch (e) { fail.push(`${f}: ${String(e.stderr).split('\n')[0]}`); }
for (const f of ['package.json', 'capacitor.config.json']) try { JSON.parse(readFileSync(join(root, f), 'utf8')); } catch (e) { fail.push(`${f}: JSON inválido`); }
const tracked = execSync('git ls-files', { cwd: root }).toString().split('\n').filter(Boolean);
for (const f of tracked) { if (/\.(jks|keystore|p12)$|keystore\.properties$/.test(f)) fail.push(`arquivo de chave versionado: ${f}`); if (/\.(png|apk|aab|jar|zip)$/.test(f)) continue; let t = ''; try { t = readFileSync(join(root, f), 'utf8'); } catch { continue; } if (/storePassword\s*=\s*(?![%$])\S{6,}|-----BEGIN (RSA |EC )?PRIVATE KEY-----/.test(t)) fail.push(`possível segredo em ${f}`); }
rmSync(dir, { recursive: true, force: true });
if (fail.length) { console.error('Lint FALHOU:\n- ' + fail.join('\n- ')); process.exit(1); }
console.log('Lint OK: JavaScript embutido e scripts sem erros de sintaxe, JSON válidos, nenhum segredo versionado.');
