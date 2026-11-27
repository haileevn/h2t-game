import {lstat} from 'node:fs/promises';
import path from 'node:path';
export const CDN='https://cdn.emulatorjs.org/stable/data/';
export function engineConfig(env=process.env){const mode=env.ENGINE_MODE||'auto';if(!['auto','local','cdn'].includes(mode))throw Error('Invalid ENGINE_MODE');return {mode,dir:path.resolve(env.ENGINE_DIR||'/engine/data'),version:env.ENGINE_VERSION||'unverified'};}
export async function engineStatus(config,check=lstat){let installed=false;try{const st=await check(path.join(config.dir,'loader.js'));installed=st.isFile()&&st.size>0}catch{};return {mode:config.mode,installed,version:config.version,source:config.mode==='cdn'?'cdn':installed?'local':config.mode==='auto'?'cdn':'unavailable',cdn:CDN};}
