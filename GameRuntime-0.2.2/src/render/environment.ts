import * as T from 'three';
import {SKY_FRAGMENT,SKY_VERTEX} from './shaders';
import type {PostFxRuntime} from './postfx';

export type EnvironmentConfig={
  tier:'modest'|'heavy';
  softShadows:boolean;
  volumetricFog:boolean;
  weather:boolean;
  directionalLights:boolean;
  dayNight:boolean;
  rain:boolean;
  wind:boolean;
  seaState:boolean;
};
export type WeatherState={
  cycle:number;
  day:number;
  night:number;
  raining:boolean;
  rain:number;
  wind:number;
  windDirection:number;
  sea:number;
  seaLabel:string;
};
export type EnvironmentRuntime={
  readonly state:WeatherState;
  setHeavy:(active:boolean)=>void;
  resetModest:()=>void;
  update:(dt:number,time:number,player:{x:number;y:number;z:number},heightAt:(x:number,z:number)=>number)=>void;
  clearParticles:()=>void;
  dispose:()=>void;
};
type ParticleKind='dust'|'rain'|'spark'|'smoke';
type Particle={mesh:T.Mesh;kind:ParticleKind;vx:number;vy:number;vz:number;life:number;maxLife:number;baseScale:number;};

const DAY_TOP=new T.Color(0x3f95cf),NIGHT_TOP=new T.Color(0x07152b);
const DAY_BOTTOM=new T.Color(0xc7edf0),NIGHT_BOTTOM=new T.Color(0x142a40);
const RAIN_TOP=new T.Color(0x546673),RAIN_BOTTOM=new T.Color(0xa5b9c0);
const SUN_DAY=new T.Color(0xffe2b0),SUN_NIGHT=new T.Color(0x9fb4ff),SUN_RAIN=new T.Color(0xbfcbd0);
const HEMI_SKY_DAY=new T.Color(0xd4f6ff),HEMI_SKY_NIGHT=new T.Color(0x253955),HEMI_SKY_RAIN=new T.Color(0xaebbc4);
const HEMI_GND_DAY=new T.Color(0xffe0ad),HEMI_GND_NIGHT=new T.Color(0x121c2b),HEMI_GND_RAIN=new T.Color(0x6f7a7c);
const WATER_STORM=new T.Color(0x355b70);

