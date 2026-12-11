# V9_WEB_DEPLOYMENT — Build e implantação Web da V9

Nenhuma implantação foi feita: publicar exige autorização do proprietário. Este documento descreve como fazê-la.

## 1. Artefatos
| Comando | Saída | Uso |
|---|---|---|
| `npm run build` | `dist/VoltAcademy-Comandos-Eletricos.html` + `dist/qet-lib/` | Arquivo único: abre com duplo clique (`file://`), sem instalação nem servidor. A gaveta QET precisa da pasta `qet-lib/` ao lado |
| `npm run build:web` | `www/index.html`, `www/qet-lib/` (108 arquivos), `www/_headers`, `www/csp.txt` | Hospedagem estática (não versionar `www/`) |
| `npm run test:web` | — | Gera `www/` e valida servindo por HTTP com os cabeçalhos |

Requisitos de execução: só um navegador moderno (testado: Chromium 158). Nenhum backend, banco, conta ou instalação;
dados ficam no `localStorage` do navegador e em arquivos que o usuário salva.

## 2. Hospedagem estática
Qualquer servidor estático serve `www/`. `_headers` já está no formato Netlify / Cloudflare Pages. Cabeçalhos:
- `Content-Security-Policy` (conteúdo em `www/csp.txt`, recalculado a cada build com os hashes SHA-256 dos dois scripts
  embutidos): `default-src 'none'`, `script-src 'self' 'sha256-…'`, estilos próprios + Google Fonts, `img-src 'self' data: blob:`,
  `connect-src 'self'`, `object-src 'none'`, `base-uri 'none'`, `form-action 'none'`, `frame-ancestors 'self'`.
- `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy` restritiva,
  `Cross-Origin-Opener-Policy: same-origin`.
- Cache: `/qet-lib/*` `public, max-age=604800`; `/index.html` `no-cache` (atualizações chegam na hora).

Exemplo nginx (copiar o valor de `www/csp.txt` — muda a cada build):
```nginx
server {
  root /srv/voltacademy/www; index index.html;
  add_header Content-Security-Policy "<conteúdo de csp.txt>" always;
  add_header X-Content-Type-Options nosniff always;
  add_header Referrer-Policy no-referrer always;
  add_header Cross-Origin-Opener-Policy same-origin always;
  location /qet-lib/ { add_header Cache-Control "public, max-age=604800"; }
  location = /index.html { add_header Cache-Control "no-cache"; }
  types { application/javascript js; text/html html; }
}
```
GitHub Pages não aceita cabeçalhos personalizados: funciona, mas sem a CSP de cabeçalho.
Servir sempre por HTTPS.

## 3. Segurança aplicada no app (V9.7)
- XML importado (`.qet`, `.elmt`): `DOMParser`, recusa DOCTYPE/ENTITY e arquivos > 64 MB; nomes/bornes sem `<>"'\``&`.
- SVG de símbolos gerado pelo próprio renderizador (números validados, cores por lista, textos escapados) — nunca
  inserido a partir do arquivo.
- Projeto JSON: reparo/validação (`loadRepair`), cores só hexadecimais, logotipo só `data:image/...;base64`, campos
  não textuais sem caracteres de marcação, coordenadas limitadas.
- Sem `eval`, sem manipuladores inline, sem recursos externos obrigatórios (Google Fonts é opcional; sem rede usa
  fontes do sistema). Links de fabricantes no catálogo só abrem por clique do usuário.

## 4. Licenças e obrigações de redistribuição
| Componente | Licença | Onde vai | Obrigação |
|---|---|---|---|
| Código do VoltAcademy | Do proprietário (sem `LICENSE` no repositório) | Tudo | Definir licença antes de distribuição pública ampla |
| Coleção de elementos QElectroTech (`qelectrotech-elements` @ `661f5e9`, convertida para JSON) | CC-BY 3.0 + restrição de uso como dado de treino de ML | `qet-lib/` (Web e arquivo único) e `symbols` dos projetos | Manter `qet-lib/NOTICE.md` e `qet-lib/LICENSE-ELEMENTS.txt` junto dos shards; atribuição visível (gaveta da biblioteca, inspector do símbolo e painel Ajuda — `#hpCredits`, V9.7 — citam autores, CC-BY 3.0, link da licença e a conversão); indicar modificações (conversão automática — já no NOTICE); não usar como dado de treino de ML |
| Código-fonte do QElectroTech | GPL-2.0-or-later | **Não incluído** | Nada copiado (implementação clean-room por formato de arquivo) |
| Google Fonts | SIL OFL 1.1 | Carregado do Google em tempo de execução (opcional) | Nenhuma ao referenciar; se empacotar as fontes, incluir a OFL |
| Capacitor | MIT | Somente APK Android (fora da V9) | Aviso MIT no APK |
| Playwright | Apache-2.0 | Somente desenvolvimento/testes | Não distribuído |

Auditoria (2026-12-11): o HTML não contém bibliotecas de terceiros embutidas (0 avisos de copyright/licença de
terceiros); hosts externos referenciados: `fonts.googleapis.com` (opcional) e links de catálogo de fabricantes
(se.com, phoenixcontact.com, weg.net) apenas como hiperlinks; `www.w3.org` só como namespace XML/SVG.
Projetos `.qet` de exemplo do QElectroTech **não** são distribuídos (usados só para validação local).

## 5. Checklist de publicação (quando autorizado)
1. `npm test`, `npm run test:baseline`, `npm run test:qet`, `npm run lint`, `npm run test:web` aprovados.
2. Publicar o conteúdo de `www/` (com `qet-lib/NOTICE.md` e `LICENSE-ELEMENTS.txt`).
3. Conferir no ar: cabeçalhos (`curl -I`), console sem violações de CSP, abrir a biblioteca e simular um exemplo.
