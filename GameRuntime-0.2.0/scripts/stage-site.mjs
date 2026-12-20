import {cp,mkdir,rm,readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {renderSite} from '../website/layout.mjs';

const out=resolve('build/pages');
if(out!==join(resolve('build'),'pages'))throw Error('Diretório de saída inválido.');
await rm(out,{recursive:true,force:true});
await mkdir(join(out,'downloads'),{recursive:true});
const repository=process.env.SITE_REPOSITORY||process.env.GITHUB_REPOSITORY||'';
if(repository&&!/^[\w.-]+\/[\w.-]+$/.test(repository))throw Error('Repositório inválido.');
const atlas=JSON.parse(await readFile('content/atlas.json','utf8'));
for(const page of ['index.html','downloads.html','sobre.html','wiki.html']){
  await writeFile(join(out,page),renderSite(page,{repository,atlas:Array.isArray(atlas)?atlas:[]}));
}
await cp('website/site.css',join(out,'site.css'));
await cp('website/screenshots',join(out,'screenshots'),{recursive:true});
await cp('build/web',join(out,'jogar'),{recursive:true});
await import('./zip-web.mjs');
await cp('release/guardioes-itch.zip',join(out,'downloads/guardioes-itch.zip'));
console.log('Website preparado em build/pages');
