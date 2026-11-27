import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm,readdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {verifyEngine} from './engine-integrity.js';
const installer=fileURLToPath(new URL('./scripts/engine-install.mjs',import.meta.url));
test('installer preserves previous engine and verifies new engine',async t=>{
 const root=await mkdtemp(path.join(tmpdir(),'h2t-deploy-'));t.after(()=>rm(root,{recursive:true,force:true}));
 const src=path.join(root,'source'),dest=path.join(root,'engine-data');
 await mkdir(path.join(src,'cores'),{recursive:true});await mkdir(dest);await writeFile(path.join(dest,'loader.js'),'old');await writeFile(path.join(src,'loader.js'),'new');await writeFile(path.join(src,'cores','nes.data'),'fixture');
 execFileSync(process.execPath,[installer,src,'fixture-1'],{cwd:root});
 assert.equal((await verifyEngine(dest)).version,'fixture-1');
 const backup=(await readdir(root)).find(x=>x.startsWith('engine-data.backup-'));assert.ok(backup);assert.equal(await readFile(path.join(root,backup,'loader.js'),'utf8'),'old');
 await rm(path.join(src,'cores'),{recursive:true});assert.throws(()=>execFileSync(process.execPath,[installer,src,'fixture-2'],{cwd:root,stdio:'pipe'}));assert.equal((await verifyEngine(dest)).version,'fixture-1');
});
test('smoke test version follows package',async()=>{const s=await readFile(new URL('./scripts/smoke.mjs',import.meta.url),'utf8');assert.match(s,/expectedVersion=process.env.TEST_VERSION/);assert.match(s,/\.version,expectedVersion/)});
