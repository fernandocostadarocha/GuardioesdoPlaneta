import test from 'node:test';
import assert from 'node:assert/strict';
import {award,finishTask,passLevelExam,threshold} from '../src/progression.mjs';

test('a progressão exige a missão, provas e termina no nível 200',()=>{
  const s={level:1,xp:0,credits:0,completedLevel:0,exam:false};
  award(s,100000);
  assert.equal(s.level,1);
  assert.equal(s.xp,threshold(1));
  for(let level=1;level<=200;level++){
    assert.equal(s.level,level);
    finishTask(s);award(s,threshold(level));
    if(level<200&&level%5===0){
      assert.equal(s.exam,true);passLevelExam(s);
    }
  }
  assert.equal(s.level,200);
  assert.equal(s.completedLevel,200);
  award(s,100000);passLevelExam(s);
  assert.equal(s.level,200);
});
