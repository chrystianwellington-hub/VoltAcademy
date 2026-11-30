# Changelog

## 0.7.1 — Web + Android
Primeira entrega distribuída como Web e como APK Android (mesmo commit e versão).

### Novidades
- Aplicativo Android (Capacitor) com os assets Web empacotados no APK: funciona offline, sem carregar site remoto.
- Salvar/exportar projeto e PDF no Android grava no aparelho e abre o compartilhamento do sistema (Drive, Arquivos, e-mail); os formatos são os mesmos da Web.
- Botão Voltar do Android fecha modal, ajuda, HMI expandida, editor da HMI e Ladder antes de navegar; na tela inicial sai do app.
- 3D: pinça para zoom e dois dedos para mover a câmera; perda do contexto WebGL troca a HMI para 2D sem parar a simulação; renderização suspensa em segundo plano.
- Versão e identificador do build no painel de ajuda (?).
- Inclui a V7.1: CLP configurável, Ladder tipado, editor da HMI, 12 aplicações CLP, botão + de folha e seções de CLP no PDF.

### Limitações
- Fontes do Google são opcionais: sem rede o app usa as fontes do sistema.
- Projetos ficam no armazenamento local de cada aparelho; não há sincronização automática (use Salvar/Abrir projeto).
- Testes em aparelho físico/emulador Android não executados no ambiente de build (sem emulador): instalação, toque e atualização N+1 sobre N precisam ser validados no celular.
