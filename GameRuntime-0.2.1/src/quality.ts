import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {BokehPass} from 'three/addons/postprocessing/BokehPass.js';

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
  pixelRatioCap:number;
};

const GRADING={
  uniforms:{tDiffuse:{value:null as T.Texture|null},saturation:{value:1.08},contrast:{value:1.06},warmth:{value:.04}},
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`uniform sampler2D tDiffuse;uniform float saturation;uniform float contrast;uniform float warmth;varying vec2 vUv;
  void main(){vec4 c=texture2D(tDiffuse,vUv);vec3 g=vec3(dot(c.rgb,vec3(.2126,.7152,.0722)));
  c.rgb=mix(g,c.rgb,saturation);c.rgb=(c.rgb-.5)*contrast+.5;c.rgb+=vec3(warmth,-warmth*.35,-warmth*.55);gl_FragColor=c;}`
};

const AO={
  uniforms:{tDiffuse:{value:null as T.Texture|null},amount:{value:.22}},
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`uniform sampler2D tDiffuse;uniform float amount;varying vec2 vUv;
  void main(){vec4 c=texture2D(tDiffuse,vUv);float edge=abs(dFdx(c.r))+abs(dFdy(c.r));
  c.rgb*=1.0-clamp(edge*8.0,0.0,1.0)*amount;gl_FragColor=c;}`
};

export function loadQuality():QualityTier{
  try{return localStorage.getItem('guardioes-quality')==='heavy'?'heavy':'modest';}catch{return 'modest';}
}
export function saveQuality(tier:QualityTier){
  try{localStorage.setItem('guardioes-quality',tier);}catch{/* ignore */}
}
export function configFor(tier:QualityTier):QualityConfig{
  if(tier==='heavy')return {tier,bloom:true,ambientOcclusion:true,colorGrading:true,depthOfField:true,softShadows:true,volumetricFog:true,weather:true,pixelRatioCap:1.5};
  return {tier,bloom:false,ambientOcclusion:false,colorGrading:false,depthOfField:false,softShadows:false,volumetricFog:false,weather:false,pixelRatioCap:.85};
}

