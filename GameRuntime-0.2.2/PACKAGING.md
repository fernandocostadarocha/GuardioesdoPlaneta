# Distribuição

## Assistentes e atalhos

No Windows, o assistente pergunta se deve criar um atalho na Área de Trabalho antes da instalação. A entrada no menu Iniciar é criada pelo instalador.

No macOS, o pacote nativo previsto é um arquivo .pkg. Abra-o e siga o aplicativo Instalador da Apple. O jogo fica em Aplicativos e pode ser arrastado para o Dock.

No Linux, o pacote instala uma entrada .desktop para o menu de aplicativos, incluindo Whisker no Xfce, Cinnamon, GNOME e KDE Plasma. O utilitário desktop/linux-shortcuts.sh cria também o atalho na Área de Trabalho. Nos pacotes nativos, ele fica em resources/linux-shortcuts.sh e pode ser executado com sh. No pacote Debian portátil, execute guardioes-criar-atalho.

Os arquivos de saída ficam na pasta local de compilação, fora do OneDrive. No Windows, ela é `%LOCALAPPDATA%\GuardioesDoPlaneta\GameBuild\release`.

## Web, site e servidor privado

`npm.cmd run site` gera o site completo em `build/pages` (`index.html`, `downloads.html`, `sobre.html`, `wiki.html`, `servidor.html`), o jogo em `build/pages/jogar/` e o módulo WebAssembly de bootstrap em `build/pages/wasm/guardioes-bootstrap.wasm`. O módulo é um WebAssembly mínimo gerado por `scripts/build-wasm.mjs` a partir da versão do jogo; ele valida `ready()` e `game_version()` antes de liberar o jogo. O servidor privado em `server/private-server.mjs` serve `build/pages` em `127.0.0.1:8787`, com token opcional via `PRIVATE_SERVER_TOKEN` (cookie `HttpOnly`). Three.js/DOM/WebGL continuam rodando em JS/TS no navegador; o Wasm é o bootstrap/verificação do servidor privado, não um substituto do WebGL.

`npm.cmd run itch` gera `release/guardioes-itch.zip`. Envie o ZIP como jogo HTML5 ao itch.io ou use o próprio site/servidor privado sem itch.io. Para GitHub Pages, publique o conteúdo de `build/pages` (o site já aponta para releases em `https://github.com/<repositorio>/releases`).

Os links de downloads usam o repositório definido em `SITE_REPOSITORY` (ou `GITHUB_REPOSITORY`); sem variável, o padrão é `fernandocostadarocha/GuardioesdoPlaneta`. A release deve usar a tag `v0.2.2` e conter os arquivos com os nomes exibidos na página de downloads.

## Android

O APK legado usa Android mínimo 6.0 (API 23) e alvo 34. O moderno usa mínimo 7.0 (API 24) e alvo 36. Ambos podem rodar no Android 14 quando o WebView oferece WebGL 2.

Na pasta `android`, execute `gradlew.bat assembleDebug` para o legado e `gradlew.bat assembleDebug -PmodernAndroid=true` para o moderno. Antes, compile o web e execute `npm.cmd run stage:native` e `npx.cmd cap sync android` na raiz. Os APKs de depuração são instaláveis. Publicação na loja requer assinatura de distribuição.

## Desktop e iOS

O Electron gera o instalador Windows com assistente NSIS usando `npx.cmd electron-builder --win nsis --x64 --publish never`, após `npm.cmd run build` e `npm.cmd run stage:native`. O jogo não abre automaticamente ao concluir.

No macOS, `npx electron-builder --mac --x64 --arm64 --publish never` gera instaladores `.pkg` para o assistente Instalador do macOS.

`npm.cmd run desktop:browser` gera um pacote Debian e um aplicativo macOS em ZIP que abrem a versão portátil no navegador do sistema. O aplicativo macOS dessa opção não é assinado e não é um DMG.

O workflow `.github/workflows/packages.yml` gera os instaladores nativos Windows, macOS e Linux e um aplicativo iOS sem assinatura em runners apropriados. Para instalar em iPhone ou iPad, configure assinatura e provisionamento no Xcode. A execução do workflow exige um repositório GitHub.
# Conversão de arquivos NSIS ZIP

No Windows, instale o NSIS ou informe o caminho de `makensis.exe` em `NSIS_MAKENSIS`. Para criar o Assistente de Instalação a partir de um arquivo `.nsis.zip`, execute `node scripts/convert-nsis-zip.mjs entrada.nsis.zip saida-Setup.exe`.

O assistente oferece seleção de pasta e atalho opcional na Área de Trabalho. O instalador gerado não possui assinatura digital.
