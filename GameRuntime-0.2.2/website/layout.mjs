const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const compass='<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"/><path d="M24 5v38M5 24h38M11 11l26 26M37 11L11 37"/><circle cx="24" cy="24" r="4"/></svg>';
const VERSION_LABEL='VERSÃO 0.2.2';
const TAG='v0.2.2';

const habitats16=[
  ['Costa Esmeralda','Praia','A faixa entre o mar e a terra abriga animais adaptados às marés. Observe as mudanças na linha d’água.'],
  ['Floresta Nebulosa','Floresta','A umidade da neblina favorece musgos e epífitas. A copa da floresta abriga diferentes comunidades.'],
  ['Dunas de Âmbar','Deserto','O vento transporta grãos e modifica as dunas. A vegetação ajuda a estabilizar parte da areia.'],
  ['Cidade Jardim','Cidade','Árvores urbanas oferecem sombra e ajudam a reduzir o calor nas ruas.'],
  ['Oceano Coral','Oceano','Recifes oferecem abrigo a muitos organismos. A qualidade da água influencia sua saúde.'],
  ['Geleiras Aurora','Gelo','Geleiras são massas de gelo que se movem lentamente sob o próprio peso.'],
  ['Rio das Bromélias','Rio','Rios transportam água e sedimentos. A vegetação das margens ajuda a conter a erosão.'],
  ['Savana Dourada','Savana','A savana combina gramíneas e árvores espaçadas. A chuva varia ao longo do ano.'],
  ['Arquipélago Lunar','Ilhas','Ilhas próximas podem compartilhar espécies, mas a distância também favorece diferenças.'],
  ['Metrópole das Colinas','Cidade','A permeabilidade do solo urbano influencia o caminho da água da chuva.'],
  ['Recife Luminoso','Oceano','Alguns organismos marinhos produzem luz. Outros refletem a luz disponível.'],
  ['Montanhas de Cristal','Gelo','Temperatura e altitude influenciam a formação e a permanência da neve.'],
  ['Arquipélago Vulcânico','Vulcânico','Ilhas vulcânicas nascem do encontro entre magma e água. O relevo muda a cada erupção.'],
  ['Manguezal das Marés','Manguezal','As raízes do mangue protegem a costa e servem de berçário para muitas espécies.'],
  ['Vale dos Cristais','Cristal','Cristais crescem em cavidades com água e minerais. A luz revela suas faces e cores.'],
  ['Campos das Nuvens','Aéreo','Campos elevados ficam acima das nuvens e recebem ventos fortes. A neblina alimenta a vegetação.']
];

const challenges=[
  ['Memória de sinais','Observe e repita sequências de setas.'],
  ['Cálculo de amostras','Multiplique amostras por coleta em poucos segundos.'],
  ['Classificação de campo','Separe o elemento que pertence à categoria indicada.'],
  ['Padrão de sensores','Descubra o próximo valor de uma sequência numérica.'],
  ['Navegação por grade','Escolha a direção que leva até a célula marcada.'],
  ['Calibração de sensor','Ajuste o controle deslizante até o valor-alvo.'],
  ['Ordenação de medidas','Organize números da menor para a maior.'],
  ['Gestão de energia','Calcule a carga restante após três leituras.'],
  ['Distância de rota','Some deslocamentos leste e norte em uma rota.'],
  ['Média de amostras','Calcule a média de três medições.']
];

const assets={
  winSetup:'Guardioes-do-Planeta-0.2.2-Setup.exe',
  winSetupFull:'Guardioes-do-Planeta-0.2.2-Setup-completo.exe',
  android:'guardioes-do-planeta-0.2.2-android16.apk',
  androidFull:'guardioes-do-planeta-0.2.2-android16-completo.apk',
  linuxAppImage:'Guardioes-do-Planeta-0.2.2-x64.AppImage',
  linuxAppImageFull:'Guardioes-do-Planeta-0.2.2-x64-completo.AppImage',
  linuxDeb:'Guardioes-do-Planeta-0.2.2-x64.deb',
  linuxDebFull:'Guardioes-do-Planeta-0.2.2-x64-completo.deb',
  linuxBrowserDeb:'guardioes-linux-browser.deb',
  linuxBrowserDebFull:'guardioes-linux-browser-completo.deb',
  macBrowser:'guardioes-macos-browser.zip',
  macBrowserFull:'guardioes-macos-browser-completo.zip',
  itch:'guardioes-itch.zip',
  itchFull:'guardioes-itch-completo.zip',
  githubPages:'guardioes-github-pages.zip',
  githubPagesFull:'guardioes-github-pages-completo.zip',
  iosProject:'guardioes-ios-projeto.zip',
  iosProjectFull:'guardioes-ios-projeto-completo.zip',
  checksums:'SHA256SUMS.txt',
  source:'https://github.com/__REPO__/archive/refs/tags/v0.2.2.zip'
};

function downloadLink(repo,name,label,{primary=false}={}){
  const href=repo?`${repo}/releases/download/${TAG}/${name}`:`./downloads/${name}`;
  return `<a class="${primary?'primary':'download'}" href="${escape(href)}" download>${escape(label)}</a>`;
}

