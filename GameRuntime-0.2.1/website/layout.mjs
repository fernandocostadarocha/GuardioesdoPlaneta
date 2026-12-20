const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const compass='<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"/><path d="M24 5v38M5 24h38M11 11l26 26M37 11L11 37"/><circle cx="24" cy="24" r="4"/></svg>';
export function renderSite(page,{repository='',atlas=[]}={}){
  const repo=repository?'https://github.com/'+repository:'';
  const release=repo?repo+'/releases':'';
  const links=[['index.html','Início'],['downloads.html','Downloads'],['sobre.html','Sobre'],['wiki.html','Wiki']];
  const nav=links.map(([url,label])=>`<a href="./${url}" ${page===url?'aria-current="page"':''}>${label}</a>`).join('');
  const github=repo?`<a class="github-link" href="${escape(repo)}">GitHub ↗</a>`:'<span class="muted">GitHub em preparação</span>';
  const releaseLink=release?`<a href="${escape(release)}">Consultar versões no GitHub ↗</a>`:'<span class="muted">Versões nativas em preparação</span>';
  const gallery=`<section class="section"><div class="section-head"><div><p class="eyebrow">GALERIA</p><h2>Uma expedição em imagens</h2></div><p>Capturas reais da versão web.</p></div>
    <div class="gallery"><figure><img src="./screenshots/menu.jpg" alt="Menu inicial do jogo sobre a Costa Esmeralda"/><figcaption>Menu da expedição</figcaption></figure>
    <figure><img src="./screenshots/expedicao.jpg" alt="Exploração em 3D com informações de missão na tela"/><figcaption>Exploração de campo</figcaption></figure></div></section>`;
  const pages={
    'index.html':`<section class="hero"><div class="hero-copy"><p class="eyebrow"><span class="dot"></span> AVENTURA EDUCATIVA 3D</p>
      <h1>Explore.<br/>Descubra.<br/><em>Proteja.</em></h1><p>Embarque em Guardiões do Planeta, uma aventura pelos habitats terrestres e oceânicos.</p>
      <div class="actions"><a class="primary" href="./jogar/">Jogar no navegador →</a><a class="secondary" href="./downloads.html">Downloads</a></div></div>
      <div class="hero-art"><div class="screen"><div class="screen-bar"><i></i><i></i><i></i><span>Guardiões do Planeta</span></div><img src="./screenshots/menu.jpg" alt="Tela inicial real do jogo"/></div>
      <div class="art-caption"><span class="dot"></span> MUNDO 3D INTERATIVO <span>VERSÃO 0.2.1B</span></div></div></section>`+gallery,
    'downloads.html':`<section class="section page"><p class="eyebrow">DISTRIBUIÇÃO</p><h1>Downloads</h1><p>Escolha como deseja jogar. Os pacotes nativos aparecem nas versões publicadas do projeto.</p>
      <div class="cards"><article><h2>Navegador</h2><p>Jogue no Chrome, Edge, Brave, Opera ou Firefox.</p><a class="primary" href="./jogar/">Jogar agora →</a></article>
      <article><h2>itch.io</h2><p>ZIP HTML5 para enviar ao itch.io.</p><a class="secondary" href="./downloads/guardioes-itch.zip" download>Baixar ZIP</a></article>
      <article><h2>Android</h2><p>Versões com Android mínimo 6.0 e 7.0.</p>${releaseLink}</article>
      <article><h2>Windows</h2><p>Instalador com assistente de configuração.</p>${releaseLink}</article>
      <article><h2>macOS e iOS</h2><p>Instaladores e aplicativos dependem da publicação de versões para Apple.</p>${releaseLink}</article>
      <article><h2>Linux</h2><p>Pacotes para distribuições Linux, quando publicados.</p>${releaseLink}</article></div>
      <aside class="notice">O progresso é salvo localmente quando o navegador permite. O armazenamento pode ser removido pelo navegador. A tela de carregamento oferece uma solicitação de persistência.</aside></section>`,
    'sobre.html':`<section class="section page"><p class="eyebrow">O PROJETO</p><h1>Sobre o jogo</h1><p>Guardiões do Planeta é uma aventura educativa em 3D feita com Three.js. Explore habitats, enfrente desafios e participe de missões de campo.</p>
      <div class="cards"><article><h2>Exploração</h2><p>Visite cenários terrestres, costeiros e oceânicos.</p></article><article><h2>Progressão</h2><p>Complete tarefas e avance até o nível 100.</p></article><article><h2>Controles</h2><p>Use teclado, controles compatíveis ou joystick virtual em telas de toque.</p></article></div>
      <p>O código e as instruções de compilação estão no repositório do projeto.</p>${github}</section>`+gallery,
    'wiki.html':`<section class="section page"><p class="eyebrow">GUIA DE CAMPO</p><h1>Wiki</h1><p>Consulte os habitats e os controles antes de embarcar.</p>
      <h2>Controles básicos</h2><div class="controls"><span><kbd>W A S D</kbd> Mover</span><span><kbd>Espaço</kbd> Subir</span><span><kbd>Z</kbd> Pousar</span><span><kbd>E</kbd> Interagir</span><span><kbd>M</kbd> Menu</span></div>
      <h2>Atlas de habitats</h2><div class="cards">${atlas.map((a,i)=>`<article><p class="eyebrow">DESTINO ${String(i+1).padStart(2,'0')}</p><h3>${escape(a.name||a.nome||'Habitat '+(i+1))}</h3><p>${escape(a.note||a.description||a.descricao||a.descriptionPt||'Explore este habitat nas expedições do jogo.')}</p></article>`).join('')}</div></section>`
  };
  const title=links.find(([url])=>url===page)?.[1]||'Início';
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><meta name="theme-color" content="#102b32"/><title>${title} · Guardiões do Planeta</title><link rel="stylesheet" href="./site.css"/></head>
  <body><header><div class="header-inner"><a class="brand" href="./index.html">${compass}<span>GUARDIÕES<small>DO PLANETA</small></span></a><nav aria-label="Navegação principal">${nav}</nav><div class="header-actions">${github}<a class="small-play" href="./jogar/">Jogar →</a></div></div></header>
  <main>${pages[page]||pages['index.html']}</main><footer><span>✳ Guardiões do Planeta</span><span>Projeto de aventura educativa · v0.2.1B</span>${github}</footer></body></html>`;
}