export type GraphicsRuntime={
  config:QualityConfig;
  composer:EffectComposer|null;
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
  sky:T.Mesh;
  fog:T.FogExp2;
  initial:QualityTier;
}):GraphicsRuntime{
  const {renderer,scene,camera,sun,sky,fog}=opts;
  let config=configFor(opts.initial);
  let composer:EffectComposer|null=null;
  let bloomPass:UnrealBloomPass|null=null;
  let gradingPass:ShaderPass|null=null;
  let aoPass:ShaderPass|null=null;
  let bokehPass:BokehPass|null=null;
  const weather=new T.Group();scene.add(weather);
  const dustGeo=new T.SphereGeometry(.04,4,3);
  const rainGeo=new T.BoxGeometry(.02,.35,.02);
  const sparkGeo=new T.SphereGeometry(.05,4,3);
  const dustMat=new T.MeshBasicMaterial({color:0xc9b48a,transparent:true,opacity:.45});
  const rainMat=new T.MeshBasicMaterial({color:0xa8d7ef,transparent:true,opacity:.55});
  const sparkMat=new T.MeshBasicMaterial({color:0xffc978,transparent:true,opacity:.8});
  const smokeMat=new T.MeshBasicMaterial({color:0x9aa7a4,transparent:true,opacity:.28});
  type P={mesh:T.Mesh;vx:number;vy:number;vz:number;life:number;kind:'dust'|'rain'|'spark'|'smoke'};
  const particles:P[]=[];
  let cycle=0;

  function rebuildComposer(){
    composer?.dispose();
    composer=null;bloomPass=null;gradingPass=null;aoPass=null;bokehPass=null;
    if(config.tier!=='heavy')return;
    composer=new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene,camera));
    if(config.bloom){
      bloomPass=new UnrealBloomPass(new T.Vector2(innerWidth,innerHeight),.45,.7,.85);
      composer.addPass(bloomPass);
    }
    if(config.ambientOcclusion){
      aoPass=new ShaderPass(AO);
      composer.addPass(aoPass);
    }
    if(config.colorGrading){
      gradingPass=new ShaderPass(GRADING);
      composer.addPass(gradingPass);
    }
    if(config.depthOfField){
      bokehPass=new BokehPass(scene,camera,{focus:18,aperture:.00022,maxblur:.004});
      composer.addPass(bokehPass);
    }
    composer.addPass(new OutputPass());
  }

  function clearWeather(){
    while(particles.length){
      const p=particles.pop()!;
      weather.remove(p.mesh);
      p.mesh.geometry.dispose();
    }
  }

  function spawn(kind:P['kind'],x:number,y:number,z:number){
    const geo=kind==='rain'?rainGeo:kind==='spark'?sparkGeo:dustGeo;
    const mat=(kind==='rain'?rainMat:kind==='spark'?sparkMat:kind==='smoke'?smokeMat:dustMat).clone();
    const mesh=new T.Mesh(geo,mat);
    mesh.position.set(x,y,z);
    weather.add(mesh);
    particles.push({
      mesh,kind,life:kind==='smoke'?2.5:1+Math.random(),
      vx:(Math.random()-.5)*(kind==='rain'?.2:1.2),
      vy:kind==='rain'?-8-Math.random()*6:kind==='spark'?1+Math.random()*2:kind==='smoke'?.4:.15,
      vz:(Math.random()-.5)*(kind==='rain'?.2:1.2)
    });
  }

  function apply(tier:QualityTier){
    config=configFor(tier);
    saveQuality(tier);
    renderer.shadowMap.enabled=config.softShadows;
    renderer.shadowMap.type=T.PCFSoftShadowMap;
    sun.castShadow=config.softShadows;
    if(config.softShadows){
      sun.shadow.mapSize.set(2048,2048);
      sun.shadow.radius=4;
    }else{
      sun.shadow.mapSize.set(1024,1024);
      sun.shadow.radius=1;
    }
    fog.density=config.volumetricFog?.012:.006;
    renderer.setPixelRatio(Math.min(devicePixelRatio,config.pixelRatioCap));
    if(!config.weather)clearWeather();
    rebuildComposer();
    resize();
  }

  function resize(){
    const w=innerWidth,h=innerHeight;
    if(composer){
      composer.setSize(w,h);
      bloomPass?.resolution.set(w,h);
    }
  }

  function updateEnvironment(dt:number,time:number,player:{x:number;y:number;z:number},heightAt:(x:number,z:number)=>number){
    if(config.tier!=='heavy')return;
    cycle=(cycle+dt*.02)%1;
    const day=Math.sin(cycle*Math.PI*2)*.5+.5;
    const night=1-day;
    const raining=cycle>.55&&cycle<.78;
    const wind=Math.sin(time*.2)*.5+Math.cos(time*.11)*.3;
    const skyMat=sky.material as T.ShaderMaterial;
    const dayTop=new T.Color(0x439fd1),nightTop=new T.Color(0x0b1c33);
    const dayBottom=new T.Color(0xc1ece5),nightBottom=new T.Color(0x1a3040);
    skyMat.uniforms.top.value.copy(dayTop).lerp(nightTop,night);
    skyMat.uniforms.bottom.value.copy(dayBottom).lerp(nightBottom,night);
    scene.background=(skyMat.uniforms.top.value as T.Color).clone().lerp(skyMat.uniforms.bottom.value as T.Color,.35);
    fog.color.copy(scene.background as T.Color);
    fog.density=config.volumetricFog?(raining?.018:.01+night*.006):.006;
    sun.intensity=1.2+day*2.2;
    sun.color.set(0xffe4b6).lerp(new T.Color(0x8ea6ff),night*.7);
    sun.position.set(player.x+Math.cos(cycle*Math.PI*2)*45,18+day*50,player.z+Math.sin(cycle*Math.PI*2)*35);
    sun.target.position.set(player.x,0,player.z);

    if(config.weather){
      const budget=raining?14:8;
      while(particles.length<budget){
        const kind:P['kind']=raining?'rain':Math.random()<.2?'spark':Math.random()<.35?'smoke':'dust';
        spawn(kind,player.x+(Math.random()-.5)*28,player.y+2+Math.random()*10,player.z+(Math.random()-.5)*28);
      }
      for(let i=particles.length-1;i>=0;i--){
        const p=particles[i];
        p.life-=dt;
        p.mesh.position.x+= (p.vx+wind* (p.kind==='dust'||p.kind==='smoke'?1.8:.4))*dt;
        p.mesh.position.y+=p.vy*dt;
        p.mesh.position.z+= (p.vz+wind*.5)*dt;
        const ground=heightAt(p.mesh.position.x,p.mesh.position.z)+.05;
        if(p.kind==='rain'&&p.mesh.position.y<=ground){
          p.mesh.position.y=ground;p.vy*=-.15;p.life-=.4;
        }
        if(p.kind==='dust'&&p.mesh.position.y<ground){p.mesh.position.y=ground+.02;p.vy=Math.abs(p.vy)*.2;}
        const mat=p.mesh.material as T.MeshBasicMaterial;
        mat.opacity=Math.max(0,Math.min(.8,p.life));
        if(p.life<=0||p.mesh.position.y<-20){
          weather.remove(p.mesh);(p.mesh.material as T.Material).dispose();particles.splice(i,1);
        }
      }
    }
    if(bokehPass){
      const u=(bokehPass as unknown as {uniforms:Record<string, {value:number}>}).uniforms;
      if(u?.focus)u.focus.value=12+Math.min(30,Math.abs(player.y)*0.4);
    }
  }

  function render(){
    if(composer&&config.tier==='heavy')composer.render();
    else renderer.render(scene,camera);
  }

  function dispose(){
    clearWeather();
    composer?.dispose();
    weather.removeFromParent();
  }

  apply(opts.initial);
  return {get config(){return config;},get composer(){return composer;},apply,resize,render,updateEnvironment,dispose};
}
