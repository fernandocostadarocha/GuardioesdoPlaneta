# Guardiões do Planeta

O site do projeto reúne início, downloads, sobre, wiki e a página **Jogar online**, com o jogo, o módulo WebAssembly de bootstrap e o servidor privado em Node.js. Para gerar e visualizar localmente, execute `npm.cmd run site` e `npm.cmd run site:preview` na pasta local de compilação. O fluxo GitHub Pages publica o site e o jogo na rota `/jogar/`.

Jogo de exploração 3D em Three.js e TypeScript.

## Jogar online e servidor privado

```powershell
npm.cmd run site
node server/private-server.mjs
```

Abra `http://127.0.0.1:8787/` (ou `/servidor.html`) para validar o módulo Wasm `build/pages/wasm/guardioes-bootstrap.wasm` e iniciar o jogo servido pelo próprio projeto, sem itch.io. Para exigir token na primeira visita, defina `PRIVATE_SERVER_TOKEN=seu-token` e abra `http://127.0.0.1:8787/?token=seu-token`; o servidor grava um cookie `HttpOnly`. Em produção, use um proxy reverso HTTPS.

O site usa por padrão o repositório `fernandocostadarocha/GuardioesdoPlaneta` para os links diretos de downloads; defina `SITE_REPOSITORY=usuario/repositorio` (ou `GITHUB_REPOSITORY` no GitHub Actions) para apontar para outro repositório.

## Publicar builds nas releases

As builds finais ficam em `release/` e são envidadas como assets da release `v0.2.2` (tag `v0.2.2`) do GitHub. Gere os arquivos, rode `npm.cmd test` e publique com `gh release create v0.2.2 ...` autenticado na sua conta; o site aponta diretamente para `https://github.com/<usuario>/<repositorio>/releases/download/v0.2.2/<arquivo>`.

## Executar

No Windows, se esta pasta estiver no OneDrive, use o comando abaixo. Ele copia as fontes para `%LOCALAPPDATA%\GuardioesDoPlaneta\GameBuild` e executa o jogo lá. Dependências e compilações ficam fora do OneDrive.

```powershell
.\iniciar-jogo.cmd
```

Para outras tarefas, abra a pasta local indicada acima e execute `npm.cmd run test`, `npm.cmd run build` ou `npm.cmd run itch`.

Em uma pasta local fora do OneDrive, também é possível executar diretamente

```powershell
npm.cmd ci
npm.cmd run dev
```

Abra o endereço exibido pelo Vite. No Windows, se `localhost` falhar, use `http://127.0.0.1:5173/`.

## Controles

| Ação | Teclado | PlayStation | Xbox |
|---|---|---|---|
| Mover | WASD ou setas | Analógico esquerdo | Analógico esquerdo |
| Girar câmera | Arrastar | Analógico direito | Analógico direito |
| Subir | Espaço ou Q | ✕ | A |
| Descer e pousar | Segurar Z | Segurar ○ | Segurar B |
| Interagir | E | □ | X |
| Embarcar/desembarcar | V | △ | Y |
| Menu | M ou Esc | Options | Menu |

O joystick virtual aparece automaticamente em telas pequenas e dispositivos de toque. Também pode ser ativado em **Menu → Mostrar joystick**. Use o direcional ou analógico para navegar pelos menus do controle e o botão de confirmação para selecionar.

Conecte o controle por Bluetooth ou USB e pressione um botão para que o navegador o reconheça. A compatibilidade depende do navegador e do mapeamento padrão do dispositivo. Para acesso por celular, sirva a aplicação em uma origem acessível ao aparelho. A Gamepad API pode exigir HTTPS fora de localhost.

## Desafios

Cada habitat tem sua própria barreira. Aproxime-se e pressione **E** ou use o botão de interação para resolver a tarefa e liberar a passagem. Há atividades de memória, cálculo, classificação, padrões, navegação, calibração e ordenação, além dos resgates e perguntas de nível.

## Progressão e gráficos

O progresso, ajustes e pacotes internos ficam salvos no dispositivo (localStorage + IndexedDB/Preferences). Ao sair pelo diálogo “Deseja sair?”, escolha **Sim, salvar e sair** para gravar antes de fechar ou **Cancelar** para voltar à tela anterior mantendo o salvamento automático. Uma cutscene é exibida a cada quatro níveis concluídos.

O preset **Gráficos: estáveis** é o padrão leve. Em **Menu → Gráficos: pesados**, ative o preset opcional com shaders de céu, névoa volumétrica, color grading, oclusão de ambiente, Bloom, profundidade de campo, sombras suaves, ciclo dia/noite/chuva/vento, ondas do mar e partículas com colisão no terreno.

## Verificação

```powershell
npm.cmd run build
npm.cmd test
```
