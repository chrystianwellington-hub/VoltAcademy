# V9_KNOWN_LIMITATIONS — Limitações conhecidas da versão Web V9

## Navegadores e plataforma
- Testado apenas em Chromium 158 (headless). Chrome/Edge, Firefox e Safari **não testados**; o app usa WebGL2,
  `DOMParser`, `localStorage` e APIs padrão, mas não há evidência executada fora do Chromium.
- WebGL por software (máquinas sem GPU, VMs, SwiftShader/llvmpipe): o VOLT CORE entra em qualidade reduzida e 20 fps
  (detecção automática). Diagramas grandes rodam com redesenho adaptativo (33–200 ms).
- Diagrama de 1 000 componentes / 1 320 condutores: simulação a ~21–23 fps em renderização por software; o custo é a
  pintura SVG nativa do navegador (perfil: ~95 % fora do JavaScript), não o motor elétrico (~6 ms por passo).
- Sem divisão de código: o app é um único HTML de ~1,5 MB (requisito offline). A biblioteca QET (34 MB) já é carregada
  sob demanda em shards com cache.
- Android/APK fora do escopo da V9 (decisão C9); APK 0.8.0 continua a última versão móvel.

## Formatos e QET
- `.qet`: imagens, tabelas, polígonos e caminhos livres não são importados (relatados: 134/21/11/3 nos 68 projetos).
- `.qetdb` (SQLite), modelos de carimbo `.titleblock`, scripting e importadores EPLAN/EDZ/AASX: não suportados.
- XML com DOCTYPE/ENTITY é recusado por segurança (nenhum dos 68 projetos reais usa).
- Arquivos acima de 64 MB são recusados.
- Fontes dos textos de símbolos são aproximadas.
- `.qet`/`.elmt` exportados ainda não foram abertos no QElectroTech desktop (validação do proprietário).

## Funcionalidade (herdado das fases)
- V9.4 parciais: modelos de carimbo, polígono livre como anotação, fórmulas de numeração, `elementInformations` por
  instância, filtro de seleção, cabos, PNG/DXF, edição de vértices no editor de símbolos.
- V9.5: inversores/soft-starters, pneumática/hidráulica, módulos de expansão de CLP, E/S analógicas no CLP V8, perfis
  para símbolos QET de CLP; emergência é didática, **não certificada**; o VoltAcademy não comanda hardware real.
- V9.6: prévia de componente só com mouse; aparência de fabricante do CLP é paleta (sem marcas); PDF no estilo V8.
- TAG de sinalização repetida (ex.: lâmpadas do semáforo) gera só informação, não aviso.

## Persistência
- `localStorage` do navegador (≈5–10 MB por origem); ao exceder, o app avisa e mantém o último projeto válido —
  salve o arquivo `.json` para guardar projetos grandes. Limpar os dados do site apaga o salvamento automático.
- A cópia de recuperação é rotacionada no máximo a cada 60 s.

## Licenciamento
- O repositório não tem arquivo `LICENSE` próprio do VoltAcademy: a licença do código do app é decisão do proprietário.
- Coleção QET (CC-BY 3.0) proíbe uso como dado de treino de ML (ver `V9_WEB_DEPLOYMENT.md` §Licenças).
