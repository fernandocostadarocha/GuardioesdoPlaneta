import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';

const source=resolve(process.argv[2]||'.');
const pkg=JSON.parse(await readFile(resolve(source,'package.json'),'utf8'));
const lock=JSON.parse(await readFile(resolve(source,'package-lock.json'),'utf8'));
const pinned=name=>lock.packages['node_modules/'+name].version;
const runtime={
  name:pkg.name,version:pkg.version,private:true,type:'module',
  scripts:pkg.scripts,
  dependencies:{three:pinned('three')},
  devDependencies:Object.fromEntries(['vite','typescript','@types/three'].map(n=>[n,pinned(n)]))
};
const text=JSON.stringify(runtime,null,2)+'\n';
let previous='';try{previous=await readFile('package.json','utf8');}catch{}
if(previous!==text)await writeFile('package.json',text);
