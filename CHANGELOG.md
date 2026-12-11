# Changelog

## Não publicado — V9.2 (biblioteca unificada, somente Web)
- Biblioteca: coleção oficial QElectroTech importada automaticamente (9 028 de 9 028 símbolos, 0 falhas), desenhada em SVG
  nativo com geometria, proporções, bornes e orientações originais; categorias originais e grupos Elétrica/Automação.
- Busca sem acento em toda a biblioteca (VoltAcademy + QElectroTech), carregamento sob demanda com cache, favoritos,
  recentes, detecção de duplicatas e atribuição CC-BY 3.0.
- CLP: biblioteca V8 organizada por fabricante e família, com símbolos oficiais vinculados; nenhum perfil novo.
- Símbolos importados são somente gráficos (não simulam). O projeto grava as definições usadas e abre sem a biblioteca.

## 0.8.0 — Programação CLP, simulação e documentação (V8)
Nova área de programação do CLP, com organizador de projeto, vários programas, monitor de simulação, modo aluno e
documento do programa.

### Novidades
- Área de trabalho em módulos: barra com Editar/Simular e situação do programa e da CPU; barra rápida; organizador
  (controlador, programas, variáveis globais e locais, tipos, tags, mapa de E/S, documentação, HMI, diagrama, BOM);
  painel com Propriedades, Variáveis, Instruções, Diagnóstico e Ajuda; monitor de entradas, temporizadores,
  contadores, saídas e falhas.
- Vários programas por CLP: Novo LD (executado em ordem), ST e FBD preparados (salvos e documentados, ainda não
  executados). Variáveis locais e temporárias por programa.
- Biblioteca nas 11 categorias (contatos, bobinas, temporizadores, contadores, comparadores, matemática,
  movimentação, controle de fluxo, conversão, tipos de dados, funções auxiliares), busca por sinônimos e sugestões.
- Inserção com continuidade (condições antes das saídas), edição rápida com Enter/duplo clique, ações no próprio
  degrau, saídas alinhadas à direita, foco no degrau e atalhos de teclado (Ctrl+N/Alt+N, Ctrl+F, Ctrl+D, C, B, T, R…).
- Mapa de E/S automático a partir dos fios: borne, endereço, nome, dispositivo e degraus; "Ver no diagrama";
  rastreio entrada → lógica → saída; acionar botões reais pelo monitor.
- Modo aluno: explicação em português de cada degrau, níveis iniciante/intermediário/avançado, próximo passo,
  comparação com a solução do exercício e solução somente leitura.
- PDF do programa: capa, controlador, programas, descrição funcional, mapas de entradas e saídas, variáveis, Ladder
  comentado, relação com o diagrama e observações do autor.

### Correções
- PDF do projeto com CLP: atributo de fonte duplicado impedia a renderização das páginas da listagem Ladder.

### Limitações
- ST/FBD ainda não são executados; blocos do usuário planejados.
- Comparação com a solução é por amostragem de comportamento.
- Testes em aparelho Android físico pendentes de validação no celular do proprietário.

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
