import path from 'node:path';
import {lstat} from 'node:fs/promises';
import {matchROMMetadata} from './rom-metadata.js';
export async function inspectROM(dir,g,stat=lstat){
 async function exists(file,size){if(!file||path.basename(file)!==file)return false;try{const s=await stat(path.join(dir,file));return s.isFile()&&s.size>0&&(size===undefined||s.size===Number(size))}catch{return false}}
 const {storage,cover,art_title,art_snap,art_background,...publicRow}=g;
 const [rom,box,title,snap,background]=await Promise.all([exists(storage,g.bytes),exists(cover),exists(art_title),exists(art_snap),exists(art_background)]);
 return {...publicRow,rom,box,title,snap,background,brokenArtwork:!!((cover&&!box)||(art_title&&!title)||(art_snap&&!snap)),catalog:matchROMMetadata(g.filename,g.system,g.bytes)};
}
export function installROMCenter(app,{db,admin,wrap,dir}){
 app.get('/api/admin/rom-center',admin,wrap(async(req,res)=>{
 const after=Number(req.query.after||0);if(!Number.isSafeInteger(after)||after<0||after>2147483647)return res.sendStatus(400);
 const {rows}=await db.query('SELECT id,name,system,filename,bytes,published,storage,cover,art_title,art_snap,art_background FROM games WHERE id>$1 ORDER BY id LIMIT 101',[after]);
 const items=[];for(const g of rows.slice(0,100))items.push(await inspectROM(dir,g));
 res.set('Cache-Control','no-store').json({items,next:rows.length>100?items.at(-1).id:null});
 }));
}
