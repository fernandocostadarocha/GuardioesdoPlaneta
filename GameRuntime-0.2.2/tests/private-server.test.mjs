import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,mkdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createPrivateServer} from '../server/private-server.mjs';
import {makeBootstrapWasm} from '../scripts/build-wasm.mjs';

async function listen(server){
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  return `http://127.0.0.1:${server.address().port}`;
}

test('servidor privado serve site, Wasm e protege com token',async()=>{
  const root=await mkdtemp(join(tmpdir(),'guardioes-site-'));
  const server=createPrivateServer({root,token:'segredo'});
  try{
    await mkdir(join(root,'wasm'),{recursive:true});
    await writeFile(join(root,'index.html'),'<h1>Guardiões do Planeta</h1>');
    await writeFile(join(root,'wasm','guardioes-bootstrap.wasm'),makeBootstrapWasm('0.2.2').bytes);
    const base=await listen(server);

    const blocked=await fetch(base+'/');
    assert.equal(blocked.status,401);

    const login=await fetch(base+'/?token=segredo',{redirect:'manual'});
    assert.equal(login.status,302);
    const cookie=(login.headers.get('set-cookie')||'').split(';')[0];
    assert.equal(cookie,'guardioes_access=segredo');

    const home=await fetch(base+'/',{headers:{cookie}});
    assert.equal(home.status,200);
    assert.match(await home.text(),/Guardiões do Planeta/);

    const wasm=await fetch(base+'/wasm/guardioes-bootstrap.wasm',{headers:{cookie}});
    assert.equal(wasm.status,200);
    assert.equal(wasm.headers.get('content-type'),'application/wasm');
    const {instance}=await WebAssembly.instantiate(await wasm.arrayBuffer(),{});
    assert.equal(instance.exports.ready(),1);
    assert.equal(instance.exports.game_version(),514);

    const traversal=await fetch(base+'/..%2f..%2fpackage.json',{headers:{cookie}});
    assert.ok([403,404].includes(traversal.status));
  }finally{
    await new Promise(resolve=>server.close(resolve));
    await rm(root,{recursive:true,force:true});
  }
});
