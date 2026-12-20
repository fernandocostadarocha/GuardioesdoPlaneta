import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {configFor,QUALITY_DEFAULT} from '../src/qualityConfig.mjs';

const content=JSON.parse(await readFile(new URL('../content/quality.json',import.meta.url),'utf8'));
const heavyFeatures=['bloom','ambientOcclusion','colorGrading','depthOfField','softShadows','volumetricFog','weather','directionalLights','dayNight','rain','wind','seaState'];
const caps=['bloom','ambientOcclusion','colorGrading','depthOfField','softShadows','volumetricFog','weather','directionalLights','dayNight','rain','wind','seaState','pixelRatioCap'];

test('presets gráficos ficam sincronizados com content/quality.json',()=>{
  assert.equal(QUALITY_DEFAULT,content.default);
  for(const tier of ['modest','heavy']){
    const cfg=configFor(tier);
    const expected=content.tiers[tier];
    assert.equal(cfg.tier,tier);
    assert.ok(expected,'tier ausente no conteúdo: '+tier);
    for(const key of caps){
      assert.ok(key in expected,`${tier}.${key} ausente no conteúdo`);
      assert.equal(cfg[key],expected[key],`${tier}.${key}`);
    }
    for(const key of heavyFeatures){
      assert.equal(cfg[key],tier==='heavy',`${tier}.${key}`);
    }
    assert.notEqual(configFor(tier),cfg,'configFor deve devolver cópia');
  }
  assert.equal(configFor('modest').pixelRatioCap<=.85,true);
  assert.equal(configFor('heavy').pixelRatioCap>=1,true);
});
