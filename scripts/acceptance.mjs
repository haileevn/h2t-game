import {spawnSync} from 'node:child_process';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {parseEnv} from 'node:util';
import {localOrigin} from './runtime-check.mjs';
const root=new URL('../',import.meta.url);
export const manualGates=['browser_visual','rom_refresh_and_container_restart','wasm_playback','native_shader','save_load','two_player_video_audio_input','internet_turn','physical_mobile_tv','isolated_backup_restore','coolify_deployment'];
export function summarize(status,manual=manualGates){return {automated:Object.values(status).every(x=>x==='PASS')?'PASS':Object.values(status).includes('FAIL')?'FAIL':'BLOCKED',manual:Object.fromEntries(manual.map(k=>[k,'NOT_TESTED'])),stable:false};}
export async function main(){
 const pkg=JSON.parse(await readFile(new URL('package.json',root),'utf8'));
 let config={};try{config=parseEnv(await readFile(new URL('.env',root),'utf8'))}catch(e){if(e.code!=='ENOENT')throw e;}
 const origin=localOrigin(process.env.TEST_URL||`http://127.0.0.1:${config.ARCADE_PORT||8091}`);
 const checks={};
 function run(key,args,timeout){const r=spawnSync(process.execPath,args,{cwd:root,env:{...process.env,TEST_URL:origin,TEST_VERSION:pkg.version},stdio:'ignore',timeout});checks[key]=r.status===0?'PASS':'FAIL';console.log(checks[key],key);}
 run('regression',['--test',...await (await import('node:fs/promises')).readdir(root).then(a=>a.filter(x=>x.endsWith('.test.js')))],120000);
 run('runtime',['scripts/runtime-check.mjs'],420000);
 for(const [key,script] of [['admin','admin-check.mjs'],['online_http','online-check.mjs'],['rom_http','rom-persistence-check.mjs']]){
  if(checks.runtime!=='PASS'||(key!=='online_http'&&(!config.ADMIN_EMAIL||!config.ADMIN_PASSWORD))){checks[key]='BLOCKED';console.log('BLOCKED',key);continue;}
  run(key,['scripts/'+script],240000);
 }
 const report={version:pkg.version,checkedAt:new Date().toISOString(),checks,...summarize(checks)};
 await mkdir(new URL('diagnostics/',root),{recursive:true,mode:0o700});const dest=new URL('diagnostics/acceptance-'+Date.now()+'.json',root);await writeFile(dest,JSON.stringify(report,null,2)+'\n',{flag:'wx',mode:0o600});console.log(JSON.stringify(report,null,2));console.log('Report:',fileURLToPath(dest));if(report.automated!=='PASS')process.exitCode=1;
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1])main().catch(()=>{console.error('Acceptance runner failed; check local configuration.');process.exitCode=1;});
