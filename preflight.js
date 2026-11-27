export function checkConfig(env){
 const errors=[],warnings=[];
 const requireCheck=(ok,msg)=>{if(!ok)errors.push(msg)};
 requireCheck(/^[a-zA-Z0-9]{16,}$/.test(env.DB_PASSWORD||'')&&!env.DB_PASSWORD.startsWith('replace_'),'DB_PASSWORD: use at least 16 alphanumeric characters (Compose connection URL).');
 requireCheck(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(env.ADMIN_EMAIL||''),'ADMIN_EMAIL: invalid email.');
 requireCheck((env.ADMIN_PASSWORD||'').length>=12&&!env.ADMIN_PASSWORD.startsWith('replace_'),'ADMIN_PASSWORD: use a unique password of at least 12 characters.');
 requireCheck(['standard','lab'].includes(env.RELEASE_PROFILE||'standard'),'RELEASE_PROFILE: standard or lab.');
 requireCheck(['auto','local','cdn'].includes(env.ENGINE_MODE||'auto'),'ENGINE_MODE: auto, local or cdn.');
 requireCheck(['0','1'].includes(env.TRUST_PROXY_HOPS||'0'),'TRUST_PROXY_HOPS: 0 or 1.');
 requireCheck(['true','false'].includes(env.COOKIE_SECURE||'true'),'COOKIE_SECURE: true or false.');
 if(env.PUBLIC_ORIGIN){try{const u=new URL(env.PUBLIC_ORIGIN);requireCheck(['http:','https:'].includes(u.protocol)&&u.origin===env.PUBLIC_ORIGIN,'PUBLIC_ORIGIN: exact HTTP(S) origin without trailing slash.');if(u.protocol==='https:')requireCheck(env.COOKIE_SECURE!=='false','HTTPS requires COOKIE_SECURE=true.');else warnings.push('HTTP origin: use only for trusted local testing.')}catch{errors.push('PUBLIC_ORIGIN: invalid URL.')}}else warnings.push('PUBLIC_ORIGIN unset: configure it before public deployment.');
 if((env.ENGINE_MODE||'auto')==='local')requireCheck(!!env.ENGINE_VERSION&&env.ENGINE_VERSION!=='unverified','Local engine requires a version label.');
 if(env.RELEASE_PROFILE==='lab')warnings.push('Lab features remain experimental.');
 return {errors,warnings};
}
