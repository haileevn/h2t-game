import {readFile,writeFile,unlink} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import path from 'node:path';
import {matchCatalog} from './universal-catalog.js';
const BASE='https://raw.githubusercontent.com/libretro-thumbnails/Nintendo_-_Nintendo_Entertainment_System/master/';
export const artworkColumns=Object.freeze({box:'cover',title:'art_title',snap:'art_snap',background:'art_background'});
const kinds={box:'Named_Boxarts',title:'Named_Titles',snap:'Named_Snaps'};
export function artworkURL(thumb,kind){
 if(!Object.hasOwn(kinds,kind)||typeof thumb!=='string'||! /^[tbs]:.+$/u.test(thumb))return null;
 const name=thumb.slice(2).replace(/[&*/:`<>?\\|]/g,'_');
 if(!name.trim()||name.length>300||/[\x00-\x1f]/.test(name))return null;
 return BASE+kinds[kind]+'/'+encodeURIComponent(name)+'.png';
}
export function artworkPlan(items,games,kind){
 const byId=new Map(games.map(g=>[g.id,g]));const grouped=new Map();
 for(const item of matchCatalog(items,games)){if(item.status!=='matched')continue;const url=artworkURL(item.thumb,kind);if(!url)continue;const g=byId.get(item.gameId);if(!grouped.has(g.id))grouped.set(g.id,{id:g.id,name:g.name,filename:g.filename,hasCover:!!g[artworkColumns[kind]],urls:new Set()});grouped.get(g.id).urls.add(url)}
 return [...grouped.values()].map(({urls,...g})=>({...g,url:urls.size===1?[...urls][0]:null,status:g.hasCover?'existing':urls.size===1?'candidate':'ambiguous'}));
}
function pngBytes(bytes){
 return bytes.length>=24&&bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))&&bytes.toString('ascii',12,16)==='IHDR'&&bytes.readUInt32BE(8)===13&&bytes.readUInt32BE(16)&&bytes.readUInt32BE(20)&&bytes.readUInt32BE(16)<=8192&&bytes.readUInt32BE(20)<=8192;
}
function sameFolderFile(url,name){
 if(!/^[^\\/\x00-\x1f]{1,240}\.png$/.test(name)||name.includes('..'))return null;
 let parsed;try{parsed=new URL(url)}catch{return null}
 if(parsed.protocol!=='https:'||parsed.hostname!=='raw.githubusercontent.com'||!parsed.pathname.includes('/libretro-thumbnails/'))return null;
 const slash=parsed.pathname.lastIndexOf('/');
 return parsed.origin+parsed.pathname.slice(0,slash+1)+encodeURIComponent(name);
}
export async function fetchPNG(url,fetcher=fetch,depth=0){
 const response=await fetcher(url,{redirect:'error',signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw Error('Nguồn ảnh HTTP '+response.status);
 if(!response.body||Number(response.headers.get('content-length'))>5242880)throw Error('Ảnh quá lớn hoặc rỗng');
 const reader=response.body.getReader();const chunks=[];let size=0;try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>5242880)throw Error('Ảnh quá lớn');chunks.push(Buffer.from(value))}}finally{await reader.cancel().catch(()=>{})}
 const bytes=Buffer.concat(chunks);
 if(pngBytes(bytes))return bytes;
 const next=depth<2?sameFolderFile(url,bytes.toString('utf8').trim()):null;
 if(next&&next!==url)return fetchPNG(next,fetcher,depth+1);
 throw Error('PNG không hợp lệ hoặc kích thước quá lớn');
}
// Fixed upstream repositories; no user-controlled URLs or redirects.
export const repositories={NES:'Nintendo_-_Nintendo_Entertainment_System',SNES:'Nintendo_-_Super_Nintendo_Entertainment_System',GB:'Nintendo_-_Game_Boy',GBC:'Nintendo_-_Game_Boy_Color',GBA:'Nintendo_-_Game_Boy_Advance',N64:'Nintendo_-_Nintendo_64',NDS:'Nintendo_-_Nintendo_DS','Mega Drive':'Sega_-_Mega_Drive_-_Genesis',PS1:'Sony_-_PlayStation',Arcade:'FBNeo_-_Arcade_Games'};
const allowedRepos=new Set(Object.values(repositories));
const regionWords={u:'USA',usa:'USA',us:'USA',e:'Europe',eu:'Europe',j:'Japan',jp:'Japan',w:'World',a:'Australia',au:'Australia',as:'Asia',g:'Germany',de:'Germany',f:'France',fr:'France',s:'Spain',i:'Italy',uk:'United Kingdom',k:'Korea',ch:'China',cn:'China',nl:'Netherlands',sw:'Sweden',b:'Brazil',ju:'Japan, USA',ue:'USA, Europe'};
const regionAliases={USA:['USA','US'],Europe:['Europe','EU'],Japan:['Japan','JP'],World:['World'],Australia:['Australia','AU'],Asia:['Asia','AS'],Germany:['Germany','DE'],France:['France','FR'],Spain:['Spain','ES'],Italy:['Italy','IT'],'United Kingdom':['UK'],Korea:['Korea'],China:['China','CN'],Netherlands:['Netherlands'],Sweden:['Sweden'],Brazil:['Brazil']};
const romans={viii:'8',vii:'7',iii:'3',ii:'2',iv:'4',vi:'6',ix:'9'};
const regionOrder=['USA','Europe','Japan','World','Australia','Asia','Germany','France','Canada','Taiwan'];
export function artworkNameURL(repo,kind,name){
 if(!allowedRepos.has(repo)||!Object.hasOwn(kinds,kind)||typeof name!=='string'||!name.trim()||name.length>300||/[\x00-\x1f\\/]/.test(name)||name.includes('..'))return null;
 return 'https://raw.githubusercontent.com/libretro-thumbnails/'+repo+'/master/'+kinds[kind]+'/'+encodeURIComponent(name)+'.png';
}
export function thumbnailKey(name){
 const base=String(name).replace(/\[[^\]]*\]/g,' ').replace(/\([^)]*\)/g,' ').replace(/,\s*the\b/ig,' ').replace(/^\s*the\s+/i,'').replace(/\b(viii|vii|iii|ii|iv|vi|ix)\b/ig,m=>romans[m.toLowerCase()]).replace(/[&_]/g,' and ');
 return base.normalize('NFC').toLowerCase().replace(/[^a-z0-9]+/g,'');
}
function regionList(stem){
 const required=[];
 for(const [,inner] of String(stem).matchAll(/\(([^)]+)\)/g)){const parts=inner.split(/\s*,\s*/);if(parts.every(p=>regionWords[p.toLowerCase()]))for(const p of parts)required.push(...regionWords[p.toLowerCase()].split(/,\s*/))}
 return required;
}
function hasRegion(name,region){
 const codes=regionAliases[region]||[region];
 return [...name.matchAll(/\(([^)]+)\)/g)].some(([,inner])=>inner.split(/\s*,\s*/).some(part=>codes.includes(part)));
}
function thumbnailHints(stem){
 const tokens=[];
 for(const [,inner] of String(stem).matchAll(/\(([^)]+)\)/g)){
  const parts=inner.split(/\s*,\s*/);
  if(parts.every(p=>regionWords[p.toLowerCase()])||/^(unl|hack|proto|prototype|beta|sample|menu|vs|pc10)$/i.test(inner)||/^prg\s*\d+$/i.test(inner))continue;
  for(const part of inner.split(/\s+-\s+/))if(part.trim().length>=3&&part.trim().length<=48)tokens.push(part.trim());
 }
 return {regions:regionList(stem),tokens,alt:/\[a\d*\]/i.test(stem),unl:/\((?:unl|pirate)\)|\[p\]/i.test(stem)};
}
function thumbnailScore(name,hints){
 let s=100;
 if(/\[h[^\]]*\]/i.test(name))s-=80;
 if(/\[tr[^\]]*\]/i.test(name))s-=60;
 if(/menu only/i.test(name))s-=40;
 if(/\[o\]/i.test(name))s-=30;
 if(/\[b\d*\]/i.test(name))s-=25;
 if(/\[t\d*\]/i.test(name))s-=12;
 const commercial=/\((USA|Europe|Japan|World|Australia|Asia|Germany|France|Spain|Italy|China|Korea|Canada|Brazil|Netherlands|Sweden|United Kingdom|Taiwan)\)/.test(name)&&!/\((?:19|20)\d\d/.test(name);
 if(hints.unl){if(/\[p\]|\(Unl\)|\(Pirate\)/i.test(name))s+=30;if(commercial&&!/\[p\]|\(Unl\)|\(Pirate\)/i.test(name))s-=25}
 else if(/\[p\]/i.test(name))s-=8;
 if(commercial&&!hints.unl)s+=20;
 if(hints.regions.length){if(hints.regions.every(r=>hasRegion(name,r)))s+=35}
 else if(commercial){const i=regionOrder.findIndex(r=>hasRegion(name,r));if(i>=0)s+=regionOrder.length-i}
 for(const token of hints.tokens)if(name.toLowerCase().includes(token.toLowerCase()))s+=40;
 if(hints.alt&&/\[a\d*\]/i.test(name))s+=10;
 if(!hints.alt&&/\[a\d*\]/i.test(name))s-=10;
 return s-name.length/100;
}
export function prepareThumbnailIndex(names){
 const exact=new Set(),byKey=new Map(),byBracket=new Map(),byDash=new Map();
 const add=(map,key,name)=>{if(!key)return;const list=map.get(key);if(list)list.push(name);else map.set(key,[name])};
 for(const name of names||[]){
  if(typeof name!=='string'||!name||name.length>300||/[\x00-\x1f\\/]/.test(name))continue;
  exact.add(name);
  const key=thumbnailKey(name);
  add(byKey,key,name);
  const dash=name.split(/\s+-\s+/)[0];
  if(dash!==name)add(byDash,thumbnailKey(dash),name);
  for(const [,inner] of name.matchAll(/\[([^\]]+)\]/g)){if(/^(?:p|o|f|b\d*|t\d*|a\d*|h.*|tr.*)$/i.test(inner))continue;const bracket=thumbnailKey(inner);if(bracket.length>=6)add(byBracket,bracket,name)}
 }
 return {exact,byKey,byBracket,byDash};
}
function asThumbnailIndex(names){return names&&names.exact instanceof Set&&names.byKey instanceof Map?names:prepareThumbnailIndex(names)}
export function pickThumbnailName(stem,names){
 if(typeof stem!=='string'||!stem.trim()||stem.length>240||/[\x00-\x1f]/.test(stem))return null;
 const index=asThumbnailIndex(names),title=stem.trim();
 const stripped=title.replace(/\s*\[[^\]]*\]/g,'').replace(/\s+/g,' ').trim();
 const expand=s=>s.replace(/\(([^)]+)\)/g,(full,inner)=>{const parts=inner.split(/\s*,\s*/);return parts.length&&parts.every(p=>regionWords[p.toLowerCase()])?'('+parts.map(p=>regionWords[p.toLowerCase()]).join(', ')+')':full});
 for(const candidate of [expand(stripped),expand(title),stripped,title])if(index.exact.has(candidate))return candidate;
 const hints=thumbnailHints(title),key=thumbnailKey(title);
 if(key.length<3)return null;
 const hits=new Set(index.byKey.get(key)||[]);
 for(const token of hints.tokens){const tokenKey=thumbnailKey(token);if(tokenKey.length<4)continue;for(const extra of [...(index.byKey.get(key+tokenKey)||[]),...(index.byKey.get(tokenKey+key)||[])])hits.add(extra)}
 for(const extra of index.byDash.get(key)||[])hits.add(extra);
 if(key.length>=10&&hints.tokens.length){for(const [candidate,list] of index.byKey){if(candidate.length<=key.length||!candidate.endsWith(key))continue;for(const name of list)if(hints.tokens.some(token=>name.toLowerCase().includes(token.toLowerCase())))hits.add(name)}}
 if(!hits.size)for(const name of index.byBracket.get(key)||[])hits.add(name);
 if(!hits.size&&key.length>=8){for(const [bracket,list] of index.byBracket){if(bracket.length<6||!key.includes(bracket))continue;for(const name of list){const nameKey=thumbnailKey(name);if(nameKey.length>=3&&key.includes(nameKey)&&nameKey.length+bracket.length>=key.length-2)hits.add(name)}}}
 if(!hits.size&&key.length>=8){let best='';for(const candidate of index.byKey.keys())if(candidate.length>=8&&candidate.length<key.length&&key.startsWith(candidate)&&candidate.length>best.length)best=candidate;if(best)for(const name of index.byKey.get(best))hits.add(name)}
 let list=[...hits];
 const tokenHits=hints.tokens.length?list.filter(name=>hints.tokens.some(token=>name.toLowerCase().includes(token.toLowerCase()))):[];
 if(tokenHits.length)list=tokenHits;
 if(hints.regions.length){list=list.filter(name=>hints.regions.every(region=>hasRegion(name,region)));if(!list.length)return null}
 if(!list.length)return null;
 list.sort((a,b)=>thumbnailScore(b,hints)-thumbnailScore(a,hints)||a.length-b.length||(a<b?-1:1));
 return list[0];
}
export function parseThumbnailTree(payload){
 if(!payload||!Array.isArray(payload.tree)||payload.truncated)return null;
 const out={box:[],title:[],snap:[]},folders={Named_Boxarts:'box',Named_Titles:'title',Named_Snaps:'snap'};
 for(const entry of payload.tree){const match=typeof entry?.path==='string'&&entry.path.match(/^(Named_Boxarts|Named_Titles|Named_Snaps)\/([^/]+)\.png$/);if(!match)continue;const name=match[2];if(name.length>300||/[\x00-\x1f]/.test(name)||name==='.'||name==='..')continue;out[folders[match[1]]].push(name)}
 return out.box.length||out.title.length||out.snap.length?out:null;
}
export async function readThumbnailIndex(repo,fetcher,cache){
 if(!allowedRepos.has(repo))return null;
 if(cache.has(repo))return cache.get(repo);
 const endpoint='https://api.github.com/repos/libretro-thumbnails/'+repo+'/git/trees/master?recursive=1',options={headers:{Accept:'application/vnd.github+json','User-Agent':'h2t-retro-arcade'},redirect:'error',signal:AbortSignal.timeout(60000)};
 let response;try{response=await fetcher(endpoint,options)}catch{response=await fetcher(endpoint,{...options,signal:AbortSignal.timeout(60000)})}
 if(!response.ok)throw Error('Nguồn ảnh HTTP '+response.status);
 const bytes=Buffer.from(await response.arrayBuffer());
 if(bytes.length>40*1024*1024)throw Error('Danh mục ảnh quá lớn');
 const parsed=parseThumbnailTree(JSON.parse(bytes.toString('utf8')));
 if(!parsed)throw Error('Danh mục ảnh không đầy đủ');
 const prepared={box:prepareThumbnailIndex(parsed.box),title:prepareThumbnailIndex(parsed.title),snap:prepareThumbnailIndex(parsed.snap)};
 cache.set(repo,prepared);
 return prepared;
}
export function gameArtworkPlan(game,items,manualTitle,thumbnailNames=null){
 const exact=items.filter(x=>game.system==='NES'&&String(x.fileName).normalize('NFC').toLowerCase()===String(game.filename).normalize('NFC').toLowerCase()&&Number(game.bytes)===x.size);
 const manual=typeof manualTitle==='string'&&manualTitle.trim();
 const repo=Object.hasOwn(repositories,game.system)?repositories[game.system]:null;
 const title=manual?manualTitle.trim():null;
 const indexed=repo&&manual&&title.length<=240&&!/[\x00-\x1f]/.test(title)&&thumbnailNames;
 const preferred=indexed&&thumbnailNames.box?pickThumbnailName(title,thumbnailNames.box):null;
 return Object.keys(kinds).map(kind=>{let url=null;if(repo&&manual&&title.length<=240&&!/[\x00-\x1f]/.test(title)){if(thumbnailNames){const index=asThumbnailIndex(thumbnailNames[kind]||[]);const picked=preferred&&index.exact.has(preferred)?preferred:pickThumbnailName(title,index);if(picked)url=artworkNameURL(repo,kind,picked)}else url='https://raw.githubusercontent.com/libretro-thumbnails/'+repo+'/master/'+kinds[kind]+'/'+encodeURIComponent(title.replace(/[&*/:`<>?\\|]/g,'_'))+'.png'}else if(!manual&&exact.length===1)url=artworkURL(exact[0].thumb,kind);return {kind,url,status:game[artworkColumns[kind]]?'existing':url?'candidate':exact.length>1?'ambiguous':'unmatched'}});
}
export async function saveMissingArtwork({db,dir,id,rows,fetcher=fetch}){
 const results=[];for(const row of rows){const {kind,url}=row;if(row.status!=='candidate'||!url){results.push({kind,status:row.status});continue}let file;try{const bytes=await fetchPNG(url,fetcher);file=randomUUID()+'.png';await writeFile(path.join(dir,file),bytes,{flag:'wx'});const col=artworkColumns[kind];const r=await db.query(`UPDATE games SET ${col}=$1 WHERE id=$2 AND ${col} IS NULL`,[file,id]);if(!r.rowCount){await unlink(path.join(dir,file));results.push({kind,status:'skipped'})}else results.push({kind,status:'saved'})}catch(e){if(file)await unlink(path.join(dir,file)).catch(()=>{});results.push({kind,status:'error',error:e.message})}}return results;
}
export async function installSmartArtwork(app,{db,admin,wrap,dir,upload}){
 await db.query("ALTER TABLE games ADD COLUMN IF NOT EXISTS art_title text, ADD COLUMN IF NOT EXISTS art_snap text, ADD COLUMN IF NOT EXISTS art_background text");
 const catalog=readFile(new URL('./universal-catalog-data.json',import.meta.url),'utf8').then(JSON.parse);
 async function plan(kind){const games=(await db.query('SELECT id,name,filename,system,bytes,cover,art_title,art_snap,art_background FROM games')).rows;return artworkPlan(await catalog,games,kind)}
 app.get('/api/admin/smart-artwork',admin,wrap(async(req,res)=>{const kind=req.query.kind||'box';if(!Object.hasOwn(kinds,kind))return res.sendStatus(400);const rows=await plan(kind);res.json({rows})}));
 app.get('/api/games/:id/artwork',wrap(async(req,res)=>{const g=(await db.query('SELECT art_title,art_snap,art_background FROM games WHERE id=$1 AND published',[req.params.id])).rows[0];if(!g)return res.sendStatus(404);res.json(Object.fromEntries(['title','snap','background'].map(k=>[k,!!g[artworkColumns[k]]])))}));
 app.get('/api/games/:id/artwork/:kind',wrap(async(req,res)=>{const k=req.params.kind;if(!['title','snap','background'].includes(k))return res.sendStatus(400);const g=(await db.query(`SELECT ${artworkColumns[k]} AS file FROM games WHERE id=$1 AND published`,[req.params.id])).rows[0];if(!g?.file||path.basename(g.file)!==g.file)return res.sendStatus(404);res.type('image/png').set('X-Content-Type-Options','nosniff').sendFile(path.resolve(dir,g.file))}));
 app.post('/api/admin/artwork/:id/background',admin,upload.single('background'),wrap(async(req,res)=>{const f=req.file;if(!f)return res.sendStatus(400);let keep=false;try{if(f.size>5242880||req.body.authorized!=='true')return res.sendStatus(400);const bytes=await readFile(f.path);if(bytes.length<24||!bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))||bytes.toString('ascii',12,16)!=='IHDR')return res.sendStatus(415);const r=await db.query('UPDATE games SET art_background=$1 WHERE id=$2 AND art_background IS NULL',[f.filename,req.params.id]);keep=!!r.rowCount;res.sendStatus(keep?204:409)}finally{if(!keep)await unlink(f.path).catch(()=>{})}}));
 let busy=false;const thumbnailCache=new Map();
 async function gamePlan(id,title){const g=(await db.query('SELECT id,name,filename,system,bytes,cover,art_title,art_snap FROM games WHERE id=$1',[id])).rows[0];if(!g)return null;let names=null;if(typeof title==='string'&&title.trim()&&repositories[g.system]){try{names=await readThumbnailIndex(repositories[g.system],fetch,thumbnailCache)}catch{names=null}}return gameArtworkPlan(g,await catalog,title,names)}
 app.get('/api/admin/smart-artwork/game/:id',admin,wrap(async(req,res)=>{if(!/^\d+$/.test(req.params.id)||typeof (req.query.title??'')!=='string'||(req.query.title||'').length>240)return res.sendStatus(400);const rows=await gamePlan(req.params.id,req.query.title);if(!rows)return res.sendStatus(404);res.set('Cache-Control','no-store').json({rows})}));
 app.post('/api/admin/smart-artwork/game/:id',admin,wrap(async(req,res)=>{const {authorized,title='',kinds:chosen}=req.body||{};if(!/^\d+$/.test(req.params.id)||authorized!==true||typeof title!=='string'||title.length>240||!Array.isArray(chosen)||!chosen.length||chosen.length>3||chosen.some(k=>!Object.hasOwn(kinds,k)))return res.sendStatus(400);if(busy)return res.sendStatus(409);busy=true;try{const rows=await gamePlan(req.params.id,title);if(!rows)return res.sendStatus(404);res.json({results:await saveMissingArtwork({db,dir,id:req.params.id,rows:rows.filter(r=>chosen.includes(r.kind))})})}finally{busy=false}}));
 app.post('/api/admin/smart-artwork',admin,wrap(async(req,res)=>{const {kind,ids,authorized}=req.body||{};if(authorized!==true||!Object.hasOwn(kinds,kind)||!Array.isArray(ids)||ids.length<1||ids.length>20||ids.some(id=>!Number.isSafeInteger(id)||id<1))return res.sendStatus(400);if(busy)return res.status(409).json({error:'Đang nhập ảnh'});busy=true;try{const rows=await plan(kind);const map=new Map(rows.map(g=>[g.id,g]));const results=[];for(const id of new Set(ids)){const g=map.get(id);if(!g||g.status!=='candidate'){results.push({id,status:'skipped'});continue}let file;try{const bytes=await fetchPNG(g.url);file=randomUUID()+'.png';await writeFile(path.join(dir,file),bytes,{flag:'wx'});const r=await db.query(`UPDATE games SET ${artworkColumns[kind]}=$1 WHERE id=$2 AND ${artworkColumns[kind]} IS NULL`,[file,id]);if(!r.rowCount){await unlink(path.join(dir,file));results.push({id,status:'skipped'})}else results.push({id,status:'saved'})}catch(e){if(file)await unlink(path.join(dir,file)).catch(()=>{});results.push({id,status:'error',error:e.message})}}res.json({results})}finally{busy=false}}));
}
