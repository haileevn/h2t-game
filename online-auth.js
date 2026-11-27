import {randomBytes,createHash} from 'node:crypto';
import {limiter} from './security.js';
import {roomName} from './rooms.js';
const digest=t=>createHash('sha256').update(t).digest('hex');
export function createOnlineGuests({now=Date.now,ttl=6*3600000,max=5000}={}){
 const records=new Map();let next=-1;
 function token(req){return (req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('retro_guest='))?.slice(12)}
 function get(t){if(typeof t!=='string'||!/^[a-f0-9]{64}$/.test(t))return null;const k=digest(t),r=records.get(k);if(!r||r.expires<=now()){records.delete(k);return null}return r}
 function sweep(){for(const [k,r] of records)if(r.expires<=now())records.delete(k)}
 function issue(name){sweep();if(records.size>=max)return null;const t=randomBytes(32).toString('hex'),r={id:next--,name,role:'guest',expires:now()+ttl};records.set(digest(t),r);return {token:t,user:r}}
 function identity(req){return get(token(req))}
 return {get,token,identity,issue,sweep,ttl};
}
export function installOnlineGuests(app,{auth,store=createOnlineGuests()}={}){
 const limit=limiter({max:15,windowMs:60000});
 const identify=req=>req.user||store.identity(req)||null;
 app.get('/api/online/me',(req,res)=>{const u=identify(req);res.json(u?{id:u.id,role:u.role,name:u.role==='guest'?u.name:null}:null)});
 app.post('/api/online/guest',(req,res)=>{if(req.user)return res.json({id:req.user.id,role:req.user.role});const name=roomName(req.body?.name,null);if(!name)return res.status(400).json({error:'Tên 1–40 ký tự'});const existing=store.identity(req);if(existing){existing.name=name;return res.json({id:existing.id,role:'guest',name})}if(!limit(req.ip))return res.status(429).json({error:'Thử lại sau ít phút'});const g=store.issue(name);if(!g)return res.status(503).json({error:'Quá nhiều khách đang kết nối'});res.cookie('retro_guest',g.token,{httpOnly:true,sameSite:'strict',secure:process.env.COOKIE_SECURE!=='false',maxAge:store.ttl,path:'/'});res.status(201).json({id:g.user.id,role:'guest',name})});
 const roomAuth=(req,res,next)=>{const u=identify(req);if(!u)return res.sendStatus(401);req.user=u;next()};
 return {identify,roomAuth,store};
}
