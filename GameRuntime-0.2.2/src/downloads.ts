import {readDurable,readPack,writeDurable,writePack} from './storage';
export type PackFile={path:string,bytes:number,sha256:string};
export type PackInfo={id:string,title:string,destination:number,files:PackFile[]};
export type Manifest={version:number,required:PackFile[],packs:PackInfo[]};
export type Expansion={id:string,destination:number,title:string,color:number,caption:string,question:string,answers:string[],correct:number};
export type DownloadSource='storage'|'network'|'embedded';
export type DownloadStats={fromStorage:number;downloaded:number;embedded:number};
declare global {
  interface Window {__OFFLINE_PACK__?:Record<string,string>}
}
const contents=new Map<string,Uint8Array>();
const urls=new Map<string,string>();
const MANIFEST_KEY='guardioes-pack-manifest';
const PACK_PREFIX='pack:';
let selected:PackInfo[]=[];
export const installedPacks=()=>selected;
export function setInstalled(packs:PackInfo[]){selected=packs;}
export function packKey(f:PackFile){return PACK_PREFIX+f.path+':'+f.sha256;}
export function assetUrl(path:string){
  if(!urls.has(path)){
    const bytes=contents.get(path);if(!bytes)throw Error('Recurso não instalado: '+path);
    const ext=path.split('.').pop(),type=ext==='mp4'?'video/mp4':ext==='svg'?'image/svg+xml':ext==='wav'?'audio/wav':ext==='png'?'image/png':'application/json';
    urls.set(path,URL.createObjectURL(new Blob([new Uint8Array(bytes)],{type})));
  }
  return urls.get(path)!;
}
export function assetJson<T>(path:string):T{
  const bytes=contents.get(path);if(!bytes)throw Error('Recurso não instalado: '+path);
  return JSON.parse(new TextDecoder().decode(bytes)) as T;
}
const base=()=>{
  const value=import.meta.env.VITE_PACK_BASE_URL||'./expedition-pack/';
  return new URL(value.endsWith('/')?value:value+'/',document.baseURI);
};
async function cacheStore(){
  try{return 'caches' in window?await caches.open('guardioes-packs-v1'):null;}catch{return null;}
}
function decode(s:string){return Uint8Array.from(atob(s),c=>c.charCodeAt(0));}
async function digest(bytes:Uint8Array):Promise<string|null>{
  if(!globalThis.crypto?.subtle)return null;
  try{
    const hash=await crypto.subtle.digest('SHA-256',new Uint8Array(bytes));
    return Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('');
  }catch{return null;}
}
async function validFile(f:PackFile,bytes:Uint8Array){
  if(bytes.byteLength!==f.bytes)return false;
  const sha=await digest(bytes);
  return sha==null||sha===f.sha256;
}
export async function manifest():Promise<Manifest>{
  const offline=window.__OFFLINE_PACK__?.['manifest.json'];
  if(offline){
    try{return JSON.parse(new TextDecoder().decode(decode(offline))) as Manifest;}catch{/* ignore */}
  }
  const url=new URL('manifest.json',base()).href,cache=await cacheStore();
  try{
    const r=await fetch(url,{cache:'no-cache'});if(!r.ok)throw Error('Falha ao consultar o catálogo.');
    const text=await r.text();
    const parsed=JSON.parse(text) as Manifest;
    if(cache)await cache.put(url,new Response(text,{headers:{'Content-Type':'application/json'}})).catch(()=>{});
    await writeDurable(MANIFEST_KEY,text);
    return parsed;
  }catch(err){
    const cached=await cache?.match(url);
    if(cached){try{return JSON.parse(await cached.text()) as Manifest;}catch{/* ignore */}}
    const stored=await readDurable(MANIFEST_KEY);
    if(stored){try{return JSON.parse(stored) as Manifest;}catch{/* ignore */}}
    throw err;
  }
}
export async function download(
  files:PackFile[],
  progress:(n:number,total:number,source?:DownloadSource)=>void
):Promise<DownloadStats>{
  const cache=await cacheStore();let done=0;const total=files.reduce((n,f)=>n+f.bytes,0);
  const stats:DownloadStats={fromStorage:0,downloaded:0,embedded:0};
  progress(0,total);
  for(const f of files){
    let bytes:Uint8Array|undefined;
    let source:DownloadSource='storage';
    const key=packKey(f);
    const stored=await readPack(key);
    if(stored&&await validFile(f,stored))bytes=stored;
    if(!bytes){
      const embedded=window.__OFFLINE_PACK__?.[f.path];
      if(embedded){
        const decoded=decode(embedded);
        if(await validFile(f,decoded)){bytes=decoded;source='embedded';}
      }
    }
    if(!bytes){
      const url=new URL(f.path,base()).href;
      const cacheKey=url+'?v='+f.sha256;
      const read=async(res:Response)=>{
        if(!res.ok)throw Error('Falha ao baixar '+f.path);
        const data=new Uint8Array(await res.arrayBuffer());
        if(data.byteLength!==f.bytes)throw Error('Arquivo incompleto: '+f.path);
        return data;
      };
      let fetched:Uint8Array|null=null;
      const cached=await cache?.match(cacheKey);
      if(cached){
        try{
          const data=await read(cached);
          if(await validFile(f,data))fetched=data;
          else await cache?.delete(cacheKey).catch(()=>false);
        }catch{await cache?.delete(cacheKey).catch(()=>false);}
      }
      if(!fetched){
        const res=await fetch(url,{cache:'no-cache'});
        const copy=res.clone();
        const data=await read(res);
        if(!(await validFile(f,data)))throw Error('Arquivo inválido: '+f.path);
        fetched=data;
        if(cache)await cache.put(cacheKey,copy).catch(()=>{});
      }
      bytes=fetched;source='network';
    }
    if(!bytes||bytes.byteLength!==f.bytes)throw Error('Arquivo incompleto: '+f.path);
    if(source!=='storage')await writePack(key,bytes);
    if(source==='storage')stats.fromStorage++;
    else if(source==='embedded')stats.embedded++;
    else stats.downloaded++;
    contents.set(f.path,bytes);done+=f.bytes;progress(done,total,source);
  }
  return stats;
}
