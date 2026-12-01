# Release Web + Android

Toda entrega gera os dois artefatos a partir do mesmo commit e da mesma versão:

```bash
npm run release:all            # usa version e androidVersionCode do package.json
npm run release:all -- --bump  # garante androidVersionCode = último distribuído + 1 (obrigatório a cada APK distribuído)
```

Saída em `release/<versão>/` (fora do Git): `VoltAcademy-Web-v<versão>.zip`, `VoltAcademy-Android-v<versão>.apk`,
`CHANGELOG.md`, `build-info.json` e `SHA256SUMS.txt`. O script falha se lint, testes, build Web, sincronização,
compilação, assinatura ou verificação de metadados falharem.

## Identidade do aplicativo
- applicationId: `com.voltacademy.app` (não mudar).
- versionName = `version` do package.json (igual à Web); versionCode = `androidVersionCode`, sempre crescente.
- Esquema/host da WebView fixos (`https://localhost`): mantêm os dados locais entre atualizações.

## Chave de assinatura (persistente)
- Arquivo de propriedades fora do Git: `~/.voltacademy/keystore.properties` (ou `VOLT_KEYSTORE_PROPERTIES`) com
  `storeFile`, `storePassword`, `keyAlias`, `keyPassword`. O build release falha sem ela: nunca é gerado APK sem assinatura.
- Use sempre a mesma chave: com outra chave o Android recusa a atualização por cima da versão instalada.
- Faça backup do `.jks` e das senhas num cofre do proprietário (gerenciador de senhas). Não envie ao Git.
- CI: cadastre os secrets `ANDROID_KEYSTORE_BASE64` (keystore em base64), `ANDROID_KEYSTORE_PASSWORD`,
  `ANDROID_KEY_ALIAS` e `ANDROID_KEY_PASSWORD` no repositório.

## Ferramentas
Node 22, JDK 21, Android SDK (platforms;android-35, build-tools;35.0.0) em `ANDROID_HOME`.

> `--bump` só altera o `package.json` quando o `androidVersionCode` ainda não é maior que o do último APK em
> `release/` (ou `VOLT_PREVIOUS_VERSION_CODE` no CI). Para o build sair de um commit limpo, suba o código no próprio
> commit da versão; o `--bump` então só confirma.
