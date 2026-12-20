import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

test('recursos principais e opcionais têm reservas locais válidas',async()=>{
  execFileSync(process.execPath,['scripts/build-pack.mjs']);
  const manifest=JSON.parse(await readFile('public/expedition-pack/manifest.json','utf8'));
  const embedded=JSON.parse(await readFile('src/generated-pack/embedded.json','utf8'));
  const themes=JSON.parse(await readFile('content/soundtrack.json','utf8'));
  for(const theme of themes){
    const name=theme.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-');
    const wav=await readFile('public/soundtrack/'+name+'.wav');
    assert.equal(wav.toString('ascii',0,4),'RIFF');
    assert.equal(wav.toString('ascii',8,12),'WAVE');
  }
  assert.ok(manifest.required.some(f=>f.path==='prologo.mp4'));
  for(const f of [...manifest.required,...manifest.packs.flatMap(p=>p.files)]){
    const bytes=Buffer.from(embedded[f.path],'base64');
    assert.equal(bytes.length,f.bytes,f.path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'),f.sha256,f.path);
  }
});
