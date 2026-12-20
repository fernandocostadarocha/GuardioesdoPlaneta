import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

// Gera um módulo WebAssembly mínimo de bootstrap a partir da versão do jogo.
// Exporta: memory, game_version() -> i32 (minor<<8|patch) e ready() -> i32 (1).
function uleb(n){
  const out=[];
  do{let b=n&0x7f;n>>>=7;if(n)b|=0x80;out.push(b);}while(n);
  return Buffer.from(out);
}
function sleb(n){
  const out=[];
  let more=true;
  while(more){
    let b=n&0x7f;n>>=7;
    const sign=b&0x40;
    if((n===0&&!sign)||(n===-1&&sign))more=false;else b|=0x80;
    out.push(b);
  }
  return Buffer.from(out);
}
function section(id,payload){
  return Buffer.concat([Buffer.from([id]),uleb(payload.length),payload]);
}
function str(s){
  const b=Buffer.from(s,'utf8');
  return Buffer.concat([uleb(b.length),b]);
}

export function makeBootstrapWasm(version='0.2.2'){
  const m=/^(\d+)\.(\d+)\.(\d+)$/.exec(version);
  if(!m)throw Error('Versão inválida para Wasm: '+version);
  const versionNumber=(Number(m[2])<<8)|Number(m[3]);
  const types=Buffer.concat([Buffer.from([2]),Buffer.from([0x60,0,1,0x7f]),Buffer.from([0x60,0,1,0x7f])]);
  const functions=Buffer.from([2,0,0]);
  const memory=Buffer.from([1,0,1]);
  const exportPayload=Buffer.concat([
    Buffer.from([3]),
    str('memory'),Buffer.from([0x02,0]),
    str('game_version'),Buffer.from([0x00,0]),
    str('ready'),Buffer.from([0x00,1])
  ]);
  const body0=Buffer.concat([Buffer.from([0]),Buffer.from([0x41]),sleb(versionNumber),Buffer.from([0x0b])]);
  const body1=Buffer.from([0,0x41,1,0x0b]);
  const code=Buffer.concat([Buffer.from([2]),uleb(body0.length),body0,uleb(body1.length),body1]);
  const module=Buffer.concat([
    Buffer.from([0x00,0x61,0x73,0x6d,0x01,0x00,0x00,0x00]),
    section(1,types),
    section(3,functions),
    section(5,memory),
    section(7,exportPayload),
    section(10,code)
  ]);
  return {bytes:module,versionNumber};
}

export async function buildWasm(outputPath,version='0.2.2'){
  if(!version){
    const source=await readFile(resolve('src/version.ts'),'utf8');
    version=/APP_VERSION='([^']+)'/.exec(source)?.[1]||'0.2.2';
  }
  const {bytes,versionNumber}=makeBootstrapWasm(version);
  const target=resolve(outputPath);
  await mkdir(dirname(target),{recursive:true});
  await writeFile(target,bytes);
  return {bytes,target,versionNumber};
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const out=process.argv[2]||resolve('public/wasm/guardioes-bootstrap.wasm');
  const {target,versionNumber,bytes}=await buildWasm(out);
  console.log(`Wasm de bootstrap gerado em ${target} (${bytes.length} bytes, versão ${versionNumber})`);
}