function pageDownloads({repo,release}){
  const relLink=name=>repo?`${repo}/releases/download/${TAG}/${name}`:'';
  const btn=(name,label,primary=false)=>{const href=repo?relLink(name):`./downloads/${name}`;return `<a class="${primary?'primary':'download'}" href="${escape(href)}" download>${escape(label)}</a>`;};
  return `<section class="section page">
    <p class="eyebrow">DISTRIBUIÇÃO · ${VERSION_LABEL}</p>
    <h1>Downloads</h1>
    <p>Baixe a versão 0.2.2 para o seu dispositivo. Todos os arquivos ficam publicados na seção de releases do repositório <strong>GuardioesdoPlaneta</strong> no GitHub, com links diretos para cada build.</p>
    <div class="release-bar">
      <div><span class="badge">RELEASE ${TAG}</span><span class="muted">Pacotes padrão e variantes “completo” com trilha estendida e arquivos maiores.</span></div>
      <div class="actions">${repo?`<a class="primary" href="${escape(release)}">Abrir releases no GitHub ↗</a>`:'<span class="muted">GitHub em preparação</span>'}${btn(assets.checksums,'SHA-256')}</div>
    </div>

    <div class="download-grid">
      <article class="download-card featured">
        <div class="card-top"><span class="platform-icon">▶</span><div><p class="eyebrow">JOGAR AGORA</p><h2>Navegador</h2></div></div>
        <p>Roda diretamente no Chrome, Edge, Brave, Opera ou Firefox com suporte a WebGL 2. O splash baixa e guarda os pacotes internos automaticamente. Você pode jogar online sem itch.io pelo próprio site ou pelo servidor privado com bootstrap WebAssembly.</p>
        <div class="actions"><a class="primary" href="./jogar/">Jogar no navegador →</a><a class="secondary" href="./servidor.html">Servidor privado (Wasm)</a>${btn(assets.itch,'ZIP HTML5 (itch.io)')}${btn(assets.githubPages,'Site + jogo (GitHub Pages)')}</div>
      </article>

      <article class="download-card">
        <div class="card-top"><span class="platform-icon">⊞</span><div><p class="eyebrow">WINDOWS 10/11 · x64</p><h2>Windows</h2></div></div>
        <p>Instalador NSIS com escolha de pasta, atalhos no menu Iniciar e Área de Trabalho e desinstalador. Não abre automaticamente ao terminar.</p>
        <ul class="file-list">
          <li><span>Instalador padrão (.exe)</span>${btn(assets.winSetup,'Baixar',true)}</li>
          <li><span>Instalador completo (.exe)<small>Trilha estendida · mais MBs</small></span>${btn(assets.winSetupFull,'Baixar')}</li>
        </ul>
        <p class="note">Build sem assinatura digital. O Windows SmartScreen pode pedir confirmação.</p>
      </article>

      <article class="download-card">
        <div class="card-top"><span class="platform-icon">◎</span><div><p class="eyebrow">ANDROID 7+ · ALVO SDK 36</p><h2>Android 16</h2></div></div>
        <p>APK moderno com mínimo Android 7.0 (API 24) e alvo Android 16 (API 36). Inclui splash, pacotes locais e WebView com WebGL 2.</p>
        <ul class="file-list">
          <li><span>APK Android 16 padrão</span>${btn(assets.android,'Baixar',true)}</li>
          <li><span>APK Android 16 completo<small>Trilha estendida · mais MBs</small></span>${btn(assets.androidFull,'Baixar')}</li>
        </ul>
        <p class="note">APK de depuração instalável (debug). Para publicar na Play Store é necessária assinatura de distribuição.</p>
      </article>

      <article class="download-card">
        <div class="card-top"><span class="platform-icon">◈</span><div><p class="eyebrow">LINUX x64 · APPIMAGE + DEB</p><h2>Linux</h2></div></div>
        <p>Aplicativo Electron com atalhos para Xfce/Whisker, Cinnamon, GNOME e KDE Plasma, além de pacote Debian/Ubuntu.</p>
        <ul class="file-list">
          <li><span>AppImage padrão</span>${btn(assets.linuxAppImage,'Baixar',true)}</li>
          <li><span>AppImage completo<small>Trilha estendida · mais MBs</small></span>${btn(assets.linuxAppImageFull,'Baixar')}</li>
          <li><span>Pacote .deb padrão</span>${btn(assets.linuxDeb,'Baixar',true)}</li>
          <li><span>Pacote .deb completo<small>Trilha estendida · mais MBs</small></span>${btn(assets.linuxDebFull,'Baixar')}</li>
        </ul>
        <p class="note">Para executar o AppImage: <code>chmod +x arquivo.AppImage</code> e depois <code>./arquivo.AppImage</code>.</p>
      </article>

      <article class="download-card">
        <div class="card-top"><span class="platform-icon">⌘</span><div><p class="eyebrow">MACOS · NAVEGADOR</p><h2>macOS</h2></div></div>
        <p>Pacote ZIP com o aplicativo de navegador para Mac (não assinado, abre a versão portátil). O instalador nativo <code>.pkg</code> é produzido pelo workflow do GitHub em runner macOS com Xcode.</p>
        <ul class="file-list">
          <li><span>macOS navegador padrão (.zip)</span>${btn(assets.macBrowser,'Baixar',true)}</li>
          <li><span>macOS navegador completo<small>Trilha estendida · mais MBs</small></span>${btn(assets.macBrowserFull,'Baixar')}</li>
        </ul>
        <p class="note">Pacotes nativos assinados/notarizados e builds iOS dependem de macOS e Xcode.</p>
      </article>

      <article class="download-card">
        <div class="card-top"><span class="platform-icon">✦</span><div><p class="eyebrow">HTML5 · ITCH.IO</p><h2>itch.io</h2></div></div>
        <p>ZIP HTML5 pronto para enviar como jogo web ao itch.io ou hospedar em qualquer servidor estático.</p>
        <ul class="file-list">
          <li><span>Pacote HTML5 padrão</span>${btn(assets.itch,'Baixar',true)}</li>
          <li><span>Pacote HTML5 completo<small>Trilha estendida · mais MBs</small></span>${btn(assets.itchFull,'Baixar')}</li>
          <li><span>Site completo + jogo (GitHub Pages)</span>${btn(assets.githubPages,'Baixar',true)}</li>
        </ul>
      </article>

      <article class="download-card">
        <div class="card-top"><span class="platform-icon">◉</span><div><p class="eyebrow">DISPOSITIVOS APPLE · CAPACITOR</p><h2>iOS</h2></div></div>
        <p>Projeto Capacitor com os assets web já sincronizados em <code>ios/App/App/public</code>. Gere o aplicativo sem assinatura com Xcode em macOS.</p>
        <ul class="file-list">
          <li><span>Projeto iOS staged (.zip)</span>${btn(assets.iosProject,'Baixar',true)}</li>
          <li><span>Projeto iOS completo staged (.zip)<small>Trilha estendida · mais MBs</small></span>${btn(assets.iosProjectFull,'Baixar')}</li>
        </ul>
        <p class="note">O binário nativo <code>.app</code>/<code>.ipa</code> exige Xcode e assinatura/provisionamento Apple.</p>
      </article>
    </div>

    <h2>Padrão ou completo?</h2>
    <div class="compare">
      <div><h3>Pacote padrão</h3><p>Trilha sonora original em 16 faixas, compilada com 2 ciclos por faixa. Tamanho equilibrado para download rápido.</p></div>
      <div><h3>Pacote completo (“com mais MBs”)</h3><p>Mesmo jogo e recursos, com trilha renderizada em 8 ciclos por faixa. Os WAVs ficam cerca de 4× maiores e todos os pacotes da plataforma crescem junto.</p></div>
    </div>

    <h2>Requisitos e observações</h2>
    <div class="cards">
      <article><h3>Web e desktop</h3><p>Navegador atualizado com WebGL 2 e áudio HTML5. No desktop Electron, o jogo usa uma janela local e salva o progresso no dispositivo.</p></article>
      <article><h3>Android</h3><p>Android 7.0 ou superior para o APK moderno (alvo SDK 36). O desempenho depende do WebView atualizado e da GPU do aparelho.</p></article>
      <article><h3>Assinaturas</h3><p>Instaladores Windows, APKs de depuração e pacotes macOS de navegador não são assinados comercialmente. Em produção, configure seus certificados.</p></article>
      <article><h3>Verificação</h3><p>Use o arquivo <code>SHA256SUMS.txt</code> da release para conferir a integridade dos downloads.</p></article>
    </div>
    <aside class="notice">Se o download direto do GitHub não iniciar, abra a página de releases ${repo?`<a href="${escape(release)}">${escape(repo.replace('https://github.com/',''))}</a>`:''} e baixe o asset pelo nome indicado. O progresso do jogo fica salvo localmente (localStorage + IndexedDB/Preferences).</aside>
  </section>`;
}

