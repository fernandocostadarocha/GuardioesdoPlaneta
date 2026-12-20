import {installedPacks,assetJson,type Expansion} from './downloads';
import {readLocal,writeDurable} from './storage';
type Progress={completed:string[],paint:string};
function load():Progress{
  try{const p=JSON.parse(readLocal('guardioes-expeditions')||'{}');
    return {completed:Array.isArray(p.completed)?p.completed:[],paint:typeof p.paint==='string'?p.paint:''};
  }catch{return {completed:[],paint:''};}
}
const progress=load();
const persist=()=>{try{writeDurable('guardioes-expeditions',JSON.stringify(progress));}catch{}};
export const expansions=()=>installedPacks().map(p=>assetJson<Expansion>(p.id+'.json'));
export const completed=(id:string)=>progress.completed.includes(id);
export function finishExpansion(id:string){if(!completed(id)){progress.completed.push(id);persist();return true;}return false;}
export function selectPaint(id:string){if(completed(id)&&expansions().some(p=>p.id===id)){progress.paint=id;persist();}}
export function paintColor(){return expansions().find(p=>p.id===progress.paint&&completed(p.id))?.color;}
export function clearPaint(){progress.paint='';persist();}
