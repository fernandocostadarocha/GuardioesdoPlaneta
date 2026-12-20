# Distribuição

## Assistentes e atalhos

No Windows, o assistente pergunta se deve criar um atalho na Área de Trabalho antes da instalação. A entrada no menu Iniciar é criada pelo instalador.

No macOS, o pacote nativo previsto é um arquivo .pkg. Abra-o e siga o aplicativo Instalador da Apple. O jogo fica em Aplicativos e pode ser arrastado para o Dock.

No Linux, o pacote instala uma entrada .desktop para o menu de aplicativos, incluindo Whisker no Xfce, Cinnamon, GNOME e KDE Plasma. O utilitário desktop/linux-shortcuts.sh cria também o atalho na Área de Trabalho. Nos pacotes nativos, ele fica em resources/linux-shortcuts.sh e pode ser executado com sh. No pacote Debian portátil, execute guardioes-criar-atalho.

Os arquivos de saída ficam na pasta local de compilação, fora do OneDrive. No Windows, ela é `%LOCALAPPDATA%\GuardioesDoPlaneta\GameBuild\release`.

## Web

`npm.cmd run itch` gera `release/guardioes-itch.zip`. Envie o ZIP como jogo HTML5 ao itch.io. Para GitHub Pages, publique o conteúdo de `build/web`.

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
