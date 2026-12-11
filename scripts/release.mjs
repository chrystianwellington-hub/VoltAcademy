// Release Web + Android a partir do MESMO commit e da MESMA versão.
// Uso: npm run release:all            (usa version/androidVersionCode do package.json)
//      npm run release:all -- --bump  (incrementa androidVersionCode antes de compilar)
// Requisitos: Node 22, JDK 21, Android SDK (ANDROID_HOME) e a chave persistente indicada por VOLT_KEYSTORE_PROPERTIES
// (padrão ~/.voltacademy/keystore.properties). Falha (código ≠ 0) se qualquer etapa obrigatória falhar.
import { execSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync, cpSync, readdirSync, rmSync, createReadStream } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const log = (...a) => console.log('▶', ...a), die = m => { console.error('✖ RELEASE INTERROMPIDO: ' + m); process.exit(1); };
const sh = (cmd, o = {}) => { log(cmd); const r = spawnSync(cmd, { cwd: o.cwd || root, shell: true, stdio: o.capture ? ['ignore', 'pipe', 'pipe'] : 'inherit', env: { ...process.env, ...(o.env || {}) }, maxBuffer: 64 << 20 });
  if (r.status !== 0) { if (o.capture) process.stderr.write((r.stdout || '') + (r.stderr || '')); if (o.soft) return null; die(`falhou: ${cmd}`); } return o.capture ? String(r.stdout) : ''; };
