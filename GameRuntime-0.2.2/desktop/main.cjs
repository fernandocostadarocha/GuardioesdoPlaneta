const {app,BrowserWindow,ipcMain}=require('electron');
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const root=app.isPackaged?path.join(process.resourcesPath,'web'):path.resolve(__dirname,'../build/web');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json',
  '.svg':'image/svg+xml','.mp4':'video/mp4','.wav':'audio/wav','.png':'image/png'};
let server,win,allowClose=false;
app.whenReady().then(()=>{
  ipcMain.on('guardioes:quit',()=>{
    allowClose=true;
    if(win&&!win.isDestroyed())win.close();
  });
  server=http.createServer((req,res)=>{
    let pathname;try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{res.writeHead(400).end();return;}
    const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
    if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
    fs.stat(file,(err,stat)=>{
      if(err||!stat.isFile()){res.writeHead(404).end();return;}
      res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Content-Length':stat.size});
      fs.createReadStream(file).pipe(res);
    });
  });
  server.listen(0,'127.0.0.1',()=>{
    win=new BrowserWindow({
      width:1200,height:760,minWidth:360,minHeight:480,backgroundColor:'#103845',title:'Guardiões do Planeta',
      webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false}
    });
    win.webContents.on('render-process-gone',()=>{allowClose=true;if(win&&!win.isDestroyed())win.close();});
    win.on('close',e=>{
      if(allowClose||!win||win.webContents.isDestroyed()||win.webContents.isLoadingMainFrame())return;
      e.preventDefault();
      win.webContents.send('guardioes:quit-request');
    });
    win.loadURL('http://127.0.0.1:'+server.address().port+'/');
  });
});
app.on('window-all-closed',()=>app.quit());
app.on('will-quit',()=>server?.close());
