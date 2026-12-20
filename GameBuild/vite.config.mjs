import {defineConfig,loadEnv} from 'vite';
import {habitatNames} from './server/names.mjs';
import {apiMiddleware} from './server/api.mjs';
export default defineConfig(({mode})=>{
  const env={...loadEnv(mode,process.cwd(),''),...process.env};
  const middleware=apiMiddleware(env,habitatNames);
  return {base:'./',build:{rollupOptions:{output:{inlineDynamicImports:true}}},plugins:[{name:'expedition-api',configureServer(server){server.middlewares.use(middleware);},configurePreviewServer(server){server.middlewares.use(middleware);}}]};
});
