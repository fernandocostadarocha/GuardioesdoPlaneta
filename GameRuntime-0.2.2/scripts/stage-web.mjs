import {cp,mkdir,rm,access} from 'node:fs/promises';
import {resolve,join} from 'node:path';
const target=resolve('build/web'),root=resolve('build');
if(target!==join(root,'web'))throw Error('Diretório de saída inválido.');
await rm(target,{recursive:true,force:true});await mkdir(target,{recursive:true});
for(const name of ['index.html','assets'])await cp(resolve('dist',name),join(target,name),{recursive:true});
await cp(resolve('dist/soundtrack'),join(target,'soundtrack'),{recursive:true});
if(!process.argv.includes('--native')||!process.env.VITE_PACK_BASE_URL){
  await cp(resolve('dist/expedition-pack'),join(target,'expedition-pack'),{recursive:true});
}else if(!/^https:\/\//i.test(process.env.VITE_PACK_BASE_URL)){
  throw Error('VITE_PACK_BASE_URL deve usar HTTPS para distribuição nativa.');
}
console.log('Aplicação preparada em build/web');
