import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises';
import {gzipSync,deflateRawSync} from 'node:zlib';
import {resolve} from 'node:path';

// Browser-based desktop packages use the offline HTML application.
const html=await readFile(resolve('dist/guardioes-portatil.html'));
const icon=await readFile(resolve('content/icon.png'));
const shortcuts=await readFile(resolve('desktop/linux-shortcuts.sh'));
const out=resolve('release');
await mkdir(out,{recursive:true});
const file=(name,data,mode=0o644)=>({name,data:Buffer.isBuffer(data)?data:Buffer.from(data),mode});

function tar(files){
  const parts=[];
  for(const f of files){
    const h=Buffer.alloc(512);
    const put=(s,pos,len)=>h.write(s,pos,len,'ascii');
    const oct=(n,len)=>n.toString(8).padStart(len-1,'0')+'\0';
    if(Buffer.byteLength(f.name)>100)throw Error('Nome muito longo');
    put(f.name,0,100);put(oct(f.mode,8),100,8);put(oct(0,8),108,8);put(oct(0,8),116,8);
    put(oct(f.data.length,12),124,12);put(oct(0,12),136,12);put('        ',148,8);
    put('0',156,1);put('ustar\0',257,6);put('00',263,2);
    const sum=h.reduce((a,b)=>a+b,0);put(sum.toString(8).padStart(6,'0')+'\0 ',148,8);
    parts.push(h,f.data,Buffer.alloc((512-f.data.length%512)%512));
  }
  return Buffer.concat([...parts,Buffer.alloc(1024)]);
}
function ar(name,data){
  const header=(name+'/').padEnd(16)+'0'.padEnd(12)+'0'.padEnd(6)+'0'.padEnd(6)+'100644'.padEnd(8)+String(data.length).padEnd(10)+'\x60\n';
  return Buffer.concat([Buffer.from(header),data,Buffer.alloc(data.length%2,10)]);
}
const control=file('./control','Package: guardioes-do-planeta\nVersion: 0.2.2\nArchitecture: all\nMaintainer: Fernando da Rocha da Costa <https://github.com/fernandocostadarocha>\nDepends: xdg-utils\nDescription: Aventura educativa 3D no navegador\n');
const debData=[
  file('./opt/guardioes-do-planeta/guardioes-portatil.html',html),
  file('./usr/bin/guardioes-do-planeta','#!/bin/sh\nexec xdg-open /opt/guardioes-do-planeta/guardioes-portatil.html\n',0o755),
  file('./usr/bin/guardioes-criar-atalho',shortcuts,0o755),
  file('./usr/share/applications/guardioes-do-planeta.desktop','[Desktop Entry]\nType=Application\nName=Guardiões do Planeta\nExec=guardioes-do-planeta\nIcon=guardioes-do-planeta\nCategories=Education;Game;\n'),
  file('./usr/share/icons/hicolor/512x512/apps/guardioes-do-planeta.png',icon)
];
const album=resolve('dist/soundtrack');
const tracks=(await readdir(album)).filter(n=>n.endsWith('.wav'));
for(const name of tracks){
  debData.push(file('./opt/guardioes-do-planeta/soundtrack/'+name,await readFile(resolve(album,name))));
}
await writeFile(resolve(out,'guardioes-linux-browser.deb'),Buffer.concat([
  Buffer.from('!<arch>\n'),ar('debian-binary',Buffer.from('2.0\n')),
  ar('control.tar.gz',gzipSync(tar([control]))),ar('data.tar.gz',gzipSync(tar(debData)))
]));

const mac=[
  file('Guardiões do Planeta.app/Contents/Info.plist','<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0"><dict><key>CFBundleName</key><string>Guardiões do Planeta</string><key>CFBundleIdentifier</key><string>com.guardioes.planeta.browser</string><key>CFBundleVersion</key><string>1</string><key>CFBundlePackageType</key><string>APPL</string><key>CFBundleExecutable</key><string>launch</string></dict></plist>'),
  file('Guardiões do Planeta.app/Contents/MacOS/launch','#!/bin/sh\nexec /usr/bin/open "$(dirname "$0")/../Resources/guardioes-portatil.html"\n',0o755),
  file('Guardiões do Planeta.app/Contents/Resources/guardioes-portatil.html',html)
];
for(const name of tracks){
  mac.push(file('Guardiões do Planeta.app/Contents/Resources/soundtrack/'+name,await readFile(resolve(album,name))));
}
const table=Array.from({length:256},(_,n)=>{let c=n;for(let i=0;i<8;i++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
function crc(data){let c=0xffffffff;for(const b of data)c=table[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
const local=[],central=[];let offset=0;
for(const f of mac){
  const name=Buffer.from(f.name),zip=deflateRawSync(f.data),sum=crc(f.data);
  const h=Buffer.alloc(30);h.writeUInt32LE(0x04034b50);h.writeUInt16LE(20,4);h.writeUInt16LE(0x800,6);
  h.writeUInt16LE(8,8);h.writeUInt16LE(33,12);h.writeUInt32LE(sum,14);h.writeUInt32LE(zip.length,18);
  h.writeUInt32LE(f.data.length,22);h.writeUInt16LE(name.length,26);
  const c=Buffer.alloc(46);c.writeUInt32LE(0x02014b50);c.writeUInt16LE(0x0314,4);c.writeUInt16LE(20,6);
  c.writeUInt16LE(0x800,8);c.writeUInt16LE(8,10);c.writeUInt16LE(33,14);c.writeUInt32LE(sum,16);
  c.writeUInt32LE(zip.length,20);c.writeUInt32LE(f.data.length,24);c.writeUInt16LE(name.length,28);
  c.writeUInt32LE(((0o100000|f.mode)<<16)>>>0,38);c.writeUInt32LE(offset,42);
  local.push(h,name,zip);central.push(c,name);offset+=h.length+name.length+zip.length;
}
const directory=Buffer.concat(central),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50);
end.writeUInt16LE(mac.length,8);end.writeUInt16LE(mac.length,10);end.writeUInt32LE(directory.length,12);end.writeUInt32LE(offset,16);
await writeFile(resolve(out,'guardioes-macos-browser.zip'),Buffer.concat([...local,directory,end]));
console.log('Pacotes de navegador criados em release/.');
