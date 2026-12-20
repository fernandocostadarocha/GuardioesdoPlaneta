import {readdir,readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,relative} from 'node:path';
import {deflateRawSync} from 'node:zlib';
const root=resolve('build/pages'),out=resolve('release/guardioes-github-pages.zip'),entries=[];
async function walk(dir){
  for(const item of await readdir(dir,{withFileTypes:true})){
    const p=join(dir,item.name);
    if(item.isDirectory())await walk(p);else entries.push(p);
  }
}
function join(a,b){return resolve(a,b);}
await walk(root);
const table=Array.from({length:256},(_,n)=>{let c=n;for(let i=0;i<8;i++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
function crc(data){let c=0xffffffff;for(const b of data)c=table[(c^b)&255]^c>>>8;return (c^0xffffffff)>>>0;}
const local=[],central=[];let offset=0;
for(const p of entries){
  const name=Buffer.from(relative(root,p).replaceAll('\\','/'));const data=await readFile(p);const zip=deflateRawSync(data);const sum=crc(data);
  const h=Buffer.alloc(30);h.writeUInt32LE(0x04034b50);h.writeUInt16LE(20,4);h.writeUInt16LE(0x800,6);h.writeUInt16LE(8,8);h.writeUInt16LE(33,12);h.writeUInt32LE(sum,14);h.writeUInt32LE(zip.length,18);h.writeUInt32LE(data.length,22);h.writeUInt16LE(name.length,26);
  const c=Buffer.alloc(46);c.writeUInt32LE(0x02014b50);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt16LE(0x800,8);c.writeUInt16LE(8,10);c.writeUInt16LE(33,14);c.writeUInt32LE(sum,16);c.writeUInt32LE(zip.length,20);c.writeUInt32LE(data.length,24);c.writeUInt16LE(name.length,28);c.writeUInt32LE(offset,42);
  local.push(h,name,zip);central.push(c,name);offset+=h.length+name.length+zip.length;
}
const directory=Buffer.concat(central);const end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50);end.writeUInt16LE(entries.length,8);end.writeUInt16LE(entries.length,10);end.writeUInt32LE(directory.length,12);end.writeUInt32LE(offset,16);
await mkdir(resolve('release'),{recursive:true});await writeFile(out,Buffer.concat([...local,directory,end]));
console.log('Zip do site criado em '+out);