export function createEnvironment(opts:{
  scene:T.Scene;
  camera:T.PerspectiveCamera;
  sun:T.DirectionalLight;
  hemi:T.HemisphereLight;
  sky:T.Mesh;
  fog:T.FogExp2;
  getWater:()=>T.Mesh|undefined;
  postfx:PostFxRuntime;
  config:()=>EnvironmentConfig;
}):EnvironmentRuntime{
  const {scene,camera,sun,hemi,sky,fog,getWater,postfx}=opts;
  const weather=new T.Group();weather.name='weather';scene.add(weather);
  const state:WeatherState={cycle:.08,day:.5,night:.5,raining:false,rain:0,wind:.3,windDirection:.6,sea:.3,seaLabel:'calma'};
  let timeAcc=0;

  // Materiais e geometrias compartilhadas (partículas via código).
  const dustGeo=new T.SphereGeometry(.045,5,4);
  const rainGeo=new T.BoxGeometry(.022,.42,.022);
  const sparkGeo=new T.SphereGeometry(.06,5,4);
  const smokeGeo=new T.SphereGeometry(.09,6,4);
  const baseMats={
    dust:new T.MeshBasicMaterial({color:0xd8c69b,transparent:true,opacity:.45,depthWrite:false}),
    rain:new T.MeshBasicMaterial({color:0xa8d7ef,transparent:true,opacity:.62,depthWrite:false}),
    spark:new T.MeshBasicMaterial({color:0xffc978,transparent:true,opacity:.9,depthWrite:false}),
    smoke:new T.MeshBasicMaterial({color:0xb4c0bd,transparent:true,opacity:.3,depthWrite:false})
  };
  const particles:Particle[]=[];

  function clearParticles(){
    while(particles.length){
      const p=particles.pop()!;
      weather.remove(p.mesh);
      (p.mesh.material as T.Material).dispose();
    }
  }

  function spawn(kind:ParticleKind,x:number,y:number,z:number){
    const geo=kind==='rain'?rainGeo:kind==='spark'?sparkGeo:kind==='smoke'?smokeGeo:dustGeo;
    const mat=baseMats[kind].clone();
    const mesh=new T.Mesh(geo,mat);
    mesh.position.set(x,y,z);
    mesh.frustumCulled=true;
    const baseScale=kind==='smoke'?1.5+Math.random()*1.6:kind==='dust'?.55+Math.random()*.6:kind==='spark'?.7+Math.random()*.5:1;
    mesh.scale.setScalar(baseScale);
    if(kind==='rain')mesh.scale.y=1.4;
    weather.add(mesh);
    const maxLife=kind==='smoke'?2.2+Math.random()*1.5:kind==='dust'?2.4+Math.random()*2:kind==='spark'?.5+Math.random()*.9:1+Math.random()*.7;
    particles.push({
      mesh,kind,baseScale,life:maxLife,maxLife,
      vx:kind==='rain'?Math.cos(state.windDirection)*state.wind*3.2:(Math.random()-.5)*(kind==='smoke'?.35:.9),
      vy:kind==='rain'?-10-Math.random()*6:kind==='spark'?.9+Math.random()*2.1:kind==='smoke'?.35+Math.random()*.45:.08+Math.random()*.2,
      vz:kind==='rain'?Math.sin(state.windDirection)*state.wind*3.2:(Math.random()-.5)*(kind==='smoke'?.35:.9)
    });
  }

  // Ondas do mar (estado calmo/moderado/agitado/tempestade) no preset pesado.
  type WaveCache={geom:T.BufferGeometry;positions:T.BufferAttribute;baseX:Float32Array;baseZ:Float32Array;};
  let wave:WaveCache|null=null;
  let waterMat:T.MeshStandardMaterial|null=null;
  let waterBase:T.Color|null=null;
  function ensureWave(){
    const water=getWater();if(!water)return;
    const geom=water.geometry;
    if(!wave||wave.geom!==geom){
      const pos=geom.attributes.position as T.BufferAttribute;
      const baseX=new Float32Array(pos.count),baseZ=new Float32Array(pos.count);
      for(let i=0;i<pos.count;i++){baseX[i]=pos.getX(i);baseZ[i]=pos.getZ(i);}
      wave={geom,positions:pos as T.BufferAttribute,baseX,baseZ};
      const mat=water.material as T.MeshStandardMaterial;
      if(mat&&(mat as unknown as {isMeshStandardMaterial?:boolean}).isMeshStandardMaterial){
        waterMat=mat;
        waterBase=mat.color.clone();
      }
    }
  }
  function resetWater(){
    if(wave){
      const p=wave.positions;
      for(let i=0;i<p.count;i++)p.setY(i,0);
      p.needsUpdate=true;wave.geom.computeVertexNormals();
    }
    if(waterMat&&waterBase){
      waterMat.color.copy(waterBase);
      waterMat.roughness=.22;waterMat.metalness=.18;waterMat.opacity=.76;
    }
  }
  function updateWater(time:number){
    ensureWave();
    if(!wave)return;
    const cfg=opts.config();
    const sea=cfg.seaState?state.sea:0;
    const amp=.06+sea*1.05;
    const k=.048+sea*.02;
    const speed=.9+sea*1.9;
    const dir=state.windDirection*Math.PI*2;
    const p=wave.positions;
    for(let i=0;i<p.count;i++){
      const x=wave.baseX[i],z=wave.baseZ[i];
      const y=Math.sin(x*k+time*speed)*amp*.5
        +Math.cos(z*k*1.28-time*speed*.82)*amp*.32
        +Math.sin((x+z)*k*.62+time*speed*1.35+dir)*amp*.24;
      p.setY(i,y);
    }
    p.needsUpdate=true;
    wave.geom.computeVertexNormals();
    if(waterMat&&waterBase){
      const wet=cfg.rain?state.rain:0;
      waterMat.color.copy(waterBase).lerp(WATER_STORM,wet*.38+sea*.12);
      waterMat.roughness=.14+sea*.34+wet*.08;
      waterMat.metalness=.2+sea*.14;
      waterMat.opacity=.74+sea*.08;
    }
  }

  function resetModest(){
    clearParticles();
    resetWater();
    const skyMat=sky.material as T.ShaderMaterial;
    skyMat.uniforms.top.value.set(0x439fd1);
    skyMat.uniforms.bottom.value.set(0xc1ece5);
    if(skyMat.uniforms.sunColor)skyMat.uniforms.sunColor.value.set(0xffe4b6);
    if(skyMat.uniforms.night)skyMat.uniforms.night.value=0;
    if(skyMat.uniforms.rain)skyMat.uniforms.rain.value=0;
    if(skyMat.uniforms.sunDirection)skyMat.uniforms.sunDirection.value.set(35,60,25).normalize();
    scene.background=new T.Color(0x8dd8e1);
    fog.color.set(0x9ddce2);fog.density=.006;
    sun.color.set(0xffe4b6);sun.intensity=3;
    hemi.color.set(0xd4f6ff);hemi.groundColor.set(0xffe0ad);hemi.intensity=2.1;
  }

  // Reutiliza vetores/cores para evitar alocações por quadro.
  const tmpTop=new T.Color(),tmpBottom=new T.Color(),tmpSun=new T.Color(),tmpSky=new T.Color(),tmpGround=new T.Color(),tmpBg=new T.Color();
  const sunDir=new T.Vector3(),sunProj=new T.Vector3(),sunCam=new T.Vector3();
  const skyMat=sky.material as T.ShaderMaterial;

  function update(dt:number,time:number,player:{x:number;y:number;z:number},heightAt:(x:number,z:number)=>number){
    const cfg=opts.config();
    if(cfg.tier!=='heavy')return;
    timeAcc=time;
    state.cycle=(state.cycle+dt*.02)%1;
    const angle=state.cycle*Math.PI*2;
    state.day=Math.sin(angle)*.5+.5;
    state.night=1-state.day;
    state.raining=state.cycle>.56&&state.cycle<.8;
    const rainTarget=cfg.rain&&state.raining?1:0;
    state.rain+=(rainTarget-state.rain)*(1-Math.exp(-dt*1.35));
    if(state.rain<.002)state.rain=0;
    const gust=Math.sin(time*.21)*.5+Math.cos(time*.083+1.4)*.35+.35;
    state.wind=cfg.wind?Math.max(.05,gust*(.65+state.rain*.7)):.2;
    state.windDirection=.65+Math.sin(time*.045)*.55;
    state.sea=cfg.seaState?Math.max(0,Math.min(1,.12+state.wind*.5+state.rain*.46)):.2;
    state.seaLabel=state.sea<.28?'calma':state.sea<.5?'moderada':state.sea<.74?'agitada':'tempestade';

    // Céu e iluminação direcional ajustados por dia/noite/chuva/vento.
    tmpTop.copy(DAY_TOP).lerp(NIGHT_TOP,state.night).lerp(RAIN_TOP,state.rain*.62);
    tmpBottom.copy(DAY_BOTTOM).lerp(NIGHT_BOTTOM,state.night).lerp(RAIN_BOTTOM,state.rain*.55);
    skyMat.uniforms.top.value.copy(tmpTop);
    skyMat.uniforms.bottom.value.copy(tmpBottom);
    skyMat.uniforms.night.value=state.night*(1-state.rain*.6);
    skyMat.uniforms.rain.value=state.rain;
    skyMat.uniforms.time.value=time;
    tmpBg.copy(tmpBottom).lerp(tmpTop,.38);
    if(scene.background instanceof T.Color)scene.background.copy(tmpBg);
    else scene.background=tmpBg.clone();
    fog.color.copy(tmpBg);
    fog.density=cfg.volumetricFog?.007+state.night*.004+state.rain*.012:.006;

    const sunHeight=6+state.day*58;
    sun.position.set(player.x+Math.cos(angle)*48,sunHeight,player.z+Math.sin(angle)*38);
    sun.target.position.set(player.x,0,player.z);
    sun.target.updateMatrixWorld();
    sunDir.copy(sun.position).sub(sun.target.position).normalize();
    if(skyMat.uniforms.sunDirection)skyMat.uniforms.sunDirection.value.copy(sunDir);
    tmpSun.copy(SUN_DAY).lerp(SUN_NIGHT,state.night).lerp(SUN_RAIN,state.rain*.65);
    sun.color.copy(tmpSun);
    if(skyMat.uniforms.sunColor)skyMat.uniforms.sunColor.value.copy(tmpSun);
    sun.intensity=cfg.directionalLights?(.3+state.day*2.7)*(1-state.rain*.42):2.6;
    tmpSky.copy(HEMI_SKY_DAY).lerp(HEMI_SKY_NIGHT,state.night).lerp(HEMI_SKY_RAIN,state.rain*.55);
    tmpGround.copy(HEMI_GND_DAY).lerp(HEMI_GND_NIGHT,state.night).lerp(HEMI_GND_RAIN,state.rain*.5);
    hemi.color.copy(tmpSky);hemi.groundColor.copy(tmpGround);
    hemi.intensity=.45+state.day*1.65-state.rain*.25;

    if(cfg.seaState||cfg.wind||cfg.rain)updateWater(time);

    // Partículas: poeira, fumaça, faíscas e chuva com colisão no relevo.
    if(cfg.weather){
      const rainBudget=Math.round(state.rain*68);
      const ambientBudget=state.rain>.5?14:30;
      const maxParticles=rainBudget+ambientBudget;
      let rainCount=0;
      for(const p of particles)if(p.kind==='rain')rainCount++;
      const spawnRate=Math.min(72,dt*(18+state.rain*58));
      const attempts=Math.max(1,Math.floor(spawnRate+Math.random()));
      for(let n=0;n<attempts&&particles.length<maxParticles;n++){
        const canRain=cfg.rain&&rainCount<rainBudget;
        if(canRain&&(Math.random()<.55+state.rain*.35)){
          spawn('rain',player.x+(Math.random()-.5)*46,player.y+8+Math.random()*16,player.z+(Math.random()-.5)*46);
          rainCount++;
        }else{
          const r=Math.random();
          const kind:ParticleKind=r<.42?'dust':r<.72?'smoke':'spark';
          spawn(kind,player.x+(Math.random()-.5)*34,player.y+1+Math.random()*8,player.z+(Math.random()-.5)*34);
        }
      }
      for(let i=particles.length-1;i>=0;i--){
        const p=particles[i];
        p.life-=dt;
        if(p.kind==='spark')p.vy-=3.4*dt;
        if(p.kind==='smoke')p.vy+=.09*dt;
        const windX=cfg.wind?state.wind*2.1*Math.cos(state.windDirection):0;
        const windZ=cfg.wind?state.wind*2.1*Math.sin(state.windDirection):0;
        const drift=p.kind==='rain'?1:p.kind==='smoke'?.9:.55;
        const pos=p.mesh.position;
        pos.x+=(p.vx+windX*drift)*dt;
        pos.y+=p.vy*dt;
        pos.z+=(p.vz+windZ*drift)*dt;
        if(p.kind==='rain'&&cfg.wind){
          p.mesh.rotation.z=Math.atan2(windX,-p.vy)*.55;
        }
        const ground=heightAt(pos.x,pos.z)+.04;
        if(pos.y<=ground){
          if(p.kind==='rain'){
            pos.y=ground;p.vy*=-.12;p.life-=.35;
            if(p.life<=0){weather.remove(p.mesh);(p.mesh.material as T.Material).dispose();particles.splice(i,1);continue;}
          }else if(p.kind==='spark'){
            pos.y=ground;p.vy=Math.abs(p.vy)*.38;p.vx*=.55;p.vz*=.55;p.life-=.22;
            if(p.life<=0){weather.remove(p.mesh);(p.mesh.material as T.Material).dispose();particles.splice(i,1);continue;}
          }else{
            pos.y=ground;p.vy=Math.abs(p.vy)*.12;p.vx*=.86;p.vz*=.86;
            if(p.kind==='smoke')p.life=Math.min(p.life,0);
          }
        }
        if(p.kind==='smoke'&&p.maxLife>0){
          const grow=1+((p.maxLife-p.life)/p.maxLife)*.6;
          p.mesh.scale.setScalar(p.baseScale*grow);
        }
        const mat=p.mesh.material as T.MeshBasicMaterial;
        const fade=Math.min(1,p.life/Math.min(1.2,p.maxLife));
        mat.opacity=baseMats[p.kind].opacity*(p.kind==='rain'?.85+state.rain*.15:.75)*Math.max(0,Math.min(1,fade));
        const far=Math.abs(pos.x-player.x)>70||Math.abs(pos.z-player.z)>70||pos.y<-25;
        if(p.life<=0||far){
          weather.remove(p.mesh);(p.mesh.material as T.Material).dispose();particles.splice(i,1);
        }
      }
    }

    // Projeta a direção do sol para o shader de neblina volumétrica.
    camera.updateMatrixWorld();
    sunProj.copy(camera.position).addScaledVector(sunDir,120);
    sunCam.copy(sunProj).applyMatrix4(camera.matrixWorldInverse);
    if(sunCam.z<0){
      sunProj.project(camera);
      sunProj.x=Math.max(-1.3,Math.min(1.3,sunProj.x));
      sunProj.y=Math.max(-1.3,Math.min(1.3,sunProj.y));
    }else{
      sunProj.set(.55,1.1,0);
    }
    const fogDensity=Math.min(.65,.08+state.night*.08+state.rain*.48+state.sea*.08);
    const focus=14+Math.min(32,Math.abs(player.y)*.45);
    postfx.update({
      time,width:innerWidth,height:innerHeight,
      sunScreenX:sunProj.x*.5+.5,sunScreenY:sunProj.y*.5+.5,
      fogDensity,fogColor:tmpBg,day:state.day,night:state.night,rain:state.rain,fairness:0,focus
    });
  }

  return {
    state,
    setHeavy(active:boolean){
      if(!active){clearParticles();resetWater();}
    },
    resetModest,
    update,
    clearParticles,
    dispose(){
      clearParticles();
      resetWater();
      weather.removeFromParent();
      dustGeo.dispose();rainGeo.dispose();sparkGeo.dispose();smokeGeo.dispose();
      for(const m of Object.values(baseMats))m.dispose();
    }
  };
}
