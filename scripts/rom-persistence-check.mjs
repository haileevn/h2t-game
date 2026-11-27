// Optional local acceptance. Uses existing admin account and only removes the diagnostic ROM if this test created it.
import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {parseEnv} from 'node:util';import {createHash} from 'node:crypto';import {localOrigin} from './runtime-check.mjs';
const env=parseEnv(await readFile(new URL('../.env',import.meta.url),'utf8'));const origin=localOrigin(process.env.TEST_URL||`http://127.0.0.1:${env.ARCADE_PORT||8091}`);let cookie='',created=null,passed=0;
async function req(path,{method='GET',data,anonymous=false}={}){return fetch(new URL(path,origin),{method,redirect:'error',signal:AbortSignal.timeout(15000),headers:{Origin:origin,...(!anonymous&&cookie?{Cookie:cookie}:{}),...(data instanceof FormData?{}:data?{'Content-Type':'application/json'}:{})},body:data instanceof FormData?data:data?JSON.stringify(data):undefined})}
function check(ok,label){assert.ok(ok,label);passed++;console.log('PASS '+label)}
try{
 const login=await req('/api/login',{method:'POST',data:{email:env.ADMIN_EMAIL,password:env.ADMIN_PASSWORD}});check(login.ok,'account login');cookie=login.headers.get('set-cookie')?.split(';')[0]||'';if(!cookie)throw Error('Missing session');
 const bytes=await readFile(new URL('../diagnostic.nes',import.meta.url));const hash=createHash('sha256').update(bytes).digest('hex');const fd=new FormData();fd.append('rom',new Blob([bytes]),'h2t-diagnostic-test.nes');fd.append('name','H2T Diagnostic persistence check');fd.append('system','NES');const r=await req('/api/me/roms',{method:'POST',data:fd});check(r.ok,'private upload');const g=await r.json();if(r.status===201)created=g.id;check(g.hash===hash,'server SHA-256');
 const list=await req('/api/me/roms');check(list.ok&&(await list.json()).some(x=>x.id===g.id&&x.hash===hash),'fresh library request contains ROM');
 const download=await req('/api/me/roms/'+g.id+'/file');check(download.ok&&createHash('sha256').update(Buffer.from(await download.arrayBuffer())).digest('hex')===hash,'persisted bytes match');
 check((await req('/api/me/roms/'+g.id+'/file',{anonymous:true})).status===401,'anonymous download denied');
 console.log(`${passed}/6 personal ROM HTTP checks passed. Existing duplicate ROM is not deleted.`);
}finally{if(cookie){if(created){const r=await req('/api/me/roms/'+created,{method:'DELETE'});if(!r.ok)console.error('Warning: diagnostic ROM cleanup failed')}await req('/api/logout',{method:'POST'}).catch(()=>{})}}
