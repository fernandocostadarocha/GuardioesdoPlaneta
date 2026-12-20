/** Configuração pura dos presets gráficos (estável/modesto e pesado). */
const BASE={
  bloom:false,ambientOcclusion:false,colorGrading:false,depthOfField:false,
  softShadows:false,volumetricFog:false,weather:false,directionalLights:false,
  dayNight:false,rain:false,wind:false,seaState:false,pixelRatioCap:.85
};
const MODEST={...BASE,tier:'modest'};
const HEAVY={
  ...BASE,tier:'heavy',
  bloom:true,ambientOcclusion:true,colorGrading:true,depthOfField:true,
  softShadows:true,volumetricFog:true,weather:true,directionalLights:true,
  dayNight:true,rain:true,wind:true,seaState:true,pixelRatioCap:1.5
};
export function configFor(tier){
  return tier==='heavy'?{...HEAVY}:{...MODEST};
}
export const QUALITY_DEFAULT='modest';
