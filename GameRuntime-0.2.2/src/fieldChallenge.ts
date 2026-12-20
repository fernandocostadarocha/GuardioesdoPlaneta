import {fieldProfiles} from './fieldProfiles';
const shuffle=<T>(a:readonly T[]):T[]=>{
  const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;
};
const btn=(text:string,value:string)=>`<button class="secondary" data-action="field" data-value="${value}">${text}</button>`;
const arrows=['↑','→','↓','←'];
export class FieldChallenge {
  private habitat=0; private mode=0; private round=0; private answer=0; private difficulty=0;
  private choices:string[]=[]; private sequence:number[]=[]; private cursor=0;
  constructor(private show:(html:string)=>void,private finish:()=>void,private feedback:(ok:boolean)=>void){}
  start(habitat:number,seed:number,mode?:number,difficulty=0){
    this.habitat=habitat;this.mode=mode??((seed%10)+10)%10;this.difficulty=Math.max(0,Math.min(4,difficulty));this.round=0;this.next();
  }
  private next(){
    this.cursor=0;
    const p=fieldProfiles[this.habitat],r=this.round;
    let title='',text='',content='';
    if(this.mode===0){
      title='Memória de sinais';this.sequence=Array.from({length:3+r+Math.min(2,this.difficulty)},()=>Math.floor(Math.random()*4));
      text='Observe a sequência. Depois, repita as setas na mesma ordem.';
      content=`<div class="target">${this.sequence.map(i=>arrows[i]).join(' ')}</div>${btn('Ocultar e começar','begin')}`;
    }else if(this.mode===1){
      title='Cálculo de amostras';const a=2+Math.floor(Math.random()*(8+this.difficulty*3)),b=2+Math.floor(Math.random()*7);
      text=`Cada coleta reúne ${a} amostras. Quantas são necessárias para ${b} coletas?`;
      const result=a*b;this.choices=shuffle([result,result+2,result+5,result-1].map(String));this.answer=this.choices.indexOf(String(result));
      content=this.options();
    }else if(this.mode===2){
      title='Classificação de campo';text=`Qual opção pertence à categoria “${p.category}”?`;
      const yes=p.yes[r%3];this.choices=shuffle([yes,...shuffle<string>(p.no).slice(0,3)]);this.answer=this.choices.indexOf(yes);content=this.options();
    }else if(this.mode===3){
      title='Padrão de sensores';const step=2+Math.floor(Math.random()*(5+this.difficulty)),start=1+Math.floor(Math.random()*5);
      text='Complete a sequência: '+Array.from({length:4},(_,i)=>start+i*step).join(' · ')+' · ?';
      const next=start+4*step;this.choices=shuffle([next,next+1,next+step,next-1].map(String));this.answer=this.choices.indexOf(String(next));content=this.options();
    }else if(this.mode===4){
      title='Navegação por grade';const start=4,target=[1,5,7,3][Math.floor(Math.random()*4)];
      text='Qual direção leva o guardião até a célula marcada?';
      content='<div class="field-grid">'+Array.from({length:9},(_,i)=>`<span>${i===start?'●':i===target?'✦':'·'}</span>`).join('')+'</div>';
      this.answer=({1:0,5:1,7:2,3:3} as Record<number,number>)[target];
      content+=`<div class="choices">${arrows.map((a,i)=>btn(a,'pick:'+i)).join('')}</div>`;
    }else if(this.mode===5){
      title='Calibração de sensor';const target=15+Math.floor(Math.random()*71);
      this.answer=target;text=`Ajuste o sensor para ${target} unidades.`;
      content=`<label>Potência <output id="field-value">50</output><input id="field-range" type="range" min="0" max="100" value="50" oninput="document.getElementById('field-value').textContent=this.value"></label>${btn('Calibrar','check')}`;
    }else if(this.mode===6){
      title='Ordenação de medidas';const nums=shuffle([2+r,7+r,12+r,17+r]);this.choices=nums.map(String);
      this.sequence=[...nums].sort((a,b)=>a-b).map(n=>this.choices.indexOf(String(n)));
      text='Selecione as medidas da menor para a maior.';content=this.options();
    }else if(this.mode===7){
      title='Gestão de energia';
      const charge=35+Math.floor(Math.random()*45),cost=5+r*3;
      text=`O sensor tem ${charge} unidades. Após três leituras de ${cost} unidades, quanto resta?`;
      const result=charge-3*cost;
      this.choices=shuffle([result,result+3,result+cost,result-2].map(String));this.answer=this.choices.indexOf(String(result));content=this.options();
    }else if(this.mode===8){
      title='Distância de rota';
      const east=2+Math.floor(Math.random()*5),north=1+r;
      text=`Uma rota percorre ${east} células a leste e ${north} ao norte. Quantas células percorre ao todo?`;
      const result=east+north;
      this.choices=shuffle([result,result+2,result+4,result-1].map(String));this.answer=this.choices.indexOf(String(result));content=this.options();
    }else{
      title='Média de amostras';
      const a=3+Math.floor(Math.random()*6),b=a+2,c=a+4;
      text=`Três sensores mediram ${a}, ${b} e ${c}. Qual é a média?`;
      this.choices=shuffle([b,b-1,b+1,c+1].map(String));this.answer=this.choices.indexOf(String(b));content=this.options();
    }
    this.render(title,text,content);
  }
  private options(){return `<div class="choices">${this.choices.map((v,i)=>btn(v,'pick:'+i)).join('')}</div>`;}
  private render(title:string,text:string,content:string){
    this.show(`<div class="eyebrow">DESAFIO DE CAMPO · ${this.round+1}/3</div><h2>${title}</h2><p>${text}</p>${content}`);
  }
  action(value:string){
    if(value==='begin'){
      this.render('Repita os sinais','Selecione as setas na ordem observada.',`<div class="choices">${arrows.map((a,i)=>btn(a,'pick:'+i)).join('')}</div>`);return;
    }
    if(value==='check'){
      const v=Number((document.getElementById('field-range') as HTMLInputElement)?.value);
      if(v!==this.answer){this.feedback(false);return;}
    }else if(value.startsWith('pick:')){
      const n=Number(value.slice(5));
      if(this.mode===0||this.mode===6){
        if(n!==this.sequence[this.cursor]){this.cursor=0;this.feedback(false);return;}
        this.cursor++;this.feedback(true);
        if(this.cursor<this.sequence.length)return;
      }else if(n!==this.answer){this.feedback(false);return;}
    }else return;
    this.feedback(true);this.round++;
    if(this.round>=3){this.finish();return;}
    this.next();
  }
}
