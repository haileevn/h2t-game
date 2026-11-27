import {readFile,stat} from 'node:fs/promises';
import path from 'node:path';
const key=s=>String(s).normalize('NFC').toLowerCase().trim();
export function matchCatalog(items,games){
 const index=new Map();for(const g of games){const k=key(g.filename);if(!index.has(k))index.set(k,[]);index.get(k).push(g)}
 return items.map(x=>{const candidates=(index.get(key(x.fileName))||[]).filter(g=>g.system==='NES'&&/\.nes$/i.test(x.fileName)&&Number(g.bytes)===x.size);const g=candidates.length===1?candidates[0]:null;return {...x,status:g?'matched':candidates.length>1?'ambiguous':/\.nes$/i.test(x.fileName)?'missing':'review',gameId:g?.id??null,published:!!g?.published}});
}
export function installUniversalCatalog(app,{db,admin,wrap,dir}){
 app.get('/api/admin/universal-catalog',admin,wrap(async(req,res)=>{
 const items=JSON.parse(await readFile(new URL('./universal-catalog-data.json',import.meta.url),'utf8'));
 const rows=(await db.query('SELECT id,filename,system,bytes,storage,published FROM games')).rows;
 const games=(await Promise.all(rows.map(async g=>{if(path.basename(g.storage)!==g.storage)return null;try{const s=await stat(path.join(dir,g.storage));return s.isFile()&&s.size===Number(g.bytes)?g:null}catch{return null}}))).filter(Boolean);
 const result=matchCatalog(items,games);res.json({items:result,total:result.length});
 }));
}
