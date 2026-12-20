import {cp,mkdir,rm,readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {renderSite} from '../website/layout.mjs';
import {buildWasm} from './build-wasm.mjs';

const DEFAULT_REPOSITORY='fernandocostadarocha/GuardioesdoPlaneta';
const out=resolve('build/pages');
if(out!==join(resolve('build'),'pages'))throw Error('Diretório de saída inválido.');
await rm(out,{recursive:true,force:true});
await mkdir(join(out,'downloads'),{recursive:true});
const repository=process.env.SITE_REPOSITORY||process.env.GITHUB_REPOSITORY||DEFAULT_REPOSITORY;
if(!/^[\w.-]+\/[\w.-]+$/.test(repository))throw Error('Repositório inválido.');
const atlas=JSON.parse(await readFile('content/atlas.json','utf8'));
const pages=['index.html','downloads.html','sobre.html','wiki.html','servidor.html'];
for(const page of pages){
  await writeFile(join(out,page),renderSite(page,{repository,atlas:Array.isArray(atlas)?atlas:[]}));
}
await cp('website/site.css',join(out,'site.css'));
await cp('website/screenshots',join(out,'screenshots'),{recursive:true});
await cp('build/web',join(out,'jogar'),{recursive:true});
const wasm=await buildWasm(join(out,'wasm','guardioes-bootstrap.wasm'));
console.log(`Módulo Wasm: ${wasm.target} (${wasm.bytes.length} bytes, versão ${wasm.versionNumber})`);
await writeFile(join(out,'.nojekyll'),'');
await import('./zip-web.mjs');
await cp('release/guardioes-itch.zip',join(out,'downloads/guardioes-itch.zip'));
console.log(`Website preparado em build/pages (repositório ${repository})`);
