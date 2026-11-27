import {archiveSQL,archiveArgs} from './rom-history.js';
import path from 'node:path';
import {open,unlink} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {createHash,randomUUID} from 'node:crypto';
import {copyHash} from './scanner.js';
export async function validROM(file,system,systems){
 if(!file.size||file.size>512*1024*1024||!Object.hasOwn(systems,system)||!systems[system].includes(path.extname(file.originalname).slice(1).toLowerCase()))return false;
 if(system!=='NES')return true;
 const fd=await open(file.path,'r');try{const b=Buffer.alloc(16);const {bytesRead}=await fd.read(b,0,16,0);if(bytesRead!==16||b.subarray(0,4).toString('hex')!=='4e45531a')return false;
 if((b[7]&12)===8)return true; // NES 2.0 size encoding differs
 return b[4]>0&&file.size>=16+(b[6]&4?512:0)+b[4]*16384+b[5]*8192;
 }finally{await fd.close()}
}
export async function replaceROM(db,dir,id,file,systems){
 let keep=false,c,old;try{if(!/^\d+$/.test(String(id)))return {status:400,error:'ID không hợp lệ'};
 c=await db.connect();await c.query('BEGIN');old=(await c.query('SELECT system,storage,hash,filename,bytes FROM games WHERE id=$1 FOR UPDATE',[id])).rows[0];
 if(!old){await c.query('ROLLBACK');return {status:404,error:'Không tìm thấy game'}}
 if(!await validROM(file,old.system,systems)){await c.query('ROLLBACK');return {status:400,error:'ROM sai định dạng hoặc hệ máy'}}
 const h=createHash('sha256');for await(const chunk of createReadStream(file.path))h.update(chunk);const hash=h.digest('hex');
 if(hash===old.hash){await c.query('ROLLBACK');return {status:200,unchanged:true,hash}}
 const count=await c.query('SELECT count(*) AS count FROM rom_versions WHERE game_id=$1',[id]);if(Number(count.rows[0].count)>=20){await c.query('ROLLBACK');return {status:409,error:'Đã đạt giới hạn 20 bản ROM lịch sử; hãy rollback hoặc sao lưu và liên hệ quản trị để dọn lịch sử'}}
 await c.query(archiveSQL,archiveArgs(id,old));
 await c.query('UPDATE games SET filename=$1,storage=$2,hash=$3,bytes=$4 WHERE id=$5',[path.basename(file.originalname),file.filename,hash,file.size,id]);
 await c.query('COMMIT');keep=true;return {status:200,hash,unchanged:false};
 }catch(e){if(c)await c.query('ROLLBACK').catch(()=>{});if(e.code==='23505')return {status:409,error:'ROM đã thuộc game khác'};throw e}finally{c?.release();if(!keep)await unlink(file.path).catch(()=>{})}
}
export function installROMReplace(app,{db,admin,wrap,upload,dir,systems}){
 app.put('/api/admin/games/:id/rom',admin,upload.single('rom'),wrap(async(req,res)=>{if(!req.file)return res.status(400).json({error:'Chọn ROM'});const {status,...result}=await replaceROM(db,dir,req.params.id,req.file,systems);res.status(status).json(result)}));
 app.post('/api/admin/import-contra',admin,wrap(async(req,res)=>{const storage=randomUUID(),dest=path.join(dir,storage);let keep=false;try{const {hash,bytes}=await copyHash(path.join(process.env.ROM_SCAN_DIR||'/rom-import','Contra.nes'),dest);if(!await validROM({path:dest,size:bytes,originalname:'Contra.nes'},'NES',systems))return res.status(400).json({error:'Contra.nes không hợp lệ'});const r=await db.query('INSERT INTO games(name,system,filename,storage,hash,bytes,published,players) VALUES($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT(hash) DO NOTHING RETURNING id',['Contra','NES','Contra.nes',storage,hash,bytes,req.body?.published===true,2]);keep=!!r.rowCount;if(!keep){const existing=(await db.query('SELECT id FROM games WHERE hash=$1',[hash])).rows[0];return res.json({id:existing?.id,duplicate:true})}res.json({id:r.rows[0].id,duplicate:false})}catch(e){if(e.code==='ENOENT')return res.status(404).json({error:'Thiếu rom-import/Contra.nes'});throw e}finally{if(!keep)await unlink(dest).catch(()=>{})}}));
}
