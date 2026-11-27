// Local room/API acceptance. Creates only temporary guest sessions; never prints cookies or private links.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {localOrigin} from './runtime-check.mjs';
const origin=localOrigin(process.env.TEST_URL||'http://127.0.0.1:8091');
function client(){let cookie='';return async(path,method='GET',data)=>{const r=await fetch(new URL(path,origin),{method,redirect:'error',signal:AbortSignal.timeout(15000),headers:{Origin:origin,'Content-Type':'application/json',...(cookie?{Cookie:cookie}:{})},body:data===undefined?undefined:JSON.stringify(data)});const set=r.headers.get('set-cookie');if(set)cookie=set.split(';')[0];return r}}
let passed=0;async function check(name,fn){await fn();passed++;console.log('PASS '+name)}
const host=client(),guest=client(),other=client(),anon=client();let room,code,invite;
try{
 await check('guest identities isolated',async()=>{for(const [c,name] of [[host,'H2T test host'],[guest,'H2T test guest'],[other,'H2T test visitor']]){const r=await c('/api/online/guest','POST',{name});assert.ok(r.ok);assert.equal((await r.json()).role,'guest')}assert.notEqual((await(await host('/api/online/me')).json()).id,(await(await guest('/api/online/me')).json()).id)});
 await check('create empty private room',async()=>{const r=await host('/api/rooms','POST',{name:'H2T test host',private:true});assert.equal(r.status,201);room=await r.json();code=room.code;invite=room.invitePath.split('/').at(-1);assert.equal(room.game,null);assert.equal(room.state,'WAITING')});
 await check('private room hidden and unauthorized join denied',async()=>{assert.ok(!(await(await anon('/api/rooms')).json()).some(r=>r.code===code));assert.equal((await guest('/api/rooms/'+code+'/join','POST',{})).status,404);assert.equal((await other('/api/rooms/'+code)).status,404)});
 const hash=createHash('sha256').update(await readFile(new URL('../diagnostic.nes',import.meta.url))).digest('hex');
 await check('select host ROM after room creation',async()=>{const r=await host('/api/rooms/'+code+'/game','POST',{localGame:{name:'H2T Diagnostic',system:'NES',hash}});assert.ok(r.ok);room=await r.json();assert.equal(room.game.id,'local:'+hash);assert.equal(room.state,'SELECTED')});
 await check('host starts alone',async()=>{const r=await host('/api/rooms/'+code+'/start','POST',{});assert.ok(r.ok);room=await r.json();assert.equal(room.members.length,1);assert.ok(room.started&&room.match)});
 await check('QR rendered locally',async()=>{const r=await host('/api/rooms/'+code+'/qr?origin='+encodeURIComponent(origin));assert.ok(r.ok);assert.match(r.headers.get('content-type'),/image\/svg\+xml/);assert.match(await r.text(),/<svg[^>]+viewBox=/)});
 await check('late guest joins using private link',async()=>{const r=await guest('/api/rooms/'+code+'/join','POST',{invite,name:'H2T test guest'});assert.ok(r.ok);const g=await r.json();assert.equal(g.started,true);assert.equal(g.match,room.match);assert.equal(g.members.length,2);assert.notEqual(g.me,g.host)});
 await check('third player denied and guest cannot stop',async()=>{assert.equal((await other('/api/rooms/'+code+'/join','POST',{invite})).status,409);assert.equal((await guest('/api/rooms/'+code+'/stop','POST',{})).status,403)});
 await check('temporary guest cannot access personal ROM storage',async()=>{assert.equal((await guest('/api/me/roms')).status,401)});
 await check('host stops and can change game',async()=>{const r=await host('/api/rooms/'+code+'/stop','POST',{});assert.ok(r.ok);const g=await r.json();assert.equal(g.started,false);assert.equal(g.match,null);assert.equal(g.members.length,2)});
 await check('host closes room for everyone',async()=>{assert.ok((await host('/api/rooms/'+code+'/leave','POST',{})).ok);assert.equal((await guest('/api/rooms/'+code)).status,404);code=null});
 console.log(`${passed}/11 online room HTTP checks passed. WebRTC/core playback not tested by this script.`);
}finally{if(code)await host('/api/rooms/'+code+'/leave','POST',{}).catch(()=>{})}