const sha256 = f => new Promise((ok, no) => { const h = createHash('sha256'); createReadStream(f).on('data', d => h.update(d)).on('end', () => ok(h.digest('hex'))).on('error', no); });
const git = c => { try { return execSync(c, { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return ''; } };

// ---- 0. version, commit and environment ----
const pkgPath = join(root, 'package.json'), pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
// versionCode must grow over every previously distributed APK with the same applicationId
const prev = existsSync(join(root, 'release')) ? readdirSync(join(root, 'release')).map(v => join(root, 'release', v, 'build-info.json')).filter(existsSync).map(f => JSON.parse(readFileSync(f, 'utf8'))).filter(b => b.version !== pkg.version) : [];
const maxPrev = Math.max(0, ...prev.map(b => b.android && b.android.versionCode || 0), +(process.env.VOLT_PREVIOUS_VERSION_CODE || 0));
// --bump: raises androidVersionCode to (last distributed + 1) only when needed, so a commit that already carries the
// new code builds from a clean tree (and running it twice does not skip numbers)
if (process.argv.includes('--bump')) { const want = Math.max(pkg.androidVersionCode || 0, maxPrev + 1); if (want !== pkg.androidVersionCode) { pkg.androidVersionCode = want; writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n'); log(`versionCode → ${want}`); } else log(`versionCode ${want} já é maior que o último distribuído (${maxPrev})`); }
const version = pkg.version, versionCode = pkg.androidVersionCode;
if (!/^\d+\.\d+\.\d+$/.test(version) || !Number.isInteger(versionCode) || versionCode < 1) die('version/androidVersionCode inválidos no package.json');
const commit = process.env.GITHUB_SHA || git('git rev-parse HEAD'), dirty = git('git status --porcelain --untracked-files=no');
const out = join(root, 'release', version);
if (versionCode <= maxPrev) die(`versionCode ${versionCode} não é maior que o último distribuído (${maxPrev}). Use --bump.`);
const javaHome = process.env.JAVA_HOME && /21/.test(process.env.JAVA_HOME) ? process.env.JAVA_HOME : ['/usr/lib/jvm/java-21-openjdk-amd64', '/usr/lib/jvm/temurin-21-jdk-amd64'].find(existsSync) || process.env.JAVA_HOME;
const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || '/opt/android-sdk';
const props = process.env.VOLT_KEYSTORE_PROPERTIES || join(homedir(), '.voltacademy/keystore.properties');
if (!existsSync(join(sdk, 'platforms'))) die(`Android SDK não encontrado em ${sdk} (defina ANDROID_HOME).`);
if (!existsSync(props)) die(`chave de assinatura ausente (${props}). Sem a chave persistente não há APK instalável/atualizável; veja docs/RELEASE.md.`);
const buildTools = join(sdk, 'build-tools', readdirSync(join(sdk, 'build-tools')).sort().pop());
const results = { lint: 'não executado', typecheck: 'não aplicável (JavaScript sem TypeScript)', tests: 'não executado', web: 'não executado', android: 'não executado' };

// ---- 1. reproducible dependencies ----
if (!existsSync(join(root, 'node_modules/@capacitor/cli')) || process.env.CI) sh('npm ci');
// ---- 2. lint + tests ----
sh('node scripts/lint.mjs'); results.lint = 'aprovado';
const t = sh('node scripts/build-standalone.mjs && node tests/simulacao.test.mjs', { capture: true }); const tm = /(\d+)\/(\d+) testes passaram/.exec(t);
if (!tm || tm[1] !== tm[2]) die('testes automatizados falharam: ' + (tm ? tm[0] : 'resumo ausente')); results.tests = `${tm[1]}/${tm[2]} aprovados`; log(results.tests);
// ---- 3. web production build + validation ----
const buildId = `${version}+${versionCode}.${commit.slice(0, 7)}${dirty ? '.dirty' : ''}`;
const w = sh('node scripts/build-web.mjs', { capture: true, env: { VOLT_COMMIT: commit, VOLT_BUILD_ID: buildId } }); process.stdout.write(w); results.web = 'aprovado (abre sem rede e após recarregar)';
const webInfo = JSON.parse(w.trim().split('\n').pop());
// ---- 4. sync web → Android, 5. signed APK ----
sh('npx cap sync android');
const genv = { JAVA_HOME: javaHome, ANDROID_HOME: sdk, ANDROID_SDK_ROOT: sdk, VOLT_VERSION_NAME: version, VOLT_VERSION_CODE: String(versionCode), VOLT_KEYSTORE_PROPERTIES: props };
writeFileSync(join(root, 'android/local.properties'), `sdk.dir=${sdk}\n`);
sh('./gradlew --no-daemon -q assembleRelease', { cwd: join(root, 'android'), env: genv });
const apkBuilt = join(root, 'android/app/build/outputs/apk/release/app-release.apk');
if (!existsSync(apkBuilt)) die('APK não foi gerado.');
// ---- 6. verify signature and metadata; the APK must carry exactly the validated web build ----
const certs = sh(`"${join(buildTools, 'apksigner')}" verify --verbose --print-certs "${apkBuilt}"`, { capture: true, env: { JAVA_HOME: javaHome } });
if (!/Verified using v2 scheme \(APK Signature Scheme v2\): true/.test(certs)) die('assinatura v2 não verificada.');
const certSha = (/certificate SHA-256 digest: ([0-9a-f]+)/.exec(certs) || [])[1];
const badging = sh(`"${join(buildTools, 'aapt2')}" dump badging "${apkBuilt}"`, { capture: true });
const m = /package: name='([^']+)' versionCode='(\d+)' versionName='([^']+)'/.exec(badging) || [];
if (m[1] !== 'com.voltacademy.app' || +m[2] !== versionCode || m[3] !== version) die(`metadados do APK inesperados: ${m.slice(1).join(' / ')}`);
const sdkMin = (/(?:minSdkVersion|sdkVersion):'(\d+)'/.exec(badging) || [])[1], sdkTarget = (/targetSdkVersion:'(\d+)'/.exec(badging) || [])[1];
const tmp = join(root, 'release/.check'); rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
sh(`unzip -q -o "${apkBuilt}" assets/public/index.html -d "${tmp}"`);
const inApk = await sha256(join(tmp, 'assets/public/index.html')), webHash = await sha256(join(root, 'www/index.html')); rmSync(tmp, { recursive: true, force: true });
if (inApk !== webHash) die('o index.html dentro do APK difere do build Web validado.');
for (const b of prev) if (b.android && b.android.certSha256 && b.android.certSha256 !== certSha) die('a chave de assinatura mudou em relação à versão anterior: o APK não atualizaria por cima. Use a chave original.');
results.android = `aprovado (assinatura v2 verificada, ${m[1]} ${m[3]}/${m[2]}, minSdk ${sdkMin}, targetSdk ${sdkTarget})`;
// ---- 7. package ----
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
const apk = join(out, `VoltAcademy-Android-v${version}.apk`), zipName = `VoltAcademy-Web-v${version}.zip`, stage = join(root, 'release/.web');
copyFileSync(apkBuilt, apk);
rmSync(stage, { recursive: true, force: true }); mkdirSync(stage, { recursive: true }); copyFileSync(join(root, 'www/index.html'), join(stage, 'index.html')); if (existsSync(join(root, 'www/qet-lib'))) cpSync(join(root, 'www/qet-lib'), join(stage, 'qet-lib'), { recursive: true });
writeFileSync(join(stage, 'DEPLOY.md'), `# VoltAcademy ${version} — publicação Web\n\nBuild ${buildId} (commit ${commit}).\n\nArquivo único e estático: publique \`index.html\` em qualquer hospedagem estática (GitHub Pages, servidor web, pasta compartilhada) ou abra-o direto no navegador com dois cliques.\nNão há rotas internas nem base path: o aplicativo funciona na raiz ou em subpastas, e após recarregar.\nFunciona offline; as fontes do Google são opcionais (sem rede, usa as fontes do sistema).\nOs projetos ficam no armazenamento local do navegador; use Projeto › Salvar/Abrir para levar arquivos .json entre aparelhos.\n`);
sh(`cd "${stage}" && zip -q -X -r "${join(out, zipName)}" index.html DEPLOY.md $(test -d qet-lib && echo qet-lib)`); rmSync(stage, { recursive: true, force: true });
const changelog = readFileSync(join(root, 'CHANGELOG.md'), 'utf8'), sec = changelog.split(/\n(?=## )/).find(x => x.startsWith(`## ${version}`));
if (!sec) die(`CHANGELOG.md sem a seção "## ${version}".`);
writeFileSync(join(out, 'CHANGELOG.md'), `# VoltAcademy ${version}\n\n${sec.replace(/^## [^\n]*\n/, '')}`);
const hashes = { [zipName]: await sha256(join(out, zipName)), [basename(apk)]: await sha256(apk) };
writeFileSync(join(out, 'SHA256SUMS.txt'), Object.entries(hashes).map(([f, h]) => `${h}  ${f}`).join('\n') + '\n');
const info = { version, buildId, commit, dirtyWorkingTree: !!dirty, builtAt: new Date().toISOString(), environment: { ci: !!process.env.CI, node: process.version, java: javaHome, androidSdk: sdk, buildTools: basename(buildTools) },
  web: { artifact: `release/${version}/${zipName}`, sha256: hashes[zipName], indexSha256: webHash, externalOptional: webInfo.externalOptional },
  android: { artifact: `release/${version}/${basename(apk)}`, sha256: hashes[basename(apk)], applicationId: m[1], versionName: m[3], versionCode: +m[2], minSdk: +sdkMin, targetSdk: +sdkTarget, signing: process.env.CI ? 'release (chave persistente via secrets do CI)' : 'release (chave persistente local, fora do Git)', certSha256: certSha, webIndexSha256: inApk },
  tests: results };
writeFileSync(join(out, 'build-info.json'), JSON.stringify(info, null, 2) + '\n');
console.log(`\n✔ Release ${version} (${versionCode}) pronto em release/${version}/`); for (const [f, h] of Object.entries(hashes)) console.log(`  ${f}  ${h}`);
console.log('  Testes:', JSON.stringify(results));
