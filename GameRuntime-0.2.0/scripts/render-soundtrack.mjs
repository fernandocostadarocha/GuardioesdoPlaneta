import {readFile, mkdir, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';

const themes=JSON.parse(await readFile(new URL('../content/soundtrack.json',import.meta.url),'utf8'));
const out=resolve(process.argv[2]||'release/soundtrack');
await mkdir(out,{recursive:true});
const rate=22050;
const loops=Math.max(1,Math.min(8,Number(process.argv[3])||4));
for(const theme of themes){
  const unit=30/theme.bpm, duration=unit*16*loops+1;
  const samples=new Float32Array(Math.ceil(duration*rate));
  const pitch=index=>theme.root+theme.scale[((index%theme.scale.length)+theme.scale.length)%theme.scale.length]+Math.floor(index/theme.scale.length)*12;
  function note(midi,start,length,volume,wave){
    const frequency=440*2**((midi-69)/12), first=Math.floor(start*rate),count=Math.floor(length*rate);
    for(let j=0;j<count&&first+j<samples.length;j++){
      const t=j/rate,phase=2*Math.PI*frequency*t;
      const signal=wave==='triangle'?Math.asin(Math.sin(phase))*2/Math.PI:wave==='square'?Math.sign(Math.sin(phase))*.65:wave==='sawtooth'?((phase/(2*Math.PI)+.5)%1*2-1):Math.sin(phase);
      const envelope=Math.min(1,t/.025)*Math.exp(-3*t/length);
      samples[first+j]+=signal*volume*envelope;
    }
  }
  for(let bar=0;bar<loops;bar++)for(let p=0;p<16;p++){
    const at=(bar*16+p)*unit,chord=theme.chords[Math.floor(p/4)%theme.chords.length];
    if(theme.melody[p]>=0)note(pitch(theme.melody[p]),at,unit*1.7,.19,theme.wave);
    if(p%4===0){
      note(pitch(chord[0])-24,at,unit*3.3,.18,'sine');
      for(const n of chord)note(pitch(n)-12,at,unit*3.6,.045,'sine');
    }else if(p%2===1)note(pitch(chord[(p>>1)%chord.length])+12,at,unit*.65,.025,'sine');
  }
  const wav=Buffer.alloc(44+samples.length*2);
  wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);
  wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);
  wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*2,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);
  wav.write('data',36);wav.writeUInt32LE(samples.length*2,40);
  for(let i=0;i<samples.length;i++)wav.writeInt16LE(Math.round(Math.max(-1,Math.min(1,samples[i]*.75))*32767),44+i*2);
  const name=theme.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-');
  await writeFile(resolve(out,name+'.wav'),wav);
  process.stdout.write(name+'.wav\n');
}
