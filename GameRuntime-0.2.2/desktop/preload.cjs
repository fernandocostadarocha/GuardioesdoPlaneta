const {contextBridge,ipcRenderer}=require('electron');

contextBridge.exposeInMainWorld('guardioesDesktop',{
  onQuitRequested(cb){
    if(typeof cb==='function')ipcRenderer.on('guardioes:quit-request',()=>cb());
  },
  exitApp(){ipcRenderer.send('guardioes:quit');}
});
