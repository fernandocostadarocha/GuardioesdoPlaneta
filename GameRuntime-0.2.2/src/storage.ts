/** Persistência local durável: localStorage + IndexedDB (pacotes e progresso) + Preferences nativo quando existir. */
const DB_NAME='guardioes-planeta';
const DB_VERSION=2;
const STORE='kv';
const PACK_STORE='packs';
type CapPrefs={get:(o:{key:string})=>Promise<{value?:string|null}>;set:(o:{key:string;value:string})=>Promise<void>};
let dbPromise:Promise<IDBDatabase>|null=null;
let prefs:CapPrefs|null|undefined;

function openDb(){
  if(dbPromise)return dbPromise;
  if(!('indexedDB' in globalThis)){dbPromise=Promise.reject(new Error('IndexedDB indisponível'));return dbPromise;}
  const pending=new Promise<IDBDatabase>((resolve,reject)=>{
    const req=indexedDB.open(DB_NAME,DB_VERSION);
    req.onupgradeneeded=()=>{
      const db=req.result;
      if(!db.objectStoreNames.contains(STORE))db.createObjectStore(STORE);
      if(!db.objectStoreNames.contains(PACK_STORE))db.createObjectStore(PACK_STORE);
    };
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error||new Error('Falha ao abrir IndexedDB'));
    req.onblocked=()=>reject(new Error('IndexedDB bloqueado'));
  });
  dbPromise=pending;
  pending.catch(()=>{if(dbPromise===pending)dbPromise=null;});
  return pending;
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
    return true;
  }catch{return false;}
}

function toBytes(value:unknown):Uint8Array|null{
  if(value instanceof Uint8Array)return value;
  if(value instanceof ArrayBuffer)return new Uint8Array(value);
  if(ArrayBuffer.isView(value))return new Uint8Array(value.buffer,value.byteOffset,value.byteLength);
  return null;
}

/** Lê um arquivo de pacote persistido no armazenamento durável do dispositivo. */
export async function readPack(key:string):Promise<Uint8Array|null>{
  try{
    const db=await openDb();
    const value=await new Promise<unknown>((resolve,reject)=>{
      const tx=db.transaction(PACK_STORE,'readonly');
      const req=tx.objectStore(PACK_STORE).get(key);
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(req.error);
    });
    const bytes=toBytes(value);
    return bytes?bytes.slice():null;
  }catch{return null;}
}

/** Grava um arquivo de pacote no armazenamento durável (IndexedDB). */
export async function writePack(key:string,bytes:Uint8Array):Promise<boolean>{
  try{
    const db=await openDb();
    await new Promise<void>((resolve,reject)=>{
      const tx=db.transaction(PACK_STORE,'readwrite');
      tx.objectStore(PACK_STORE).put(new Uint8Array(bytes),key);
      tx.oncomplete=()=>resolve();
      tx.onerror=()=>reject(tx.error);
    });
    return true;
  }catch{return false;}
}

/** Remove pacotes antigos que não pertencem mais ao catálogo atual. */
export async function prunePacks(keepKeys:Iterable<string>):Promise<number>{
  try{
    const keep=new Set(keepKeys);
    const db=await openDb();
    return await new Promise<number>((resolve,reject)=>{
      const tx=db.transaction(PACK_STORE,'readwrite');
      const store=tx.objectStore(PACK_STORE);
      const req=store.getAllKeys();
      let removed=0;
      req.onsuccess=()=>{
        for(const key of req.result){
          if(typeof key==='string'&&!keep.has(key)){store.delete(key);removed++;}
        }
      };
      req.onerror=()=>reject(req.error);
      tx.oncomplete=()=>resolve(removed);
      tx.onerror=()=>reject(tx.error);
    });
  }catch{return 0;}
}

async function nativePrefs(){
  if(prefs!==undefined)return prefs;
  prefs=null;
  try{
    const cap=(window as Window&{Capacitor?:{isNativePlatform?:()=>boolean;Plugins?:{Preferences?:CapPrefs}}}).Capacitor;
    if(cap?.Plugins?.Preferences)prefs=cap.Plugins.Preferences;
  }catch{prefs=null;}
  return prefs;
}

export function readLocal(key:string):string|null{
  try{return localStorage.getItem(key);}catch{return null;}
}

export function writeLocal(key:string,value:string){
  try{localStorage.setItem(key,value);return true;}catch{return false;}
}

/** Grava de forma síncrona no localStorage e agenda espelhos duráveis (IndexedDB/Preferences). */
export async function writeDurable(key:string,value:string):Promise<void>{
  writeLocal(key,value);
  const prefsTask=nativePrefs().then(p=>p?.set({key,value})).catch(()=>{});
  await Promise.allSettled([idbSet(key,value),prefsTask]);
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

/** Hidrata uma chave local a partir do armazenamento durável quando necessário. */
export async function hydrateDurable(key:string):Promise<string|null>{
  const local=readLocal(key);
  if(local!=null&&local!=='')return local;
  return readDurable(key);
}

export async function requestPersistentStorage(){
  try{
    if(!navigator.storage?.persist)return false;
    if(await navigator.storage.persisted())return true;
    return await navigator.storage.persist();
  }catch{return false;}
}
