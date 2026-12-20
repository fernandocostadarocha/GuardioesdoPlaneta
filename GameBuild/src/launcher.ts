import {download,manifest,setInstalled,type Manifest} from './downloads';
import {installHabitats} from './data';
import './launcher.css';
const root=document.getElementById('app')!;
document.getElementById('boot-status')?.remove();
let catalog:Manifest,chosen=new Set<string>(),coreReady=false;
function webBuild(){
  return (location.protocol==='https:'||location.protocol==='http:')&&
    !navigator.userAgent.includes('Electron')&&!('Capacitor' in window);
}
try{chosen=new Set(JSON.parse(localStorage.getItem('guardioes-packs')||'[]'));}catch{}
function size(n:number){return (n/1024).toFixed(0)+' KB';}
function storageNotice(){
  if(!webBuild())return '';
  return `<aside class="storage-notice" aria-label="Armazenamento do progresso">
    <strong>Sobre seu progresso no navegador</strong>
    <p>Chrome, Edge, Brave, Opera e outros navegadores podem remover dados locais quando o armazenamento não é persistente. Se a opção for recusada, você pode experimentar o Firefox. A disponibilidade depende do navegador e da sua configuração.</p>
    <button type="button" id="persist-storage">Solicitar armazenamento persistente</button>
    <span id="storage-status" role="status"></span>
  </aside>`;
}
function bindStorageNotice(requestAtStart=false){
  const button=document.getElementById('persist-storage') as HTMLButtonElement|null;
  const status=document.getElementById('storage-status');
  if(!button||!status)return;
  if(!navigator.storage?.persist){button.hidden=true;status.textContent='Solicitação indisponível neste contexto.';return;}
  navigator.storage.persisted().then(saved=>{
    if(saved){button.hidden=true;status.textContent='Armazenamento persistente já concedido.';}
  }).catch(()=>{});
  const request=async()=>{
    try{
      const saved=await navigator.storage.persist();
      status.textContent=saved?'Armazenamento persistente concedido.':'O navegador não concedeu persistência. O progresso ainda pode ser removido.';
      if(saved)button.hidden=true;
    }catch{status.textContent='Não foi possível solicitar persistência neste navegador.';}
  };
  button.onclick=()=>void request();
  if(requestAtStart)void request();
}
function render(){
  const required=catalog.required.reduce((n,f)=>n+f.bytes,0);
  root.innerHTML=`<main class="loader"><section class="loader-card">
  <div class="loader-kicker">GUARDIÕES DO PLANETA</div><h1>Preparar expedição</h1>
  <p>Os recursos essenciais precisam estar disponíveis antes de jogar. Escolha também os destinos extras que deseja baixar.</p>
  ${storageNotice()}
  <div class="loader-required">${coreReady?'✓ Pacote essencial pronto':'Pacote essencial'} · ${size(required)}</div>
  <h2>Expedições adicionais</h2><div class="loader-packs">${catalog.packs.map(p=>`
   <label><input type="checkbox" value="${p.id}" ${chosen.has(p.id)?'checked':''}/>
   <span><strong>${p.title}</strong><small>Destino: ${['Costa Esmeralda','Floresta Nebulosa','Dunas de Âmbar','Cidade Jardim','Oceano Coral','Geleiras Aurora','Rio das Bromélias','Savana Dourada','Arquipélago Lunar','Metrópole das Colinas','Recife Luminoso','Montanhas de Cristal'][p.destination]} · ${size(p.files.reduce((n,f)=>n+f.bytes,0))}</small></span></label>`).join('')}</div>
  <p id="download-status" role="status"></p><progress id="download-progress" hidden></progress>
  <button id="download-start">${coreReady?'Entrar na expedição':'Autorizar download e entrar'}</button></section></main>`;
  root.querySelectorAll<HTMLInputElement>('input[type=checkbox]').forEach(c=>c.onchange=()=>{if(c.checked)chosen.add(c.value);else chosen.delete(c.value);});
  document.getElementById('download-start')!.onclick=()=>void enter();
  bindStorageNotice();
}
async function enter(){
  const b=document.getElementById('download-start') as HTMLButtonElement;
  const status=document.getElementById('download-status')!,bar=document.getElementById('download-progress') as HTMLProgressElement;
  const packs=catalog.packs.filter(p=>chosen.has(p.id));
  b.disabled=true;root.querySelectorAll<HTMLInputElement>('input').forEach(c=>c.disabled=true);bar.hidden=false;
  try{
    await download([...(coreReady?[]:catalog.required),...packs.flatMap(p=>p.files)],(n,total)=>{
      bar.max=total||1;bar.value=n;status.textContent=`Preparando recursos · ${size(n)} / ${size(total)}`;
    });
    coreReady=true;installHabitats();setInstalled(packs);
    try{localStorage.setItem('guardioes-packs',JSON.stringify(packs.map(p=>p.id)));}catch{}
    status.textContent='Recursos prontos. Carregando o jogo…';
    (await import('./main')).launch();
  }catch(err){
    status.textContent='Não foi possível preparar a expedição. '+(err as Error).message;
    b.disabled=false;root.querySelectorAll<HTMLInputElement>('input').forEach(c=>c.disabled=false);
  }
}
root.innerHTML='<main class="loader"><section class="loader-card">Consultando catálogo de recursos…</section></main>';
manifest().then(async m=>{
  if(m.version!==1)throw Error('Versão incompatível do catálogo.');
  catalog=m;
  if(webBuild()){
    root.innerHTML='<main class="loader"><section class="loader-card"><h1>Preparando recursos principais</h1>'+storageNotice()+'<p id="core-status" role="status"></p><progress id="core-progress"></progress></section></main>';
    bindStorageNotice(true);
    await download(m.required,(n,total)=>{
      const bar=document.getElementById('core-progress') as HTMLProgressElement;
      bar.max=total||1;bar.value=n;
      document.getElementById('core-status')!.textContent=size(n)+' / '+size(total);
    });
    coreReady=true;
  }
  render();
})
 .catch(err=>{root.innerHTML='<main class="loader"><section class="loader-card"><p id="error"></p><button id="retry">Tentar novamente</button></section></main>';
 document.getElementById('error')!.textContent='Não foi possível carregar o catálogo. '+err.message;
 document.getElementById('retry')!.onclick=()=>location.reload();});
