// Run against an isolated deployment. Read-only by default.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const expectedVersion=process.env.TEST_VERSION||JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8')).version;
const base=new URL(process.env.TEST_URL||'http://localhost:8091');
let passed=0;
async function check(name,fn){await fn();passed++;console.log('PASS',name)}
async function get(path,options={}){return fetch(new URL(path,base),{redirect:'manual',signal:AbortSignal.timeout(15000),...options})}
await check('health',async()=>{let r=await get('/api/health');assert.equal(r.status,200);assert.equal((await r.json()).ok,true)});
await check('readiness',async()=>{let r=await get('/api/ready');assert.equal(r.status,200);assert.equal((await r.json()).ok,true)});
await check('version',async()=>{assert.equal((await (await get('/api/version')).json()).version,expectedVersion)});
await check('anonymous session',async()=>assert.equal(await (await get('/api/me')).json(),null));
await check('admin denied',async()=>assert.equal((await get('/api/admin/games')).status,403));
await check('dashboard denied',async()=>assert.equal((await get('/api/admin/dashboard')).status,403));
await check('cross-site mutation denied',async()=>assert.equal((await get('/api/logout',{method:'POST',headers:{'Sec-Fetch-Site':'cross-site'}})).status,403));
await check('library',async()=>assert.ok(Array.isArray(await (await get('/api/games')).json())));
await check('discovery',async()=>{let r=await get('/api/discovery?page=1');assert.equal(r.status,200);assert.ok(Array.isArray((await r.json()).items))});
await check('invalid discovery',async()=>assert.equal((await get('/api/discovery?sort=invalid')).status,400));
await check('collections',async()=>{let r=await get('/api/collections?category=NES');assert.equal(r.status,200);assert.ok(Array.isArray((await r.json()).items))});
await check('engine status',async()=>{let r=await get('/api/engine');assert.equal(r.status,200);assert.ok(['local','cdn','unavailable'].includes((await r.json()).source))});
await check('static assets',async()=>{let r=await get('/');assert.equal(r.status,200);let html=await r.text();for(const [,asset] of html.matchAll(/(?:src|href)="([\w.-]+\.(?:js|css|webmanifest|png))"/g)){assert.equal((await get('/'+asset)).status,200,asset)}});
await check('diagnostic ROM',async()=>{let r=await get('/diagnostic.nes');assert.equal(r.status,200);assert.equal(Buffer.from(await r.arrayBuffer()).subarray(0,4).toString('hex'),'4e45531a')});
console.log(`${passed}/14 smoke checks passed`);
