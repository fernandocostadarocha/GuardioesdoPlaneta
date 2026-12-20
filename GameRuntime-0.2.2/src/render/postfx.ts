import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {BokehPass} from 'three/addons/postprocessing/BokehPass.js';
import {COLOR_GRADING_SHADER,AO_SHADER,VOLUMETRIC_FOG_SHADER} from './shaders';

export type PostFxConfig={
  bloom:boolean;
  ambientOcclusion:boolean;
  colorGrading:boolean;
  depthOfField:boolean;
  volumetricFog:boolean;
};
export type PostFxUpdate={
  time:number;
  sunScreenX:number;
  sunScreenY:number;
  fogDensity:number;
  fogColor:T.Color;
  fairness:number;
  rain:number;
  night:number;
  day:number;
  focus:number;
  width:number;
  height:number;
};
export type PostFxRuntime={
  get composer():EffectComposer|null;
  apply:(config:PostFxConfig)=>void;
  resize:()=>void;
  update:(state:PostFxUpdate)=>void;
  render:()=>void;
  dispose:()=>void;
};

/** Arquivo de pós-processamento: ativa e configura Bloom, AO, Color Grading e Depth of Field. */
export function createPostFx(
  renderer:T.WebGLRenderer,
  scene:T.Scene,
  camera:T.PerspectiveCamera,
  initial:PostFxConfig
):PostFxRuntime{
  let config:{[K in keyof PostFxConfig]:boolean}={...initial};
  let composer:EffectComposer|null=null;
  let bloom:UnrealBloomPass|null=null;
  let ao:ShaderPass|null=null;
  let fog:ShaderPass|null=null;
  let grading:ShaderPass|null=null;
  let bokeh:BokehPass|null=null;

  function disposeComposer(){
    if(!composer)return;
    try{
      for(const pass of composer.passes){
        const p=pass as unknown as {dispose?:()=>void};
        if(typeof p.dispose==='function')p.dispose();
      }
      composer.dispose();
    }catch{/* ignore */}
    composer=null;bloom=null;ao=null;fog=null;grading=null;bokeh=null;
  }

  function enabled(){
    return config.bloom||config.ambientOcclusion||config.colorGrading||config.depthOfField||config.volumetricFog;
  }

  function rebuild(){
    disposeComposer();
    if(!enabled())return;
    composer=new EffectComposer(renderer);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.addPass(new RenderPass(scene,camera));
    if(config.depthOfField){
      bokeh=new BokehPass(scene,camera,{focus:18,aperture:.00022,maxblur:.004});
      composer.addPass(bokeh);
    }
    if(config.bloom){
      bloom=new UnrealBloomPass(new T.Vector2(Math.max(1,innerWidth),Math.max(1,innerHeight)),.42,.65,.82);
      composer.addPass(bloom);
    }
    if(config.ambientOcclusion){
      ao=new ShaderPass(AO_SHADER);
      composer.addPass(ao);
    }
    if(config.volumetricFog){
      fog=new ShaderPass(VOLUMETRIC_FOG_SHADER);
      composer.addPass(fog);
    }
    if(config.colorGrading){
      grading=new ShaderPass(COLOR_GRADING_SHADER);
      composer.addPass(grading);
    }
    composer.addPass(new OutputPass());
    resize();
  }

  function resize(){
    if(!composer)return;
    const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(w,h);
    const pr=renderer.getPixelRatio();
    if(ao){
      const u=ao.uniforms.texelSize.value as T.Vector2;
      if(u&&typeof u.set==='function')u.set(1/Math.max(1,w*pr),1/Math.max(1,h*pr));
    }
    if(fog)fog.uniforms.aspect.value=w/h;
    const b=bokeh as unknown as {uniforms?:Record<string,{value:number}>}|null;
    if(b?.uniforms?.aspect)b.uniforms.aspect.value=w/h;
  }

  function update(state:PostFxUpdate){
    if(!composer)return;
    if(bokeh){
      const b=bokeh as unknown as {uniforms?:Record<string,{value:number}>};
      if(b.uniforms?.focus)b.uniforms.focus.value=state.focus;
      if(b.uniforms?.aperture)b.uniforms.aperture.value=.00022+state.rain*.00008;
      if(b.uniforms?.aspect)b.uniforms.aspect.value=state.width/Math.max(1,state.height);
    }
    if(fog){
      const u=fog.uniforms;
      const ss=u.sunScreen.value as T.Vector2;
      if(ss&&typeof ss.set==='function')ss.set(state.sunScreenX,state.sunScreenY);
      else if(u.sunScreen.value&&typeof u.sunScreen.value==='object'){u.sunScreen.value.x=state.sunScreenX;u.sunScreen.value.y=state.sunScreenY;}
      u.density.value=Math.max(0,Math.min(.65,state.fogDensity));
      const col=u.color.value as T.Color;
      if(col&&typeof col.copy==='function')col.copy(state.fogColor);
      u.time.value=state.time;
    }
    if(grading){
      const u=grading.uniforms;
      u.saturation.value=1.04+state.day*.04-state.rain*.2;
      u.contrast.value=1.04+state.rain*.05;
      u.warmth.value=.025+state.day*.045-state.night*.035-state.rain*.03;
      u.tint.value=state.rain*.55;
      u.vignette.value=.16+state.night*.1;
    }
    if(bloom){
      bloom.strength=.36+state.day*.1+state.night*.08;
      bloom.radius=.62;
      bloom.threshold=.78;
    }
  }

  rebuild();
  return {
    get composer(){return composer;},
    apply(next){
      const changed=next.bloom!==config.bloom||next.ambientOcclusion!==config.ambientOcclusion||next.colorGrading!==config.colorGrading||next.depthOfField!==config.depthOfField||next.volumetricFog!==config.volumetricFog;
      config={...next};
      if(changed||(!composer&&enabled()))rebuild();
      else resize();
    },
    resize,
    update,
    render(){if(composer)composer.render();else renderer.render(scene,camera);},
    dispose(){disposeComposer();}
  };
}
