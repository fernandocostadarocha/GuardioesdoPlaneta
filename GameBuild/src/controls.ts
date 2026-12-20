export type ControlAction='interact'|'board'|'menu'|'close'|'start';
const dead=(v:number)=>Math.abs(v)<.16?0:Math.sign(v)*(Math.abs(v)-.16)/.84;
const clamp=(v:number)=>Math.max(-1,Math.min(1,v));
export class Controls {
  enabled=false;
  private stickX=0;private stickY=0;private pointer=-1;
  private held=new Set<string>();private previous:boolean[]=[];
  private navTime=0;
  constructor(private act:(a:ControlAction)=>void){
    const root=document.getElementById('virtual-controls')!;
    try{const v=localStorage.getItem('guardioes-controls');this.enabled=v===null?matchMedia('(pointer: coarse)').matches||innerWidth<=700:v==='on';}
    catch{this.enabled=innerWidth<=700;}
    this.updateVisibility();
    const pad=document.getElementById('stick')!,knob=document.getElementById('stick-knob')!;
    const move=(e:PointerEvent)=>{
      const r=pad.getBoundingClientRect(),radius=r.width*.32;
      let x=(e.clientX-r.left-r.width/2)/radius,y=(e.clientY-r.top-r.height/2)/radius;
      const len=Math.hypot(x,y);if(len>1){x/=len;y/=len;}
      this.stickX=x;this.stickY=y;knob.style.transform=`translate(${x*radius}px,${y*radius}px)`;
    };
    const reset=()=>{this.pointer=-1;this.stickX=this.stickY=0;knob.style.transform='';};
    pad.addEventListener('pointerdown',e=>{if(this.pointer!==-1)return;e.preventDefault();this.pointer=e.pointerId;pad.setPointerCapture(e.pointerId);move(e);});
    pad.addEventListener('pointermove',e=>{if(e.pointerId===this.pointer)move(e);});
    for(const name of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(name,reset);
    root.querySelectorAll<HTMLButtonElement>('[data-hold]').forEach(b=>{
      const key=b.dataset.hold!;
      b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);this.held.add(key);b.classList.add('pressed');});
      for(const name of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(name,()=>{this.held.delete(key);b.classList.remove('pressed');});
    });
    window.addEventListener('blur',()=>{reset();this.held.clear();});
  }
  toggle(){this.enabled=!this.enabled;try{localStorage.setItem('guardioes-controls',this.enabled?'on':'off');}catch{}this.updateVisibility();return this.enabled;}
  private updateVisibility(){document.getElementById('virtual-controls')!.hidden=!this.enabled;}
  poll(dt:number,modal:boolean,playing:boolean){
    let pads:readonly (Gamepad|null)[]=[];
    try{pads=Array.from(navigator.getGamepads?.()||[]);}catch{}
    const p=Array.from(pads).find(g=>g?.connected);
    const buttons=p?Array.from(p.buttons,b=>b.pressed||b.value>.55):[];
    const edge=(i:number)=>!!buttons[i]&&!this.previous[i];
    const axis=(i:number)=>dead(p?.axes[i]||0);
    if(this.pointer===-1&&this.enabled){
      const knob=document.getElementById('stick-knob')!,pad=document.getElementById('stick')!;
      const radius=pad.clientWidth*.32;
      knob.style.transform=`translate(${axis(0)*radius}px,${axis(1)*radius}px)`;
    }
    if(this.pointer===-1&&this.enabled){
      const knob=document.getElementById('stick-knob')!,pad=document.getElementById('stick')!;
      const radius=pad.clientWidth*.32;
      knob.style.transform=`translate(${axis(0)*radius}px,${axis(1)*radius}px)`;
    }
    if(edge(9))this.act('menu');
    if(!playing&&!modal&&edge(0))this.act('start');
    if(modal&&p){
      if(edge(1))this.act('close');
      if(edge(0)){
        const active=document.activeElement as HTMLElement|null;
        if(active?.closest('#modal'))active.click();
        else document.querySelector<HTMLElement>('#panel-body button, #panel-body input')?.focus();
      }
      this.navTime-=dt;
      const horizontal=buttons[14]||axis(0)<-.55?-1:buttons[15]||axis(0)>.55?1:0;
      const dir=buttons[12]||axis(1)<-.55?-1:buttons[13]||axis(1)>.55?1:horizontal;
      if(dir&&this.navTime<=0){
        const active=document.activeElement;
        if(horizontal&&active instanceof HTMLInputElement&&active.type==='range'){
          active.value=String(Math.max(Number(active.min),Math.min(Number(active.max),Number(active.value)+horizontal)));
          active.dispatchEvent(new Event('input',{bubbles:true}));this.navTime=.08;
          this.previous=buttons;
          return {x:0,y:0,lookX:0,lookY:0,up:false,down:false};
        }
        const items=Array.from(document.querySelectorAll<HTMLElement>('#modal button, #modal input')).filter(e=>!e.hasAttribute('disabled'));
        const n=items.indexOf(document.activeElement as HTMLElement);
        items[(n+dir+items.length)%items.length]?.focus();this.navTime=.22;
      }
    }else if(playing){
      if(edge(2))this.act('interact');
      if(edge(3))this.act('board');
    }
    this.previous=buttons;
    return {
      x:clamp((this.enabled?this.stickX:0)+axis(0)),
      y:clamp((this.enabled?this.stickY:0)+axis(1)),
      lookX:axis(2),lookY:axis(3),
      up:(this.enabled&&this.held.has('up'))||!!buttons[0],
      down:(this.enabled&&this.held.has('down'))||!!buttons[1],
    };
  }
}
