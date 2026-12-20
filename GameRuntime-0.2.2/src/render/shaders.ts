/** Shaders GLSL do preset pesado: céu dinâmico, pós-processamento e atmosfera. */
import * as T from 'three';

export const SKY_VERTEX=`
varying vec3 vDir;
void main(){
  vDir=normalize(position);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
}`;

export const SKY_FRAGMENT=`
uniform vec3 top;
uniform vec3 bottom;
uniform vec3 sunColor;
uniform vec3 sunDirection;
uniform float night;
uniform float rain;
uniform float time;
varying vec3 vDir;
float hash21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
void main(){
  vec3 dir=normalize(vDir);
  float h=smoothstep(-0.18,0.72,dir.y);
  vec3 col=mix(bottom,top,h);
  float sd=max(dot(dir,normalize(sunDirection)),0.0);
  col+=sunColor*pow(sd,96.0)*0.9*(1.0-rain*0.75);
  col+=sunColor*pow(sd,10.0)*0.2*(1.0-night*0.55);
  vec2 starUv=vec2(atan(dir.z,dir.x),asin(clamp(dir.y,-1.0,1.0)))*vec2(18.0,26.0);
  float star=hash21(floor(starUv));
  float twinkle=0.65+0.35*sin(time*2.2+star*40.0);
  float stars=smoothstep(0.986,1.0,star)*smoothstep(0.06,0.4,dir.y)*night*(1.0-rain)*twinkle;
  col+=vec3(0.82,0.9,1.0)*stars;
  gl_FragColor=vec4(col,1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export const COLOR_GRADING_SHADER={
  uniforms:{
    tDiffuse:{value:null as unknown},
    saturation:{value:1.06},
    contrast:{value:1.05},
    warmth:{value:.04},
    tint:{value:0},
    vignette:{value:.16}
  },
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`
  uniform sampler2D tDiffuse;
  uniform float saturation;
  uniform float contrast;
  uniform float warmth;
  uniform float tint;
  uniform float vignette;
  varying vec2 vUv;
  void main(){
    vec4 c=texture2D(tDiffuse,vUv);
    vec3 gray=vec3(dot(c.rgb,vec3(0.2126,0.7152,0.0722)));
    c.rgb=mix(gray,c.rgb,saturation);
    c.rgb=(c.rgb-0.5)*contrast+0.5;
    c.rgb+=vec3(warmth+tint*0.015,-warmth*0.28,warmth*0.42+tint*0.07);
    vec2 q=vUv-0.5;
    c.rgb*=clamp(1.0-dot(q,q)*vignette,0.0,1.0);
    gl_FragColor=vec4(max(c.rgb,0.0),c.a);
  }`
};

export const AO_SHADER={
  uniforms:{
    tDiffuse:{value:null as unknown},
    texelSize:{value:new T.Vector2(1/1280,1/720)},
    amount:{value:.38}
  },
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`
  uniform sampler2D tDiffuse;
  uniform vec2 texelSize;
  uniform float amount;
  varying vec2 vUv;
  float luma(vec3 c){return dot(c,vec3(0.299,0.587,0.114));}
  void main(){
    vec4 c=texture2D(tDiffuse,vUv);
    vec3 n=texture2D(tDiffuse,vUv+vec2(0.0,texelSize.y*2.5)).rgb;
    vec3 s=texture2D(tDiffuse,vUv-vec2(0.0,texelSize.y*2.5)).rgb;
    vec3 e=texture2D(tDiffuse,vUv+vec2(texelSize.x*2.5,0.0)).rgb;
    vec3 w=texture2D(tDiffuse,vUv-vec2(texelSize.x*2.5,0.0)).rgb;
    float center=luma(c.rgb);
    float avg=(luma(n)+luma(s)+luma(e)+luma(w))*0.25;
    float edge=abs(luma(e)-luma(w))+abs(luma(n)-luma(s));
    float crease=clamp((avg-center)*2.2,0.0,1.0);
    float occlusion=clamp(crease*0.8+edge*0.35,0.0,1.0);
    c.rgb*=1.0-occlusion*amount;
    gl_FragColor=c;
  }`
};

export const VOLUMETRIC_FOG_SHADER={
  uniforms:{
    tDiffuse:{value:null as unknown},
    sunScreen:{value:new T.Vector2(.5,.82)},
    density:{value:.12},
    color:{value:new T.Color(.78,.88,.92)},
    time:{value:0},
    aspect:{value:16/9}
  },
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`
  uniform sampler2D tDiffuse;
  uniform vec2 sunScreen;
  uniform float density;
  uniform vec3 color;
  uniform float time;
  uniform float aspect;
  varying vec2 vUv;
  float hash21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float noise(vec2 p){
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.0-2.0*f);
    return mix(mix(hash21(i),hash21(i+vec2(1.0,0.0)),f.x),mix(hash21(i+vec2(0.0,1.0)),hash21(i+vec2(1.0,1.0)),f.x),f.y);
  }
  void main(){
    vec4 c=texture2D(tDiffuse,vUv);
    vec2 d=(vUv-sunScreen)*vec2(aspect,1.0);
    float glow=exp(-dot(d,d)*3.0);
    float hazeNoise=noise(vUv*vec2(6.0,4.0)+vec2(time*0.035,-time*0.018));
    float haze=density*(0.28+glow*0.95+hazeNoise*0.22);
    c.rgb=mix(c.rgb,color,clamp(haze,0.0,0.5));
    c.rgb+=color*glow*density*0.28;
    gl_FragColor=c;
  }`
};

export const PARTICLE_VERTEX=`
attribute float aLife;
varying float vLife;
void main(){
  vLife=aLife;
  vec4 mv=modelViewMatrix*vec4(position,1.0);
  gl_PointSize=clamp(70.0/max(1.0,-mv.z),1.0,14.0);
  gl_Position=projectionMatrix*mv;
}`;

export const PARTICLE_FRAGMENT=`
uniform vec3 color;
uniform float opacity;
varying float vLife;
void main(){
  vec2 p=gl_PointCoord-0.5;
  float d=length(p);
  if(d>0.5)discard;
  gl_FragColor=vec4(color,opacity*smoothstep(0.5,0.15,d)*vLife);
}`;
