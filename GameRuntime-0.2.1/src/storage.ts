/** Persistência local durável: localStorage + IndexedDB (e Preferences nativo quando existir). */
const DB_NAME='guardioes-planeta';
const DB_VERSION=1;
const STORE='kv';
type CapPrefs={get:(o:{key:string})=>Promise<{value?:string|null}>;set:(o:{key:string;value:string})=>Promise<void>};
let dbPromise:Promise<IDBDatabase>|null=null;
let prefs:CapPrefs|null|undefined;

function openDb(){
  if(dbPromise)return dbPromise;
  if(!('indexedDB' in globalThis)){dbPromise=Promise.reject(new Error('IndexedDB indisponível'));return dbPromise;}
  dbPromise=new Promise((resolve,reject)=>{
    const req=indexedDB.open(DB_NAME,DB_VERSION);
    req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains(STORE))db.createObjectStore(STORE);};
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error||new Error('Falha ao abrir IndexedDB'));
  });
  return dbPromise;
}

async function idbGet(key:string):Promise<string|null>{
  try{
    const db=await openDb();
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,'readonly');
      const req=tx.objectStore(STORE).get(key);
      req.onsuccess=()=>resolve(typeof req.result==='string'?req.result:req.result==null?null:String(req.result));
      req.onerror=()=>reject(req.error);
    });
  }catch{return null;}
}

async function idbSet(key:string,value:string){
  try{
    const db=await openDb();
    await new Promise<void>((resolve,reject)=>{
      const tx=db.transaction(STORE,'readwrite');
      tx.objectStore(STORE).put(value,key);
      tx.oncomplete=()=>resolve();
      tx.onerror=()=>reject(tx.error);
    });
  }catch{/* IndexedDB pode falhar em modo privado */}
}

async function nativePrefs(){
  if(prefs!==undefined)return prefs;
  prefs=null;
  try{
    const cap=(window as Window&{Capacitor?:{isNativePlatform?:()=>boolean;Plugins?:{Preferences?:CapPrefs}}}).Capacitor;
    if(cap?.isNativePlatform?.()&&cap.Plugins?.Preferences)prefs=cap.Plugins.Preferences;
    else{
      const mod=await import(/* @vite-ignore */'@capacitor/preferences').catch(()=>null) as {Preferences?:CapPrefs}|null;
      if(mod?.Preferences)prefs=mod.Preferences;
    }
  }catch{prefs=null;}
  return prefs;
}

export function readLocal(key:string):string|null{
  try{return localStorage.getItem(key);}catch{return null;}
}

export function writeLocal(key:string,value:string){
  try{localStorage.setItem(key,value);return true;}catch{return false;}
}

/** Grava de forma síncrona no localStorage e agenda espelhos duráveis. */
export function writeDurable(key:string,value:string){
  writeLocal(key,value);
  void idbSet(key,value);
  void nativePrefs().then(p=>p?.set({key,value}).catch(()=>{}));
}

/** Lê localStorage; se vazio/inválido, tenta IndexedDB e Preferences. */
export async function readDurable(key:string):Promise<string|null>{
  const local=readLocal(key);
  if(local!=null&&local!=='')return local;
  const fromIdb=await idbGet(key);
  if(fromIdb!=null&&fromIdb!==''){
    writeLocal(key,fromIdb);
    return fromIdb;
  }
  try{
    const p=await nativePrefs();
    const native=p?await p.get({key}):null;
    const value=native?.value??null;
    if(value!=null&&value!==''){
      writeLocal(key,value);
      void idbSet(key,value);
      return value;
    }
  }catch{/* ignore */}
  return null;
}

export async function requestPersistentStorage(){
  try{
    if(!navigator.storage?.persist)return false;
    if(await navigator.storage.persisted())return true;
    return await navigator.storage.persist();
  }catch{return false;}
}
