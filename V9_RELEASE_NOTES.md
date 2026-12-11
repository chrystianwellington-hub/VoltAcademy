# V9_RELEASE_NOTES — VoltAcademy V9 (Web)

Versão Web consolidada da V9 (fases V9.1–V9.7), somente navegador. `package.json` continua 0.8.0 / versionCode 2: a V9 não
gerou APK (decisão C9) e nenhuma Release/implantação foi publicada (aguarda autorização do proprietário).

## Destaques da V9
- **V9.2 Biblioteca unificada**: 9 028 símbolos da coleção oficial QElectroTech convertidos para JSON, carregados sob
  demanda em shards, com busca, grupos Elétrica/Automação, favoritos, recentes e CLP por fabricante.
- **V9.3 Área de trabalho profissional**: áreas Elétrica/CLP/HMI/3D/Simulação/VOLT CORE, menu global, barra lateral e
  inspector redimensionáveis, atalhos, menu de contexto, barra de status com zoom.
- **V9.4 Editor elétrico profissional**: folhas A5–A0/personalizadas, revisões, espelhar/alinhar/distribuir/agrupar,
  renumerar TAGs, anotações, editor de símbolos, `.elmt`/`.qet` importar/exportar (68/68 projetos reais), listas,
  CSV, SVG e impressão.
- **V9.5 Integração de engenharia**: símbolos QET com comportamento simulável, IDs canônicos, vários CLPs, registro de
  TAGs HMI com permissões, validações e projeto de aceitação.
- **V9.6 Sistema visual**: modos Técnico, Didático e Simulação, perfis visuais semânticos e exportação monocromática.

## V9.7 — validação da versão Web (esta entrega)
**Segurança**
- Sanitização do projeto ao abrir: cores só hexadecimais, logotipo só imagem `data:` base64, campos não textuais sem
  marcação, coordenadas limitadas; nomes e bornes de `.elmt`/`.qet` filtrados. Corrigidas 7 vias reais de injeção de
  script encontradas por teste hostil (522 valores, 0 executados após a correção).
- XML com DOCTYPE/ENTITY e arquivos acima de 64 MB são recusados.
- Build Web com Content-Security-Policy por hash dos scripts e cabeçalhos de segurança (`www/_headers`, `www/csp.txt`).

**Confiabilidade**
- Reparo automático ao abrir (condutores sem borne válido, IDs duplicados, coordenadas absurdas, folhas inválidas) com
  relatório; recusa clara de arquivo de outro tipo, de versão de formato mais nova ou sem componente válido.
- Salvamento automático com cópia de recuperação; se o salvo principal estiver danificado, **Continuar** restaura a cópia
  anterior e preserva a danificada; armazenamento cheio não corrompe o último salvo e o app avisa.
- Novo aviso de TAG duplicada para dispositivos físicos únicos.

**Desempenho**
- VOLT CORE detecta WebGL por software e reduz resolução/quadros: tela inicial 12 → 34–42 fps em SwiftShader.
- Redesenho animado adaptativo ao custo do quadro em diagramas grandes (33–200 ms).
- Medições reprodutíveis: `node scripts/perf-web.mjs [--json saída]`.

**Implantação e licenças**
- `npm run test:web`: valida o build de produção servido por HTTP (CSP, cache, biblioteca, simulação, exportações).
- Crédito CC-BY 3.0 da coleção QET também no painel Ajuda; obrigações de redistribuição em `V9_WEB_DEPLOYMENT.md`.

## Compatibilidade
- Formato `kind:'comandos-eletricos'`, `version: 6`, sem campo novo na V9.7. Projetos V8 abrem idênticos (linha de base
  141/141). Chaves novas de armazenamento: `voltacademy.ce.doc.prev` e `voltacademy.ce.doc.damaged` (nada é apagado).

Ver também: `V9_TEST_REPORT.md`, `V9_KNOWN_LIMITATIONS.md`, `V9_WEB_DEPLOYMENT.md`, `V9_FEATURE_PARITY.md`.
