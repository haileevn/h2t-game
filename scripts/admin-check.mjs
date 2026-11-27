import {readFile} from 'node:fs/promises';
import {parseEnv} from 'node:util';
import {localOrigin} from './runtime-check.mjs';
// Local acceptance only. Never print credentials or session tokens.
async function main(){
 const env=parseEnv(await readFile(new URL('../.env',import.meta.url),'utf8'));
 const origin=localOrigin(process.env.TEST_URL||`http://127.0.0.1:${env.ARCADE_PORT||8091}`);
 if(!env.ADMIN_EMAIL||!env.ADMIN_PASSWORD)throw Error('Run npm run setup first.');
 let cookie='';
 const request=(path,method='GET',data)=>fetch(new URL(path,origin),{method,redirect:'error',signal:AbortSignal.timeout(15000),headers:{'Content-Type':'application/json',Origin:origin,...(cookie?{Cookie:cookie}:{})},body:data?JSON.stringify(data):undefined});
 const check=(ok,label)=>{if(!ok)throw Error(label);console.log('PASS '+label)};
 try{
  check((await request('/api/admin/games')).status===403,'guest denied');
  const login=await request('/api/login','POST',{email:env.ADMIN_EMAIL,password:env.ADMIN_PASSWORD});
  check(login.ok,'admin login');
  cookie=login.headers.get('set-cookie')?.split(';')[0]||'';
  check(cookie.startsWith('retro_session='),'session cookie issued');
  check((await login.json()).role==='admin','admin role');
  check((await (await request('/api/me')).json())?.role==='admin','authenticated session');
  check((await request('/api/admin/games')).ok,'admin API authorized');
  check((await request('/api/logout','POST')).ok,'logout');
  check(await (await request('/api/me')).json()===null,'session invalidated');
  cookie='';
 }finally{if(cookie)await request('/api/logout','POST').catch(()=>{});}
 console.log('8/8 admin acceptance checks passed. No credentials printed.');
}
main().catch(e=>{console.error('FAIL admin acceptance:',e.message);process.exitCode=1;});
