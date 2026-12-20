import {download,manifest,setInstalled,type Manifest,type PackInfo} from './downloads';
import {installHabitats} from './data';
import {hydrateSave} from './simulation';
import {requestPersistentStorage} from './storage';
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
function rememberedPackIds(){
  try{return new Set<string>(JSON.parse(localStorage.getItem(PACKS_KEY)||'[]'));}catch{return new Set<string>();}
}
function rememberedHashes():Record<string,string>{
  try{return JSON.parse(localStorage.getItem(PACK_HASH_KEY)||'{}') as Record<string,string>;}catch{return {};}
}
function packFingerprint(packs:PackInfo[]){
  const hash:Record<string,string>={};
  for(const p of packs)for(const f of p.files)hash[f.path]=f.sha256;
  return hash;
}
function needsRefresh(catalog:Manifest,installed:PackInfo[]){
  if(installed.length!==catalog.packs.length)return true;
  const prev=rememberedHashes();
  const next=packFingerprint([...[{id:'__required',title:'',destination:0,files:catalog.required} as PackInfo],...catalog.packs]);
  for(const [path,sha] of Object.entries(next))if(prev[path]!==sha)return true;
  return false;
}
async function sleep(ms:number){await new Promise(r=>setTimeout(r,ms));}

async function boot(){
  stage('Guardiões do Planeta','Iniciando…');
  void requestPersistentStorage();
  await sleep(900);

  stage('Pacotes internos','Consultando catálogo…');
  const catalog=await manifest();
  if(catalog.version!==1)throw Error('Versão incompatível do catálogo.');

  const allPacks=catalog.packs.slice();
  const previous=rememberedPackIds();
  const installed=allPacks.filter(p=>previous.has(p.id));
  const refresh=needsRefresh(catalog,installed);

  stage('Baixando dados internos','Pacote essencial da expedição');
  await download(catalog.required,(n,total)=>setProgress('Dados internos',n,total));

  stage('Baixando recursos e extras','Instalação automática — sem seleção manual');
  const extraFiles=allPacks.flatMap(p=>p.files);
  if(extraFiles.length){
    await download(extraFiles,(n,total)=>setProgress(refresh?'Atualizando extras':'Recursos e extras',n,total));
  }else{
    setProgress('Sem pacotes extras',1,1);
  }

  installHabitats();
  setInstalled(allPacks);
  try{
    localStorage.setItem(PACKS_KEY,JSON.stringify(allPacks.map(p=>p.id)));
    localStorage.setItem(PACK_HASH_KEY,JSON.stringify(packFingerprint([{id:'__required',title:'',destination:0,files:catalog.required},...allPacks])));
  }catch{/* ignore */}

  stage('Preparando progresso','Restaurando dados locais…');
  await hydrateSave();

  stage('Pronto','Entrando na expedição…');
  (await import('./main')).launch();
}

stage('Guardiões do Planeta','Carregando tela inicial…');
boot().catch(err=>{
  root.innerHTML=`<main class="loader"><section class="loader-card">
    <div class="loader-kicker">GUARDIÕES DO PLANETA</div>
    <h1>Falha na preparação</h1>
    <p id="error"></p>
    <button type="button" id="retry">Tentar novamente</button>
  </section></main>`;
  document.getElementById('error')!.textContent='Não foi possível preparar a expedição. '+(err as Error).message;
  document.getElementById('retry')!.onclick=()=>location.reload();
});
