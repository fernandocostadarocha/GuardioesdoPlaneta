# Guardiões do Planeta

O site do projeto reúne início, downloads, informações e wiki. Para gerar e visualizar localmente, execute `npm.cmd run site` e `npm.cmd run site:preview` na pasta local de compilação. O fluxo GitHub Pages publica o site e o jogo na rota `/jogar/`.

Jogo de exploração 3D em Three.js e TypeScript.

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

## Verificação

```powershell
npm.cmd run build
npm.cmd test
```