function pageAbout({repo,github}){
  return `<section class="section page">
    <p class="eyebrow">O PROJETO · ${VERSION_LABEL}</p>
    <h1>Sobre o jogo</h1>
    <p>Guardiões do Planeta é uma aventura educativa 3D em português criada para despertar curiosidade sobre ecossistemas, ciência, tecnologia e cidadania. Cada missão combina exploração em mundo aberto, desafios de campo e perguntas de nível em uma jornada de 200 etapas.</p>
    <div class="stats wide">
      <div><strong>200</strong><span>níveis e missões</span></div>
      <div><strong>16</strong><span>habitats jogáveis</span></div>
      <div><strong>10</strong><span>desafios de campo</span></div>
      <div><strong>8</strong><span>personagens</span></div>
      <div><strong>7</strong><span>veículos</span></div>
      <div><strong>16</strong><span>trilhas originais</span></div>
    </div>

    <div class="split">
      <div>
        <h2>Uma expedição educativa</h2>
        <p>O jogador assume o papel de uma guardiã ou guardião do planeta, explora praias, florestas, cidades, geleiras, oceanos e ilhas, e resolve atividades enquanto avança. Os conteúdos visitam biologia, geografia, matemática, engenharia, tecnologia e educação ambiental.</p>
        <p>As tarefas aparecem no próprio cenário: barreiras de habitat pedem tarefas de memória, cálculo, classificação, padrões, navegação, calibração e ordenação; resgates e perguntas de nível reforçam o conteúdo com feedback imediato.</p>
      </div>
      <div class="panel">
        <h3>Feito com tecnologia aberta</h3>
        <ul class="check-list">
          <li><strong>Three.js + TypeScript + Vite</strong> para o mundo 3D e interface.</li>
          <li><strong>WebGL 2</strong> com preset estável leve e preset pesado opcional.</li>
          <li><strong>Electron</strong> para pacotes Windows e Linux.</li>
          <li><strong>Capacitor</strong> para Android 16 e projeto iOS.</li>
          <li><strong>IndexedDB, Cache Storage e localStorage</strong> para progresso e pacotes offline.</li>
          <li><strong>Node.js + testes nativos</strong> para lógica de níveis, física, progressão e trilha.</li>
        </ul>
      </div>
    </div>

    <h2>O que torna o jogo especial</h2>
    <div class="cards feature-cards">
      <article><span class="feature-icon">◈</span><h3>Mundo 3D interativo</h3><p>16 habitats com identidade visual própria, relevo, água, vegetação, partículas e iluminação dinâmica no preset pesado.</p></article>
      <article><span class="feature-icon">↗</span><h3>Progressão de longo prazo</h3><p>200 níveis com missão própria por etapa, provas a cada cinco níveis, cutscenes a cada quatro níveis concluídos e salvamento automático.</p></article>
      <article><span class="feature-icon">◎</span><h3>Desafios de campo</h3><p>10 modalidades educativas com dificuldade progressiva e obstáculos distribuídos pelas rotas.</p></article>
      <article><span class="feature-icon">♫</span><h3>Trilha original</h3><p>16 faixas em loop e efeitos de ambiente, com álbum para ouvir no menu e variante completa com ciclos estendidos.</p></article>
      <article><span class="feature-icon">⌁</span><h3>Pacotes automáticos</h3><p>O splash baixa automaticamente pacotes internos e extras, grava em Cache Storage/IndexedDB e permite abrir offline depois.</p></article>
      <article><span class="feature-icon">✓</span><h3>Saída segura</h3><p>Ao sair, escolha “Sim, salvar e sair” para gravar o progresso antes de fechar ou “Cancelar” para voltar ao estado anterior.</p></article>
    </div>

    <h2>Histórico de versões</h2>
    <div class="timeline">
      <div><span class="badge">0.2.2</span><strong>Versão atual</strong><p>Pacotes duráveis e offline, hidratação completa do progresso, saída segura Sim/Cancelar, cutscene a cada 4 níveis, preset gráfico pesado ampliado e distribuição multiplataforma.</p></div>
      <div><span class="badge">0.2.1B</span><strong>Base estável</strong><p>Splash com download automático de pacotes, persistência reforçada, diálogo de saída, cutscenes e materiais procedurais.</p></div>
      <div><span class="badge">0.2.1</span><strong>Expansão de conteúdo</strong><p>200 níveis, 16 habitats, 8 personagens, 7 veículos, 10 modalidades de desafio e 16 trilhas originais.</p></div>
    </div>

    <div class="cta-band">
      <div><p class="eyebrow">PRONTO PARA EXPLORAR?</p><h2>Jogue no navegador ou baixe a versão do seu sistema.</h2></div>
      <div class="actions"><a class="primary" href="./jogar/">Jogar agora →</a><a class="secondary" href="./downloads.html">Ver downloads</a></div>
    </div>
    <p>O código e as instruções de compilação estão no repositório do projeto. ${github}</p>
  </section>`;
}

