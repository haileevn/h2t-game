import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const forwarded=process.argv.slice(2);
if(!process.env.DATABASE_URL){
 const root=fileURLToPath(new URL('..',import.meta.url));
 const copy=spawnSync('docker',['compose','cp','scripts/fetch-artwork.mjs','arcade:/app/scripts/fetch-artwork.mjs'],{cwd:root,stdio:'inherit'});
 if(copy.status)process.exit(copy.status??1);
 const run=spawnSync('docker',['compose','exec','-T','arcade','node','scripts/fetch-artwork.mjs',...forwarded],{cwd:root,stdio:'inherit'});
 process.exit(run.status??1);
}

const {readFile}=await import('node:fs/promises');
const pg=(await import('pg')).default;
const {gameArtworkPlan,prepareThumbnailIndex,readThumbnailIndex,repositories,saveMissingArtwork}=await import('../smart-artwork.js');

const flag=(name,fallback)=>{const i=forwarded.indexOf(name);return i>=0&&forwarded[i+1]&&!forwarded[i+1].startsWith('--')?forwarded[i+1]:fallback};
const dry=forwarded.includes('--dry-run');
const limit=Math.max(0,Number(flag('--limit','0'))||0);
const concurrency=Math.min(8,Math.max(1,Number(flag('--concurrency','4'))||4));
const onlySystem=flag('--system','');
const dir=process.env.DATA_DIR||'/data';
const emptyIndex=()=>({box:prepareThumbnailIndex([]),title:prepareThumbnailIndex([]),snap:prepareThumbnailIndex([])});

function sleep(ms){return new Promise(resolve=>setTimeout(resolve,ms))}
async function fetchRetry(url,options){
 let last;
 for(let attempt=0;attempt<5;attempt++){
  try{
   const response=await fetch(url,options);
   if((response.status===429||response.status>=500)&&attempt<4){await response.body?.cancel().catch(()=>{});await sleep(1000*2**attempt);continue}
   return response;
  }catch(error){last=error;if(attempt===4)break;await sleep(1000*2**attempt)}
 }
 throw last;
}

function planFor(game,catalog,indexes){
 const stem=String(game.filename||'').replace(/\.[^.]+$/,'');
 const indexed=gameArtworkPlan(game,catalog,stem,indexes.get(game.system)||emptyIndex());
 const fromCatalog=gameArtworkPlan(game,catalog,'',null);
 return indexed.map((row,i)=>row.status==='candidate'?row:fromCatalog[i].status==='candidate'?fromCatalog[i]:row);
}

const pool=new pg.Pool({connectionString:process.env.DATABASE_URL,max:concurrency+2});
const catalog=JSON.parse(await readFile(new URL('../universal-catalog-data.json',import.meta.url),'utf8'));
const params=[];
let where='cover IS NULL OR art_title IS NULL OR art_snap IS NULL';
if(onlySystem){params.push(onlySystem);where=`(${where}) AND system=$1`}
const games=(await pool.query(`SELECT id,name,filename,system,bytes,cover,art_title,art_snap FROM games WHERE ${where} ORDER BY id`,params)).rows;
const selected=limit?games.slice(0,limit):games;
console.log(`${selected.length}/${games.length} game còn thiếu ảnh${dry?' (chạy thử, không lưu)':''}`);

const cache=new Map(),indexes=new Map();
for(const system of new Set(selected.map(game=>game.system))){
 const repo=repositories[system];
 if(!repo){console.log(`Bỏ qua ${system}: không có kho ảnh`);indexes.set(system,emptyIndex());continue}
 try{
  console.log(`Đang tải danh mục ảnh ${system}...`);
  const index=await readThumbnailIndex(repo,fetchRetry,cache);
  indexes.set(system,index);
  console.log(`${system}: ${index.box.exact.size} bìa, ${index.title.exact.size} màn hình tiêu đề, ${index.snap.exact.size} screenshot`);
 }catch(error){console.error(`${system}: không tải được danh mục (${error.message}). Game hệ này sẽ không gắn ảnh đoán mò.`);indexes.set(system,emptyIndex())}
}

const totals={};
let done=0;
const started=Date.now();
async function one(game){
 const rows=planFor(game,catalog,indexes);
 const results=dry?rows.map(row=>({kind:row.kind,status:row.status==='candidate'?'dry-run':row.status})):await saveMissingArtwork({db:pool,dir,id:game.id,rows,fetcher:fetchRetry});
 const bits=[];
 for(const result of results){totals[result.status]=(totals[result.status]||0)+1;if(result.status!=='existing')bits.push(`${result.kind} ${result.status}${result.error?` (${result.error})`:''}`)}
 done++;
 if(bits.length||done%100===0)console.log(`${done}/${selected.length} #${game.id} ${game.name}${bits.length?': '+bits.join(', '):''}`);
}

let cursor=0;
await Promise.all(Array.from({length:Math.min(concurrency,Math.max(selected.length,1))},async()=>{
 while(cursor<selected.length){const game=selected[cursor++];try{await one(game)}catch(error){totals.error=(totals.error||0)+1;done++;console.log(`${done}/${selected.length} #${game.id} ${game.name}: lỗi ${error.message}`)}}
}));
const seconds=Math.round((Date.now()-started)/1000);
console.log(`Xong sau ${seconds}s. ${Object.entries(totals).map(([key,count])=>`${key}=${count}`).join(' ')||'không có game'}`);
await pool.end();
