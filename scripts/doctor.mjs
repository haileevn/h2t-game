import {fileURLToPath} from 'node:url';
import {readFile} from 'node:fs/promises';
import {parseEnv} from 'node:util';
import {spawnSync} from 'node:child_process';
import {checkConfig} from '../preflight.js';
import {verifyEngine} from '../engine-integrity.js';
const root=new URL('../',import.meta.url);
let fileEnv={};try{fileEnv=parseEnv(await readFile(new URL('.env',root),'utf8'))}catch(e){if(e.code!=='ENOENT')throw e;}
const env={...fileEnv,...process.env};const report=checkConfig(env);
if(env.ENGINE_MODE==='local'){try{const result=await verifyEngine(fileURLToPath(new URL('engine-data/',root)));if(result.version!==env.ENGINE_VERSION)report.errors.push('Engine manifest version does not match ENGINE_VERSION.');else console.log('PASS local engine manifest');}catch{report.errors.push('Local engine manifest verification failed. Run npm run engine:verify for details.');}}
const docker=spawnSync('docker',['compose','version'],{stdio:'ignore'});if(docker.status!==0)report.errors.push('Docker Compose unavailable.');
else{const config=spawnSync('docker',['compose','config','--quiet'],{cwd:root,stdio:'ignore',env});if(config.status!==0)report.errors.push('Docker Compose configuration invalid.');else console.log('PASS Compose configuration');}
for(const x of report.warnings)console.log('WARN '+x);for(const x of report.errors)console.error('FAIL '+x);
if(report.errors.length)process.exitCode=1;else console.log('PASS deployment preflight (not a runtime test)');
