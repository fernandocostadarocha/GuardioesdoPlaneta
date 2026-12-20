import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {MAX_LEVEL,levels,levelPlan} from '../src/levels.mjs';

test('200 missões distintas têm destino, obstáculo e desafio válidos',async()=>{
  const habitats=JSON.parse(await readFile('content/habitats.json','utf8'));
  const tracks=JSON.parse(await readFile('content/soundtrack.json','utf8'));
  assert.equal(MAX_LEVEL,200);
  assert.equal(levels.length,200);
  assert.equal(new Set(levels.map(l=>l.title)).size,200);
  assert.equal(habitats.length,16);
  assert.equal(tracks.length,habitats.length);
  for(const [i,l] of levels.entries()){
    assert.equal(l.level,i+1);
    assert.ok(Number.isInteger(l.destination)&&l.destination>=0&&l.destination<habitats.length);
    assert.ok([0,1,2].includes(l.site));
    assert.ok(l.mode>=0&&l.mode<10);
    assert.equal(levelPlan(i+1),l);
  }
  assert.ok(levels.slice(100).some(l=>l.destination>=12));
  assert.equal(new Set(levels.map(l=>l.mode)).size,10);
});
