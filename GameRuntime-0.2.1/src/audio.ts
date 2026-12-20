export class Soundscape {
  ctx?:AudioContext; master?:GainNode; engine?:OscillatorNode; engineGain?:GainNode; noise?:AudioBufferSourceNode;
  private filter?:BiquadFilterNode;
  private ambience?:GainNode;
  private habitat=0;
  private wildlifeTimer?:ReturnType<typeof setTimeout>;
  enabled=false;
  async toggle(){
    if(!this.ctx){
      this.ctx=new AudioContext(); const c=this.ctx;
      this.master=c.createGain();this.master.gain.value=.25;this.master.connect(c.destination);
      this.engine=c.createOscillator();this.engine.type='triangle';this.engine.frequency.value=54;
      this.engineGain=c.createGain();this.engineGain.gain.value=.025;this.engine.connect(this.engineGain).connect(this.master);this.engine.start();
      const buf=c.createBuffer(1,c.sampleRate*3,c.sampleRate),a=buf.getChannelData(0);
      for(let i=0;i<a.length;i++) a[i]=Math.random()*2-1;
      this.noise=c.createBufferSource();this.noise.buffer=buf;this.noise.loop=true;
      this.filter=c.createBiquadFilter();
      this.ambience=c.createGain();
      this.noise.connect(this.filter).connect(this.ambience).connect(this.master);this.noise.start();
      const swell=c.createOscillator(),depth=c.createGain();
      swell.frequency.value=.19;depth.gain.value=.025;
      swell.connect(depth).connect(this.ambience.gain);swell.start();
      this.setHabitat(this.habitat);
    }
    this.enabled=!this.enabled;
    if(this.enabled){await this.ctx.resume();this.scheduleWildlife();}
    else {if(this.wildlifeTimer)clearTimeout(this.wildlifeTimer);await this.ctx.suspend();}
    return this.enabled;
  }
  setHabitat(index:number){
    this.habitat=index;
    if(!this.ctx||!this.filter||!this.ambience)return;
    const forest=[1,6,13].includes(index),ice=[5,11,14].includes(index);
    this.filter.type=forest?'bandpass':ice?'highpass':'lowpass';
    this.filter.frequency.setTargetAtTime(forest?1100:ice?1500:[2,7].includes(index)?700:380,this.ctx.currentTime,.3);
    this.ambience.gain.setTargetAtTime(forest?.075:.10,this.ctx.currentTime,.3);
  }
  private scheduleWildlife(){
    if(!this.enabled)return;
    if(this.wildlifeTimer)clearTimeout(this.wildlifeTimer);
    this.wildlifeTimer=setTimeout(()=>{
      if(this.enabled&&this.ctx&&this.master&&!document.hidden){
        const c=this.ctx,base=[1,6,13].includes(this.habitat)?1700:320;
        for(let i=0;i<2;i++){
          const at=c.currentTime+i*.23,o=c.createOscillator(),g=c.createGain();
          o.type='sine';o.frequency.setValueAtTime(base,at);
          o.frequency.exponentialRampToValueAtTime(base*1.32,at+.12);
          g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.025,at+.035);
          g.gain.exponentialRampToValueAtTime(.0001,at+.18);
          o.connect(g).connect(this.master);o.start(at);o.stop(at+.19);
          o.onended=()=>{o.disconnect();g.disconnect();};
        }
      }
      this.scheduleWildlife();
    },9000+Math.random()*7000);
  }
  speed(v:number){if(this.ctx&&this.engine) this.engine.frequency.setTargetAtTime(48+Math.abs(v)*3,this.ctx.currentTime,.15);}
  beep(freq=680){if(!this.ctx||!this.master||!this.enabled)return;
    const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.frequency.value=freq;
    g.gain.setValueAtTime(.14,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.24);
    o.connect(g).connect(this.master);o.start();o.stop(c.currentTime+.25);
  }
}
