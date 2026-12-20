import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const themes=JSON.parse(await readFile(new URL('../content/soundtrack.json',import.meta.url),'utf8'));
test('trilhas originais têm partituras completas',()=>{
  assert.equal(themes.length,12);
  assert.equal(new Set(themes.map(t=>t.name)).size,12);
  for(const theme of themes){
    assert.ok(theme.bpm>0);
    assert.equal(theme.melody.length,16);
    assert.ok(theme.scale.length>0);
    assert.ok(theme.chords.length>=4&&theme.chords.every(chord=>chord.length>0));
    assert.ok(['sine','triangle','square','sawtooth'].includes(theme.wave));
  }
});
