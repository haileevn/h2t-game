import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const script=fileURLToPath(new URL('./scripts/verify-backup.sh',import.meta.url));
async function fixture(t){const dir=await mkdtemp(path.join(tmpdir(),'h2t-backup-'));t.after(()=>rm(dir,{recursive:true,force:true}));await writeFile(path.join(dir,'retro.dump'),'PGDMP fixture');await writeFile(path.join(dir,'rom.txt'),'fixture');execFileSync('tar',['-cf','roms.tar','rom.txt'],{cwd:dir});const manifest=async()=>{const lines=[];for(const n of ['retro.dump','roms.tar'])lines.push(createHash('sha256').update(await readFile(path.join(dir,n))).digest('hex')+'  '+n);await writeFile(path.join(dir,'SHA256SUMS'),lines.join('\n')+'\n')};await manifest();return {dir,manifest,run:()=>execFileSync('bash',[script,dir],{stdio:'pipe'})}}
test('backup verifier accepts complete fixture',async t=>{const f=await fixture(t);assert.match(f.run().toString(),/restore test still required/)});
test('backup verifier rejects omitted checksum',async t=>{const f=await fixture(t);const p=path.join(f.dir,'SHA256SUMS');await writeFile(p,(await readFile(p,'utf8')).split('\n')[1]+'\n');assert.throws(f.run)});
test('backup verifier rejects corrupted dump even with updated checksum',async t=>{const f=await fixture(t);await writeFile(path.join(f.dir,'retro.dump'),'not a dump');await f.manifest();assert.throws(f.run)});
test('backup verifier rejects changed archive',async t=>{const f=await fixture(t);await writeFile(path.join(f.dir,'roms.tar'),'changed');assert.throws(f.run)});
