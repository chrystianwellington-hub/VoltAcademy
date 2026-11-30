# VoltAcademy — instruções para o Claude

## Regra permanente de entrega (Web + Android)
- Toda atualização funcional concluída gera Web e APK do mesmo commit e versão: `npm run release:all -- --bump`
  (detalhes em docs/RELEASE.md). Entrega só é completa com os dois artefatos validados; se algo bloquear, declarar entrega parcial e o motivo.
- applicationId `com.voltacademy.app` fixo; versionName = versão Web; versionCode sempre crescente.
- Assinar sempre com a mesma chave persistente, guardada fora do Git; nunca gerar APK sem assinatura como instalável,
  nunca registrar senhas em código, logs, artefatos ou commits.
- Não commitar APK/ZIP/`release/`/`www/`; usar Releases/artefatos de CI. Publicar Release ou fazer deploy só com autorização.
- Preservar dados locais e formatos de arquivo entre versões (migrações versionadas); não limpar armazenamento no build.
- Não marcar testes não executados como aprovados; testes em aparelho real ficam como pendentes de validação no celular do proprietário.
- Resposta final: versão, arquivos, testes, caminhos/links e bloqueios, sem repetir esta regra.

## Projeto
- Fonte única: `simulador/comandos-eletricos.html`; `npm run build` gera `dist/` (arquivo único); `npm test` roda a suíte Playwright.
- Android: projeto Capacitor em `android/`, assets copiados de `www/` por `npm run android:sync`.
