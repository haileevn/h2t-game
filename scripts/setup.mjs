import {writeFile,mkdir} from 'node:fs/promises';
import {randomBytes} from 'node:crypto';
const root=new URL('../',import.meta.url);
const secret=()=>randomBytes(24).toString('hex');
try{
 await writeFile(new URL('.env',root),`ARCADE_PORT=8091\nDB_PASSWORD=${secret()}\nADMIN_EMAIL=admin@example.com\nADMIN_PASSWORD=${secret()}\nCOOKIE_SECURE=false\nRELEASE_PROFILE=standard\nREMOTE_PLAY_ENABLED=true\nENGINE_MODE=auto\nENGINE_VERSION=unverified\nPUBLIC_ORIGIN=\nTRUST_PROXY_HOPS=0\n`,{flag:'wx',mode:0o600});
 console.log('Created .env with random passwords. Edit ADMIN_EMAIL and read credentials locally.');
}catch(e){if(e.code!=='EEXIST')throw e;console.log('Existing .env preserved.');}
for(const name of ['rom-import/','engine-data/'])await mkdir(new URL(name,root),{recursive:true});
