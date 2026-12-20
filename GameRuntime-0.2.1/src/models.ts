import * as T from 'three';
import {heroes,vehicles} from './data';
const materials = new Map<string,T.MeshStandardMaterial>();
const mapCache=new Map<string,T.CanvasTexture>();

/** Gera mapas procedurais Normal / Roughness / Metallic para o material padrão. */
function proceduralMaps(c:number){
  const key=c.toString(16);
  if(mapCache.has('n'+key)){
    return {
      normalMap:mapCache.get('n'+key)!,
      roughnessMap:mapCache.get('r'+key)!,
      metalnessMap:mapCache.get('m'+key)!
    };
  }
  const size=64;
  const fill=(fn:(i:number,j:number)=>[number,number,number])=>{
    const canvas=document.createElement('canvas');canvas.width=size;canvas.height=size;
    const ctx=canvas.getContext('2d')!;
    const img=ctx.createImageData(size,size);
    for(let j=0;j<size;j++)for(let i=0;i<size;i++){
      const o=(j*size+i)*4,[r,g,b]=fn(i,j);
      img.data[o]=r;img.data[o+1]=g;img.data[o+2]=b;img.data[o+3]=255;
    }
    ctx.putImageData(img,0,0);
    const tex=new T.CanvasTexture(canvas);tex.wrapS=tex.wrapT=T.RepeatWrapping;return tex;
  };
  const normalMap=fill((i,j)=>[128+(Math.sin(i*.4+c)*40)|0,128+(Math.cos(j*.35+c)*40)|0,255]);
  const roughnessMap=fill((i,j)=>{const v=150+((Math.sin(i*.7)+Math.cos(j*.5))*20)|0;return [v,v,v];});
  const metalnessMap=fill((i,j)=>{const v=((i^j)&8)?40:12;return [v,v,v];});
  mapCache.set('n'+key,normalMap);mapCache.set('r'+key,roughnessMap);mapCache.set('m'+key,metalnessMap);
  return {normalMap,roughnessMap,metalnessMap};
}

