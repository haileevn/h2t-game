import path from 'node:path';
import {createHash} from 'node:crypto';
import {createReadStream} from 'node:fs';
export const archiveSQL='INSERT INTO rom_versions(game_id,filename,storage,hash,bytes) VALUES($1,$2,$3,$4,$5)';
export const archiveArgs=(id,g)=>[id,g.filename,g.storage,g.hash,g.bytes];
export async function rollbackROM(db,dir,id,version){
 const c=await db.connect();try{await c.query('BEGIN');const g=(await c.query('SELECT filename,storage,hash,bytes FROM games WHERE id=$1 FOR UPDATE',[id])).rows[0];const v=(await c.query('SELECT filename,storage,hash,bytes FROM rom_versions WHERE game_id=$1 AND id=$2 FOR UPDATE',[id,version])).rows[0];
 if(!g||!v){await c.query('ROLLBACK');return 404}
 if(path.basename(v.storage)!==v.storage){await c.query('ROLLBACK');return 409}
 const hash=createHash('sha256');let bytes=0;try{for await(const chunk of createReadStream(path.join(dir,v.storage))){hash.update(chunk);bytes+=chunk.length}}catch{await c.query('ROLLBACK');return 409}
 if(hash.digest('hex')!==v.hash||bytes!==Number(v.bytes)){await c.query('ROLLBACK');return 409}
 await c.query('DELETE FROM rom_versions WHERE game_id=$1 AND id=$2',[id,version]);await c.query(archiveSQL,archiveArgs(id,g));await c.query('UPDATE games SET filename=$1,storage=$2,hash=$3,bytes=$4 WHERE id=$5',[v.filename,v.storage,v.hash,v.bytes,id]);await c.query('COMMIT');return 204;
 }catch(e){await c.query('ROLLBACK').catch(()=>{});if(e.code==='23505')return 409;throw e}finally{c.release()}
}
export async function installROMHistory(app,{db,admin,wrap,dir}){
 await db.query('CREATE TABLE IF NOT EXISTS rom_versions(id bigserial PRIMARY KEY,game_id int NOT NULL REFERENCES games(id) ON DELETE CASCADE,filename text NOT NULL,storage text NOT NULL UNIQUE,hash text NOT NULL,bytes bigint NOT NULL,created_at timestamptz NOT NULL DEFAULT now())');
 app.get('/api/admin/games/:id/versions',admin,wrap(async(req,res)=>{res.set('Cache-Control','no-store').json((await db.query('SELECT id,filename,hash,bytes,created_at FROM rom_versions WHERE game_id=$1 ORDER BY id DESC',[req.params.id])).rows)}));
 app.post('/api/admin/games/:id/versions/:version/restore',admin,wrap(async(req,res)=>{if(!/^\d+$/.test(req.params.id)||!/^\d+$/.test(req.params.version))return res.sendStatus(400);const status=await rollbackROM(db,dir,req.params.id,req.params.version);if(status===409)return res.status(409).json({error:'ROM thiếu, hỏng hoặc checksum đã thuộc game khác'});res.sendStatus(status)}));
}
