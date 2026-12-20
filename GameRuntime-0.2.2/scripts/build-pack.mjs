import {readFile,writeFile,mkdir,copyFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
const out=resolve('public/expedition-pack');
await mkdir(out,{recursive:true});
const atlas=JSON.parse(await readFile('content/atlas.json','utf8'));
const expansions=JSON.parse(await readFile('content/expansions.json','utf8'));
await writeFile(resolve(out,'atlas.json'),JSON.stringify(atlas));
for(const name of ['habitats.json','soundtrack.json']){
  await copyFile(resolve('content',name),resolve(out,name));
}
function art(id,color){
  const c='#'+color.toString(16).padStart(6,'0');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 240">
  <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${c}"/><stop offset="1" stop-color="#bde9d9"/></linearGradient></defs>
  <rect width="480" height="240" fill="url(#sky)"/><circle cx="381" cy="48" r="25" fill="#ffda8a"/>
  <path d="M0 141 Q75 77 144 130 T300 117 T480 113 V240 H0Z" fill="${c}"/>
  <path d="M0 163 Q90 120 186 160 T370 148 T480 155 V240 H0Z" fill="#366d70"/>
  <path d="M0 182 Q120 162 240 183 T480 178 V240 H0Z" fill="#4095a0"/>
  <g transform="translate(240 92)"><ellipse rx="48" ry="17" fill="#f1b956" stroke="#916e3c" stroke-width="2"/>
  <path d="M-45 0 L-59 -16 L-57 13Z" fill="#246876"/><rect x="-18" y="13" width="36" height="12" rx="5" fill="#285466"/>
  <circle cx="9" cy="18" r="4" fill="#83e4df"/></g>
  <path d="M30 204h48m55 12h31m170-22h60m17 25h40" stroke="#a5dedb" stroke-width="2" opacity=".7"/>
  <title>${id}</title></svg>`;
}
const colors=[['prologo',0x399ba9],...expansions.map(p=>[p.id,p.color])];
for(const [id,color] of colors){
  await copyFile(resolve('content/films',id+'.mp4'),resolve(out,id+'.mp4'));
  await writeFile(resolve(out,id+'.svg'),art(id,color));
}
for(const p of expansions)await writeFile(resolve(out,p.id+'.json'),JSON.stringify(p));
async function file(path){
  const data=await readFile(resolve(out,path));
  return {path,bytes:data.length,sha256:createHash('sha256').update(data).digest('hex')};
}
const manifest={version:1,required:await Promise.all(['atlas.json','habitats.json','soundtrack.json','prologo.svg','prologo.mp4'].map(file)),
  packs:await Promise.all(expansions.map(async p=>({id:p.id,title:p.title,destination:p.destination,
    files:await Promise.all(['.json','.svg','.mp4'].map(ext=>file(p.id+ext)))})))};
await writeFile(resolve(out,'manifest.json'),JSON.stringify(manifest));
// Vite serves these as application assets if a configured download host is unavailable.
const fallback=resolve('src/generated-pack');
await mkdir(fallback,{recursive:true});
const embedded={};
for(const name of ['manifest.json',...manifest.required.map(f=>f.path),...manifest.packs.flatMap(p=>p.files.map(f=>f.path))]){
  await copyFile(resolve(out,name),resolve(fallback,name));
  embedded[name]=(await readFile(resolve(out,name))).toString('base64');
}
await writeFile(resolve(fallback,'embedded.json'),JSON.stringify(embedded));
// The optional album is distributed with each platform, without adding it to the boot download.
const album=resolve('public/soundtrack');
await mkdir(album,{recursive:true});
const loops=Math.max(1,Math.min(8,Number(process.env.GUARDIOES_SOUNDTRACK_LOOPS)||2));
const stamp=createHash('sha256').update(await readFile('content/soundtrack.json'))
  .update(await readFile('scripts/render-soundtrack.mjs')).update('loops='+loops).digest('hex');
let previous='';try{previous=await readFile(resolve(album,'.stamp'),'utf8');}catch{}
const available=(await readdir(album)).filter(n=>n.endsWith('.wav')).length;
if(previous!==stamp||available!==JSON.parse(await readFile('content/soundtrack.json','utf8')).length){
  execFileSync(process.execPath,['scripts/render-soundtrack.mjs',album,String(loops)]);
  await writeFile(resolve(album,'.stamp'),stamp);
}
