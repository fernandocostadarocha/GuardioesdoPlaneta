import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {habitats,objects} from './data';
import {prop,ball,shape} from './models';
import {fieldProfiles} from './fieldProfiles';
export type Site={x:number,z:number,y:number,done:boolean,kind:'resgate'|'gelo'|'sensor'|'barreira'};
export class World {
  group=new T.Group();
  sites:Site[]=[];
  solids:{x:number,z:number,r:number,top:number}[]=[];
  markers:T.Group[]=[];
  fish:T.Group[]=[];
  water!:T.Mesh;
  index=0;
  height(x:number,z:number) {
    const r=Math.sqrt((x/78)**2+(z/69)**2);
    const wave=Math.sin(x*.083+this.index)*Math.cos(z*.071)*2.1+Math.sin(x*.15+z*.11)*.65;
    const hills= Math.max(0,1-r)* (7+4*Math.sin(x*.043+this.index)*Math.cos(z*.047));
    const kind=habitats[this.index][1];
    const relief=kind==='deserto'?Math.sin(x*.13+z*.07)*2:kind==='cidade'?Math.sin(z*.055)*3:
      kind==='vulcanico'?Math.cos(Math.hypot(x,z)*.11)*3:
      kind==='cristal'?Math.sin(x*.17)*Math.cos(z*.12)*2:
      kind==='aereo'?Math.sin(z*.08+x*.05)*3:kind==='manguezal'?Math.sin(x*.12+z*.1):0;
    return Math.max(-12,Math.min(17,(1-r)*10+wave*Math.max(0,1-r*.65)+hills+relief-1.3));
  }
  build(index:number,route=1) {
    this.dispose(); this.index=index; this.group=new T.Group(); this.sites=[]; this.solids=[]; this.markers=[]; this.fish=[];
    let seed=231+index*977;
    const rand=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
    const [,kind,soil,sea,green]=habitats[index];
    const geo=new T.PlaneGeometry(240,220,72,66); geo.rotateX(-Math.PI/2);
    const pos=geo.attributes.position; const colors=[];
    const sand=new T.Color(soil), grass=new T.Color(green), deep=new T.Color(0x8f9d83);
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),z=pos.getZ(i),h=this.height(x,z); pos.setY(i,h);
      const col=h<-.3?deep.clone().lerp(sand,.45):sand.clone().lerp(grass,Math.min(1,Math.max(0,(h-.5)/3)));
      col.multiplyScalar(.92+rand()*.12); colors.push(col.r,col.g,col.b);
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3)); geo.computeVertexNormals();
    const land=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.9,metalness:.04,flatShading:false})); land.receiveShadow=true; this.group.add(land);
    const waterGeo=new T.PlaneGeometry(550,550,24,24); waterGeo.rotateX(-Math.PI/2);
    this.water=new T.Mesh(waterGeo,new T.MeshStandardMaterial({color:sea,transparent:true,opacity:.76,roughness:.22,metalness:.18,side:T.DoubleSide}));
    this.group.add(this.water);
    // Batch static scenery by material for a small number of draw calls.
    const batches=new Map<T.Material,T.BufferGeometry[]>();
    for(let i=0;i<75;i++){
      const x=(rand()-.5)*150,z=(rand()-.5)*130,h=this.height(x,z);
      if(h<.15 || Math.abs(x)<6) continue;
      let k=3;
      if(kind==='vulcanico') k=rand()<.65?3:4;
      else if(kind==='cristal') k=rand()<.75?4:3;
      else if(kind==='manguezal') k=rand()<.65?1:6;
      else if(kind==='aereo') k=rand()<.6?7:3;
      else if(kind==='cidade') k=rand()<.55?10:2;
      else if(kind==='gelo') k=rand()<.65?21:3;
      else if(kind==='deserto') k=rand()<.55?20:3;
      else if(kind==='oceano') k=rand()<.6?5:6;
      else k=rand()<.65?(kind==='floresta'?0:rand()<.5?1:2):rand()<.6?7:3;
      const o=prop(k); o.position.set(x,h-.12,z); o.rotation.y=rand()*Math.PI*2;
      const scale=.65+rand()*1.35; o.scale.setScalar(scale); o.updateMatrixWorld(true);
      o.traverse(m=>{if(m instanceof T.Mesh){
        const clone=m.geometry.clone().applyMatrix4(m.matrixWorld);
        const material=m.material as T.Material;
        if(!batches.has(material)) batches.set(material,[]); batches.get(material)!.push(clone);
      }});
      if([0,1,2,3,10,21].includes(k)) this.solids.push({x,z,r:scale*.7,top:h+scale*2.8});
    }
    for(const [material,geos] of batches){
      const merged=mergeGeometries(geos,false);
      if(merged){const m=new T.Mesh(merged,material);m.castShadow=true;m.receiveShadow=true;this.group.add(m);}
      geos.forEach(g=>g.dispose());
    }
    // Sites form a navigable route from the coastal launch point.
    for(let i=0;i<6;i++){
      const offset=route===1?0:Math.sin(route*1.7)*8;
      const x=[0,18,-22,28,-32,0][i]+offset,z=[20,2,-8,-27,-32,-48][i]+Math.cos(route*.8)*Math.min(5,(route-1)*.15),y=Math.max(0,this.height(x,z));
      const kind=(['sensor','resgate','barreira'] as const)[i%3];
      this.sites.push({x,z,y,done:false,kind});
      const g=new T.Group();g.position.set(x,y,z);
      const ring=shape(g,new T.TorusGeometry(2,.12,8,40),0xffcf69,0,.22,0);ring.rotation.x=Math.PI/2;
      const beacon=shape(g,new T.OctahedronGeometry(.65),0xffcb54,0,3.3,0);beacon.name='beacon';
      if(kind==='barreira'){
        for(let j=0;j<3;j++){
          const item=prop(fieldProfiles[index].prop);
          const formation=route%3;
          item.position.set((j-1)*1.15,0,(j%2)*(.65+formation*.4));
          item.rotation.y=j*1.9+route*.13;item.scale.setScalar(1.1+(j===1?.5:0));
          if(formation===1)item.scale.y*=1.45;
          if(formation===2)item.scale.z*=1.6;
          g.add(item);
        }
      }else g.add(prop(kind==='resgate'?25:27));
      this.group.add(g);this.markers.push(g);
    }
    for(let i=0;i<5;i++){
      const f=new T.Group();ball(f,0xf1a85a,0,0,0,.32,.23,.7);
      const tail=shape(f,new T.ConeGeometry(.28,.5,3),0xf5cb65,0,0,-.65);tail.rotation.x=-Math.PI/2;
      f.position.set((rand()-.5)*160,-1-rand()*3,(rand()-.5)*150);this.group.add(f);this.fish.push(f);
    }
    return this.group;
  }
  update(t:number,target=-1){
    if(this.water) this.water.position.y=Math.sin(t*.7)*.06;
    this.markers.forEach((g,i)=>{
      const b=g.getObjectByName('beacon');if(b){b.rotation.y=t*1.4;b.position.y=3.3+Math.sin(t*2+i)*.25;b.scale.setScalar(i===target?1.75:1);}
      g.visible=!this.sites[i].done;
    });
    this.fish.forEach((f,i)=>{f.position.x+=Math.sin(t*.5+i)*.018;f.rotation.y=Math.sin(t*.4+i)*.7;});
  }
  dispose(){
    // Materials are shared by factories; release only per-world geometry.
    this.group.traverse(o=>{if(o instanceof T.Mesh) o.geometry.dispose();});
    this.group.removeFromParent();
  }
}
