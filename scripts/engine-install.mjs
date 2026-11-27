import {cp,mkdir,mkdtemp,rename,rm,readdir,lstat,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {inventory,validateInventory} from '../engine-integrity.js';
const [source,version]=process.argv.slice(2);
if(!source||!version||!/^[a-zA-Z0-9._-]{1,80}$/.test(version)||['.','..','unverified'].includes(version))throw Error('Usage: node scripts/engine-install.mjs /path/to/EmulatorJS/data VERSION');
const dest=path.resolve('engine-data'),src=path.resolve(source);
if(src===dest||src.startsWith(dest+path.sep)||dest.startsWith(src+path.sep))throw Error('Source and destination must be separate');
const stage=await mkdtemp(path.join(path.dirname(dest),'.engine-stage-'));
try{const files=await inventory(src);validateInventory(files);for(const f of files){const out=path.join(stage,f.path);await mkdir(path.dirname(out),{recursive:true});await cp(path.join(src,f.path),out,{errorOnExist:true,force:false});}const copied=await inventory(stage);if(JSON.stringify(files)!==JSON.stringify(copied))throw Error('Copied files do not match source');await writeFile(path.join(stage,'h2t-engine-manifest.json'),JSON.stringify({version,files},null,2));
const backup=dest+'.backup-'+Date.now();let moved=false;try{await rename(dest,backup);moved=true}catch(e){if(e.code!=='ENOENT')throw e}try{await rename(stage,dest)}catch(e){if(moved)await rename(backup,dest);throw e}console.log(`Installed ${version}: ${files.length} files. Previous directory: ${moved?backup:'none'}. Recreate arcade container to remount.`);
}finally{await rm(stage,{recursive:true,force:true})}
