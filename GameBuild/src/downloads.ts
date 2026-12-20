export type PackFile={path:string,bytes:number,sha256:string};
export type PackInfo={id:string,title:string,destination:number,files:PackFile[]};
export type Manifest={version:number,required:PackFile[],packs:PackInfo[]};
export type Expansion={id:string,destination:number,title:string,color:number,caption:string,question:string,answers:string[],correct:number};
declare global {
  interface Window {__OFFLINE_PACK__?:Record<string,string>}
}
const contents=new Map<string,Uint8Array>();
const urls=new Map<string,string>();
const bundledUrls=import.meta.glob<string>('./generated-pack/*',{query:'?url',import:'default',eager:true});
const bundledCatalog=import.meta.glob<Manifest>('./generated-pack/manifest.json',{import:'default',eager:true});
const embeddedCatalog=import.meta.glob<Record<string,string>>('./generated-pack/embedded.json',{import:'default',eager:true});
let selected:PackInfo[]=[];
export const installedPacks=()=>selected;
export function setInstalled(packs:PackInfo[]){selected=packs;}
export function assetUrl(path:string){
  if(!urls.has(path)){
    const bytes=contents.get(path);if(!bytes)throw Error('Recurso não instalado: '+path);
    const ext=path.split('.').pop(),type=ext==='mp4'?'video/mp4':ext==='svg'?'image/svg+xml':'application/json';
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
export async function manifest():Promise<Manifest>{
  if(window.__OFFLINE_PACK__?.['manifest.json'])return JSON.parse(new TextDecoder().decode(decode(window.__OFFLINE_PACK__['manifest.json'])));
  const url=new URL('manifest.json',base()).href,cache=await cacheStore();
  try{
    const r=await fetch(url,{cache:'no-cache'});if(!r.ok)throw Error('Falha ao consultar o catálogo.');
    if(cache)await cache.put(url,r.clone()).catch(()=>{});
    return await r.json() as Manifest;
  }catch(err){
    const cached=await cache?.match(url);
    if(cached){try{return await cached.json() as Manifest;}catch{}}
    const bundled=bundledCatalog['./generated-pack/manifest.json'];
    if(bundled)return bundled;
    throw err;
  }
}
export async function download(files:PackFile[],progress:(n:number,total:number)=>void){
  const cache=await cacheStore();let done=0,total=files.reduce((n,f)=>n+f.bytes,0);
  progress(0,total);
  for(const f of files){
    let bytes:Uint8Array|undefined;
    const embedded=window.__OFFLINE_PACK__?.[f.path];
    if(embedded)bytes=decode(embedded);
    else{
      const url=new URL(f.path,base()).href;
      const cacheKey=url+'?v='+f.sha256;
      const read=async(res:Response)=>{
        if(!res.ok)throw Error('Falha ao baixar '+f.path);
        const data=new Uint8Array(await res.arrayBuffer());
        if(data.byteLength!==f.bytes)throw Error('Arquivo incompleto: '+f.path);
        return data;
      };
      try{
        const cached=await cache?.match(cacheKey);
        if(cached){try{bytes=await read(cached);}catch{await cache?.delete(cacheKey);}}
        if(!bytes){
          const res=await fetch(url,{cache:'no-cache'});
          const copy=res.clone();
          bytes=await read(res);
          if(cache)await cache.put(cacheKey,copy).catch(()=>{});
        }
      }catch{
        const embeddedFallback=embeddedCatalog['./generated-pack/embedded.json']?.[f.path];
        if(embeddedFallback)bytes=decode(embeddedFallback);
        else {
          const fallback=bundledUrls['./generated-pack/'+f.path];
          if(!fallback)throw Error('Recurso indisponível: '+f.path);
          bytes=await read(await fetch(fallback));
        }
      }
    }
    if(!bytes||bytes.byteLength!==f.bytes)throw Error('Arquivo incompleto: '+f.path);
    if(globalThis.crypto?.subtle){
      const digest=async(data:Uint8Array)=>{
        const hash=await crypto.subtle.digest('SHA-256',new Uint8Array(data));
        return Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('');
      };
      if(await digest(bytes)!==f.sha256){
        const fallback=embeddedCatalog['./generated-pack/embedded.json']?.[f.path];
        if(!fallback)throw Error('Arquivo inválido: '+f.path);
        bytes=decode(fallback);
        if(await digest(bytes)!==f.sha256)throw Error('Arquivo de reserva inválido: '+f.path);
        const key=new URL(f.path,base()).href+'?v='+f.sha256;
        await cache?.delete(key).catch(()=>false);
      }
    }
    contents.set(f.path,bytes);done+=f.bytes;progress(done,total);
  }
}
