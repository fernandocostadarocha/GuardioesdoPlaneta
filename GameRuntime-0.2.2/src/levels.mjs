export const MAX_LEVEL=200;
const actions=['Resgate','Medição','Passagem','Amostragem','Navegação'];
const subjects=['inicial','de precisão','de campo','de longa rota'];
const modes=[[0,6,2,8],[5,3,7,9],[4,0,8,5],[1,9,6,2],[4,8,3,0]];
const oldMaps=[0,1,2,3,4,5,6,7,8,9,10,11];
const newMaps=[12,13,14,15,4,6,11,8,13,14];
export const levels=Array.from({length:MAX_LEVEL},(_,i)=>{
  const band=Math.floor(i/20),slot=i%20,kind=slot%5;
  const destination=i<100?oldMaps[(band*3+slot)%oldMaps.length]:newMaps[(band-5)*2+slot%2];
  const siteKind=kind===0?'resgate':kind===2?'barreira':'sensor';
  const site=siteKind==='resgate'?1:siteKind==='barreira'?2:0;
  return {level:i+1,title:`${actions[kind]} ${subjects[Math.floor(slot/5)]} · setor ${band+1}`,
    destination,site,siteKind,mode:modes[kind][(Math.floor(slot/5)+band)%4]};
});
export function levelPlan(level){return levels[Math.max(0,Math.min(MAX_LEVEL-1,level-1))];}
