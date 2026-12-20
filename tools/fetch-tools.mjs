import {writeFile,access} from 'node:fs/promises';

const dest='C:\\Tools';
const files=[
 ['https://api.adoptium.net/v3/binary/latest/17/ga/windows/x64/jdk/hotspot/normal/eclipse',dest+'\\jdk17.tar.gz'],
 ['https://dl.google.com/android/repository/commandlinetools-win-11076708_latest.zip',dest+'\\cmdtools.zip']
];
for(const [url,out] of files){
  try{
    await access(out);
    console.log(out+' já existe, pulando.');
    continue;
  }catch{}
  try{
    const res=await fetch(url);
    if(!res.ok)throw new Error('HTTP '+res.status);
    const buf=Buffer.from(await res.arrayBuffer());
    await writeFile(out,buf);
    console.log(out,buf.length+' bytes');
  }catch(e){
    console.error('Falha',url,e.message);
  }
}
