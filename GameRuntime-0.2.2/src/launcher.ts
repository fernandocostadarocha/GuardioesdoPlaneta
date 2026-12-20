import {download,manifest,setInstalled,packKey,type Manifest,type PackInfo} from './downloads';
import {installHabitats} from './data';
import {hydrateSave} from './simulation';
import {requestPersistentStorage,writeDurable,prunePacks,hydrateDurable} from './storage';
import {APP_VERSION} from './version';
import './launcher.css';

const root=document.getElementById('app')!;
document.getElementById('boot-status')?.remove();
const PACKS_KEY='guardioes-packs';
const PACK_HASH_KEY='guardioes-pack-hashes';

function size(n:number){return (n/1024).toFixed(0)+' KB';}
function stage(title:string,detail=''){
  root.innerHTML=`<main class="loader splash-flow"><section class="loader-card">
    <div class="loader-kicker">GUARDIÕES DO PLANETA</div>
    <div class="splash-mark" aria-hidden="true">✳</div>
    <h1>${title}</h1>
    <p class="splash-version">Versão ${APP_VERSION}</p>
    ${detail?`<p id="download-status" role="status">${detail}</p>`:'<p id="download-status" role="status"></p>'}
    <progress id="download-progress" max="1" value="0"></progress>
  </section></main>`;
}
function setProgress(label:string,n:number,total:number){
  const status=document.getElementById('download-status');
  const bar=document.getElementById('download-progress') as HTMLProgressElement|null;
  if(status)status.textContent=`${label} · ${size(n)} / ${size(total)}`;
  if(bar){bar.hidden=false;bar.max=total||1;bar.value=n;}
}
function fingerprint(files:{path:string;sha256:string}[]){
  const hash:Record<string,string>={};
  for(const f of files)hash[f.path]=f.sha256;
  return hash;
}
async function sleep(ms:number){await new Promise(r=>setTimeout(r,ms));}

async function boot(){
  stage('Guardiões do Planeta','Splash · iniciando expedição…');
  void requestPersistentStorage();
  await sleep(750);

  stage('Pacotes internos','Consultando catálogo de dados…');
  const catalog=await manifest();
  if(catalog.version!==1)throw Error('Versão incompatível do catálogo.');

  const allPacks=catalog.packs.slice();
  stage('Baixando pacotes internos','Dados internos do jogo');
  await download(catalog.required,(n,total,source)=>setProgress(
    source==='storage'?'Dados internos no armazenamento':source==='embedded'?'Dados internos do pacote portátil':'Baixando dados internos',
    n,total));

  stage('Baixando recursos e extras','Instalação automática — sem seleção manual');
  const extraFiles=allPacks.flatMap(p=>p.files);
  if(extraFiles.length){
    await download(extraFiles,(n,total,source)=>setProgress(
      source==='storage'?'Recursos e extras no armazenamento':source==='embedded'?'Recursos e extras do pacote portátil':'Baixando recursos e extras',
      n,total));
  }else setProgress('Catálogo sem pacotes extras',1,1);

  installHabitats();
  setInstalled(allPacks);
  try{
    const packIds=JSON.stringify(allPacks.map(p=>p.id));
    const hashes=JSON.stringify(fingerprint([...catalog.required,...extraFiles]));
    localStorage.setItem(PACKS_KEY,packIds);
    localStorage.setItem(PACK_HASH_KEY,hashes);
    await Promise.all([writeDurable(PACKS_KEY,packIds),writeDurable(PACK_HASH_KEY,hashes)]);
  }catch{/* armazenamento local pode estar indisponível */}
  await prunePacks([...catalog.required,...extraFiles].map(packKey));

  stage('Preparando progresso','Restaurando dados locais…');
  await Promise.all([
    hydrateSave(),
    hydrateDurable('guardioes-expeditions'),
    hydrateDurable('guardioes-quality'),
    hydrateDurable('guardioes-music'),
    hydrateDurable('guardioes-controls')
  ]);

  stage('Pronto','Entrando na expedição…');
  await sleep(250);
  (await import('./main')).launch();
}

stage('Guardiões do Planeta','Carregando tela inicial…');
boot().catch((err:Error)=>{
  root.innerHTML=`<main class="loader"><section class="loader-card">
    <div class="loader-kicker">GUARDIÕES DO PLANETA</div>
    <h1>Falha na preparação</h1>
    <p id="error"></p>
    <button type="button" id="retry">Tentar novamente</button>
  </section></main>`;
  document.getElementById('error')!.textContent='Não foi possível preparar a expedição. '+(err?.message||String(err));
  document.getElementById('retry')!.onclick=()=>location.reload();
});
