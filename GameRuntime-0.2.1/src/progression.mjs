import {MAX_LEVEL} from './levels.mjs';
export const threshold=level=>100+level*20;
export function award(state,amount){
  state.xp=Math.min(threshold(state.level),state.xp+Math.max(0,amount));
  if(state.level<MAX_LEVEL&&state.xp>=threshold(state.level)&&state.completedLevel>=state.level){
    if(state.level%5===0)state.exam=true;
    else {state.level++;state.xp=0;}
  }
  state.credits+=Math.round(Math.max(0,amount)/5);
}
export function finishTask(state){state.completedLevel=Math.max(state.completedLevel,state.level);}
export function passLevelExam(state){
  if(!state.exam||state.level>=MAX_LEVEL||state.completedLevel<state.level)return;
  state.xp=0;state.level++;state.exam=false;
}
