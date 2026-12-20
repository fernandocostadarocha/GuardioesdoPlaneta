import * as T from 'three';

/** Geração procedural de materiais PBR com mapas Normal, Roughness e Metallic. */
type MaterialOptions={roughness?:number;metalness?:number;maps?:boolean;normalScale?:number};
type PbrMaps={normalMap:T.CanvasTexture;roughnessMap:T.CanvasTexture;metalnessMap:T.CanvasTexture};
const materials=new Map<string,T.MeshStandardMaterial>();
const mapCache=new Map<string,PbrMaps>();
const TEXTURE_SIZE=64;

function hash2(x:number,y:number,seed:number){
  const n=Math.sin(x*127.1+y*311.7+seed*74.7)*43758.5453;
  return n-Math.floor(n);
}
function smoothNoise(x:number,y:number,seed:number){
  const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;
  const ux=fx*fx*(3-2*fx),uy=fy*fy*(3-2*fy);
  const a=hash2(ix,iy,seed),b=hash2(ix+1,iy,seed),c=hash2(ix,iy+1,seed),d=hash2(ix+1,iy+1,seed);
  return a+(b-a)*ux+(c-a)*uy+(a-b-c+d)*ux*uy;
}
function heightAt(u:number,v:number,seed:number){
  const n=smoothNoise(u*5,v*5,seed)*.6+smoothNoise(u*11,v*11,seed+3)*.3+smoothNoise(u*23,v*23,seed+7)*.1;
  return n;
}
function makeTexture(fn:(i:number,j:number)=>[number,number,number]){
  const canvas=document.createElement('canvas');canvas.width=TEXTURE_SIZE;canvas.height=TEXTURE_SIZE;
  const ctx=canvas.getContext('2d')!;
  const img=ctx.createImageData(TEXTURE_SIZE,TEXTURE_SIZE);
  for(let j=0;j<TEXTURE_SIZE;j++)for(let i=0;i<TEXTURE_SIZE;i++){
    const o=(j*TEXTURE_SIZE+i)*4,[r,g,b]=fn(i,j);
    img.data[o]=r;img.data[o+1]=g;img.data[o+2]=b;img.data[o+3]=255;
  }
  ctx.putImageData(img,0,0);
  const tex=new T.CanvasTexture(canvas);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.colorSpace=T.NoColorSpace;
  tex.needsUpdate=true;
  return tex;
}
export function proceduralMaps(color:number):PbrMaps{
  const key=(color&0xffffff).toString(16);
  const cached=mapCache.get(key);
  if(cached)return cached;
  const seed=(color&0xffff)/65535;
  const normalMap=makeTexture((i,j)=>{
    const u=i/TEXTURE_SIZE,v=j/TEXTURE_SIZE;
    const hL=heightAt((i-1)/TEXTURE_SIZE,v,seed),hR=heightAt((i+1)/TEXTURE_SIZE,v,seed);
    const hD=heightAt(u,(j-1)/TEXTURE_SIZE,seed),hU=heightAt(u,(j+1)/TEXTURE_SIZE,seed);
    const strength=2.2;
    const nx=-(hR-hL)*strength,ny=-(hU-hD)*strength,nz=1;
    const len=Math.hypot(nx,ny,nz)||1;
    return [Math.round((nx/len*.5+.5)*255),Math.round((ny/len*.5+.5)*255),Math.round((nz/len*.5+.5)*255)];
  });
  const roughnessMap=makeTexture((i,j)=>{
    const n=smoothNoise(i/TEXTURE_SIZE*7,j/TEXTURE_SIZE*7,seed+11);
    const v=Math.round(120+n*120);
    return [v,v,v];
  });
  const metalnessMap=makeTexture((i,j)=>{
    const n=smoothNoise(i/TEXTURE_SIZE*9,j/TEXTURE_SIZE*9,seed+19);
    const v=Math.round(60+n*150);
    return [v,v,v];
  });
  const maps={normalMap,roughnessMap,metalnessMap};
  mapCache.set(key,maps);
  return maps;
}
export function mat(c:number,opts:MaterialOptions={}){
  const useMaps=opts.maps!==false;
  const roughness=opts.roughness??.72,metalness=opts.metalness??.18;
  const cacheKey=(c&0xffffff).toString(16)+':'+(useMaps?'pbr':'flat')+':'+roughness+':'+metalness+':'+(opts.normalScale??.45);
  if(!materials.has(cacheKey)){
    const maps=useMaps?proceduralMaps(c):{};
    const scale=opts.normalScale??.45;
    materials.set(cacheKey,new T.MeshStandardMaterial({
      color:c,roughness,metalness,
      ...maps,
      normalScale:new T.Vector2(scale,scale)
    }));
  }
  return materials.get(cacheKey)!;
}
