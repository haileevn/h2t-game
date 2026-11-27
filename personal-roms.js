import {matchROMMetadata} from './rom-metadata.js';
import path from 'node:path';
import {createReadStream} from 'node:fs';
import {unlink} from 'node:fs/promises';
import {createHash} from 'node:crypto';
export const PERSONAL_MAX_BYTES=2*1024**3,PERSONAL_MAX_FILES=200;
export function validPersonalROM(file,body,systems){return !!(file&&file.size>0&&typeof body.name==='string'&&body.name.trim().length>0&&body.name.length<=200&&Object.hasOwn(systems,body.system)&&systems[body.system].includes(path.extname(file.originalname).slice(1).toLowerCase()))}
const validId=id=>/^\d{1,19}$/.test(id)&&BigInt(id)>0n&&BigInt(id)<=9223372036854775807n;
const fields='id,name,system,filename,hash,bytes';
export async function installPersonalROMs(app,{db,auth,wrap,upload,dir,systems}){
 await db.query(`CREATE TABLE IF NOT EXISTS personal_roms(id bigserial PRIMARY KEY,owner integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,name text NOT NULL,system text NOT NULL,filename text NOT NULL,storage text NOT NULL UNIQUE,hash text NOT NULL,bytes bigint NOT NULL,UNIQUE(owner,hash));`);
 app.get('/api/me/roms',auth,wrap(async(req,res)=>res.json((await db.query(`SELECT ${fields} FROM personal_roms WHERE owner=$1 ORDER BY name,id`,[req.user.id])).rows)));
 app.post('/api/me/roms',auth,upload.single('rom'),wrap(async(req,res)=>{const f=req.file;if(!f)return res.sendStatus(400);let keep=false;try{
  if(!validPersonalROM(f,req.body,systems))return res.status(400).json({error:'Tên hoặc định dạng ROM không hợp lệ'});
  const h=createHash('sha256');for await(const chunk of createReadStream(f.path))h.update(chunk);const hash=h.digest('hex');const c=await db.connect();try{
   await c.query('BEGIN');await c.query('SELECT id FROM users WHERE id=$1 FOR UPDATE',[req.user.id]);
   const same=(await c.query(`SELECT ${fields} FROM personal_roms WHERE owner=$1 AND hash=$2`,[req.user.id,hash])).rows[0];if(same){await c.query('COMMIT');return res.status(200).json({...same,duplicate:true})}
   const quota=(await c.query('SELECT count(*) AS count,coalesce(sum(bytes),0) AS bytes FROM personal_roms WHERE owner=$1',[req.user.id])).rows[0];if(Number(quota.count)>=PERSONAL_MAX_FILES||Number(quota.bytes)+f.size>PERSONAL_MAX_BYTES){await c.query('ROLLBACK');return res.status(409).json({error:'Kho cá nhân tối đa 200 ROM hoặc 2 GiB'})}
   const g=(await c.query(`INSERT INTO personal_roms(owner,name,system,filename,storage,hash,bytes) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING ${fields}`,[req.user.id,(req.body.name.trim()===f.originalname.replace(/\.[^.]+$/,'')?matchROMMetadata(f.originalname,req.body.system,f.size)?.title||req.body.name.trim():req.body.name.trim()).slice(0,200),req.body.system,f.originalname,f.filename,hash,f.size])).rows[0];await c.query('COMMIT');keep=true;res.status(201).json(g);
  }catch(e){await c.query('ROLLBACK').catch(()=>{});throw e}finally{c.release()}
 }finally{if(!keep)await unlink(f.path).catch(()=>{})}}));
 app.get('/api/me/roms/:id/file',auth,wrap(async(req,res)=>{if(!validId(req.params.id))return res.sendStatus(404);const g=(await db.query('SELECT storage FROM personal_roms WHERE id=$1 AND owner=$2',[req.params.id,req.user.id])).rows[0];if(!g||path.basename(g.storage)!==g.storage)return res.sendStatus(404);res.type('application/octet-stream').set('Cache-Control','no-store').sendFile(path.resolve(dir,g.storage))}));
 app.delete('/api/me/roms/:id',auth,wrap(async(req,res)=>{if(!validId(req.params.id))return res.sendStatus(404);const g=(await db.query('DELETE FROM personal_roms WHERE id=$1 AND owner=$2 RETURNING storage',[req.params.id,req.user.id])).rows[0];if(!g)return res.sendStatus(404);if(path.basename(g.storage)===g.storage)await unlink(path.join(dir,g.storage)).catch(()=>{});res.sendStatus(204)}));
}
