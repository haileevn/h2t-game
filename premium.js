(function(root){
 const ready=g=>Boolean(g&&(g.file||g.remote));
 const normalizeName=name=>String(name||'').trim().toLowerCase().replace(/\.(nes|sfc|smc|gba|gbc?|n64|z64|v64|nds|md|gen|bin|iso|chd|pbp|zip)$/i,'').replace(/\s*(?:\((?:u|e|j|usa|europe|japan|world|ntsc|pal|unl|rev\.?\s*\w+|v\d+(?:\.\d+)*)\)|\[(?:!|[a-z]\d*)\])\s*/gi,' ').replace(/\s+/g,' ').trim();
 const key=g=>g.system+'\0'+normalizeName(g.name);
 function library(local,remote,catalog){const known=new Set([...local,...remote].map(key));return [...local,...remote,...catalog.filter(g=>!known.has(key(g)))];}
 function resolve(all,g){if(!g)return undefined;const exact=all.find(x=>x.id===g.id);if(ready(exact))return exact;const match=all.find(x=>ready(x)&&key(x)===key(g));return match||exact||all.find(x=>key(x)===key(g));}
 function featured(all,history){const playable=all.filter(ready);return playable.find(g=>g.remote&&!g.personal&&g.featured===true)||[...history].reverse().map(id=>playable.find(g=>g.id===id)).find(Boolean)||[...playable].sort((a,b)=>Number(b.plays||0)-Number(a.plays||0)||Number(!!b.cover)-Number(!!a.cover))[0]||all[0];}
 function selected(all,selection,history){return resolve(all,selection)||featured(all,history)}
 function popular(all){return all.filter(g=>ready(g)&&Number(g.plays)>0).sort((a,b)=>Number(b.plays)-Number(a.plays)).slice(0,8);}
 function multiplayer(all){return all.filter(g=>ready(g)&&Number.isInteger(Number(g.players))&&Number(g.players)>=2).slice(0,8);}
 function fold(v){return String(v||'').normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/gi,'d').toLowerCase();}
 const searchCache=new WeakMap();let lastQuery=null,lastWords=[];function searchMatch(g,q){if(q!==lastQuery){lastQuery=q;lastWords=fold(q).trim().split(/\s+/).filter(Boolean)}if(!lastWords.length)return true;const raw=[g.name,g.filename,g.system,g.genre,g.publisher,g.region].join(' ');let cached=searchCache.get(g);if(!cached||cached.raw!==raw){cached={raw,hay:fold(raw)};searchCache.set(g,cached)}return lastWords.every(w=>cached.hay.includes(w));}
 function homeGroups(all,history,favorites){const playable=all.filter(ready),byId=new Map(playable.map(g=>[g.id,g]));const recent=[...history].reverse().map(id=>byId.get(id)).filter(Boolean).slice(0,8);const liked=[...favorites].map(id=>byId.get(id)).filter(Boolean).slice(0,8);const used=new Set([...history,...favorites]);const systems=new Set([...recent,...liked].map(g=>g.system));const recommended=playable.filter(g=>!used.has(g.id)&&systems.has(g.system)).sort((a,b)=>Number(b.plays||0)-Number(a.plays||0)).slice(0,8);return {recent,liked,recommended};}
 function surprise(all,exclude,random=Math.random){const games=all.filter(g=>ready(g)&&g.id!==exclude);return games.length?games[Math.floor(random()*games.length)]:all.find(ready);}
 root.H2TPremium={homeGroups,surprise,ready,library,featured,popular,resolve,selected,normalizeName,multiplayer,searchMatch};
})(globalThis);
