import test from 'node:test';
import assert from 'node:assert/strict';
import {blocked} from '../src/physics.mjs';
test('bloqueio respeita distância e altitude',()=>{
  const s=[{x:0,z:0,r:2,top:4}];
  assert.equal(blocked(0,0,2,s),true);
  assert.equal(blocked(0,0,6,s),false);
  assert.equal(blocked(4,0,2,s),false);
});
test('estresse de colisões em 100 mil amostras',()=>{
  const solids=Array.from({length:100},(_,i)=>({x:(i%10)*8,z:Math.floor(i/10)*8,r:1,top:4}));
  let hits=0;
  for(let i=0;i<100000;i++){
    const x=(i*17%800)/10,z=(i*37%800)/10;
    if(blocked(x,z,2,solids))hits++;
    assert.equal(blocked(x,z,8,solids),false);
  }
  assert.ok(hits>0&&hits<100000);
});
