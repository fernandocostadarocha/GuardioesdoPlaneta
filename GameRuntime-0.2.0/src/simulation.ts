import {questions,habitats} from './data';
export {blocked} from './physics.mjs';
export type Save={level:number,xp:number,hero:number,vehicle:number,habitat:number,credits:number,missions:number,started:number,nextMission:number,nextChallenge:number,exam:boolean,challenge:boolean};
export const fresh=(now=Date.now()):Save=>({level:1,xp:0,hero:0,vehicle:0,habitat:0,credits:0,missions:0,started:now,nextMission:now+1800000,nextChallenge:now+3600000,exam:false,challenge:false});
export const threshold=(level:number)=>100+level*20;
export function reward(s:Save,amount:number) {
  s.xp+=amount;
  while(s.level<100 && s.xp>=threshold(s.level)){
    if(s.level%5===0){s.exam=true;s.xp=threshold(s.level);break;}
    s.xp-=threshold(s.level);s.level++;
  }
  if(s.level>=100) s.xp=Math.min(s.xp,threshold(100));
  s.credits+=Math.round(amount/5);
}
export function passExam(s:Save){
  if(!s.exam||s.level>=100)return;
  s.xp=Math.max(0,s.xp-threshold(s.level));s.level++;s.exam=false;
}
export function tickEvents(s:Save,now:number){
  const events:string[]=[];
  if(now>=s.nextMission){events.push('missão');s.nextMission+= (Math.floor((now-s.nextMission)/1800000)+1)*1800000;}
  if(now>=s.nextChallenge){events.push('desafio');s.nextChallenge+=(Math.floor((now-s.nextChallenge)/3600000)+1)*3600000;}
  return events;
}
export function load():Save{
  try{
    const raw=JSON.parse(localStorage.getItem('guardioes-v1')||'null');
    if(!raw || typeof raw!=='object') return fresh();
    const s={...fresh(),...raw} as Save;
    if(!Number.isInteger(s.level)||s.level<1||s.level>100||!Number.isFinite(s.xp)||s.xp<0) return fresh();
    s.hero=Math.max(0,Math.min(4,Math.floor(s.hero)||0));s.vehicle=Math.max(0,Math.min(3,Math.floor(s.vehicle)||0));
    s.habitat=Math.max(0,Math.min(habitats.length-1,Math.floor(s.habitat)||0));return s;
  }catch{return fresh();}
}
export function save(s:Save){try{localStorage.setItem('guardioes-v1',JSON.stringify(s));}catch{/* storage may be disabled */}}
export function questionFor(n:number){return questions[Math.abs(n)%questions.length];}