function pageWiki({repo}){
  const controls=`<div class="table-wrap"><table class="controls-table"><thead><tr><th>Ação</th><th>Teclado</th><th>PlayStation</th><th>Xbox</th></tr></thead><tbody>
    <tr><td>Mover</td><td>WASD ou setas</td><td>Analógico esquerdo</td><td>Analógico esquerdo</td></tr>
    <tr><td>Girar câmera</td><td>Arrastar</td><td>Analógico direito</td><td>Analógico direito</td></tr>
    <tr><td>Subir</td><td>Espaço ou Q</td><td>✕</td><td>A</td></tr>
    <tr><td>Descer e pousar</td><td>Segurar Z</td><td>Segurar ○</td><td>Segurar B</td></tr>
    <tr><td>Interagir</td><td>E</td><td>□</td><td>X</td></tr>
    <tr><td>Embarcar/desembarcar</td><td>V</td><td>△</td><td>Y</td></tr>
    <tr><td>Menu</td><td>M ou Esc</td><td>Options</td><td>Menu</td></tr>
  </tbody></table></div>`;
  const habitatRows=habitats16.map(([name,kind,note],i)=>`<tr><td>${String(i+1).padStart(2,'0')}</td><td><strong>${escape(name)}</strong></td><td>${escape(kind)}</td><td>${escape(note)}</td></tr>`).join('');
  const challengeCards=challenges.map(([title,desc],i)=>`<article class="mini-card"><span class="num">${String(i+1).padStart(2,'0')}</span><h3>${escape(title)}</h3><p>${escape(desc)}</p></article>`).join('');
  return `<section class="section page wiki-page">
    <p class="eyebrow">GUIA DE CAMPO · ${VERSION_LABEL}</p>
    <h1>Wiki</h1>
    <p>Tudo o que você precisa saber para explorar, progredir e resolver os desafios de Guardiões do Planeta.</p>
    <div class="wiki-layout">
      <aside class="wiki-nav"><strong>Nesta página</strong>
        <a href="#primeiros-passos">Primeiros passos</a><a href="#controles">Controles</a><a href="#progressao">Progressão</a><a href="#desafios">Desafios de campo</a><a href="#habitats">Atlas dos 16 habitats</a><a href="#graficos">Gráficos e desempenho</a><a href="#trilha">Trilha e áudio</a><a href="#salvamento">Salvamento e pacotes</a><a href="#plataformas">Plataformas</a><a href="#problemas">Solução de problemas</a><a href="#faq">Perguntas frequentes</a>
      </aside>
      <div class="wiki-content">
        <h2 id="primeiros-passos">Primeiros passos</h2>
        <ol class="steps">
          <li><strong>Abra o jogo.</strong> O splash inicial verifica e baixa automaticamente os pacotes internos e os extras necessários.</li>
          <li><strong>Aguarde o carregamento.</strong> Os pacotes ficam gravados em Cache Storage/IndexedDB e podem ser reutilizados offline nas próximas aberturas.</li>
          <li><strong>Escolha a missão.</strong> Em <em>Menu → Trilha de níveis</em>, inicie a missão do nível atual e siga o sinal ampliado.</li>
          <li><strong>Explore e conclua.</strong> A experiência e a missão concluída liberam o próximo nível; no nível 200, a missão final fica disponível até ser concluída.</li>
        </ol>

        <h2 id="controles">Controles</h2>
        <p>Use teclado, controle compatível ou o joystick virtual exibido automaticamente em telas pequenas. O joystick também pode ser ligado em <em>Menu → Mostrar joystick</em>.</p>
        ${controls}
        <p class="note">Em dispositivos de toque, use o direcional ou analógico para navegar pelos menus e o botão de confirmação para selecionar. A Gamepad API pode exigir HTTPS fora de localhost.</p>

        <h2 id="progressao">Progressão e missões</h2>
        <div class="cards">
          <article><h3>200 níveis</h3><p>Cada nível tem uma missão própria. Provas de nível aparecem a cada cinco etapas e a experiência acumulada libera o próximo desafio.</p></article>
          <article><h3>Cutscenes</h3><p>Uma cutscene é exibida a cada quatro níveis concluídos (4, 8, 12…). O registro fica salvo para não repetir marcos já vistos.</p></article>
          <article><h3>Missões de campo</h3><p>Resgates, medições, passagens, amostragens e navegação fazem parte das rotas e rendem experiência, créditos e progresso.</p></article>
          <article><h3>Equipe e veículos</h3><p>Escolha entre 8 personagens e 7 veículos, personalize cores de uniforme/veículo e três opções de acessórios salvas no progresso.</p></article>
        </div>

        <h2 id="desafios">Desafios de campo</h2>
        <p>São 10 modalidades educativas com dificuldade progressiva. Aproxime-se de uma barreira e pressione <kbd>E</kbd> ou use o botão de interação para começar.</p>
        <div class="cards mini-cards">${challengeCards}</div>

        <h2 id="habitats">Atlas dos 16 habitats</h2>
        <p>Explore biomas terrestres, costeiros, oceânicos e aéreos. Cada habitat tem paleta, relevo, barreira e tarefas próprias.</p>
        <div class="table-wrap"><table class="habitat-table"><thead><tr><th>#</th><th>Habitat</th><th>Tipo</th><th>Nota de campo</th></tr></thead><tbody>${habitatRows}</tbody></table></div>

        <h2 id="graficos">Gráficos e desempenho</h2>
        <div class="compare">
          <div><h3>Estável (padrão)</h3><p>Preset leve e compatível, com limite de pixel ratio 0,85. Indicado para celulares, notebooks e WebViews mais modestos. Mantém o mundo 3D e a jogabilidade completos.</p></div>
          <div><h3>Pesado (opcional)</h3><p>Ative em <em>Menu → Gráficos: pesados</em>. Adiciona shaders GLSL de céu dinâmico, névoa volumétrica, color grading, oclusão de ambiente, Bloom, profundidade de campo, sombras suaves direcionais, ciclo dia/noite/chuva/vento, ondas e estados do mar, partículas com colisão no terreno e materiais PBR com mapas procedurais.</p></div>
        </div>
        <p class="note">Se houver queda de quadros, volte ao preset estável. Em Android, atualize o Android System WebView para melhor desempenho com WebGL 2.</p>

        <h2 id="trilha">Trilha e áudio</h2>
        <p>O jogo inclui 16 trilhas originais em loop, efeitos de ambiente e um álbum para ouvir no menu. O áudio pode ser ligado ou desligado em <em>Menu → áudio</em>. O narrador “Ouvir guia” usa a voz do dispositivo/navegador quando disponível.</p>
        <p>Os pacotes <strong>completos</strong> (“com mais MBs”) usam a mesma trilha renderizada em 8 ciclos por faixa, deixando os arquivos de áudio e os pacotes das plataformas maiores.</p>

        <h2 id="salvamento">Salvamento, pacotes e saída segura</h2>
        <ul class="check-list">
          <li>O progresso, ajustes, expedições, gráficos, trilha e controles são salvos em <code>localStorage</code> e espelhados em IndexedDB/Preferences.</li>
          <li>O salvamento automático ocorre a cada 15 segundos e ao minimizar ou sair.</li>
          <li>No diálogo “Deseja sair?”, <strong>Sim, salvar e sair</strong> grava antes de fechar; <strong>Cancelar</strong> restaura exatamente a tela e o estado anteriores.</li>
          <li>Os pacotes internos e extras são baixados no splash, gravados em Cache Storage/IndexedDB e carregados offline nas próximas aberturas.</li>
          <li>Limpar os dados do navegador ou do aplicativo remove o progresso local. A tela de carregamento solicita persistência de armazenamento quando o navegador permite.</li>
        </ul>

        <h2 id="plataformas">Plataformas e instalação</h2>
        <div class="cards">
          <article><h3>Windows</h3><p>Execute o instalador NSIS, escolha a pasta e os atalhos e conclua. O jogo não abre automaticamente. Desinstale pelo menu Iniciar ou Configurações.</p></article>
          <article><h3>Android</h3><p>Baixe o APK Android 16, permita a instalação de fontes desconhecidas se solicitado e toque em Instalar. Requer Android 7.0+.</p></article>
          <article><h3>Linux</h3><p>Use o AppImage (<code>chmod +x</code> e execute) ou instale o <code>.deb</code> com <code>sudo apt install ./arquivo.deb</code>. Atalhos são criados no menu de aplicativos.</p></article>
          <article><h3>macOS e iOS</h3><p>Use o ZIP de navegador para macOS. Pacotes nativos macOS (<code>.pkg</code>) e iOS são gerados no workflow do GitHub em macOS com Xcode.</p></article>
          <article><h3>Web / itch.io</h3><p>Hospede o ZIP HTML5 em qualquer servidor estático ou envie ao itch.io. O site do projeto também pode ser publicado no GitHub Pages.</p></article>
          <article><h3>Offline</h3><p>Após o primeiro carregamento completo dos pacotes, o jogo pode abrir sem internet; os dados ficam no armazenamento do dispositivo.</p></article>
        </div>

        <h2 id="problemas">Solução de problemas</h2>
        <ul class="faq">
          <li><strong>O jogo não carrega o mundo 3D no Android.</strong> Atualize o Android System WebView/Chrome e verifique se o aparelho oferece WebGL 2. Reduza para o preset estável.</li>
          <li><strong>Não há som.</strong> Ative o áudio no menu e interaja com a página uma vez; navegadores bloqueiam reprodução automática antes de um toque ou clique.</li>
          <li><strong>O Windows exibe aviso do SmartScreen.</strong> O instalador não é assinado digitalmente. Clique em “Mais informações” e confirme a execução.</li>
          <li><strong>O AppImage não abre.</strong> Dê permissão de execução com <code>chmod +x</code>. Em sistemas sem FUSE, instale o pacote <code>.deb</code> ou use <code>--appimage-extract-and-run</code>.</li>
          <li><strong>O progresso desapareceu.</strong> Verifique se os dados do navegador/aplicativo foram limpos ou se outro perfil/dispositivo está sendo usado. O salvamento é local, não em nuvem.</li>
          <li><strong>Pacotes não baixam.</strong> Confirme a conexão no splash e tente novamente; os pacotes essenciais têm cópia embutida de fallback quando disponível.</li>
        </ul>

        <h2 id="faq">Perguntas frequentes</h2>
        <ul class="faq">
          <li><strong>Qual a diferença entre o pacote padrão e o completo?</strong> O completo usa a trilha estendida em 8 ciclos, gerando arquivos maiores (“com mais MBs”). O jogo e o conteúdo são os mesmos.</li>
          <li><strong>O jogo funciona offline?</strong> Sim, depois que o splash baixa e grava os pacotes no dispositivo.</li>
          <li><strong>Preciso de conta?</strong> Não. O progresso fica salvo localmente no dispositivo.</li>
          <li><strong>Onde baixo todas as versões?</strong> Na página <a href="./downloads.html">Downloads</a> e na seção de releases do repositório ${repo?`<a href="${escape(repo)}/releases">GuardioesdoPlaneta</a>`:'GuardioesdoPlaneta'} no GitHub.</li>
        </ul>
        <div class="cta-band">
          <div><p class="eyebrow">BONS ESTUDOS E BOA EXPEDIÇÃO</p><h2>Volte ao jogo quando quiser.</h2></div>
          <div class="actions"><a class="primary" href="./jogar/">Jogar agora →</a><a class="secondary" href="./downloads.html">Downloads</a></div>
        </div>
      </div>
    </div>
  </section>`;
}

