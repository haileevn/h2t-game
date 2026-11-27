import {spawnSync} from 'node:child_process';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {setTimeout as sleep} from 'node:timers/promises';
const root=new URL('../',import.meta.url);
export function localOrigin(value='http://127.0.0.1:8091'){
 const u=new URL(value);
 if(!['http:','https:'].includes(u.protocol)||!['localhost','127.0.0.1','[::1]'].includes(u.hostname)||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error('Use a loopback HTTP(S) origin without credentials, path or query.');
 return u.origin;
}
export async function waitReady(origin,{attempts=30,delay=2000,request=fetch,pause=sleep}={}){
 for(let i=0;i<attempts;i++){
  try{const r=await request(new URL('/api/ready',origin),{redirect:'error',signal:AbortSignal.timeout(3000)});if(r.ok&&(await r.json()).ok===true)return true;}catch{}
  if(i+1<attempts)await pause(delay);
 }
 return false;
}
export async function main(){
 const origin=localOrigin(process.env.TEST_URL),version=JSON.parse(await readFile(new URL('package.json',root),'utf8')).version;
 const report={version,node:process.version,platform:process.platform,arch:process.arch,checkedAt:new Date().toISOString(),checks:{}};
 const run=(command,args)=>{const r=spawnSync(command,args,{cwd:root,stdio:'ignore',timeout:15000});return r.status===0?'pass':'fail';};
 const c=report.checks;c.compose=run('docker',['compose','version']);c.daemon=run('docker',['info']);c.config=c.compose==='pass'?run('docker',['compose','config','--quiet']):'skipped';
 c.readiness=await waitReady(origin,{attempts:c.daemon==='pass'?30:1})?'pass':'fail';
 c.smoke='skipped';
 if(c.readiness==='pass'){
 const r=spawnSync(process.execPath,[fileURLToPath(new URL('scripts/smoke.mjs',root))],{cwd:root,env:{...process.env,TEST_URL:origin,TEST_VERSION:version},stdio:'ignore',timeout:240000});c.smoke=r.status===0?'pass':'fail';
 }
 await mkdir(new URL('diagnostics/',root),{recursive:true,mode:0o700});
 const dest=new URL('diagnostics/runtime-'+Date.now()+'.json',root);await writeFile(dest,JSON.stringify(report,null,2)+'\n',{flag:'wx',mode:0o600});
 console.log(JSON.stringify(report,null,2));console.log('Report:',fileURLToPath(dest));console.log('No raw logs, credentials, response bodies or environment values included.');
 if(Object.values(c).some(x=>x!=='pass'))process.exitCode=1;
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1])main().catch(e=>{console.error('Runtime check failed:',e.message);process.exitCode=1;});
