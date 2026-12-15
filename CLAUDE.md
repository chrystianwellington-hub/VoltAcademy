# VoltAcademy — instruções para o Claude

## Regra permanente de entrega (Web + Android)
- **Android suspenso** (decisão do proprietário, 2026-12-15): até o proprietário validar a Web e pedir de volta, as entregas são só Web; não gerar APK nem listar o APK como pendência ou bloqueio. As regras de APK abaixo voltam a valer quando o Android for retomado. Não alterar nem apagar `android/`.
- Toda atualização funcional concluída gera Web e APK do mesmo commit e versão: `npm run release:all -- --bump`
  (detalhes em docs/RELEASE.md). Entrega só é completa com os dois artefatos validados; se algo bloquear, declarar entrega parcial e o motivo.
- applicationId `com.voltacademy.app` fixo; versionName = versão Web; versionCode sempre crescente.
- Assinar sempre com a mesma chave persistente, guardada fora do Git; nunca gerar APK sem assinatura como instalável,
  nunca registrar senhas em código, logs, artefatos ou commits.
- Não commitar APK/ZIP/`release/`/`www/`; usar Releases/artefatos de CI. Publicar Release ou fazer deploy só com autorização.
- Preservar dados locais e formatos de arquivo entre versões (migrações versionadas); não limpar armazenamento no build.
- Não marcar testes não executados como aprovados; testes em aparelho real ficam como pendentes de validação no celular do proprietário.
- Resposta final: versão, arquivos, testes, caminhos/links e bloqueios, sem repetir esta regra.

## Sincronização com o computador do proprietário
- Sempre que atualizar o GitHub (https://github.com/chrystianwellington-hub/VoltAcademy.git), atualizar também a pasta local
  `C:\Users\Jabil - Automation\Documents\VoltAcademy` (via Remote Control: `git pull` nessa pasta, sem descartar alterações locais).
  Se a pasta não estiver acessível na sessão, avisar que ficou pendente e como liberar o acesso.

## Projeto
- V9 (integração QElectroTech, somente Web): ler `MASTER_CONTEXT.md` e `PROJECT_STATE.md` antes de trabalhar; fases em `V9_ROADMAP.md`.
- Fonte única: `simulador/comandos-eletricos.html`; `npm run build` gera `dist/` (arquivo único); `npm test` roda a suíte Playwright.
- Android: projeto Capacitor em `android/`, assets copiados de `www/` por `npm run android:sync`.
