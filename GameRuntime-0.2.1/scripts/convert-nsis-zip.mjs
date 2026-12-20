import {mkdtemp,readdir,rm,mkdir,stat,cp,access} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve,join,dirname,basename} from 'node:path';
import {spawnSync} from 'node:child_process';

if(process.platform!=='win32')throw Error('Execute esta conversão no Windows.');
const [input,output,web]=process.argv.slice(2);
if(!input||!output)throw Error('Uso: node scripts/convert-nsis-zip.mjs entrada.nsis.zip instalador.exe');
const zip=resolve(input),setup=resolve(output);
if(!zip.toLowerCase().endsWith('.nsis.zip')||!setup.toLowerCase().endsWith('.exe'))throw Error('Extensões inválidas.');
const exists=async p=>{try{return (await stat(p)).isFile();}catch{return false;}};
let compiler=process.env.NSIS_MAKENSIS;
if(!compiler){
  const cache=join(process.env.LOCALAPPDATA||'', 'electron-builder','Cache','nsis-3.0.4.1');
  let names=[];try{names=await readdir(cache,{recursive:true});}catch{}
  const found=names.find(n=>n.endsWith('Bin\\makensis.exe'))||names.find(n=>n.endsWith('makensis.exe'));
  if(found)compiler=join(cache,found);
}
if(!compiler||!await exists(compiler))throw Error('Instale NSIS ou informe NSIS_MAKENSIS com o caminho de makensis.exe.');
const temp=await mkdtemp(join(tmpdir(),'guardioes-nsis-'));
function run(command,args){
  const result=spawnSync(command,args,{stdio:'inherit',windowsHide:true});
  if(result.error||result.status!==0)throw result.error||Error(command+' terminou com código '+result.status);
}
try{
  run('tar.exe',['-xf',zip,'-C',temp]);
  const entries=await readdir(temp,{recursive:true});
  const app=entries.find(n=>basename(n)==='Guardiões do Planeta.exe');
  if(!app)throw Error('O arquivo ZIP não contém o executável do jogo.');
  const appDir=dirname(join(temp,app));
  if(web){
    const destination=join(appDir,'resources','web');
    await access(join(destination,'index.html'));
    await access(join(resolve(web),'index.html'));
    await cp(resolve(web),destination,{recursive:true,force:true});
  }
  await mkdir(dirname(setup),{recursive:true});
  run(compiler,['/INPUTCHARSET','UTF8','/DAPP_DIR='+appDir,'/DOUTPUT='+setup,resolve('desktop/setup-windows.nsi')]);
  console.log('Assistente de Instalação criado em '+setup);
}finally{
  await rm(temp,{recursive:true,force:true});
}
