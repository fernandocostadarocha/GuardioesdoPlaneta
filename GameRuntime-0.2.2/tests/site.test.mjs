import test from 'node:test';
import assert from 'node:assert/strict';
import {renderSite} from '../website/layout.mjs';
import {makeBootstrapWasm} from '../scripts/build-wasm.mjs';

test('website completo com páginas, links diretos para releases e inicializador Wasm',async()=>{
  const repository='fernandocostadarocha/GuardioesdoPlaneta';
  const {bytes,versionNumber}=makeBootstrapWasm('0.2.2');
  assert.equal(versionNumber,514);
  const {instance}=await WebAssembly.instantiate(bytes,{});
  assert.equal(instance.exports.ready(),1);
  assert.equal(instance.exports.game_version(),514);

  const server=renderSite('servidor.html',{repository});
  assert.ok(server.includes('guardioes-bootstrap.wasm'));
  assert.ok(server.includes("fetch('./wasm/guardioes-bootstrap.wasm'"));
  assert.ok(server.includes('WebAssembly.instantiate'));

  const downloads=renderSite('downloads.html',{repository});
  for(const page of ['index.html','downloads.html','sobre.html','wiki.html','servidor.html']){
    assert.ok(renderSite(page,{repository}).includes(`https://github.com/${repository}`),`link GitHub em ${page}`);
  }
  assert.ok(downloads.includes(`https://github.com/${repository}/releases/download/v0.2.2/Guardioes-do-Planeta-0.2.2-Setup.exe`));
  assert.ok(downloads.includes(`https://github.com/${repository}/releases/download/v0.2.2/guardioes-do-planeta-0.2.2-android16.apk`));
  assert.ok(downloads.includes('Guardiões do Planeta'));
});
