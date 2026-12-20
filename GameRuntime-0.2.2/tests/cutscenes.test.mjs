import test from 'node:test';
import assert from 'node:assert/strict';
import {shouldPlayLevelCutscene,cutsceneIndex} from '../src/cutscenes.mjs';

test('cutscene a cada 4 níveis e só uma vez por marco',()=>{
  assert.equal(shouldPlayLevelCutscene(3,0),false);
  assert.equal(shouldPlayLevelCutscene(4,0),true);
  assert.equal(shouldPlayLevelCutscene(4,4),false);
  assert.equal(shouldPlayLevelCutscene(8,4),true);
  assert.equal(shouldPlayLevelCutscene(8,8),false);
  assert.equal(shouldPlayLevelCutscene(12,8),true);
  assert.equal(shouldPlayLevelCutscene(5,0),false);
  assert.equal(cutsceneIndex(4),0);
  assert.equal(cutsceneIndex(8),1);
  assert.equal(cutsceneIndex(12),2);
  assert.equal(cutsceneIndex(16),3);
});
