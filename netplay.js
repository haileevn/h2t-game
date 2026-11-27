import {compatible,validHello,acceptInput,validRemoteSignal} from './netplay-protocol.js';
import {WebSocketServer} from 'ws';
import {createHash} from 'node:crypto';
import {allowedOrigin} from './security.js';
export function validateMessage(m){
 if(!m||typeof m!=='object')return false;
 if(m.type==='hello')return validHello(m);
 if(m.type==='ping')return Number.isFinite(m.at);
 if(m.type==='signal')return ['offer','answer','ice'].includes(m.kind)&&m.data&&typeof m.data==='object'&&JSON.stringify(m.data).length<=24000;
 if(m.type==='input')return ['up','down','left','right','a','b','start','select'].includes(m.key)&&typeof m.down==='boolean'&&Number.isSafeInteger(m.seq)&&m.seq>=0;
 return false;
}
export const remoteSignal=validRemoteSignal;
export function installNetplay(server,{db,lookup,allowLab=true,allowRemote=true,guestStore}){
 const wss=new WebSocketServer({noServer:true,maxPayload:32768});const peers=new Map(), profiles=new Map();
 lookup.onClosed=code=>{for(const [key,ws] of peers)if(key.startsWith(`remote:${code}:`)||key.startsWith(`lab:${code}:`))ws.close(1008,'Room ended')};
 lookup.onMatchStopped=(code,match)=>{for(const [key,ws] of peers)if(key.startsWith(`remote:${code}:${match}:`)||key.startsWith(`lab:${code}:`))ws.close(1008,'Match ended')};
 lookup.onMemberLeft=(code,uid)=>{for(const [key,ws] of peers)if((key.startsWith(`remote:${code}:`)||key.startsWith(`lab:${code}:`))&&key.endsWith(`:${uid}`))ws.close(1008,'Membership ended')};
 const send=(s,m)=>{if(s?.readyState===1&&s.bufferedAmount<262144)s.send(JSON.stringify(m))};
 server.on('upgrade',async(req,socket,head)=>{
  const reject=()=>socket.destroy();try{
   const u=new URL(req.url,'http://localhost');if(u.pathname!=='/netplay')return reject();
   if(!req.headers.origin||!allowedOrigin(req.headers.origin,req.headers.host,process.env.PUBLIC_ORIGIN))return reject();
   const remote=u.searchParams.get('mode')==='remote';if(remote?!allowRemote:!allowLab)return reject();
   const token=(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('retro_session='))?.slice(14);
   const hash=token?createHash('sha256').update(token).digest('hex'):null;let user=hash?(await db.query('SELECT uid FROM sessions WHERE token=$1 AND expires>now()',[hash])).rows[0]:null;const guestToken=remote?guestStore?.token(req):null;const guest=!user&&remote&&guestToken?guestStore.get(guestToken):null;if(guest)user={uid:guest.id};
   const code=u.searchParams.get('room')?.toUpperCase(),match=u.searchParams.get('match');const room=user&&lookup(code,user.uid);if(!room||remote&&(!room.started||!room.game||room.match!==match))return reject();
   const sessionValid=async()=>guest?guestStore.get(guestToken)?.id===user.uid:!!(hash&&(await db.query('SELECT 1 FROM sessions WHERE token=$1 AND expires>now()',[hash])).rowCount);
   const prefix=remote?`remote:${code}:${match}:`:`lab:${code}:`;
   wss.handleUpgrade(req,socket,head,ws=>{const key=prefix+user.uid;const previous=peers.get(key);peers.set(key,ws);previous?.close(4001,'Replaced');let count=0,windowStart=Date.now(),last=-1;profiles.delete(key);
    const currentRoom=(touch=false)=>{const r=lookup(code,user.uid,{touch});return r&&(!remote||r.started&&r.match===match)?r:null};
    const broadcast=m=>{const r=currentRoom();if(!r)return;for(const id of r.members.keys())if(id!==user.uid)send(peers.get(prefix+id),m)};
    const peerOnline=[...room.members.keys()].some(id=>id!==user.uid&&peers.get(prefix+id)?.readyState===1);
    send(ws,{type:'connected',uid:user.uid,player:room.host===user.uid?1:2,peerOnline});broadcast({type:'presence',uid:user.uid,online:true});
    let alive=true;ws.on('pong',()=>{alive=true;currentRoom(true)});ws.on('error',()=>{});ws.on('message',raw=>{if(peers.get(key)!==ws)return ws.close(4001,'Replaced');if(Date.now()-windowStart>1000){windowStart=Date.now();count=0}if(++count>120)return ws.close(1008,'Rate limit');const room=currentRoom(true);if(!room)return ws.close(1008,'Room ended');let m;try{m=JSON.parse(raw.toString())}catch{return}if(!validateMessage(m))return;if(m.type==='ping')return send(ws,{type:'pong',at:m.at});if(remote){if(remoteSignal(m,room.host===user.uid))broadcast({type:'signal',kind:m.kind,data:m.data,epoch:m.epoch,uid:user.uid});return}
    if(m.type==='hello'){profiles.set(key,m);const ps=[...room.members.keys()].map(id=>profiles.get(prefix+id));const ok=ps.length===2&&compatible(ps[0],ps[1],room.game?.hash);const status={type:'compatibility',ok};send(ws,status);broadcast(status);return}
    if(m.type==='input'){const ps=[...room.members.keys()].map(id=>profiles.get(prefix+id));if(!room.started||ps.length!==2||!compatible(ps[0],ps[1],room.game?.hash)||!acceptInput(last,m))return;last=m.seq;}broadcast({...m,uid:user.uid})});
    const timer=setInterval(async()=>{try{if(!currentRoom()||!await sessionValid())ws.close(1008,'Session ended');else if(!alive)ws.terminate();else{alive=false;ws.ping();send(ws,{type:'heartbeat'})}}catch{ws.close(1011)}},15000);timer.unref();
    ws.on('close',()=>{clearInterval(timer);if(peers.get(key)===ws){peers.delete(key);profiles.delete(key);if(!remote)broadcast({type:'compatibility',ok:false});for(const [k,p] of peers)if(k.startsWith(prefix))send(p,{type:'presence',uid:user.uid,online:false})}});
   });
  }catch{reject()}
 });return wss;
}
