import {questions,habitats,heroes,vehicles} from './data';
import {MAX_LEVEL} from './levels.mjs';
import {threshold,award,finishTask,passLevelExam} from './progression.mjs';
import {readDurable,readLocal,writeDurable} from './storage';
export {threshold} from './progression.mjs';
export {blocked} from './physics.mjs';
export const SAVE_KEY='guardioes-v1';
export type Save={level:number,xp:number,hero:number,vehicle:number,habitat:number,credits:number,missions:number,started:number,nextMission:number,nextChallenge:number,exam:boolean,challenge:boolean,completedLevel:number,heroColor:number,vehicleColor:number,accessory:number,quality?:string,cutsceneSeen?:number};
export const fresh=(now=Date.now()):Save=>({level:1,xp:0,hero:0,vehicle:0,habitat:0,credits:0,missions:0,started:now,nextMission:now+1800000,nextChallenge:now+3600000,exam:false,challenge:false,completedLevel:0,heroColor:-1,vehicleColor:-1,accessory:0,quality:'modest',cutsceneSeen:0});
export function reward(s:Save,amount:number) {
  award(s,amount);
}
export function finishLevelTask(s:Save){finishTask(s);}
export function passExam(s:Save){
  passLevelExam(s);
}
export function tickEvents(s:Save,now:number){
  const events:string[]=[];
  if(now>=s.nextMission){events.push('missão');s.nextMission+= (Math.floor((now-s.nextMission)/1800000)+1)*1800000;}
  if(now>=s.nextChallenge){events.push('desafio');s.nextChallenge+=(Math.floor((now-s.nextChallenge)/3600000)+1)*3600000;}
  return events;
}
function coerceInt(n:unknown,fallback:number){
  const v=typeof n==='number'?n:typeof n==='string'?Number(n):NaN;
  return Number.isFinite(v)?Math.trunc(v):fallback;
}
function coerceTime(n:unknown,fallback:number){
  const v=typeof n==='number'?n:Number(n);
  return Number.isFinite(v)&&v>0?Math.trunc(v):fallback;
}
function normalize(raw:Record<string,unknown>):Save|null{
  const base=fresh();
  const s={...base,...raw} as Save;
  s.level=Math.max(1,Math.min(MAX_LEVEL,coerceInt(s.level,1)));
  s.xp=Math.max(0,Number.isFinite(Number(s.xp))?Number(s.xp):0);
  if(raw.completedLevel===undefined)s.completedLevel=s.exam?s.level:s.level-1;
  s.completedLevel=Math.max(0,Math.min(MAX_LEVEL,coerceInt(s.completedLevel,0)));
  s.hero=Math.max(0,Math.min(heroes.length-1,coerceInt(s.hero,0)));
  s.vehicle=Math.max(0,Math.min(vehicles.length-1,coerceInt(s.vehicle,0)));
  s.heroColor=validColor(s.heroColor);s.vehicleColor=validColor(s.vehicleColor);
  s.accessory=Math.max(0,Math.min(2,coerceInt(s.accessory,0)));
  s.habitat=Math.max(0,Math.min(habitats.length-1,coerceInt(s.habitat,0)));
  s.credits=Math.max(0,coerceInt(s.credits,0));
  s.missions=Math.max(0,coerceInt(s.missions,0));
  s.started=coerceTime(s.started,base.started);
  s.nextMission=coerceTime(s.nextMission,base.nextMission);
  s.nextChallenge=coerceTime(s.nextChallenge,base.nextChallenge);
  s.cutsceneSeen=Math.max(0,Math.min(MAX_LEVEL,coerceInt(s.cutsceneSeen??0,0)));
  s.quality=s.quality==='heavy'?'heavy':'modest';
  s.exam=!!s.exam;s.challenge=!!s.challenge;
  return s;
}
function parseSave(text:string|null):Save|null{
  if(!text)return null;
  try{
    const raw=JSON.parse(text);
    if(!raw||typeof raw!=='object')return null;
    return normalize(raw as Record<string,unknown>);
  }catch{return null;}
}
export function load():Save{
  return parseSave(readLocal(SAVE_KEY))||fresh();
}
/** Hidrata progresso a partir de IndexedDB/Preferences se o localStorage estiver vazio. */
export async function hydrateSave():Promise<Save>{
  const fromDurable=parseSave(await readDurable(SAVE_KEY));
  if(fromDurable){
    await writeDurable(SAVE_KEY,JSON.stringify(fromDurable));
    return fromDurable;
  }
  return fresh();
}
export function save(s:Save){
  try{void writeDurable(SAVE_KEY,JSON.stringify(s));}catch{/* storage may be disabled */}
}
/** Aguarda a gravação durável (IndexedDB/Preferences) antes de encerrar o aplicativo. */
export async function saveNow(s:Save):Promise<void>{
  try{
    const text=JSON.stringify(s);
    await Promise.race([
      writeDurable(SAVE_KEY,text),
      new Promise<void>(resolve=>setTimeout(resolve,800))
    ]);
  }catch{/* storage may be disabled */}
}
function validColor(n:number){return Number.isInteger(n)&&n>=0&&n<=0xffffff?n:-1;}
export function questionFor(n:number){
  const index=Math.abs(Math.floor(n));
  return questions[(index+Math.floor(index/5))%questions.length];
}
