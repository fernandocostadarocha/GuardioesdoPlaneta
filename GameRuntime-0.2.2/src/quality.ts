import * as T from 'three';
import {configFor} from './qualityConfig.mjs';
import {createPostFx} from './render/postfx';
import {createEnvironment,type WeatherState} from './render/environment';
import {readLocal,writeDurable} from './storage';

export type QualityTier='modest'|'heavy';
export type QualityConfig={
  tier:QualityTier;
  bloom:boolean;
  ambientOcclusion:boolean;
  colorGrading:boolean;
  depthOfField:boolean;
  softShadows:boolean;
  volumetricFog:boolean;
  weather:boolean;
  directionalLights:boolean;
  dayNight:boolean;
  rain:boolean;
  wind:boolean;
  seaState:boolean;
  pixelRatioCap:number;
};

export function loadQuality():QualityTier{
  try{return readLocal('guardioes-quality')==='heavy'?'heavy':'modest';}catch{return 'modest';}
}
export function saveQuality(tier:QualityTier){
  void writeDurable('guardioes-quality',tier);
}
export function qualityConfig(tier:QualityTier):QualityConfig{
  return configFor(tier) as QualityConfig;
}

export type GraphicsRuntime={
  config:QualityConfig;
  weather:WeatherState;
  composer:ReturnType<typeof createPostFx>['composer'];
  apply:(tier:QualityTier)=>void;
  resize:()=>void;
  render:()=>void;
  updateEnvironment:(dt:number,time:number,player:{x:number;y:number;z:number},heightAt:(x:number,z:number)=>number)=>void;
  dispose:()=>void;
};

export function createGraphics(opts:{
  renderer:T.WebGLRenderer;
  scene:T.Scene;
  camera:T.PerspectiveCamera;
  sun:T.DirectionalLight;
  hemi:T.HemisphereLight;
  sky:T.Mesh;
  fog:T.FogExp2;
  getWater:()=>T.Mesh|undefined;
  initial:QualityTier;
}):GraphicsRuntime{
  const {renderer,scene,sun,hemi,sky,fog}=opts;
  let config=qualityConfig(opts.initial);
  const postfx=createPostFx(renderer,scene,opts.camera,config);
  const environment=createEnvironment({
    scene,camera:opts.camera,sun,hemi,sky,fog,getWater:opts.getWater,postfx,
    config:()=>config
  });

  function applyShadows(enabled:boolean,recompile:boolean){
    renderer.shadowMap.enabled=enabled;
    renderer.shadowMap.type=enabled?T.PCFSoftShadowMap:T.BasicShadowMap;
    sun.castShadow=enabled;
    if(sun.shadow.map){
      sun.shadow.map.dispose();
      (sun.shadow as unknown as {map:T.WebGLRenderTarget|null}).map=null;
    }
    const size=enabled?2048:1024;
    sun.shadow.mapSize.set(size,size);
    sun.shadow.radius=enabled?4:1;
    sun.shadow.bias=-.0005;
    sun.shadow.normalBias=enabled?.04:0;
    const cam=sun.shadow.camera;
    cam.left=-52;cam.right=52;cam.top=52;cam.bottom=-52;cam.near=1;cam.far=190;
    cam.updateProjectionMatrix();
    if(recompile){
      const seen=new Set<T.Material>();
      scene.traverse(obj=>{
        const mesh=obj as T.Mesh;
        if((mesh as unknown as {isMesh?:boolean}).isMesh&&mesh.material){
          const mats=Array.isArray(mesh.material)?mesh.material:[mesh.material];
          for(const material of mats){
            if(material&&!seen.has(material)){seen.add(material);material.needsUpdate=true;}
          }
        }
      });
    }
    renderer.shadowMap.needsUpdate=true;
  }

  function apply(tier:QualityTier){
    const previous=config;
    config=qualityConfig(tier);
    saveQuality(tier);
    applyShadows(!!config.softShadows,previous.tier!==config.tier);
    postfx.apply({
      bloom:config.bloom,
      ambientOcclusion:config.ambientOcclusion,
      colorGrading:config.colorGrading,
      depthOfField:config.depthOfField,
      volumetricFog:config.volumetricFog
    });
    if(config.tier==='heavy'){
      environment.setHeavy(true);
      fog.density=config.volumetricFog?.008:.006;
    }else{
      environment.setHeavy(false);
      environment.resetModest();
    }
  }

  function resize(){postfx.resize();}
  function render(){postfx.render();}
  function updateEnvironment(dt:number,time:number,player:{x:number;y:number;z:number},heightAt:(x:number,z:number)=>number){
    if(config.tier!=='heavy')return;
    environment.update(dt,time,player,heightAt);
  }
  function dispose(){
    environment.dispose();
    postfx.dispose();
  }

  apply(opts.initial);
  return {
    get config(){return config;},
    get weather(){return environment.state;},
    get composer(){return postfx.composer;},
    apply,resize,render,updateEnvironment,dispose
  };
}
