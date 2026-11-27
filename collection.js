export const categories=['NES','SNES','GBA','GB','GBC','N64','NDS','Mega Drive','PS1','Arcade','multiplayer','homebrew'];
export function validateCatalog(body){
 if(!Array.isArray(body?.items)||!body.items.length||body.items.length>40)throw Error('Catalog cần 1–40 mục mỗi lần');
 const seen=new Set();return body.items.map(x=>{
 if(!x||typeof x!=='object'||!(/^[a-f0-9]{64}$/i.test(x.hash||'')))throw Error('SHA-256 không hợp lệ');
 const hash=x.hash.toLowerCase();if(seen.has(hash))throw Error('SHA-256 trùng');seen.add(hash);
 const source=typeof x.source==='string'?x.source.trim():'';const license=typeof x.license==='string'?x.license.trim():'';
 if(!source||source.length>240||!license||license.length>120)throw Error('Cần nguồn và quyền phân phối');
 if(x.homebrew!==undefined&&typeof x.homebrew!=='boolean')throw Error('homebrew không hợp lệ');
 return {hash,source,license,homebrew:x.homebrew===true};
 });
}
export async function installCollections(app,{db,admin,wrap}){
 await db.query("ALTER TABLE games ADD COLUMN IF NOT EXISTS catalog_source text NOT NULL DEFAULT '', ADD COLUMN IF NOT EXISTS catalog_license text NOT NULL DEFAULT '', ADD COLUMN IF NOT EXISTS homebrew boolean NOT NULL DEFAULT false");
 app.get('/api/collections',wrap(async(req,res)=>{
 const category=String(req.query.category||'NES');if(!categories.includes(category))return res.sendStatus(400);
 const page=Number(req.query.page||1);if(!Number.isSafeInteger(page)||page<1||page>10000)return res.sendStatus(400);
 const where=category==='homebrew'? 'homebrew AND catalog_license<>\'\'':category==='multiplayer'?'players>=2':'system=$1';
 const args=categories.slice(0,10).includes(category)?[category]:[];
 const offset=args.length+1;args.push((page-1)*24);
 const r=await db.query(`SELECT id,name,system,filename,plays,genre,players,catalog_source,catalog_license,homebrew,(cover IS NOT NULL) AS has_cover FROM games WHERE published AND ${where} ORDER BY plays DESC NULLS LAST,id LIMIT 25 OFFSET $${offset}`,args);
 res.json({items:r.rows.slice(0,24),page,hasMore:r.rows.length>24});
 }));
 app.post('/api/admin/catalog-import',admin,wrap(async(req,res)=>{
 let items;try{items=validateCatalog(req.body)}catch(e){return res.status(400).json({error:e.message})}
 const client=await db.connect();let matched=0;const missing=[];try{await client.query('BEGIN');for(const x of items){const r=await client.query('UPDATE games SET catalog_source=$1,catalog_license=$2,homebrew=$3 WHERE hash=$4',[x.source,x.license,x.homebrew,x.hash]);if(r.rowCount)matched++;else missing.push(x.hash)}await client.query('COMMIT')}catch(e){await client.query('ROLLBACK');throw e}finally{client.release()}res.json({matched,missing});
 }));
}