function pageServer({repo,release}){
  return `<section class="section page">
    <p class="eyebrow">SERVIDOR PRIVADO · WEBASSEMBLY</p>
    <h1>Jogar online</h1>
    <p>Jogue direto no navegador, sem itch.io e sem instalar nada, usando o build web do próprio jogo (HTML + CSS + JavaScript/TypeScript compilado pelo Vite). O site inclui um inicializador em <strong>WebAssembly</strong> e um servidor privado em Node.js para hospedar a experiência na sua máquina, rede local ou servidor com HTTPS.</p>
    <div class="wasm-launcher" id="wasm-launcher">
      <div>
        <p class="eyebrow">INICIALIZADOR WEBASSEMBLY</p>
        <h2>Verificar o servidor e liberar o jogo</h2>
        <p class="wasm-status" id="wasm-status" data-state="loading">Carregando módulo Wasm...</p>
        <div class="actions">
          <button type="button" class="primary" id="wasm-start" disabled>Iniciar expedição no navegador →</button>
          <a class="secondary" href="./jogar/">Abrir o jogo diretamente</a>
        </div>
      </div>
      <pre class="code-block"><code id="wasm-log">wasm: aguardando…</code></pre>
    </div>
    <script type="module">
      const statusEl=document.getElementById('wasm-status');
      const logEl=document.getElementById('wasm-log');
      const startEl=document.getElementById('wasm-start');
      (async function(){
        const lines=[];
        const update=function(text,state){
          statusEl.textContent=text;
          statusEl.dataset.state=state;
          logEl.textContent=lines.join('\\n');
        };
        try{
          lines.push('GET ./wasm/guardioes-bootstrap.wasm');
          const response=await fetch('./wasm/guardioes-bootstrap.wasm',{cache:'no-store'});
          if(!response.ok)throw new Error('HTTP '+response.status+' ao carregar o módulo Wasm');
          const bytes=await response.arrayBuffer();
          const header=new Uint8Array(bytes);
          if(header.length<8||header[0]!==0||header[1]!==97||header[2]!==115||header[3]!==109)throw new Error('Arquivo Wasm inválido');
          const result=await WebAssembly.instantiate(bytes,{});
          const exp=result.instance.exports;
          if(typeof exp.ready!=='function'||typeof exp.game_version!=='function')throw new Error('Exportações Wasm ausentes');
          const ready=exp.ready();
          const version=exp.game_version();
          const text='0.'+(version>>8)+'.'+(version&255);
          lines.push('wasm: instanciado ('+bytes.byteLength+' bytes)');
          lines.push('ready='+ready+' game_version='+text);
          if(ready!==1)throw new Error('Módulo Wasm não confirmou ready()');
          if(version!==514)throw new Error('Versão do Wasm ('+text+') diferente da 0.2.2');
          update('Módulo Wasm validado · versão '+text+' pronta para jogar.','ready');
          startEl.disabled=false;
          startEl.addEventListener('click',function(){window.location.href='./jogar/';});
        }catch(error){
          lines.push('erro: '+error.message);
          update('Não foi possível validar o Wasm: '+error.message+'. Use o acesso direto ao build web.','error');
        }
      })();
    </script>
    <div class="split">
      <div>
        <h2>Como funciona o servidor privado</h2>
        <ol class="steps">
          <li><strong>Build do jogo:</strong> <code>npm.cmd run site</code> gera o site em <code>build/pages</code>, incluindo o jogo em <code>build/pages/jogar/</code> e o módulo Wasm em <code>build/pages/wasm/guardioes-bootstrap.wasm</code>.</li>
          <li><strong>Inicializador Wasm:</strong> antes de abrir o jogo, a página instancia o módulo WebAssembly de bootstrap, que confirma versão/ambiente e libera o carregamento do bundle JS/TS do jogo.</li>
          <li><strong>Servidor privado:</strong> execute <code>node server/private-server.mjs</code> na raiz do projeto. Por padrão ele escuta apenas em <code>127.0.0.1:8787</code> e serve <code>build/pages</code>.</li>
          <li><strong>Acesso opcional com token:</strong> defina <code>PRIVATE_SERVER_TOKEN=seu-token</code> para exigir <code>?token=seu-token</code> na primeira visita; o servidor grava um cookie <code>HttpOnly</code> e protege o site e o jogo.</li>
        </ol>
      </div>
      <div class="panel">
        <h3>Comandos úteis</h3>
        <pre class="code-block"><code>npm.cmd test
npm.cmd run site
node server/private-server.mjs

# porta/rede personalizadas
HOST=0.0.0.0 PORT=8787 node server/private-server.mjs</code></pre>
        <p class="note">No PowerShell, use <code>$env:PORT=8787; node server/private-server.mjs</code>. Para publicar na internet, coloque um proxy reverso HTTPS (Caddy, Nginx ou Cloudflare Tunnel) na frente do servidor privado.</p>
      </div>
    </div>

    <h2>Por que WebAssembly?</h2>
    <div class="cards">
      <article><h3>Inicialização verificada</h3><p>O módulo Wasm é carregado e validado pelo navegador antes do jogo; se o módulo não carregar, a página oferece o acesso direto ao build web.</p></article>
      <article><h3>Sem dependência do itch.io</h3><p>O jogo é servido diretamente pelo seu domínio/servidor privado ou pelo GitHub Pages, sem upload para a loja itch.io.</p></article>
      <article><h3>Feito a partir do JS/TS do jogo</h3><p>O bundle web é exatamente o compilado TypeScript/Three.js do projeto. O módulo Wasm complementa o bootstrap e o diagnóstico do servidor privado; a lógica 3D continua rodando no WebGL 2 do navegador, que é o caminho suportado por Three.js.</p></article>
      <article><h3>Offline depois do primeiro acesso</h3><p>Os pacotes baixados no splash ficam em Cache Storage/IndexedDB e o progresso fica salvo localmente no dispositivo.</p></article>
    </div>
    <aside class="notice">Nota técnica: Three.js, DOM e WebGL rodam em JavaScript/TypeScript no navegador. O WebAssembly neste projeto é usado como módulo de bootstrap/verificação do servidor privado, não como substituto do runtime WebGL. ${repo?`O código e os assets desta página também estão disponíveis em <a href="${escape(release)}">${escape(repo.replace('https://github.com/',''))}/releases</a>.`:''}</aside>
  </section>`;
}

