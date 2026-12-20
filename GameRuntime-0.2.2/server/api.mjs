export function apiMiddleware(env,names){
  const respond=(res,status,body,type='application/json')=>{
    res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store'});
    res.end(type==='application/json'?JSON.stringify(body):body);
  };
  return async(req,res,next)=>{
    const path=(req.url||'').split('?')[0];
    if(!path.startsWith('/api/'))return next();
    try{
      if(req.headers.origin && new URL(req.headers.origin).host!==req.headers.host)
        return respond(res,403,{error:'Origem inválida.'});
      let body={};
      if(req.method==='POST'){
        let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>4096)return respond(res,413,{error:'Pedido muito grande.'});}
        body=JSON.parse(raw||'{}');
      }
      if(path==='/api/speech'&&req.method==='POST'){
        if(!env.ELEVENLABS_API_KEY||!env.ELEVENLABS_VOICE_ID)return respond(res,503,{error:'Configure ELEVENLABS_API_KEY e ELEVENLABS_VOICE_ID no servidor.'});
        const lines=['Olá, guardião! Siga os sinais dourados para explorar e proteger os habitats.','Muito bem! Continue sua expedição e descubra novos habitats.'];
        const text=lines[body.line===1?1:0];
        const r=await fetch('https://api.elevenlabs.io/v1/text-to-speech/'+encodeURIComponent(env.ELEVENLABS_VOICE_ID),{
          method:'POST',headers:{'xi-api-key':env.ELEVENLABS_API_KEY,'Content-Type':'application/json',Accept:'audio/mpeg'},
          body:JSON.stringify({text,model_id:'eleven_multilingual_v2'}),signal:AbortSignal.timeout(30000)
        });
        if(!r.ok)throw Error('ElevenLabs retornou '+r.status);
        return respond(res,200,Buffer.from(await r.arrayBuffer()),'audio/mpeg');
      }
      if((path==='/api/video'||path==='/api/image')&&req.method==='POST'){
        if(!env.VIDOGRID_API_KEY)return respond(res,503,{error:'Configure VIDOGRID_API_KEY no servidor.'});
        const name=names[Number.isInteger(body.habitat)&&body.habitat>=0&&body.habitat<names.length?body.habitat:0];
        const form=new FormData();
        form.set('prompt','Cinematic family-friendly 3D animated adventure scene, original colorful explorers in a small teal airship above '+name+', lush environmental detail, warm light, smooth camera movement, no text.');
        if(path==='/api/video'){form.set('aspect_ratio','16:9');form.set('resolution','720p');}
        const endpoint=path==='/api/video'?'video-gen/grok-imagine-video-1.5':'imagen/grok';
        const r=await fetch('https://api.vidogrid.ai/uapi/v1/'+endpoint,{method:'POST',headers:{'x-api-key':env.VIDOGRID_API_KEY},body:form,signal:AbortSignal.timeout(30000)});
        if(!r.ok)throw Error('VidoGrid retornou '+r.status);
        return respond(res,200,await r.json());
      }
      const match=path.match(/^\/api\/video\/([a-zA-Z0-9-]{8,80})$/);
      if(match&&req.method==='GET'){
        if(!env.VIDOGRID_API_KEY)return respond(res,503,{error:'Configure VIDOGRID_API_KEY no servidor.'});
        const r=await fetch('https://api.vidogrid.ai/uapi/v1/history/'+match[1],{headers:{'x-api-key':env.VIDOGRID_API_KEY},signal:AbortSignal.timeout(30000)});
        if(!r.ok)throw Error('VidoGrid retornou '+r.status);
        return respond(res,200,await r.json());
      }
      return respond(res,404,{error:'Rota não encontrada.'});
    }catch(err){return respond(res,502,{error:err.message||'Falha na integração.'});}
  };
}
