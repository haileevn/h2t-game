import {onlineProfile} from './remote-play.js';
import {roomSummary} from './admin-dashboard.js';
import {randomBytes} from 'node:crypto';
import {invitationPath,qrSvg} from './room-qr.js';
import {allowedOrigin,limiter} from './security.js';
export const ROOM_LIMIT=200;
export function localRoomGame(g){
 if(!g||!onlineProfile(g.system)||typeof g.hash!=='string'||!/^[a-f0-9]{64}$/.test(g.hash)||typeof g.name!=='string'||!g.name.trim()||g.name.length>200)return null;
 return {id:'local:'+g.hash,hash:g.hash,name:g.name.trim(),system:g.system,local:true};
}
export function roomName(name,fallback){return typeof name==='string'&&name.trim().length>0&&name.trim().length<=40&&!/[\x00-\x1f\x7f]/.test(name)?name.trim():fallback}
export function roomView(r,uid){return {code:r.code,game:r.game,host:r.host,private:r.private,started:r.started,match:r.match||null,state:r.started?'PLAYING':r.game?'SELECTED':'WAITING',members:[...r.members.values()].map(({id,name,ready})=>({id,name,ready})),messages:r.messages,me:uid,invitePath:invitationPath(r)};}
export function mayJoin(r,uid,invite){return r.members.has(uid)||((!r.private||invite===r.invite)&&r.members.size<2)}
export function beginRoom(r,uid,match){if(r.host!==uid||!r.game||r.started)return false;r.started=true;r.match=match;return true}
export function installRooms(app,{db,auth,wrap,identify=req=>req.user,now=Date.now,ttl=90000}){
 const rooms=new Map(),events=[],joinLimit=limiter({max:25,windowMs:60000});const fail=(res,status,error)=>res.status(status).json({error});
 const view=(r,uid)=>roomView(r,uid);
 function event(r,type,actor=null){events.push({code:r.code,type,actor,at:now()});if(events.length>200)events.shift()}
 function remove(r,type,actor=null){if(!rooms.delete(r.code))return false;event(r,type,actor);lookup.onClosed?.(r.code);return true}
 function removeGuest(r,id){if(!r.members.delete(id))return false;lookup.onMemberLeft?.(r.code,id);return true}
 function sweep(){const time=now();for(const [code,r] of rooms){if(!r.members.has(r.host)||time-r.members.get(r.host).seen>ttl){remove(r,'expired');continue}for(const [id,m] of r.members)if(id!==r.host&&time-m.seen>ttl)removeGuest(r,id);}}
 const timer=setInterval(sweep,15000);timer.unref();
 const existing=uid=>[...rooms.values()].find(r=>r.members.has(uid));
 const member=(req,fallback)=>({id:req.user.id,name:roomName(req.body?.name,fallback),ready:false,seen:now()});
 async function pick(body){if(Number.isInteger(body?.gameId)&&body.gameId>0){const g=(await db.query('SELECT id,name,system,hash,(cover IS NOT NULL) AS has_cover FROM games WHERE id=$1 AND published',[body.gameId])).rows[0];return onlineProfile(g?.system)?g:null}return localRoomGame(body?.localGame)}
 app.get('/api/rooms',(req,res)=>{sweep();const uid=identify(req)?.id;res.json([...rooms.values()].filter(r=>!r.private||r.members.has(uid)).map(r=>({code:r.code,game:r.game?{id:r.game.id,name:r.game.name,system:r.game.system,has_cover:r.game.has_cover}:null,count:r.members.size,started:r.started,joined:r.members.has(uid),hostName:r.members.get(r.host).name,private:r.private}))) });
 app.get('/api/rooms/mine',auth,(req,res)=>{sweep();const r=existing(req.user.id);res.json(r?view(r,req.user.id):null)});
 app.post('/api/rooms',auth,wrap(async(req,res)=>{sweep();if(!joinLimit('create:'+req.user.id))return fail(res,429,'Tạo phòng quá nhanh');if(rooms.size>=ROOM_LIMIT)return fail(res,503,'Lobby đầy');if(existing(req.user.id))return fail(res,409,'Rời phòng hiện tại trước');let game=null;if(req.body.gameId!==undefined||req.body.localGame!==undefined){game=await pick(req.body);if(!game)return fail(res,400,'Chọn ROM NES/SNES/PS1 hợp lệ')}
 if(existing(req.user.id)||rooms.size>=ROOM_LIMIT)return fail(res,409,'Đã ở trong phòng hoặc lobby đầy');let code;do{code=randomBytes(5).toString('hex').toUpperCase()}while(rooms.has(code));const r={code,invite:randomBytes(16).toString('hex'),game,host:req.user.id,private:req.body.private!==false,started:false,match:null,members:new Map([[req.user.id,member(req,'Host')]]),messages:[]};r.createdAt=now();rooms.set(code,r);event(r,'created',req.user.id);res.status(201).json(view(r,req.user.id))}));
 app.post('/api/rooms/:code/join',auth,(req,res)=>{sweep();if(!joinLimit('join:'+req.user.id))return fail(res,429,'Tham gia quá nhanh');const r=rooms.get(req.params.code.toUpperCase());if(!r||r.private&&!r.members.has(req.user.id)&&req.body.invite!==r.invite)return fail(res,404,'Không tìm thấy phòng hoặc link mời không hợp lệ');if(!r.members.has(req.user.id)){if(existing(req.user.id))return fail(res,409,'Rời phòng hiện tại trước');if(!mayJoin(r,req.user.id,req.body.invite))return fail(res,409,'Phòng đã đầy');r.members.set(req.user.id,member(req,'Guest'))}r.members.get(req.user.id).seen=now();res.json(view(r,req.user.id))});
 app.use('/api/rooms/:code',auth,(req,res,next)=>{sweep();const r=rooms.get(req.params.code.toUpperCase()),m=r?.members.get(req.user.id);if(!m)return fail(res,404,'Bạn không ở trong phòng');m.seen=now();req.room=r;req.member=m;next()});
 app.get('/api/rooms/:code',(req,res)=>res.json(view(req.room,req.user.id)));
 app.get('/api/rooms/:code/qr',(req,res)=>{const origin=String(req.query.origin||'');if(origin.length>250||!allowedOrigin(origin,req.headers.host,process.env.PUBLIC_ORIGIN))return fail(res,400,'Origin không hợp lệ');let u;try{u=new URL(origin);if(!['http:','https:'].includes(u.protocol)||u.origin!==origin)throw Error()}catch{return fail(res,400,'Origin không hợp lệ')}res.set('Cache-Control','no-store').type('image/svg+xml').send(qrSvg(u.origin+invitationPath(req.room)))});
 app.post('/api/rooms/:code/game',wrap(async(req,res)=>{const r=req.room;if(r.host!==req.user.id)return fail(res,403,'Chỉ chủ phòng');if(r.started)return fail(res,409,'Dừng game trước khi đổi');const game=await pick(req.body);if(!game)return fail(res,400,'Chỉ hỗ trợ ROM NES/SNES/PS1 hợp lệ trong bản thử nghiệm');if(rooms.get(r.code)!==r||r.started)return fail(res,409,'Phòng đã thay đổi');r.game=game;for(const m of r.members.values())m.ready=false;res.json(view(r,req.user.id))}));
 app.post('/api/rooms/:code/visibility',(req,res)=>{const r=req.room;if(r.host!==req.user.id)return fail(res,403,'Chỉ chủ phòng');if(typeof req.body.private!=='boolean')return fail(res,400,'Trạng thái không hợp lệ');if(r.private!==req.body.private){r.private=req.body.private;r.invite=randomBytes(16).toString('hex')}res.json(view(r,req.user.id))});
 app.post('/api/rooms/:code/name',(req,res)=>{const name=roomName(req.body.name,null);if(!name)return fail(res,400,'Tên 1–40 ký tự');req.member.name=name;res.json(view(req.room,req.user.id))});
 app.post('/api/rooms/:code/ready',(req,res)=>{if(req.room.started||typeof req.body.ready!=='boolean')return fail(res,400,'Không thể đổi trạng thái');req.member.ready=req.body.ready;res.json(view(req.room,req.user.id))});
 app.post('/api/rooms/:code/start',wrap(async(req,res)=>{const r=req.room;if(r.host!==req.user.id)return fail(res,403,'Chỉ chủ phòng');if(!r.game)return fail(res,409,'Chọn game trước');if(r.started)return res.json(view(r,req.user.id));const chosen=r.game;if(!chosen.local){const g=await pick({gameId:chosen.id});if(!g||g.hash!==chosen.hash)return fail(res,409,'ROM server không còn sẵn sàng')}if(rooms.get(r.code)!==r||r.game!==chosen||!beginRoom(r,req.user.id,randomBytes(16).toString('hex')))return fail(res,409,'Phòng đã thay đổi');res.json(view(r,req.user.id))}));
 app.post('/api/rooms/:code/stop',(req,res)=>{const r=req.room;if(r.host!==req.user.id)return fail(res,403,'Chỉ chủ phòng');const match=r.match;r.started=false;r.match=null;if(match)lookup.onMatchStopped?.(r.code,match);for(const m of r.members.values())m.ready=false;res.json(view(r,req.user.id))});
 app.post('/api/rooms/:code/chat',(req,res)=>{const m=req.member,t=req.body.text;if(typeof t!=='string'||!t.trim()||t.length>500)return fail(res,400,'Tin nhắn 1–500 ký tự');if(Date.now()-(m.lastChat||0)<800)return fail(res,429,'Gửi quá nhanh');m.lastChat=Date.now();req.room.messages.push({id:randomBytes(8).toString('hex'),name:m.name,text:t.trim(),at:Date.now()});req.room.messages=req.room.messages.slice(-100);res.json(view(req.room,req.user.id))});
 app.post('/api/rooms/:code/leave',(req,res)=>{const r=req.room;if(r.host===req.user.id)remove(r,'host_closed',req.user.id);else removeGuest(r,req.user.id);res.json({ok:true})});
 const lookup=(code,uid,{touch=true}={})=>{sweep();const r=rooms.get(code),m=r?.members.get(uid);if(!m)return null;if(touch)m.seen=now();return r};
 lookup.summary=()=>{sweep();return roomSummary(rooms)};
 lookup.adminSnapshot=()=>{sweep();return {scope:'current-process',...roomSummary(rooms),roomsList:[...rooms.values()].map(r=>({code:r.code,private:r.private,state:r.started?'PLAYING':r.game?'SELECTED':'WAITING',game:r.game?{name:r.game.name,system:r.game.system}:null,createdAt:r.createdAt,members:[...r.members.values()].map(m=>({name:m.name,slot:m.id===r.host?1:2,lastSeen:m.seen,ready:m.ready}))})),events:events.slice().reverse()}};
 lookup.adminClose=(code,actor)=>{sweep();const r=rooms.get(code);return !!r&&remove(r,'admin_closed',actor)};return lookup;
}
