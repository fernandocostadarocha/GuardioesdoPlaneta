import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,normalize,sep,extname} from 'node:path';
import {timingSafeEqual} from 'node:crypto';
import {fileURLToPath} from 'node:url';

const mime={
  '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.mjs':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml',
  '.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon',
  '.wasm':'application/wasm','.mp4':'video/mp4','.wav':'audio/wav','.zip':'application/zip',
  '.apk':'application/vnd.android.package-archive','.txt':'text/plain; charset=utf-8'
};

function safeEqual(a,b){
  const x=Buffer.from(String(a)),y=Buffer.from(String(b));
  return x.length===y.length&&timingSafeEqual(x,y);
}
function authorized(req,url,token){
  if(!token)return true;
  const cookie=req.headers.cookie||'';
  if(cookie.split(';').some(c=>safeEqual(c.trim(),'guardioes_access='+token)))return true;
  const provided=url.searchParams.get('token');
  return !!provided&&safeEqual(provided,token);
}

export function createPrivateServer({root=resolve(process.env.SITE_ROOT||'build/pages'),token=process.env.PRIVATE_SERVER_TOKEN||''}={}){
  const rootDir=resolve(root);
  return createServer(async(req,res)=>{
    try{
      const url=new URL(req.url||'/','http://localhost');
      if(token&&!authorized(req,url,token)){
        res.writeHead(401,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
        res.end('<!doctype html><meta charset="utf-8"><title>Acesso privado</title><body style="font:16px system-ui;background:#0b2029;color:#f1f3e9;padding:40px"><h1>Acesso privado</h1><p>Abra esta página com <code>?token=SEU_TOKEN</code> para liberar o acesso.</p></body>');
        return;
      }
      if(token&&url.searchParams.has('token')){
        res.setHeader('Set-Cookie',`guardioes_access=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000`);
        url.searchParams.delete('token');
        res.writeHead(302,{Location:url.pathname+url.search});
        res.end();
        return;
      }
      let pathname;
      try{pathname=decodeURIComponent(url.pathname);}catch{res.writeHead(400).end('Bad request');return;}
      if(pathname.endsWith('/'))pathname+='index.html';
      const file=resolve(rootDir,'.'+normalize(pathname));
      if(file!==rootDir&&!file.startsWith(rootDir+sep)){res.writeHead(403).end('Forbidden');return;}
      let info;
      try{info=await stat(file);}catch{res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'}).end('Não encontrado');return;}
      if(info.isDirectory()){res.writeHead(302,{Location:url.pathname.replace(/\/?$/,'/')}).end();return;}
      const data=await readFile(file);
      res.writeHead(200,{
        'Content-Type':mime[extname(file).toLowerCase()]||'application/octet-stream',
        'Content-Length':data.length,
        'Cache-Control':file.endsWith('.html')?'no-cache':'public, max-age=3600',
        'X-Content-Type-Options':'nosniff',
        'Referrer-Policy':'strict-origin-when-cross-origin'
      });
      res.end(data);
    }catch(error){
      res.writeHead(500,{'Content-Type':'text/plain; charset=utf-8'});
      res.end('Erro interno do servidor privado: '+error.message);
    }
  });
}

const entry=process.argv[1]&&resolve(process.argv[1]);
if(entry===fileURLToPath(import.meta.url)){
  const root=resolve(process.env.SITE_ROOT||'build/pages');
  const host=process.env.HOST||'127.0.0.1';
  const port=Number(process.env.PORT||8787);
  const token=process.env.PRIVATE_SERVER_TOKEN||'';
  const server=createPrivateServer({root,token});
  server.listen(port,host,()=>{
    console.log(`Servidor privado de Guardiões do Planeta em http://${host}:${port}/`);
    console.log(`Raiz: ${root}`);
    if(token)console.log('Acesso protegido por token: abra http://'+host+':'+port+'/?token=SEU_TOKEN');
    console.log('Jogo online (Wasm): http://'+host+':'+port+'/servidor.html');
    console.log('Jogo direto: http://'+host+':'+port+'/jogar/');
  });
}