export function mat(c:number,opts:{roughness?:number;metalness?:number;maps?:boolean}={}) {
  const useMaps=opts.maps!==false;
  const cacheKey=c.toString(16)+':'+(useMaps?'pbr':'flat')+':'+(opts.roughness??.72)+':'+(opts.metalness??.08);
  if (!materials.has(cacheKey)) {
    const maps=useMaps?proceduralMaps(c):{};
    materials.set(cacheKey,new T.MeshStandardMaterial({
      color:c,roughness:opts.roughness??.72,metalness:opts.metalness??.08,
      ...maps,normalScale:new T.Vector2(.35,.35)
    }));
  }
  return materials.get(cacheKey)!;
}
const sphere = new T.SphereGeometry(1,10,7);
export function shape(parent:T.Object3D,geo:T.BufferGeometry,c:number,x:number,y:number,z:number) {
  const m=new T.Mesh(geo,mat(c)); m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; parent.add(m); return m;
}
export function ball(p:T.Object3D,c:number,x:number,y:number,z:number,a:number,b:number,d:number) {
  const m=shape(p,sphere,c,x,y,z); m.scale.set(a,b,d); return m;
}
export function box(p:T.Object3D,c:number,x:number,y:number,z:number,a:number,b:number,d:number) {
  return shape(p,new T.BoxGeometry(a,b,d),c,x,y,z);
}
export function cone(p:T.Object3D,c:number,x:number,y:number,z:number,a:number,b:number,h:number,n=12) {
  return shape(p,new T.CylinderGeometry(a,b,h,n),c,x,y,z);
}
export function hero(index:number,paint?:number,accessory=0) {
  const g=new T.Group(), c=paint??heroes[index][1], skin=[0xd99569,0x9d6044,0xf0b28a,0xb87e59,0xe3a27c,0xa96e4c,0xe8a97c,0xd69c78][index];
  for(const s of [-1,1]) {
    box(g,0x263d56,s*.19,.35,0,.25,.65,.29);
    ball(g,c,s*.19,.09,.09,.19,.12,.29);
    ball(g,skin,s*.57,.83,0,.15,.18,.15);
    const arm=ball(g,c,s*.43,1.04,0,.16,.32,.18); arm.rotation.z=s*.3;
  }
  ball(g,c,0,1,0,.43,.49,.27);
  box(g,0xf3cb62,0,.77,.01,.69,.1,.48);
  box(g,0x24465b,0,1.03,-.27,.48,.55,.23);
  ball(g,skin,0,1.65,0,.4,.43,.37);
  ball(g,[0x49302b,0x292933,0x563556,0x45332b,0x714b31,0x332526,0x795237,0x252c37][index],0,1.91,-.07,.42,.24,.39);
  for(const s of [-1,1]) ball(g,0x192c38,s*.15,1.68,.33,.071,.09,.052);
  const ring=shape(g,new T.TorusGeometry(.4,.065,8,24),c,0,1.85,0); ring.rotation.x=Math.PI/2;
  if(accessory===1){
    for(const s of [-1,1])ball(g,0x60d4df,s*.16,1.78,.35,.15,.1,.07);
    box(g,0x344e67,0,1.78,.36,.1,.045,.06);
  }else if(accessory===2){
    cone(g,0xf1c263,.3,2.07,0,.025,.035,.4,6);
    ball(g,0x75e2d3,.3,2.29,0,.09,.09,.09);
  }
  if(index>=5){
    box(g,0xf2c763,0,1.18,.25,.26,.12,.06);
    for(const s of [-1,1])ball(g,c,s*.37,1.3,0,.19,.15,.22);
  }
  return g;
}
export function airship(index:number,paint?:number) {
  const g=new T.Group(), c=paint??vehicles[index][1];
  const width=[1.35,1.55,1.18,1.43,1.3,1.65,1.1][index],length=[2.7,2.35,3.15,2.6,2.9,2.45,3.25][index];
  ball(g,c,0,1.3,0,width,1.12,length);
  ball(g,0xe4f3e9,0,.96,0,1.28,.67,2.52);
  ball(g,0x294e65,0,.35,.15,.83,.57,1.17);
  ball(g,0x65d5e4,0,.49,.88,.69,.43,.55);
  const stripe=shape(g,new T.TorusGeometry(1.17,.055,8,40),0xf5d078,0,1.3,0); stripe.rotation.y=Math.PI/2; stripe.scale.x=2.2;
  for(const s of [-1,1]) {
    ball(g,c,s*1.32,.82,-.42,.43,.4,.8);
    const prop=box(g,0x294759,s*1.32,.82,-1.15,.12,1,.09); prop.name='propeller';
  }
  const fin=box(g,c,0,1.6,-2.3,.14,1.1,1); fin.rotation.x=-.3;
  if(index>0)for(const s of [-1,1]){
    const wing=box(g,c,s*1.45,.72,-.8,1.1,.12,.75);wing.rotation.z=s*.15;
    if(index===2)ball(g,0x70d3e0,s*.7,1.9,-1.4,.22,.4,.5);
  }
  if(index===3)cone(g,0xf2c75b,0,2.4,-.5,.15,.35,.5,6);
  if(index===4)for(const s of [-1,1])cone(g,c,s*.8,2.1,-.5,.12,.32,.9,6);
  if(index===5){const r=shape(g,new T.TorusGeometry(1.48,.12,8,32),0x8ae6ec,0,1.25,0);r.rotation.x=Math.PI/2;}
  if(index===6)for(const s of [-1,1])ball(g,0xa8e7eb,s*.8,1.9,-1.4,.27,.35,.65);
  return g;
}
export function prop(kind:number) {
  const g=new T.Group();
  switch(kind) {
    case 0: cone(g,0x76513d,0,.5,0,.17,.23,1); cone(g,0x367b4b,0,1.6,0,.06,1,2); break;
    case 1: cone(g,0x9c7348,0,1.3,0,.16,.26,2.6); for(let i=0;i<7;i++){const a=i*.898; const l=ball(g,0x51a958,Math.cos(a)*.8,2.6,Math.sin(a)*.8,1,.16,.32); l.rotation.y=-a;} break;
    case 2: cone(g,0x805738,0,.7,0,.17,.27,1.4); ball(g,0x4e9c56,0,1.9,0,1.1,1.1,1.1); break;
    case 3: shape(g,new T.DodecahedronGeometry(1,0),0x8b9291,0,.45,0).scale.y=.65; break;
    case 4: cone(g,0x78d4e7,0,.8,0,.05,.55,1.6,5); break;
    case 5: case 6: for(let i=0;i<5;i++){const m=cone(g,kind===5?0xf17d79:0x42a984,(i-2)*.24,.55,Math.sin(i)*.25,.04,.18,.8+i%3*.3); m.rotation.z=(i-2)*-.14;} break;
    case 7: ball(g,0x71a457,0,.4,0,.09,.5,.09); for(let i=0;i<5;i++) ball(g,0xf28c9b,Math.cos(i*1.256)*.25,.85,Math.sin(i*1.256)*.25,.18,.17,.18); break;
    case 8: case 14: case 18: case 27: cone(g,0xf0a846,0,.35,0,.32,.56,.7); ball(g,0x48c9c2,0,.8,0,.32,.32,.32); break;
    case 9: case 11: cone(g,0xf0d9aa,0,1.25,0,.4,.7,2.5); box(g,0x42768c,0,2.6,0,1, .65,1); cone(g,0xe17d53,0,3.1,0,0,.85,.55,4); break;
    case 10: box(g,0xf0c88e,0,1,0,2,2,2); cone(g,0xc56f4b,0,2.4,0,0,1.65,1,4).rotation.y=Math.PI/4; break;
    case 12: box(g,0x9d6942,0,.55,0,1.7,.18,.7); for(const s of [-1,1]) box(g,0x455967,s*.65,.28,0,.13,.55,.6); break;
    case 13: box(g,0xc38b51,0,.5,0,1,1,1); break;
    case 15: box(g,0x936c49,0,.35,0,2,.25,3); break;
    case 16: cone(g,0x806149,0,.65,0,.08,.08,1.3); box(g,0xf3c66d,0,1.2,0,1,.5,.12); break;
    case 17: cone(g,0xa96d43,0,.55,0,.43,.43,1.1); break;
    case 19: cone(g,0xe1c6a2,0,.4,0,.17,.24,.8); ball(g,0xe06c59,0,.8,0,.6,.3,.6); break;
    case 20: cone(g,0x50965e,0,.9,0,.22,.28,1.8); box(g,0x50965e,.3,1,0,.6,.25,.25); break;
    case 21: shape(g,new T.IcosahedronGeometry(.85,0),0xa7dce8,0,.5,0); break;
    case 22: cone(g,0x768c99,0,.9,0,.06,.1,1.8); ball(g,0xf0bb52,0,1.8,0,.26,.26,.26); break;
    case 23: box(g,0x326b98,0,.8,0,1.5,.12,1); cone(g,0x607d89,0,.4,0,.09,.13,.8); break;
    case 24: cone(g,0x879da6,0,1,0,.09,.2,2); ball(g,0x67b8c1,0,2,0,.3,.3,.3); break;
    case 25: ball(g,0x98774b,0,.2,0,.7,.22,.7); break;
    case 26: cone(g,0x668b49,0,.6,0,.08,.1,1.2); ball(g,0xe78a48,0,1.15,0,.37,.37,.37); break;
  }
  return g;
}
