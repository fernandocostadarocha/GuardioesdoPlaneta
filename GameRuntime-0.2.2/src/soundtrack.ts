import {assetJson} from './downloads';
import {writeDurable} from './storage';
type Theme={name:string,bpm:number,root:number,scale:number[],chords:number[][],melody:number[],wave:OscillatorType};
let themes:Theme[]=[];
const mapping=[0,1,2,4,5,3,6,7,8,9,10,11,12,13,14,15];
let ctx:AudioContext|undefined,master:GainNode|undefined,music:GainNode|undefined,trackBus:GainNode|undefined;
let timer:ReturnType<typeof setInterval>|undefined,next=0,step=0,theme=0,initialized=false,started=false,playing=false;
let enabled=true;
try{enabled=localStorage.getItem('guardioes-music')!=='off';}catch{}
function pitch(t:Theme,index:number){
  const octave=Math.floor(index/t.scale.length),degree=((index%t.scale.length)+t.scale.length)%t.scale.length;
  return t.root+t.scale[degree]+octave*12;
}
function tone(midi:number,at:number,duration:number,volume:number,wave:OscillatorType,bus:GainNode){
  if(!ctx)return;
  const osc=ctx.createOscillator(),env=ctx.createGain();
  osc.type=wave;osc.frequency.value=440*Math.pow(2,(midi-69)/12);
  env.gain.setValueAtTime(.0001,at);
  env.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),at+Math.min(.035,duration/4));
  env.gain.exponentialRampToValueAtTime(.0001,at+duration);
  osc.connect(env);env.connect(bus);osc.start(at);osc.stop(at+duration+.02);
  osc.onended=()=>{osc.disconnect();env.disconnect();};
}
function tick(){
  if(!ctx||!trackBus||!enabled||!playing||document.hidden||ctx.state!=='running')return;
  if(next<ctx.currentTime)next=ctx.currentTime+.04;
  const t=themes[theme],unit=30/t.bpm;
  while(next<ctx.currentTime+.18){
    const p=step%16,chord=t.chords[Math.floor(p/4)%t.chords.length],melody=t.melody[p];
    if(melody>=0)tone(pitch(t,melody),next,unit*1.7,.19,t.wave,trackBus);
    if(p%4===0){
      tone(pitch(t,chord[0])-24,next,unit*3.3,.18,'sine',trackBus);
      for(const n of chord)tone(pitch(t,n)-12,next+.01,unit*3.6,.045,'sine',trackBus);
    }else if(p%2===1)tone(pitch(t,chord[(p>>1)%chord.length])+12,next,unit*.65,.025,'sine',trackBus);
    next+=unit;step=(step+1)%16;
  }
}
function unlock(){
  if(!ctx){
    const AudioCtor=window.AudioContext||(window as unknown as {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
    if(!AudioCtor)return;
    ctx=new AudioCtor();master=ctx.createGain();master.gain.value=.45;master.connect(ctx.destination);
    music=ctx.createGain();music.gain.value=enabled&&playing?1:0;music.connect(master);
    trackBus=ctx.createGain();trackBus.connect(music);
  }
  started=true;
  if(ctx.state==='suspended')void ctx.resume().catch(()=>{});
  if(playing&&enabled&&!timer)timer=setInterval(tick,100);
}
export function installSoundtrack(){
  if(initialized)return;
  themes=assetJson<Theme[]>('soundtrack.json');
  initialized=true;
  document.addEventListener('pointerdown',unlock,{passive:true});
  document.addEventListener('keydown',unlock);
  document.addEventListener('visibilitychange',()=>{
    if(!ctx||!started)return;
    if(document.hidden){if(timer)clearInterval(timer);timer=undefined;void ctx.suspend().catch(()=>{});}
    else unlock();
  });
}
export function musicEnabled(){return enabled;}
export function soundtrackAlbum(){
  return themes.map(t=>({name:t.name,file:t.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.wav'}));
}
function updateVolume(){
  if(music&&ctx)music.gain.setTargetAtTime(enabled&&playing?1:0,ctx.currentTime,.06);
  if((!enabled||!playing)&&timer){clearInterval(timer);timer=undefined;}
  if(enabled&&playing)unlock();
}
export function setMusicEnabled(value:boolean){
  enabled=value;
  void writeDurable('guardioes-music',value?'on':'off');
  updateVolume();
}
export function setSoundtrackPlaying(value:boolean){playing=value;updateVolume();}
export function setSoundtrackHabitat(index:number){
  const selected=mapping[index]??0;
  if(selected===theme)return;
  theme=selected;step=0;next=0;
  if(ctx&&music){
    const previous=trackBus,now=ctx.currentTime;
    trackBus=ctx.createGain();trackBus.gain.setValueAtTime(.0001,now);
    trackBus.gain.setTargetAtTime(1,now,.08);trackBus.connect(music);
    if(previous){previous.gain.setTargetAtTime(.0001,now,.06);setTimeout(()=>previous.disconnect(),500);}
  }
}
export function adventureCue(kind:'success'|'interact'|'level'){
  if(!ctx||!master)return;
  const notes=kind==='success'?[72,76,79]:kind==='level'?[67,72,76,79,84]:[67,72];
  notes.forEach((n,i)=>tone(n,ctx!.currentTime+.025+i*.085,.24,.13,'sine',master!));
}
