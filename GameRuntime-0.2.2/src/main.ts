import * as T from 'three';
import {World} from './world';
import {airship,hero,prop} from './models';
import {habitats,heroes,vehicles,objects,questions} from './data';
import {load,save,saveNow,reward,tickEvents,threshold,blocked,questionFor,passExam,finishLevelTask} from './simulation';
import {MAX_LEVEL,levelPlan,levels} from './levels.mjs';
import {Soundscape} from './audio';
import {installSoundtrack,setSoundtrackHabitat,setSoundtrackPlaying,setMusicEnabled,musicEnabled,adventureCue,soundtrackAlbum} from './soundtrack';
import {FieldChallenge} from './fieldChallenge';
import {fieldProfiles} from './fieldProfiles';
import {Controls} from './controls';
import {assetUrl,assetJson,installedPacks,type Expansion} from './downloads';
import {expansions,completed,finishExpansion,selectPaint,paintColor,clearPaint} from './expeditions';
import {createGraphics,loadQuality,type QualityTier} from './quality';
import {SKY_VERTEX,SKY_FRAGMENT} from './render/shaders';
import {shouldPlayLevelCutscene,cutsceneIndex} from './cutscenes.mjs';
import {APP_VERSION} from './version';
import './style.css';
import './controls.css';
export function launch(){
installSoundtrack();

const state=load(), audio=new Soundscape(), world=new World();
if(!state.quality)state.quality=loadQuality();
setSoundtrackHabitat(state.habitat);
audio.setHabitat(state.habitat);
const app=document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML=`
<div id="viewport"></div><div class="vignette"></div>
<div id="intro" class="intro">
 <div class="brand"><span class="brandmark">✳</span><span>GUARDIÕES <small>DO PLANETA</small></span></div>
 <div class="intro-copy"><div class="eyebrow"><i></i> EXPEDIÇÃO INTERATIVA</div>
 <h1>Guardiões<br/><em>do Planeta</em></h1>
 <p>Explore novos habitats, proteja a vida selvagem e descubra o mundo em cada missão.</p>
 <button class="primary" data-action="start">Iniciar expedição <b>→</b></button>
 <button class="secondary" data-action="custom">Personalizar equipe</button></div>
 <div class="intro-foot"><span class="live-dot"></span> MUNDO 3D INTERATIVO <span class="divider">/</span> VERSÃO ${APP_VERSION}</div>
</div>
<div id="location" class="location"><span class="pin">◈</span><div><small>HABITAT ATUAL</small><strong id="location-name"></strong></div></div>
<div id="hud" hidden>
 <div class="hud-top"><div class="status"><span class="avatar-icon">✦</span><div><strong id="level"></strong><div class="meter"><i id="xp"></i></div></div></div>
 <button class="icon" data-action="menu" title="Menu">☰</button></div>
 <div class="objective"><small>✦ MISSÃO DE CAMPO</small><strong id="objective"></strong><span id="distance"></span></div>
 <div class="bottom"><span id="hint">W A S D mover · Espaço subir · Z descer e pousar · E interagir</span>
 <button class="icon" data-action="interact" title="Interagir">◎</button></div>
 <div id="virtual-controls" hidden>
  <div id="stick" role="group" aria-label="Joystick de movimento"><div id="stick-knob"></div></div>
  <div class="flight-buttons">
   <button data-hold="up" aria-label="Subir">↑</button><button data-hold="down" aria-label="Descer e pousar">↓</button>
   <button data-action="board" aria-label="Embarcar ou desembarcar">V</button>
  </div>
 </div>
</div>
<div id="modal" hidden><div class="shade"></div><section class="panel"><button class="close" data-action="close" aria-label="Fechar">×</button><div id="panel-body"></div></section></div>
<div id="toast" role="status"></div>`;
const el=(id:string)=>document.getElementById(id)!;
let renderer:T.WebGLRenderer;
const heavyInitial=state.quality==='heavy';
try{renderer=new T.WebGLRenderer({antialias:false,powerPreference:heavyInitial?'high-performance':'low-power'});}
catch{el('viewport').innerHTML='<div class="fallback">WebGL indisponível. Ative a aceleração gráfica no navegador.</div>';throw new Error('WebGL indisponível');}
renderer.setPixelRatio(Math.min(devicePixelRatio,0.85));renderer.shadowMap.enabled=false;
renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.23;
el('viewport').appendChild(renderer.domElement);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.1,650);
const fog=new T.FogExp2(0x9ddce2,.006);
scene.background=new T.Color(0x8dd8e1);scene.fog=fog;
const hemi=new T.HemisphereLight(0xd4f6ff,0xffe0ad,2.1);scene.add(hemi);
const sun=new T.DirectionalLight(0xffe4b6,3);sun.position.set(35,60,25);sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-52,right:52,top:52,bottom:-52,near:1,far:190});sun.shadow.bias=-.0005;scene.add(sun);
const sky=new T.Mesh(new T.SphereGeometry(400,24,16),new T.ShaderMaterial({
 side:T.BackSide,
 uniforms:{
  top:{value:new T.Color(0x439fd1)},bottom:{value:new T.Color(0xc1ece5)},
  sunColor:{value:new T.Color(0xffe4b6)},sunDirection:{value:new T.Vector3(35,60,25).normalize()},
  night:{value:0},rain:{value:0},time:{value:0}
 },
 vertexShader:SKY_VERTEX,
 fragmentShader:SKY_FRAGMENT
}));scene.add(sky);
scene.add(world.build(state.habitat,state.level));
const graphics=createGraphics({renderer,scene,camera,sun,hemi,sky,fog,getWater:()=>world.water,initial:(heavyInitial?'heavy':'modest')});
// Soft cloud clusters frame the horizon.
const clouds=new T.Group();scene.add(clouds);
const cloudMat=new T.MeshStandardMaterial({color:0xfff2da,roughness:1});
const cloudGeo=new T.SphereGeometry(1,8,5);
const cloudInstances=new T.InstancedMesh(cloudGeo,cloudMat,54);
const cloudTransform=new T.Object3D();
let cloudIndex=0;
for(let i=0;i<18;i++){
 const a=i*2.399,x=Math.cos(a)*95,z=Math.sin(a)*95,y=16+(i*7%19);
 for(let j=0;j<3;j++){
  cloudTransform.position.set(x+j*3,y+Math.sin(j*2),z);
  cloudTransform.scale.set(4+j%2*2,1.25+j%2,2.2);cloudTransform.updateMatrix();
  cloudInstances.setMatrixAt(cloudIndex++,cloudTransform.matrix);
 }
}
clouds.add(cloudInstances);
const makeShip=()=>airship(state.vehicle,state.vehicleColor>=0?state.vehicleColor:paintColor());
const makePilot=()=>hero(state.hero,state.heroColor>=0?state.heroColor:undefined,state.accessory);
let ship=makeShip();scene.add(ship);
let pilot=makePilot();pilot.position.set(0,.15,.25);pilot.scale.setScalar(.42);ship.add(pilot);
const player={x:0,z:30,y:Math.max(0,world.height(0,30))+5,angle:Math.PI,speed:0};
let playing=false, modal='', yaw=0, pitch=.28, dragging=false, lastX=0,lastY=0, time=0, last=0, toastTimer=0,walking=false;
let albumPlayer:HTMLAudioElement|undefined;
let levelActive=false,levelAttempt=false;
const parked=new T.Vector3(),camTarget=new T.Vector3();
let allowUnload=false;
const keys=new Set<string>();
const controls=new Controls(a=>{
 if(a==='start')start();
 else if(a==='interact')interact();
 else if(a==='board')board();
 else if(a==='close'){
  if(modal==='quit')cancelQuit();
  else {pendingSite=-1;close();}
 }
 else if(a==='menu'){if(modal){pendingSite=-1;close();}else if(playing)menu();}
});
const particles=new T.Group();scene.add(particles);
const bubbleGeo=new T.SphereGeometry(.12,6,4),bubbleMat=new T.MeshStandardMaterial({color:0xb5f7ff,transparent:true,opacity:.65});
const bubbles=Array.from({length:10},()=>{const m=new T.Mesh(bubbleGeo,bubbleMat);particles.add(m);return {m,life:Math.random()};});
function notify(msg:string){el('toast').textContent=msg;el('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=window.setTimeout(()=>el('toast').classList.remove('show'),3200);}
function persist(){save(state);refresh();}
function flushSave(){try{save(state);}catch{/* ignore */}}
type QuitSnapshot={modal:string;html:string;playing:boolean;levelAttempt:boolean;examActive:boolean;challengeActive:boolean;extraActive:Expansion|null;pendingSite:number;quizIndex:number};
let quitSnapshot:QuitSnapshot|null=null;
let quitting=false;
function askQuit(){
 if(modal==='quit'||quitting)return;
 flushSave();
 quitSnapshot={modal,html:modal?el('panel-body').innerHTML:'',playing,levelAttempt,examActive,challengeActive,extraActive,pendingSite,quizIndex};
 open('quit',`<div class="eyebrow">SAIR</div><h2>Deseja sair?</h2>
 <p>Seu progresso e seus dados serão salvos no armazenamento local deste dispositivo.</p>
 <div class="menu-grid">${button('Sim, salvar e sair','quit-yes')}${button('Cancelar','quit-no')}</div>`);
}
function cancelQuit(){
 if(quitting)return;
 flushSave();
 const snap=quitSnapshot;quitSnapshot=null;
 if(!snap){close();return;}
 if(snap.modal==='menu'){menu();notify('Saída cancelada · progresso salvo.');return;}
 levelAttempt=snap.levelAttempt;examActive=snap.examActive;challengeActive=snap.challengeActive;extraActive=snap.extraActive;pendingSite=snap.pendingSite;quizIndex=snap.quizIndex;
 if(snap.modal==='album'){album();notify('Saída cancelada · progresso salvo.');return;}
 if(snap.modal){
  modal=snap.modal;el('panel-body').innerHTML=snap.html;el('modal').hidden=false;keys.clear();
 }else{
  modal='';el('modal').hidden=true;keys.clear();
 }
 notify('Saída cancelada · progresso salvo.');
}
async function quitYes(){
 if(quitting)return;
 quitting=true;
 await saveNow(state);
 allowUnload=true;
 quitSnapshot=null;
 quitting=false;
 close();
 playing=false;setSoundtrackPlaying(false);
 el('hud').hidden=true;el('intro').hidden=false;el('location').hidden=false;
 notify('Progresso salvo.');
 const bridge=(window as Window&{guardioesDesktop?:{exitApp?:()=>void};GuardioesNative?:{exitApp?:()=>void}});
 try{
  if(bridge.guardioesDesktop?.exitApp){bridge.guardioesDesktop.exitApp();return;}
  if(bridge.GuardioesNative?.exitApp){bridge.GuardioesNative.exitApp();return;}
  const Cap=(window as Window&{Capacitor?:{Plugins?:{App?:{exitApp:()=>Promise<void>}}}}).Capacitor;
  if(Cap?.Plugins?.App?.exitApp){await Cap.Plugins.App.exitApp();return;}
 }catch{/* ignore */}
 try{window.close();}catch{/* ignore */}
}
function cutsceneSources(){
 const packs=installedPacks().map(p=>p.id+'.mp4');
 return ['prologo.mp4',...packs];
}
function maybeLevelCutscene(completedLevel:number){
 if(!shouldPlayLevelCutscene(completedLevel,state.cutsceneSeen||0))return false;
 state.cutsceneSeen=completedLevel;persist();
 const films=cutsceneSources();
 const idx=cutsceneIndex(completedLevel);
 const src=films[idx%films.length]||'prologo.mp4';
 open('level-cutscene',`<div class="eyebrow">CUTSCENE · NÍVEL ${completedLevel}</div>
 <h2>Diário da equipe</h2>
 <p>Registro ${idx+1} · a cada quatro níveis, a equipe registra um momento da expedição.</p>
 <video id="level-cutscene" controls playsinline autoplay muted src="${assetUrl(src)}"></video>
 <div class="answers">${button('Continuar','close')}</div>`);
 const v=el('level-cutscene') as HTMLVideoElement;
 v.play().catch(()=>notify('Não foi possível reproduzir a cutscene.'));
 return true;
}
function setQuality(tier:QualityTier){
 state.quality=tier;graphics.apply(tier);resize();persist();
 notify(tier==='heavy'?'Gráficos pesados ativados':'Gráficos estáveis (padrão)');
 menu();
}
function refresh(){
 el('location-name').textContent=habitats[state.habitat][0];
 el('level').textContent='Nível '+state.level+' / '+MAX_LEVEL;
 el('xp').style.width=(state.xp/threshold(state.level)*100)+'%';
 const site=world.sites.find(s=>!s.done);
 el('objective').textContent=levelActive?levelPlan(state.level).title:site?'Visite os sinais de campo':'Rota concluída';
}
function setHabitat(i:number){
 levelActive=false;levelAttempt=false;
 setSoundtrackHabitat(i);audio.setHabitat(i);adventureCue('interact');
 if(walking){scene.remove(pilot);ship.add(pilot);pilot.scale.setScalar(.42);pilot.position.set(0,.15,.25);walking=false;}
 scene.remove(world.group);state.habitat=i;scene.add(world.build(i,state.level));
 player.x=0;player.z=30;player.y=Math.max(0,world.height(0,30))+5;player.angle=Math.PI;player.speed=0; yaw=0;persist();
}
function changeShip(){
 if(walking){scene.remove(pilot);walking=false;}
 scene.remove(ship);ship=makeShip();pilot=makePilot();pilot.position.set(0,.15,.25);pilot.scale.setScalar(.42);ship.add(pilot);scene.add(ship);
}
function start(){playing=true;setSoundtrackPlaying(true);if(!audio.enabled)void audio.toggle().catch(()=>{});adventureCue('level');el('intro').hidden=true;el('location').hidden=true;el('hud').hidden=false;close();notify(state.level<=20?'Guia ativo. Siga os sinais dourados.':'Expedição iniciada. Explore os sinais dourados.');}
function closeAlbum(){
 if(!albumPlayer)return;
 albumPlayer.onpause=null;albumPlayer.pause();albumPlayer.removeAttribute('src');albumPlayer=undefined;
 if(playing)setSoundtrackPlaying(true);
}
function close(){closeAlbum();levelAttempt=false;modal='';examActive=false;challengeActive=false;extraActive=null;el('modal').hidden=true;keys.clear();}
function open(name:string,html:string){closeAlbum();if(name!=='field')levelAttempt=false;modal=name;keys.clear();el('panel-body').innerHTML=html;el('modal').hidden=false;}
function album(){
 open('album',`<div class="eyebrow">TRILHA ORIGINAL</div><h2>Álbum dos habitats</h2>
 <audio id="album-player" controls preload="none"></audio>
 <div class="map-grid">${soundtrackAlbum().map((t,i)=>button(t.name,'album-track',String(i))).join('')}</div>
 ${button('Voltar','menu')}`);
 albumPlayer=el('album-player') as HTMLAudioElement;
 albumPlayer.onplay=()=>setSoundtrackPlaying(false);
 albumPlayer.onpause=()=>{if(playing)setSoundtrackPlaying(true);};
 albumPlayer.onended=()=>{if(playing)setSoundtrackPlaying(true);};
 albumPlayer.onerror=()=>notify('Faixa indisponível neste pacote.');
}
const button=(label:string,action:string,value='')=>`<button class="secondary" data-action="${action}" data-value="${value}">${label}</button>`;
function menu(){
 const minutes=(n:number)=>Math.max(0,Math.ceil((n-Date.now())/60000));
 const heavy=state.quality==='heavy';
 open('menu',`<div class="eyebrow">CENTRAL DE EXPEDIÇÃO</div><h2>Diário dos Guardiões</h2>
 <p>Nível ${state.level} · ${state.credits} moedas · ${state.missions} tarefas concluídas · v${APP_VERSION}</p>
 <div class="menu-grid">${button(musicEnabled()?'Desligar trilha sonora':'Ligar trilha sonora','music')}${button('Álbum de trilhas','album')}</div>
 <div class="menu-grid">${button('Mapa de habitats','map')}${button('Equipe e veículos','custom')}${button('Coleção 3D','collection')}${button('Laboratório de perguntas','quiz')}${button('Desafios de campo','mini')}${button(audio.enabled?'Desligar áudio':'Ligar áudio','audio')}${button(controls.enabled?'Ocultar joystick':'Mostrar joystick','controls')}${button('Cinema de missão','cinema')}${button('Ouvir guia','speech')}${state.exam?button('Prova de nível','exam'):''}${challengeReady?button('Desafio horário','challenge'):''}${button('Retomar','close')}</div>
 <div class="menu-grid">${button('Trilha de níveis','levels')}${button('Controles','help')}${button('Atlas ilustrado','atlas')}${button('Expedições adicionais','extras')}${button(heavy?'Gráficos: pesados':'Gráficos: estáveis','quality')}${button('Sair','quit')}</div>
 <p class="muted">Controle: analógico esquerdo move · direito gira a câmera · ✕/A sobe · ○/B desce · □/X interage · △/Y embarca · Start abre o menu.</p>
 <p class="muted">Próxima missão: ${minutes(state.nextMission)} min · desafio: ${minutes(state.nextChallenge)} min</p>
 <p class="muted">Pacotes extras já baixados automaticamente. Progresso salvo localmente.</p>`);
}
function custom(){
 const colors=[0x29c6c1,0xf49b45,0xb18cf5,0x58a6fa,0xf2c754,0x49a77e,0xe87375,0xffffff];
 const swatches=(action:string)=>colors.map(c=>`<button class="choice" data-action="${action}" data-value="${c}" aria-label="Cor #${c.toString(16).padStart(6,'0')}"><i style="background:#${c.toString(16).padStart(6,'0')}">●</i></button>`).join('');
 open('custom',`<div class="eyebrow">EQUIPE</div><h2>Personalizar expedição</h2><p>Escolha seu guardião e dirigível.</p><h3>Personagens</h3><div class="choices">${heroes.map(([n,c],i)=>`<button class="choice ${i===state.hero?'selected':''}" data-action="hero" data-value="${i}"><i style="background:#${c.toString(16).padStart(6,'0')}">✦</i>${n}</button>`).join('')}</div>
 <h3>Cor do uniforme</h3><div class="choices">${swatches('hero-color')}${button('Padrão','hero-default')}</div>
 <h3>Acessório</h3><div class="choices">${['Capacete','Visor','Antena'].map((a,i)=>`<button class="choice ${i===state.accessory?'selected':''}" data-action="accessory" data-value="${i}">${a}</button>`).join('')}</div>
 <h3>Dirigíveis</h3><div class="choices">${vehicles.map(([n,c],i)=>`<button class="choice ${i===state.vehicle?'selected':''}" data-action="vehicle" data-value="${i}"><i style="background:#${c.toString(16).padStart(6,'0')}">◈</i>${n}</button>`).join('')}</div>
 <h3>Pintura do veículo</h3><div class="choices">${swatches('vehicle-color')}${button('Padrão','vehicle-default')}</div>${button('Concluir','close')}`);
}
function levelBoard(){
 const p=levelPlan(state.level),finished=state.completedLevel>=state.level;
 open('levels',`<div class="eyebrow">PROGRESSÃO · ${state.level} / ${MAX_LEVEL}</div>
 <h2>Trilha de níveis</h2><h3>${p.title}</h3>
 <p>Destino · ${habitats[p.destination][0]}</p>
 <p>Objetivo · ${p.siteKind==='barreira'?fieldProfiles[p.destination].barrier:p.siteKind==='resgate'?'Concluir o resgate':'Concluir a medição de campo'}</p>
 <p>Complete a tarefa e reúna XP para avançar. Uma prova é exigida a cada cinco níveis.</p>
 ${finished?'<p>✓ Tarefa deste nível concluída.</p>':button('Iniciar missão do nível','level-start')}
 <h3>Próximas missões</h3>${levels.slice(state.level,Math.min(MAX_LEVEL,state.level+5)).map(l=>`<p>🔒 ${l.level} · ${l.title}</p>`).join('')}
 ${button('Voltar','menu')}`);
}
function help(){
 open('help',`<div class="eyebrow">GUIA</div><h2>Controles</h2>
 <p>W A S D ou setas movem. Espaço ou Q sobe. Z desce e pousa. E interage. V embarca ou desembarca. M ou Esc abre o menu.</p>
 <p>Arraste a tela para girar a câmera. No celular, use o joystick e os botões ↑ e ↓.</p>
 <p>Controle Xbox ou PlayStation · analógico esquerdo move, direito gira, A/✕ sobe, B/○ desce, X/□ interage, Y/△ embarca, Start abre o menu.</p>
 ${button('Voltar','menu')}`);
}
function map(){open('map',`<div class="eyebrow">ATLAS</div><h2>Habitats do planeta</h2><div class="map-grid">${habitats.map(([n,k,,c],i)=>`<button class="choice ${i===state.habitat?'selected':''}" data-action="travel" data-value="${i}"><i style="background:#${c.toString(16).padStart(6,'0')}">≈</i>${n}<small>${k}</small></button>`).join('')}</div>`);}
function quiz(n=state.missions){
 const q=questionFor(n);
 open('quiz',`<div class="eyebrow">LABORATÓRIO · ${q.topic.toUpperCase()}</div><h2>${q.q}</h2><div class="answers">${q.a.map((a,i)=>button(a,'answer',String(i))).join('')}</div>`);
 quizIndex=n;
}
let quizIndex=0,pendingSite=-1,miniTarget=0,miniHits=0,challengeReady=state.challenge,challengeActive=false,examActive=false;
let fieldRuns=0;
let extraActive:Expansion|null=null;
const field=new FieldChallenge(html=>open('field',html),()=>complete(),ok=>{
 if(ok)audio.beep(720);else {audio.beep(220);notify('Tente novamente.');}
});
function startField(site=0){field.start(state.habitat,state.habitat*3+site+state.missions+fieldRuns++);}
function interact(){
 if(!playing||modal)return;
 if(state.exam){pendingSite=-1;examActive=true;quiz(state.level);return;}
 if(levelActive){
  const p=levelPlan(state.level),site=world.sites[p.site];
  if(Math.hypot(site.x-player.x,site.z-player.z)>=5||Math.abs(player.y-site.y)>=8){
   notify('Aproxime-se do objetivo do nível.');return;
  }
  pendingSite=p.site;levelAttempt=true;field.start(state.habitat,state.level,p.mode,Math.floor((state.level-1)/40));return;
 }
 const i=world.sites.findIndex(s=>!s.done&&Math.hypot(s.x-player.x,s.z-player.z)<5 && Math.abs(player.y-s.y)<8);
 if(i<0){notify('Aproxime-se de um sinal dourado.');return;}
 pendingSite=i;
 if(world.sites[i].kind==='resgate')quiz(state.missions+i);else startField(i);
}
function board(){
 if(!playing||modal)return;
 if(!walking){
  parked.copy(ship.position);ship.remove(pilot);scene.add(pilot);pilot.scale.setScalar(1);walking=true;
  player.y=Math.max(-1,world.height(player.x,player.z)+.1);notify('A pé · V para embarcar');
 }else{
  if(Math.hypot(player.x-parked.x,player.z-parked.z)>5||Math.abs(player.y-parked.y)>10){notify('Volte ao dirigível para embarcar.');return;}
  scene.remove(pilot);ship.add(pilot);pilot.scale.setScalar(.42);pilot.position.set(0,.15,.25);
  walking=false;player.y=parked.y;notify('A bordo');
 }
}
function mini(){
 miniHits=0;miniTarget=1+Math.floor(Math.random()*5);
 showMini();
}
function showMini(){
 open('mini',`<div class="eyebrow">MANOBRA DE PRECISÃO</div><h2>Libere a passagem</h2><p>Toque no número indicado para estabilizar o sensor. Acertos ${miniHits}/3.</p><div class="target">Alvo ${miniTarget}</div><div class="choices">${[1,2,3,4,5].map(n=>button(String(n),'hit',String(n))).join('')}</div>`);
}
function complete(){
 if(examActive){passExam(state);examActive=false;persist();close();notify('Prova concluída · Nível '+state.level);return;}
 if(challengeActive){challengeReady=false;state.challenge=false;challengeActive=false;}
 const xpAward=Math.max(65,Math.round(threshold(state.level)*(levelAttempt?.45:.15)));
 let justFinishedLevel=false;
 if(levelAttempt){finishLevelTask(state);levelActive=false;levelAttempt=false;justFinishedLevel=true;}
 if(pendingSite>=0){world.sites[pendingSite].done=true;state.missions++;pendingSite=-1;}
 reward(state,xpAward);audio.beep(900);adventureCue('success');persist();
 if(justFinishedLevel&&maybeLevelCutscene(state.completedLevel)){notify('+'+xpAward+' XP · Cutscene da equipe');return;}
 close();notify('+'+xpAward+' XP · Tarefa concluída');
}
document.addEventListener('click',async e=>{
 const b=(e.target as HTMLElement).closest<HTMLButtonElement>('[data-action]');if(!b)return;
 const n=Number(b.dataset.value),a=b.dataset.action;
 switch(a){
 case 'start':start();break;
 case 'close':
  if(modal==='quit')cancelQuit();
  else {pendingSite=-1;close();}
  break;
 case 'menu':pendingSite=-1;menu();break;
 case 'custom':custom();break;
 case 'hero':state.hero=n;changeShip();persist();custom();break;
 case 'vehicle':state.vehicle=n;changeShip();persist();custom();break;
 case 'hero-color':state.heroColor=n;changeShip();persist();custom();break;
 case 'hero-default':state.heroColor=-1;changeShip();persist();custom();break;
 case 'vehicle-color':state.vehicleColor=n;changeShip();persist();custom();break;
 case 'vehicle-default':state.vehicleColor=-1;clearPaint();changeShip();persist();custom();break;
 case 'accessory':state.accessory=n;changeShip();persist();custom();break;
 case 'levels':levelBoard();break;
 case 'help':help();break;
 case 'level-start':{
  const p=levelPlan(state.level);
  setHabitat(p.destination);levelActive=true;world.sites[p.site].done=false;refresh();
  close();if(!playing)start();notify('Missão ativa · siga o sinal do nível');break;
 }
 case 'map':map();break;
 case 'travel':setHabitat(n);pendingSite=-1;close();if(!playing)start();notify('Chegada em '+habitats[n][0]);break;
 case 'interact':interact();break;
 case 'board':board();break;
 case 'controls':controls.toggle();menu();break;
 case 'challenge':pendingSite=-1;challengeActive=true;quiz(state.missions+2);break;
 case 'exam':pendingSite=-1;examActive=true;quiz(state.level);break;
 case 'quiz':pendingSite=-1;challengeActive=false;quiz();break;
 case 'answer':
  if(extraActive){
   if(n===extraActive.correct){
    const first=finishExpansion(extraActive.id);extraActive=null;
    if(first){reward(state,65);persist();notify('Expedição concluída · nova pintura desbloqueada');}
    close();
   }else notify('Tente novamente.');
  }else if(n===questionFor(quizIndex).correct){complete();}
  else {audio.beep(220);notify('Tente novamente. Observe as opções.');}
  break;
 case 'mini':pendingSite=-1;startField();break;
 case 'quit':askQuit();break;
 case 'quit-yes':void quitYes();break;
 case 'quit-no':cancelQuit();break;
 case 'quality':setQuality(state.quality==='heavy'?'modest':'heavy');break;
 case 'atlas':{
  const atlas=assetJson<{name:string,note:string}[]>('atlas.json');
  open('atlas',`<div class="eyebrow">CADERNO DE CAMPO</div><h2>Atlas ilustrado</h2>
  <img class="generated" src="${assetUrl('prologo.svg')}" alt="Expedição dos Guardiões"/>
  ${atlas.map(a=>`<details><summary>${a.name}</summary><p>${a.note}</p></details>`).join('')}`);break;
 }
 case 'extras':{
  const packs=expansions();
  open('extras',`<div class="eyebrow">CONTEÚDO ADICIONAL</div><h2>Expedições adicionais</h2>
  ${packs.length?packs.map(p=>`<article class="extra-card"><img class="generated" src="${assetUrl(p.id+'.svg')}" alt=""/>
  <h3>${p.title}</h3><p>${p.caption} · ${habitats[p.destination][0]}</p>
  ${button('Ir ao destino e iniciar missão','extra-mission',p.id)}
  ${button('Ver cutscene','extra-film',p.id)}
  ${completed(p.id)?button('Usar pintura exclusiva','paint',p.id):'<p class="muted">Conclua a missão para desbloquear a pintura.</p>'}</article>`).join(''):
  '<p>Nenhum pacote adicional disponível neste catálogo.</p>'}
  ${button('Restaurar pintura padrão','default-paint')}`);break;
 }
 case 'extra-mission':{
  const p=expansions().find(p=>p.id===b.dataset.value);if(!p)break;
  setHabitat(p.destination);extraActive=p;
  open('extra-quiz',`<div class="eyebrow">${p.title}</div><h2>${p.question}</h2><div class="answers">${p.answers.map((v,i)=>button(v,'answer',String(i))).join('')}</div>`);break;
 }
 case 'extra-film':{
  const p=expansions().find(p=>p.id===b.dataset.value);if(!p)break;
  open('extra-film',`<div class="eyebrow">CUTSCENE</div><h2>${p.title}</h2><video controls playsinline autoplay src="${assetUrl(p.id+'.mp4')}"></video><p>${p.caption}</p>${button('Voltar','extras')}`);break;
 }
 case 'paint':selectPaint(b.dataset.value||'');state.vehicleColor=-1;changeShip();persist();notify('Pintura aplicada');break;
 case 'default-paint':clearPaint();state.vehicleColor=-1;changeShip();persist();notify('Pintura padrão aplicada');break;
 case 'field':field.action(b.dataset.value||'');break;
 case 'hit':
  if(n===miniTarget){miniHits++;audio.beep();if(miniHits>=3){complete();break;}miniTarget=1+Math.floor(Math.random()*5);}
  else {audio.beep(220);notify('Alvo incorreto.');}
  showMini();break;
 case 'music':
  setMusicEnabled(!musicEnabled());menu();break;
 case 'album':album();break;
 case 'album-track':{
  const track=soundtrackAlbum()[n];
  if(albumPlayer&&track){
   albumPlayer.src=new URL('./soundtrack/'+track.file,document.baseURI).href;
   void albumPlayer.play().catch(()=>notify('Não foi possível reproduzir a faixa.'));
  }break;
 }
 case 'audio':
  try{await audio.toggle();notify(audio.enabled?'Áudio ambiente ligado':'Áudio desligado');menu();}
  catch{notify('Áudio indisponível neste navegador.');}break;
 case 'speech':
  try{
   const res=await fetch('/api/speech',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({line:state.level>20?1:0})});
   if(!res.ok)throw Error((await res.json()).error);
   const url=URL.createObjectURL(await res.blob()),voice=new Audio(url);
   voice.onended=()=>URL.revokeObjectURL(url);voice.onerror=()=>URL.revokeObjectURL(url);await voice.play();
  }catch(err){notify((err as Error).message);}break;
 case 'collection':
  open('collection',`<div class="eyebrow">CATÁLOGO</div><h2>Objetos de campo</h2><div class="map-grid">${objects.map((o,i)=>button(o,'preview',String(i))).join('')}</div><div id="preview"></div>`);break;
 case 'preview':{
  const dest=el('preview');dest.innerHTML='<h3>'+objects[n]+'</h3><div class="preview-canvas"></div>';
  const r=new T.WebGLRenderer({alpha:true,antialias:true});r.setSize(180,130);
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(40,180/130,.1,30);cam.position.set(4,3,5);cam.lookAt(0,1,0);
  sc.add(new T.HemisphereLight(0xffffff,0x88aabb,2.5));const l=new T.DirectionalLight(0xffffff,3);l.position.set(3,5,4);sc.add(l,prop(n));r.render(sc,cam);
  dest.querySelector('.preview-canvas')!.appendChild(r.domElement);r.dispose();break;
 }
 case 'cinema':
  open('cinema',`<div class="eyebrow">CINEMA</div><h2>Diário audiovisual</h2><p>Geração externa consome créditos do serviço configurado.</p><video id="cutscene" controls playsinline></video><div class="answers">${button('Reproduzir cutscene','playvideo')}${button('Gerar vídeo com Grok','generate')}${button('Gerar imagem com Grok','image')}</div>`);break;
 case 'playvideo':{
  const v=el('cutscene') as HTMLVideoElement;
  v.src=assetUrl('prologo.mp4');v.play().catch(()=>notify('Não foi possível reproduzir a cutscene.'));break;
 }
 case 'image':
 case 'generate':{
  notify('Solicitando geração de vídeo…');
  try{
   const res=await fetch(a==='image'?'/api/image':'/api/video',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({habitat:state.habitat})});
   const data=await res.json();if(!res.ok)throw Error(data.error||'Falha na geração');
   notify('Vídeo na fila. Consulte o identificador no painel.');
   el('panel-body').insertAdjacentHTML('beforeend',`<p id="job"></p><button class="secondary" data-action="poll">Consultar vídeo</button>`);
   el('job').textContent='Trabalho: '+data.uuid;videoJob=data.uuid;
  }catch(err){notify((err as Error).message);}break;
 }
 case 'poll':
  try{
   const res=await fetch('/api/video/'+encodeURIComponent(videoJob));const data=await res.json();
   if(!res.ok)throw Error(data.error||'Falha na consulta');
   el('job').textContent=JSON.stringify(data).slice(0,400);
   const url=findMedia(data);if(url){
    if(/\.(png|jpe?g|webp)(\?|$)/i.test(url)){const img=document.createElement('img');img.src=url;img.alt='Imagem da expedição';img.className='generated';el('job').after(img);}
    else {const v=el('cutscene') as HTMLVideoElement;v.src=url;v.play().catch(()=>{});}
   }
  }catch(err){notify((err as Error).message);}break;
 }
});
let videoJob='';
function findMedia(data:unknown):string{
 if(typeof data==='string'&&/^https:\/\/[^ ]+\.(mp4|webm|png|jpe?g|webp)(\?|$)/i.test(data))return data;
 if(data&&typeof data==='object')for(const v of Object.values(data)){const found=findMedia(v);if(found)return found;}
 return '';
}
document.addEventListener('keydown',e=>{
 if((e.key==='F4'&&e.altKey)||(e.ctrlKey&&e.key.toLowerCase()==='q')){e.preventDefault();askQuit();return;}
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)&&playing&&!modal)e.preventDefault();
 const k=e.key.toLowerCase();
 if(e.repeat&&['e','escape','m'].includes(k))return;
 if(k==='escape'||k==='m'){
  if(modal==='quit'){cancelQuit();return;}
  if(modal){flushSave();close();}else if(playing)menu();
  return;
 }
 if(k==='e'&&playing&&!modal){interact();return;}
 if(k==='v'&&!e.repeat&&playing&&!modal){board();return;}
 if(playing&&!modal)keys.add(k);
});
document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>{keys.clear();dragging=false;});
renderer.domElement.addEventListener('pointerdown',e=>{if(playing&&!modal){dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);}});
renderer.domElement.addEventListener('pointermove',e=>{if(!dragging||modal)return;yaw-=(e.clientX-lastX)*.006;pitch=Math.max(.08,Math.min(1,pitch+(e.clientY-lastY)*.004));lastX=e.clientX;lastY=e.clientY;});
renderer.domElement.addEventListener('pointerup',()=>dragging=false);
renderer.domElement.addEventListener('pointercancel',()=>dragging=false);
document.querySelectorAll<HTMLButtonElement>('[data-key]').forEach(b=>{
 b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.key!);});
 for(const ev of ['pointerup','pointercancel'])b.addEventListener(ev,()=>keys.delete(b.dataset.key!));
});
function resize(){
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
 const cap=graphics.config.pixelRatioCap;
 renderer.setPixelRatio(Math.min(devicePixelRatio,cap,Math.sqrt(800000/(innerWidth*innerHeight))));
 renderer.setSize(innerWidth,innerHeight);
 graphics.resize();
}
window.addEventListener('resize',resize);resize();refresh();
let eventCheck=0,landed=false,lastRender=0,hudCheck=0,autoSaveAt=0;
scene.add(sun.target);
document.addEventListener('visibilitychange',()=>{
 last=0;lastRender=0;keys.clear();dragging=false;
 if(document.visibilityState==='hidden')flushSave();
});
window.addEventListener('pagehide',()=>flushSave());
window.addEventListener('beforeunload',e=>{
 flushSave();
 if(playing&&!allowUnload){e.preventDefault();e.returnValue='';}
});
window.addEventListener('freeze',()=>flushSave());
try{
 const desktop=(window as Window&{guardioesDesktop?:{onQuitRequested?:(cb:()=>void)=>void}}).guardioesDesktop;
 desktop?.onQuitRequested?.(()=>askQuit());
 const Cap=(window as Window&{Capacitor?:{Plugins?:{App?:{addListener:(e:string,cb:()=>void)=>void}}}}).Capacitor;
 Cap?.Plugins?.App?.addListener('pause',()=>flushSave());
 Cap?.Plugins?.App?.addListener('backButton',()=>{if(modal==='quit')cancelQuit();else if(modal){flushSave();close();}else askQuit();});
}catch{/* Capacitor/desktop opcional */}
window.addEventListener('guardioes-back',()=>{if(modal==='quit')cancelQuit();else if(modal){flushSave();close();}else askQuit();});
document.addEventListener('backbutton',()=>{if(modal==='quit')cancelQuit();else if(modal){flushSave();close();}else askQuit();});
function frame(ms:number){
 const interval=modal?80:playing?32.5:80;
 if(document.hidden||ms-lastRender<interval){requestAnimationFrame(frame);return;}
 lastRender=ms;
 const dt=last?Math.min(.09,Math.max(0,(ms-last)/1000)):0;last=ms;time+=dt;
 const pad=controls.poll(dt,!!modal,playing);
 if(ms-autoSaveAt>15000){autoSaveAt=ms;flushSave();}
 if(modal){requestAnimationFrame(frame);return;}
 if(playing&&!modal){
  const rawForward=Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown'))-pad.y;
  const rawSide=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'))+pad.x;
  const magnitude=Math.max(1,Math.hypot(rawForward,rawSide)),forward=rawForward/magnitude,side=rawSide/magnitude;
  yaw-=pad.lookX*dt*2.2;pitch=Math.max(.08,Math.min(1,pitch+pad.lookY*dt));
  const speed=walking?4:keys.has('shift')?16:9;
  const dir=player.angle+yaw;
  const dx=(Math.sin(dir)*forward-Math.cos(dir)*side)*speed*dt;
  const dz=(Math.cos(dir)*forward+Math.sin(dir)*side)*speed*dt;
  const vertical=(Number(keys.has('q')||keys.has(' ')||pad.up)-Number(keys.has('z')||pad.down))*speed*dt;
  const ny=walking?Math.max(-1,world.height(player.x+dx,player.z+dz)+.1):Math.max(-8,Math.min(42,player.y+vertical));
  const nx=Math.max(-105,Math.min(105,player.x+dx)),nz=Math.max(-95,Math.min(95,player.z+dz));
  const floor=walking?-2:Math.max(-9,world.height(nx,nz)+.35);
  const ice=world.sites.filter(s=>(s.kind==='gelo'||s.kind==='barreira')&&!s.done).map(s=>({x:s.x,z:s.z,r:2,top:s.y+3}));
  if(ny>=floor&&!blocked(nx,nz,ny,world.solids)&&!blocked(nx,nz,ny,ice)){player.x=nx;player.z=nz;}
  else if(dx||dz)audio.beep(180);
  const ground=Math.max(-9,world.height(player.x,player.z)+.35);
  player.y=walking?Math.max(-1,world.height(player.x,player.z)+.1):Math.max(ground,ny);
  const touching=!walking&&player.y<=ground+.03;
  if(touching&&!landed&&keys.has('z'))notify('Dirigível pousado');
  landed=touching;
  player.speed=Math.hypot(dx,dz)/Math.max(dt,.001);audio.speed(player.speed);
  if(ms-hudCheck>250){
  hudCheck=ms;
   const nearest=levelActive?world.sites[levelPlan(state.level).site]:world.sites.filter(s=>!s.done).sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z))[0];
  if(nearest){
   const dist=Math.round(Math.hypot(nearest.x-player.x,nearest.z-player.z));
   const label=nearest.kind==='barreira'?fieldProfiles[state.habitat].barrier:nearest.kind==='resgate'?'Resgate':'Sensor';
   el('distance').textContent=dist<5?label+' · E interagir':label+' · '+dist+' m';
  }else el('distance').textContent='Abra o mapa para outra rota';
  if(state.level<=20&&nearest)el('hint').textContent='Guia · Sinal a '+Math.round(Math.hypot(nearest.x-player.x,nearest.z-player.z))+' m · Espaço subir · Z pousar · E interagir';
  else el('hint').textContent='W A S D mover · Espaço subir · Z pousar · E interagir · V embarcar · M menu';
  }
 }
 if(playing&&walking){ship.position.copy(parked);pilot.position.set(player.x,player.y,player.z);pilot.rotation.y=player.angle+yaw;}
 else if(playing){ship.position.set(player.x,player.y+Math.sin(time*2)*.09,player.z);ship.rotation.y=player.angle+yaw;}
 else {ship.position.set(16,11+Math.sin(time*1.5)*.18,8);ship.rotation.y=-.7;}
 ship.traverse(o=>{if(o.name==='propeller')o.rotation.z=time*22;});
 bubbles.forEach(({m,life},i)=>{
  const l=(life+time*.35)%1;
  m.visible=playing&&player.y<1.2;
  m.position.set(player.x+Math.sin(i*8+l*3)*.9,player.y+l*3,player.z+Math.cos(i*4)*.9-l*2);
  m.scale.setScalar(.4+l);
 });
 world.update(time,levelActive?levelPlan(state.level).site:-1);
 if(!playing){
  camera.position.set(29+Math.sin(time*.12)*1.2,21,51);camera.lookAt(0,4,-3);
 }else{
  const dir=player.angle+yaw,dist=10+pitch*5;
  camTarget.set(player.x-Math.sin(dir)*dist,player.y+5+pitch*5,player.z-Math.cos(dir)*dist);
  camera.position.lerp(camTarget,1-Math.exp(-dt*5));camera.lookAt(player.x+Math.sin(dir)*2,player.y+1,player.z+Math.cos(dir)*2);
 }
 camera.updateMatrixWorld();
 sky.position.copy(camera.position);
 if(graphics.config.tier!=='heavy'){
  sun.position.set(player.x+35,60,player.z+25);sun.target.position.set(player.x,0,player.z);
 }
 graphics.updateEnvironment(dt,time,player,(x,z)=>world.height(x,z));
 if(ms-eventCheck>1000){eventCheck=ms;const events=tickEvents(state,Date.now());if(events.length){
  if(events.includes('missão'))world.sites.filter(s=>s.done).forEach(s=>s.done=false);
  if(events.includes('desafio')){challengeReady=true;state.challenge=true;}
  persist();notify('Disponível: '+events.join(' e '));
 }}
 graphics.render();requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
Object.assign(window,{gameReady:true});
document.getElementById('boot-status')?.remove();
}
