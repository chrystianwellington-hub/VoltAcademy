// Gera a versão executável (um único .html que abre com dois cliques em qualquer navegador).
// Uso: node scripts/build-standalone.mjs [saída]
// A versão vem do package.json; commit e identificador de build só entram quando definidos (VOLT_COMMIT, VOLT_BUILD_ID),
// para que o dist/ versionado não mude a cada commit.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const info = { version: pkg.version, versionCode: pkg.androidVersionCode || 0, commit: process.env.VOLT_COMMIT || '', build: process.env.VOLT_BUILD_ID || '' };
const body = readFileSync(join(root, 'simulador/comandos-eletricos.html'), 'utf8');
const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#26281F">
<script>window.__VOLT_BUILD = ${JSON.stringify(info)};</script>
</head>
<body>
${body}
</body>
</html>
`;
const out = process.argv[2] ? join(root, process.argv[2]) : join(root, 'dist/VoltAcademy-Comandos-Eletricos.html');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, html);
console.log('Gerado: ' + out.replace(root + '/', ''));
