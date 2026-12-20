/** Cutscene a cada 4 níveis concluídos (4, 8, 12…). */
export function shouldPlayLevelCutscene(completedLevel,seenThrough=0){
  const level=Math.floor(Number(completedLevel)||0);
  const seen=Math.floor(Number(seenThrough)||0);
  if(level<=0||level%4!==0)return false;
  return seen<level;
}
export function cutsceneIndex(completedLevel){
  return Math.max(0,Math.floor(completedLevel/4)-1);
}
