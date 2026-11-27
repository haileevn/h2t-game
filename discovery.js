import {categories} from './collection.js';
export function discoveryQuery(q={}) {
 const args=[], filters=['published']; const bind=v=>{args.push(v);return '$'+args.length};
 const term=String(q.q||'').trim(); if(term.length>120)throw Error('Tìm kiếm quá dài');
 for(const word of term.split(/\s+/).filter(Boolean)){const p=bind(word);filters.push(`strpos(lower(name || ' ' || coalesce(genre,'') || ' ' || coalesce(publisher,'') || ' ' || filename),lower(${p}))>0`)}
 const system=String(q.system||'');if(system){if(!categories.slice(0,10).includes(system))throw Error('Hệ máy không hợp lệ');filters.push('system='+bind(system))}
 const genre=String(q.genre||'').trim();if(genre.length>80)throw Error('Thể loại quá dài');if(genre)filters.push('lower(genre)=lower('+bind(genre)+')');
 const year=String(q.year||'');if(year){if(!/^\d{4}$/.test(year)||Number(year)<1970||Number(year)>2100)throw Error('Năm không hợp lệ');filters.push('year::text='+bind(year))}
 const sorts={popular:'plays DESC NULLS LAST,id DESC',new:'id DESC',name:'lower(name),id',random:'random()'};const sort=String(q.sort||'popular');if(!Object.hasOwn(sorts,sort))throw Error('Sắp xếp không hợp lệ');
 const page=Number(q.page||1);if(!Number.isSafeInteger(page)||page<1||page>10000)throw Error('Trang không hợp lệ');
 const random=sort==='random';const offset=random?'0':bind((page-1)*24);
 return {sql:`SELECT id,name,system,filename,plays,genre,players,year,publisher,description,(cover IS NOT NULL) AS has_cover FROM games WHERE ${filters.join(' AND ')} ORDER BY ${sorts[sort]} LIMIT ${random?1:25} OFFSET ${offset}`,args,page:random?1:page,random};
}
export function installDiscovery(app,{db,wrap}){app.get('/api/discovery',wrap(async(req,res)=>{let plan;try{plan=discoveryQuery(req.query)}catch(e){return res.status(400).json({error:e.message})}const {rows}=await db.query(plan.sql,plan.args);res.json({items:rows.slice(0,24),page:plan.page,hasMore:!plan.random&&rows.length>24})}));}
