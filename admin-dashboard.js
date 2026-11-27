import {statfs} from 'node:fs/promises';
export function roomSummary(rooms){const list=[...rooms.values()];return {rooms:list.length,started:list.filter(r=>r.started).length,members:list.reduce((n,r)=>n+r.members.size,0)}}
export async function dashboardSnapshot({db,dir,engineStatus,rooms, disk=statfs}){
 const [totals,systems,top,audit,storage,engine]=await Promise.all([
 db.query(`SELECT (SELECT count(*) FROM users) AS users,(SELECT count(DISTINCT uid) FROM sessions WHERE expires>now()) AS session_users,(SELECT count(*) FROM games) AS games,(SELECT count(*) FROM games WHERE published) AS published,(SELECT coalesce(sum(bytes),0) FROM games) AS rom_bytes,(SELECT coalesce(sum(plays),0) FROM games) AS plays,(SELECT count(*) FROM cloud_saves) AS saves,(SELECT coalesce(sum(octet_length(data)),0) FROM cloud_saves) AS save_bytes`),
 db.query('SELECT system,count(*) AS games,count(*) FILTER (WHERE published) AS published,coalesce(sum(bytes),0) AS bytes FROM games GROUP BY system ORDER BY count(*) DESC,system'),
 db.query('SELECT id,name,system,plays FROM games WHERE published ORDER BY plays DESC NULLS LAST,id LIMIT 10'),
 db.query('SELECT created_at,actor_id,method,route,status FROM audit_log ORDER BY id DESC LIMIT 20'),
 Promise.resolve().then(()=>disk(dir,{bigint:true})).then(s=>({capacity:String(s.blocks*s.bsize),available:String(s.bavail*s.bsize)})).catch(()=>null),engineStatus()]);
 return {totals:totals.rows[0],systems:systems.rows,top:top.rows,audit:audit.rows,storage,engine,rooms:rooms(),uptime:Math.floor(process.uptime()),generatedAt:new Date().toISOString()};
}
export function installAdminDashboard(app,{admin,wrap,...deps}){app.get('/api/admin/dashboard',admin,wrap(async(_req,res)=>res.set('Cache-Control','no-store').json(await dashboardSnapshot(deps))))}

export function installMultiplayerAdmin(app,{admin,lookup,iceStatus}){
 app.get('/api/admin/multiplayer',admin,(_req,res)=>res.set('Cache-Control','no-store').json({...lookup.adminSnapshot(),ice:iceStatus()}));
 app.post('/api/admin/multiplayer/:code/close',admin,(req,res)=>{const code=req.params.code.toUpperCase();if(!/^[A-F0-9]{10}$/.test(code)||req.body?.confirm!==true)return res.sendStatus(400);return res.sendStatus(lookup.adminClose(code,req.user.id)?204:404)});
}