export function renderSite(page,{repository='',atlas=[]}={}){
  const repo=repository?'https://github.com/'+repository:'';
  const release=repo?repo+'/releases':'';
  const links=[['index.html','Início'],['downloads.html','Downloads'],['sobre.html','Sobre'],['wiki.html','Wiki'],['servidor.html','Jogar online']];
  const nav=links.map(([url,label])=>`<a href="./${url}" ${page===url?'aria-current="page"':''}>${label}</a>`).join('');
  const github=repo?`<a class="github-link" href="${escape(repo)}">GitHub ↗</a>`:'<span class="muted">GitHub em preparação</span>';
  const gallery=`<section class="section"><div class="section-head"><div><p class="eyebrow">GALERIA</p><h2>Uma expedição em imagens</h2></div><p>Capturas reais da versão web.</p></div>
    <div class="gallery"><figure><img src="./screenshots/menu.jpg" alt="Menu inicial do jogo sobre a Costa Esmeralda"/><figcaption>Menu da expedição</figcaption></figure>
    <figure><img src="./screenshots/expedicao.jpg" alt="Exploração em 3D com informações de missão na tela"/><figcaption>Exploração de campo</figcaption></figure></div></section>`;
  const home=`<section class="hero"><div class="hero-copy"><p class="eyebrow"><span class="dot"></span> AVENTURA EDUCATIVA 3D</p>
      <h1>Explore.<br/>Descubra.<br/><em>Proteja.</em></h1><p>Embarque em Guardiões do Planeta, uma aventura pelos habitats terrestres e oceânicos. Cumpra missões, resolva desafios de campo e aprenda ciência explorando um mundo 3D.</p>
      <div class="actions"><a class="primary" href="./jogar/">Jogar no navegador →</a><a class="secondary" href="./servidor.html">Jogar online via Wasm</a><a class="secondary" href="./downloads.html">Baixar builds</a></div>
      <div class="platform-pills"><span>Windows</span><span>Android 16</span><span>Linux</span><span>macOS</span><span>Web / itch.io</span><span>Servidor privado · Wasm</span></div></div>
      <div class="hero-art"><div class="screen"><div class="screen-bar"><i></i><i></i><i></i><span>Guardiões do Planeta</span></div><img src="./screenshots/menu.jpg" alt="Tela inicial real do jogo"/></div>
      <div class="art-caption"><span class="dot"></span> MUNDO 3D INTERATIVO <span>${VERSION_LABEL.replace('VERSÃO','VERSÃO ')}</span></div></div></section>
      <section class="stats"><div><strong>200</strong><span>níveis com missões</span></div><div><strong>16</strong><span>habitats 3D</span></div><div><strong>10</strong><span>desafios de campo</span></div><div><strong>16</strong><span>trilhas originais</span></div></section>
      <section class="section"><div class="section-head"><div><p class="eyebrow">A EXPERIÊNCIA</p><h2>Ciência, aventura e exploração</h2></div><p>Um jogo em português feito para descobrir o planeta jogando.</p></div>
      <div class="cards feature-cards">
        <article><span class="feature-icon">◈</span><h3>Explore 16 habitats</h3><p>Praias, florestas, desertos, cidades, geleiras, oceanos, manguezais e montanhas, cada um com visual, clima e desafios próprios.</p></article>
        <article><span class="feature-icon">↗</span><h3>Avance por 200 níveis</h3><p>Missões de campo, provas de nível, cutscenes a cada quatro etapas e recompensas que evoluem com você.</p></article>
        <article><span class="feature-icon">◎</span><h3>Resolva 10 tipos de desafio</h3><p>Memória, cálculo, classificação, padrões, navegação, calibração, ordenação, energia, rotas e médias.</p></article>
        <article><span class="feature-icon">⌁</span><h3>Jogue offline</h3><p>O splash baixa e guarda pacotes automaticamente. O progresso fica salvo no dispositivo e você pode continuar depois.</p></article>
        <article><span class="feature-icon">✦</span><h3>Gráficos ajustáveis</h3><p>Preset estável para qualquer aparelho e preset pesado opcional com shaders, Bloom, DoF, sombras suaves, clima e partículas.</p></article>
        <article><span class="feature-icon">♫</span><h3>Trilha e álbum</h3><p>16 músicas originais em loop, efeitos de ambiente e álbum para ouvir no menu, com versão completa de arquivos maiores.</p></article>
      </div></section>
      <section class="section steps-section"><div class="section-head"><div><p class="eyebrow">COMO JOGAR</p><h2>Três passos para começar</h2></div></div>
      <div class="steps-cards"><div><span>01</span><h3>Abra o jogo</h3><p>Escolha a versão web ou baixe para o seu sistema na página de downloads.</p></div><div><span>02</span><h3>Prepare a expedição</h3><p>O splash baixa os pacotes e carrega seu progresso salvo no dispositivo.</p></div><div><span>03</span><h3>Explore e evolua</h3><p>Siga as missões, resolva desafios de campo e desbloqueie os 200 níveis.</p></div></div></section>`+gallery+`
      <section class="section"><div class="cta-band"><div><p class="eyebrow">DISPONÍVEL PARA VÁRIAS PLATAFORMAS</p><h2>Pronto para a sua próxima expedição?</h2><p class="muted">Baixe o instalador Windows, APK Android 16, pacotes Linux, ZIPs para macOS/itch.io e o projeto iOS.</p></div><div class="actions"><a class="primary" href="./jogar/">Jogar no navegador →</a><a class="secondary" href="./downloads.html">Ver todos os downloads</a></div></div></section>`;

  const pages={
    'index.html':home,
    'downloads.html':pageDownloads({repo,release}),
    'sobre.html':pageAbout({repo,github}),
    'wiki.html':pageWiki({repo}),
    'servidor.html':pageServer({repo,release})
  };
  const title=links.find(([url])=>url===page)?.[1]||'Início';
  const footerRelease=repo?`<a href="${escape(release)}">Releases ${TAG}</a>`:'';
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><meta name="theme-color" content="#102b32"/><meta name="description" content="Guardiões do Planeta: aventura educativa 3D com 200 níveis, 16 habitats e downloads para Windows, Android 16, Linux, macOS, web e iOS."/><title>${title} · Guardiões do Planeta</title><link rel="stylesheet" href="./site.css"/></head>
  <body><header><div class="header-inner"><a class="brand" href="./index.html">${compass}<span>GUARDIÕES<small>DO PLANETA</small></span></a><nav aria-label="Navegação principal">${nav}</nav><div class="header-actions">${github}<a class="small-play" href="./jogar/">Jogar →</a></div></div></header>
  <main>${pages[page]||pages['index.html']}</main><footer><div><strong>✳ Guardiões do Planeta</strong><br/><span>Projeto de aventura educativa · v0.2.2</span></div><div class="footer-links"><a href="./downloads.html">Downloads</a>${footerRelease}${repo?`<a href="${escape(repo)}">GitHub ↗</a>`:''}<span>Feito com Three.js, TypeScript e software livre.</span></div></footer></body></html>`;
}
